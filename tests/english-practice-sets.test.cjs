const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const reading = require('../src/english-practice-reading');
const listening = require('../src/english-practice-listening');
const production = require('../src/english-practice-production');
const writing = require('../src/english-practice-writing');
const writingReview = require('../src/english-writing-review');
const mock = require('../src/english-mini-mock');
const covers = require('../src/english-covers');
const desk = require('../src/english-exam-desk');
const root = path.join(__dirname, '..');
const readCounts = {a2:10, b1:11, b2:13};
const levels = Object.keys(readCounts);

test('the nine papers have independent material, recordings and scores at each target level', () => {
  const ids = new Set(), clips = new Set(), titles = new Set();
  for (const level of levels) {
    assert.equal(reading[level].length, 3);
    for (let i=0; i<3; i++) {
      const paper = reading[level][i], audio = listening[level][i];
      assert.equal(paper.items.length,readCounts[level]);
      assert.equal(audio.length,2);
      assert.ok(!titles.has(paper.title));titles.add(paper.title);
      assert.equal(audio[0].audio,audio[1].audio);
      assert.ok(!clips.has(audio[0].audio));clips.add(audio[0].audio);
      assert.ok(fs.statSync(path.join(root,audio[0].audio)).size>1000);
      const objective = {items:[...paper.items,...audio]}, record = {answers:{},heard:{}};
      for (const item of objective.items) {
        assert.ok(item.id && !ids.has(item.id));ids.add(item.id);
        assert.ok(item.prompt && item.part && item.explanation,item.id);
        if(item.choices){
          assert.ok(Number.isInteger(item.answer) && item.answer>=0 && item.answer<item.choices.length,item.id);
          assert.equal(new Set(item.choices).size,item.choices.length,item.id);
        }else assert.ok(item.answers.length && item.answers.every(answer=>answer.trim()),item.id);
        record.answers[item.id] = item.choices ? item.answer : item.answers[0];
      }
      assert.equal(mock.score(objective,record),readCounts[level]);
      for(const item of audio){
        assert.equal(item.passage,undefined);
        assert.equal(mock.answered(item,record),false);
        record.heard[item.id]=true;
      }
      assert.equal(mock.score(objective,record),objective.items.length);
      assert.ok(production[level][i].speaking.prompt && production[level][i].speaking.criteria.length>=3);
    }
  }
  assert.equal(ids.size,120);assert.equal(clips.size,9);
});

test('the writing connector reviews the actual task for every paper and writing choice', () => {
  for(const level of levels)for(const number of [1,2,3]){
    const matches=writing.filter(lesson=>lesson.practiceLevel===level && lesson.practiceNumber===number);
    assert.equal(matches.length,1);
    const [lesson]=matches;
    assert.equal(lesson.steps[0].material,production[level][number-1].writing.prompt,'existing first draft must reopen its original task');
    const parts=lesson.steps.map(step=>step.part).sort((a,b)=>a-b);
    assert.deepEqual(parts,{a2:[6,7],b1:[1,2,2],b2:[1,2,2,2]}[level]);
    assert.equal(new Set(lesson.steps.map(step=>step.id)).size,parts.length);
    for(const [index,step] of lesson.steps.entries()){
      assert.ok(step.material && step.review.criteria.length>=3);
      assert.ok(writingReview.supports(lesson,index));
      assert.equal(writingReview.examLevel(lesson,index),level.toUpperCase());
      const request=JSON.stringify(writingReview.messages(lesson,index,'My own draft.'));
      assert.ok(request.includes('My own draft.'));
      assert.ok(request.includes(step.material.split(' · ').at(-1).slice(0,35)),lesson.id+' step '+index);
    }
  }
});

test('each public shelf links to its own three papers without shipping the source catalogue', () => {
  const window={EnglishPracticeReading:reading,EnglishPracticeListening:listening,
    EnglishMiniMock:mock,EnglishCourseCovers:covers,EnglishExamDesk:desk,
    localStorage:{getItem:()=>null}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'src/english-practice-sets.js'),'utf8'),{window});
  for(const level of levels){
    const markup=window.EnglishPracticeSets.shelf(level);
    const cards=[...markup.matchAll(/<a class="practice-cover" href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(cards,[1,2,3].map(n=>'src/english.html#papers/'+level+'/'+n));
    assert.ok(markup.includes(String(readCounts[level]+2)+' reading and listening questions'));
    assert.doesNotMatch(markup,/https?:\/\/|官方真题集|剑桥题集|\.zip\b|\.pdf\b/);
  }
  // The static build copies the whole src directory, including unreferenced scripts.
  assert.equal(fs.existsSync(path.join(root,'src/english-practice-sources.js')),false);
  for(const file of ['src/english.html','src/cache.js','sw.js']){
    assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/english-practice-sources\.js/);
  }
});

test('current and saved papers give learners English questions, explanations and review criteria', () => {
  const archived = require('../src/english-practice-papers-v1');
  const quickChecks = require('../src/english-mini-mock-papers');
  for (const [name, data] of Object.entries({reading,listening,production,writing,archived,quickChecks})) {
    assert.doesNotMatch(JSON.stringify(data), /\p{Script=Han}/u, name);
  }
});
