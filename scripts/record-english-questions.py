"""Build offline question prompt audio using the same reference voices as Letter Bay."""
import argparse
import importlib.util
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.local/english-roadmap/question-recordings'
DEST = ROOT / 'assets/english-roadmap/questions'
MODEL = ROOT / '.local/tts-research/models/qwen3-1.7b-base-8bit'
sys.dont_write_bytecode = True
from english_primary_takes import TAKES, prepare_takes

spec = importlib.util.spec_from_file_location('preschool_voice', ROOT / 'scripts/generate-preschool-voice.py')
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)


def spoken(instruction):
    # A printed lower–upper word-count range needs a spoken “to”.
    return re.sub(r'(?<=\d)[–-](?=\d)', ' to ', instruction).replace('-word ', ' word ')


def encode_prompt(raw, rate, dest, scratch):
    # FFmpeg can abort when two silence filters produce an empty intermediate
    # frame. Trim quiet edges in PCM and preserve the spoken phrase itself.
    import numpy as np
    buffer = np.asarray(raw).reshape(-1)
    audible = np.flatnonzero(np.abs(buffer) > .003)
    if not audible.size:
        raise ValueError('Prompt synthesis produced silence')
    try:
        return encode_base(raw, rate, dest, scratch)
    except subprocess.CalledProcessError:
        trimmed = buffer[max(0, audible[0]-int(.05*rate)):audible[-1]+int(.12*rate)+1]
        original_filter = voice.FILTER
        voice.FILTER = 'loudnorm=I=-18:TP=-2:LRA=7'
        try:
            return {**encode_base(trimmed, rate, dest, scratch), 'trim': 'PCM edges, -50 dB'}
        finally:
            voice.FILTER = original_filter


encode_base = voice.encode


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('buddy', choices=['finn', 'piper'])
    parser.add_argument('--batch-size', type=int, default=12)
    parser.add_argument('--prepare-only', action='store_true', help='Cache new spoken phrases without assembling or signing the course')
    parser.add_argument('--assemble-only', action='store_true')
    parser.add_argument('--available', action='store_true', help='Assemble finished instructions for a local preview while recording continues')
    args = parser.parse_args()
    role = {'finn':'fanfan','piper':'paopao'}[args.buddy]
    lessons = json.loads(subprocess.check_output(
        ['node','-p',"JSON.stringify(require('./src/english-roadmap.js'))"], cwd=ROOT))
    rows = [(lesson['id'], i, step.get('readQuestion', step['instruction']), step.get('questionStem', f"{lesson['id']}-{i}"))
            for lesson in lessons for i,step in enumerate(lesson['steps'])]
    # Replaying a saved round still uses the original prompt at its original URL.
    earlier = json.loads(subprocess.check_output(
        ['node', '-p', "JSON.stringify(require('./src/english-roadmap.js').flatMap(l => l.previousEdition ? [l.previousEdition] : []))"], cwd=ROOT))
    instructions = {step.get('questionStem', f"{lesson['id']}-{i}"): step.get('readQuestion', step['instruction'])
                    for lesson in earlier for i, step in enumerate(lesson['steps'])}
    instructions.update({stem: instruction for _, _, instruction, stem in rows})
    manifest = WORK / (args.buddy + '-questions.json')
    previous = json.loads(manifest.read_text()) if manifest.is_file() else {}
    audio_prompts = {stem+'-'+args.buddy: text for stem, text in instructions.items()}
    paced = prepare_takes(DEST, audio_prompts, generate=not (args.available or args.assemble_only))
    retakes = {stem: spec for (kind, stem), spec in TAKES.items()
               if kind == 'questions' and audio_prompts.get(stem) == spec[0]}
    retained = {}
    pending = []
    for stem, instruction in instructions.items():
        name = f'{stem}-{args.buddy}.mp3'
        target = DEST / name
        if name[:-4] in retakes:
            continue
        old = previous.get(name, {})
        if old.get('instruction') == instruction and target.is_file() and hashlib.sha256(target.read_bytes()).hexdigest() == old.get('sha256'):
            retained[name] = old
        else:
            pending.append({'text': spoken(instruction)})
    course = dict(subject='english', pages=pending,
                  questions=[], transfer='')
    cache = WORK / args.buddy
    if pending and not (args.assemble_only or args.available):
        import mlx.core as mx
        # Leave room for the family's other desktop apps during an offline render.
        mx.set_cache_limit(512 * 1024 * 1024)
        voice.encode = encode_prompt
        voice.generate([course], role, MODEL, args.batch_size, None, cache=cache, output=WORK/'parts', published=False)
    if args.prepare_only:
        return
    db = voice.load_receipts(role, cache, published=False)
    details = {}
    signature = hashlib.sha256()
    WORK.mkdir(parents=True, exist_ok=True)
    DEST.mkdir(parents=True,exist_ok=True)
    for stem, instruction in instructions.items():
        name = f'{stem}-{args.buddy}.mp3'
        if name in retained:
            details[name] = retained[name]
            continue
        key = name[:-4]
        if key in retakes:
            if key not in paced:
                if args.available:
                    continue
                raise FileNotFoundError('Prepare the checked recording for '+name)
            target = DEST / name
            if paced[key] != target:
                shutil.copyfile(paced[key], WORK / name)
                (WORK / name).replace(target)
            digest = retakes[key][2]
            details[name] = dict(instruction=instruction, parts=[digest], sha256=digest)
            continue
        chunks = voice.chunks(spoken(instruction), role)
        if args.available and any(part not in db for part in chunks):
            continue
        parts = [db[part] for part in chunks]
        sources = [ROOT / r['url'] for r in parts]
        target = DEST / name
        temp = WORK / name
        if len(sources) == 1:
            shutil.copyfile(sources[0], temp)
        else:
            # Decode segments before joining them so encoder delay/padding is removed.
            inputs = [a for src in sources for a in ('-i', str(src))]
            concat = ''.join(f'[{i}:a]' for i in range(len(sources))) + f'concat=n={len(sources)}:v=0:a=1'
            encoder = ['-ar','24000','-ac','1','-codec:a','libmp3lame','-b:a','48k',str(temp)]
            try:
                subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*inputs,'-filter_complex',concat,*encoder],check=True)
            except subprocess.CalledProcessError:
                # Some libmp3lame builds reject the short unpadded final frame of
                # a concat filter. Passing joined PCM gives the encoder aligned frames.
                pcm = b''.join(subprocess.check_output(
                    ['ffmpeg','-nostdin','-v','error','-xerror','-i',str(src),
                     '-ar','24000','-ac','1','-f','s16le','pipe:1']) for src in sources)
                subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','s16le','-ar','24000',
                                '-ac','1','-i','pipe:0',*encoder],input=pcm,check=True)
        temp.replace(target)
        details[name] = dict(instruction=instruction, parts=[r['sha256'] for r in parts],
                             sha256=hashlib.sha256(target.read_bytes()).hexdigest())
    if not args.available:
        for lesson_id, i, instruction, stem in rows:
            digest = details[f'{stem}-{args.buddy}.mp3']['sha256']
            signature.update(f'{lesson_id}\t{i}\t{instruction}\t{digest}\n'.encode())
        voice.atomic_json(WORK/(args.buddy+'-questions.json'), details)
        (ROOT/'scripts'/('english-questions-'+args.buddy+'.sha256')).write_text(signature.hexdigest()+'\n')
    print(f'Assembled {len(details)} {args.buddy} prompts',flush=True)


if __name__ == '__main__':
    main()
