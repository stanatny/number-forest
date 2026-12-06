"""Record each original exam listening extract with its assigned English Harbour actor.

Run with the project's local English voice environment from the repository root.
The speaker in an extract is part of the question and stays the same on replay.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.local/exam-mock-audio'
OUT = ROOT / 'assets/english-roadmap/mock-listening'

# ID, fixed speaker, target words per minute, exact original listening script.
EXTRACTS = {
    '2-1': ('fanfan', 124, (
        'Hello, this is a message for the children coming to the puppet show on Friday. '
        'The show starts at three. Please come earlier to help me put out the chairs. '
        'Come at half past two and wait by the library door. Thanks!')),
    '3-2': ('fanfan', 137, (
        'When I started our school radio programme, we recorded in the music room. '
        'It was big enough, but every time the band practised next door, we had to stop. '
        'The head teacher offered us her office. In the end, though, the caretaker cleared a cupboard for us. '
        'It sounds strange, but the walls are thick, and our voices are much clearer there.')),
    '5-2': ('paopao', 150, (
        'People sometimes ask which part of the costume I spent the longest on. '
        'The buttons came straight off an old coat, and I painted the shoes in a single evening. '
        'It was the pockets that slowed me down. They looked fine when the actor stood still, '
        'but things fell out whenever she danced. I made three different pairs before I got them right.')),
    '6-2': ('fanfan', 153, (
        'Our class had to choose a recording for the end of our film. In the first one, everything sounded perfect. '
        'In the other, you could hear someone catch their breath just before the last note. We nearly cut that bit out. '
        'Then we played both versions with the picture. The camera follows a runner who has just missed her train. '
        'Suddenly that little breath seemed to belong to her. That was what settled it for us.')),
}


# New practice papers use one speaker for announcements or two for interviews.
# A two-voice extract stores the actual turn order for the published recording.
PRACTICE = {
    'a2-1': (124, [
        ('fanfan', "Hello, everyone. Did you leave something on the school bus today? We found a green bag. Come to the office to get it. The office closes at four today. The bag has a picture of a rabbit on it. If it is yours, please tell us what is inside before you take it home.")
    ]),
    'a2-2': (125, [
        ('paopao', "Here is some news for our garden club. Our tomatoes are still green, so please leave them on the plants. Today we are going to pick the beans. Bring a box to put them in. You can leave your bags in the classroom. We have gloves for everyone.")
    ]),
    'a2-3': (128, [
        ('fanfan', "Are you helping at sports day again this year, Emma?"),
        ('paopao', "Yes. Last time I gave drinks to the runners. This time I am taking photos for the school website."),
        ('fanfan', "Are you meeting the team by the main gate?"),
        ('paopao', "Our teacher said that at first. But the bus is using that gate, so we have to meet by the tennis courts. Then we will walk to the sports field together.")
    ]),
    'b1-1': (137, [
        ('fanfan', "Our school magazine usually prints stories about sport. For the next issue we wanted to try something different. Everyone has seen the kitchen at lunchtime, but hardly anyone knows what happens before school. So we interviewed the cook. She let us watch her work as long as we stayed away from the hot pans. Back in class we wanted to use a photo of her cake. In the end we printed a recipe instead, so our readers could try making it at home.")
    ]),
    'b1-2': (139, [
        ('fanfan', "You helped design a nature trail behind the school. Why did you change the original route?"),
        ('paopao', "Our first plan went through a wonderful patch of flowers. A friend pointed out that people would step on them as they stopped to read the signs. We moved the path. It hardly took any longer, and the flowers were safe."),
        ('fanfan', "What surprised you when another class tried the trail?"),
        ('paopao', "I thought they would race to the end. Actually, they kept going back to compare the tracks of different animals. I had never expected that tiny part of the trail to hold their attention.")
    ]),
    'b1-3': (140, [
        ('paopao', "Let me tell you about Friday's book exchange. Last term we wrote people's names in the front of their books. Some owners were unhappy about that, so now please put a bookmark inside each book and write your name on that. We will sort most books by age. Travel books are different. Those will all be on the table beside the window, so anyone looking for a holiday read can find them together.")
    ]),
    'b2-1': (148, [
        ('fanfan', "We set out to collect memories of the old market. We had maps and photographs ready, but the best conversation began quite by accident. One visitor heard the bell outside the hall and immediately remembered how traders used to signal the end of the day. After that, we deliberately started interviews with a sound rather than a picture. Our website designer then asked us to cut out every pause. We kept some, since the silence gives listeners a sense of how carefully people are choosing their words.")
    ]),
    'b2-2': (151, [
        ('fanfan', "Your cycling group asked the council for a change near the station. How did you persuade them?"),
        ('paopao', "At first we drew up a list of all the accidents we had heard about. The council already had better figures. What finally interested them was a film that we made from the height of a child on a bike. Suddenly they could see why an adult driving past might miss the problem entirely."),
        ('fanfan', "And is the new crossing a success?"),
        ('paopao', "People feel safer, which matters. But the first survey only included people who already cycled. Until we ask those who still leave their bikes at home, we cannot tell whether the crossing has made cycling possible for anyone new.")
    ]),
    'b2-3': (153, [
        ('paopao', "Why did you put an ordinary shopping list beside the gold bowl in your exhibition?"),
        ('fanfan', "The bowl drew a crowd by itself. The list belonged to the woman who polished it every morning. Visitors who read it went back to the bowl with questions about the person who had kept it looking beautiful. That change of focus was exactly what we had hoped for."),
        ('paopao', "Would you change anything about the display?"),
        ('fanfan', "We put so much effort into writing short labels that we forgot to test where people would stand to read them. The words were simple enough. It was other visitors bending over the labels that blocked the view. I would move the labels to one side.")
    ]),
}


DIRECTION = 'Read the task and write your answer in English.'
DIRECTIONS = {f'writing-instructions-{character}': (135, [(speaker, DIRECTION)])
              for character, speaker in (('finn', 'fanfan'), ('piper', 'paopao'))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--practice', action='store_true', help='Generate the nine graded practice recordings')
    group.add_argument('--directions', action='store_true', help='Generate both writing instructions')
    group.add_argument('--only', choices=[*EXTRACTS, *PRACTICE, *DIRECTIONS], help='Regenerate one extract')
    args = parser.parse_args()
    WORK.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', MPLCONFIGDIR=str(WORK))
    sys.dont_write_bytecode = True
    import mlx.core as mx
    import numpy as np
    import soundfile as sf
    spec = importlib.util.spec_from_file_location('forest_cast', ROOT / 'scripts/generate-language-cast.py')
    cast = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cast)
    roles = json.loads(cast.TEXTS.read_text())['companions']
    mx.set_cache_limit(512 * 1024 * 1024)
    observe, render, profile = cast.english_engine(ROOT / '.local/tts-research/models/qwen3-1.7b-base-8bit')
    with observe:
        excerpts = {key: (pace, [(speaker, script)]) for key, (speaker, pace, script) in EXTRACTS.items()}
        excerpts.update(PRACTICE)
        excerpts.update(DIRECTIONS)
        group_keys = PRACTICE if args.practice else DIRECTIONS if args.directions else EXTRACTS
        keys = [args.only] if args.only else list(group_keys)
        for key in keys:
            pace, turns = excerpts[key]
            script = ' '.join(line for _, line in turns)
            sentences = [(speaker, sentence, index == 0)
                         for speaker, line in turns
                         for index, sentence in enumerate(re.split(r'(?<=[.!?])\s+', line))]
            parts = []
            for speaker, sentence, new_turn in sentences:
                audio, rate, _ = render(roles[speaker], key, sentence)
                samples = np.asarray(audio).flatten()
                edges = np.flatnonzero(np.abs(samples) > .004)
                if not len(edges):
                    raise ValueError('Silent sentence in ' + key)
                if parts:
                    parts.append(np.zeros(round(rate * (.44 if new_turn else .23)), dtype=np.float32))
                parts.append(samples[max(0,edges[0]-round(rate*.04)):edges[-1]+round(rate*.06)+1])
            samples = np.concatenate(parts)
            words = len(script.split())
            tempo = max(.55, min(1.15, len(samples)*pace/(rate*60*words)))
            wav = WORK / (key + '.wav')
            tmp = WORK / (key + '.mp3')
            sf.write(wav, samples, rate, subtype='PCM_16')
            subprocess.run(['ffmpeg', '-nostdin','-v','error','-y','-i',str(wav),'-af',
                            f'atempo={tempo:.5f},loudnorm=I=-18:TP=-2:LRA=7', '-map_metadata','-1',
                            '-ar','24000','-ac','1','-codec:a','libmp3lame','-b:a','64k',str(tmp)],check=True)
            subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(tmp),'-f','null','-'],check=True)
            filename = OUT / (key + '.mp3')
            tmp.replace(filename)
            (WORK / (key + '.json')).write_text(json.dumps(dict(script=script, speakers=[dict(speaker=actor, locale=roles[actor]['locale'],
                reference=roles[actor]['reference']['sha256']) for actor in dict(turns)],
                targetWpm=pace, engine=profile, sha256=hashlib.sha256(filename.read_bytes()).hexdigest()),indent=2)+'\n')
            print('Recorded ' + filename.name, flush=True)


if __name__ == '__main__':
    main()
