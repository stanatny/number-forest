'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const preamble = String.raw`
import contextlib, importlib.util, io, json, sys, tempfile
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
spec = importlib.util.spec_from_file_location('voice_generator', 'scripts/generate-voice.py')
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)
base = Path('.local'); base.mkdir(exist_ok=True)
def rows(count=3):
    return [{'key': 'key'+str(i), 'text': '题'+str(i), 'spoken': '语句'+str(i), 'kind': 'prompt'} for i in range(count)]
def clip(row, output, body=b'candidate audio'):
    (output / row['filename']).write_bytes(body)
    return {**row, 'audioSeconds': 1.0, 'tokens': 20, 'audioSha256': g.file_sha(output / row['filename'])}
`;
function run(body) {
  const result = spawnSync('python3', ['-B', '-c', preamble + body], {
    cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    maxBuffer: 2 * 1024 * 1024
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('whole-utterance adapter preserves exact codes and invokes the original decoder once', () => run(String.raw`
class Model:
    def _decode_generated_codes(self, generated_codes, *, decode_chunk=15, decode_ctx=5):
        self.call = (generated_codes, decode_chunk, decode_ctx)
        return 'same codec, whole utterance'
model = Model()
original = g.install_whole_utterance_decoder(model)
codes = [object() for _ in range(269)]
assert model._decode_generated_codes(codes) == 'same codec, whole utterance'
assert model.call[0] is codes and model.call[1:] == (269, 0)
model._decode_generated_codes([])
assert model.call[1:] == (1, 0)
assert original.__self__ is model
class Unsupported:
    def _decode_generated_codes(self, codes): pass
try: g.install_whole_utterance_decoder(Unsupported())
except RuntimeError: pass
else: raise AssertionError('changed decoder signature accepted')
`));

test('voice profile changes for actual weights, implementation, settings, speech and batch plans', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=base) as tmp:
    model = Path(tmp)
    (model / 'weights.safetensors').write_bytes(b'weights-v1')
    (model / 'generation_config.json').write_text('python library defaults')
    args = SimpleNamespace(batch_size=2, seed=42, temperature=.7, max_tokens=384)
    engine = {'versions': {'mlx-audio': 'test'}, 'sources': {'qwen3_tts.py': 'source-v1'}}
    with patch.object(g, 'engine_identity', return_value=engine), patch.object(g.subprocess, 'check_output', return_value='ffmpeg test\nbuild test\n'):
        original = g.build_profile(rows(), model, args)
        identity = g.digest(original)
        assert g.digest(g.build_profile(rows(), model, args)) == identity
        for setting, changed in [('batch_size', 3), ('seed', 43), ('temperature', .5), ('max_tokens', 512)]:
            value = getattr(args, setting); setattr(args, setting, changed)
            assert g.digest(g.build_profile(rows(), model, args)) != identity
            setattr(args, setting, value)
        spoken = rows(); spoken[0]['spoken'] += '换个读法'
        assert g.digest(g.build_profile(spoken, model, args)) != identity
        assert g.digest(g.build_profile(list(reversed(rows())), model, args)) != identity
        engine['sources']['qwen3_tts.py'] = 'source-v2'
        assert g.digest(g.build_profile(rows(), model, args)) != identity
        engine['sources']['qwen3_tts.py'] = 'source-v1'
        (model / 'weights.safetensors').write_bytes(b'weights-v2')
        assert g.digest(g.build_profile(rows(), model, args)) != identity
        assert 'whole-utterance' in original['decoder']['strategy']
        assert original['postprocess']['ffmpegArguments'] == g.POSTPROCESS
        assert original['batches'][1]['seed'] == 44
        assert original['model']['files'][1]['sha256']
`));

test('new filenames isolate generation profiles while retaining the existing manifest format', () => run(String.raw`
import re
a = g.name_rows(rows(), 'profile-a'); b = g.name_rows(rows(), 'profile-b')
assert all(re.fullmatch(r'serena-[a-f0-9]{20}\.mp3', row['filename']) for row in a)
assert all(x['filename'] != y['filename'] for x, y in zip(a, b))
assert [x['key'] for x in a] == [x['key'] for x in rows()]
assert a == g.name_rows(rows(), 'profile-a')
`));

test('resume requires matching provenance and the SHA of the actual MP3, never a legacy filename alone', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=base) as tmp:
    scratch = Path(tmp) / 'run'; output = Path(tmp) / 'audio'; scratch.mkdir(); output.mkdir()
    profile = {'test': 'identity'}; fingerprint = g.digest(profile)
    named = g.name_rows(rows(), fingerprint)
    progress = {named[0]['key']: clip(named[0], output)}
    # Existing audio and an old row mapping do not establish the new decoder identity.
    assert g.load_progress(named, scratch, output, fingerprint) == {}
    (scratch / 'voice-progress.json').write_text(json.dumps(progress))
    assert g.load_progress(named, scratch, output, fingerprint) == {}
    g.save(progress, named, scratch, output, 'assets/voice', profile)
    assert len(g.load_progress(named, scratch, output, fingerprint)) == 1
    assert g.load_progress(named, scratch, output, 'other-profile') == {}
    assert g.load_progress(named, scratch, output, fingerprint, regenerate=True) == {}
    (output / named[0]['filename']).write_bytes(b'damaged or different recording')
    assert g.load_progress(named, scratch, output, fingerprint) == {}
    receipt = json.loads((scratch / 'voice-progress.json').read_text())
    receipt['profile']['test'] = 'different identity'
    (scratch / 'voice-progress.json').write_text(json.dumps(receipt))
    assert g.load_progress(named, scratch, output, fingerprint) == {}
    (scratch / 'voice-progress.json').write_text('[]')
    assert g.load_progress(named, scratch, output, fingerprint) == {}
`));

test('partial and empty regeneration preserve the active index; only complete coverage publishes', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=base) as tmp:
    scratch = Path(tmp) / 'run'; output = Path(tmp) / 'audio'; scratch.mkdir(); output.mkdir()
    profile = {'test': 'identity'}; named = g.name_rows(rows(), g.digest(profile))
    manifest = output / 'manifest.js'; manifest.write_text('existing complete index')
    g.save({}, named, scratch, output, 'assets/voice', profile)
    assert manifest.read_text() == 'existing complete index'
    assert not (output / 'generation.json').exists()
    progress = {named[0]['key']: clip(named[0], output)}
    report = g.save(progress, named, scratch, output, 'assets/voice', profile)
    assert report['complete']['prompt'] == 1 and len(report['missing']) == 2
    assert manifest.read_text() == 'existing complete index'
    for row in named[1:]: progress[row['key']] = clip(row, output)
    report = g.save(progress, named, scratch, output, 'assets/voice', profile)
    assert not report['missing']
    assert 'window.NumberForestVoiceClips' in manifest.read_text()
    assert all(row['filename'] in manifest.read_text() for row in named)
    receipt = json.loads((output / 'generation.json').read_text())
    assert receipt['schema'] == 2 and receipt['profileFingerprint'] == g.digest(profile)
    assert all(row['audioSha256'] for row in receipt['clips'].values())
`));

test('a fresh checkout reuses only complete matching receipts with intact audio hashes', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=base) as tmp:
    scratch = Path(tmp) / 'run'; output = Path(tmp) / 'audio'; scratch.mkdir(); output.mkdir()
    profile = {'test': 'identity'}; fingerprint = g.digest(profile); named = g.name_rows(rows(), fingerprint)
    progress = {row['key']: clip(row, output) for row in named}
    g.save(progress, named, scratch, output, 'assets/voice', profile)
    fresh_scratch = Path(tmp) / 'fresh-checkout-no-state'
    assert len(g.load_progress(named, fresh_scratch, output, fingerprint)) == len(named)
    assert not fresh_scratch.exists()
    (output / named[1]['filename']).write_bytes(b'changed MP3')
    recovered = g.load_progress(named, fresh_scratch, output, fingerprint)
    assert set(recovered) == {named[0]['key'], named[2]['key']}
    assert g.load_progress(named, fresh_scratch, output, 'different-profile') == {}
    receipt = json.loads((output / 'generation.json').read_text())
    receipt['profile']['test'] = 'unrelated recipe'
    (output / 'generation.json').write_text(json.dumps(receipt))
    assert g.load_progress(named, fresh_scratch, output, fingerprint) == {}
`));

test('explicit regeneration refuses active output before touching recordings or loading dependencies', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=base) as tmp:
    output = Path(tmp) / 'audio'; output.mkdir()
    manifest = output / 'manifest.js'; manifest.write_text('active complete manifest')
    audio = output / 'serena-active.mp3'; audio.write_bytes(b'active audio')
    args = ['generate-voice.py', '--regenerate', '--output', str(output), '--scratch', str(Path(tmp) / 'run')]
    with patch.object(sys, 'argv', args), patch.object(g, 'read_corpus', side_effect=AssertionError('should refuse before work')):
        with contextlib.redirect_stderr(io.StringIO()):
            try: g.main()
            except SystemExit as error: assert error.code == 2
            else: raise AssertionError('active output accepted')
    assert manifest.read_text() == 'active complete manifest'
    assert audio.read_bytes() == b'active audio'
    assert not (Path(tmp) / 'run').exists()
`));

test('partial batch resume and limits retain original batch mates and seeds', () => run(String.raw`
all_rows = rows(19); plan = g.make_plan(all_rows, 8, 42)
progress = {row['key']: {} for row in all_rows[:3]}
jobs = list(g.pending_batches(all_rows, progress, plan, limit=6))
assert len(jobs) == 2
assert jobs[0][0]['seed'] == 42 and jobs[1][0]['seed'] == 50
assert [row['key'] for row in jobs[0][1]] == [row['key'] for row in all_rows[:8]]
assert len(jobs[0][2]) == 5 and jobs[1][2] == {'key8'}
assert sum(len(job[2]) for job in jobs) == 6
complete = {row['key']: {} for row in all_rows[:8]}
later = list(g.pending_batches(all_rows, complete, plan))
assert [job[0]['offset'] for job in later] == [8, 16]
assert later[0][0]['seed'] == 50
`));

test('out-of-order batch completions map by sequence_idx and malformed or capped batches fail', () => run(String.raw`
def result(index, tokens=60, **kwargs): return SimpleNamespace(sequence_idx=index, token_count=tokens, **kwargs)
a, b, c = result(0), result(1), result(2)
assert g.ordered_results([c, a, b], 3, 384) == [a, b, c]
bad_batches = [[a, b], [a, a, c], [a, b, result(3)], [a, b, result(-1)],
               [a, b, result(True)], [a, b, result(2, 383)], [a, b, result(2, 0)],
               [a, b, result(2, is_streaming_chunk=True)]]
for batch in bad_batches:
    try: g.ordered_results(batch, 3, 384)
    except RuntimeError: pass
    else: raise AssertionError('invalid batch accepted')
`));

test('dry-run remains read-only and does not import the model runtime', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=base) as tmp:
    directory = Path(tmp)
    args = ['generate-voice.py', '--dry-run', '--scratch', str(directory / 'run'), '--output', str(directory / 'audio'), '--model', str(directory / 'model')]
    profile = {'test': 'identity'}
    with patch.object(sys, 'argv', args), patch.object(g, 'read_corpus', return_value=rows()), patch.object(g, 'build_profile', return_value=profile), patch.object(g, 'atomic_write', side_effect=AssertionError('dry run attempted write')):
        captured = io.StringIO()
        with contextlib.redirect_stdout(captured): g.main()
    report = json.loads(captured.getvalue())
    assert report['clips'] == 0 and len(report['missing']) == 3
    assert not (directory / 'run').exists() and not (directory / 'audio').exists()
    assert 'mlx.core' not in sys.modules and 'mlx_audio.tts.utils' not in sys.modules
`));

test('original pronunciation and 790-row scope remain unchanged', () => run(String.raw`
corpus = g.read_corpus()
assert len(corpus) == 790
assert {kind: sum(row['kind'] == kind for row in corpus) for kind in ['common', 'hint', 'prompt']} == {'common': 9, 'hint': 14, 'prompt': 767}
assert g.spoken_text('现在是 12:30，再过半小时是几点？') == '现在是十二点半，再过半小时是几点？'
assert g.spoken_text('有 2 颗松果，第 2 个篮子。') == '有两颗松果，第二个篮子。'
assert g.INSTRUCT == '用温暖、自然的普通话，像亲切的幼儿老师一样说话。语速稍慢，停顿清楚，语气有好奇心，不要夸张地拖长音。'
`));
