const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { lessons, tasksFor, questionClips, newRound, check, totals } = require('../src/language-lessons.js');

for (const [subject, lesson] of Object.entries(lessons)) {
  test(subject + ' introduces exactly four targets and exercises each twice before mixed review', () => {
    for (let attempt = 0; attempt < 60; attempt++) {
      const tasks = tasksFor(subject);
      assert.equal(tasks.length, 10);
      assert.equal(lesson.items.length, 4);
      for (const item of lesson.items) assert.equal(tasks.slice(0, 8).filter(t => t.target === item).length, 2);
      assert.notEqual(tasks[8].target, tasks[9].target);
      for (const t of tasks) {
        assert.equal(new Set(t.choices).size, 4);
        assert.equal(t.choices.filter(v => v === t.correct).length, 1);
        if (t.kind.endsWith('-lower')) assert.ok(t.choices.every(v => v === v.toLowerCase()));
        if (t.kind.endsWith('-upper')) assert.ok(t.choices.every(v => v === v.toUpperCase()));
        for (const id of questionClips(t)) {
          assert.ok(fs.statSync(path.join(__dirname, '../assets/languages/voice', id + '.mp3')).size > 1400);
        }
      }
    }
  });
  test(subject + ' keeps unchecked responses neutral and preserves first mistakes after correction', () => {
    const r = newRound(subject), a = r.answers[0], t = r.tasks[0];
    assert.equal(r.phase, 'intro');
    a.draft = 'invalid';
    check(t, a);
    assert.strictEqual(a.first, null);
    a.draft = t.choices.find(v => v !== t.correct);
    assert.strictEqual(a.first, null);
    check(t, a);
    assert.strictEqual(a.first, false);
    a.draft = t.correct;
    check(t, a);
    assert.strictEqual(a.first, false);
    assert.strictEqual(a.corrected, true);
    assert.deepEqual(totals(r.answers), { firstCorrect: 0, hinted: 0, corrected: 1 });
  });
}
