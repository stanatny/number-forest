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
      if(s.kind==='order'){
        let order=[];
        for(const [i,id] of s.answer.entries()){
          const face=render(c,q,{...draft,selections:order},false);
          assert.match(face,new RegExp('data-value="pick:'+i+':'+id+'"'));
          order=interact.select(q,order,'pick:'+i+':'+id);
        }
        assert.ok(interact.correct(q,order));
        continue;
      }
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

test('every current English question offers a visual task with a neutral starting state',()=>{
  let count=0;
  for(const c of courses){
    for(const q of c.questions){
      const ans={order:q.options.map((_,i)=>i),selections:[],draft:null,checked:null};
      const html=render(c,q,ans,false);
      assert.match(html,/<img |class="bay-sail|class="bay-arrow/);
      assert.doesNotMatch(html,/aria-pressed="true"/);
      if(q.bay.supported){
        assert.ok(Number(c.id.slice(-2))<=4);
        assert.match(html,/data-pre-action="bay-help"/);
        assert.doesNotMatch(html,/<output>/);
        const a={...ans,bayHelp:true};
        for(const step of q.bay.kind==='pairs'?[0,1]:[0]){
          a.selections=step?['x']:[];
          const model=globalThis.PreschoolBayActivities.help(q,a);
          assert.ok(model.model && !q.options.includes(model.line),q.prompt);
          assert.ok(!q.bay.faces?.some(f=>f.label===model.model));
          assert.notEqual(model.model,q.bay.word);
        }
        assert.match(render(c,q,a,false),/<output>/);
      }
      count++;
    }
  }
  assert.equal(count,240);
});

test('illustrated details follow each spoken situation without changing other uses of the word',()=>{
  const q=(lesson,number)=>courses.find(c=>c.id==='pre-en-'+String(lesson).padStart(2,'0')).questions[number-1];
  function assertCards(row,expected){
    const result=Object.fromEntries(row.bay.targets.map(t=>[t.label,(t.parts||[t.art]).map(file=>path.basename(file))]));
    assert.deepEqual(result,expected);
  }
  assertCards(q(5,4),{'The cap':['green-cap.webp'],'The sock':['red-sock.webp'],Both:['green-cap.webp','red-sock.webp']});
  assertCards(q(6,6),{'The box':['red-box.webp'],'The bag':['red-bag.webp'],Both:['red-box.webp','red-bag.webp']});
  assertCards(q(8,7),{Water:['water-glass.webp'],'An empty cup':['empty-glass.webp'],Milk:['milk.webp']});
  assert.equal(path.basename(q(13,4).bay.targets.find(t=>t.label==='A wave').art),'ocean-wave.webp');
  assert.notEqual(q(13,4).bay.targets.find(t=>t.label==='A wave').art,q(1,1).bay.art);
});

test('letter tasks show a target only when one is given and keep contextual art for pair and sound tasks',()=>{
  let targets=0, contexts=0;
  for(const course of courses)for(const q of course.questions.filter(q=>q.bay?.kind==='flags')){
    const html=render(course,q,{order:q.options.map((_,i)=>i),selections:[],draft:null,checked:null},false);
    if(q.bay.face){
      assert.match(html,/class="bay-flag-dock"/);
      assert.ok(html.includes('>'+q.bay.face+'</strong>'));
      targets++;
    }else{
      assert.doesNotMatch(html,/harbor-sign\.webp|Target letter/);
      assert.match(html,/class="bay-listening-table"/);
      contexts++;
    }
    assert.equal((html.match(/data-pre-action="pick"/g)||[]).length,q.options.length);
    assert.doesNotMatch(html,/aria-pressed="true"/);
  }
  assert.equal(targets,17);
  assert.equal(contexts,7);
  const towelPair=courses.find(c=>c.id==='pre-en-10').questions[7];
  assert.deepEqual(towelPair.bay.scene.props.map(file=>path.basename(file)),['towel.webp','bag.webp']);
});

test('word and sentence reading require choosing between the printed meanings or interpreting an unlabelled illustration',()=>{
  const q=(course,n)=>courses.find(c=>+c.id.slice(-2)===course).questions[n-1];
  const state=row=>({order:row.options.map((_,i)=>i),draft:null,selections:[],checked:null});
  const html=(c,n)=>render(courses.find(c1=>+c1.id.slice(-2)===c),q(c,n),state(q(c,n)),false);
  assert.equal(q(8,8).displayPrompt.includes('pear'),false);
  assert.ok(q(8,8).prompt.includes('pear'));
  for(const [c,n] of [[17,2],[20,1]]) {
    const x=html(c,n);
    assert.equal((x.match(/class="bay-pick bay-art-choice"/g)||[]).length,3);
    for(const label of q(c,n).options)assert.ok(!x.slice(x.indexOf('class="bay-bank"')).includes('>'+label+'<'));
  }
  for(const [c,n] of [[17,3],[17,6],[17,7],[19,1],[20,6]]) {
    const x=html(c,n);
    assert.doesNotMatch(x,/data-pre-action="hear-option"/);
    assert.ok(!/<button[^>]+data-pre-action="pick"[^>]*>[^<]*<img/.test(x));
  }
  assert.match(html(17,7),/cap\.webp/);
  assert.match(html(20,6),/class="bay-position-scene"/);
  assert.doesNotMatch(html(20,6),/class="bay-base"|class="bay-located"/);
});

test('in-box pictures show containment without placing an object over a closed lid',()=>{
  const cupCourse=courses.find(c=>c.id==='pre-en-20'),hatCourse=courses.find(c=>c.id==='pre-en-13');
  const cup=cupCourse.questions[5],hat=hatCourse.questions[1];
  assert.match(cup.bay.sample.art,/bay-positions\/cup-in-box-[a-f0-9]+\.webp$/);
  assert.match(hat.bay.targets.find(t=>t.where==='in').art,/bay-positions\/hat-in-box-[a-f0-9]+\.webp$/);
  for(const [course,q] of [[cupCourse,cup],[hatCourse,hat]]){
    const html=render(course,q,{order:q.options.map((_,i)=>i),draft:null,selections:[],checked:null},false);
    assert.match(html,/class="bay-position-scene"/);
  }
  assert.ok(cup.silentOptions && cup.silentPrompt);
});

test('every English print task, including earlier editions, can play a recorded instruction without speaking its printed target',()=>{
  require('../assets/preschool/voice-map.js');
  let count=0;
  for(const c of courses)for(const edition of [c.questions,c.previousQuestions]){
    for(const q of edition.filter(q=>q.silentPrompt)){
      count++;
      assert.ok(q.silentOptions && q.spokenPrompt, c.id+' '+q.prompt);
      for(const speaker of ['paopao','fanfan'])assert.ok(globalThis.PreschoolAudio[speaker][q.spokenPrompt],q.spokenPrompt);
      if(q.skill==='Letter matching')assert.equal(q.spokenPrompt,'Which pair belongs together?');
      if(/“/.test(q.prompt))assert.doesNotMatch(q.spokenPrompt,/“/);
    }
  }
  assert.equal(count,108);
});
