#!/usr/bin/env python3
"""Render the selected subject's role-owned recordings locally, then install checked files."""
import argparse
from contextlib import contextmanager
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
TEXTS = ROOT / 'scripts/language-cast.json'
BANK = ROOT / 'assets/languages/voice'
LEVEL = ('silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.045,'
         'areverse,silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.12,'
         'areverse,loudnorm=I=-18:TP=-2:LRA=7')
sys.dont_write_bytecode = True
FFMPEG = os.environ.get('FFMPEG_BIN', 'ffmpeg')


def sha(path):
    with path.open('rb') as handle:
        return hashlib.file_digest(handle, 'sha256').hexdigest()


def chinese_engine(folder):
    return design_engine(folder, 'Chinese')


def design_engine(folder, language):
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['TRANSFORMERS_OFFLINE'] = '1'
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model
    spec = importlib.util.spec_from_file_location('forest_design', ROOT / 'scripts/generate-character-voice.py')
    design = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(design)
    if sha(folder / 'model.safetensors') != design.WEIGHTS:
        raise ValueError('Unexpected VoiceDesign weights.')
    model = load_model(str(folder))
    engine = design.g.engine_identity()
    observer = design.observe_design_decoder(model, engine)

    def render(pal, key, text):
        if (language, pal['locale']) not in {('Chinese', 'zh-CN'), ('English', 'en-GB'), ('English', 'en-US')}:
            raise ValueError('Unexpected VoiceDesign language or locale')
        mx.random.seed(43)
        calls.clear()
        result = design.r.one_result(list(model.generate(text=text, instruct=pal['instruction'], lang_code=language,
                                     temperature=.7, max_tokens=300, stream=False)), calls, 300)
        return result.audio, result.sample_rate, {'codecTokens': result.token_count}

    @contextmanager
    def observing():
        nonlocal calls
        with observer as calls:
            yield

    calls = []
    info = {'model': design.REPO, 'revision': design.REVISION, 'modelSha256': design.WEIGHTS,
            'versions': engine['versions'], 'seedPerUtterance': 43, 'temperature': .7, 'maxTokens': 300,
            'decoding': 'One observed whole-utterance VoiceDesign decode, no speaker preset or reference audio.'}
    return observing(), render, info


def english_engine(folder):
    # Each fictional character has one lossless synthetic reference. Feeding it
    # to the Base model keeps the actor consistent across independently read lines.
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['TRANSFORMERS_OFFLINE'] = '1'
    import importlib.metadata
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model
    from unittest.mock import patch

    weights = 'b965c581ccf6aa852a4124feeb7a8a111542ee7b213139368b4cc7ba7fd4728b'
    tokenizer_weights = '836b7b357f5ea43e889936a3709af68dfe3751881acefe4ecf0dbd30ba571258'
    if sha(folder / 'model.safetensors') != weights or sha(folder / 'speech_tokenizer/model.safetensors') != tokenizer_weights:
        raise ValueError('Unexpected English voice model or tokenizer weights.')
    model = load_model(str(folder))
    if model.config.tts_model_type != 'base' or not model.speech_tokenizer.has_encoder:
        raise ValueError('Expected a Base model with reference audio support.')
    decoder = model.speech_tokenizer.decoder.chunked_decode.__self__
    decode = type(decoder).chunked_decode
    calls = []

    def observed(receiver, codes, chunk_size=300, left_context_size=25):
        if receiver is decoder:
            tokens = int(codes.shape[-1])
            if not 0 < tokens <= chunk_size == 300 or left_context_size != 25:
                raise ValueError('Expected one whole reference-plus-line decode.')
            calls.append(tokens)
        return decode(receiver, codes, chunk_size=chunk_size, left_context_size=left_context_size)

    def render(pal, key, text, *, seed=43):
        if pal['locale'] not in {'en-GB', 'en-US'}:
            raise ValueError('Expected a regional English voice')
        ref = pal['reference']
        source = ROOT / 'scripts/language-voice-references' / ref['file']
        if sha(source) != ref['sha256']:
            raise ValueError('Unexpected synthetic reference for ' + pal['name'])
        calls.clear()
        mx.random.seed(seed)
        results = list(model.generate(text=text, ref_audio=str(source), ref_text=ref['text'],
                                      lang_code='English', stream=False, temperature=.7, max_tokens=180))
        if len(results) != 1 or results[0].is_streaming_chunk or not 0 < results[0].token_count < 179:
            raise ValueError('Incomplete English utterance for ' + key)
        result = results[0]
        if len(calls) != 1 or calls[0] <= result.token_count:
            raise ValueError('Expected one complete decode including the reference.')
        return result.audio, result.sample_rate, {'codecTokens': result.token_count, 'decodedWithReference': calls[0]}

    info = {'model': 'mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit',
            'revision': 'e7dd0585652209fa0d7783659aad4e8a324de11c',
            'modelSha256': weights, 'tokenizerSha256': tokenizer_weights,
            'seedPerUtterance': 43, 'temperature': .7, 'maxTokens': 180,
            'versions': {p: importlib.metadata.version(p) for p in ('mlx-audio', 'mlx', 'mlx-metal', 'soundfile')},
            'decoding': 'One observed whole decode of the fixed synthetic reference and the new line.'}
    return patch.object(type(decoder), 'chunked_decode', observed), render, info


def encode(stage, name, waveform, rate):
    import numpy as np
    import soundfile as sf
    waveform = np.asarray(waveform)
    if not waveform.size or not np.isfinite(waveform).all():
        raise ValueError('Invalid raw audio: ' + name)
    source, dest = stage / (name + '.wav'), stage / (name + '.mp3')
    sf.write(source, waveform, rate, subtype='PCM_16')
    subprocess.run([FFMPEG, '-v', 'error', '-nostdin', '-y', '-i', str(source), '-af', LEVEL, '-ar', '24000',
                    '-ac', '1', '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '64k', str(dest)], check=True)
    pcm = subprocess.check_output([FFMPEG, '-v', 'error', '-xerror', '-i', str(dest), '-f', 'f32le', '-'])
    decoded = np.frombuffer(pcm, '<f4')
    seconds = len(decoded) / 24000
    if not (.24 < seconds < 12 and np.isfinite(decoded).all() and .02 < np.max(np.abs(decoded)) <= 1):
        raise ValueError('Invalid encoded audio: ' + name)
    return {'sha256': sha(dest), 'seconds': round(seconds, 3)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('subject', choices=['english', 'chinese'])
    parser.add_argument('--model', required=True, type=Path, help='Local model directory')
    parser.add_argument('--stage', required=True, type=Path, help='Project-local scratch audio folder')
    parser.add_argument('--only', nargs='+', help='Render just these filename stems for audition')
    parser.add_argument('--install', action='store_true', help='Install a completely rendered subject')
    args = parser.parse_args()
    if args.only and args.install:
        parser.error('A partial audition cannot replace a complete voice pack.')
    stage = args.stage.resolve()
    if not stage.is_relative_to(ROOT / '.local'):
        parser.error('Stage scratch audio in the project’s .local directory.')
    stage.mkdir(parents=True, exist_ok=True)
    texts = json.loads(TEXTS.read_text())
    cast = {k:v for k,v in texts['companions'].items() if v['subject'] == args.subject}
    observer, render, info = english_engine(args.model) if args.subject == 'english' else chinese_engine(args.model)
    receipt = {'subject': args.subject, 'engine': info, 'postprocessing': LEVEL,
               'ffmpeg': subprocess.check_output([FFMPEG, '-version'], text=True).splitlines()[0],
               'cast': cast, 'clips': {}}
    with observer:
        for pal_id, pal in cast.items():
            for key, phrase in {'greeting': pal['greeting'], **texts[args.subject]}.items():
                name = pal_id + '-' + key
                if args.only and name not in args.only:
                    continue
                phrase = pal.get(key, phrase)
                waveform, rate, details = render(pal, key, phrase)
                encoded = encode(stage, name, waveform, rate)
                receipt['clips'][name] = {'text': phrase, **details, **encoded}
                print(name, encoded['seconds'], flush=True)
    if args.only and set(args.only) != set(receipt['clips']):
        parser.error('Unknown requested clip.')
    manifest = 'voice-' + args.subject + '.json'
    (stage / manifest).write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
    if args.install:
        import shutil
        for name in receipt['clips']:
            target = BANK / (name + '.mp3')
            temporary = stage / (name + '.install.mp3')
            shutil.copyfile(stage / target.name, temporary)
            temporary.replace(target)
        shutil.copyfile(stage / manifest, BANK.parent / manifest)


if __name__ == '__main__':
    main()
