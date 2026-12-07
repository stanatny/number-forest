"""Render new English Harbour listening scripts with the park's two local reference voices."""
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

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.local/english-roadmap/recordings'
VOICE = ROOT / 'assets/english-roadmap/voice'
WORK.mkdir(parents=True, exist_ok=True)
VOICE.mkdir(parents=True, exist_ok=True)
os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', MPLCONFIGDIR=str(WORK))
sys.dont_write_bytecode = True
from english_primary_takes import TAKES, prepare_takes
import numpy as np
import soundfile as sf

spec = importlib.util.spec_from_file_location('forest_cast', ROOT / 'scripts/generate-language-cast.py')
cast = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cast)
roles = json.loads(cast.TEXTS.read_text())['companions']


def phrases(text):
    for sentence in re.split(r'(?<=[.!?;])\s+', text.strip()):
        parts = re.split(r'(?<=[,:])\s+', sentence) if len(sentence.split()) > 22 else [sentence]
        for part in parts:
            words = part.split()
            while len(words) > 22:
                yield ' '.join(words[:16])
                words = words[16:]
            if words:
                yield ' '.join(words)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', type=Path, help='Optional JSON array of authored lessons to render incrementally')
    options = parser.parse_args()
    lessons = json.loads(options.input.read_text()) if options.input else json.loads(subprocess.check_output(
        ['node', '-e', "process.stdout.write(JSON.stringify(require('./src/english-roadmap.js')))"], cwd=ROOT))
    prompts = {f"{lesson['id']}-{i}-{buddy}": step['audio']
               for lesson in lessons for i, step in enumerate(lesson['steps']) if step.get('audio')
               for buddy in ('finn', 'piper')}
    paced = prepare_takes(VOICE, prompts)
    observe, render, profile = cast.english_engine(ROOT / '.local/tts-research/models/qwen3-1.7b-base-8bit')
    with observe:
        for lesson in lessons:
            for i, step in enumerate(lesson['steps']):
                if not step.get('audio'):
                    continue
                for name,role in [('finn','fanfan'),('piper','paopao')]:
                    key = f"{lesson['id']}-{i}-{name}"
                    target, receipt = VOICE / (key+'.mp3'), WORK / (key+'.json')
                    if not lesson['id'].startswith('en-') and target.is_file():
                        continue  # Existing reference recordings ship with their original lessons.
                    text = step['audio']
                    if key in paced:
                        if paced[key] != target:
                            shutil.copyfile(paced[key], WORK / target.name)
                            (WORK / target.name).replace(target)
                        receipt.write_text(json.dumps(dict(recipe='single-decode-paced-guide-0.60', sha256=cast.sha(target),
                            text=text, role=role, locale=roles[role]['locale'], reference=roles[role]['reference']['sha256'],
                            seed=TAKES[("voice", key)][1], engine=profile)))
                        continue
                    recipe_inputs = [text, role, lesson['grade'], profile, list(phrases(text))]
                    recipe = hashlib.sha256(json.dumps(recipe_inputs + [2], sort_keys=True).encode()).hexdigest()
                    old_recipe = hashlib.sha256(json.dumps(recipe_inputs + [1], sort_keys=True).encode()).hexdigest()
                    if target.is_file() and receipt.is_file():
                        prior = json.loads(receipt.read_text())
                        if prior['recipe'] in (recipe, old_recipe) and prior['sha256'] == cast.sha(target):
                            continue
                    parts = []
                    for phrase in phrases(text):
                        samples, rate, _ = render(roles[role], key, phrase.replace('’', "'"))
                        samples = np.asarray(samples).flatten()
                        edges = np.flatnonzero(np.abs(samples) > .004)
                        if not len(edges):
                            raise ValueError('Silent reading: '+key)
                        if parts:
                            parts.append(np.zeros(round(rate*.22), dtype=np.float32))
                        parts.append(samples[max(0, edges[0]-int(rate*.05)):edges[-1]+int(rate*.1)+1])
                    wave = np.concatenate(parts)
                    wpm = [110, 126, 128, 137, 145, 150, 153][lesson['grade']]
                    # Large stretches smear consonants. Keep existing signed files
                    # and only apply a gentle tempo correction to new recordings.
                    tempo = max(.90, min(1., len(wave)*wpm/(rate*60*max(1,len(text.split())))))
                    wav, tmp = WORK / (key+'.wav'), WORK / (key+'.mp3')
                    sf.write(wav, wave, rate, subtype='PCM_16')
                    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(wav),'-af',
                        f'atempo={tempo},loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-ac','1','-map_metadata','-1',
                        '-codec:a','libmp3lame','-b:a','64k',str(tmp)], check=True)
                    subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(tmp),'-f','null','-'], check=True)
                    tmp.replace(target)
                    receipt.write_text(json.dumps(dict(recipe=recipe,sha256=cast.sha(target),text=text,role=role,
                        locale=roles[role]['locale'],reference=roles[role]['reference']['sha256'],engine=profile)))
                    print(key,flush=True)


if __name__ == '__main__':
    main()
