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

test('composite audit preserves actual tool identities and rejects corrupt or changed voice engines', () => run(String.raw`
old={'model':{'weights':'fixed'},'engine':{},'postprocess':{},'singleApi':{},'generatorScriptSha256':'old'}
new={**old,'generatorScriptSha256':'new'}
source={'identity':old,'identityFingerprint':p.g.digest(old),'sourceIdentities':{p.g.digest(new):new}}
assert set(a.identity_registry(source))=={p.g.digest(old),p.g.digest(new)}
bad=copy.deepcopy(source);bad['sourceIdentities'][p.g.digest(new)]['generatorScriptSha256']='changed'
try:a.identity_registry(bad)
except ValueError:pass
else:raise AssertionError('corrupt identity accepted')
changed={**new,'model':{'weights':'different'}}
bad={**source,'sourceIdentities':{p.g.digest(changed):changed}}
try:a.identity_registry(bad)
except ValueError:pass
else:raise AssertionError('different voice engine accepted')
`));

test('batch resume rejects damaged nested call records, token counts and sequence indices', () => run(String.raw`
with tempfile.TemporaryDirectory(dir='.local') as directory:
    folder=Path(directory);(folder/'raw').mkdir()
    entries,_=p.make_entries([row('一。')],{'postprocess':{}},'batch-whole',4,43,.7,384)
    expected=entries['一。'];audio=folder/expected['filename'];raw=folder/'raw'/Path(expected['filename']).with_suffix('.wav')
    audio.write_bytes(b'encoded fixture');raw.write_bytes(b'raw fixture')
    saved={**expected,'tokens':8,'audioSha256':p.g.file_sha(audio),'rawSha256':p.g.file_sha(raw),'floatWaveformSha256':'a'*64,
        'decoderCalls':[{'codecTokens':8,'chunkSize':8,'leftContextSize':0,'chunks':1,'floatWaveformSha256':'a'*64,'sequenceIdx':0,'actualDecoderCalls':[{'codecTokens':8,'inputCodesSha256':'b'*64}]}]}
    assert p.intact(saved,expected,folder,folder)
    for mutation in ['empty','wrong_tokens','bad_sha','wrong_sequence','missing_wave']:
        changed=copy.deepcopy(saved)
        if mutation=='empty':changed['decoderCalls'][0]['actualDecoderCalls']=[{}]
        if mutation=='wrong_tokens':changed['decoderCalls'][0]['actualDecoderCalls'][0]['codecTokens']=9
        if mutation=='bad_sha':changed['decoderCalls'][0]['actualDecoderCalls'][0]['inputCodesSha256']='invalid'
        if mutation=='wrong_sequence':changed['decoderCalls'][0]['sequenceIdx']=1
        if mutation=='missing_wave':changed['floatWaveformSha256']=''
        assert not p.intact(changed,expected,folder,folder),mutation
`));

test('practice audit rejects malformed nested decoder evidence and incorrect batch membership', () => run(String.raw`
entry=row('一。');entry.update(tokens=8,floatWaveformSha256='a'*64,
    profile={'mode':'batch-whole','batch':{'keys':['一。'],'members':[{'key':'一。','spoken':'一。'}]}},
    decoderCalls=[{'sequenceIdx':0,'floatWaveformSha256':'a'*64,'actualDecoderCalls':[{'codecTokens':8,'inputCodesSha256':'b'*64}]}])
a.validate_decoder_binding(entry,{'一。':row('一。')})
for mutation in ['empty','wrong_tokens','bad_sha','wrong_sequence','wrong_spoken']:
    changed=copy.deepcopy(entry)
    if mutation=='empty':changed['decoderCalls'][0]['actualDecoderCalls']=[{}]
    if mutation=='wrong_tokens':changed['decoderCalls'][0]['actualDecoderCalls'][0]['codecTokens']=9
    if mutation=='bad_sha':changed['decoderCalls'][0]['actualDecoderCalls'][0]['inputCodesSha256']='invalid'
    if mutation=='wrong_sequence':changed['decoderCalls'][0]['sequenceIdx']=1
    if mutation=='wrong_spoken':changed['profile']['batch']['members'][0]['spoken']='二。'
    try:a.validate_decoder_binding(changed,{'一。':row('一。')})
    except ValueError:pass
    else:raise AssertionError('invalid deep binding accepted: '+mutation)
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
