const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { sets, accepted } = require('../src/english-exam-questions.js');

test('the three stages include original excerpts of six identified exam parts', () => {
  assert.deepEqual(Object.keys(sets), ['a2', 'b1', 'b2']);
  const expected = [['1', '5'], ['4', '6'], ['3', '4']];
  for (const [i, parts] of Object.values(sets).entries()) {
    assert.deepEqual(parts.map(part => part.part.split('Part ')[1]), expected[i]);
    for (const part of parts) {
      assert.ok(part.title && part.directions);
      const prompts = new Set();
      for (const item of part.items) {
        assert.ok(item.reason);
        assert.ok(!prompts.has(item.prompt));
        prompts.add(item.prompt);
        if (item.answers) {
          for (const answer of item.answers) assert.equal(accepted(item, answer), true);
          assert.equal(accepted(item, ''), false);
        } else {
          const choices = item.choices || part.choices;
          assert.ok(item.key >= 0 && item.key < choices.length);
          assert.equal(accepted(item, item.key), true);
          assert.equal(accepted(item, ''), false);
        }
      }
    }
  }
});

test('gap marking normalises case and spacing while checking grammar and spelling', () => {
  const formation = sets.b2[0].items[1];
  assert.equal(accepted(formation, ' RELIABILITY '), true);
  assert.equal(accepted(formation, 'reliable'), false);
  assert.equal(accepted(formation, 'relyability'), false);
  const regret = sets.b2[1].items[1];
  for (const answer of ['wish I had not left', 'wish I hadn’t left', "WISH  I'D never left"]) {
    assert.equal(accepted(regret, answer), true);
  }
  for (const answer of ['wished I had not left', 'wish I did not leave', 'I wish I had not left']) {
    assert.equal(accepted(regret, answer), false);
  }
  assert.equal(accepted(sets.b1[1].items[1], 'their'), false);
});

test('every part can play its own offline instructions from either companion', () => {
  const ids = Object.values(sets).flat().map(part => part.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    for (const buddy of ['finn', 'piper']) {
      const file = path.join(__dirname, '../assets/english-roadmap/exam-directions', id + '-' + buddy + '.mp3');
      assert.ok(fs.statSync(file).size > 1000, id + ' ' + buddy);
    }
  }
});
