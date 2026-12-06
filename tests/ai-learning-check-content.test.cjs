const test = require('node:test');
const assert = require('node:assert/strict');
const lessons = require('../src/ai-lessons.js');
const audio = require('../assets/ai/audio-cache.json');

function verifyClip(voicePath, stem) {
  const path='assets/ai/learning-checks/'+stem;
  assert.ok([path+'.mp3',path+'-method-v2.mp3'].includes(voicePath), voicePath);
}

test('each new round teaches a worked example and assesses a different task',()=>{
  for(const course of lessons.list()){
    const {method, application}=course.learningCheck;
    assert.ok([method.example,method.action,method.effect,method.takeaway].every(s=>s.trim()));
    assert.notEqual(method.example,application.stimulus);
    assert.match(audio[method.voicePath]||'',/^[a-f0-9]{64}$/);
    assert.ok(course.contentVersion > 1);
  }
  const lesson=lessons.get('ai-19');
  assert.equal(lesson.stages[1].requireOwnWords,true);
  assert.equal(lesson.stages.at(-1).revisitSequenceStageId,lesson.stages[0].id);
  assert.match(lesson.learningCheck.application.stimulus,/纸塔/);
  assert.doesNotMatch(lesson.learningCheck.application.prompt,/谜底/);
});

test('each foundations lesson has a child goal and an answerable fresh situation', () => {
  const prompts = new Set();
  const answerPositions = new Set();
  for (const course of lessons.list()) {
    const check = course.learningCheck;
    assert.ok(check.goal.startsWith('我能'), course.id);
    verifyClip(check.goalVoicePath, course.id + '-goal');
    assert.match(audio[check.goalVoicePath] || '', /^[a-f0-9]{64}$/, 'Missing spoken goal: ' + course.id);
    assert.ok(check.questions.length >= 1, course.id);
    const questionIds = new Set();
    for (const q of check.questions) {
      assert.ok(!questionIds.has(q.id), course.id + ' duplicate question ' + q.id);
      questionIds.add(q.id);
      assert.ok(!prompts.has(q.prompt), q.prompt);
      prompts.add(q.prompt);
      const labels = q.choices.map(choice => choice.label);
      const ids = q.choices.map(choice => choice.id);
      assert.ok(labels.length >= 2 && labels.length <= 3, q.prompt);
      assert.equal(new Set(labels).size, labels.length, q.prompt);
      assert.equal(new Set(ids).size, ids.length, q.prompt);
      assert.ok(labels.every(label => label.trim() && !/我学会了|我找到两边的话了/.test(label)));
      assert.ok(ids.includes(q.answer), q.prompt);
      answerPositions.add(ids.indexOf(q.answer));
      assert.ok(q.explanation && q.retryHint && q.retryHint !== q.explanation, q.prompt);
      verifyClip(q.voicePath, course.id + '-' + q.id);
      assert.match(audio[q.voicePath] || '', /^[a-f0-9]{64}$/, 'Missing offline quiz recording: ' + q.id);
    }
  }
  assert.equal(prompts.size, 16);
  assert.equal(answerPositions.size, 3);
  assert.ok(lessons.legacy().every(course => !course.learningCheck));
});

test('the first lesson separates free choice from requesting, recognising a reply and deciding', () => {
  const course = lessons.get('ai-13');
  assert.deepEqual(course.stages[0].choices.map(choice => choice.id), ['hat', 'cup', 'house']);
  assert.equal(course.stages[0].answer, undefined);
  assert.match(course.learningCheck.activityPurpose, /帽子、杯子、冰屋都可以选/);
  assert.deepEqual(course.learningCheck.questions.map(q => [q.id, q.answer]), [
    ['ask', 'request'], ['reply', 'reply'], ['decide', 'maker'],
  ]);
  for (const q of course.learningCheck.questions) {
    assert.doesNotMatch(q.prompt, /帽子|杯子|冰屋/);
  }
});

test('each lesson has its own narrated application, with a bounded scenario and criteria for its skill', () => {
  const courses = lessons.list();
  const activities = courses.map(course => course.learningCheck.application);
  const skillByLesson = [
    'ask', 'judge', 'share-work', 'ask', 'revise', 'revise',
    'ask', 'verify', 'verify', 'author', 'revise', 'share-work',
  ];
  assert.deepEqual(activities.map(task => task.type), skillByLesson);
  for (const key of ['title', 'prompt', 'stimulus']) {
    assert.equal(new Set(activities.map(task => task[key])).size, courses.length, key);
  }
  for (const course of courses) {
    const task = course.learningCheck.application;
    assert.equal(task.id, 'application-method-v2');
    assert.ok(!course.learningCheck.questions.some(question => question.id === task.id));
    assert.ok(task.stimulus.trim() && task.prompt.trim() && task.title.trim());
    assert.ok(task.criteria.length >= 2 && task.criteria.length <= 3);
    assert.equal(task.followUps.length, task.criteria.length);
    assert.ok(task.followUps.every(line => line.trim()));
    assert.ok(task.criteria.every(criterion => typeof criterion === 'string' && criterion.trim()));
    verifyClip(task.voicePath, course.id + '-application');
    assert.match(audio[task.voicePath] || '', /^[a-f0-9]{64}$/, 'Missing spoken scenario and question: ' + course.id);
  }
});

test('every quiz starts by revisiting evidence from that lesson before transferring its skill', () => {
  const prompts = new Set();
  const transfers = new Set();
  for (const course of lessons.list()) {
    const bridge = course.learningCheck.bridge;
    assert.ok(bridge.prompt.trim() && bridge.transfer.trim());
    prompts.add(bridge.prompt);
    transfers.add(bridge.transfer);
    const sourceCount=bridge.mode==='invitation-card'?1:2;
    assert.equal(bridge.sourceStageIds.length, sourceCount);
    assert.equal(new Set(bridge.sourceStageIds).size, sourceCount);
    for (const id of bridge.sourceStageIds) {
      const stage = course.stages.find(candidate => candidate.id === id);
      assert.ok(stage && !stage.optional, 'The evidence must be available on the ordinary path: ' + id);
    }
    verifyClip(bridge.voicePath, course.id + (bridge.mode==='invitation-card'?'-invitation-bridge-v3':'-bridge'));
    assert.match(audio[bridge.voicePath] || '', /^[a-f0-9]{64}$/, 'Missing spoken work-sample prompt: ' + course.id);
  }
  assert.equal(prompts.size, 12);
  assert.equal(transfers.size, 12);
  const first = lessons.get('ai-13').learningCheck.bridge;
  assert.equal(first.mode, 'identify-reply');
  assert.deepEqual(first.sourceStageIds, ['ai-13-stage-1', 'ai-13-stage-2']);
});

test('authored feedback choices distinguish a finished decision from reconsideration and revision', () => {
  const expectations = {
    'ai-13-stage-4': {keep: 'accept', own: 'own', check: 'reflect'},
    'ai-14-stage-3': {useful: 'accept', 'not-yet': 'reflect', 'my-way': 'own'},
    'ai-16-stage-4': {keep: 'accept', own: 'own', check: 'reflect'},
    'ai-17-stage-5': {fits: 'accept', keep: 'accept', 'not-yet': 'reflect'},
    'ai-18-stage-5': {keep: 'accept', own: 'own', check: 'reflect'},
    'ai-19-stage-4': {try: 'accept', own: 'own', different: 'reflect'},
    'ai-22-stage-4': {mine: 'own', borrow: 'accept', mix: 'own'},
    'ai-24-stage-4': {keep: 'accept', own: 'own', check: 'reflect'},
  };
  for (const course of lessons.list()) {
    for (const [index, stage] of course.stages.entries()) {
      const routes = Object.fromEntries((stage.choices || []).filter(choice => choice.route)
        .map(choice => [choice.id, choice.route]));
      assert.deepEqual(routes, expectations[stage.id] || {}, stage.id);
      if (!expectations[stage.id]) {
        assert.equal(stage.decisionLoop, undefined, stage.id);
        continue;
      }
      const earlier = course.stages.slice(0, index);
      assert.ok(earlier.some(candidate => candidate.type === 'live' && !candidate.optional &&
        candidate.id === stage.decisionLoop.sourceStageId), stage.id);
      const revisionStage = course.stages[index + 1];
      assert.equal(stage.decisionLoop.revisionStageId, revisionStage.optional ? revisionStage.id : undefined);
    }
  }
});
