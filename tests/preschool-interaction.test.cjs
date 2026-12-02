'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const interact = require('../src/preschool-interact.js');
require('../src/preschool-english.js');

const courses = globalThis.PreschoolCourses.filter(c => c.subject === 'english');
const scenarios = courses.flatMap(course => course.questions.filter(q => q.interaction));
test('the four actions distinguish colour, object, destination and receiver', () => {
  const q = courses.find(c => c.id === 'pre-en-11').questions[4];
  const expected = ['red-cup', 'under', 'blue-bag', 'piper'];
  let draft = [];
  for (const [i, id] of expected.entries()) {
    assert.equal(interact.complete(q, draft), false);
    assert.match(interact.render(q, draft), new RegExp('data-value="pick:'+i+':'+id+'"'));
    const previous = draft;
    draft = interact.select(q, draft, 'pick:'+i+':'+id);
    assert.equal(previous.length, i);
    assert.deepEqual(interact.select(q, draft, 'pick:'+i+':'+id), draft);
  }
  assert.equal(interact.correct(q, draft), true);
  assert.deepEqual(interact.select(q, draft, 'back:1'), ['red-cup']);
  assert.equal(interact.correct(q, ['red-cup','on','blue-bag','piper']), false);
});
test('the practice strip and both unseen stories have distinct illustrations, reversible ordering and no visible listening transcript', () => {
  const books = ['pre-en-16','pre-en-23','pre-en-24'].map(id=>courses.find(c=>c.id===id));
  const allIllustrations = new Set();
  for (const c of books) {
    const q = c.questions.find(x => x.interaction?.kind === 'order');
    const s = q.interaction;
    assert.equal(s.kind, 'order');
    assert.equal(s.cards.length, 3);
    assert.equal(new Set(s.cards.map(x => x.art)).size, 3);
    assert.notDeepEqual(s.cards.map(x => x.id), s.answer);
    for (const card of s.cards) {
      assert.ok(fs.statSync(path.resolve(__dirname, '..', card.art)).size > 1000);
      assert.ok(!allIllustrations.has(card.art));
      allIllustrations.add(card.art);
    }
    const draft = interact.select(q, [], 'pick:0:'+s.answer[0]);
    assert.deepEqual(interact.select(q, draft, 'pick:1:'+s.answer[0]), draft);
    assert.deepEqual(interact.select(q, draft, 'pick:1:<script>'), draft);
    assert.deepEqual(interact.select(q, draft, 'back:0'), []);
    assert.equal(interact.correct(q, [...s.answer].reverse()), false);
    assert.equal(interact.correct(q, s.answer), true);
    assert.equal(interact.render(q, []).includes(q.listen), false);
    assert.match(interact.render(q, s.answer, true), /type="button"[^>]+ disabled>/);
  }
});
test('incomplete or obsolete saved selections are never graded as an answer', () => {
  for (const q of scenarios) {
    assert.equal(interact.complete(q, ['missing-id']), false);
    assert.equal(interact.correct(q, undefined), false);
    assert.deepEqual(interact.select(q, ['missing-id'], 'bad-token'), []);
  }
});
test('Chinese four-picture stories keep each visible instruction and button label in Chinese', () => {
  const cards=['第一幅','第二幅','第三幅','第四幅'].map((label,i)=>({id:'p'+i,label}));
  const q={interaction:{locale:'zh',kind:'order',cards,answer:['p2','p0','p1','p3']}};
  const first=interact.render(q,[]);
  assert.match(first,/先发生了什么/);assert.match(first,/空位/);assert.doesNotMatch(first,/Empty|pictures in order/);
  assert.match(interact.render(q,['p2','p0']),/接着发生了什么/);
  assert.match(interact.render(q,['p2','p0','p1']),/最后发生了什么/);
  const finished=interact.render(q,q.interaction.answer);
  assert.match(finished,/排好的画面/);assert.match(finished,/调整第2步/);
  assert.equal(interact.correct(q,q.interaction.answer),true);
});
