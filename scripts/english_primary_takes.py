"""Checked single-utterance retakes with a slower delivery guide for early readers."""
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile


# Bind each selected take to the exact spoken text. An edited question must be
# recorded from its new text even if its stable classroom ID hasn't changed.
TAKES = {
    ('questions', 'en-tap-the-label-1-finn'): ('Which thing do you move?', 43, '3a33a06fde80eb0902d081d668f3f68df593397f86086f6fd57a6f526a32b8e6'),
    ('questions', 'en-tap-the-label-1-piper'): ('Which thing do you move?', 43, 'cc1a76016486130b8d1e5562358d630110270b80c609552fc6a2eb70f32183ff'),
    ('voice', 'en-tap-the-label-1-finn'): ('Put the bag on the mat, please.', 43, 'f62a58e59878136ae4db4c351d4e5cffe83acde061be32859db9fb0b107eae65'),
    ('voice', 'en-tap-the-label-1-piper'): ('Put the bag on the mat, please.', 43, 'dbce92f4d71566c077f52ac8144de952930a70161cdde5e874f1a250e5d99816'),
    ('questions', 'en-cup-or-bag-5-finn'): ('What will you pick up?', 61, '032924957ea96a9fa444983506bb46d5270bf91437f820a00685071c13a3a977'),
    ('questions', 'en-games-drawer-4-finn'): ('What could they take to play with?', 61, '9080b4d308177e311028884fc8a49a5ce490c130ecaf82cf91ad77f249fc8089'),
}


def prepare_takes(destination, prompts, generate=True):
    """Return a ready master or existing checked file for every matching retake."""
    root = Path(__file__).resolve().parents[1]
    scratch = root / '.local/english-roadmap/paced-takes' / destination.name
    ready, pending = {}, {}
    for (kind, stem), (text, seed, digest) in TAKES.items():
        if kind != destination.name or prompts.get(stem) != text:
            continue
        name = stem + '.mp3'
        for file in (destination / name, scratch / name):
            if file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest() == digest:
                ready[stem] = file
                break
        else:
            pending[stem] = (text, seed, digest)
    if not pending or not generate:
        return ready

    import numpy as np
    import soundfile as sf
    spec = importlib.util.spec_from_file_location('forest_cast', root / 'scripts/generate-language-cast.py')
    cast = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cast)
    roles = json.loads(cast.TEXTS.read_text())['companions']
    observer, render, _ = cast.english_engine(root / '.local/tts-research/models/qwen3-1.7b-base-8bit')
    scratch.mkdir(parents=True, exist_ok=True)
    with observer, tempfile.TemporaryDirectory(dir=scratch) as workspace:
        tmp = Path(workspace)
        for stem, (text, seed, digest) in pending.items():
            role = 'fanfan' if stem.endswith('-finn') else 'paopao'
            pal = roles[role]
            ref = pal['reference']
            original = root / 'scripts/language-voice-references' / ref['file']
            if cast.sha(original) != ref['sha256']:
                raise ValueError('Changed character reference for ' + role)
            # Only the delivery guide is slowed. The child hears the newly
            # synthesized phrase, without time-stretching its phonemes.
            guide = tmp / (role + '.wav')
            if not guide.exists():
                subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(original),
                                '-af', 'atempo=0.60', '-ar', '24000', '-ac', '1', str(guide)], check=True)
            speaker = {**pal, 'reference': {**ref, 'file': str(guide), 'sha256': cast.sha(guide)}}
            wave, rate, _ = render(speaker, stem, text, seed=seed)
            wave = np.asarray(wave).reshape(-1)
            active = np.flatnonzero(np.abs(wave) > .003)
            if not len(active):
                raise ValueError('Silent retake for ' + stem)
            wave = wave[max(0, active[0]-int(.05*rate)):active[-1]+int(.1*rate)]
            wav = tmp / (stem + '.wav')
            sf.write(wav, wave, rate, subtype='PCM_24')
            take = tmp / (stem + '.mp3')
            subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(wav),
                            '-af', 'loudnorm=I=-18:TP=-3:LRA=7', '-ar', '24000', '-ac', '1',
                            '-codec:a', 'libmp3lame', '-b:a', '64k', str(take)], check=True)
            if cast.sha(take) != digest:
                raise ValueError('Regenerated take differs from checked audio. Review before installing ' + stem)
            master = scratch / take.name
            take.replace(master)
            ready[stem] = master
    return ready
