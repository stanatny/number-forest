#!/usr/bin/env python3
"""Generate an explicit practice-narration corpus into an independent candidate.

No downloads, original-voice writes, implicit pronunciation conversion, or
publication. Default: verified native single API. Optional batch-whole mode has
its own fixed batch mates/seeds and observes each actual decoder invocation.
"""
import argparse
from contextlib import contextmanager
import copy
import hashlib
import importlib.util
import inspect
import json
import os
from pathlib import Path
import re
import sys
import time
from types import SimpleNamespace

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('practice_voice_repair', ROOT / 'scripts/repair-voice.py')
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)
g = r.g
INSTRUCTION = '用亲切、自然、清晰的普通话读题。保持正常语速，词语连贯，逗号处短暂停顿，不要刻意放慢或拉长字音。数字和数量单位读清楚。'
SCHEMA = 1
MAX_CODEC_TOKENS = 300


def read_corpus(path):
    document = json.loads(path.read_text())
    rows = document.get('rows') if isinstance(document, dict) else document
    if not isinstance(rows, list) or not rows:
        raise ValueError('Corpus must contain a nonempty rows list.')
    seen = set()
    for row in rows:
        if not isinstance(row, dict) or any(not isinstance(row.get(k), str) or not row[k].strip() for k in ['key', 'text', 'spoken', 'kind']):
            raise ValueError('Every row needs explicit key/text/spoken/kind strings.')
        if row['key'] != g.normalize_text(row['text']) or row['key'] in seen:
            raise ValueError('Duplicate or non-normalized corpus key: ' + row['key'])
        if not isinstance(row.get('chapters'), list) or not row['chapters'] or any(not isinstance(c, str) or not c for c in row['chapters']):
            raise ValueError('Every row needs a nonempty chapters list.')
        seen.add(row['key'])
    return document, rows


def protected_snapshot():
    """Bind all old active audio, not only the manifest filenames."""
    paths = [ROOT / 'scripts' / name for name in ['generate-voice.py', 'repair-voice.py', 'repair-voice-pacing.py']]
    for directory in [ROOT / 'assets/voice', ROOT / 'assets/companion/voice']:
        paths.extend(p for p in directory.iterdir() if p.is_file())
    return {p.relative_to(ROOT).as_posix(): g.file_sha(p) for p in sorted(paths)}


def identity(model):
    current = g.build_profile([], model, SimpleNamespace(batch_size=1, seed=43, temperature=.7, max_tokens=384))
    base = json.loads((ROOT / 'assets/voice/generation.json').read_text())
    for field in ['model', 'engine', 'postprocess']:
        if current[field] != base['profile'][field]:
            raise ValueError('Current environment differs from the verified teacher voice: ' + field)
    api = r.single_api_identity()
    pacing = json.loads((ROOT / 'assets/voice/pacing-repairs.json').read_text())
    if any(row['profile']['implementation'] != api for row in pacing['patches'].values()):
        raise ValueError('Current single API differs from teacher pacing repairs.')
    config = json.loads((model / 'config.json').read_text())['talker_config']
    if config['spk_id'].get('serena') != 3066 or config['spk_is_dialect'].get('serena') is not False:
        raise ValueError('Expected the existing non-dialect Serena speaker.')
    return {**{field: current[field] for field in ['model', 'engine', 'postprocess']},
            'singleApi': api, 'generatorScriptSha256': g.file_sha(Path(__file__)),
            'helperScriptSha256': {name: g.file_sha(ROOT / 'scripts' / name) for name in ['generate-voice.py', 'repair-voice.py']}}


def make_entries(rows, engine, mode, batch_size, seed, temperature, max_tokens):
    ordered = sorted(rows, key=lambda row: (len(row['spoken']), row['key']))
    size = batch_size if mode == 'batch-whole' else 1
    batches = []
    entries = {}
    for offset in range(0, len(ordered), size):
        members = ordered[offset:offset + size]
        batch = {'offset': offset, 'seed': seed + offset if mode == 'batch-whole' else seed,
                 'keys': [row['key'] for row in members]}
        batches.append(batch)
        for row in members:
            profile = {
                'schema': SCHEMA, 'identityFingerprint': g.digest(engine), 'key': row['key'],
                'text': row['text'], 'spoken': row['spoken'], 'voice': 'Serena', 'language': 'Chinese',
                'instruction': INSTRUCTION, 'mode': mode,
                'apiPath': ('Model.generate -> generate_custom_voice -> _generate_with_instruct -> speech_tokenizer.decode -> decoder.chunked_decode'
                            if mode == 'single' else 'Model.batch_generate -> Qwen3TTSBatchSession -> observed original Model._decode_generated_codes -> original compiled decoder'),
                'decoder': ({'chunkSize': 300, 'leftContextSize': 25, 'maximumAcceptedCodecTokens': MAX_CODEC_TOKENS}
                            if mode == 'single' else {'chunkSize': 'complete generated token count', 'leftContextSize': 0,
                                                     'actualDecoderCallsPerUtterance': 1, 'maximumAcceptedCodecTokens': MAX_CODEC_TOKENS}),
                'sampling': {'temperature': temperature, 'maxTokens': max_tokens, 'seed': batch['seed'],
                             'seedStrategy': 'reset before each native single utterance' if mode == 'single' else 'base plus immutable full-corpus batch offset',
                             'otherOptions': 'fingerprinted generation_config.json and library defaults'},
                'postprocess': engine['postprocess'], 'noReferenceAudio': True,
            }
            if mode == 'batch-whole':
                profile['batch'] = {**batch, 'members': [{'key': item['key'], 'spoken': item['spoken']} for item in members]}
            fingerprint = g.digest(profile)
            filename = 'serena-practice-' + hashlib.sha256((fingerprint + '\0' + row['key']).encode()).hexdigest()[:20] + '.mp3'
            entries[row['key']] = {**copy.deepcopy(row), 'filename': filename, 'profile': profile, 'profileFingerprint': fingerprint}
    return entries, batches


def waveform_sha(audio, np):
    return hashlib.sha256(np.asarray(audio, dtype='<f4').tobytes()).hexdigest()


@contextmanager
def observe_batch_decoder(model, engine, np):
    """Call the exact original decode function with a transparent self proxy.

    Only the proxy's decoder call is instrumented. The real compiled decoder,
    weights and installed source remain unchanged. This avoids modifying an
    mlx.nn.Module's decoder attribute or guessing callback completion order.
    """
    original = model._decode_generated_codes
    expected = engine['engine']['sources']['tts/models/qwen3_tts/qwen3_tts.py']
    for method in [original, model.batch_generate, model.create_tts_batch_session]:
        source = inspect.getsourcefile(method)
        if not source or g.file_sha(Path(source)) != expected:
            raise ValueError('Loaded batch implementation differs from its source fingerprint.')
    if not inspect.ismethod(original) or getattr(model.config, 'tts_model_type', None) != 'custom_voice':
        raise ValueError('Expected an original bound CustomVoice decoder helper.')
    params = inspect.signature(original).parameters
    if params['decode_chunk'].default != 15 or params['decode_ctx'].default != 5:
        raise ValueError('Original batch decoder defaults changed; review before adapting.')
    real_decoder = model.speech_tokenizer.decoder
    records = []

    def whole(generated_codes, *, decode_chunk=None, decode_ctx=None):
        count = len(generated_codes)
        if not 0 < count <= MAX_CODEC_TOKENS:
            raise ValueError('Batch utterance exceeds the verified complete-decoder limit.')
        observed = []

        class DecoderCounter:
            def __getattr__(self, name):
                return getattr(real_decoder, name)

            def __call__(self, codes):
                tokens = int(codes.shape[-1])
                if tokens != count:
                    raise ValueError('Decoder received a partial token block.')
                observed.append({'codecTokens': tokens, 'inputCodesSha256': hashlib.sha256(np.asarray(codes).tobytes()).hexdigest()})
                return real_decoder(codes)

        proxy = SimpleNamespace(speech_tokenizer=SimpleNamespace(decoder=DecoderCounter()))
        audio = original.__func__(proxy, generated_codes, decode_chunk=count, decode_ctx=0)
        if len(observed) != 1:
            raise ValueError('Expected exactly one actual original-decoder invocation.')
        records.append({'codecTokens': count, 'chunkSize': count, 'leftContextSize': 0, 'chunks': 1,
                        'actualDecoderCalls': observed, 'floatWaveformSha256': waveform_sha(audio, np)})
        return audio

    model._decode_generated_codes = whole
    try:
        yield records
    finally:
        model._decode_generated_codes = original


def match_batch_results(results, count, max_tokens, traces, np):
    ordered = g.ordered_results(results, count, max_tokens)
    if len(traces) != count:
        raise ValueError('Not every batch output has a decoder observation.')
    unmatched = list(traces)
    matched = []
    for index, result in enumerate(ordered):
        fingerprint = waveform_sha(result.audio, np)
        candidates = [item for item in unmatched if item['floatWaveformSha256'] == fingerprint and item['codecTokens'] == result.token_count]
        if len(candidates) != 1:
            raise ValueError('Ambiguous/missing waveform-to-sequence_idx binding; do not assign text by callback order.')
        trace = candidates[0]
        unmatched.remove(trace)
        matched.append((result, {**trace, 'sequenceIdx': index, 'alignment': 'returned sequence_idx plus exact float waveform SHA-256'}))
    return matched


def intact(saved, expected, output, scratch):
    if not isinstance(saved, dict) or any(saved.get(k) != expected[k] for k in ['key', 'text', 'spoken', 'kind', 'chapters', 'filename', 'profileFingerprint', 'profile']):
        return False
    if g.digest(saved['profile']) != saved['profileFingerprint'] or type(saved.get('tokens')) is not int or not 0 < saved['tokens'] <= MAX_CODEC_TOKENS:
        return False
    if saved['tokens'] >= saved['profile']['sampling']['maxTokens'] - 1:
        return False
    try:
        raw = scratch / 'raw' / Path(saved['filename']).with_suffix('.wav')
        if g.file_sha(output / saved['filename']) != saved['audioSha256'] or g.file_sha(raw) != saved['rawSha256']:
            return False
    except (OSError, KeyError):
        return False
    calls = saved.get('decoderCalls', [])
    if saved['profile']['mode'] == 'single':
        return calls == [{'codecTokens': saved['tokens'], 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]
    if saved['profile']['mode'] != 'batch-whole' or not isinstance(calls, list) or len(calls) != 1 or not isinstance(calls[0], dict):
        return False
    call = calls[0]
    actual = call.get('actualDecoderCalls')
    batch = saved['profile'].get('batch', {})
    keys, members = batch.get('keys'), batch.get('members')
    index = call.get('sequenceIdx')
    if not isinstance(keys, list) or not all(isinstance(key, str) for key in keys) or len(keys) != len(set(keys)) or type(index) is not int or not 0 <= index < len(keys) or keys[index] != saved['key']:
        return False
    if not isinstance(members, list) or not all(isinstance(item, dict) for item in members) or [item.get('key') for item in members] != keys or members[index].get('spoken') != saved['spoken']:
        return False
    if not isinstance(actual, list) or len(actual) != 1 or not isinstance(actual[0], dict) or type(actual[0].get('codecTokens')) is not int or actual[0]['codecTokens'] != saved['tokens']:
        return False
    codes_sha = actual[0].get('inputCodesSha256')
    wave_sha = saved.get('floatWaveformSha256')
    if not isinstance(codes_sha, str) or not re.fullmatch('[a-f0-9]{64}', codes_sha) or not isinstance(wave_sha, str) or not re.fullmatch('[a-f0-9]{64}', wave_sha):
        return False
    return call.get('codecTokens') == saved['tokens'] and call.get('chunkSize') == saved['tokens'] and call.get('leftContextSize') == 0 and call.get('chunks') == 1 and call.get('floatWaveformSha256') == wave_sha and saved['profile']['sampling']['seed'] == batch.get('seed')


def load_cache(entries, output, scratch):
    found = {}
    for path in [output / 'generation.json', scratch / 'voice-progress.json']:
        if not path.exists():
            continue
        document = json.loads(path.read_text())
        for key, expected in entries.items():
            row = document.get('clips', {}).get(key)
            if intact(row, expected, output, scratch):
                found[key] = row
    return found


def save(document, clips, entries, output, scratch, prefix, publish=True):
    receipt = {**document, 'clips': clips, 'complete': set(clips) == set(entries)}
    g.atomic_write(scratch / 'voice-progress.json', json.dumps(receipt, ensure_ascii=False, indent=2))
    if receipt['complete'] and publish:
        manifest = {key: prefix.rstrip('/') + '/' + clips[key]['filename'] for key in entries}
        body = '/* Independent explicit practice narration; original voices are unchanged. */\nwindow.NumberForestNarrationClips = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n'
        receipt['manifestSha256'] = hashlib.sha256(body.encode()).hexdigest()
        g.atomic_write(output / 'generation.json', json.dumps(receipt, ensure_ascii=False, indent=2))
        g.atomic_write(output / 'manifest.js', body)
    return receipt


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--corpus', type=Path, required=True)
    parser.add_argument('--model', type=Path, default=ROOT / '.local/tts-research/models/qwen3-1.7b-custom-8bit')
    parser.add_argument('--scratch', type=Path, default=ROOT / '.local/narration-expansion/run')
    parser.add_argument('--output', type=Path, default=ROOT / '.local/narration-expansion/candidate/voice')
    parser.add_argument('--url-prefix', default='assets/narration/voice')
    parser.add_argument('--mode', choices=['single', 'batch-whole'], default='single')
    parser.add_argument('--batch-size', type=int, default=4)
    parser.add_argument('--seed', type=int, default=43)
    parser.add_argument('--temperature', type=float, default=.7)
    parser.add_argument('--max-tokens', type=int, default=384)
    parser.add_argument('--limit', type=int, help='Save at most N missing clips; batch mates remain unchanged.')
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    corpus, output, scratch, model_path = (p.resolve() for p in [args.corpus, args.output, args.scratch, args.model])
    frozen_directories = [ROOT / 'assets/voice', ROOT / 'assets/companion/voice']
    if any(output == p or output.is_relative_to(p) or scratch == p or scratch.is_relative_to(p) for p in frozen_directories):
        parser.error('Output/scratch must not change original narration or character voices.')
    if output == scratch or output.is_relative_to(scratch) or scratch.is_relative_to(output):
        parser.error('Keep raw/progress scratch separate from runtime candidate output.')
    if args.batch_size < 1 or args.batch_size > 8 or not 0 <= args.seed < 2**31 or not 301 <= args.max_tokens <= 1024 or not 0 < args.temperature <= 2 or (args.limit is not None and args.limit < 1):
        parser.error('Unsupported batch size, seed, token limit, temperature or limit.')
    corpus_document, rows = read_corpus(corpus)
    corpus_sha = g.file_sha(corpus)
    engine = identity(model_path)
    protected = protected_snapshot()
    entries, batches = make_entries(rows, engine, args.mode, args.batch_size, args.seed, args.temperature, args.max_tokens)
    clips = load_cache(entries, output, scratch)
    pending = [key for key in entries if key not in clips]
    for key in pending:
        filename = entries[key]['filename']
        if (output / filename).exists() or (scratch / 'raw' / Path(filename).with_suffix('.wav')).exists():
            raise RuntimeError('Preserve unverified existing output instead of silently overwriting: ' + filename)
    if args.dry_run:
        print(json.dumps({'rows': len(rows), 'mode': args.mode, 'reusable': len(clips), 'missing': len(pending),
                          'identityFingerprint': g.digest(engine), 'batchPlanFingerprint': g.digest(batches),
                          'plannedBatches': len(batches)}, ensure_ascii=False))
        return
    import fcntl
    lock_dir = ROOT / '.local/voice-locks'; lock_dir.mkdir(parents=True, exist_ok=True)
    lock = (lock_dir / (hashlib.sha256(str(output).encode()).hexdigest()[:20] + '.lock')).open('a')
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        raise RuntimeError('Another generation process owns this candidate directory.')
    output.mkdir(parents=True, exist_ok=True); scratch.mkdir(parents=True, exist_ok=True); (scratch / 'raw').mkdir(exist_ok=True)
    document = {'schema': SCHEMA, 'kind': 'numberforest-practice-narration', 'mode': args.mode,
                'identity': engine, 'identityFingerprint': g.digest(engine), 'corpusSha256': corpus_sha,
                'corpusSource': {k: v for k, v in corpus_document.items() if k != 'rows'} if isinstance(corpus_document, dict) else {},
                'rows': rows, 'batches': batches, 'batchPlanFingerprint': g.digest(batches),
                'protectedSourceSha256': protected, 'agentListeningPerformed': False}
    saved_count = 0
    started = time.monotonic()
    if pending:
        os.environ['HF_HUB_OFFLINE'] = '1'; os.environ['TRANSFORMERS_OFFLINE'] = '1'
        os.environ.setdefault('HF_HOME', str(ROOT / '.local/tts-research/hf-cache'))
        os.environ.setdefault('XDG_CACHE_HOME', str(ROOT / '.local/tts-research/cache'))
        import mlx.core as mx
        import numpy as np
        import soundfile as sf
        from mlx_audio.tts.utils import load_model
        model = load_model(str(model_path))
        observer = r.observe_decoder(model, engine['singleApi']) if args.mode == 'single' else observe_batch_decoder(model, engine, np)
        with observer as traces:
            for batch in batches:
                wanted = [key for key in batch['keys'] if key not in clips]
                if args.limit is not None:
                    wanted = wanted[:max(0, args.limit - saved_count)]
                if not wanted:
                    continue
                traces.clear(); mx.random.seed(batch['seed']); then = time.monotonic()
                members = [entries[key] for key in batch['keys']]
                if args.mode == 'single':
                    row = members[0]
                    result = r.one_result(list(model.generate(text=row['spoken'], voice='Serena', instruct=INSTRUCTION,
                        lang_code='Chinese', temperature=args.temperature, max_tokens=args.max_tokens, stream=False)), traces, args.max_tokens)
                    matched = [(result, copy.deepcopy(traces[0]))]
                else:
                    results = list(model.batch_generate(texts=[row['spoken'] for row in members], voices=['Serena'] * len(members),
                        instructs=[INSTRUCTION] * len(members), lang_code='Chinese', temperature=args.temperature,
                        max_tokens=args.max_tokens, stream=False))
                    matched = match_batch_results(results, len(members), args.max_tokens, traces, np)
                generate_seconds = time.monotonic() - then
                for row, (result, trace) in zip(members, matched):
                    if row['key'] not in wanted:
                        continue
                    encoded = g.encode_result(result, row, scratch, output, np, sf)
                    clips[row['key']] = {**encoded, 'decoderCalls': [trace],
                        'floatWaveformSha256': waveform_sha(result.audio, np), 'batchGenerateSeconds': generate_seconds,
                        'batchOutputCount': len(members)}
                    saved_count += 1
                    save(document, clips, entries, output, scratch, args.url_prefix, publish=False)
                    print(json.dumps({'completed': len(clips), 'total': len(entries), 'key': row['key'], 'tokens': result.token_count,
                        'audioSeconds': encoded['audioSeconds'], 'batchGenerateSeconds': generate_seconds, 'batchOutputCount': len(members)}, ensure_ascii=False), flush=True)
                if args.limit is not None and saved_count >= args.limit:
                    break
    if protected != protected_snapshot() or g.file_sha(corpus) != corpus_sha:
        raise RuntimeError('Protected original voices or input corpus changed; no candidate manifest published.')
    for key, row in clips.items():
        if not intact(row, entries[key], output, scratch):
            raise RuntimeError('Final audio/provenance validation failed: ' + key)
    document['protectedSourcesUnchanged'] = True
    document['runSummary'] = {'newClips': saved_count, 'reusedClips': len(clips) - saved_count, 'elapsedSeconds': time.monotonic() - started}
    receipt = save(document, clips, entries, output, scratch, args.url_prefix)
    print(json.dumps({'complete': receipt['complete'], 'completed': len(clips), 'total': len(entries), **document['runSummary']}, ensure_ascii=False), flush=True)


if __name__ == '__main__':
    main()
