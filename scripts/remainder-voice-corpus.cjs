'use strict';
// Exhaust the real remainder generator; keep this independent from the accepted
// 790 + 561 teacher recordings and the two character dictionaries.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const Narration = require('../src/narration.js');
const normalizeText = text => text.replace(/\s+/g, '').replace(/[！!？?]/g, '。');
const sha = source => crypto.createHash('sha256').update(source).digest('hex');

function integerWords(value) {
  if (!Number.isInteger(value) || value < 0 || value >= 100) throw new RangeError('Unsupported remainder narration integer: ' + value);
  const digits = '零一二三四五六七八九';
  return value < 10 ? digits[value] : (value >= 20 ? digits[Math.floor(value / 10)] : '') + '十' + (value % 10 ? digits[value % 10] : '');
}

function spokenText(text) {
  if (typeof text !== 'string' || !text.trim()) throw new TypeError('An explicit nonempty remainder phrase is required.');
  // Six remainder dots belong to a division equation, never a sentence pause.
  let result = text.replace(/\s+/g, '').replace(/(\d+)……(?=\d)/g, '$1余')
    .replace(/÷/g, '除以').replace(/×/g, '乘').replace(/\+/g, '加上').replace(/=/g, '等于')
    .replace(/(?<![\d第])2(?=[颗个篮袋格步张对条位人只盒])/g, '两')
    .replace(/\d+/g, number => integerWords(Number(number)));
  if (/[0-9+−=÷×…℃]/.test(result)) throw new Error('Unconverted remainder mathematical notation: ' + text);
  return result;
}

function enumerateTasks(onTask, options = {}) {
  const directory = options.root || path.join(__dirname, '..');
  const filename = 'src/chapters/remainder.js';
  const source = fs.readFileSync(path.join(directory, filename), 'utf8');
  let definition;
  const noRandom = () => { throw new Error('Remainder narration must enumerate every random branch.'); };
  const safeMath = Object.create(Math); safeMath.random = noRandom;
  const sandbox = vm.createContext({ Math: safeMath, NumberForestCore: { registerChapter(entry) {
    if (definition || entry.id !== 'remainder') throw new Error('Unexpected remainder chapter registration.');
    definition = entry;
  } } });
  vm.runInContext(source, sandbox, { filename, timeout: 1000 });
  if (typeof definition?.generator !== 'function') throw new Error('Remainder chapter did not register its generator.');
  const rounds = [];
  for (let round = 0; round < 10; round++) {
    let cases = 0;
    const prompts = new Set();
    function explore(prefix) {
      let cursor = 0;
      const context = { round, random: noRandom, integer(min, max) {
        if (!Number.isInteger(min) || !Number.isInteger(max) || min > max || max - min > 1000) throw new Error('Unbounded remainder integer branch.');
        if (cursor === prefix.length) throw { remainderVoiceBranch: true, min, max };
        const value = prefix[cursor++];
        if (value < min || value > max) throw new Error('Remainder random branch changed.');
        return value;
      } };
      let task;
      try { task = definition.generator(context); }
      catch (error) {
        if (!error.remainderVoiceBranch) throw error;
        for (let value = error.min; value <= error.max; value++) explore(prefix.concat(value));
        return;
      }
      if (cursor !== prefix.length) throw new Error('Unused remainder enumeration branch.');
      task.chapterId = 'remainder';
      cases++; prompts.add(normalizeText(task.prompt));
      onTask(task, { chapter: 'remainder', round });
    }
    explore([]);
    rounds.push({ round, randomPaths: cases, uniquePrompts: prompts.size });
  }
  return { sourceSHA256: { [filename]: sha(source) }, chapters: [{ chapter: 'remainder', rounds }] };
}

function enumerateCorpus(options = {}) {
  const rows = new Map();
  const fieldSets = { prompt: new Set(), hint: new Set(), instruction: new Set() };
  const enumeration = enumerateTasks(task => {
    for (const field of ['prompt', 'hint', 'instruction']) {
      const plan = (field === 'prompt' ? Narration.question : Narration[field])(task);
      // Ordinary remainder questions are complete utterances, not digit clips.
      if (plan.length !== 1 || plan[0] !== task[field]) throw new Error('Incomplete or composed remainder ' + field + ': ' + task.prompt);
      for (const text of plan) {
        const key = normalizeText(text), spoken = spokenText(text);
        fieldSets[field].add(key);
        const previous = rows.get(key);
        if (previous && previous.spoken !== spoken) throw new Error('Ambiguous remainder pronunciation: ' + key);
        if (!previous) rows.set(key, { key, text, spoken, kind: field, chapters: ['remainder'] });
      }
    }
  }, options);
  const result = [...rows.values()].sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  const byKind = {};
  for (const row of result) byKind[row.kind] = (byKind[row.kind] || 0) + 1;
  const narrationSource = fs.readFileSync(path.join(options.root || path.join(__dirname, '..'), 'src/narration.js'));
  return { schema: 1,
    scope: 'All reachable remainder question, hint and instruction plans, each a complete utterance. No answers, success or explanations appended to question narration.',
    ...enumeration,
    sourceSHA256: { ...enumeration.sourceSHA256, 'src/narration.js': sha(narrationSource), 'scripts/remainder-voice-corpus.cjs': sha(fs.readFileSync(__filename)) },
    counts: { rows: result.length, byKind, fields: Object.fromEntries(Object.entries(fieldSets).map(([field, values]) => [field, values.size])) },
    rows: result };
}

module.exports = { enumerateCorpus, enumerateTasks, spokenText, normalizeText };
if (require.main === module) process.stdout.write(JSON.stringify(enumerateCorpus(), null, 2) + '\n');
