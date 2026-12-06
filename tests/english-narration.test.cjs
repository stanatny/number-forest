const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const source = fs.readFileSync(path.join(root,'src/english-narration.js'),'utf8');

function page(storage) {
  const window = new EventTarget();
  window.localStorage = storage;
  vm.runInNewContext(source, {window,Event});
  return window;
}

test('read aloud follows a family across park pages and stays usable with unavailable storage', () => {
  const items = new Map();
  const storage = {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};
  const first = page(storage);
  let changes = 0;
  first.addEventListener('numberforest:readaloud',()=>changes++);
  assert.equal(first.EnglishNarration.isEnabled(), false);
  first.EnglishNarration.setEnabled(true);
  assert.equal(changes,1);
  const second = page(storage);
  assert.equal(second.EnglishNarration.isEnabled(), true);
  second.EnglishNarration.setEnabled(false);
  const event = Object.assign(new Event('storage'), {key:'number-forest-read-aloud-v1'});
  first.dispatchEvent(event);
  assert.equal(first.EnglishNarration.isEnabled(), false);
  assert.equal(changes,2);
  const restricted = page({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
  restricted.EnglishNarration.setEnabled(true);
  assert.equal(restricted.EnglishNarration.isEnabled(), true);
});

test('each step has two local recorded question instructions separate from its listening material', () => {
  const lessons = require('../src/english-roadmap.js');
  const catalogue = fs.readdirSync(path.join(root,'assets/english-roadmap/questions'));
  const expected = [];
  const signatures = {finn:createHash('sha256'),piper:createHash('sha256')};
  for (const lesson of lessons) lesson.steps.forEach((step,i)=>{
    for (const buddy of ['finn','piper']) {
      const name = lesson.id+'-'+i+'-'+buddy+'.mp3';
      expected.push(name);
      const prompt = fs.readFileSync(path.join(root,'assets/english-roadmap/questions',name));
      assert.ok(prompt.length>1000,name);
      const sha = createHash('sha256').update(prompt).digest('hex');
      signatures[buddy].update([lesson.id,i,step.instruction,sha].join('\t')+'\n');
      if (step.audio) {
        assert.notDeepEqual(prompt,fs.readFileSync(path.join(root,'assets/english-roadmap/voice',name)),name);
      }
    }
  });
  assert.deepEqual(catalogue.sort(), expected.sort());
  for (const [buddy,signature] of Object.entries(signatures)) {
    const matchingAudio = fs.readFileSync(path.join(root,'scripts','english-questions-'+buddy+'.sha256'),'utf8').trim();
    assert.equal(signature.digest('hex'),matchingAudio,buddy+' instruction or recording changed');
  }
});
