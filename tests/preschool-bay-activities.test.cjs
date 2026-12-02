'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../src/preschool-english.js');
require('../src/preschool-bay-activities.js');
const interact = require('../src/preschool-interact.js');
const {render} = globalThis.PreschoolBayActivities, courses = globalThis.PreschoolCourses;

test('the English main practice assesses independent print in every lesson, with real and recoverable manipulations', () => {
  const seen = new Set(), pictures=new Set(), skills=new Set();
  for(const c of courses) {
    assert.equal(c.previousQuestions.length,10);
    let numberOfNew=0;
    for(const [index,q] of c.questions.entries()) {
      const bay=q.bay; if(!bay)continue;
      skills.add(bay.kind);
      const draft={draft:null,selections:[],order:q.options.map((_,i)=>i).reverse(),checked:null};
      const html=render(c,q,draft,false);
      assert.ok(html.includes('bay-studio'));
      assert.doesNotMatch(html,/\p{Extended_Pictographic}/u);
      if(bay.kind==='picture' || bay.kind==='pairs' || bay.kind==='spelling'){
        numberOfNew++; assert.ok(q.silentOptions); assert.ok(!q.listen);
        assert.match(q.prompt,/picture/i);assert.ok(!('bay' in c.previousQuestions[index]));
        if(bay.art)pictures.add(bay.art);
        if(bay.kind==='picture') assert.match(html, /class="bay-tag|bay-pick bay-tag/);
      }
      for(const url of JSON.stringify(bay).match(/assets\/[\w/-]+\.webp/g) || []) {
        assert.ok(fs.existsSync(path.resolve(__dirname,'..',url)),c.id+' '+url);seen.add(url);
      }
      if(!q.interaction)continue;
      const s=q.interaction;
      let selections=[];
      for(const [i,step] of s.steps.entries()) {
        const face=render(c,q,{...draft,selections},false);
        assert.match(face,new RegExp('data-value="pick:'+i+':'+step.answer+'"'));
        assert.equal(interact.complete(q,selections),false);
        selections=interact.select(q,selections,'pick:'+i+':'+step.answer);
      }
      assert.ok(interact.correct(q,selections));
      assert.ok(!interact.correct(q,interact.select(q,selections,'back:0')));
      assert.doesNotMatch(render(c,q,{...draft,selections,checked:true},true),/data-value="pick:/);
    }
    assert.equal(numberOfNew,2,c.id);
  }
  assert.ok(skills.size>=12);assert.ok(pictures.size>=30);assert.ok(seen.size>=65);
});

test('the English capstones still use fresh audio, three-picture ordering, evidence and a new situation',()=>{
  for(const n of [23,24]){
    const c=courses.find(c=>c.id==='pre-en-'+n);
    assert.ok(c.questions[0].listen.split(/\s+/).length>40);
    assert.ok(c.pages.every(page=>page.text!==c.questions[0].listen));
    assert.equal(c.questions.filter(q=>q.interaction?.kind==='order').length,1);
    assert.ok(c.questions.some(q=>q.listen===c.questions[0].listen && /^Why did/.test(q.prompt)));
    assert.notEqual(c.questions[9].listen,c.questions[0].listen);
    if(n===24)assert.ok(c.questions.some(q=>!q.listen && /Read the new note/.test(q.prompt)));
  }
});
