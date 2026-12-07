const test = require('node:test');
const assert = require('node:assert/strict');
const sequence = require('../src/english-exam-sequence');
const lessons = require('../src/english-roadmap');

const expected = [
  [2, 1, 'KET', 9, 'en-shell-picture-story'],
  [3, 2, 'PET', 12, 'en-g3-t2-station'],
  [5, 2, 'B2', 12, 'en-5-spring-fossil'],
  [6, 2, 'FCE', 9, 'en-6-spring-open-day']
];

test('exam-term numbering includes every published lesson and preserves its stable course ID', () => {
  assert.equal(sequence.stages.length, expected.length);
  for (const [grade, term, exam, goal, checkpoint] of expected) {
    const stage = sequence.forTerm(String(grade), String(term));
    assert.equal(stage.exam, exam);
    const courseIds = lessons.filter(l => l.grade === grade && l.term === term).map(l => l.id).sort();
    assert.deepEqual(stage.lessons.map(s => s.id).sort(), courseIds);
    assert.equal(stage.lessons[goal - 1].id, checkpoint);
    const core = lessons.filter(l => l.grade === grade && l.term === term && !l.extra);
    assert.deepEqual(stage.lessons.slice(0, core.length).map(l=>l.id),core.map(l=>l.id));
    assert.ok(stage.lessons.length - goal >= 2);
    for (const [i, entry] of stage.lessons.entries()) {
      const item = sequence.forLesson(entry.id);
      assert.equal(item.stage, stage);
      assert.equal(item.number, i + 1);
      assert.equal(item.role, i + 1 < goal ? 'prepare' : i + 1 === goal ? 'checkpoint' : 'review');
      assert.equal(item.title, entry.title);
      assert.equal(item.task, entry.task);
    }
  }
  assert.equal(sequence.forTerm(4, 2), null);
  assert.equal(sequence.forLesson('en-garden-shed'), null);
});

test('checkpoint titles correspond to visible activities and distinguish B2 coverage from the optional FCE decision', () => {
  function course(id) { return lessons.find(l => l.id === id); }
  assert.ok(course('en-badge-making').steps.some(s => s.examWriting === 'A2'));
  assert.ok(course('en-shell-picture-story').steps.some(s => s.pictures?.length === 3 && s.examWriting === 'A2'));
  const station = course('en-g3-t2-station');
  assert.ok(station.steps.filter(s => s.examWriting === 'B1').length >= 2);
  assert.ok(station.steps.some(s => s.kind === 'speaking' && s.image));
  const exhibit = course('en-5-spring-fossil');
  for (const kind of ['listening','reading','writing','speaking','language']) {
    assert.ok(exhibit.steps.some(s => s.kind === kind), kind);
  }
  const openDay = course('en-6-spring-open-day');
  assert.ok(openDay.steps.some(s => s.kind === 'speaking' && s.pictures?.length === 2));
  assert.ok(openDay.steps.filter(s => s.examWriting === 'B2').length >= 2);
  const gradeFive = sequence.forTerm(5,2);
  assert.match(gradeFive.heading, /B2 skills check/);
  assert.doesNotMatch(gradeFive.verification, /报名|160/);
  assert.match(sequence.forTerm(6,2).verification, /家庭决定考期/);
});
