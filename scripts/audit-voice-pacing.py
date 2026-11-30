#!/usr/bin/env python3
"""Measure every active voice clip, including verified repair/pacing overlays.

Requires Python 3.10+, NumPy, ffmpeg and ffprobe; no speech model is loaded.
Outputs signal measurements and SHA-bound coverage, never an auditory pass.
"""
import argparse
import concurrent.futures
import hashlib
import json
import re
import subprocess
import time
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def canonical_digest(value):
    return digest(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode())


def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(path.suffix + '.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    temp.replace(path)


def read_manifest(path):
    source = path.read_bytes()
    match = re.fullmatch(rb'\s*(?:/\*[\s\S]*?\*/\s*)?window\.NumberForestVoiceClips\s*=\s*({[\s\S]*})\s*;?\s*', source)
    if not match:
        raise ValueError('Unexpected manifest format; do not evaluate arbitrary JavaScript')
    def pairs(items):
        value = {}
        for key, item in items:
            if key in value:
                raise ValueError('Duplicate manifest key: ' + key)
            value[key] = item
        return value
    return source, json.loads(match[1], object_pairs_hook=pairs)


def clip_path(directory, filename):
    if not isinstance(filename, str) or Path(filename).name != filename or not filename.endswith('.mp3'):
        raise ValueError('Expected an MP3 basename in receipt')
    path = directory / filename
    if not path.resolve().is_relative_to(directory.resolve()):
        raise ValueError('Audio resolves outside voice directory')
    return path


def manifest_filename(url):
    if not isinstance(url, str) or not url or any(c in url for c in ('?', '#', ':', '\\')):
        raise ValueError('Expected a relative audio URL in manifest')
    path = PurePosixPath(url)
    if path.is_absolute() or '..' in path.parts:
        raise ValueError('Manifest URL is not a safe relative path')
    return path.name


def verify_snapshot(voice_dir, source_manifest=None):
    """Verify current mapping and provenance without importing NumPy or models."""
    voice_dir = Path(voice_dir).resolve()
    manifest_path = voice_dir / 'manifest.js'
    manifest_bytes, manifest = read_manifest(manifest_path)
    source_bytes = {'manifest.js': manifest_bytes}
    generation_bytes = (voice_dir / 'generation.json').read_bytes()
    source_bytes['generation.json'] = generation_bytes
    generation = json.loads(generation_bytes)
    active = dict(generation['clips'])
    origins = {key: 'generation' for key in active}
    repairs = None
    repair_path = voice_dir / 'repairs.json'
    if repair_path.exists():
        repair_bytes = repair_path.read_bytes()
        source_bytes['repairs.json'] = repair_bytes
        repairs = json.loads(repair_bytes)
        if repairs.get('baseGenerationSha256') != digest(generation_bytes) or repairs.get('baseProfileFingerprint') != generation['profileFingerprint']:
            raise ValueError('Repair parent generation SHA/profile mismatch')
        patch_map = repairs['repairs']
        if not set(patch_map).issubset(active):
            raise ValueError('Repair introduces unknown key')
        for key, row in patch_map.items():
            old = active[key]
            if row.get('originalFilename') != old['filename'] or row.get('originalAudioSha256') != old['audioSha256']:
                raise ValueError('Repair original bulk SHA mismatch: ' + key)
        active.update(patch_map)
        origins.update({key: 'repairs' for key in patch_map})
    pacing_path = voice_dir / 'pacing-repairs.json'
    pacing = None
    source_manifest_verification = None
    if pacing_path.exists():
        pacing_bytes = pacing_path.read_bytes()
        source_bytes['pacing-repairs.json'] = pacing_bytes
        pacing = json.loads(pacing_bytes)
        source = pacing.get('source', {})
        if pacing.get('schema') != 1 or pacing.get('kind') != 'numberforest-pacing-overlay':
            raise ValueError('Unknown pacing receipt schema')
        if source.get('generationSha256') != digest(generation_bytes) or source.get('repairsSha256') != (digest(source_bytes['repairs.json']) if repairs else None):
            raise ValueError('Pacing parent generation/repairs SHA mismatch')
        if source.get('baseProfileFingerprint') != generation['profileFingerprint']:
            raise ValueError('Pacing parent profile mismatch')
        active_identity = {key: {'filename': row['filename'], 'audioSha256': row['audioSha256']} for key, row in active.items()}
        if source.get('activeFingerprint') != canonical_digest(active_identity):
            raise ValueError('Pacing source active fingerprint mismatch')
        if repairs:
            if source.get('manifestSha256') != repairs.get('manifestSha256'):
                raise ValueError('Pacing source manifest SHA differs from verified parent repair receipt')
            source_manifest_verification = 'Source manifest SHA anchored to parent repairs.json; parent receipt bytes SHA independently verified.'
        elif source_manifest is None:
            raise ValueError('Pacing without a parent repair receipt requires --source-manifest to verify the previous manifest SHA')
        if source_manifest is not None:
            historical_bytes, historical = read_manifest(Path(source_manifest))
            if digest(historical_bytes) != source.get('manifestSha256') or set(historical) != set(active) or any(manifest_filename(url) != active[key]['filename'] for key, url in historical.items()):
                raise ValueError('Historical source manifest bytes or mapping mismatch')
            source_manifest_verification = 'Historical source manifest bytes and mapping verified, plus parent receipt SHA chain when present.'
        plan = pacing.get('plan')
        patches = pacing.get('patches')
        if not isinstance(plan, list) or not isinstance(patches, dict) or canonical_digest(plan) != pacing.get('planFingerprint'):
            raise ValueError('Invalid pacing plan fingerprint')
        plan_keys = [item.get('key') for item in plan]
        if len(set(plan_keys)) != len(plan_keys) or set(plan_keys) != set(patches) or not set(patches).issubset(active):
            raise ValueError('Incomplete or unknown pacing patch keys')
        for key, patch in patches.items():
            old = active[key]
            if patch.get('replacedFilename') != old['filename'] or patch.get('replacedAudioSha256') != old['audioSha256']:
                raise ValueError('Pacing replaced active SHA mismatch: ' + key)
            if digest(clip_path(voice_dir, old['filename']).read_bytes()) != old['audioSha256']:
                raise ValueError('Pacing previous active audio was modified: ' + key)
            if patch.get('spoken') != old['spoken'] or patch.get('text') != old['text']:
                raise ValueError('Pacing patch changes source text: ' + key)
        active.update(patches)
        origins.update({key: 'pacing' for key in patches})
        if pacing.get('manifestSha256') != digest(manifest_bytes):
            raise ValueError('Current manifest SHA differs from pacing receipt')
    elif repairs and repairs.get('manifestSha256') != digest(manifest_bytes):
        raise ValueError('Current manifest SHA differs from repair receipt')
    if set(manifest) != set(active):
        raise ValueError('Manifest keys do not match verified active receipts')
    if len(set(manifest.values())) != len(manifest):
        raise ValueError('Multiple manifest keys reference one file')
    for key, url in manifest.items():
        row = active[key]
        # URLs remain site-root relative even when --voice-dir is a candidate.
        if manifest_filename(url) != row['filename']:
            raise ValueError('Manifest does not select verified recording: ' + key)
        clip_path(voice_dir, row['filename'])
    return {'manifest': manifest, 'records': active, 'origins': origins,
            'sourceBytes': source_bytes, 'sourceManifestVerification': source_manifest_verification}


def measure_threshold(pcm, sample_rate, threshold_db, frame_ms, minimum_pause_ms):
    import numpy as np
    frame_samples = max(1, round(sample_rate * frame_ms / 1000))
    whole = pcm.size // frame_samples
    rms = np.sqrt(np.mean(pcm[:whole * frame_samples].reshape(whole, frame_samples).astype(np.float64) ** 2, axis=1)) if whole else np.array([], dtype=np.float64)
    if pcm.size % frame_samples:
        rms = np.append(rms, np.sqrt(np.mean(pcm[whole * frame_samples:].astype(np.float64) ** 2)))
    low = rms < 10 ** (threshold_db / 20)
    edges = np.diff(np.r_[False, low, False].astype(np.int8))
    starts, ends = np.flatnonzero(edges == 1), np.flatnonzero(edges == -1)
    duration = pcm.size / sample_rate
    runs = []
    for start, end in zip(starts, ends):
        start_seconds = start * frame_samples / sample_rate
        end_seconds = min(end * frame_samples, pcm.size) / sample_rate
        runs.append({'startSeconds': start_seconds, 'endSeconds': end_seconds,
                     'durationSeconds': end_seconds - start_seconds,
                     'atStart': bool(start == 0), 'atEnd': bool(end == low.size)})
    internal = [r for r in runs if not r['atStart'] and not r['atEnd'] and r['durationSeconds'] + 1e-9 >= minimum_pause_ms / 1000]
    qualified = [r for r in runs if r['durationSeconds'] + 1e-9 >= minimum_pause_ms / 1000]
    low_seconds = sum(r['durationSeconds'] for r in runs)
    leading = next((r['durationSeconds'] for r in runs if r['atStart']), 0)
    trailing = next((r['durationSeconds'] for r in runs if r['atEnd']), 0)
    return {
        'thresholdDbfsRms': threshold_db,
        'frameSamples': frame_samples,
        'minimumInternalPauseSeconds': minimum_pause_ms / 1000,
        'leadingLowEnergySeconds': leading,
        'trailingLowEnergySeconds': trailing,
        'lowEnergySecondsAllRuns': low_seconds,
        'aboveThresholdSeconds': max(0, duration - low_seconds),
        'lowEnergyFraction': low_seconds / duration if duration else None,
        'internalPauseCount': len(internal),
        'internalPauseSeconds': sum(r['durationSeconds'] for r in internal),
        'longestInternalPauseSeconds': max((r['durationSeconds'] for r in internal), default=0),
        'internalPausesPerTenSeconds': len(internal) * 10 / duration if duration else None,
        'internalPauses': internal,
        'qualifiedLowEnergyRuns': qualified,
        'allLowEnergyRuns': runs,
    }


def inspect_clip(item, config, voice_dir):
    import numpy as np
    key, relative_path, receipt, origin = item
    path = clip_path(voice_dir, receipt['filename'])
    before = path.read_bytes()
    audio_sha = digest(before)
    if receipt.get('filename') != path.name or receipt.get('audioSha256') != audio_sha:
        raise ValueError('Active manifest/audio/receipt mismatch: ' + key)
    probe = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
        'stream=sample_rate,channels,codec_name:format=duration', '-of', 'json', str(path)
    ], text=True))
    if len(probe.get('streams', [])) != 1 or probe['streams'][0]['channels'] != 1:
        raise ValueError('Expected single mono audio stream: ' + relative_path)
    sample_rate = int(probe['streams'][0]['sample_rate'])
    decoded = subprocess.run([
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-threads', '1', '-i', str(path),
        '-map', '0:a:0', '-vn', '-c:a', 'pcm_f32le', '-f', 'f32le', 'pipe:1'
    ], check=True, capture_output=True)
    pcm = np.frombuffer(decoded.stdout, dtype='<f4')
    if not pcm.size or not np.isfinite(pcm).all():
        raise ValueError('Empty/nonfinite decoded PCM: ' + relative_path)
    if digest(path.read_bytes()) != audio_sha:
        raise ValueError('Audio mutated during measurement: ' + relative_path)
    result = {
        'key': key, 'file': relative_path, 'audioSha256': audio_sha,
        'receiptOrigin': origin, 'receiptAudioSha256': receipt['audioSha256'],
        'text': receipt['text'], 'spoken': receipt['spoken'], 'kind': receipt['kind'],
        'decodedPcmSha256': digest(decoded.stdout), 'decodedPcmEncoding': 'f32le mono native sample rate',
        'sampleRate': sample_rate, 'sampleCount': int(pcm.size),
        'pcmDurationSeconds': pcm.size / sample_rate,
        'containerDurationSeconds': float(probe['format']['duration']),
        'generationRawDurationSeconds': receipt.get('audioSeconds'),
        'codec': probe['streams'][0]['codec_name'],
        'decodeSucceeded': True,
        'peakAmplitude': float(np.max(np.abs(pcm))),
        'thresholds': {},
    }
    for db in config['thresholdsDbfsRms']:
        result['thresholds']['dB' + str(db)] = measure_threshold(pcm, sample_rate, db, config['frameMs'], config['minimumInternalPauseMs'])
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--voice-dir', type=Path, default=ROOT / 'assets/voice', help='Current or candidate directory containing manifest/receipts/MP3s')
    parser.add_argument('--source-manifest', type=Path, help='Optional pre-pacing manifest to verify historical bytes as well as the parent SHA chain')
    parser.add_argument('--report', type=Path, default=ROOT / '.local/tts-pacing/pacing-metrics.json')
    parser.add_argument('--workers', type=int, default=4)
    args = parser.parse_args()
    import numpy as np
    voice_dir = args.voice_dir.resolve()
    snapshot = verify_snapshot(voice_dir, args.source_manifest)
    manifest, records = snapshot['manifest'], snapshot['records']
    source_bytes = snapshot['sourceBytes']
    historical_manifest_bytes = args.source_manifest.read_bytes() if args.source_manifest else None
    config = {
        'thresholdsDbfsRms': [-40, -35], 'frameMs': 10, 'minimumInternalPauseMs': 200,
        'frameMode': 'Nonoverlapping RMS frames, native sample rate; final partial frame uses only its actual samples.',
        'edgeMode': 'Leading/trailing contiguous low-energy runs measured even when shorter than 200 ms.',
        'lowEnergyRule': 'frame RMS strictly less than 10**(dBFS/20); no smoothing, resampling, normalization, or gap merging.',
    }
    report = {
        'scope': 'Every reference in the selected manifest, including verified repair and pacing overlays; excludes unused historical files from PCM measurement.',
        'notListening': True,
        'limitations': [
            'No user-approved same-purpose reference recording is available for this audit; old recordings are not acceptance baselines.',
            'Low-energy runs are threshold-dependent signal observations, not verified linguistic pauses or speech activity.',
            'Above-threshold duration is not true voicing duration or speaking rate; unvoiced sounds may be below threshold and noise/breaths may be above it.',
            '10 ms frames quantize boundaries; timestamps are audio positions only, not word-aligned; no claim of pauses inside words.',
            'Two thresholds show sensitivity, not two independent naturalness judgments. Outlier flags require listening/contextual review.',
            'PCM duration is measured after complete MP3 decode, separate from container duration and generation raw duration.',
        ],
        'config': config,
        'scriptSha256': digest(Path(__file__).read_bytes()),
        'voiceDirectory': str(voice_dir), 'manifestSha256': digest(source_bytes['manifest.js']),
        'sourceReceiptsSha256': {name: digest(body) for name, body in source_bytes.items()},
        'sourceManifestVerification': snapshot['sourceManifestVerification'],
        'historicalManifestSha256': digest(historical_manifest_bytes) if historical_manifest_bytes is not None else None,
        'ffmpegVersion': subprocess.check_output(['ffmpeg', '-version'], text=True).splitlines()[0],
        'numpyVersion': np.__version__, 'expectedClips': len(manifest), 'results': [],
    }
    started = time.monotonic()
    items = [(key, path, records[key], snapshot['origins'][key]) for key, path in manifest.items()]
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        for index, result in enumerate(pool.map(lambda item: inspect_clip(item, config, voice_dir), items), 1):
            report['results'].append(result)
            if index % 50 == 0 or index == len(items):
                report['summary'] = {'completed': index, 'elapsedSeconds': time.monotonic() - started,
                                     'repairLayersChecked': {name: sum(r['receiptOrigin'] == name for r in report['results']) for name in ('generation', 'repairs', 'pacing')}}
                atomic_json(args.report, report)
                print(json.dumps(report['summary']), flush=True)
    report['inputsUnchanged'] = {name: (voice_dir / name).read_bytes() == body for name, body in source_bytes.items()}
    if historical_manifest_bytes is not None:
        report['inputsUnchanged']['historicalSourceManifest'] = args.source_manifest.read_bytes() == historical_manifest_bytes
    if not all(report['inputsUnchanged'].values()):
        atomic_json(args.report, report)
        raise ValueError('Input sources changed during audit')
    report['summary'].update({'uniqueAudioSha256': len({r['audioSha256'] for r in report['results']}),
                              'totalPcmSeconds': sum(r['pcmDurationSeconds'] for r in report['results'])})
    atomic_json(args.report, report)
    print(json.dumps({'finished': True, **report['summary']}), flush=True)


if __name__ == '__main__':
    main()
