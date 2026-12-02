#!/usr/bin/env python3
"""Render the selected subject's role-owned recordings locally, then install checked files."""
import argparse
from contextlib import nullcontext
import hashlib
import importlib.metadata
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
TEXTS = ROOT / 'scripts/language-cast.json'
BANK = ROOT / 'assets/languages/voice'
# Official model-files-v1.0 release, full precision. The archive holds both regional voices.
EN_MODEL = '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5'
EN_VOICES = 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'
LEVEL = ('silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.045,'
         'areverse,silenceremove=start_periods=1:start_threshold=-54dB:start_silence=0.12,'
         'areverse,loudnorm=I=-18:TP=-2:LRA=7')
sys.dont_write_bytecode = True
FFMPEG = os.environ.get('FFMPEG_BIN', 'ffmpeg')


def sha(path):
    with path.open('rb') as handle:
        return hashlib.file_digest(handle, 'sha256').hexdigest()


def versions(*packages):
    return {p: importlib.metadata.version(p) for p in packages}


def english_engine(folder):
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    model, voices = folder / 'kokoro-v1.0.onnx', folder / 'voices-v1.0.bin'
    if sha(model) != EN_MODEL or sha(voices) != EN_VOICES:
        raise ValueError('Unexpected Kokoro weights or voice data.')
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    session = ort.InferenceSession(str(model), options, providers=['CPUExecutionProvider'])
    engine = Kokoro.from_session(session, str(voices))

    def render(pal, key, text):
        region = pal['locale'].lower()
        if (region, pal['voice']) not in {('en-gb', 'bm_george'), ('en-us', 'af_bella')}:
            raise ValueError('Unreviewed regional English voice')
        phones = engine.tokenizer.phonemize(text, region)
        # Read a school letter by name. In a sentence eSpeak can reduce A to an article.
        letter_names = {'a': 'ˈeɪ', 'b': 'bˈiː', 'c': 'sˈiː', 'd': 'dˈiː'}
        if key in letter_names:
            phones = engine.tokenizer.phonemize('The letter', region) + ' ' + letter_names[key] + '.'
        audio, rate = engine.create(phones, voice=pal['voice'], lang=region, is_phonemes=True, speed=.91)
        return audio, rate, {'phonemes': phones}

    info = {'model': 'Kokoro-82M v1.0 ONNX', 'modelSha256': EN_MODEL, 'voicesSha256': EN_VOICES,
            'versions': versions('kokoro-onnx', 'onnxruntime', 'espeakng-loader', 'phonemizer-fork'),
            'speed': .91, 'provider': 'CPUExecutionProvider'}
    return nullcontext(), render, info


def chinese_engine(folder):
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
        if pal['locale'] != 'zh-CN':
            raise ValueError('Mandarin locale required')
        mx.random.seed(43)
        calls.clear()
        result = design.r.one_result(list(model.generate(text=text, instruct=pal['instruction'], lang_code='Chinese',
                                     temperature=.7, max_tokens=300, stream=False)), calls, 300)
        return result.audio, result.sample_rate, {'codecTokens': result.token_count}

    from contextlib import contextmanager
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


def encode(stage, name, waveform, rate, pitch=1.0):
    import numpy as np
    import soundfile as sf
    waveform = np.asarray(waveform)
    if not waveform.size or not np.isfinite(waveform).all():
        raise ValueError('Invalid raw audio: ' + name)
    source, dest = stage / (name + '.wav'), stage / (name + '.mp3')
    sf.write(source, waveform, rate, subtype='PCM_16')
    # Lift the character resonance gently while retaining the model's speaking pace.
    layer = f'asetrate={rate * pitch:g},aresample={rate},atempo={1 / pitch:.8f},' if pitch != 1 else ''
    subprocess.run([FFMPEG, '-v', 'error', '-nostdin', '-y', '-i', str(source), '-af', layer + LEVEL, '-ar', '24000',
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
    observer, render, info = (english_engine if args.subject == 'english' else chinese_engine)(args.model)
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
                encoded = encode(stage, name, waveform, rate, pal.get('pitchRatio', 1.0))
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
