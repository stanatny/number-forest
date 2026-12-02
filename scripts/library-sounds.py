"""Rebuild the reading room's short, original synthesized sound effects (NumPy, SciPy, FFmpeg)."""
import hashlib
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'assets/library/sounds'
RATE = 32000
DURATIONS = {'wave': 2.25, 'rain': 1.65, 'water': 1.4, 'rustle': 1.4,
             'wind': 1.8, 'chime': 1.55, 'knock': 1.25, 'tap': 1.06, 'bird': 1.38}


def make(name):
    n = int(DURATIONS[name] * RATE)
    t = np.arange(n) / RATE
    rng = np.random.default_rng(sum(name.encode()) + 712)
    white = rng.normal(size=n)
    out = np.zeros(n)

    def noise(low, high):
        sos = signal.butter(3, [low, high], btype='bandpass', fs=RATE, output='sos')
        return signal.sosfilt(sos, white)

    def swell(centre, width):
        return np.exp(-((t - centre) / width) ** 2)

    def strike(start, tail, hz, fall=0):
        age = np.clip(t - start, 0, None)
        env = (1 - np.exp(-age * 500)) * np.exp(-age / tail)
        return env * np.sin(2 * np.pi * (hz * age + fall * (1 - np.exp(-age * 17)) / 17))

    if name == 'wave':
        out = noise(90, 1300) * (swell(.66, .47) + .65 * swell(1.62, .4))
        out += noise(1400, 5800) * (.43 * swell(.86, .34) + .27 * swell(1.72, .29))
    elif name == 'wind':
        out = noise(120, 1900) * (swell(.68, .41) + .75 * swell(1.21, .32))
        out += .055 * np.sin(2 * np.pi * (340 * t + 14 * np.sin(3 * t))) * swell(.88, .55)
    elif name == 'rain':
        out = .16 * noise(900, 6100) * (swell(.8, .75) + .3)
        for start in rng.uniform(.03, 1.47, 58):
            out += rng.uniform(.12, .36) * strike(start, .021, rng.uniform(480, 1500), 300)
    elif name == 'water':
        for start, hz in [(.08, 710), (.43, 1050), (.82, 850), (1.0, 1230)]:
            out += strike(start, .064, hz, -hz * .43)
            out += .18 * noise(700, 5400) * swell(start + .035, .035)
    elif name == 'rustle':
        for start, width in [(.23, .1), (.57, .16), (1.04, .24)]:
            out += noise(800, 5500) * swell(start, width) * (.45 + .55 * np.sin(52 * t) ** 2)
    elif name == 'bird':
        for start, length, f1, f2 in [(.10, .21, 1780, 2910), (.38, .18, 2560, 1970), (.78, .33, 1930, 2840)]:
            age = np.clip((t - start) / length, 0, 1)
            phase = 2 * np.pi * length * (f1 * age + (f2-f1) * age**2 / 2)
            out += (np.sin(phase) + .12 * np.sin(phase * 2)) * np.sin(np.pi * age) ** 2
    elif name == 'chime':
        for i, start in enumerate([.05, .43, .87]):
            for hz, amp in [(1120, 1), (2430,.24), (3320,.12)]:
                out += amp * strike(start, .16 + .025 * i, hz)
    else:
        hard = name == 'knock'
        times = [.1, .43, .76] if hard else [.10,.19,.36,.47,.70,.80]
        for i, start in enumerate(times):
            hz = (260 if hard else 880) * (1 + .035 * (i % 3))
            out += strike(start, .052 if hard else .018, hz, 100)
            out += .33 * strike(start, .023, hz * 2.9)
            out += .38 * noise(800, 4400) * swell(start + .007, .007)
    out *= np.clip(t / .012, 0, 1) * np.clip((DURATIONS[name] - t) / .07, 0, 1)
    out -= out.mean()
    out *= min(.62 / np.max(abs(out)), .082 / np.sqrt(np.mean(out ** 2)))
    return out.astype('<f4').tobytes()


if __name__ == '__main__':
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for key in DURATIONS:
        path = DEST / (key + '.mp3')
        subprocess.run(['ffmpeg', '-nostdin', '-v','error', '-y','-f','f32le','-ar',str(RATE),'-ac','1',
                        '-i','pipe:0','-map_metadata','-1','-codec:a','libmp3lame','-b:a','64k',str(path)],
                       input=make(key), check=True)
        decoded = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','f32le','pipe:1'])
        samples = np.frombuffer(decoded, dtype='<f4')
        assert np.isfinite(samples).all() and .01 < np.sqrt(np.mean(samples**2)) and np.max(abs(samples)) < .85
        manifest[key] = {'seconds': round(len(samples) / RATE,3), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}
    (DEST/'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
