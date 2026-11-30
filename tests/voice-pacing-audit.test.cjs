'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const localPython = path.join(root, '.local/tts-research/.venv/bin/python');
const python = fs.existsSync(localPython) ? localPython : 'python3';
const hasNumpy = spawnSync(python, ['-B', '-c', 'import numpy'], { cwd: root }).status === 0;
const preamble = String.raw`
import copy, importlib.util, json, tempfile
from pathlib import Path
spec = importlib.util.spec_from_file_location('audit', 'scripts/audit-voice-pacing.py')
a = importlib.util.module_from_spec(spec); spec.loader.exec_module(a)
local = Path('.local'); local.mkdir(exist_ok=True)
def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2))
def manifest(rows):
    return ('/* fixture */\nwindow.NumberForestVoiceClips = '+json.dumps({k:'custom/voice/'+v['filename'] for k,v in rows.items()},ensure_ascii=False,indent=2)+';\n').encode()
def clip(directory, key, name):
    audio = ('fixture audio '+name).encode(); (directory/name).write_bytes(audio)
    return {'key':key,'text':key,'spoken':key,'kind':'prompt','filename':name,'audioSha256':a.digest(audio)}
def fixture(directory):
    one = clip(directory,'题一','bulk-one.mp3'); two = clip(directory,'题二','bulk-two.mp3')
    generation = {'profileFingerprint':'base-profile','clips':{'题一':one,'题二':two}}
    save(directory/'generation.json', generation)
    fixed = {**clip(directory,'题一','repair-one.mp3'),'originalFilename':one['filename'],'originalAudioSha256':one['audioSha256']}
    parents = {'题一':fixed,'题二':two}; old_manifest = manifest(parents)
    (directory/'source-manifest.js').write_bytes(old_manifest)
    repairs = {'baseProfileFingerprint':'base-profile','baseGenerationSha256':a.digest((directory/'generation.json').read_bytes()),'repairs':{'题一':fixed},'manifestSha256':a.digest(old_manifest)}
    save(directory/'repairs.json', repairs)
    patch = {**clip(directory,'题一','pacing-one.mp3'),'replacedFilename':fixed['filename'],'replacedAudioSha256':fixed['audioSha256']}
    source = {'baseProfileFingerprint':'base-profile','generationSha256':a.digest((directory/'generation.json').read_bytes()),'repairsSha256':a.digest((directory/'repairs.json').read_bytes()),'manifestSha256':a.digest(old_manifest),'activeFingerprint':a.canonical_digest({k:{'filename':v['filename'],'audioSha256':v['audioSha256']} for k,v in parents.items()})}
    plan = [{'key':'题一','seed':43,'instruction':'自然连贯。'}]
    body = manifest({'题一':patch,'题二':two}); (directory/'manifest.js').write_bytes(body)
    pacing = {'schema':1,'kind':'numberforest-pacing-overlay','source':source,'plan':plan,'planFingerprint':a.canonical_digest(plan),'patches':{'题一':patch},'manifestSha256':a.digest(body)}
    save(directory/'pacing-repairs.json',pacing)
    return generation,repairs,pacing
def rejected(directory, phrase):
    try: a.verify_snapshot(directory)
    except ValueError as e: assert phrase in str(e), str(e)
    else: raise AssertionError('corrupt provenance was accepted')
`;
function run(body) {
  const result = spawnSync(python, ['-B', '-c', preamble + body], {
    cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('PCM audit distinguishes known internal pauses, short edges and threshold sensitivity', { skip: !hasNumpy && 'NumPy is required for PCM signal tests' }, () => run(String.raw`
import numpy as np
sr=24000
def samples(seconds, amplitude): return np.full(round(sr*seconds), amplitude, dtype=np.float32)
pcm=np.concatenate([samples(.1,0),samples(.5,.1),samples(.3,0),samples(.5,.1),samples(.05,0)])
for threshold in [-40,-35]:
    m=a.measure_threshold(pcm,sr,threshold,10,200)
    assert m['internalPauseCount']==1
    assert abs(m['internalPauses'][0]['startSeconds']-.6)<1e-9
    assert abs(m['internalPauses'][0]['endSeconds']-.9)<1e-9
    assert abs(m['leadingLowEnergySeconds']-.1)<1e-9 and abs(m['trailingLowEnergySeconds']-.05)<1e-9
    assert abs(m['aboveThresholdSeconds']-1)<1e-9
soft=np.concatenate([samples(.3,.1),samples(.3,.012),samples(.3,.1)])
assert a.measure_threshold(soft,sr,-40,10,200)['internalPauseCount']==0
assert a.measure_threshold(soft,sr,-35,10,200)['internalPauseCount']==1
`));

test('PCM audit does not pad the last frame or promote a 190ms gap to a 200ms pause', { skip: !hasNumpy && 'NumPy is required for PCM signal tests' }, () => run(String.raw`
import numpy as np
sr=24000
pcm=np.r_[np.full(240,.1,dtype=np.float32),np.zeros(1,dtype=np.float32)]
m=a.measure_threshold(pcm,sr,-40,10,200)
assert abs(m['aboveThresholdSeconds']-.01)<1e-9
assert abs(m['trailingLowEnergySeconds']-1/sr)<1e-9 and m['internalPauseCount']==0
pcm=np.r_[np.full(2400,.1),np.zeros(round(sr*.19)),np.full(2400,.1)]
assert a.measure_threshold(pcm,sr,-40,10,200)['internalPauseCount']==0
`));

test('candidate directory audit selects the third layer and anchors the historical manifest', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory=Path(tmp); fixture(directory)
    result=a.verify_snapshot(directory,directory/'source-manifest.js')
    assert result['records']['题一']['filename']=='pacing-one.mp3'
    assert result['records']['题二']['filename']=='bulk-two.mp3'
    assert result['origins']=={'题一':'pacing','题二':'generation'}
    assert 'bytes and mapping verified' in result['sourceManifestVerification']
    old=(directory/'source-manifest.js').read_bytes(); (directory/'source-manifest.js').write_bytes(old+b' ')
    try: a.verify_snapshot(directory,directory/'source-manifest.js')
    except ValueError as e: assert 'Historical source manifest' in str(e)
    else: raise AssertionError('wrong historical manifest accepted')
`));

test('audit rejects stale manifest hashes, changed parents and replacing the wrong active recording', () => run(String.raw`
with tempfile.TemporaryDirectory(dir=local) as tmp:
    directory=Path(tmp); generation,repairs,pacing=fixture(directory)
    original=(directory/'manifest.js').read_bytes()
    (directory/'manifest.js').write_bytes(original+b' '); rejected(directory,'Current manifest SHA')
    (directory/'manifest.js').write_bytes(original)
    broken=copy.deepcopy(pacing); broken['source']['manifestSha256']='wrong'
    save(directory/'pacing-repairs.json',broken); rejected(directory,'source manifest SHA')
    broken=copy.deepcopy(pacing); broken['patches']['题一']['replacedAudioSha256']=generation['clips']['题一']['audioSha256']
    save(directory/'pacing-repairs.json',broken); rejected(directory,'replaced active SHA')
    save(directory/'pacing-repairs.json',pacing)
    old=(directory/'repairs.json').read_bytes(); (directory/'repairs.json').write_bytes(old+b' ')
    rejected(directory,'parent generation/repairs SHA')
    (directory/'repairs.json').write_bytes(old)
    (directory/'repair-one.mp3').write_bytes(b'changed previous audio')
    rejected(directory,'previous active audio was modified')
`));
