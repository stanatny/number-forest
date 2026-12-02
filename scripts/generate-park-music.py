"""Generate original eight-bar MIDI continuations and render seamless music loops.

See assets/music/README.md for pinned upstream resources and dependencies.
"""
import argparse
import ast
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SCORES = ROOT / "scripts" / "music-scores"
OUTPUT = ROOT / "assets" / "music"
PPQ = 480
BEATS = 32
PRIMER_BEATS = 8
# tempo, seed, written MIDI key, GM programs, upper-voice motif (eighths, scale degrees)
THEMES = {
    "park": (116, 73302, 60, [8, 45, 32], [4, None, 2, 4, 5, None, 4, 1]),
    "math": (112, 50127, 60, [12, 71, 32], [0, 2, None, 4, None, 1, 3, None]),
    "chinese": (102, 31167, 62, [73, 107, 24], [2, None, 1, 0, 4, None, 2, None]),
    "english": (108, 91432, 65, [79, 24, 32], [0, None, 4, 2, None, 3, 1, 0]),
}


def load_model(upstream, weights):
    import onnxruntime as rt
    import tqdm

    sys.path.insert(0, str(upstream))
    from midi_tokenizer import MIDITokenizerV1
    # Only the inference functions are needed from the official Gradio demo.
    source = upstream / "app_onnx.py"
    module = ast.parse(source.read_text())
    names = {"sample_top_p_k", "softmax", "apply_io_binding", "generate"}
    module.body = [f for f in module.body if isinstance(f, ast.FunctionDef) and f.name in names]
    env = {"np": np, "rt": rt, "tqdm": tqdm, "device": "cpu"}
    exec(compile(module, str(source), "exec"), env)
    options = rt.SessionOptions()
    options.intra_op_num_threads = 4
    options.inter_op_num_threads = 1
    sessions = [rt.InferenceSession(str(weights / filename), options,
                                    providers=["CPUExecutionProvider"])
                for filename in ("model_base.onnx", "model_token.onnx")]
    return (*sessions, MIDITokenizerV1()), env["generate"]


def make_primer(key, programs, motif, tempo):
    major = [0, 2, 4, 5, 7, 9, 11]
    tracks = [[["patch_change", 0, channel, program]]
              for channel, program in enumerate(programs)]
    tracks[0].append(["set_tempo", 0, round(60_000_000 / tempo)])
    for bar in range(2):
        origin = PPQ * 4 * bar
        for i, degree in enumerate(motif):
            if degree is not None:
                pitch = key + major[(degree + bar) % 7] + 12
                tracks[0].append(["note", origin + i * PPQ // 2, 195, 0, pitch, 75])
        for beat in [1, 3]:
            for degree in [0, 2]:
                tracks[1].append(["note", origin + beat * PPQ, 245, 1,
                                  key + major[(degree + 3 * bar) % 7], 60])
        for beat in [0, 2]:
            tracks[2].append(["note", origin + beat * PPQ, 390, 2,
                              key - 12 + [0, 5][bar] - (5 if beat else 0), 65])
    return [PPQ, *tracks]


def compose(name, model, generate):
    import MIDI

    tempo, seed, key, programs, motif = THEMES[name]
    tokenizer = model[2]
    rows = tokenizer.tokenize(make_primer(key, programs, motif, tempo))[:-1]
    beat = sum(tokenizer.tokens2event(r)[1] for r in rows[1:])
    for sample in generate(model, prompt=np.asarray(rows), batch_size=1, max_len=len(rows) + 360,
                           temp=0.84, top_p=0.96, top_k=16, disable_patch_change=True,
                           disable_control_change=True, disable_channels=list(range(3, 16)),
                           generator=np.random.default_rng(seed)):
        row = sample[0].tolist()
        event = tokenizer.tokens2event(row)
        if event:
            beat += event[1]
        rows.append(row)
        if beat >= PRIMER_BEATS + BEATS:
            break
    _, *tracks = tokenizer.detokenize(rows)
    music = [[["patch_change", 0, c, p]] for c, p in enumerate(programs)]
    music[0].append(["set_tempo", 0, round(60_000_000 / tempo)])
    count = 0
    for track in tracks:
        for event in track:
            if event[0] != "note":
                continue
            _, tick, duration, channel, pitch, velocity = event
            tick -= PRIMER_BEATS * PPQ
            if 0 <= tick < BEATS * PPQ:
                count += 1
                duration = min(duration, BEATS * PPQ - tick)
                music[channel].append(["note", tick, duration, channel, pitch, velocity])
    if beat < PRIMER_BEATS + BEATS or count < 20:
        raise RuntimeError(f"{name}: incomplete continuation, {beat} beats / {count} notes")
    SCORES.mkdir(exist_ok=True)
    (SCORES / f"{name}.mid").write_bytes(MIDI.score2midi([PPQ, *music]))
    print(f"{name}: retained {count} model-generated notes", flush=True)


def render(name, soundfont):
    import pretty_midi
    import subprocess
    import tinysoundfont

    tempo, _, _, programs, _ = THEMES[name]
    rate = 44100
    length = round(rate * 60 / tempo * BEATS)
    synth = tinysoundfont.Synth(gain=-10, samplerate=rate)
    sf = synth.sfload(str(soundfont))
    score = pretty_midi.PrettyMIDI(str(SCORES / f"{name}.mid"))
    events = []
    for instrument in score.instruments:
        channel = programs.index(instrument.program)
        synth.program_select(channel, sf, 0, instrument.program)
        for note in instrument.notes:
            # Use the middle repetition: releases from the previous bar carry across the seam.
            for repetition in range(2):
                start = repetition * length + round(rate * note.start)
                end = repetition * length + min(length, round(rate * note.end))
                pitch = note.pitch - (12 if channel == 0 and name in {"chinese", "english"} else 0)
                events.append((start, True, channel, pitch, note.velocity))
                events.append((end, False, channel, pitch, 0))
    cursor = 0
    audio = np.zeros((2 * length, 2), dtype=np.float32)
    for offset, attack, channel, pitch, velocity in sorted(events):
        if offset > cursor:
            audio[cursor:offset] = np.frombuffer(synth.generate(offset - cursor), dtype=np.float32).reshape(-1, 2)
            cursor = offset
        if attack:
            synth.noteon(channel, pitch, velocity)
        else:
            synth.noteoff(channel, pitch)
    if cursor < len(audio):
        audio[cursor:] = np.frombuffer(synth.generate(len(audio) - cursor), dtype=np.float32).reshape(-1, 2)
    audio = audio[length:]
    # Match RMS while leaving headroom for accents and spoken questions.
    audio *= min(0.1 / np.sqrt(np.mean(audio ** 2)), 0.84 / np.max(np.abs(audio)))
    OUTPUT.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate),
                    "-ac", "2", "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libmp3lame",
                    "-b:a", "96k", "-write_xing", "1", str(OUTPUT / f"{name}.mp3")],
                   input=audio.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("theme", nargs="*", metavar="THEME", help=", ".join(THEMES))
    parser.add_argument("--upstream", type=Path, help="pinned midi-model source checkout")
    parser.add_argument("--weights", type=Path, help="directory containing both ONNX models")
    parser.add_argument("--soundfont", required=True, type=Path)
    args = parser.parse_args()
    if unknown := set(args.theme) - set(THEMES):
        parser.error(f"unknown themes: {sorted(unknown)}")
    if bool(args.upstream) != bool(args.weights):
        parser.error("--upstream and --weights must be supplied together")
    if args.upstream:
        model, generate = load_model(args.upstream.resolve(), args.weights)
    for name in args.theme or THEMES:
        if args.upstream:
            compose(name, model, generate)
        render(name, args.soundfont)
