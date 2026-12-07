const test = require('node:test');
const assert = require('node:assert/strict');
const score = require('../src/english-lesson-score.js');
const lessons = require('../src/english-roadmap.js');
const rubric = require('../src/english-writing-review.js');
const lesson = lessons.find(lesson => lesson.id === 'en-cup-or-bag');

function takeRound(rightCount, record = {steps:[]}) {
  let q = 0;
  for (const i of lesson.classOrder) {
    const step = lesson.steps[i];
    if (!step.options) { record.steps[i] = {done:true}; continue; }
    const work = record.steps[i] = {choice:q++ < rightCount ? step.answer : (step.answer+1)%step.options.length};
    score.submitChoice(step, work);
  }
  return score.finish(lesson, record);
}

test('only ten independent responses in each primary lesson carry marks', () => {
  for (const lesson of lessons.filter(lesson=>lesson.grade)) {
    const result = score.summary(lesson,{steps:[]});
    assert.equal(result.total,10,lesson.id);
    assert.equal(result.known,0); assert.equal(result.stars,null);
    for (const answer of result.answers) {
      assert.ok(lesson.steps[answer.index].options || rubric.supports(lesson,answer.index));
      assert.equal(lesson.steps[answer.index].writingPractice,undefined);
    }
  }
});

test('first-try thresholds, corrections, persistent choices and repeat attempts', () => {
  for(const [correct,stars] of [[0,0],[5,0],[6,1],[7,1],[8,2],[9,2],[10,3]]) {
    const record={steps:[]};
    assert.equal(takeRound(correct,record).stars,stars);
    assert.equal(record.completed,stars>0);
    assert.equal(record.completionCount || 0,stars>0?1:0);
    score.finish(lesson,record);
    assert.equal(record.rounds.length,1);
    assert.equal(record.completionCount || 0,stars>0?1:0);
  }
  const record={steps:[]};
  takeRound(5,record);
  const miss=score.latest(record).missed[0], step=lesson.steps[miss.index];
  const work=record.steps[miss.index], first=work.choice;
  assert.equal(miss.corrected,false);
  work.choice=step.answer; score.submitChoice(step,work);
  assert.deepEqual(work.choiceAttempts,[first,step.answer]);
  assert.equal(work.firstCorrect,false);
  const corrected=score.summary(lesson,record);
  assert.equal(corrected.stars,0);
  assert.equal(corrected.missed[0].corrected,true);
  const next=score.nextRound(lesson,record);
  takeRound(10,next);
  assert.deepEqual(next.rounds.map(r=>r.stars),[0,3]);
  const third=score.nextRound(lesson,next);
  takeRound(5,third);
  assert.deepEqual(third.rounds.map(r=>r.stars),[0,3,0]);
  assert.equal(third.previouslyCompleted,true); assert.equal(third.completionCount,1);
});

test('only an explicit first writing assessment carries marks and old work remains available', () => {
  const course=lessons.find(l=>l.id==='primary-3-reply-to-sam');
  const record={steps:[]};
  for(const index of course.classOrder) {
    const s=course.steps[index],w=record.steps[index]={done:true};
    if (s.options) { w.firstChoice=s.answer; w.firstCorrect=true; }
  }
  const i=course.classOrder.find(i=>course.steps[i].response);
  const w=record.steps[i];
  w.draft='First classroom answer';w.firstDraft='An earlier independent writing exercise';
  w.familyReview={verdict:'revise',medium:'text'};
  score.assessWriting(w,false,'family');w.done=false;
  w.draft='Revised work'; score.assessWriting(w,true,'ai');w.done=true;
  const r=score.finish(course,record);
  assert.equal(r.stars,2); assert.equal(r.missed[0].firstAnswer,'First classroom answer');
  assert.equal(r.missed[0].corrected,true);
  const fresh=score.nextRound(course,record);
  assert.equal(fresh.steps[i].previousAttempts.at(-1).draft,'Revised work');
  assert.equal(fresh.steps[i].firstVerdict,undefined);
  const legacy={steps:record.steps.map(w=>w?{done:true}:null),completed:true,completionCount:1};
  const migrated=score.nextRound(course,legacy);
  assert.equal(migrated.rounds[0].stars,null); assert.equal(migrated.rounds[0].known,0);
  assert.equal(migrated.previouslyCompleted,true);
});


test('submissions made in missed-question review survive the next round', () => {
  const record={steps:[]};
  const result=takeRound(5,record);
  const refreshed=JSON.parse(JSON.stringify(record));
  const saved=score.latest(refreshed), index=saved.missed[0].index, work=refreshed.steps[index], step=lesson.steps[index];
  const first=work.firstChoice;
  work.choice=first;score.submitChoice(step,work);score.updateAnsweredItem(saved,index,work);
  assert.equal(saved.missed[0].corrected,false);
  assert.deepEqual(saved.missed[0].choices,[first,first]);
  work.choice=step.answer;score.submitChoice(step,work);score.updateAnsweredItem(saved,index,work);
  const next=score.nextRound(lesson,refreshed);
  for(const item of [next.rounds[0].missed[0],next.rounds[0].answers.find(a=>a.index===index)]) {
    assert.deepEqual(item.choices,[first,first,step.answer]);assert(item.corrected);
    assert.equal(item.firstAnswer,step.options[first]);assert.equal(item.firstCorrect,false);
  }
  assert.equal(next.rounds[0].stars,result.stars);assert.equal(next.rounds[0].correct,result.correct);
  assert.deepEqual(next.rounds[0].missed.slice(1),result.missed.slice(1));
});

test('existing answers and awards keep their question edition until the next round', () => {
  assert.equal(score.classroomEdition(undefined),2);
  assert.equal(score.classroomEdition({steps:[]}),2);
  assert.equal(score.classroomEdition({steps:[null,{choice:0}]}),1);
  assert.equal(score.classroomEdition({steps:[],completed:true}),1);
  const oldLesson=lesson.previousEdition;
  assert.ok(oldLesson);
  const record={steps:[],completed:true};
  for (const i of oldLesson.classOrder) {
    const step=oldLesson.steps[i];
    record.steps[i]=step.options ? {firstChoice:step.answer,done:true} : {done:true};
  }
  const next=score.nextRound(oldLesson,record);
  assert.equal(next.rounds[0].stars,3);
  assert.equal(score.classroomEdition(next),2);
  assert.equal(next.previouslyCompleted,true);
  const first=score.summary(lesson,next).answers[0];
  assert.equal(first.title,lesson.steps[first.index].readQuestion || lesson.steps[first.index].instruction);
});

test('partner-based preschool English rates only observed tasks and preserves unrated old practice', () => {
  for (const course of lessons.filter(l=>!l.grade)) {
    const record={steps:course.steps.map(()=>({done:true}))};
    const unknown=score.summary(course,record);
    assert.equal(unknown.total,course.steps.length-1);
    assert.equal(unknown.stars,null);assert.equal(unknown.known,0);
    for(const i of course.classOrder.slice(1))record.steps[i].observedFirst=true;
    record.steps[1].observedFirst=false;
    const result=score.finish(course,record);
    assert.equal(result.stars,result.total===2?1:2);
    assert.equal(result.missed[0].corrected,false);
    assert.equal(result.missed[0].source,'family');
    const next=score.nextRound(course,record);
    assert.equal(score.summary(course,next).known,0);
    assert.equal(next.rounds[0].stars,result.stars);
  }
});
