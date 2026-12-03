'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const oasis = require('../src/preschool-oasis-activities.js');
require('../src/preschool-chinese.js');
require('../assets/preschool/voice-map.js');
const books=globalThis.PreschoolCourses.filter(c=>c.subject==='chinese');
const exercises=books.flatMap(c=>c.questions.filter(q=>!q.interaction).map(q=>({c,q})));
test('every ordinary reading task presents its own usable material, with original words and valid choice controls',()=>{
  assert.equal(exercises.length,83);
  for(const {c,q} of exercises){
    const info=q.oasisReading;
    assert.ok(info,q.prompt);
    const html=oasis.readingDesk(c,q);
    if(q.passage)assert.ok(html.replaceAll(/<[^>]+>/g,'').includes(q.passage),q.prompt);
    if(info.form==='book'){
      assert.ok(info.leaves.length>0);
      info.leaves.forEach(leaf=>assert.ok(html.includes(c.reading[leaf-1].text),c.id+' '+q.prompt));
    }
    const order=q.options.map((_,i)=>i).reverse(), ans={order,draft:null};
    for(const i of order){
      const rendered=oasis.readingChoices(q,{...ans,draft:i},false);
      assert.ok(rendered.includes(q.options[i]));
      assert.ok(rendered.includes('data-pre-action="pick" data-i="'+i+'" aria-pressed="true"'));
      assert.equal(rendered.match(/aria-pressed="true"/g).length,1);
      assert.equal(rendered.match(/data-pre-action="pick"/g).length,q.options.length);
    }
    for(const art of q.optionArt||[])assert.ok(fs.existsSync(path.join(__dirname,'..',art)),art);
    assert.equal(oasis.sourceVoice(c,q,999),'');
    for(const n of [0,...info.leaves||[]]){
      const text=oasis.sourceVoice(c,q,n);
      if(q.independentSource){
        assert.equal(text,'');assert.ok(!html.includes('data-pre-action="hear-source"'));
      }else if(text){assert.ok(globalThis.PreschoolAudio.teacher[text],text);}
    }
  }
});
test('new transfer materials stay independent of the first story, and physical specimens are shown for every choice',()=>{
  const book=n=>books[n-1].questions;
  const choices=[book(1)[8],book(2)[8],book(4)[6],book(5)[9],book(6)[8],book(6)[9]];
  for(const q of choices)assert.equal(q.optionArt.length,q.options.length);
  assert.notEqual(book(6)[9].oasisReading.scales[1],book(6)[9].oasisReading.scales[2]);
  assert.deepEqual(book(7)[8].oasisReading.diagram,['direction','left','back','right']);
  assert.equal(book(7)[9].oasisReading.form,'doors');
  assert.equal(book(8)[8].oasisReading.form,'letter');
  for(const q of books.flatMap(c=>c.questions).filter(q=>q.passage&&q.oasisReading))assert.equal(q.oasisReading.leaves,undefined);
});

test('printed notes and source-dependent tasks reserve exact source audio for feedback; oral comprehension can use it earlier',()=>{
  const c=books[6],q=c.questions[8];
  assert.equal(q.independentSource,true);
  assert.equal(oasis.sourceVoice(c,q,0),'');
  assert.equal(oasis.sourceVoice(c,q,0,true),q.passage);
  assert.ok(!oasis.readingDesk(c,q).includes('data-pre-action="hear-source"'));
  assert.ok(oasis.readingDesk(c,q,true).includes('data-pre-action="hear-source"'));
  assert.ok(!oasis.readingChoices(q,{order:[0,1,2],draft:null}).includes('hear-option'));
  const heard=books[2].questions[8];
  assert.equal(oasis.sourceVoice(books[2],heard,0),heard.passage);
  for(const q of [books[9].questions[9],books[15].questions[7],books[21].questions[9]]){
    assert.ok(q.spokenPrompt && !q.spokenPrompt.includes('「'));
    assert.notEqual(q.spokenPrompt,q.prompt);
  }
});
