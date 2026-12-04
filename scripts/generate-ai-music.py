"""Compose/render the independent 16-bar AI Glacier loop without touching old themes.

Use the existing pinned local MIDI Transformer and GeneralUser soundfont. With
no model arguments, render the checked-in score only. Intermediate MIDI/PCM and
technical receipts stay in .local/ai-music; the runtime MP3 has a content hash.
"""
import argparse
import hashlib
import importlib.metadata
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import wave

import numpy as np

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
PROGRAMS = [8, 12, 32]  # Zero-based GM celesta, marimba, acoustic bass.
TEMPO = 88
TEMPO_US = round(60_000_000 / TEMPO)
BEATS = 64
SEED = 48291
RATE = 44100
PERIOD = BEATS * TEMPO_US / 1_000_000
SAMPLES = round(RATE * PERIOD)
TARGET_LUFS = -25
TRUE_PEAK_CEILING = -7
EQ = 'highpass=f=45:p=2,lowpass=f=6500:p=2'
SF_SHA = '9575028c7a1f589f5770fccc8cff2734566af40cd26ed836944e9a5152688cfe'
UPSTREAM_REVISION = 'f504d5cb58f769ab0f2909c679238f6621034573'
MODEL_REVISION = '94f8dc5af7e744da32913dea85d720c7be148091'
MODEL_SHA = {
    'model_base.onnx': '66c80e17d437c7c8f00d5974849f55fc3aa6ae55db4def3f2ba18670b7f7d8a9',
    'model_token.onnx': '7966c5a853424797de4e3ea3d3eb65f0544b18d8b5a11d00cbb1b45d99968416',
}


def sha(path):
    value = hashlib.sha256()
    with Path(path).open('rb') as file:
        for block in iter(lambda: file.read(1 << 20), b''):
            value.update(block)
    return value.hexdigest()


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def protected():
    return {str(file.relative_to(ROOT)): sha(file)
            for name in ['park', 'math', 'chinese', 'english']
            for file in [ROOT/'assets/music'/f'{name}.mp3', ROOT/'scripts/music-scores'/f'{name}.mid']}


def loudness(ffmpeg, audio):
    result = subprocess.run([ffmpeg, '-hide_banner', '-nostdin', '-f', 'f32le',
        '-ar', str(RATE), '-ac', '2', '-i', 'pipe:0', '-af',
        f'loudnorm=I={TARGET_LUFS}:TP={TRUE_PEAK_CEILING}:LRA=7:print_format=json',
        '-f', 'null', '-'], input=audio.astype('<f4').tobytes(), capture_output=True, check=True)
    text = result.stderr.decode()
    data = json.JSONDecoder().raw_decode(text[text.rfind('{'):])[0]
    return {name: float(data['input_'+name]) for name in ['i', 'tp', 'lra', 'thresh']}


def compose(args, stage):
    if subprocess.check_output(['git', '-C', str(args.upstream), 'rev-parse', 'HEAD'], text=True).strip() != UPSTREAM_REVISION:
        raise ValueError('Use the pinned upstream revision from assets/music/README.md')
    for name, expected in MODEL_SHA.items():
        if sha(args.weights/name) != expected:
            raise ValueError('Unexpected pinned MIDI model bytes: '+name)
    spec = importlib.util.spec_from_file_location('existing_park_music', ROOT/'scripts/generate-park-music.py')
    pipeline = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(pipeline)
    pipeline.THEMES = {'ai': (TEMPO, SEED, 62, PROGRAMS, [0, None, 4, None, 2, 1, None, None])}
    pipeline.BEATS = BEATS
    pipeline.SCORES = stage/'model-scores'
    model, generate = pipeline.load_model(args.upstream.resolve(), args.weights.resolve())
    pipeline.compose('ai', model, generate)
    return pipeline.SCORES/'ai.mid'


def arrange(source, target):
    import pretty_midi
    score = pretty_midi.PrettyMIDI(str(source))
    ranges = {8: (60, 84), 12: (52, 76), 32: (36, 55)}
    velocities = {8: (.70, 38, 62), 12: (.67, 30, 50), 32: (.72, 32, 52)}
    names = {8: 'Celesta - light curiosity', 12: 'Marimba - gentle answer', 32: 'Acoustic bass - soft support'}
    for instrument in score.instruments:
        if instrument.is_drum or instrument.program not in PROGRAMS:
            raise ValueError('Only the three approved instrumental tracks are allowed')
        lo, hi = ranges[instrument.program]
        factor, quiet, strong = velocities[instrument.program]
        instrument.name = names[instrument.program]
        notes = []
        for note in instrument.notes:
            if not 0 <= note.start < PERIOD:
                continue
            while note.pitch < lo:
                note.pitch += 12
            while note.pitch > hi:
                note.pitch -= 12
            note.velocity = max(quiet, min(strong, round(note.velocity * factor)))
            note.end = min(note.end, PERIOD)
            if note.end > note.start:
                notes.append(note)
        instrument.notes = notes
    count = sum(len(part.notes) for part in score.instruments)
    if count < 64:
        raise ValueError('Continuation is too sparse to count as a developed sixteen-bar loop')
    score.text_events = [pretty_midi.Text('AI Glacier: sixteen bars, no vocal or drum track', 0),
                         pretty_midi.Text('loop_end', PERIOD)]
    score.write(str(target))
    return score, count


def synthesize(score, soundfont):
    import tinysoundfont
    synth = tinysoundfont.Synth(gain=-12, samplerate=RATE)
    sf = synth.sfload(str(soundfont))
    events = []
    for instrument in score.instruments:
        channel = PROGRAMS.index(instrument.program)
        synth.program_select(channel, sf, 0, instrument.program)
        for note in instrument.notes:
            for repetition in range(3):
                start = repetition*SAMPLES + round(RATE*note.start)
                end = repetition*SAMPLES + min(SAMPLES, round(RATE*note.end))
                events.extend([(start, True, channel, note.pitch, note.velocity),
                               (end, False, channel, note.pitch, 0)])
    audio = np.zeros((3*SAMPLES, 2), dtype=np.float32)
    cursor = 0
    for offset, attack, channel, pitch, velocity in sorted(events):
        if offset > cursor:
            audio[cursor:offset] = np.frombuffer(synth.generate(offset-cursor), '<f4').reshape(-1, 2)
            cursor = offset
        if attack:
            synth.noteon(channel, pitch, velocity)
        else:
            synth.noteoff(channel, pitch)
    if cursor < len(audio):
        audio[cursor:] = np.frombuffer(synth.generate(len(audio)-cursor), '<f4').reshape(-1, 2)
    return audio


def metrics(audio):
    delta = np.abs(np.diff(audio, axis=0))
    half = round(.1*RATE)
    return {'samples': len(audio), 'seconds': len(audio)/RATE,
            'rms': float(np.sqrt(np.mean(audio**2))), 'samplePeak': float(np.max(np.abs(audio))),
            'nearFullScaleSamples': int(np.sum(np.abs(audio) >= .999)),
            'edgeSamples': {'first': audio[0].tolist(), 'last': audio[-1].tolist()},
            'loopSeamJumpMax': float(np.max(np.abs(audio[0]-audio[-1]))),
            'internalDeltaP99': float(np.quantile(delta, .99)),
            'head100msRms': float(np.sqrt(np.mean(audio[:half]**2))),
            'tail100msRms': float(np.sqrt(np.mean(audio[-half:]**2)))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--soundfont', required=True, type=Path)
    parser.add_argument('--upstream', type=Path)
    parser.add_argument('--weights', type=Path)
    parser.add_argument('--score', type=Path, help='Render an already prepared AI score without model inference')
    parser.add_argument('--stage', type=Path, default=ROOT/'.local/ai-music')
    parser.add_argument('--output-dir', type=Path, default=ROOT/'assets/music')
    parser.add_argument('--ffmpeg', default='/opt/homebrew/bin/ffmpeg')
    args = parser.parse_args()
    if args.score and args.upstream:
        parser.error('--score and model composition arguments are mutually exclusive')
    if bool(args.upstream) != bool(args.weights):
        parser.error('--upstream and --weights must be supplied together')
    stage = args.stage.resolve()
    if not stage.is_relative_to((ROOT/'.local').resolve()):
        parser.error('Keep intermediate evidence under the project .local directory')
    stage.mkdir(parents=True, exist_ok=True)
    before = protected()
    if sha(args.soundfont) != SF_SHA:
        raise ValueError('Soundfont does not match the previously licensed GeneralUser GS 2.0.3 bytes')
    final_score = ROOT/'scripts/music-scores/ai.mid'
    if args.upstream:
        model_score = compose(args, stage)
        candidate_score = stage/'ai-arranged.mid'
        score, count = arrange(model_score, candidate_score)
    else:
        import pretty_midi
        candidate_score = (args.score or final_score).resolve()
        if not candidate_score.is_file():
            parser.error('Compose once with the pinned local model, or supply a prepared --score')
        score = pretty_midi.PrettyMIDI(str(candidate_score))
        count = sum(len(part.notes) for part in score.instruments)
        if any(part.is_drum or part.program not in PROGRAMS for part in score.instruments):
            raise ValueError('Unexpected track in the checked-in score')
    raw = synthesize(score, args.soundfont)
    (stage/'ai-three-periods.f32').write_bytes(raw.astype('<f4').tobytes())
    filtered = subprocess.check_output([args.ffmpeg, '-nostdin', '-v', 'error', '-f', 'f32le',
        '-ar', str(RATE), '-ac', '2', '-i', 'pipe:0', '-af', EQ, '-f', 'f32le', '-'], input=raw.astype('<f4').tobytes())
    filtered = np.frombuffer(filtered, '<f4').reshape(-1, 2)
    audio = filtered[SAMPLES:2*SAMPLES].copy()
    raw_loudness = loudness(args.ffmpeg, audio)
    gain_db = min(TARGET_LUFS-raw_loudness['i'], TRUE_PEAK_CEILING-raw_loudness['tp'])
    audio *= 10**(gain_db/20)
    with wave.open(str(stage/'ai-loop-pcm16.wav'), 'wb') as file:
        file.setnchannels(2);file.setsampwidth(2);file.setframerate(RATE)
        file.writeframes(np.round(np.clip(audio, -1, 1)*32767).astype('<i2').tobytes())
    candidate = stage/'ai.mp3'
    subprocess.run([args.ffmpeg, '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
        '-ac', '2', '-i', 'pipe:0', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k',
        '-write_xing', '1', str(candidate)], input=audio.astype('<f4').tobytes(), check=True)
    decoded = np.frombuffer(subprocess.check_output([args.ffmpeg, '-nostdin', '-v', 'error', '-xerror',
        '-i', str(candidate), '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-']), '<f4').reshape(-1, 2)
    encoded_metrics = metrics(decoded)
    encoded_loudness = loudness(args.ffmpeg, decoded)
    if not (len(decoded) == SAMPLES and np.isfinite(decoded).all() and 32 <= len(decoded)/RATE <= 48
            and encoded_metrics['samplePeak'] < .98 and not encoded_metrics['nearFullScaleSamples']
            and encoded_metrics['loopSeamJumpMax'] < .035 and encoded_loudness['tp'] <= -6):
        raise ValueError('Candidate does not pass complete decode/headroom/loop seam screening')
    digest = sha(candidate)
    destination = args.output_dir.resolve()/f'ai-{digest[:20]}.mp3'
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() and sha(destination) != digest:
        raise ValueError('Immutable destination has unexpected bytes')
    if candidate_score != final_score:
        shutil.copyfile(candidate_score, final_score)
    shutil.copyfile(candidate, destination)
    if before != protected():
        raise RuntimeError('Existing music or MIDI bytes changed unexpectedly')
    receipt = {'schemaVersion': 1, 'track': 'ai', 'runtimePath': str(destination.relative_to(ROOT)),
        'mp3Sha256': digest, 'midiPath': 'scripts/music-scores/ai.mid', 'midiSha256': sha(final_score),
        'parameters': {'tempoBpm': TEMPO, 'bars': 16, 'beats': BEATS, 'seed': SEED,
                       'programsZeroBasedGM': PROGRAMS, 'keyMidi': 62,
                       'motifScaleDegrees': [0, None, 4, None, 2, 1, None, None],
                       'synthGainDb': -12, 'sampleRate': RATE, 'channels': 2,
                       'eq': EQ, 'linearGainDb': gain_db, 'targetLufs': TARGET_LUFS,
                       'truePeakCeilingDbTP': TRUE_PEAK_CEILING, 'codec': 'libmp3lame 96k, Xing gapless metadata',
                       'cyclePolicy': 'Synthesize three full repetitions, filter before slicing, retain the middle period including prior note releases; no start/end fades.'},
        'generation': {'localOnly': True, 'mode': 'compose-and-render' if args.upstream else 'render-prepared-score',
                       'existingMusicPipelineSha256': sha(ROOT/'scripts/generate-park-music.py'),
                       'upstreamRevision': UPSTREAM_REVISION,
                       'modelRevision': MODEL_REVISION, 'modelFileSha256': MODEL_SHA,
                       'sampler': {'temp': .84, 'topP': .96, 'topK': 16, 'maxNewEventRows': 360,
                                   'noPatchChanges': True, 'noControlChanges': True, 'channels': [0,1,2]},
                       'notesRetainedAfterRegisterVelocityArrangement': count,
                       'noVocalOrDrumTrack': True},
        'soundfont': {'name': 'GeneralUser GS 2.0.3', 'sha256': SF_SHA,
                      'sourceRevision': '684543d5e5efaef08d02be50dcda8d552478fa60'},
        'versions': {name: importlib.metadata.version(name) for name in ['numpy','pretty_midi','tinysoundfont']},
        'ffmpegVersion': subprocess.check_output([args.ffmpeg,'-version'],text=True).splitlines()[0],
        'ffmpegSha256': sha(Path(args.ffmpeg).resolve()), 'scriptSha256': sha(Path(__file__)),
        'rawLoopMetrics': metrics(audio), 'encodedMetrics': encoded_metrics,
        'rawPreGainLoudness': raw_loudness, 'encodedLoudness': encoded_loudness,
        'protectedOldMusicAndScoreSha256': before, 'allEightExistingFilesUnchanged': True,
        'humanListeningPerformed': False,
        'limits': 'Full decode, loudness, headroom and sample-boundary checks do not establish timbre comfort, musical loop quality, originality, or device/browser playback acceptance.'}
    if (stage/'model-scores/ai.mid').exists():
        receipt['generation']['modelGeneratedMidiSha256'] = sha(stage/'model-scores/ai.mid')
    if args.upstream:
        receipt['versions']['onnxruntime'] = importlib.metadata.version('onnxruntime')
    write_json(stage/'receipt.json', receipt)
    print(json.dumps({key:receipt[key] for key in ['runtimePath','mp3Sha256','midiSha256','encodedMetrics','encodedLoudness','allEightExistingFilesUnchanged','humanListeningPerformed']}, ensure_ascii=False), flush=True)


if __name__ == '__main__':
    main()
