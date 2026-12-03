'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Core = require('../src/core.js');
const Remainder = require('../src/chapters/remainder.js');
const Formulas = require('../src/formulas.js');
const Feedback = require('../src/feedback.js');
require('../src/views.js');
require('../src/remainder-view.js');
const Views = globalThis.NumberForestViews;

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
function render(task, state = {}) {
  return Views.get(task.kind).render({
    task, escape, acorns: count => '<i class="test-counted-acorn"></i>'.repeat(count),
    local: {}, solved: false, checked: false, hinted: false, ...state
  });
}

function rng(seed) {
  let state = seed >>> 0;
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
}

test('remainder is an independent chapter with stable curriculum metadata and browser enumeration', () => {
  const chapter = Core.getChapter('remainder');
  assert.equal(chapter.title, '除法与余数');
  assert.equal(chapter.categoryId, 'operations');
  assert.equal(chapter.curriculumOrder, 45);
  assert.ok(chapter.keywords.includes('余数'));
  assert.ok(chapter.keywords.includes('整除'));
  assert.equal(chapter.generator, undefined);
  const source = fs.readFileSync(require.resolve('../src/chapters/remainder.js'), 'utf8');
  const context = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/core.js'), 'utf8'), context);
  vm.runInNewContext(source, context);
  assert.equal(context.NumberForestCore.createTask('remainder').answer, 2);
  assert.equal(context.NumberForestRemainder.enumerateTasks().length, 63);
  assert.throws(() => vm.runInNewContext(source, {}), /Load NumberForestCore/);
});

test('ten activities progress through remaining objects, zero, no full bag, quotient, rules and reconstruction', () => {
  const tasks = Array.from({ length: 10 }, (_, round) => Core.createTask('remainder', { round, random: () => 0 }));
  assert.deepEqual(tasks.map(t => t.model.mode), ['guide', 'exact', 'small', 'quotient', 'equation', 'valid', 'grow', 'total', 'maximum', 'mixed']);
  assert.deepEqual(tasks.map(t => t.kind), ['remainder-pack', 'remainder-pack', 'remainder-pack', 'remainder-quotient', 'remainder-equation', 'remainder-valid', 'remainder-grow', 'remainder-total', 'remainder-valid', 'remainder-pack']);
  assert.deepEqual([tasks[0].model.total, tasks[0].model.perGroup, tasks[0].model.groups, tasks[0].answer], [8, 3, 2, 2]);
  assert.equal(tasks[1].answer, 0);
  assert.match(tasks[1].success, /一颗也没有剩下，余数是 0/);
  assert.equal(tasks[2].model.groups, 0);
  assert.equal(tasks[2].answer, tasks[2].model.total);
  assert.match(tasks[2].success, /不够装满一袋/);
  assert.equal(tasks[3].answer, tasks[3].model.groups);
  assert.equal(tasks[3].unit, '袋');
  assert.match(tasks[3].instruction, /不是剩下的颗数/);
  assert.equal(tasks[7].answer, tasks[7].model.total);
  assert.equal(tasks[7].unit, '颗');
});

test('every finite variant satisfies Euclidean division and uses the correct target quantity', () => {
  const tasks = Remainder.enumerateTasks();
  const coverage = { zeroRemainder: false, zeroGroups: false, zeroTotal: false, total20: false, divisor2: false, divisor5: false, maximumRemainder: false };
  for (const t of tasks) {
    const m = t.model;
    assert.equal(t.chapterId, 'remainder');
    assert.ok(Number.isInteger(m.total) && m.total >= 0 && m.total <= 20);
    assert.ok(Number.isInteger(m.perGroup) && m.perGroup >= 2 && m.perGroup <= 5);
    assert.equal(m.groups, Math.floor(m.total / m.perGroup));
    assert.equal(m.remainder, m.total % m.perGroup);
    assert.equal(m.total, m.perGroup * m.groups + m.remainder);
    assert.ok(m.remainder >= 0 && m.remainder < m.perGroup);
    const expectedAnswer = m.mode === 'quotient' ? m.groups : m.mode === 'total' ? m.total : m.remainder;
    assert.equal(t.answer, expectedAnswer);
    assert.equal(Core.checkAnswer(t, expectedAnswer), true);
    assert.equal(Core.checkAnswer(t, expectedAnswer + 1), false);
    assert.equal(Core.checkAnswer(t, String(expectedAnswer)), false);
    assert.equal(Core.answerText(t, expectedAnswer), String(expectedAnswer));
    assert.equal(t.relations[0], `${m.total} ÷ ${m.perGroup} = ${m.groups} …… ${m.remainder}`);
    assert.equal(t.relations[1], `${m.perGroup} × ${m.groups} + ${m.remainder} = ${m.total}`);
    assert.equal(t.relations[2], `0 ≤ ${m.remainder} < ${m.perGroup}`);
    for (const key of ['prompt', 'instruction', 'hint', 'success', 'answerLabel']) assert.ok(typeof t[key] === 'string' && t[key].trim(), key);
    assert.equal(t.practice.explanation, t.success);
    assert.ok(t.practice.title);
    assert.equal(t.choices.length, 4);
    assert.equal(new Set(t.choices.map(c => c.value)).size, 4);
    assert.equal(t.choices.filter(c => c.value === t.answer).length, 1);
    for (const c of t.choices) {
      assert.ok(Number.isSafeInteger(c.value) && c.value >= 0 && c.value <= t.maxAnswer);
      assert.equal(c.label, String(c.value), 'no hidden encoding or unit in formula substitution');
    }
    coverage.zeroRemainder ||= m.remainder === 0;
    coverage.zeroGroups ||= m.groups === 0 && m.total > 0;
    coverage.zeroTotal ||= m.total === 0;
    coverage.total20 ||= m.total === 20;
    coverage.divisor2 ||= m.perGroup === 2;
    coverage.divisor5 ||= m.perGroup === 5;
    coverage.maximumRemainder ||= m.remainder === m.perGroup - 1;
  }
  assert.ok(Object.values(coverage).every(Boolean), JSON.stringify(coverage));
});

test('rule questions distinguish a possible remainder from the largest possible remainder', () => {
  for (const t of Remainder.enumerateTasks().filter(t => t.model.mode === 'valid')) {
    assert.equal(t.choices.filter(c => c.value < t.model.perGroup).length, 1);
    assert.ok(t.answer < t.model.perGroup);
    assert.match(t.prompt, /哪个数可能/);
    assert.doesNotMatch(t.prompt, /一共有|有 \d+ 颗松果/);
    assert.match(t.hint, /够装满一袋/);
    assert.match(t.instruction, /可以是零/);
    assert.match(t.instruction, /比每袋的颗数少/);
    assert.equal(t.practice.tokens[1].text, '<');
    assert.equal(t.practice.tokens[2].text, String(t.model.perGroup));
  }
  for (const t of Remainder.enumerateTasks().filter(t => t.model.mode === 'maximum')) {
    assert.equal(t.answer, t.model.perGroup - 1);
    assert.match(t.prompt, /最多/);
    assert.match(t.success, /应该再装一袋/);
    assert.equal(t.practice.tokens[0].target, true);
    assert.equal(t.practice.tokens[2].text, '1');
    assert.equal(t.practice.tokens[4].text, String(t.model.perGroup));
  }
});

test('adding one to the largest remainder makes a new whole bag without losing any objects', () => {
  for (const t of Remainder.enumerateTasks().filter(t => t.model.mode === 'grow')) {
    const m = t.model;
    assert.equal(m.previousTotal + m.addition, m.total);
    assert.equal(m.addition, 1);
    assert.equal(m.previousRemainder, m.perGroup - 1);
    assert.equal(m.previousGroups, Math.floor(m.previousTotal / m.perGroup));
    assert.equal(m.previousTotal, m.previousGroups * m.perGroup + m.previousRemainder);
    assert.equal(m.groups, m.previousGroups + 1);
    assert.equal(m.remainder, 0);
    assert.equal(t.answer, 0);
    assert.match(t.success, /正好再装满一袋/);
  }
});

test('formula target remains unknown or an unverified draft until checking, for every answer meaning', () => {
  for (const t of Remainder.enumerateTasks()) {
    const targets = t.practice.tokens.filter(part => part.target);
    assert.equal(targets.length, 1);
    assert.equal(targets[0].text, undefined);
    for (const part of t.practice.tokens) {
      assert.ok(['a', 'b', 'neutral', 'operator', 'result'].includes(part.role));
      if (!part.target) assert.equal(typeof part.text, 'string');
    }
    const unsolved = Formulas.describe(t).rows[0].tokens.filter(part => part.unknown);
    assert.equal(unsolved.length, 1);
    assert.equal(unsolved[0].text, '?');
    const wrong = t.choices.find(c => c.value !== t.answer).value;
    const preview = Formulas.describe(t, { selected: wrong }).rows[0].tokens.filter(part => part.unknown);
    assert.equal(preview.length, 1);
    assert.equal(preview[0].text, String(wrong));
    assert.equal(preview[0].preview, true);
    const solved = Formulas.describe(t, { selected: wrong, solved: true }).rows[0].tokens;
    assert.equal(solved.filter(part => part.unknown).length, 0);
    assert.equal(solved[t.practice.tokens.findIndex(part => part.target)].text, String(t.answer));
    if (t.model.mode === 'total') {
      assert.equal(t.practice.tokens[0].text, String(t.model.perGroup));
      assert.equal(t.practice.tokens[2].text, String(t.model.groups));
      assert.equal(t.practice.tokens[4].text, String(t.model.remainder));
    }
  }
});

test('finite enumeration covers every reachable branch exactly and returns independent task objects', () => {
  const all = Remainder.enumerateTasks();
  assert.deepEqual(Remainder.variantCounts, [1, 1, 4, 8, 8, 14, 7, 8, 4, 8]);
  assert.equal(all.length, Remainder.variantCounts.reduce((a, b) => a + b, 0));
  const expected = new Set(all.map(t => JSON.stringify(t)));
  assert.equal(expected.size, 63);
  for (let stage = 0; stage < 10; stage++) {
    const count = Remainder.variantCounts[stage];
    for (let index = 0; index < count; index++) {
      for (const fraction of [0.01, 0.5, 0.99]) {
        const task = Core.createTask('remainder', { round: stage, random: () => (index + fraction) / count });
        assert.ok(expected.has(JSON.stringify(task)));
      }
    }
  }
  all[0].model.total = 999;
  all[0].practice.tokens[0].text = 'changed';
  all[0].choices[0].label = 'changed';
  const fresh = Core.createTask('remainder', { random: () => 0 });
  assert.equal(fresh.model.total, 8);
  assert.equal(fresh.practice.tokens[0].text, '8');
  assert.ok(fresh.choices.every(c => c.label === String(c.value)));
});

test('saved round and seed recreate the task without ambient randomness or time', () => {
  for (let seed = 0; seed < 100; seed++) {
    for (let round = 0; round < 10; round++) {
      const task = Core.createTask('remainder', { round, random: rng(seed) });
      assert.deepEqual(Core.createTask('remainder', { round, random: rng(seed) }), task);
      assert.deepEqual(Core.createTask('remainder', { round: round + 10, random: rng(seed) }), task);
    }
  }
});

test('every wrong option explains the actual question quantity with its proper unit and unchanged givens', () => {
  for (const task of Remainder.enumerateTasks()) {
    const before = JSON.stringify(task);
    const good = Feedback.describe(task, task.answer);
    assert.equal(good.correct, true);
    assert.equal(good.target, task.answer);
    assert.equal(good.unit, task.model.mode === 'quotient' ? '袋' : '颗');
    for (const choice of task.choices.filter(c => c.value !== task.answer)) {
      const wrong = Feedback.describe(task, choice.value);
      assert.equal(wrong.correct, false);
      assert.equal(wrong.selected, choice.value);
      assert.equal(wrong.target, task.answer);
      assert.equal(wrong.unit, task.unit);
      assert.ok(wrong.message.includes(task.practice.explanation), 'the immediate feedback must explain the current division, not a generic amount correction');
      assert.match(wrong.message, new RegExp(String(choice.value)));
      assert.equal(wrong.model.total, task.model.total);
      assert.equal(wrong.model.perGroup, task.model.perGroup);
      assert.equal(wrong.model.groups, task.model.groups);
      assert.equal(wrong.model.remainder, task.model.remainder);
      if (task.model.mode === 'valid' || task.model.mode === 'maximum') {
        assert.match(wrong.message, /余数/);
        assert.match(wrong.message, /小于/);
      } else if (task.model.mode === 'total') {
        assert.match(wrong.message, /再加剩下的/);
        assert.match(wrong.message, /一共有/);
      } else {
        assert.match(wrong.message, /余数/);
        assert.match(wrong.message, /不够|没有剩下/);
      }
      // Describing the wrong answer is not an answer edit or an outcome reset.
      assert.equal(JSON.stringify(task), before);
    }
    assert.equal(Feedback.describe(task, undefined).correct, false);
  }
});

test('packing demonstration conserves every object and keeps rule examples and inverse answers hidden initially', () => {
  for (const task of Remainder.enumerateTasks()) {
    const m = task.model;
    const before = JSON.stringify(task);
    for (let step = 0; step <= m.groups + 1; step++) {
      const html = render(task, { local: { remainderStep: step } });
      const ruleInitial = m.mode === 'valid' || m.mode === 'maximum';
      assert.equal((html.match(/class="test-counted-acorn"/g) || []).length, ruleInitial ? 0 : m.total,
        `${m.mode} step${step}: packed and loose objects must sum to the same model total`);
      if (ruleInitial) {
        assert.doesNotMatch(html, /remainder-workbench|remainder-discovery|data-remainder-group=/);
        assert.match(html, /放入一颗/);
        assert.doesNotMatch(html, /摆一个例子/);
        const trial = render(task, { hinted: true, local: { remainderTrial: 1 } });
        assert.equal((trial.match(/class="test-counted-acorn"/g) || []).length, 1);
        assert.doesNotMatch(trial, /remainder-discovery/);
      }
      if (step === 0 && m.mode === 'total') {
        // Inverse givens are whole bags and the remainder; the total is still
        // a countable unknown until an answer check.
        const initial = render(task);
        assert.ok(initial.includes(escape(`${m.perGroup} × ${m.groups} + ${m.remainder} = ?`)));
        assert.ok(!initial.includes(escape(`${m.perGroup} × ${m.groups} + ${m.remainder} = ${m.total}`)));
      }
      if (m.mode !== 'total') assert.doesNotMatch(html, /remainder-discovery/);
      if (!ruleInitial && step === m.groups + 1) {
        assert.equal((html.match(/data-remainder-group=/g) || []).length, m.groups);
        if (m.mode !== 'total' && m.mode !== 'quotient') {
          assert.match(html, /role="group" aria-label="待装的松果，可以逐颗数"/);
          assert.equal((html.match(/aria-label="一颗松果"/g)||[]).length,m.remainder);
        }
      }
      assert.equal(JSON.stringify(task), before);
    }
  }
});

test('first wrong feedback reveals the correct model while remaining visibly unconfirmed until a valid correction', () => {
  for (const task of Remainder.enumerateTasks()) {
    const m = task.model;
    const wrong = render(task, { checked: true, local: { remainderStep: 0 } });
    assert.equal((wrong.match(/class="test-counted-acorn"/g) || []).length, m.total);
    assert.equal((wrong.match(/data-remainder-group=/g) || []).length, m.groups);
    assert.match(wrong, /remainder-discovery/);
    assert.doesNotMatch(wrong, /remainder-discovery is-checked/);
    assert.match(wrong, /还要检查答案/);
    const corrected = render(task, { checked: true, solved: true, local: { remainderStep: 0 } });
    assert.equal((corrected.match(/class="test-counted-acorn"/g) || []).length, m.total);
    assert.match(corrected, /remainder-discovery is-checked/);
    assert.match(corrected, /已经检查的关系/);
  }
});
