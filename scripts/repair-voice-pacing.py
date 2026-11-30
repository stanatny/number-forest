#!/usr/bin/env python3
"""Create an explicit pacing overlay on a stable bulk + repair voice snapshot.

The source is read-only. The output is a complete independent voice directory;
generation.json, repairs.json and all historical MP3s are copied unchanged.
Plan: [{"key": "original text", "seed": 43, "instruction": "explicit reading direction"}].
The plan is the entire pacing overlay, not an incremental add/remove operation.
Only after every planned recording completes is the candidate manifest switched.
Review PCM pacing, content and actual sound before adopting any candidate.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import sys

sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('number_forest_voice_repair', Path(__file__).with_name('repair-voice.py'))
r = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r)
g = r.g
SCHEMA = 1
KIND = 'numberforest-pacing-overlay'


def valid_record(saved, expected, directory):
    if not isinstance(saved, dict) or any(saved.get(key) != value for key, value in expected.items()):
        return False
    if g.digest(saved.get('profile')) != saved.get('profileFingerprint') or not r.intact_clip(saved, expected, directory):
        return False
    tokens = saved.get('tokens')
    return type(tokens) is int and 0 < tokens <= r.MAX_CODEC_TOKENS and saved.get('decoderCalls') == [
        {'codecTokens': tokens, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]


def verify_source(source_dir, model_path):
    if (source_dir / 'pacing-repairs.json').exists():
        raise RuntimeError('Use the stable pre-pacing snapshot; do not chain pacing overlays implicitly.')
    base, rows, base_sha = r.verify_base(source_dir, model_path)
    api = r.single_api_identity()
    active = dict(base['clips'])
    repair_path = source_dir / 'repairs.json'
    repair_sha = None
    if repair_path.exists():
        receipt = r.read_json(repair_path)
        plan = receipt.get('plan')
        if receipt.get('schema') != r.SCHEMA or receipt.get('baseProfileFingerprint') != base['profileFingerprint'] or receipt.get('baseGenerationSha256') != base_sha:
            raise RuntimeError('Repair receipt does not belong to the verified bulk snapshot.')
        if not isinstance(plan, list) or not plan or g.digest(plan) != receipt.get('planFingerprint'):
            raise RuntimeError('Invalid source repair plan.')
        keys = {row['key'] for row in rows}
        if any(not isinstance(item, dict) or item.get('key') not in keys or type(item.get('seed')) is not int or not 0 <= item['seed'] < 2 ** 32 for item in plan):
            raise RuntimeError('Invalid source repair key or seed.')
        if len({item['key'] for item in plan}) != len(plan):
            raise RuntimeError('Duplicate source repair key.')
        expected = r.prepare_entries(base, rows, plan, api)
        repairs = receipt.get('repairs')
        if not isinstance(repairs, dict) or set(repairs) != set(expected):
            raise RuntimeError('Source repair plan is incomplete.')
        for key, entry in expected.items():
            if not valid_record(repairs[key], entry, source_dir):
                raise RuntimeError('Unverified current repair: ' + key)
        if g.file_sha(source_dir / 'manifest.js') != receipt.get('manifestSha256'):
            raise RuntimeError('Source manifest differs from the completed repair receipt.')
        active.update(repairs)
        repair_sha = g.file_sha(repair_path)
    manifest = r.read_manifest(source_dir, active)
    if any(url.rsplit('/', 1)[-1] != active[key]['filename'] for key, url in manifest.items()):
        raise RuntimeError('Source manifest does not select the verified active recordings.')
    identity = {
        'baseProfileFingerprint': base['profileFingerprint'], 'generationSha256': base_sha,
        'repairsSha256': repair_sha, 'manifestSha256': g.file_sha(source_dir / 'manifest.js'),
        'activeFingerprint': g.digest({key: {'filename': row['filename'], 'audioSha256': row['audioSha256']}
                                      for key, row in active.items()})
    }
    return {'base': base, 'rows': rows, 'api': api, 'active': active, 'manifest': manifest, 'identity': identity}


def read_plan(path, source):
    raw = r.read_json(path)
    if not isinstance(raw, list) or not raw:
        raise ValueError('Plan must be a nonempty list of explicit key, seed and instruction entries.')
    plan, seen = [], set()
    for item in raw:
        text = item.get('key', item.get('text')) if isinstance(item, dict) else None
        seed = item.get('seed') if isinstance(item, dict) else None
        instruction = item.get('instruction') if isinstance(item, dict) else None
        if not isinstance(text, str) or type(seed) is not int or not 0 <= seed < 2 ** 32 or not isinstance(instruction, str) or not instruction.strip():
            raise ValueError('Each pacing entry needs text/key, a 32-bit integer seed and a nonempty instruction.')
        key = g.normalize_text(text)
        if key not in source['active'] or key in seen:
            raise ValueError('Unknown or duplicate normalized pacing key: ' + key)
        seen.add(key)
        plan.append({'key': key, 'seed': seed, 'instruction': instruction})
    return plan


def prepare_entries(source, plan):
    by_key = {row['key']: row for row in source['rows']}
    entries = {}
    for item in plan:
        key = item['key']; original = by_key[key]; previous = source['active'][key]
        profile = r.repair_profile(source['base'], original, item['seed'], source['api'])
        profile.update({
            'kind': KIND, 'pacingSchema': SCHEMA, 'sourceSnapshot': source['identity'],
            'instruction': item['instruction'], 'pacingScriptSha256': g.file_sha(Path(__file__)),
            'generatorScriptSha256': g.file_sha(Path(g.__file__)),
            'replaces': {'filename': previous['filename'], 'audioSha256': previous['audioSha256'],
                         'profileFingerprint': previous.get('profileFingerprint', source['base']['profileFingerprint'])}
        })
        fingerprint = g.digest(profile)
        row = g.name_rows([original], fingerprint)[0]
        entries[key] = {**row, 'originalFilename': original['filename'],
                        'originalAudioSha256': source['base']['clips'][key]['audioSha256'],
                        'replacedFilename': previous['filename'], 'replacedAudioSha256': previous['audioSha256'],
                        'seed': item['seed'], 'instruction': item['instruction'],
                        'profileFingerprint': fingerprint, 'profile': profile}
    return entries


def load_patches(entries, source, scratch, output):
    patches = {}
    for path in [scratch / 'pacing-progress.json', output / 'pacing-repairs.json']:
        try: receipt = r.read_json(path)
        except (OSError, ValueError): continue
        if not isinstance(receipt, dict) or receipt.get('schema') != SCHEMA or receipt.get('kind') != KIND or receipt.get('source') != source['identity']:
            continue
        saved = receipt.get('patches')
        if not isinstance(saved, dict): continue
        for key, expected in entries.items():
            if valid_record(saved.get(key), expected, output): patches[key] = saved[key]
    return patches


def assert_source_unchanged(source_dir, source):
    expected = source['identity']
    for filename, field in [('generation.json', 'generationSha256'), ('repairs.json', 'repairsSha256'), ('manifest.js', 'manifestSha256')]:
        path = source_dir / filename
        actual = g.file_sha(path) if path.exists() else None
        if actual != expected[field]: raise RuntimeError('Source snapshot changed during pacing repair: ' + filename)
    if any(not r.intact_clip(row, row, source_dir) for row in source['active'].values()):
        raise RuntimeError('An active source recording changed during pacing repair.')


def prepare_output(source_dir, output):
    output.mkdir(parents=True, exist_ok=True)
    for path in source_dir.iterdir():
        if path.name not in {'generation.json', 'repairs.json', 'manifest.js', 'README.md'} and path.suffix != '.mp3':
            continue
        if not path.is_file() or path.is_symlink():
            raise RuntimeError('Source voice snapshot must contain ordinary files: ' + path.name)
        destination = output / path.name
        if destination.exists():
            # A finished prior overlay may own the candidate manifest. Keep it
            # intact until the entire current plan is ready to replace it.
            if path.name == 'manifest.js': continue
            if not destination.is_file() or destination.is_symlink() or g.file_sha(destination) != g.file_sha(path):
                raise RuntimeError('Candidate would overwrite a historical file: ' + path.name)
        else:
            shutil.copyfile(path, destination)


def save_progress(scratch, source, plan, patches):
    receipt = {'schema': SCHEMA, 'kind': KIND, 'source': source['identity'], 'plan': plan, 'patches': patches}
    g.atomic_write(scratch / 'pacing-progress.json', json.dumps(receipt, ensure_ascii=False, indent=2))


def publish(source_dir, output, source, plan, patches):
    if set(patches) != {item['key'] for item in plan}:
        raise RuntimeError('Incomplete pacing plan; candidate manifest is unchanged.')
    assert_source_unchanged(source_dir, source)
    for filename in ['generation.json', 'repairs.json']:
        original = source_dir / filename
        if original.exists() and g.file_sha(output / filename) != g.file_sha(original):
            raise RuntimeError('Historical receipt changed in the candidate: ' + filename)
    active = {**source['active'], **patches}
    if set(active) != set(source['manifest']) or any(not r.intact_clip(row, row, output) for row in active.values()):
        raise RuntimeError('Candidate active recordings are incomplete or changed.')
    manifest = {key: source['manifest'][key].rsplit('/', 1)[0] + '/' + row['filename'] for key, row in active.items()}
    body = '/* Explicit pacing overlay; previous bulk and repair receipts remain unchanged. */\nwindow.NumberForestVoiceClips = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n'
    receipt = {'schema': SCHEMA, 'kind': KIND, 'source': source['identity'], 'plan': plan,
               'planFingerprint': g.digest(plan), 'patches': patches,
               'manifestSha256': hashlib.sha256(body.encode()).hexdigest()}
    g.atomic_write(output / 'pacing-repairs.json', json.dumps(receipt, ensure_ascii=False, indent=2))
    g.atomic_write(output / 'manifest.js', body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-dir', type=Path, required=True, help='Stable pre-pacing bulk + repair snapshot; read-only')
    parser.add_argument('--output', type=Path, required=True, help='Complete independent candidate voice directory')
    parser.add_argument('--scratch', type=Path, required=True)
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--plan', type=Path, required=True)
    parser.add_argument('--dry-run', action='store_true', help='Verify source, plan and reusable candidates without loading the model or writing')
    args = parser.parse_args()
    source_dir, output, scratch, model_path = (path.resolve() for path in [args.source_dir, args.output, args.scratch, args.model])
    live = (g.PROJECT / 'assets' / 'voice').resolve()
    if output == source_dir or output.is_relative_to(source_dir) or source_dir.is_relative_to(output) or output == live or output.is_relative_to(live):
        parser.error('Use a separate candidate --output, outside source and current assets/voice.')
    if scratch == source_dir or scratch.is_relative_to(source_dir) or scratch == output or scratch.is_relative_to(output):
        parser.error('Use a separate --scratch outside both voice directories.')
    lock = None
    try:
        if not args.dry_run:
            import fcntl
            locks = g.PROJECT / '.local' / 'voice-locks'; locks.mkdir(parents=True, exist_ok=True)
            lock = (locks / (hashlib.sha256(str(output).encode()).hexdigest()[:20] + '.lock')).open('a')
            try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError: raise RuntimeError('Another voice process is writing this candidate directory.')
        source = verify_source(source_dir, model_path)
        plan = read_plan(args.plan, source)
        entries = prepare_entries(source, plan)
        patches = load_patches(entries, source, scratch, output)
        pending = [key for key in entries if key not in patches]
        if args.dry_run:
            print(json.dumps({'source': source['identity'], 'activeClips': len(source['active']), 'planned': len(plan), 'reusable': len(patches), 'pending': pending}, ensure_ascii=False, indent=2))
            return
        prepare_output(source_dir, output)
        scratch.mkdir(parents=True, exist_ok=True); (scratch / 'raw').mkdir(exist_ok=True)
        if pending:
            os.environ['HF_HUB_OFFLINE'] = '1'; os.environ['TRANSFORMERS_OFFLINE'] = '1'
            os.environ.setdefault('HF_HOME', str(scratch / 'hf-cache')); os.environ.setdefault('XDG_CACHE_HOME', str(scratch / 'cache'))
            import mlx.core as mx
            import numpy as np
            import soundfile as sf
            from mlx_audio.tts.utils import load_model
            model = load_model(str(model_path))
            with r.observe_decoder(model, source['api']) as calls:
                for key in pending:
                    row = entries[key]; config = row['profile']['sampling']; calls.clear(); mx.random.seed(row['seed'])
                    result = r.one_result(list(model.generate(text=row['spoken'], voice=g.VOICE,
                        instruct=row['instruction'], lang_code=g.LANGUAGE, temperature=config['temperature'],
                        max_tokens=config['maxTokens'], stream=False)), calls, config['maxTokens'])
                    patches[key] = {**g.encode_result(result, row, scratch, output, np, sf), 'decoderCalls': list(calls)}
                    save_progress(scratch, source, plan, patches)
                    print(json.dumps({'key': key, 'filename': row['filename'], 'tokens': result.token_count,
                        'audioSeconds': patches[key]['audioSeconds'], 'decoderCalls': calls}, ensure_ascii=False), flush=True)
        publish(source_dir, output, source, plan, patches)
        print('COMPLETE', json.dumps({'activeClips': len(source['active']), 'pacingReplacements': len(patches)}), flush=True)
    finally:
        if lock is not None:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_UN); lock.close()


if __name__ == '__main__':
    main()
