const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');
const grading = require('../src/english-mini-mock');
const previous = require('../src/english-practice-papers-v1');
const reading = require('../src/english-practice-reading');
const listening = require('../src/english-practice-listening');

function desk() {
  let learner = 'first-child';
  const entries = new Map();
  const window = {
    EnglishMiniMock: grading, EnglishPracticePapersV1: previous,
    EnglishPracticeReading: reading, EnglishPracticeListening: listening,
    ForestLearners: {
      current: () => ({ id: learner }),
      get: key => entries.get(learner + ':' + key),
      set: (key, value) => entries.set(learner + ':' + key, value)
    }
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/english-practice-sets'), 'utf8'), { window });
  return { window, sets: window.EnglishPracticeSets, changeLearner: name => { learner = name; } };
}

test('pre-revision drafts and scores retain all ten original questions and original answer positions', () => {
  const { sets } = desk();
  for (const level of ['a2', 'b1', 'b2']) {
    for (const number of [1, 2, 3]) {
      const original = sets.get(level, number, true);
      assert.equal(original.items.length, 10);
      const record = {answers: {}, heard: {}};
      for (const item of original.items) {
        record.answers[item.id] = item.choices ? item.answer : item.answers[0];
        if (item.audio) record.heard[item.id] = true;
      }
      assert.equal(grading.score(original, record), 10);
    }
  }
  const oldItem = sets.get('b2', 1, true).items.find(q => q.id === 'b2-history-gap');
  const newItem = sets.get('b2', 1).items.find(q => q.id === 'b2-history-gap');
  assert.ok(grading.right(oldItem, 3));
  assert.ok(grading.right(newItem, 2));
  assert.equal(grading.right(newItem, 3), false);
});

test('historical access follows the learner and their existing work and keeps the current attempt separate', () => {
  const { sets, window, changeLearner } = desk();
  assert.equal(sets.hasPrevious('b2',1), false);
  const previousStore = grading.recordStore(window, sets.recordKey('b2',1,true));
  const currentStore = grading.recordStore(window, sets.recordKey('b2',1));
  const old = previousStore.read();
  old.current = 6;
  old.answers['b2-history-gap'] = 3;
  previousStore.write(old);
  assert.equal(sets.hasPrevious('b2',1), true);
  assert.equal(sets.hasPrevious('b2',2), false);
  assert.deepEqual(currentStore.read().answers, {});
  changeLearner('second-child');
  assert.equal(sets.hasPrevious('b2',1), false);
});
