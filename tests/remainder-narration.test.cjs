'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const Narration = require('../src/narration.js');
const { enumerateCorpus, enumerateTasks, spokenText, normalizeText } = require('../scripts/remainder-voice-corpus.cjs');
const corpus = enumerateCorpus();
const rows = new Map(corpus.rows.map(row => [row.key, row]));
function chapterApi() {
  const context = {};
  for (const source of ['../src/core.js', '../src/chapters/remainder.js']) {
    vm.runInNewContext(fs.readFileSync(require.resolve(source), 'utf8'), context, { filename: source });
  }
  return context.NumberForestRemainder;
}

test('remainder narration exhausts all 63 real tasks and agrees with the independent chapter enumerator', () => {
  const actual = [];
  const enumeration = enumerateTasks(task => actual.push(task));
  const api = chapterApi();
  const identity = task => JSON.stringify([task.model.lessonIndex, task.model.variantIndex, task.prompt, task.hint, task.instruction]);
  assert.equal(actual.length, 63);
  assert.deepEqual(enumeration.chapters[0].rounds.map(round => round.randomPaths), [1, 1, 4, 8, 8, 14, 7, 8, 4, 8]);
  assert.deepEqual(actual.map(identity).sort(), Array.from(api.enumerateTasks(), identity).sort());
  for (const task of actual) for (const field of ['prompt', 'hint', 'instruction']) {
    const plan = (field === 'prompt' ? Narration.question : Narration[field])(task);
    assert.deepEqual(plan, [task[field]], 'Ordinary remainder narration must remain a complete utterance.');
    assert.ok(rows.has(normalizeText(plan[0])), 'Missing full phrase: ' + plan[0]);
  }
});

test('remainder corpus has 53 full questions and seven full phrases for each guidance field', () => {
  assert.equal(rows.size, 67);
  assert.deepEqual(corpus.counts.byKind, { instruction: 7, hint: 7, prompt: 53 });
  assert.deepEqual(corpus.counts.fields, { prompt: 53, hint: 7, instruction: 7 });
  assert.equal(JSON.stringify(enumerateCorpus()), JSON.stringify(corpus));
  for (const row of corpus.rows) {
    assert.equal(row.key, normalizeText(row.text));
    assert.equal(row.spoken, spokenText(row.text));
    assert.deepEqual(row.chapters, ['remainder']);
    assert.doesNotMatch(row.spoken, /[0-9+−=÷×…℃]/);
    assert.ok(['prompt', 'hint', 'instruction'].includes(row.kind));
  }
  for (const [filename, sha] of Object.entries(corpus.sourceSHA256)) {
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(require.resolve('../' + filename))).digest('hex'), sha);
  }
});

test('remainder question plans read supplied conditions without appending answers or explanations', () => {
  enumerateTasks(task => {
    const altered = { ...task, answer: 987654321, success: '禁止追加的答案讲解。', practice: { explanation: '禁止追加的解析。' } };
    assert.deepEqual(Narration.question(altered), [task.prompt]);
    assert.doesNotMatch(Narration.question(altered).join(''), /987654321|禁止追加/);
  });
});

test('remainder pronunciation preserves zero, complete totals and the distinction between positions and quantities', () => {
  assert.equal(spokenText('有 0 颗松果，每袋装 2 颗。尽量装满后，还剩几颗？'), '有零颗松果，每袋装两颗。尽量装满后，还剩几颗？');
  assert.equal(spokenText('装满了 2 袋松果，每袋 3 颗，还剩 2 颗。原来一共有几颗？'), '装满了两袋松果，每袋三颗，还剩两颗。原来一共有几颗？');
  assert.equal(spokenText('第 2 袋有 20 颗。'), '第二袋有二十颗。');
  assert.equal(spokenText('8 ÷ 3 = 2 …… 2，3 × 2 + 2 = 8。'), '八除以三等于二余二，三乘二加上二等于八。');
  assert.throws(() => spokenText('100 颗。'), /Unsupported/);
  assert.throws(() => spokenText('余数……'), /Unconverted/);
});

test('the new remainder phrases cannot shadow any of the 1351 accepted teacher phrases', () => {
  const context = { window: {} };
  for (const source of ['../assets/voice/manifest.js', '../assets/narration/voice/manifest.js']) vm.runInNewContext(fs.readFileSync(require.resolve(source), 'utf8'), context);
  const original = context.window.NumberForestVoiceClips;
  const supplemental = context.window.NumberForestNarrationClips;
  assert.equal(Object.keys(original).length, 790);
  assert.equal(Object.keys(supplemental).length, 561);
  for (const row of corpus.rows) assert.ok(!original[row.key] && !supplemental[row.key], 'Unexpected old voice overlap: ' + row.key);
});

test('installed remainder clips cover every complete plan with an independent SHA-bound manifest', () => {
  const context = { window: {} };
  for (const source of ['../assets/voice/manifest.js', '../assets/narration/voice/manifest.js', '../assets/companion/voice/manifest.js']) vm.runInNewContext(fs.readFileSync(require.resolve(source), 'utf8'), context);
  const original = context.window.NumberForestVoiceClips, supplemental = context.window.NumberForestNarrationClips, characters = context.window.NumberForestCharacterVoiceById;
  const filename = require.resolve('../assets/remainder/voice/manifest.js');
  const body = fs.readFileSync(filename, 'utf8');
  vm.runInNewContext(body, context);
  assert.strictEqual(context.window.NumberForestVoiceClips, original);
  assert.strictEqual(context.window.NumberForestNarrationClips, supplemental);
  assert.strictEqual(context.window.NumberForestCharacterVoiceById, characters);
  const manifest = context.window.NumberForestRemainderVoiceClips;
  const generation = require('../assets/remainder/voice/generation.json');
  const checks = require('../assets/remainder/voice/technical-checks.json');
  const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(Object.keys(manifest).length, 67);
  assert.deepEqual(Object.keys(manifest).sort(), [...rows.keys()].sort());
  assert.equal(generation.manifestSha256, hash(body));
  assert.equal(generation.sourceGenerationSha256, hash(fs.readFileSync(require.resolve('../assets/remainder/voice/generation-source.json'))));
  assert.equal(checks.fullPlannedCoverage, true);
  assert.equal(checks.results.length, 67);
  assert.equal(checks.agentListeningPerformed, false);
  for (const [key, url] of Object.entries(manifest)) {
    assert.match(url, /^assets\/remainder\/voice\/serena-practice-[a-f0-9]{20}\.mp3$/);
    const row = generation.clips[key];
    assert.equal(row.spoken, rows.get(key).spoken);
    assert.equal(row.audioSha256, hash(fs.readFileSync(require.resolve('../' + url))));
    assert.equal(row.profile.mode, 'single');
    assert.equal(row.profile.voice, 'Serena');
    assert.equal(row.profile.sampling.seed, 43);
    assert.ok(row.tokens > 0 && row.tokens <= 300 && row.tokens < row.profile.sampling.maxTokens - 1);
    assert.deepEqual(row.decoderCalls, [{ codecTokens: row.tokens, chunkSize: 300, leftContextSize: 25, chunks: 1 }]);
  }
});
