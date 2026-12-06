const assert = require('node:assert/strict');
const test = require('node:test');
const { answered, right, score } = require('../src/english-mini-mock.js');
const papers = require('../src/english-mini-mock-papers.js');

test('a listening answer only contributes after playback, including correctly entered times', () => {
  const paper = papers['2-1'];
  const item = paper.items.find(question => question.audio);
  const record = { answers: { [item.id]: ' 14:30 ' }, heard: {} };
  assert.equal(answered(item, record), false);
  assert.equal(score(paper, record), 0);
  record.heard[item.id] = true;
  assert.equal(score(paper, record), 1);
  record.answers[item.id] = '3:00';
  assert.equal(answered(item, record), true);
  assert.equal(score(paper, record), 0);
});

test('an empty choice is unanswered and the first choice is a valid answer', () => {
  const item = { id: 'choice', choices: ['one', 'two'], answer: 0 };
  const record = { answers: {}, heard: {} };
  assert.equal(answered(item, record), false);
  record.answers.choice = 0;
  assert.equal(answered(item, record), true);
  assert.equal(right(item, 0), true);
  assert.equal(right(item, 1), false);
});

test('the B2 transformation accepts listed variants with typographic apostrophes and extra spaces', () => {
  const item = papers['6-2'].items.find(question => question.part.endsWith('Part 4'));
  assert.equal(right(item, ' WASN’T  until Jo re-read '), true);
  assert.equal(right(item, 'until Jo will read'), false);
});
