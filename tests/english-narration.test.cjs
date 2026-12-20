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

test('automatic questions need their own opt-in, even after an old maths replay', () => {
  const items = new Map([['number-forest-read-aloud-v1','on']]);
  const storage = {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};
  const tab = page(storage), prefs = tab.EnglishNarration;
  let changes = 0;
  tab.addEventListener('numberforest:autoread',()=>changes++);
  assert.equal(prefs.isEnabled(), true);
  assert.equal(prefs.autoReadEnabled(), false);
  prefs.setEnabled(false);
  prefs.setEnabled(true);
  assert.equal(changes, 0);
  prefs.setAutoRead(true);
  const other = page(storage).EnglishNarration;
  assert.equal(other.autoReadEnabled(), true);
  other.setAutoRead(false);
  tab.dispatchEvent(Object.assign(new Event('storage'), {key:'number-forest-auto-questions-v1'}));
  assert.equal(changes, 2);
  assert.equal(prefs.autoReadEnabled(), false);
  assert.equal(prefs.isEnabled(), true);
  const restricted = page().EnglishNarration;
  restricted.setAutoRead(true);
  assert.equal(restricted.autoReadEnabled(), true);
  assert.equal(restricted.isEnabled(), false);
});

test('short directions and words keep their recorded cadence across grades', () => {
  const {courseRate}=page().EnglishNarration;
  for (const grade of [1,2,3,4,5,6]) {
    // The two controls in "Help tidy up" play these 7- and 5-word Piper clips.
    for (const [words,seconds] of [[7,2.664],[5,1.416],[1,.4],[8,2],[0,NaN],[18,Infinity]]) {
      assert.equal(courseRate(grade,words,seconds,false),1);
      assert.equal(courseRate(grade,words,seconds,true),.90);
    }
  }
  assert.equal(courseRate(0,10,3,true),1);
});

test('daily passages slow gently by grade, preserve measured pauses and bound further slowing', () => {
  const {courseRate}=page().EnglishNarration;
  for (const [i,floor] of [.90,.92,.94,.96,.98,1].entries()) {
    assert.equal(courseRate(i+1,20,6,false),floor);
    assert.equal(courseRate(i+1,20,6,true),Math.max(.85,floor*.9));
    assert.equal(courseRate(i+1,20,14,false),1);
    assert.equal(courseRate(i+1,20,14,true),.9);
  }
  assert.ok(Math.abs(courseRate(1,20,11.5,false) - 100*11.5/(60*20))<1e-8);
});

test('each step has two local recorded question instructions separate from its listening material', () => {
  const lessons = require('../src/english-roadmap.js');
  const catalogue = fs.readdirSync(path.join(root,'assets/english-roadmap/questions'));
  const expected = new Set();
  const signatures = {finn:createHash('sha256'),piper:createHash('sha256')};
  for (const lesson of lessons) lesson.steps.forEach((step,i)=>{
    for (const buddy of ['finn','piper']) {
      const name = (step.questionStem || lesson.id+'-'+i)+'-'+buddy+'.mp3';
      expected.add(name);
      const prompt = fs.readFileSync(path.join(root,'assets/english-roadmap/questions',name));
      assert.ok(prompt.length>1000,name);
      const sha = createHash('sha256').update(prompt).digest('hex');
      signatures[buddy].update([lesson.id,i,step.readQuestion || step.instruction,sha].join('\t')+'\n');
      if (step.audio || Number.isInteger(step.listenFrom)) {
        assert.notDeepEqual(prompt,fs.readFileSync(path.join(root,'assets/english-roadmap/voice',lesson.id+'-'+(step.listenFrom ?? i)+'-'+buddy+'.mp3')),name);
      }
    }
  });
  // Saved rounds may still ask the earlier question at its original recording URL.
  for (const lesson of lessons) lesson.previousEdition?.steps.forEach((step,i)=>{
    for (const buddy of ['finn','piper']) expected.add((step.questionStem || lesson.id+'-'+i)+'-'+buddy+'.mp3');
  });
  assert.deepEqual(catalogue.sort(), [...expected].sort());
  for (const [buddy,signature] of Object.entries(signatures)) {
    const matchingAudio = fs.readFileSync(path.join(root,'scripts','english-questions-'+buddy+'.sha256'),'utf8').trim();
    assert.equal(signature.digest('hex'),matchingAudio,buddy+' instruction or recording changed');
  }
});
