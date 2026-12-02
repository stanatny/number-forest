const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/preschool-english.js');
require('../src/preschool-word-dock.js');
const all = globalThis.PreschoolCourses;
const dock = globalThis.PreschoolWordDock;

test('the 24 lessons assign audible everyday words, independent printed words and reusable speaking frames', () => {
  const vocabulary=new Set(), print=new Set(), forms=new Set(), letters=new Set();
  for(const c of all){
    const goal=c.englishFocus;
    const used=JSON.stringify([c.pages.map(p=>p.text),c.questions,c.transfer]).toLowerCase();
    for(const word of goal.listeningWords) {
      assert.match(used,new RegExp('\\b'+word+'(?:s|es|ed|ing)?\\b'),c.id+' features '+word);
      vocabulary.add(word);
    }
    for(const item of goal.cards)print.add(item.word);
    for(const l of goal.letters)letters.add(l);
    forms.add(goal.spokenFrame);
    assert.equal(c.questions.length,10);
    for(const q of c.questions){
      assert.ok(q.skill,c.id);
      if(q.skill==='Word reading' || q.skill==='Letter matching') {
        assert.ok(q.silentOptions && q.silentPrompt && !q.listen);
      }
    }
  }
  assert.equal([...letters].sort().join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.ok(vocabulary.size>=100 && vocabulary.size<=120);
  assert.equal(print.size,48);
  for(const word of print)assert.ok(vocabulary.has(word),'A printed target is first contextualised in speech: '+word);
  assert.equal(forms.size,12);
});

test('each optional dock mixes both letter cases and two independent picture-to-print matches; initial tries survive corrections', () => {
  for (const course of all) {
    const cards=dock.cards(course);
    assert.equal(cards.length,4);
    assert.deepEqual(cards.map(c=>c.kind),['letter','word','letter','word']);
    assert.ok(!dock.render(course,null).includes('data-value="choose-'));
    let state=dock.update(course,null,'open');
    for(const [i,card] of cards.entries()){
      if(card.kind==='letter') assert.equal(card.face.toLowerCase(),card.answer.toLowerCase());
      const options=dock.choices(course,card,i);
      assert.equal(new Set(options).size,3);
      const right=options.indexOf(card.answer),wrong=(right+1)%3;
      state=dock.update(course,state,'choose-'+wrong);
      assert.equal(state.solved,false);assert.equal(state.first[i],false);
      state=dock.update(course,state,'choose-'+right);
      assert.equal(state.solved,true);assert.equal(state.first[i],false);
      let html=dock.render(course,state);
      assert.ok(html.includes('data-value="next"'));
      if(card.kind==='word')assert.ok(!html.includes('hear-z'));
      state=dock.update(course,state,'next');
    }
    assert.ok(dock.render(course,state).includes(course.englishFocus.spokenFrame));
  }
});
