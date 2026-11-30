'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const preamble = String.raw`
import contextlib, copy, importlib.util, io, json, sys, tempfile
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
spec = importlib.util.spec_from_file_location('voice_repair', 'scripts/repair-voice.py')
r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
g = r.g
local = Path('.local'); local.mkdir(exist_ok=True)
def fixture(directory, count=790):
    audio = directory / 'audio'; scratch = directory / 'base-run'; audio.mkdir(); scratch.mkdir()
    plain = [{'key': '题'+str(i)+'。', 'text': '题'+str(i)+'？', 'spoken': '读法'+str(i), 'kind': 'prompt'} for i in range(count)]
    profile = {'model': {'weights': 'original'}, 'engine': {'versions': {'mlx-audio': 'fixture'}},
               'sampling': {'seed': 43, 'temperature': .7, 'maxTokens': 384, 'seedStrategy': 'batch'},
               'postprocess': {'ffmpegArguments': g.POSTPROCESS}, 'batchSize': 8}
    fingerprint = g.digest(profile); rows = g.name_rows(plain, fingerprint); clips = {}
    for row in rows:
        file = audio / row['filename']; file.write_bytes(('original '+row['key']).encode())
        clips[row['key']] = {**row, 'audioSeconds': 2.0, 'tokens': 25, 'audioSha256': g.file_sha(file)}
    g.save(clips, rows, scratch, audio, 'assets/voice', profile)
    return audio, plain, rows, r.read_json(audio / 'generation.json')
def repaired(entry, audio):
    file = audio / entry['filename']; file.write_bytes(('repaired '+entry['key']).encode())
    return {**entry, 'audioSeconds': 1.0, 'tokens': 40, 'audioSha256': g.file_sha(file),
            'decoderCalls': [{'codecTokens': 40, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]}
`;
function run(body) {
  const result = spawnSync('python3', ['-B', '-c', preamble + body], {
    cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    maxBuffer: 2 * 1024 * 1024
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('repairs require a complete unchanged 790-clip base with actual model and audio hashes', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); audio, plain, rows, base = fixture(directory)
    with patch.object(g, 'read_corpus', return_value=plain), patch.object(g, 'build_profile', return_value=base['profile']):
        checked, recreated, sha = r.verify_base(audio, directory / 'model')
        assert checked == base and recreated == rows and sha == g.file_sha(audio / 'generation.json')
        original = (audio / rows[0]['filename']).read_bytes()
        (audio / rows[0]['filename']).write_bytes(b'corrupt')
        try: r.verify_base(audio, directory / 'model')
        except RuntimeError as error: assert 'MP3' in str(error)
        else: raise AssertionError('damaged base accepted')
        (audio / rows[0]['filename']).write_bytes(original)
        incomplete = copy.deepcopy(base); incomplete['clips'].pop(rows[0]['key'])
        (audio / 'generation.json').write_text(json.dumps(incomplete))
        try: r.verify_base(audio, directory / 'model')
        except RuntimeError as error: assert '790' in str(error)
        else: raise AssertionError('partial bulk accepted')
        (audio / 'generation.json').write_text(json.dumps(base))
    changed = copy.deepcopy(base['profile']); changed['model']['weights'] = 'different'
    with patch.object(g, 'read_corpus', return_value=plain), patch.object(g, 'build_profile', return_value=changed):
        try: r.verify_base(audio, directory / 'model')
        except RuntimeError as error: assert 'differs' in str(error)
        else: raise AssertionError('changed model accepted')
`));

test('repair plans normalize lookup keys, preserve spoken text, and reject duplicate or invalid targets', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    plan_file = Path(tmp) / 'plan.json'
    rows = [{'key': '从6出发，会到几。', 'spoken': '由原语料决定'}]
    plan_file.write_text(json.dumps([{'text': '从 6 出发，会到几？', 'seed': 43}]))
    assert r.read_plan(plan_file, rows) == [{'key': rows[0]['key'], 'seed': 43}]
    bad = [[], [{'key': '缺失', 'seed': 43}], [{'key': rows[0]['key'], 'seed': True}],
           [{'key': rows[0]['key'], 'seed': -1}], [{'key': rows[0]['key'], 'seed': 2**32}],
           [{'key': rows[0]['key'], 'seed': 43}, {'text': '从 6 出发，会到几？', 'seed': 44}]]
    for candidate in bad:
        plan_file.write_text(json.dumps(candidate))
        try: r.read_plan(plan_file, rows)
        except ValueError: pass
        else: raise AssertionError('invalid plan accepted')
`));

test('single-utterance repair identity binds seed, original artifact, spoken text, and implementation', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    audio, plain, rows, base = fixture(Path(tmp), 2)
    plan = [{'key': rows[0]['key'], 'seed': 43}]; api = {'functions': {'generate': 'source-A'}}
    first = r.prepare_entries(base, rows, plan, api)[rows[0]['key']]
    assert first['filename'] != rows[0]['filename']
    assert first['originalFilename'] == rows[0]['filename']
    assert first['spoken'] == rows[0]['spoken']
    assert first['profile']['sampling']['seed'] == 43
    assert r.prepare_entries(base, rows, plan, api)[rows[0]['key']] == first
    for seed, implementation in [(44, api), (43, {'functions': {'generate': 'source-B'}})]:
        other = r.prepare_entries(base, rows, [{'key': rows[0]['key'], 'seed': seed}], implementation)[rows[0]['key']]
        assert other['filename'] != first['filename']
    modified = copy.deepcopy(rows); modified[0]['spoken'] += '改变'
    assert r.prepare_entries(base, modified, plan, api)[rows[0]['key']]['filename'] != first['filename']
`));

test('decoder observer supports compiled proxies and restores the original module method on failure', () => run(String.raw`
class Decoder:
    def chunked_decode(self, codes, chunk_size=300, left_context_size=25):
        return (codes, chunk_size, left_context_size)
class Tokenizer:
    decoder = Decoder()
    def decode(self, codes): return self.decoder.chunked_decode(codes)
class CompiledProxy:
    def __init__(self, original): self.original = original
    def __getattr__(self, key): return getattr(self.original, key)
class Model:
    config = SimpleNamespace(tts_model_type='custom_voice')
    speech_tokenizer = Tokenizer()
    def generate(self): pass
    def generate_custom_voice(self): pass
    def _generate_with_instruct(self): pass
model = Model(); original = Decoder.chunked_decode
api = {'sources': {'tts/models/qwen3_tts/qwen3_tts.py': 'sha', 'tts/models/qwen3_tts/speech_tokenizer.py': 'sha'}}
with patch.object(r.inspect, 'getsourcefile', return_value='fixture.py'), patch.object(g, 'file_sha', return_value='sha'):
    with r.observe_decoder(model, api) as calls:
        codes = SimpleNamespace(shape=(1, 16, 79))
        assert model.speech_tokenizer.decode(codes) == (codes, 300, 25)
        assert calls == [{'codecTokens': 79, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]
        assert 'chunked_decode' not in vars(model.speech_tokenizer.decoder)
        other = Decoder(); other.chunked_decode(SimpleNamespace(shape=(1, 16, 80)))
        assert len(calls) == 1
    assert Decoder.chunked_decode is original
    target = model.speech_tokenizer.decoder
    proxy = CompiledProxy(target)
    model.speech_tokenizer.decoder = proxy
    assert not hasattr(type(proxy), 'chunked_decode')
    with r.observe_decoder(model, api) as calls:
        codes = SimpleNamespace(shape=(1, 16, 75))
        assert model.speech_tokenizer.decode(codes) == (codes, 300, 25)
        assert calls == [{'codecTokens': 75, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]
        assert model.speech_tokenizer.decoder is proxy
        assert 'chunked_decode' not in vars(target) and 'chunked_decode' not in vars(proxy)
    assert Decoder.chunked_decode is original
    try:
        with r.observe_decoder(model, api): model.speech_tokenizer.decode(SimpleNamespace(shape=(1, 16, 301)))
    except RuntimeError: pass
    else: raise AssertionError('more than 300 codecs accepted')
    assert Decoder.chunked_decode is original
`));

test('single results reject missing, multiple, capped and unobserved decoder outputs', () => run(String.raw`
good = SimpleNamespace(token_count=79)
calls = [{'codecTokens': 79, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]
assert r.one_result([good], calls, 384) is good
for results, observations, limit in [([], calls, 384), ([good, good], calls, 384), ([good], [], 384),
    ([good], calls, 80), ([SimpleNamespace(token_count=301)], calls, 384),
    ([SimpleNamespace(token_count=79, is_streaming_chunk=True)], calls, 384)]:
    try: r.one_result(results, observations, limit)
    except RuntimeError: pass
    else: raise AssertionError('unsafe result accepted')
`));

test('repair reuse requires the corresponding profile, observed decoder receipt and intact MP3', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); audio, plain, rows, base = fixture(directory, 2)
    scratch = directory / 'repairs-run'; scratch.mkdir()
    plan = [{'key': rows[0]['key'], 'seed': 43}]
    entries = r.prepare_entries(base, rows, plan, {'functions': {'generate': 'sha'}})
    done = {key: repaired(row, audio) for key, row in entries.items()}
    r.save_progress(scratch, base, plan, done)
    assert r.load_repairs(entries, scratch, audio, base['profileFingerprint']) == done
    assert r.load_repairs(entries, scratch, audio, 'other-base') == {}
    (audio / next(iter(done.values()))['filename']).write_bytes(b'changed')
    assert r.load_repairs(entries, scratch, audio, base['profileFingerprint']) == {}
`));

test('publication changes only planned index values and preserves complete base audio and provenance', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    audio, plain, rows, base = fixture(Path(tmp))
    old_receipt = (audio / 'generation.json').read_bytes(); base_sha = g.file_sha(audio / 'generation.json')
    old_manifest = (audio / 'manifest.js').read_bytes(); index = r.read_manifest(audio, base['clips'])
    plan = [{'key': rows[0]['key'], 'seed': 43}, {'key': rows[1]['key'], 'seed': 44}]
    entries = r.prepare_entries(base, rows, plan, {'functions': {'generate': 'sha'}})
    done = {key: repaired(row, audio) for key, row in entries.items()}
    try: r.publish(audio, base, base_sha, plan, {rows[0]['key']: done[rows[0]['key']]}, index)
    except RuntimeError: pass
    else: raise AssertionError('partial plan published')
    assert (audio / 'manifest.js').read_bytes() == old_manifest
    assert not (audio / 'repairs.json').exists()
    r.publish(audio, base, base_sha, plan, done, index)
    changed = r.read_manifest(audio, base['clips'])
    assert set(changed) == set(index) and len(changed) == 790
    assert {key for key in index if changed[key] != index[key]} == set(done)
    assert (audio / 'generation.json').read_bytes() == old_receipt
    assert all(g.file_sha(audio / row['filename']) == row['audioSha256'] for row in base['clips'].values())
    receipt = r.read_json(audio / 'repairs.json')
    assert receipt['manifestSha256'] == g.file_sha(audio / 'manifest.js')
    assert receipt['repairs'][rows[0]['key']]['originalFilename'] == rows[0]['filename']
    fresh_scratch = Path(tmp) / 'fresh-state'
    assert r.load_repairs(entries, fresh_scratch, audio, base['profileFingerprint']) == done
`));

test('repair dry-run loads no model and writes no state', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); audio, plain, rows, base = fixture(directory, 2)
    plan_file = directory / 'plan.json'; plan_file.write_text(json.dumps([{'key': rows[0]['key'], 'seed': 43}]))
    scratch = directory / 'repair-state'
    args = ['repair-voice.py', '--audio-dir', str(audio), '--scratch', str(scratch), '--model', str(directory/'model'), '--plan', str(plan_file), '--dry-run']
    before = (audio / 'manifest.js').read_bytes()
    with patch.object(sys, 'argv', args), patch.object(r, 'verify_base', return_value=(base, rows, g.file_sha(audio/'generation.json'))), patch.object(r, 'single_api_identity', return_value={'functions': {'generate': 'sha'}}), patch.object(g, 'atomic_write', side_effect=AssertionError('dry-run wrote a file')):
        stream = io.StringIO()
        with contextlib.redirect_stdout(stream): r.main()
    assert json.loads(stream.getvalue())['planned'] == 1
    assert not scratch.exists() and (audio / 'manifest.js').read_bytes() == before
    assert 'mlx.core' not in sys.modules and 'mlx_audio.tts.utils' not in sys.modules
`));
