'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const setup = String.raw`
import copy,importlib.util,json,tempfile
from pathlib import Path
spec=importlib.util.spec_from_file_location('character_generator',Path('scripts/generate-character-voice.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def fixture(out):
 expected={};saved={}
 for key in ['lili/welcome','songsong/rest']:
  filename=key.replace('/','-')+'.mp3'
  audio=out/filename;raw=out/filename.replace('.mp3','.wav')
  audio.write_bytes(b'mp3 fixture');raw.write_bytes(b'raw fixture')
  profile={'voice':'VoiceDesign','speaker':None,'character':key.split('/')[0]}
  row={'filename':filename,'profile':profile,'profileFingerprint':m.g.digest(profile)}
  expected[key]=copy.deepcopy(row)
  saved[key]={**row,'tokens':40,'decoderCalls':[{'codecTokens':40,'chunkSize':300,'leftContextSize':25,'chunks':1}],
              'audioSha256':m.g.file_sha(audio),'rawSha256':m.g.file_sha(raw)}
 return expected,saved
`;
function run(body) {
  const result = spawnSync('python3', ['-c', setup + '\n' + body], { cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('character cache rejects a damaged unselected line when resuming only another line', () => run(String.raw`
with tempfile.TemporaryDirectory() as folder:
 out=Path(folder);expected,saved=fixture(out)
 assert m.validate_cached(saved,expected,out)==set(saved)
 (out/'songsong-rest.wav').unlink()
 try:m.validate_cached(saved,expected,out)
 except RuntimeError:pass
 else:raise AssertionError('A bad unselected row must block complete-plan reuse')
`));

test('character cache binds the expected description and actual whole-decoder evidence', () => run(String.raw`
with tempfile.TemporaryDirectory() as folder:
 out=Path(folder);expected,saved=fixture(out)
 for field,value in [('profile',{'voice':'adult-other'}),('tokens',301),('decoderCalls',[{}])]:
  bad=copy.deepcopy(saved);bad['lili/welcome'][field]=value
  try:m.validate_cached(bad,expected,out)
  except RuntimeError:pass
  else:raise AssertionError('Invalid '+field+' accepted')
`));

test('character resume rejects changed postprocessing or protected teacher files', () => run(String.raw`
current={field:{} for field in ['model','engine','planSha256','voiceDescriptionsSha256','scriptSha256','helperScriptsSha256','postprocess','protectedTeacherFilesSha256']}
m.validate_receipt_identity(copy.deepcopy(current),current)
for field in ['postprocess','protectedTeacherFilesSha256','helperScriptsSha256']:
 old=copy.deepcopy(current);old[field]={'changed':True}
 try:m.validate_receipt_identity(old,current)
 except RuntimeError:pass
 else:raise AssertionError('Changed '+field+' accepted')
`));
