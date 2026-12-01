'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Narration = require('../src/narration.js');
const { enumerateCorpus, enumerateTasks, spokenText, normalizeText } = require('../scripts/practice-voice-corpus.cjs');
const corpus = enumerateCorpus();
const dictionary = new Map(corpus.rows.map(row => [row.key, row]));
const code = (originalCode, oddDelta = -1, evenDelta = 2) => ({ kind: 'parity-code', model: { originalCode, oddDelta, evenDelta } });

test('narration is a DOM-free classic script and leaves ordinary task text intact', () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/narration.js'), 'utf8'), context);
  const task = Object.freeze({ prompt: '3 + (−2) 等于几？', hint: '加上负数，向左走。', instruction: '看清负号。', kind: 'negative-operation' });
  assert.deepEqual(Narration.question(task), [task.prompt]);
  assert.deepEqual(Narration.hint(task), [task.hint]);
  assert.deepEqual(Narration.instruction(task), [task.instruction]);
  assert.deepEqual(JSON.parse(JSON.stringify(context.NumberForestNarration.question(task))), [task.prompt]);
  for (const invalid of [null, undefined, {}, { prompt: '' }, { prompt: 5 }]) assert.deepEqual(Narration.question(invalid), []);
});

test('password questions retain leading zeroes, repeated digits and original order without reading the answer', () => {
  const task = code('00209');
  task.model.correctCode = '22428'; // The question must not read this field.
  task.answer = 22428;
  const before = JSON.stringify(task);
  const parts = Narration.question(task);
  assert.equal(parts.length, 7);
  assert.equal(parts[0], '请看原密码，我们从左到右读。');
  assert.deepEqual(parts.slice(1, -1), ['零。', '零。', '二。', '零。', '九。']);
  assert.match(parts.at(-1), /奇数，就减一；如果是偶数，就加二/);
  assert.equal(JSON.stringify(task), before);
  assert.ok(!parts.join('').includes('22428'));
  for (const [odd, even, original, expected] of [
    [2, -1, '12345', /奇数，就加二；如果是偶数，就减一/],
    [1, -2, '2222', /奇数，就加一；如果是偶数，就减二/],
    [-1, 2, '00000', /奇数，就减一；如果是偶数，就加二/],
    [-2, 1, '99999', /奇数，就减二；如果是偶数，就加一/]
  ]) assert.match(Narration.question(code(original, odd, even)).at(-1), expected);
});

test('invalid password models reject the entire question, never a truncated sequence', () => {
  for (const task of [
    { kind: 'parity-code' }, code(12345), code('123'), code('123456'), code('12 34'), code('１２３４'), code('12a4'),
    code('1234', '2', -1), code('1234', 0, 0), code('88888', -1, 2),
    { ...code('00000'), codeLength: 4 }, { ...code('00000'), model: { ...code('00000').model, digits: [0, 0, 0, 0, 1] } }
  ]) {
    task.hint = 'A partial task must not be read.';
    assert.deepEqual(Narration.question(task), []);
    assert.deepEqual(Narration.hint(task), []);
  }
});

test('every real integer branch has all question, hint and optional instruction clips', () => {
  const seenPasswords = new Set();
  let count = 0;
  const result = enumerateTasks(task => {
    count++;
    const question = Narration.question(task);
    assert.ok(question.length);
    for (const part of question.concat(Narration.hint(task), Narration.instruction(task))) {
      const row = dictionary.get(normalizeText(part));
      assert.ok(row, 'Missing clip: ' + part);
      assert.ok(row.chapters.includes(task.chapterId));
    }
    if (task.kind === 'parity-code') {
      seenPasswords.add(task.prompt);
      assert.equal(question.length, task.codeLength + 2);
      assert.deepEqual(question.slice(1, -1), [...task.model.originalCode].map(d => '零一二三四五六七八九'[Number(d)] + '。'));
    } else assert.deepEqual(question, [task.prompt]);
  });
  assert.equal(count, 73665);
  assert.equal(seenPasswords.size, 70219);
  assert.equal(result.chapters.length, 4);
});

test('the finite overlay has 561 unique normalized keys, with complete prompt and hint coverage', () => {
  assert.equal(corpus.rows.length, 561);
  assert.equal(dictionary.size, 561);
  assert.deepEqual(corpus.counts.byKind, { prompt: 447, 'code-digit': 10, instruction: 13, hint: 86, 'code-opening': 1, 'code-rule': 4 });
  assert.deepEqual(corpus.counts.chapters, {
    decimal: { prompt: 296, hint: 7, instruction: 4, segments: 0 },
    negative: { prompt: 43, hint: 15, instruction: 4, segments: 0 },
    'negative-operations': { prompt: 70, hint: 42, instruction: 2, segments: 0 },
    parity: { prompt: 70257, hint: 22, instruction: 3, segments: 15 }
  });
  for (const row of corpus.rows) {
    assert.equal(row.key, normalizeText(row.text));
    assert.ok(row.spoken.length > 0);
    assert.doesNotMatch(row.spoken, /[0-9+−=℃]/);
    assert.ok(!['success', 'explanation'].includes(row.kind));
  }
});

test('pronunciation preserves decimal fractions, signs, subtraction and temperatures', () => {
  const spoken = text => dictionary.get(normalizeText(text))?.spoken;
  assert.equal(spoken('0.1 和 1.0，哪个小数更大？'), '零点一和一点零，哪个小数更大？');
  assert.equal(spoken('3 − (−2) 等于几？'), '三减去负二等于几？');
  assert.equal(spoken('(−1) + (−2) 等于几？'), '负一加上负二等于几？');
  assert.equal(spoken('气温比 0℃ 低 2℃，应该记作多少℃？'), '气温比零摄氏度低二摄氏度，应该记作多少摄氏度？');
  assert.equal(spoken('−2 和 0，哪个数更小？'), '负二和零，哪个数更小？');
  const subtractionHint = corpus.rows.find(row => row.kind === 'hint' && row.text.startsWith('减去 (−2)'));
  assert.match(subtractionHint.spoken, /减去负二，就是拿走两张负一卡/);
  assert.match(subtractionHint.spoken, /正一和负一的零对/);
});

test('count words use 两 but positions and password digits keep 二', () => {
  const steps = corpus.rows.find(row => row.text === '从 0 出发，向左走 2 步，最后停在哪个数？');
  assert.equal(steps.spoken, '从零出发，向左走两步，最后停在哪个数？');
  const pair = dictionary.get(normalizeText('2 颗松果，两两配对后，是奇数还是偶数？'));
  assert.equal(pair.spoken, '两颗松果，两两配对后，是奇数还是偶数？');
  assert.equal(dictionary.get('二。').spoken, '二。');
  assert.equal(spokenText('第 2 位走 2 步。', { chapterId: 'negative', kind: 'negative-steps' }, 'hint'), '第二位走两步。');
  const decimal = { chapterId: 'decimal', kind: 'decimal-tenths' };
  assert.equal(spokenText('分成 10 小格，已有 10 个小格，再涂 2 小格。', decimal, 'instruction'), '分成十个小格，已有十个小格，再涂两个小格。');
});

test('the new overlay does not replace any accepted original narration key', () => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(require.resolve('../assets/voice/manifest.js'), 'utf8'), sandbox);
  const original = sandbox.window.NumberForestVoiceClips;
  assert.equal(Object.keys(original).length, 790);
  for (const row of corpus.rows) assert.ok(!original[row.key], 'Unexpected overlap: ' + row.key);
});
