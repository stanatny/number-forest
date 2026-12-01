'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const local = path.join(root, '.local/tts-research/.venv/bin/python');
const python = fs.existsSync(local) ? local : 'python3';
const hasNumpy = spawnSync(python, ['-B', '-c', 'import numpy'], { cwd: root }).status === 0;
const preamble = String.raw`
import copy, importlib.util, json, tempfile
from pathlib import Path
def load(name, path):
    spec=importlib.util.spec_from_file_location(name,path)
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);return module
p=load('practice','scripts/generate-practice-voice.py')
a=load('practice_audit','scripts/audit-practice-voice.py')
Path('.local').mkdir(exist_ok=True)
def row(text):return {'key':text,'text':text,'spoken':text,'kind':'prompt','chapters':['test']}
`;
function run(body) {
  const result = spawnSync(python, ['-B', '-c', preamble + body], {
    cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('practice voice input rejects missing spoken mappings, duplicate and incorrect keys', () => run(String.raw`
with tempfile.TemporaryDirectory(dir='.local') as directory:
    file=Path(directory)/'corpus.json'
    cases=[[row('一。'),row('一。')],[{**row('一。'),'key':'不一致'}],[{k:v for k,v in row('一。').items() if k!='spoken'}]]
    for rows in cases:
        file.write_text(json.dumps({'rows':rows}))
        try:p.read_corpus(file)
        except ValueError:pass
        else:raise AssertionError('invalid corpus accepted')
`));

test('batch cache identity binds actual mates and seeds while single stays independent', () => run(String.raw`
engine={'postprocess':{}}
first,_=p.make_entries([row('一。'),row('二。')],engine,'single',4,43,.7,384)
second,_=p.make_entries([row('一。'),row('三。')],engine,'single',4,43,.7,384)
assert first['一。']['profileFingerprint']==second['一。']['profileFingerprint']
first,_=p.make_entries([row('一。'),row('二。')],engine,'batch-whole',4,43,.7,384)
second,_=p.make_entries([row('一。'),row('三。')],engine,'batch-whole',4,43,.7,384)
assert first['一。']['profileFingerprint']!=second['一。']['profileFingerprint']
third,_=p.make_entries([row('一。'),row('二。')],engine,'batch-whole',4,44,.7,384)
assert first['一。']['profileFingerprint']!=third['一。']['profileFingerprint']
`));

test('practice cache rejects changed output, raw audio and invented decoder evidence', () => run(String.raw`
with tempfile.TemporaryDirectory(dir='.local') as directory:
    folder=Path(directory);(folder/'raw').mkdir()
    entries,_=p.make_entries([row('一。')],{'postprocess':{}},'single',1,43,.7,384)
    expected=entries['一。'];audio=folder/expected['filename'];raw=folder/'raw'/Path(expected['filename']).with_suffix('.wav')
    audio.write_bytes(b'encoded fixture');raw.write_bytes(b'raw fixture')
    saved={**expected,'tokens':8,'audioSha256':p.g.file_sha(audio),'rawSha256':p.g.file_sha(raw),'decoderCalls':[{'codecTokens':8,'chunkSize':300,'leftContextSize':25,'chunks':1}]}
    assert p.intact(saved,expected,folder,folder)
    changed=copy.deepcopy(saved);changed['decoderCalls'][0]['chunks']=2
    assert not p.intact(changed,expected,folder,folder)
    raw.write_bytes(b'changed raw');assert not p.intact(saved,expected,folder,folder)
    raw.write_bytes(b'raw fixture');audio.write_bytes(b'changed encoded')
    assert not p.intact(saved,expected,folder,folder)
`));

test('math ASR evidence preserves decimal zeros and distinguishes subtraction from negative operands', () => run(String.raw`
assert a.math_evidence('三减去负二')['numberSequence']==['3','-2']
assert a.math_evidence('零点一和一点零')['numberSequence']==['0.1','1.0']
assert a.math_evidence('1.00')['numberSequence']==['1.00']
assert a.math_evidence('一点零零')['numberSequence']==['1.00']
assert a.math_evidence('两颗松果，两两配对')['numberSequence']==['2','2']
assert a.math_evidence('零点一和一点零')==a.math_evidence('0.1和1.0')
assert 'number_or_sign_sequence_difference' in a.compare_content('三减去负二','三减去二',[])['reviewFlags']
assert 'math_term_difference' in a.compare_content('奇数减去负一','基数剪去付一',[])['reviewFlags']
assert a.compare_content('零点一和一点零','0.1和1.0',[])['textSimilarity']==1
`));

test('batch records bind returned sequence index to waveform bytes instead of callback order', { skip: !hasNumpy && 'NumPy is required for waveform binding tests' }, () => run(String.raw`
import numpy as np
from types import SimpleNamespace
results=[SimpleNamespace(audio=np.array([9.]),sequence_idx=1,token_count=1),SimpleNamespace(audio=np.array([3.]),sequence_idx=0,token_count=1)]
traces=[{'codecTokens':1,'floatWaveformSha256':p.waveform_sha(result.audio,np)} for result in results]
matched=p.match_batch_results(results,2,384,traces,np)
assert [float(item[0].audio[0]) for item in matched]==[3.,9.]
assert [item[1]['sequenceIdx'] for item in matched]==[0,1]
traces[0]['floatWaveformSha256']='mismatched'
try:p.match_batch_results(results,2,384,traces,np)
except ValueError:pass
else:raise AssertionError('unbound waveform accepted')
`));
