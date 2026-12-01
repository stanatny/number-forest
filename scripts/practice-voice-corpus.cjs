'use strict';
// Exhaust the actual four extension generators. This separate overlay leaves
// the accepted original corpus, text normalizer and generation profiles intact.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const Narration = require('../src/narration.js');
const CHAPTERS = ['decimal', 'negative', 'negative-operations', 'parity'];
const normalizeText = text => text.replace(/\s+/g, '').replace(/[！!？?]/g, '。');

function integerWords(value) {
  if (!Number.isInteger(value) || value < 0 || value >= 100) throw new RangeError('Unsupported spoken integer: ' + value);
  const digits = '零一二三四五六七八九';
  return value < 10 ? digits[value] : (value >= 20 ? digits[Math.floor(value / 10)] : '') + '十' + (value % 10 ? digits[value % 10] : '');
}
function signedWords(value) { return (value < 0 ? '负' : '') + integerWords(Math.abs(value)); }

function spokenText(text, task, field) {
  if (!task || !CHAPTERS.includes(task.chapterId)) throw new TypeError('A supported task is required for spoken text.');
  // The operation model disambiguates binary subtraction from a signed operand.
  if (field === 'prompt' && task.kind === 'negative-operation') {
    const m = task.model;
    const expression = signedWords(m.start) + (m.operator === '+' ? '加上' : '减去') + signedWords(m.operand) + '等于几？';
    return m.mode === 'temperature' ? '现在是' + signedWords(m.start) + '摄氏度，温度变化了' + signedWords(m.operand) + '摄氏度。' + expression : expression;
  }
  let result = text.replace(/\s+/g, '').replace(/(\d+)小格/g, '$1个小格');
  if (task.chapterId === 'decimal') {
    result = result.replace(/(\d+)\.(\d+)/g, (_, whole, fraction) => integerWords(Number(whole)) + '点' + [...fraction].map(d => integerWords(Number(d))).join(''));
  }
  if (task.chapterId === 'negative' || task.chapterId === 'negative-operations') {
    // Prompts/hints/instructions in these chapters contain signed values, not
    // unsigned subtraction expressions (the sole exception is handled above).
    result = result.replace(/负号“−”/g, '负号')
      .replace(/\(−(\d+)\)/g, (_, n) => '负' + integerWords(Number(n)))
      .replace(/\+1/g, '正一').replace(/−(\d+)/g, (_, n) => '负' + integerWords(Number(n)));
  } else if (task.chapterId === 'parity') {
    result = result.replace(/\+/g, '加上').replace(/−/g, '减去');
  }
  result = result.replace(/℃/g, '摄氏度').replace(/=/g, '等于')
    .replace(/(?<![\d第])2(?=[颗个篮袋格步张对条位])/g, '两')
    .replace(/\d+/g, n => integerWords(Number(n)));
  if (/[0-9+−=℃]/.test(result)) throw new Error('Unconverted mathematical notation: ' + text);
  return result;
}

function enumerateTasks(onTask, options = {}) {
  const directory = options.root || path.join(__dirname, '..');
  const definitions = new Map();
  const sourceSHA256 = {};
  const noRandom = () => { throw new Error('Unenumerated random source in narration corpus.'); };
  const safeMath = Object.create(Math); safeMath.random = noRandom;
  const sandbox = vm.createContext({ Math: safeMath, NumberForestCore: { registerChapter(definition) {
    if (definitions.has(definition.id)) throw new Error('Duplicate chapter');
    definitions.set(definition.id, definition);
  } } });
  for (const id of CHAPTERS) {
    const filename = 'src/chapters/' + id + '.js';
    const source = fs.readFileSync(path.join(directory, filename), 'utf8');
    sourceSHA256[filename] = crypto.createHash('sha256').update(source).digest('hex');
    vm.runInContext(source, sandbox, { filename, timeout: 1000 });
  }
  const stats = [];
  for (const id of CHAPTERS) {
    const generator = definitions.get(id)?.generator;
    if (typeof generator !== 'function') throw new Error('Chapter did not register: ' + id);
    const rounds = [];
    for (let round = 0; round < 10; round++) {
      let cases = 0;
      const prompts = new Set();
      function explore(prefix) {
        let cursor = 0;
        const context = { round, random: noRandom, integer(min, max) {
          if (!Number.isInteger(min) || !Number.isInteger(max) || min > max || max - min > 1000) throw new Error('Invalid integer range: ' + id);
          if (cursor === prefix.length) throw { narrationBranch: true, min, max };
          const value = prefix[cursor++];
          if (value < min || value > max) throw new Error('Changed integer branch: ' + id);
          return value;
        } };
        let task;
        try { task = generator(context); }
        catch (error) {
          if (!error.narrationBranch) throw error;
          for (let value = error.min; value <= error.max; value++) explore(prefix.concat(value));
          return;
        }
        task.chapterId = id;
        cases++; prompts.add(normalizeText(task.prompt));
        onTask(task, { chapter: id, round });
      }
      explore([]);
      rounds.push({ round, randomPaths: cases, uniquePrompts: prompts.size });
    }
    stats.push({ chapter: id, rounds });
  }
  return { sourceSHA256, chapters: stats };
}

function enumerateCorpus(options = {}) {
  const rows = new Map();
  const fieldSets = Object.fromEntries(CHAPTERS.map(id => [id, { prompt: new Set(), hint: new Set(), instruction: new Set(), segments: new Set() }]));
  function add(text, spoken, kind, chapter) {
    const key = normalizeText(text);
    let row = rows.get(key);
    if (row && row.spoken !== spoken) throw new Error('Same lookup key has different pronunciations: ' + text);
    if (!row) { row = { key, text, spoken, kind, chapters: [] }; rows.set(key, row); }
    if (!row.chapters.includes(chapter)) row.chapters.push(chapter);
  }
  const enumeration = enumerateTasks(task => {
    const question = Narration.question(task);
    if (!question.length) throw new Error('A reachable task has no complete question: ' + task.prompt);
    const isCode = task.kind === 'parity-code';
    fieldSets[task.chapterId].prompt.add(normalizeText(task.prompt));
    question.forEach((text, index) => {
      if (isCode) {
        fieldSets[task.chapterId].segments.add(normalizeText(text));
        add(text, text, index === 0 ? 'code-opening' : index === question.length - 1 ? 'code-rule' : 'code-digit', task.chapterId);
      } else add(text, spokenText(text, task, 'prompt'), 'prompt', task.chapterId);
    });
    for (const field of ['hint', 'instruction']) for (const text of Narration[field](task)) {
      fieldSets[task.chapterId][field].add(normalizeText(text));
      add(text, spokenText(text, task, field), field, task.chapterId);
    }
  }, options);
  const result = [...rows.values()].sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  const byKind = {};
  result.forEach(row => { byKind[row.kind] = (byKind[row.kind] || 0) + 1; row.chapters.sort(); });
  return {
    schema: 1,
    scope: 'All reachable question and hint phrases for the four extension chapters, plus optional instructions. Only passwords use composed phrases; no success/explanation corpus.',
    ...enumeration,
    counts: { rows: result.length, byKind, chapters: Object.fromEntries(Object.entries(fieldSets).map(([id, fields]) => [id, Object.fromEntries(Object.entries(fields).map(([field, set]) => [field, set.size]))])) },
    rows: result
  };
}

module.exports = { enumerateCorpus, enumerateTasks, spokenText, normalizeText };
if (require.main === module) process.stdout.write(JSON.stringify(enumerateCorpus(), null, 2) + '\n');
