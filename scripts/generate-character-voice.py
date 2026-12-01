#!/usr/bin/env python3
"""Stage finite fictional companion dialogue with a local VoiceDesign model."""
import argparse
import copy
from contextlib import contextmanager
import importlib.util
import inspect
import json
import os
from pathlib import Path
import subprocess
import sys
import time
from types import SimpleNamespace

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
REPO = 'mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit'
REVISION = 'f90d617701d9f7f4ca499291e0b57f2b3c2fd2ee'
WEIGHTS = '1a84179d87c972353ccdd9b48f3c4422509b3d1b11030d32358312fb0f3800d7'
spec = importlib.util.spec_from_file_location('voice_repair', ROOT / 'scripts/repair-voice.py')
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)
g = r.g


def validate_receipt_identity(old, current):
    for field in ['model', 'engine', 'planSha256', 'voiceDescriptionsSha256', 'scriptSha256',
                  'helperScriptsSha256', 'postprocess', 'protectedTeacherFilesSha256']:
        if old.get(field) != current[field]:
            raise RuntimeError('Preserve earlier candidates; output identity differs: ' + field)


def validate_cached(clips, expected, out):
    """Validate the entire saved plan, including rows outside this run's --ids."""
    if not isinstance(clips, dict) or not set(clips).issubset(expected):
        raise RuntimeError('Unexpected cached character/line keys.')
    for key, saved in clips.items():
        wanted = expected[key]
        if not isinstance(saved, dict) or any(saved.get(k) != v for k, v in wanted.items()):
            raise RuntimeError('Cached line identity differs: ' + key)
        if g.digest(saved['profile']) != saved['profileFingerprint']:
            raise RuntimeError('Cached profile fingerprint differs: ' + key)
        tokens = saved.get('tokens')
        if type(tokens) is not int or not 0 < tokens <= 300:
            raise RuntimeError('Cached codec length is invalid: ' + key)
        if saved.get('decoderCalls') != [{'codecTokens': tokens, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]:
            raise RuntimeError('Cached decoder evidence differs: ' + key)
        raw = out / saved['filename'].replace('.mp3', '.wav')
        audio = out / saved['filename']
        if not raw.is_file() or not audio.is_file() or g.file_sha(raw) != saved.get('rawSha256') or g.file_sha(audio) != saved.get('audioSha256'):
            raise RuntimeError('Cached bytes are missing or differ: ' + key)
    return set(clips)


def protected_sources():
    return {str(p.relative_to(ROOT)): g.file_sha(p) for folder in ['assets/voice', 'assets/narration/voice']
            for p in sorted((ROOT / folder).rglob('*')) if p.is_file()}


@contextmanager
def observe_design_decoder(model, engine):
    if model.config.tts_model_type != 'voice_design':
        raise RuntimeError('This tool requires actual VoiceDesign weights, with no fixed speaker.')
    bound = model.speech_tokenizer.decoder.chunked_decode
    if not inspect.ismethod(bound):
        raise RuntimeError('Expected original bound decoder method.')
    instance = bound.__self__
    cls = type(instance)
    original = cls.chunked_decode
    if bound.__func__ is not original:
        raise RuntimeError('Unexpected decoder override.')
    qwen = engine['sources']['tts/models/qwen3_tts/qwen3_tts.py']
    tokenizer = engine['sources']['tts/models/qwen3_tts/speech_tokenizer.py']
    for method, expected in [(model.generate, qwen), (model.generate_voice_design, qwen),
                             (model._generate_with_instruct, qwen),
                             (model.speech_tokenizer.decode, tokenizer), (original, tokenizer)]:
        source = inspect.getsourcefile(method)
        if not source or g.file_sha(Path(source)) != expected:
            raise RuntimeError('Loaded implementation does not match recorded source.')
    params = inspect.signature(original).parameters
    if params['chunk_size'].default != 300 or params['left_context_size'].default != 25:
        raise RuntimeError('Decoder defaults changed; inspect before generation.')
    calls = []

    def observed(receiver, codes, chunk_size=300, left_context_size=25):
        if receiver is instance:
            count = int(codes.shape[-1])
            if not 0 < count <= 300 or chunk_size != 300 or left_context_size != 25:
                raise RuntimeError('Candidate exceeds verified one-whole-utterance decoder limit.')
            calls.append({'codecTokens': count, 'chunkSize': chunk_size,
                          'leftContextSize': left_context_size, 'chunks': 1})
        return original(receiver, codes, chunk_size=chunk_size, left_context_size=left_context_size)

    cls.chunked_decode = observed
    try:
        yield calls
    finally:
        cls.chunked_decode = original


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model', type=Path, default=ROOT / '.local/tts-research/models/qwen3-1.7b-design-8bit')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--ids', default='all', help='all or comma-separated line IDs; fixed seed, no random retries')
    args = parser.parse_args()
    model_path, out = args.model.resolve(), args.output.resolve()
    if not out.is_relative_to(ROOT / '.local'):
        parser.error('Generate in ignored .local staging; installation is a separate verified step.')
    config_path = ROOT / 'scripts/character-voices.json'
    lines_path = ROOT / 'scripts/character-lines.json'
    characters = json.loads(config_path.read_text())
    lines = json.loads(lines_path.read_text())
    assert set(characters) == {'lili', 'songsong'} and len(lines) == 8
    selected = list(lines) if args.ids == 'all' else args.ids.split(',')
    if not selected or len(set(selected)) != len(selected) or not set(selected).issubset(lines):
        parser.error('Expected distinct existing line IDs.')
    assert g.file_sha(model_path / 'model.safetensors') == WEIGHTS
    assert json.loads((model_path / 'config.json').read_text())['tts_model_type'] == 'voice_design'
    identity = g.build_profile([], model_path, SimpleNamespace(batch_size=1, seed=43, temperature=.7, max_tokens=384))
    identity['model'].update({'sourceHint': REPO, 'revisionHint': REVISION})
    protected = protected_sources()
    script_sha = g.file_sha(Path(__file__))
    clips = {}
    receipt = {'schema': 2, 'purpose': 'Fictional age-five-to-six companions; no human or child reference audio.',
               'model': identity['model'], 'engine': identity['engine'], 'planSha256': g.file_sha(lines_path),
               'voiceDescriptionsSha256': g.file_sha(config_path), 'scriptSha256': script_sha,
               'helperScriptsSha256': {name: g.file_sha(ROOT / 'scripts' / name) for name in ['generate-voice.py', 'repair-voice.py']},
               'postprocess': identity['postprocess'],
               'agentListeningPerformed': False, 'targetAgeIsDescriptionNotVerifiedAge': True,
               'protectedTeacherFilesSha256': protected, 'clips': clips}
    out.mkdir(parents=True, exist_ok=True)
    receipt_path = out / 'generation.json'
    if receipt_path.exists():
        old = json.loads(receipt_path.read_text())
        validate_receipt_identity(old, receipt)
        clips.update(old['clips'])
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['TRANSFORMERS_OFFLINE'] = '1'
    os.environ.setdefault('HF_HOME', str(ROOT / '.local/tts-research/hf-cache'))
    os.environ.setdefault('XDG_CACHE_HOME', str(ROOT / '.local/tts-research/cache'))
    import mlx.core as mx
    import numpy as np
    import soundfile as sf
    from mlx_audio.tts.utils import load_model
    expected = {}
    for cid, character in characters.items():
        for line_id in lines:
            text = lines[line_id].replace('栗栗', character['character'])
            profile = {'character': character['character'], 'text': text, 'spoken': text,
                       'instruction': character['description'], 'language': 'Chinese', 'voice': 'VoiceDesign',
                       'speaker': None, 'model': identity['model'], 'engine': identity['engine'],
                       'apiPath': 'Model.generate -> generate_voice_design(speaker=None) -> _generate_with_instruct -> speech_tokenizer.decode -> decoder.chunked_decode',
                       'sampling': {'seed': 43, 'seedStrategy': 'reset per complete independent sentence', 'temperature': .7, 'maxTokens': 384,
                                    'otherOptions': 'fingerprinted model generation_config.json and library defaults'},
                       'decoder': {'chunkSize': 300, 'leftContextSize': 25, 'maximumCodecTokens': 300},
                       'postprocess': identity['postprocess'], 'scriptSha256': script_sha, 'noReferenceAudio': True}
            fp = g.digest(profile)
            filename = cid + '-age6-' + line_id + '-' + fp[:12] + '.mp3'
            raw, audio = out / filename.replace('.mp3', '.wav'), out / filename
            key = cid + '/' + line_id
            expected[key] = {'characterId': cid, 'id': line_id, 'text': text, 'spoken': text,
                             'key': g.normalize_text(text), 'filename': filename, 'profile': profile,
                             'profileFingerprint': fp, 'file': str(audio.relative_to(ROOT)), 'rawFile': str(raw.relative_to(ROOT))}
    validate_cached(clips, expected, out)
    model = load_model(str(model_path))
    with observe_design_decoder(model, identity['engine']) as calls:
        for cid, character in characters.items():
            for line_id in selected:
                key = cid + '/' + line_id
                wanted = expected[key]
                text, filename, profile, fp = wanted['text'], wanted['filename'], wanted['profile'], wanted['profileFingerprint']
                raw, audio = out / filename.replace('.mp3', '.wav'), out / filename
                if key in clips:
                    continue
                if audio.exists() or raw.exists():
                    raise RuntimeError('Unverified output exists; preserve for diagnosis.')
                calls.clear()
                mx.random.seed(43)
                started = time.monotonic()
                result = r.one_result(list(model.generate(text=text, instruct=character['description'],
                                      lang_code='Chinese', temperature=.7, max_tokens=384, stream=False)), calls, 384)
                sf.write(raw, np.asarray(result.audio), result.sample_rate, subtype='PCM_16')
                subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(raw), *identity['postprocess']['ffmpegArguments'], str(audio)], check=True)
                clips[key] = {'characterId': cid, 'id': line_id, 'text': text, 'spoken': text,
                              'key': g.normalize_text(text), 'filename': filename, 'profile': copy.deepcopy(profile),
                              'profileFingerprint': fp, 'tokens': result.token_count, 'sampleRate': result.sample_rate,
                              'sampleCount': result.samples, 'audioSeconds': result.samples / result.sample_rate,
                              'decoderCalls': list(calls), 'file': str(audio.relative_to(ROOT)), 'rawFile': str(raw.relative_to(ROOT)),
                              'audioSha256': g.file_sha(audio), 'rawSha256': g.file_sha(raw), 'generationSeconds': time.monotonic() - started}
                g.atomic_write(receipt_path, json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
                print(json.dumps({k: clips[key][k] for k in ['characterId', 'id', 'audioSeconds', 'tokens', 'audioSha256']}, ensure_ascii=False), flush=True)
    verified = validate_cached(clips, expected, out)
    assert protected_sources() == protected
    assert receipt['planSha256'] == g.file_sha(lines_path)
    assert receipt['voiceDescriptionsSha256'] == g.file_sha(config_path)
    assert script_sha == g.file_sha(Path(__file__))
    receipt.update({'complete': verified == set(expected),
                    'protectedTeacherFilesUnchanged': True, 'selectedIds': selected})
    g.atomic_write(receipt_path, json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'finished': True, 'clips': len(clips), 'allSixteen': receipt['complete']}), flush=True)


if __name__ == '__main__':
    main()
