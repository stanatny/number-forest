'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const preamble = String.raw`
import contextlib, copy, importlib.util, io, json, sys, tempfile
from pathlib import Path
from types import SimpleNamespace, ModuleType
from unittest.mock import patch
spec = importlib.util.spec_from_file_location('pacing', 'scripts/repair-voice-pacing.py')
p = importlib.util.module_from_spec(spec); spec.loader.exec_module(p)
r, g = p.r, p.g
local = Path('.local'); local.mkdir(exist_ok=True)
api = {'functions': {'generate': 'fixture'}, 'sources': {'source.py': 'fixture'}}
def record(entry, directory):
    file = directory / entry['filename']; file.write_bytes(('recording '+entry['filename']).encode())
    return {**entry, 'audioSeconds': 2.0, 'tokens': 40, 'audioSha256': g.file_sha(file),
            'decoderCalls': [{'codecTokens': 40, 'chunkSize': 300, 'leftContextSize': 25, 'chunks': 1}]}
def fixture(directory, count=3):
    source = directory / 'source'; source.mkdir(); scratch = directory / 'bulk-run'; scratch.mkdir()
    profile = {'model': {'weights': 'original'}, 'engine': {'versions': {'mlx-audio': 'fixture'}},
               'sampling': {'seed': 43, 'temperature': .7, 'maxTokens': 384, 'seedStrategy': 'batch'},
               'postprocess': {'ffmpegArguments': g.POSTPROCESS}, 'batchSize': 8}
    rows = g.name_rows([{'key': '题'+str(i)+'。', 'text': '题'+str(i)+'？', 'spoken': '读法'+str(i), 'kind': 'prompt'} for i in range(count)], g.digest(profile))
    clips = {row['key']: record(row, source) for row in rows}
    g.save(clips, rows, scratch, source, 'assets/voice', profile)
    base = r.read_json(source / 'generation.json'); base_sha = g.file_sha(source / 'generation.json')
    plan = [{'key': rows[0]['key'], 'seed': 45}]
    repairs = {key: record(entry, source) for key, entry in r.prepare_entries(base, rows, plan, api).items()}
    r.publish(source, base, base_sha, plan, repairs, r.read_manifest(source, clips))
    with patch.object(r, 'verify_base', return_value=(base, rows, base_sha)), patch.object(r, 'single_api_identity', return_value=api):
        verified = p.verify_source(source, directory / 'model')
    return source, verified
def plan_for(source, index=0, instruction='自然连贯，数字读清楚。'):
    return [{'key': source['rows'][index]['key'], 'seed': 45, 'instruction': instruction}]
`;
function run(body) {
  const result = spawnSync('python3', ['-B', '-c', preamble + body], {
    cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    maxBuffer: 2 * 1024 * 1024
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('pacing source verifies the active repair layer rather than silently selecting bulk originals', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory)
    key = source['rows'][0]['key']
    assert source['active'][key]['filename'] != source['base']['clips'][key]['filename']
    assert source['identity']['repairsSha256'] == g.file_sha(source_dir / 'repairs.json')
    with patch.object(r, 'verify_base', return_value=(source['base'], source['rows'], source['identity']['generationSha256'])), patch.object(r, 'single_api_identity', return_value=api):
        old = (source_dir / 'manifest.js').read_bytes(); (source_dir / 'manifest.js').write_bytes(old+b' ')
        try: p.verify_source(source_dir, directory / 'model')
        except RuntimeError as e: assert 'manifest' in str(e)
        else: raise AssertionError('changed manifest accepted')
        (source_dir / 'manifest.js').write_bytes(old)
        (source_dir / source['active'][key]['filename']).write_bytes(b'broken')
        try: p.verify_source(source_dir, directory / 'model')
        except RuntimeError as e: assert 'repair' in str(e)
        else: raise AssertionError('broken active recording accepted')
`));

test('pacing plans require explicit instructions and seeds while preserving original spoken text', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory); file = directory / 'plan.json'
    file.write_text(json.dumps([{'text': '题 0？', 'seed': 0, 'instruction': '正常语速，短暂停顿。'}]))
    plan = p.read_plan(file, source)
    assert plan == [{'key': '题0。', 'seed': 0, 'instruction': '正常语速，短暂停顿。'}]
    assert p.prepare_entries(source, plan)['题0。']['spoken'] == '读法0'
    for bad in [[], [{'key': '题0。', 'seed': 45}], [{'key': '题0。', 'seed': True, 'instruction': '读'}],
                [{'key': '题0。', 'seed': 45, 'instruction': ' '}], [{'key': 'unknown', 'seed': 45, 'instruction': '读'}], plan+plan]:
        file.write_text(json.dumps(bad))
        try: p.read_plan(file, source)
        except ValueError: pass
        else: raise AssertionError('invalid pacing plan accepted')
`));

test('pacing identity binds instruction, active replacement, seed, snapshot and unchanged decoding recipe', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    source_dir, source = fixture(Path(tmp)); plan = plan_for(source)
    key = plan[0]['key']; entry = p.prepare_entries(source, plan)[key]
    assert entry['replacedFilename'] == source['active'][key]['filename']
    assert entry['originalFilename'] == source['base']['clips'][key]['filename']
    assert entry['profile']['instruction'] == plan[0]['instruction'] != g.INSTRUCT
    assert entry['profile']['voice'] == g.VOICE and entry['profile']['postprocess'] == source['base']['profile']['postprocess']
    assert entry['profile']['decoder']['chunkSize'] == 300 and entry['profile']['decoder']['leftContextSize'] == 25
    assert p.prepare_entries(source, plan)[key] == entry
    for field, value in [('instruction', '另一种读法'), ('seed', 46)]:
        modified = copy.deepcopy(plan); modified[0][field] = value
        assert p.prepare_entries(source, modified)[key]['filename'] != entry['filename']
    for category, field in [('active', 'audioSha256'), ('identity', 'manifestSha256')]:
        modified = copy.deepcopy(source)
        if category == 'active': modified[category][key][field] = 'different'
        else: modified[category][field] = 'different'
        assert p.prepare_entries(modified, plan)[key]['filename'] != entry['filename']
`));

test('complete pacing overlay changes only planned keys and retains all 790 originals plus prior repairs', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory, 790); output = directory / 'candidate'
    before = {file.name: file.read_bytes() for file in source_dir.iterdir()}
    p.prepare_output(source_dir, output)
    plan = plan_for(source, index=1)
    done = {key: record(row, output) for key, row in p.prepare_entries(source, plan).items()}
    p.publish(source_dir, output, source, plan, done)
    index = r.read_manifest(output, source['active'])
    assert len(index) == 790 and {key for key in index if index[key] != source['manifest'][key]} == {plan[0]['key']}
    first = source['rows'][0]['key']; assert index[first] == source['manifest'][first]
    receipt = r.read_json(output / 'pacing-repairs.json')
    assert receipt['manifestSha256'] == g.file_sha(output / 'manifest.js') and receipt['patches'] == done
    assert {file.name: file.read_bytes() for file in source_dir.iterdir()} == before
    assert all((output / name).read_bytes() == content for name, content in before.items() if name != 'manifest.js')
    # Running setup/resume does not revert the completed overlay index.
    finished_index = (output / 'manifest.js').read_bytes(); p.prepare_output(source_dir, output)
    assert (output / 'manifest.js').read_bytes() == finished_index
`));

test('partial plans, changed sources and historical collisions cannot switch or overwrite the candidate', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory); output = directory / 'candidate'; p.prepare_output(source_dir, output)
    old = (output / 'manifest.js').read_bytes(); plan = plan_for(source)
    try: p.publish(source_dir, output, source, plan, {})
    except RuntimeError: pass
    else: raise AssertionError('partial overlay published')
    assert (output / 'manifest.js').read_bytes() == old and not (output / 'pacing-repairs.json').exists()
    done = {key: record(row, output) for key, row in p.prepare_entries(source, plan).items()}
    (source_dir / 'manifest.js').write_bytes(old+b' ')
    try: p.publish(source_dir, output, source, plan, done)
    except RuntimeError: pass
    else: raise AssertionError('changed source accepted')
    assert (output / 'manifest.js').read_bytes() == old
    victim = source['rows'][1]['filename']; (output / victim).write_bytes(b'do not overwrite')
    try: p.prepare_output(source_dir, output)
    except RuntimeError: pass
    else: raise AssertionError('historical collision overwritten')
    assert (output / victim).read_bytes() == b'do not overwrite'
`));

test('pacing resume and fresh-scratch reuse require exact profile, actual SHA and recorded one-chunk decode', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory); output = directory / 'candidate'; p.prepare_output(source_dir, output)
    scratch = directory / 'run'; scratch.mkdir(); plan = plan_for(source); entries = p.prepare_entries(source, plan)
    done = {key: record(row, output) for key, row in entries.items()}
    p.save_progress(scratch, source, plan, done)
    assert p.load_patches(entries, source, scratch, output) == done
    p.publish(source_dir, output, source, plan, done)
    assert p.load_patches(entries, source, directory / 'fresh-run', output) == done
    changed = p.prepare_entries(source, plan_for(source, instruction='改指令'))
    assert p.load_patches(changed, source, scratch, output) == {}
    key = plan[0]['key']; (output / done[key]['filename']).write_bytes(b'corrupt')
    assert p.load_patches(entries, source, scratch, output) == {}
`));

test('pacing dry-run remains read-only and does not load the model', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory); output = directory / 'candidate'; scratch = directory / 'run'
    file = directory / 'plan.json'; file.write_text(json.dumps(plan_for(source)))
    argv = ['repair-voice-pacing.py', '--source-dir', str(source_dir), '--output', str(output), '--scratch', str(scratch), '--model', str(directory/'model'), '--plan', str(file), '--dry-run']
    with patch.object(sys, 'argv', argv), patch.object(p, 'verify_source', return_value=source), patch.object(g, 'atomic_write', side_effect=AssertionError('write')), contextlib.redirect_stdout(io.StringIO()) as printed:
        p.main()
    assert json.loads(printed.getvalue())['planned'] == 1
    assert not output.exists() and not scratch.exists()
    assert 'mlx.core' not in sys.modules and 'mlx_audio.tts.utils' not in sys.modules
`));

test('single generation actually receives the explicit pacing instruction without changing voice or text', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory = Path(tmp); source_dir, source = fixture(directory); output = directory / 'candidate'; scratch = directory / 'run'
    plan = plan_for(source); file = directory / 'plan.json'; file.write_text(json.dumps(plan))
    argv = ['repair-voice-pacing.py', '--source-dir', str(source_dir), '--output', str(output), '--scratch', str(scratch), '--model', str(directory/'model'), '--plan', str(file)]
    calls, actual = [], []
    class Model:
        def generate(self, **kwargs):
            actual.append(kwargs); calls.append({'codecTokens':40,'chunkSize':300,'leftContextSize':25,'chunks':1})
            yield SimpleNamespace(token_count=40)
    @contextlib.contextmanager
    def observe(model, api): yield calls
    mx = ModuleType('mlx.core'); mx.random = SimpleNamespace(seed=lambda value: actual.append({'seed':value}))
    mlx = ModuleType('mlx'); mlx.core = mx
    utils = ModuleType('mlx_audio.tts.utils'); utils.load_model = lambda path: Model()
    modules = {'mlx':mlx,'mlx.core':mx,'mlx_audio.tts.utils':utils,'numpy':ModuleType('numpy'),'soundfile':ModuleType('soundfile')}
    def encode(result, row, scratch, output, np, sf): return record(row, output)
    with patch.object(sys, 'argv', argv), patch.object(p, 'verify_source', return_value=source), patch.object(r, 'observe_decoder', observe), patch.object(g, 'encode_result', encode), patch.dict(sys.modules, modules), contextlib.redirect_stdout(io.StringIO()):
        p.main()
    assert actual[0] == {'seed':45}
    assert actual[1]['instruct'] == plan[0]['instruction'] != g.INSTRUCT
    assert actual[1]['text'] == '读法0' and actual[1]['voice'] == g.VOICE
    assert actual[1]['temperature'] == .7 and actual[1]['stream'] is False
    assert len(r.read_json(output/'pacing-repairs.json')['patches']) == 1
`));
