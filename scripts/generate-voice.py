#!/usr/bin/env python3
"""Generate complete Chinese utterances locally; resume after each saved MP3.

Requires Python 3.12+, Node.js, ffmpeg, mlx-audio and soundfile in a project-local
virtual environment. Model weights must already exist at --model. No service
calls, credentials, voice cloning or model downloads are performed here.
"""
import argparse
import hashlib
import importlib.metadata
import inspect
import json
import math
import os
import re
import shutil
import subprocess
import time
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
INSTRUCT = '用温暖、自然的普通话，像亲切的幼儿老师一样说话。语速稍慢，停顿清楚，语气有好奇心，不要夸张地拖长音。'
MODEL_ID = 'mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit'
MODEL_REVISION = '41d3337e8b7f2843a75841595fc14e4b9a7a4b96'
PROFILE_SCHEMA = 2
VOICE = 'Serena'
LANGUAGE = 'Chinese'
POSTPROCESS = ['-af', 'loudnorm=I=-18:TP=-2:LRA=7', '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k']


def normalize_text(text):
    return re.sub(r'[？?]', '。', re.sub(r'[！!]', '。', re.sub(r'\s+', '', text)))


def chinese_number(value):
    digits = '零一二三四五六七八九'
    if value < 10:
        return digits[value]
    if value < 100:
        return (digits[value // 10] if value >= 20 else '') + '十' + (digits[value % 10] if value % 10 else '')
    raise ValueError('Add an explicit pronunciation rule for numbers >= 100')


def spoken_text(text):
    text = re.sub(r'\s+', '', text)
    text = re.sub(r'(\d{1,2}):(00|30)', lambda match: chinese_number(int(match[1])) + ('点整' if match[2] == '00' else '点半'), text)
    if re.search(r'\d+:\d+', text):
        raise ValueError('Add an explicit pronunciation rule for non-whole/half-hour time: ' + text)
    text = re.sub(r'(?<![\d第])2(?=[颗个篮袋])', '两', text)
    text = re.sub(r'\d+', lambda match: chinese_number(int(match[0])), text)
    return text.replace('×', '乘').replace('÷', '除以')


def atomic_write(path, text):
    temporary = path.with_suffix(path.suffix + '.tmp')
    temporary.write_text(text, encoding='utf-8')
    os.replace(temporary, path)


def read_corpus():
    data = json.loads(subprocess.check_output(['node', str(PROJECT / 'scripts' / 'voice-corpus.cjs')], text=True))
    rows, seen = [], set()
    sources = [('common', data['common']), ('hint', data['guidance']), ('prompt', sorted(data['prompts'], key=lambda text: (len(spoken_text(text)), text)))]
    for kind, texts in sources:
        for text in texts:
            key = normalize_text(text)
            if key in seen:
                continue
            seen.add(key)
            rows.append({'key': key, 'text': text, 'spoken': spoken_text(text), 'kind': kind})
    return rows


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def file_sha(path):
    before = path.stat()
    sha = hashlib.sha256()
    with path.open('rb') as file:
        for chunk in iter(lambda: file.read(8 * 1024 * 1024), b''):
            sha.update(chunk)
    after = path.stat()
    if (before.st_size, before.st_mtime_ns) != (after.st_size, after.st_mtime_ns):
        raise RuntimeError('File changed while fingerprinting: ' + str(path))
    return sha.hexdigest()


def engine_identity():
    # Read installed metadata/source without importing MLX or loading a model.
    packages = ['mlx-audio', 'mlx', 'mlx-metal', 'numpy', 'soundfile', 'transformers', 'tokenizers', 'huggingface-hub']
    versions = {name: importlib.metadata.version(name) for name in packages}
    distribution = importlib.metadata.distribution('mlx-audio')
    root = Path(distribution.locate_file('mlx_audio')).resolve()
    sources = sorted((root / 'tts' / 'models' / 'qwen3_tts').rglob('*.py'))
    # Include shared sampling and batch-session code, not only the public API.
    sources += sorted(path for path in root.rglob('*.py') if path not in sources and
                      ('batch' in path.name or 'sampl' in path.name or path.name == 'utils.py'))
    required = {'tts/models/qwen3_tts/qwen3_tts.py', 'tts/models/qwen3_tts/speech_tokenizer.py',
                'tts/models/qwen3_tts/continuous_batching.py'}
    fingerprints = {path.relative_to(root).as_posix(): file_sha(path) for path in sources}
    if not required.issubset(fingerprints):
        raise RuntimeError('Unsupported MLX-Audio source layout; review its actual batch/decoder path first.')
    return {'versions': versions, 'sources': fingerprints}


def make_plan(rows, batch_size, seed):
    return [{'offset': offset, 'seed': seed + offset, 'keys': [row['key'] for row in rows[offset:offset + batch_size]]}
            for offset in range(0, len(rows), batch_size)]


def build_profile(rows, model_path, args):
    if not model_path.is_dir():
        raise RuntimeError('Model weights must already exist at --model to verify generation identity.')
    model_files = sorted(path for path in model_path.rglob('*') if path.is_file() and
                         not any(part in {'.git', '.cache', '__pycache__'} for part in path.relative_to(model_path).parts))
    if not any(path.suffix == '.safetensors' for path in model_files):
        raise RuntimeError('No safetensors model weights found at --model.')
    files = [{'path': path.relative_to(model_path).as_posix(), 'bytes': path.stat().st_size, 'sha256': file_sha(path)}
             for path in model_files]
    ffmpeg = subprocess.check_output(['ffmpeg', '-version'], text=True)
    return {
        'schema': PROFILE_SCHEMA,
        'model': {'sourceHint': MODEL_ID, 'revisionHint': MODEL_REVISION, 'files': files},
        'engine': engine_identity(),
        'apiPath': 'Model.batch_generate(stream=False, no reference) -> create_tts_batch_session -> Qwen3TTSBatchSession -> Model._decode_generated_codes',
        'decoder': {'strategy': 'whole-utterance-v1', 'decodeChunk': 'max(1, len(generated_codes))', 'decodeContext': 0,
                    'method': 'original bound _decode_generated_codes -> speech_tokenizer.decoder'},
        'generatorSha256': file_sha(Path(__file__)),
        'voice': VOICE, 'language': LANGUAGE, 'instruction': INSTRUCT,
        'sampling': {'temperature': args.temperature, 'maxTokens': args.max_tokens,
                     'seed': args.seed, 'seedStrategy': 'base plus immutable full-corpus batch offset',
                     'otherOptions': 'model generation_config.json / fingerprinted library defaults'},
        'batchSize': args.batch_size,
        'corpus': [{'key': row['key'], 'spoken': row['spoken']} for row in rows],
        'batches': make_plan(rows, args.batch_size, args.seed),
        'postprocess': {'input': 'PCM_16 WAV', 'ffmpegArguments': POSTPROCESS,
                        'ffmpegVersion': ffmpeg.splitlines()[0], 'ffmpegBuildSha256': hashlib.sha256(ffmpeg.encode()).hexdigest()}
    }


def name_rows(rows, fingerprint):
    return [{**row, 'filename': 'serena-' + hashlib.sha256((fingerprint + '\0' + row['key']).encode()).hexdigest()[:20] + '.mp3'}
            for row in rows]


def install_whole_utterance_decoder(model, expected_engine=None):
    original = model._decode_generated_codes
    parameters = inspect.signature(original).parameters
    if not {'generated_codes', 'decode_chunk', 'decode_ctx'}.issubset(parameters):
        raise RuntimeError('Decoder signature changed; review before installing the whole-utterance adapter.')
    if any(parameters[name].kind == inspect.Parameter.POSITIONAL_ONLY for name in ['decode_chunk', 'decode_ctx']):
        raise RuntimeError('Decoder no longer accepts explicit chunk/context keyword arguments.')
    if expected_engine is not None:
        if getattr(model.config, 'tts_model_type', None) != 'custom_voice':
            raise RuntimeError('This generation profile requires a CustomVoice model.')
        expected = expected_engine['sources']['tts/models/qwen3_tts/qwen3_tts.py']
        for method in [original, model.batch_generate, model.create_tts_batch_session]:
            source = inspect.getsourcefile(method)
            if not source or file_sha(Path(source)) != expected:
                raise RuntimeError('Loaded generation implementation differs from the fingerprinted source.')

    def whole_utterance(generated_codes, *, decode_chunk=None, decode_ctx=None):
        return original(generated_codes, decode_chunk=max(1, len(generated_codes)), decode_ctx=0)

    # This is an instance-only adapter. No installed package files are modified.
    model._decode_generated_codes = whole_utterance
    return original


def load_progress(rows, scratch, output, fingerprint, regenerate=False):
    if regenerate:
        return {}
    progress = {}
    # The complete receipt travels with published audio, so a fresh checkout can
    # reuse verified recordings without trusting legacy filename-only matches.
    for state_path in [scratch / 'voice-progress.json', output / 'generation.json']:
        try:
            state = json.loads(state_path.read_text()) if state_path.exists() else {}
        except (OSError, ValueError):
            continue
        if not isinstance(state, dict) or state.get('schema') != PROFILE_SCHEMA or state.get('profileFingerprint') != fingerprint:
            continue
        if digest(state.get('profile')) != fingerprint:
            continue
        previous = state.get('clips', {})
        if not isinstance(previous, dict):
            continue
        for row in rows:
            if row['key'] in progress:
                continue
            saved = previous.get(row['key'])
            if not isinstance(saved, dict) or any(saved.get(key) != row[key] for key in ['key', 'spoken', 'filename']):
                continue
            duration = saved.get('audioSeconds')
            if type(duration) not in (int, float) or not math.isfinite(duration) or duration < 0.4:
                continue
            path = output / row['filename']
            try:
                if path.is_file() and path.stat().st_size > 0 and saved.get('audioSha256') == file_sha(path):
                    progress[row['key']] = {**saved, **row}
            except OSError:
                continue
    # A matching name or valid MP3 container alone is not proof of voice identity.
    return progress


def coverage(progress, rows, output, fingerprint):
    expected = {kind: sum(row['kind'] == kind for row in rows) for kind in ['common', 'hint', 'prompt']}
    complete = {kind: sum(row['kind'] == kind and row['key'] in progress for row in rows) for kind in expected}
    return {'voice': VOICE, 'profileFingerprint': fingerprint, 'updatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'expected': expected, 'complete': complete, 'clips': len(progress), 'audioSeconds': sum(row['audioSeconds'] for row in progress.values()), 'bytes': sum((output / row['filename']).stat().st_size for row in progress.values()), 'missing': [row['text'] for row in rows if row['key'] not in progress]}


def save(progress, rows, scratch, output, url_prefix, profile):
    fingerprint = digest(profile)
    receipt = {'schema': PROFILE_SCHEMA, 'profileFingerprint': fingerprint, 'profile': profile, 'clips': progress}
    atomic_write(scratch / 'voice-progress.json', json.dumps(receipt, ensure_ascii=False, indent=2))
    # Partial/small-sample runs retain any existing valid product manifest.
    # Read their generated filenames from the progress receipt instead.
    if all(row['key'] in progress for row in rows):
        manifest = {row['key']: url_prefix.rstrip('/') + '/' + progress[row['key']]['filename'] for row in rows}
        atomic_write(output / 'generation.json', json.dumps(receipt, ensure_ascii=False, indent=2))
        atomic_write(output / 'manifest.js', '/* Generated offline with Qwen3-TTS / Serena; profile ' + fingerprint + '. */\nwindow.NumberForestVoiceClips = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n')
    report = coverage(progress, rows, output, fingerprint)
    atomic_write(scratch / 'voice-coverage.json', json.dumps(report, ensure_ascii=False, indent=2))
    return report


def pending_batches(rows, progress, plan, limit=None):
    by_key = {row['key']: row for row in rows}
    remaining = limit
    for batch in plan:
        wanted = [key for key in batch['keys'] if key not in progress]
        if remaining is not None:
            wanted = wanted[:remaining]
            remaining -= len(wanted)
        if wanted:
            # Even on partial resume or --limit, keep the original batch mates
            # and seed. Otherwise the same profile could describe other sampling.
            yield batch, [by_key[key] for key in batch['keys']], set(wanted)
        if remaining == 0:
            break


def ordered_results(results, count, max_tokens):
    if len(results) != count:
        raise RuntimeError('Batch did not produce one result per text.')
    by_index = {}
    for result in results:
        index = result.sequence_idx
        if type(index) is not int or index < 0 or index >= count or index in by_index:
            raise RuntimeError('Duplicate or invalid batch sequence_idx; no results from this batch were saved.')
        if getattr(result, 'is_streaming_chunk', False):
            raise RuntimeError('Expected a complete utterance, not a streaming chunk.')
        if type(result.token_count) is not int or result.token_count < 1 or result.token_count >= max_tokens - 1:
            raise RuntimeError('Invalid or truncated token output; inspect before resuming.')
        by_index[index] = result
    return [by_index[index] for index in range(count)]


def encode_result(result, row, scratch, output, np, sf):
    samples = np.asarray(result.audio)
    if samples.ndim != 1 or not isinstance(result.sample_rate, int) or result.sample_rate <= 0:
        raise RuntimeError('Expected a mono waveform with a valid sample rate: ' + row['text'])
    duration = len(samples) / result.sample_rate
    if not np.all(np.isfinite(samples)) or duration < 0.4:
        raise RuntimeError('Invalid audio; inspect before resuming: ' + row['text'])
    raw = scratch / 'raw' / Path(row['filename']).with_suffix('.wav')
    temporary_wav = raw.with_suffix('.tmp.wav')
    sf.write(temporary_wav, samples, result.sample_rate, subtype='PCM_16')
    os.replace(temporary_wav, raw)
    staging = output / (row['filename'] + '.tmp.mp3')
    subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(raw), *POSTPROCESS, str(staging)], check=True)
    # Probe headers are not enough: decode all frames to the end before reuse.
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(staging), '-f', 'null', '-'], check=True)
    os.replace(staging, output / row['filename'])
    return {**row, 'audioSeconds': duration, 'tokens': result.token_count,
            'audioSha256': file_sha(output / row['filename']), 'rawSha256': file_sha(raw),
            'rawFile': str(raw.relative_to(scratch))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scratch', type=Path, default=PROJECT / '.local' / 'tts-research')
    parser.add_argument('--model', type=Path, help='Local Qwen3-TTS CustomVoice model directory; defaults to scratch/models/qwen3-1.7b-custom-8bit')
    parser.add_argument('--output', type=Path, default=PROJECT / 'assets' / 'voice')
    parser.add_argument('--url-prefix', default='assets/voice')
    parser.add_argument('--batch-size', type=int, default=8)
    parser.add_argument('--limit', type=int, help='Save at most this many missing clips; retain full planned batches for reproducible sampling')
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--temperature', type=float, default=0.7)
    parser.add_argument('--max-tokens', type=int, default=384)
    parser.add_argument('--regenerate', action='store_true', help='Ignore matching progress; generate into a separate candidate output before replacing product audio')
    parser.add_argument('--dry-run', action='store_true', help='Verify model/source/audio fingerprints and print compatible coverage without loading MLX or writing files')
    args = parser.parse_args()
    if args.batch_size < 1 or (args.limit is not None and args.limit < 1):
        parser.error('batch-size and limit must be positive')
    if args.seed < 0 or args.max_tokens < 2 or not math.isfinite(args.temperature) or args.temperature < 0:
        parser.error('seed and temperature must be nonnegative; max-tokens must be at least 2')
    scratch, output = args.scratch.resolve(), args.output.resolve()
    if args.regenerate and not args.dry_run and (output / 'manifest.js').exists():
        parser.error('--regenerate requires a separate candidate --output without an existing manifest.js; keep active audio intact until the candidate is complete')
    rows = read_corpus()
    model_path = (args.model or scratch / 'models' / 'qwen3-1.7b-custom-8bit').resolve()
    if args.dry_run:
        profile = build_profile(rows, model_path, args)
        fingerprint = digest(profile)
        rows = name_rows(rows, fingerprint)
        progress = load_progress(rows, scratch, output, fingerprint, args.regenerate)
        print(json.dumps(coverage(progress, rows, output, fingerprint), ensure_ascii=False, indent=2))
        return
    scratch.mkdir(parents=True, exist_ok=True)
    output.mkdir(parents=True, exist_ok=True)
    # One writer per output directory. Locks are automatically released on exit.
    import fcntl
    lock_directory = PROJECT / '.local' / 'voice-locks'
    lock_directory.mkdir(parents=True, exist_ok=True)
    lock_path = lock_directory / (hashlib.sha256(str(output).encode()).hexdigest()[:20] + '.lock')
    lock = lock_path.open('a')
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        raise SystemExit('Another voice generator is writing to this output directory.')
    try:
        profile = build_profile(rows, model_path, args)
        fingerprint = digest(profile)
        rows = name_rows(rows, fingerprint)
        progress = load_progress(rows, scratch, output, fingerprint, args.regenerate)
        jobs = list(pending_batches(rows, progress, profile['batches'], args.limit))
        if not jobs:
            save(progress, rows, scratch, output, args.url_prefix, profile)
            print('Already complete')
            return
        if not shutil.which('ffmpeg'):
            raise SystemExit('ffmpeg is required to encode browser-compatible MP3 files.')
        os.environ.setdefault('HF_HOME', str(scratch / 'hf-cache'))
        os.environ.setdefault('XDG_CACHE_HOME', str(scratch / 'cache'))
        os.environ['HF_HUB_OFFLINE'] = '1'
        os.environ['TRANSFORMERS_OFFLINE'] = '1'
        import mlx.core as mx
        import numpy as np
        import soundfile as sf
        from mlx_audio.tts.utils import load_model
        model = load_model(str(model_path))
        install_whole_utterance_decoder(model, profile['engine'])
        # Save provenance/progress now; the active manifest remains intact until
        # every corpus row has a verified, matching-profile MP3.
        save(progress, rows, scratch, output, args.url_prefix, profile)
        (scratch / 'raw').mkdir(exist_ok=True)
        atomic_write(scratch / 'voice-corpus.json', json.dumps(rows, ensure_ascii=False, indent=2))
        for plan, batch, wanted in jobs:
            batch_started = time.monotonic()
            mx.random.seed(plan['seed'])
            results = ordered_results(list(model.batch_generate(
                texts=[row['spoken'] for row in batch], voices=[VOICE] * len(batch), instructs=[INSTRUCT] * len(batch),
                lang_code=LANGUAGE, temperature=args.temperature, max_tokens=args.max_tokens, stream=False)), len(batch), args.max_tokens)
            completed_batch = {}
            for row, result in zip(batch, results):
                if row['key'] in wanted:
                    completed_batch[row['key']] = {**encode_result(result, row, scratch, output, np, sf),
                        'batchOffset': plan['offset'], 'batchSeed': plan['seed'], 'peakMemoryGB': mx.get_peak_memory() / 1e9}
            progress.update(completed_batch)
            report = save(progress, rows, scratch, output, args.url_prefix, profile)
            elapsed = time.monotonic() - batch_started
            log = {'profileFingerprint': fingerprint, 'batchOffset': plan['offset'], 'batchSeed': plan['seed'],
                   'batchSize': len(batch), 'savedClips': len(completed_batch), 'seconds': elapsed,
                   'clipsPerSecond': len(completed_batch) / elapsed, 'completed': report['complete'],
                   'audioSeconds': sum(result.samples / result.sample_rate for result in results), 'peakMemoryGB': mx.get_peak_memory() / 1e9}
            with (scratch / 'voice-batches.jsonl').open('a') as file:
                file.write(json.dumps(log) + '\n')
            print(json.dumps(log), flush=True)
        report = save(progress, rows, scratch, output, args.url_prefix, profile)
        print('FINISHED' if not report['missing'] else 'PARTIAL', json.dumps(report['complete']), flush=True)
    finally:
        fcntl.flock(lock, fcntl.LOCK_UN)
        lock.close()
        # Keep the lock inode: unlinking after unlock can race with a new writer.


if __name__ == '__main__':
    main()
