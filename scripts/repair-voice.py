#!/usr/bin/env python3
"""Repair an explicit list of utterances after a complete 790-clip bulk run.

Workflow: generate-voice.py -> repair-voice.py --plan plan.json -> verify -> publish.
The plan is the complete replacement set: [{"key": "normalized text", "seed": 43}].
A raw text/key is normalized for lookup; pronunciation always comes from the base
corpus. Original MP3s and generation.json remain untouched. Only a complete repair
plan replaces manifest.js. Run in an independent candidate audio directory.
"""
import argparse
import ast
from contextlib import contextmanager
import hashlib
import importlib.metadata
import importlib.util
import inspect
import json
import math
import os
from pathlib import Path
import re
import sys
import textwrap
from types import SimpleNamespace

sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('number_forest_voice_generator', Path(__file__).with_name('generate-voice.py'))
g = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(g)
SCHEMA = 2
MAX_CODEC_TOKENS = 300


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def intact_clip(saved, expected, audio_dir):
    if not isinstance(saved, dict) or any(saved.get(key) != expected[key] for key in ['key', 'spoken', 'filename']):
        return False
    if not re.fullmatch(r'serena-[a-f0-9]{20}\.mp3', saved['filename']):
        return False
    duration = saved.get('audioSeconds')
    if type(duration) not in (int, float) or not math.isfinite(duration) or duration < .4:
        return False
    path = audio_dir / saved['filename']
    return path.is_file() and saved.get('audioSha256') == g.file_sha(path)


def verify_base(audio_dir, model_path):
    receipt_path = audio_dir / 'generation.json'
    if not receipt_path.is_file():
        raise RuntimeError('Repair requires a completed bulk generation.json; wait for all 790 clips.')
    base = read_json(receipt_path)
    if not isinstance(base, dict) or base.get('schema') != SCHEMA or not isinstance(base.get('profile'), dict) or g.digest(base['profile']) != base.get('profileFingerprint'):
        raise RuntimeError('Invalid bulk generation profile.')
    rows = g.read_corpus()
    if len(rows) != 790 or set(base.get('clips', {})) != {row['key'] for row in rows}:
        raise RuntimeError('Bulk receipt must cover exactly the original 790 corpus entries.')
    sampling = base['profile']['sampling']
    args = SimpleNamespace(batch_size=base['profile']['batchSize'], seed=sampling['seed'],
                           temperature=sampling['temperature'], max_tokens=sampling['maxTokens'])
    current_profile = g.build_profile(rows, model_path, args)
    if g.digest(current_profile) != base['profileFingerprint']:
        raise RuntimeError('Actual model, engine, generator or postprocessing differs from the bulk profile.')
    rows = g.name_rows(rows, base['profileFingerprint'])
    for row in rows:
        if not intact_clip(base['clips'][row['key']], row, audio_dir):
            raise RuntimeError('Missing, changed or unverified bulk MP3: ' + row['text'])
    return base, rows, g.file_sha(receipt_path)


def read_plan(path, rows):
    source = read_json(path)
    if not isinstance(source, list) or not source:
        raise ValueError('Plan must be a nonempty list of {key or text, seed}.')
    keys = {row['key'] for row in rows}
    seen, plan = set(), []
    for item in source:
        text = item.get('key', item.get('text')) if isinstance(item, dict) else None
        seed = item.get('seed') if isinstance(item, dict) else None
        if not isinstance(text, str) or type(seed) is not int or not 0 <= seed < 2 ** 32:
            raise ValueError('Every repair needs text/key and a nonnegative 32-bit integer seed.')
        key = g.normalize_text(text)
        if key not in keys or key in seen:
            raise ValueError('Unknown or duplicate normalized repair key: ' + key)
        seen.add(key)
        plan.append({'key': key, 'seed': seed})
    return plan


def single_api_identity():
    root = Path(importlib.metadata.distribution('mlx-audio').locate_file('mlx_audio')).resolve()
    directory = root / 'tts' / 'models' / 'qwen3_tts'
    requested = {
        'qwen3_tts.py': {'Model': ['generate', 'generate_custom_voice', '_generate_with_instruct']},
        'speech_tokenizer.py': {'Qwen3TTSSpeechTokenizer': ['decode'], 'Qwen3TTSSpeechTokenizerDecoder': ['chunked_decode']}
    }
    sources, functions = {}, {}
    for filename, classes in requested.items():
        path = directory / filename
        source = path.read_text()
        sources['tts/models/qwen3_tts/' + filename] = g.file_sha(path)
        for cls in ast.parse(source).body:
            if not isinstance(cls, ast.ClassDef) or cls.name not in classes:
                continue
            for method in cls.body:
                if isinstance(method, ast.FunctionDef) and method.name in classes[cls.name]:
                    code = textwrap.dedent('\n'.join(source.splitlines()[method.lineno - 1:method.end_lineno])).strip()
                    functions[cls.name + '.' + method.name] = hashlib.sha256(code.encode()).hexdigest()
    if len(functions) != 5:
        raise RuntimeError('Single-utterance API implementation changed; inspect its actual path before repair.')
    return {'sources': sources, 'functions': functions}


def repair_profile(base, row, seed, api):
    return {
        'schema': SCHEMA, 'baseProfileFingerprint': base['profileFingerprint'],
        'originalAudioSha256': base['clips'][row['key']]['audioSha256'],
        'modelFingerprint': g.digest(base['profile']['model']),
        'engineVersions': base['profile']['engine']['versions'], 'implementation': api,
        'apiPath': 'Model.generate -> generate_custom_voice -> _generate_with_instruct -> speech_tokenizer.decode -> decoder.chunked_decode',
        'decoder': {'chunkSize': 300, 'leftContextSize': 25, 'maximumAcceptedCodecTokens': MAX_CODEC_TOKENS},
        'repairScriptSha256': g.file_sha(Path(__file__)), 'key': row['key'], 'spoken': row['spoken'],
        'voice': g.VOICE, 'instruction': g.INSTRUCT, 'language': g.LANGUAGE,
        'sampling': {**base['profile']['sampling'], 'seed': seed, 'seedStrategy': 'reset immediately before this single utterance'},
        'postprocess': base['profile']['postprocess']
    }


def prepare_entries(base, rows, plan, api):
    by_key = {row['key']: row for row in rows}
    entries = {}
    for item in plan:
        original = by_key[item['key']]
        profile = repair_profile(base, original, item['seed'], api)
        fingerprint = g.digest(profile)
        row = g.name_rows([original], fingerprint)[0]
        entries[item['key']] = {**row, 'originalFilename': original['filename'],
                               'originalAudioSha256': base['clips'][item['key']]['audioSha256'],
                               'seed': item['seed'], 'profileFingerprint': fingerprint, 'profile': profile}
    return entries


def load_repairs(entries, scratch, audio_dir, base_fingerprint):
    accepted = {}
    for path in [scratch / 'repair-progress.json', audio_dir / 'repairs.json']:
        try:
            receipt = read_json(path)
        except (OSError, ValueError):
            continue
        if not isinstance(receipt, dict) or receipt.get('schema') != SCHEMA or receipt.get('baseProfileFingerprint') != base_fingerprint:
            continue
        if not isinstance(receipt.get('repairs'), dict):
            continue
        for key, expected in entries.items():
            saved = receipt.get('repairs', {}).get(key)
            if not isinstance(saved, dict) or saved.get('profileFingerprint') != expected['profileFingerprint']:
                continue
            if g.digest(saved.get('profile')) != expected['profileFingerprint'] or not intact_clip(saved, expected, audio_dir):
                continue
            if any(saved.get(field) != expected[field] for field in ['originalFilename', 'originalAudioSha256', 'seed']):
                continue
            if type(saved.get('tokens')) is not int or not 0 < saved['tokens'] <= MAX_CODEC_TOKENS:
                continue
            if saved.get('decoderCalls') != [{'codecTokens': saved['tokens'], 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]:
                continue
            accepted[key] = saved
    return accepted


@contextmanager
def observe_decoder(model, api):
    if getattr(model.config, 'tts_model_type', None) != 'custom_voice':
        raise RuntimeError('Repair supports the recorded CustomVoice model only.')
    qwen_sha = api['sources']['tts/models/qwen3_tts/qwen3_tts.py']
    tokenizer_sha = api['sources']['tts/models/qwen3_tts/speech_tokenizer.py']
    # post_load_hook wraps the vocoder in mx.compile. Its _gc_func proxy
    # forwards chunked_decode to the original module, but the proxy's class
    # does not own that method. Observe the bound method's real receiver and
    # leave the compiled callable itself untouched.
    bound_decode = model.speech_tokenizer.decoder.chunked_decode
    if not inspect.ismethod(bound_decode):
        raise RuntimeError('Expected the single decoder to expose its original bound method.')
    decoder = bound_decode.__self__
    decoder_class = type(decoder)
    original = decoder_class.chunked_decode
    if bound_decode.__func__ is not original:
        raise RuntimeError('Single decoder has an unexpected instance-level override.')
    for method, expected in [(model.generate, qwen_sha), (model.generate_custom_voice, qwen_sha),
                             (model._generate_with_instruct, qwen_sha), (model.speech_tokenizer.decode, tokenizer_sha), (original, tokenizer_sha)]:
        source = inspect.getsourcefile(method)
        if not source or g.file_sha(Path(source)) != expected:
            raise RuntimeError('Loaded single-utterance implementation differs from its fingerprint.')
    signature = inspect.signature(original)
    if signature.parameters['chunk_size'].default != 300 or signature.parameters['left_context_size'].default != 25:
        raise RuntimeError('Single decoder defaults changed; inspect before generating repairs.')
    calls = []

    def observed(instance, codes, chunk_size=300, left_context_size=25):
        if instance is not decoder:
            return original(instance, codes, chunk_size=chunk_size, left_context_size=left_context_size)
        tokens = int(codes.shape[-1])
        if tokens < 1 or tokens > MAX_CODEC_TOKENS or chunk_size != 300 or left_context_size != 25:
            raise RuntimeError('Repair exceeds the verified one-chunk 300-token decoder limit.')
        calls.append({'codecTokens': tokens, 'chunkSize': chunk_size, 'leftContextSize': left_context_size, 'chunks': 1})
        return original(instance, codes, chunk_size=chunk_size, left_context_size=left_context_size)

    # Do not assign a callable to an mlx.nn.Module instance: its attribute
    # machinery can wrap the decoder. This process-local class observer always
    # restores the unmodified method, including on generation failures.
    decoder_class.chunked_decode = observed
    try:
        yield calls
    finally:
        decoder_class.chunked_decode = original


def one_result(results, calls, max_tokens):
    if len(results) != 1:
        raise RuntimeError('Expected one complete single-utterance result.')
    result = results[0]
    if getattr(result, 'is_streaming_chunk', False) or type(result.token_count) is not int or not 0 < result.token_count <= MAX_CODEC_TOKENS or result.token_count >= max_tokens - 1:
        raise RuntimeError('Invalid, truncated or more-than-300-token repair; review its seed/text.')
    expected = [{'codecTokens': result.token_count, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]
    if calls != expected:
        raise RuntimeError('Observed decoding does not match the claimed one-chunk single result.')
    return result


def read_manifest(audio_dir, keys):
    source = (audio_dir / 'manifest.js').read_text()
    match = re.search(r'window\.NumberForestVoiceClips\s*=\s*({.*})\s*;\s*$', source, re.S)
    manifest = json.loads(match.group(1)) if match else None
    if not isinstance(manifest, dict) or set(manifest) != set(keys):
        raise RuntimeError('Active candidate index does not contain exactly the base corpus keys.')
    if any(not isinstance(url, str) or '/' not in url for url in manifest.values()):
        raise RuntimeError('Invalid candidate audio paths.')
    return manifest


def save_progress(scratch, base, plan, repairs):
    receipt = {'schema': SCHEMA, 'baseProfileFingerprint': base['profileFingerprint'], 'plan': plan, 'repairs': repairs}
    g.atomic_write(scratch / 'repair-progress.json', json.dumps(receipt, ensure_ascii=False, indent=2))


def publish(audio_dir, base, base_sha, plan, repairs, current_manifest):
    if set(repairs) != {item['key'] for item in plan}:
        raise RuntimeError('Incomplete repair plan; active manifest is unchanged.')
    if g.file_sha(audio_dir / 'generation.json') != base_sha:
        raise RuntimeError('Bulk receipt changed during repair; active manifest is unchanged.')
    manifest = {}
    for key, original in base['clips'].items():
        row = repairs.get(key, original)
        if not intact_clip(row, row, audio_dir):
            raise RuntimeError('Audio changed before publishing repairs: ' + key)
        manifest[key] = current_manifest[key].rsplit('/', 1)[0] + '/' + row['filename']
    if set(manifest) != set(current_manifest):
        raise RuntimeError('Repair would change the index key set.')
    body = '/* Curated single-utterance repairs; bulk provenance is retained in generation.json. */\nwindow.NumberForestVoiceClips = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n'
    receipt = {'schema': SCHEMA, 'baseProfileFingerprint': base['profileFingerprint'], 'baseGenerationSha256': base_sha,
               'plan': plan, 'planFingerprint': g.digest(plan), 'repairs': repairs,
               'manifestSha256': hashlib.sha256(body.encode()).hexdigest()}
    g.atomic_write(audio_dir / 'repairs.json', json.dumps(receipt, ensure_ascii=False, indent=2))
    g.atomic_write(audio_dir / 'manifest.js', body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--audio-dir', type=Path, required=True, help='Complete independent bulk output; never current assets/voice')
    parser.add_argument('--scratch', type=Path, required=True)
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--plan', type=Path, required=True)
    parser.add_argument('--dry-run', action='store_true', help='Verify the complete bulk profile, plan and reusable repair hashes without loading a model or writing')
    args = parser.parse_args()
    audio_dir, scratch, model_path = args.audio_dir.resolve(), args.scratch.resolve(), args.model.resolve()
    if not args.dry_run and audio_dir == (g.PROJECT / 'assets' / 'voice').resolve():
        parser.error('Use an independent candidate --audio-dir; repair does not write current assets/voice.')
    lock = None
    try:
        if not args.dry_run:
            import fcntl
            locks = g.PROJECT / '.local' / 'voice-locks'; locks.mkdir(parents=True, exist_ok=True)
            lock = (locks / (hashlib.sha256(str(audio_dir).encode()).hexdigest()[:20] + '.lock')).open('a')
            try: fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError: raise RuntimeError('Another generator or repair process is writing this audio directory.')
        base, rows, base_sha = verify_base(audio_dir, model_path)
        plan = read_plan(args.plan, rows)
        api = single_api_identity()
        entries = prepare_entries(base, rows, plan, api)
        current_manifest = read_manifest(audio_dir, base['clips'])
        repairs = load_repairs(entries, scratch, audio_dir, base['profileFingerprint'])
        pending = [key for key in entries if key not in repairs]
        if args.dry_run:
            print(json.dumps({'baseProfileFingerprint': base['profileFingerprint'], 'baseClips': len(rows), 'planned': len(plan), 'reusable': len(repairs), 'pending': pending}, ensure_ascii=False, indent=2))
            return
        scratch.mkdir(parents=True, exist_ok=True); (scratch / 'raw').mkdir(exist_ok=True)
        if pending:
            os.environ['HF_HUB_OFFLINE'] = '1'; os.environ['TRANSFORMERS_OFFLINE'] = '1'
            os.environ.setdefault('HF_HOME', str(scratch / 'hf-cache')); os.environ.setdefault('XDG_CACHE_HOME', str(scratch / 'cache'))
            import mlx.core as mx
            import numpy as np
            import soundfile as sf
            from mlx_audio.tts.utils import load_model
            model = load_model(str(model_path))
            with observe_decoder(model, api) as calls:
                for key in pending:
                    row = entries[key]; config = row['profile']['sampling']; calls.clear(); mx.random.seed(row['seed'])
                    result = one_result(list(model.generate(text=row['spoken'], voice=g.VOICE, instruct=g.INSTRUCT, lang_code=g.LANGUAGE,
                        temperature=config['temperature'], max_tokens=config['maxTokens'], stream=False)), calls, config['maxTokens'])
                    repairs[key] = {**g.encode_result(result, row, scratch, audio_dir, np, sf), 'decoderCalls': list(calls)}
                    save_progress(scratch, base, plan, repairs)
                    print(json.dumps({'key': key, 'filename': row['filename'], 'tokens': result.token_count, 'audioSeconds': repairs[key]['audioSeconds'], 'decoderCalls': calls}, ensure_ascii=False), flush=True)
        publish(audio_dir, base, base_sha, plan, repairs, current_manifest)
        print('COMPLETE', json.dumps({'baseClips': len(rows), 'repaired': len(repairs)}), flush=True)
    finally:
        if lock is not None:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_UN); lock.close()


if __name__ == '__main__':
    main()
