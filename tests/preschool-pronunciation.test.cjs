const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const root = path.resolve(__dirname, '..');

test('printed signs, British and American Z, quantities, and password digits have distinct spoken forms', () => {
  const source = [
    'import importlib.util,json,sys',
    'sys.dont_write_bytecode=True',
    'spec=importlib.util.spec_from_file_location("voice","scripts/generate-preschool-voice.py")',
    'voice=importlib.util.module_from_spec(spec)',
    'spec.loader.exec_module(voice)',
    'print(json.dumps([voice.chunks(t,s) for t,s in json.load(sys.stdin)],ensure_ascii=False))',
  ].join('\n');
  const inputs = [
    ['Z', 'fanfan'], ['z', 'paopao'], ['BAY', 'paopao'],
    ['R and a little r.', 'fanfan'], ['3×7＝21。', 'teacher'],
    ['1·0', 'teacher'], ['10', 'teacher'], ['密码 09 的个位是9。', 'teacher'],
  ];
  const result = execFileSync('python3', ['-c',source], {cwd:root,input:JSON.stringify(inputs),encoding:'utf8'});
  assert.deepEqual(JSON.parse(result),[
    ['The capital letter zed.'], ['The lowercase letter zee.'], ['The word bay.'],
    ['R and a little r.'], ['三乘七等于二十一。'], ['密码，一、零。'], ['十'], ['密码零九的个位是九。'],
  ]);
});

test('the accepted 月亮 samples are content-bound to the checked falling-pitch recordings', () => {
  const fixes = require('../scripts/preschool-mandarin-retakes.json');
  require('../assets/preschool/voice-map.js');
  for (const [line, row] of Object.entries(fixes)) {
    const url = globalThis.PreschoolAudio.teacher[line];
    assert.equal(url, row.url, line);
    assert.equal(row.pinyin, 'yuè liang');
    assert.ok(Math.max(...row.pitchContourHz) - row.pitchContourHz.at(-1) > 75, line);
    assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,url))).digest('hex'), row.sha256);
  }
});
