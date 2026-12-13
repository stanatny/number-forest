"""Record and verify the picture-book and poetry shelf with the established local voices."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.local/library-voice'
ASSETS = ROOT / 'assets/library'
RATE = {'fanfan': .84, 'paopao': .75, 'lili': .9, 'songsong': .9, 'glow': .9, 'momo': .9, 'shasha': .9, 'teacher': 1}
STYLE = '温暖自然的标准普通话。给五六岁的小朋友示范古诗，咬字清楚，轻柔地说，保持诗句的节奏和声调。'
ENCODING = '24 kHz mono, 64 kbit/s MP3'
CAST = json.loads((ROOT / 'scripts/language-cast.json').read_text())['companions']
# Letter-name pronunciations belong to alphabet lessons, not to the reader's voice profile.
for companion in CAST.values():
    companion.pop('z', None)
CAST.update({
    'lili': {'name': 'Lili', 'subject': 'english', 'locale': 'en-US',
             'instruction': 'An original six-year-old squirrel girl. Clear American English. Bright, light, curious and cheerful, with a little smile. A playmate inviting her friends to join in. Speak clearly with short pauses.'},
    'songsong': {'name': 'Songsong', 'subject': 'english', 'locale': 'en-US',
                 'instruction': 'An original six-year-old squirrel boy. Clear American English. Round, buoyant boyish voice, friendly, a touch mischievous. A little explorer sharing his adventure with friends. Speak clearly at an easy pace.'},
    'glow': {'name': 'Glow', 'subject': 'english', 'locale': 'en-GB',
             'instruction': 'An original woodland fairy. A young woman with a gentle, silvery and lilting voice. Standard British English. Calm, warm and reassuring, talking to small children. Speak clearly, with short natural phrase breaks.'}
})
ENGLISH = {r for r, actor in CAST.items() if actor['subject'] == 'english'}
# Phonetic rendering hints stay separate from the edition read by the child.
SPEAK_AS = {
    ('fanfan', "Piper, look! Number Forest! Let's find Lili and Songsong."):
        "Piper, look! Number forest! Let's find Lily and Song Song.",
    ('teacher', '曲项向天歌。'): '屈项向天歌。',
    ('teacher', '唐，骆宾王。'): '唐，洛彬王。',
}


def helper(script):
    spec = importlib.util.spec_from_file_location(script, ROOT / 'scripts' / (script + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


cast = helper('generate-language-cast')
asr = helper('audit-preschool-audio')


def write(path, value):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
    tmp.replace(path)


def lines(subject=None):
    command = ['node', 'scripts/library-voice-corpus.cjs']
    if subject:
        command.append(subject)
    return json.loads(subprocess.check_output(command, cwd=ROOT))


def engine(role, model):
    if role in ('fanfan', 'paopao'):
        return cast.english_engine(model)
    if role in ENGLISH:
        return cast.design_engine(model, 'English')
    if role in ('momo', 'shasha'):
        return cast.chinese_engine(model)
    from contextlib import contextmanager
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model
    single = helper('repair-voice')
    weights = cast.sha(model / 'model.safetensors')
    if (weights != 'b696f4bf45f54497b6de758981e76f1410bd68af05a657477dee466b0202df1a'
            or json.loads((model / 'config.json').read_text())['talker_config']['spk_is_dialect']['serena'] is not False):
        raise ValueError('Unexpected Mandarin teacher weights or speaker locale.')
    m = load_model(str(model))
    api = single.single_api_identity()
    active = []

    @contextmanager
    def observe():
        nonlocal active
        with single.observe_decoder(m, api) as active:
            yield

    def render(pal, key, text):
        seed = 43
        mx.random.seed(seed)
        active.clear()
        result = single.one_result(list(m.generate(text=text, voice='Serena', instruct=STYLE, lang_code='Chinese',
                    stream=False, temperature=.5, max_tokens=170)), active, 170)
        return result.audio, result.sample_rate, {'decoderCalls': active.copy(), 'codecTokens': result.token_count, 'seed': seed}

    info = {'model': single.g.MODEL_ID, 'revision': single.g.MODEL_REVISION,
            'modelSha256': weights, 'versions': single.g.engine_identity()['versions'],
            'seedPerUtterance': 43, 'temperature': .5, 'maxTokens': 170, 'speaker': 'Serena', 'style': STYLE}
    return observe(), render, info



def render_role(role, models):
    words = [t for who,t in lines('english' if role in ENGLISH else 'poetry') if who == role]
    subject = 'en' if role in ENGLISH else 'zh'
    store = WORK / role
    store.mkdir(parents=True, exist_ok=True)
    dest = store / 'recordings.json'
    receipts = json.loads(dest.read_text()) if dest.exists() else {}
    variant = 'base' if role in ('fanfan', 'paopao') else 'custom' if role == 'teacher' else 'design'
    observer, render, info = engine(role, models / ('qwen3-1.7b-' + variant + '-8bit'))
    if role in CAST: info['companion'] = CAST[role]
    info['trimAndLevel'] = cast.LEVEL
    info['encoding'] = ENCODING
    write(store / 'engine.json', info)
    original_filter = cast.LEVEL
    with observer:
        for text in dict.fromkeys(words):
            spoken = SPEAK_AS.get((role,text),text)
            key = hashlib.sha256(json.dumps([role,text,spoken,43,info],sort_keys=True,ensure_ascii=False).encode()).hexdigest()[:24]
            path = store / (key + '.mp3')
            prior = receipts.get(text, {})
            if prior.get('key') == key and path.is_file() and cast.sha(path) == prior.get('sha256'):
                continue
            audio, hz, entry = render(CAST.get(role), text, spoken)
            import numpy as np
            raw = np.asarray(audio)
            audible = np.flatnonzero(np.abs(raw) > .008)
            if not len(audible):
                raise ValueError('Silent reading: ' + text)
            speech_seconds = (audible[-1] - audible[0] + 1) / hz
            units = len(re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", text)) if subject == 'en' else len(re.findall(r'[\u3400-\u9fff]', text))
            # The runtime also uses each accepted actor's own pitch-preserving rate.
            target = units * 60 / 135 if subject == 'en' else units / (3.15 if role=='teacher' else 4.35)
            tempo = round(max(.58, min(1.0, speech_seconds / (target * RATE[role]))), 4)
            cast.LEVEL = original_filter + ',atempo=' + str(tempo)
            encoded = cast.encode(store, key, audio, hz)
            entry.update(encoded, key=key, spoken=spoken, tempo=tempo, playerRate=RATE[role])
            receipts[text] = entry
            write(dest, receipts)
            print(role, text, encoded['seconds'], flush=True)


def publish(asr_dir, whisper_dir):
    import mlx_whisper
    rows, maps, profiles = {}, {}, {}
    generation_file = ASSETS / 'voice-generation.json'
    previous = json.loads(generation_file.read_text())['clips'] if generation_file.is_file() else {}
    heard = {}
    prior_file = WORK / 'transcripts.json'
    if prior_file.is_file():
        heard = json.loads(prior_file.read_text())
    models = {}
    for role, text in lines():
        if text in maps.get(role, {}):
            continue
        stage = WORK / role
        profiles.setdefault(role, json.loads((stage / 'engine.json').read_text()))
        row = json.loads((stage / 'recordings.json').read_text())[text]
        clip = stage / (row['key'] + '.mp3')
        digest = cast.sha(clip)
        if digest != row['sha256']:
            raise ValueError('Staged audio changed: ' + str(clip))
        lang = 'en' if role in ENGLISH else 'zh'
        if digest not in heard:
            if lang not in models:
                models[lang] = asr.sense_model(asr_dir, lang)
            transcript = asr.recognize(models[lang], clip)
            role_units = 'teacher' if lang == 'zh' else role
            score = asr.similarity(text, transcript, role_units)
            check = {'senseVoice': transcript, 'similarity': score}
            if score < .999:
                w = mlx_whisper.transcribe(str(clip), path_or_hf_repo=str(whisper_dir), language=lang,
                                           condition_on_previous_text=False,temperature=0,verbose=None)['text'].strip()
                check.update(whisper=w, secondSimilarity=asr.similarity(text, w, role_units))
            print(role, text, check, flush=True)
            heard[digest] = check
            write(prior_file, heard)
        file = 'assets/library/voice/' + digest[:24] + '.mp3'
        maps.setdefault(role, {})[text] = file
        rows.setdefault(role, {})[text] = {**row, **heard[digest]}
        (ROOT / file).parent.mkdir(exist_ok=True, parents=True)
        if not (ROOT / file).exists():
            shutil.copyfile(clip, ROOT / file)
        if cast.sha(ROOT / file) != digest:
            raise ValueError('Invalid immutable clip: ' + file)
    write(generation_file, {'schema':1,'profiles':profiles,'senseVoiceWeightsSha256':asr.SENSEVOICE_SHA,'clips':rows})
    temp = ASSETS / 'voice-map.tmp'
    temp.write_text('globalThis.ReadingLibraryVoices = ' + json.dumps(maps, ensure_ascii=False, indent=2) + ';\n')
    temp.replace(ASSETS / 'voice-map.js')
    used = {r['sha256'] for items in rows.values() for r in items.values()}
    archive = WORK / 'retired'
    for role_rows in previous.values():
        for old in role_rows.values():
            digest = old['sha256']
            stale = ASSETS / 'voice' / (digest[:24] + '.mp3')
            if digest not in used and stale.is_file() and cast.sha(stale) == digest:
                archive.mkdir(exist_ok=True)
                stale.replace(archive / stale.name)


if __name__ == '__main__':
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['render','publish'])
    parser.add_argument('--role', choices=list(RATE))
    parser.add_argument('--models',type=Path,default=ROOT/'.local/tts-research/models')
    parser.add_argument('--asr',type=Path,default=ROOT/'.local/preschool-voice/sensevoice')
    args = parser.parse_args()
    if args.action == 'render':
        if not args.role: parser.error('--role is required for render')
        render_role(args.role, args.models)
    else:
        publish(args.asr, args.models / 'whisper-small')
