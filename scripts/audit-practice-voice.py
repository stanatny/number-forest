#!/usr/bin/env python3
"""SHA-bound PCM and optional local ASR screening of explicit practice narration.

Reads one immutable progress snapshot, never rewrites audio or guesses speech
quality. Requires the existing local NumPy/soundfile and optional mlx-whisper.
"""
import argparse
import hashlib
import importlib.metadata
import importlib.util
import json
import os
from pathlib import Path
import re
import sys
import time
from difflib import SequenceMatcher

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]


def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    return module


generator = load_module('practice_generator', ROOT / 'scripts/generate-practice-voice.py')
pacing = load_module('practice_pcm', ROOT / 'scripts/audit-voice-pacing.py')
g = generator.g
TRADITIONAL = str.maketrans('兩顆籃還點時個補裡這從來幾認數讓會們選邊後過聲題負減攝氏華溫應該記麼與剛嘗試獲穫圖線發現',
                          '两颗篮还点时个补里这从来几认数让会们选边后过声题负减摄氏华温应该记么与刚尝试获获图线发现')
TRADITIONAL.update(str.maketrans('樣條較對於單', '样条较对于单'))


def comparable(text):
    return re.sub(r'[^\w\u4e00-\u9fff.+−-]', '', text.translate(TRADITIONAL))


def integer_words(text):
    if text.isdigit():
        return str(int(text))
    values = dict(zip('零〇一二两三四五六七八九', [0, 0, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9]))
    if '十' in text:
        parts = text.split('十')
        if len(parts) == 2 and all(len(part) <= 1 for part in parts):
            return str(values.get(parts[0], 1) * 10 + values.get(parts[1], 0))
    if all(char in values for char in text):
        return ''.join(str(values[char]) for char in text)
    return text


def fraction_words(text):
    digits = dict(zip('零〇一二两三四五六七八九', '001223456789'))
    return ''.join(digits.get(char, char) for char in text)


def numeric_text(text):
    """Normalize notation only; never replace homophones such as 付 with 负."""
    text = text.translate(TRADITIONAL)
    pattern = r'(?P<sign>[负正])?\s*(?P<whole>[零〇一二两三四五六七八九十]+|\d+)(?:(?:点|\.)(?P<fraction>[零〇一二两三四五六七八九\d]+))?'
    def replace(match):
        value = integer_words(match['whole'])
        if match['fraction'] is not None:
            value += '.' + fraction_words(match['fraction'])
        return (match['sign'] or '') + value
    return re.sub(pattern, replace, text)


def math_evidence(text):
    text = text.translate(TRADITIONAL)
    for before, after in [('一起', '共同'), ('一样', '相同'), ('一共', '总共'), ('一下', '短暂'), ('一直', '始终')]:
        text = text.replace(before, after)
    # Pairwise grouping means groups of two, not the two-digit integer 22.
    text = text.replace('两两', '每两')
    number = r'(?:[零〇一二两三四五六七八九十]+|\d+)'
    pattern = r'(?P<sign>[负正])?\s*(?P<whole>' + number + r')(?:(?:点|\.)(?P<fraction>[零〇一二两三四五六七八九\d]+))?'
    numbers = []
    for match in re.finditer(pattern, text):
        value = integer_words(match['whole'])
        if match['fraction'] is not None:
            value += '.' + fraction_words(match['fraction'])
        if match['sign'] == '负':
            value = '-' + value
        elif match['sign'] == '正':
            value = '+' + value
        numbers.append(value)
    patterns = {'negative': r'负', 'subtract': r'减(?:去)?', 'add': r'加(?:上)?',
                'left': r'左', 'right': r'右', 'odd': r'奇数', 'even': r'偶数',
                'celsius': r'摄氏度|℃', 'larger': r'更大', 'smaller': r'更小'}
    return {'numberSequence': numbers, 'termCounts': {name: len(re.findall(pattern, text)) for name, pattern in patterns.items()}}


def compare_content(expected, actual, segments):
    first, second = math_evidence(expected), math_evidence(actual)
    differences = {name: {'expected': count, 'asr': second['termCounts'][name]} for name, count in first['termCounts'].items() if count != second['termCounts'][name]}
    raw_similarity = SequenceMatcher(None, comparable(expected), comparable(actual)).ratio()
    similarity = SequenceMatcher(None, comparable(numeric_text(expected)), comparable(numeric_text(actual))).ratio()
    flags = []
    if not comparable(actual):
        flags.append('empty_asr')
    if first['numberSequence'] != second['numberSequence']:
        flags.append('number_or_sign_sequence_difference')
    if differences:
        flags.append('math_term_difference')
    if similarity < .65:
        flags.append('low_text_similarity')
    if any(segment.get('avg_logprob', 0) < -1 for segment in segments):
        flags.append('low_asr_confidence')
    phrases = [comparable(s['text']) for s in segments if len(comparable(s['text'])) >= 6]
    if len(phrases) != len(set(phrases)):
        flags.append('repeated_asr_segment')
    return {'reviewFlags': flags, 'expectedMathEvidence': first, 'asrMathEvidence': second,
            'mathTermDifferences': differences, 'textSimilarity': similarity,
            'rawNotationTextSimilarity': raw_similarity}


def validate_decoder_binding(row, corpus):
    if row['profile']['mode'] != 'batch-whole':
        return
    batch = row['profile'].get('batch', {})
    keys, members = batch.get('keys'), batch.get('members')
    calls = row.get('decoderCalls', [])
    if not isinstance(keys, list) or not isinstance(members, list) or len(keys) != len(set(keys)) or keys != [item.get('key') for item in members] or len(calls) != 1:
        raise ValueError('Incomplete batch-member/decoder binding: ' + row['key'])
    trace = calls[0]
    index = trace.get('sequenceIdx')
    if type(index) is not int or not 0 <= index < len(keys) or keys[index] != row['key']:
        raise ValueError('Returned sequence_idx does not match its actual batch member: ' + row['key'])
    if any(item['key'] not in corpus or item['spoken'] != corpus[item['key']]['spoken'] for item in members):
        raise ValueError('Batch mate spoken text differs from the frozen corpus: ' + row['key'])
    actual = trace.get('actualDecoderCalls', [])
    if len(actual) != 1 or actual[0].get('codecTokens') != row['tokens'] or not re.fullmatch('[a-f0-9]{64}', actual[0].get('inputCodesSha256', '')):
        raise ValueError('Missing or inconsistent actual decoder token evidence: ' + row['key'])
    waveform = row.get('floatWaveformSha256', '')
    if not re.fullmatch('[a-f0-9]{64}', waveform) or trace.get('floatWaveformSha256') != waveform:
        raise ValueError('Missing or inconsistent original waveform SHA binding: ' + row['key'])


def identity_registry(source):
    """Preserve actual tool versions when reviewed selections combine runs."""
    identities = {source['identityFingerprint']: source['identity']}
    for fingerprint, identity in source.get('sourceIdentities', {}).items():
        if fingerprint in identities and identities[fingerprint] != identity:
            raise ValueError('Conflicting generation identity.')
        identities[fingerprint] = identity
    for fingerprint, identity in identities.items():
        if g.digest(identity) != fingerprint:
            raise ValueError('Generation identity digest mismatch.')
        for field in ['model', 'engine', 'postprocess', 'singleApi']:
            if identity.get(field) != source['identity'].get(field):
                raise ValueError('Selection changes the frozen teacher voice engine: ' + field)
    return identities


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--progress', type=Path, required=True)
    parser.add_argument('--audio-dir', type=Path, required=True)
    parser.add_argument('--scratch', type=Path, required=True, help='Generation scratch containing original raw WAV files.')
    parser.add_argument('--report', type=Path, required=True)
    parser.add_argument('--asr', action='store_true')
    parser.add_argument('--model', type=Path, default=ROOT / '.local/tts-research/models/whisper-base')
    args = parser.parse_args()
    source_bytes = args.progress.read_bytes()
    source_sha = hashlib.sha256(source_bytes).hexdigest()
    source = json.loads(source_bytes)
    if source.get('kind') != 'numberforest-practice-narration' or not source.get('clips'):
        raise ValueError('Expected an explicit nonempty practice generation receipt.')
    identities = identity_registry(source)
    expected_rows = {row['key']: row for row in source['rows']}
    clips = source['clips']
    if not set(clips).issubset(expected_rows):
        raise ValueError('Progress contains unknown corpus keys.')
    for key, row in clips.items():
        if row['profile']['identityFingerprint'] not in identities or any(row[field] != expected_rows[key][field] for field in ['key', 'text', 'spoken', 'kind', 'chapters']):
            raise ValueError('Clip does not belong to the current explicit corpus: ' + key)
        if not generator.intact(row, row, args.audio_dir, args.scratch):
            raise ValueError('Clip/raw/profile/decoder provenance is not intact: ' + key)
        validate_decoder_binding(row, expected_rows)
    args.report.parent.mkdir(parents=True, exist_ok=True)
    snapshot = args.report.with_suffix('.source.json')
    g.atomic_write(snapshot, source_bytes.decode())
    old = json.loads(args.report.read_text()) if args.report.exists() else {}
    configuration = {'thresholdsDbfsRms': [-40, -35], 'frameMs': 10, 'minimumInternalPauseMs': 200}
    asr_config = None
    if args.asr:
        asr_config = {'engine': 'mlx-whisper', 'version': importlib.metadata.version('mlx-whisper'),
                      'weightsSha256': g.file_sha(args.model / 'weights.npz'), 'language': 'zh',
                      'temperature': 0, 'condition_on_previous_text': False, 'initial_prompt': None}
    config_sha = g.digest(asr_config) if asr_config else None
    cache = {(row['audioSha256'], row['spoken']): row for row in old.get('results', [])} if old.get('asrConfigSha256') == config_sha else {}
    report = {'schema': 1, 'scope': 'All clips present in the immutable recorded progress snapshot; pending corpus rows are listed separately.',
              'agentListeningPerformed': False, 'sourceProgressSha256': source_sha,
              'auditScriptSha256': g.file_sha(Path(__file__)),
              'sourceSnapshotFile': str(snapshot), 'sourceSnapshotSha256': g.file_sha(snapshot),
              'identityFingerprint': source['identityFingerprint'], 'corpusSha256': source['corpusSha256'],
              'sourceIdentityFingerprints': sorted(identities),
              'planCount': len(expected_rows), 'expectedClips': len(clips), 'pendingKeys': sorted(set(expected_rows) - set(clips)),
              'pacingConfig': configuration, 'asrConfig': asr_config, 'asrConfigSha256': config_sha,
              'notes': ['ASR is content screening, not listening, accent or naturalness verification.',
                        'Raw transcripts and sentence-level timestamps are retained; they do not prove exact word-boundary positions.',
                        'Math evidence flags include transcription/homophone errors and require review; they do not automatically trigger regeneration.',
                        'RMS low-energy intervals are not linguistic pauses, voicing duration or actual speaking rate.',
                        'Single-digit ASR is particularly uncertain; retain unresolved evidence rather than force a correct transcript.'],
              'results': []}
    import soundfile as sf
    whisper = None
    new_asr = reused_asr = 0
    started = time.monotonic()
    for index, (key, row) in enumerate(clips.items(), 1):
        path = args.audio_dir / row['filename']
        pcm = pacing.inspect_clip((key, row['filename'], row, 'practice-generation'), configuration, args.audio_dir)
        raw = args.scratch / 'raw' / Path(row['filename']).with_suffix('.wav')
        info = sf.info(raw)
        if info.frames != pcm['sampleCount'] or info.samplerate != pcm['sampleRate'] or info.frames / info.samplerate != row['audioSeconds']:
            raise ValueError('Raw/MP3/generation PCM lengths differ: ' + key)
        item = {'key': key, 'text': row['text'], 'spoken': row['spoken'], 'kind': row['kind'], 'chapters': row['chapters'],
                'filename': row['filename'], 'audioSha256': row['audioSha256'], 'rawSha256': row['rawSha256'],
                'profileFingerprint': row['profileFingerprint'], 'pcm': pcm, 'rawPcmSeconds': info.frames / info.samplerate}
        if args.asr:
            previous = cache.get((row['audioSha256'], row['spoken']))
            if previous and 'asr' in previous:
                asr = previous['asr']; reused_asr += 1
                item['asrReuse'] = {'audioSha256': row['audioSha256'], 'expectedSpoken': row['spoken'], 'asrConfigSha256': config_sha}
            else:
                if whisper is None:
                    os.environ['HF_HUB_OFFLINE'] = '1'; os.environ['TRANSFORMERS_OFFLINE'] = '1'
                    os.environ.setdefault('HF_HOME', str(ROOT / '.local/tts-research/hf-cache'))
                    os.environ.setdefault('XDG_CACHE_HOME', str(ROOT / '.local/tts-research/cache'))
                    import mlx_whisper
                    whisper = mlx_whisper
                then = time.monotonic()
                response = whisper.transcribe(str(path), path_or_hf_repo=str(args.model), language='zh',
                    temperature=0, condition_on_previous_text=False, verbose=None)
                asr = {'transcript': response['text'], 'seconds': time.monotonic() - then,
                       'segments': [{field: segment[field] for field in ['start', 'end', 'text', 'avg_logprob', 'no_speech_prob', 'compression_ratio']} for segment in response['segments']]}
                new_asr += 1
            item['asr'] = asr
            item.update(compare_content(row['spoken'], asr['transcript'], asr['segments']))
        report['results'].append(item)
        report['summary'] = {'completed': len(report['results']), 'newAsr': new_asr, 'reusedAsr': reused_asr,
                             'flagged': sum(bool(result.get('reviewFlags')) for result in report['results']),
                             'elapsedSeconds': time.monotonic() - started}
        pacing.atomic_json(args.report, report)
        if index % 25 == 0 or index == len(clips):
            print(json.dumps(report['summary']), flush=True)
    report['snapshotUnchanged'] = g.file_sha(snapshot) == source_sha
    report['sourceWasMutatedAfterSnapshot'] = g.file_sha(args.progress) != source_sha
    report['fullPlannedCoverage'] = not report['pendingKeys'] and len(report['results']) == len(expected_rows)
    pacing.atomic_json(args.report, report)
    print(json.dumps({'finished': True, 'fullPlannedCoverage': report['fullPlannedCoverage'], **report['summary']}), flush=True)


if __name__ == '__main__':
    main()
