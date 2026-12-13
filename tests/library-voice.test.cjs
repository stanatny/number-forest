const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const corpus = require('../scripts/library-voice-corpus.cjs');
const root = path.resolve(__dirname, '..');

test('every book page, poem line and character introduction has its assigned, transcribed local voice', () => {
  const ctx = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/library/voice-map.js'), 'utf8'), ctx);
  const evidence = JSON.parse(fs.readFileSync(path.join(root, 'assets/library/voice-generation.json'), 'utf8'));
  const expected = new Set(corpus().map(pair => JSON.stringify(pair)));
  const files = new Set();
  for (const [role, entries] of Object.entries(ctx.ReadingLibraryVoices)) {
    for (const [line, url] of Object.entries(entries)) {
      assert.ok(expected.delete(JSON.stringify([role, line])), line);
      const rec = evidence.clips[role][line];
      assert.match(url, /^assets\/library\/voice\/[\da-f]{24}\.mp3$/);
      const sha = createHash('sha256').update(fs.readFileSync(path.join(root, url))).digest('hex');
      assert.equal(sha, rec.sha256);
      assert.equal(path.basename(url), sha.slice(0, 24) + '.mp3');
      assert.ok(rec.seconds > .2 && rec.codecTokens > 0 && rec.senseVoice.trim());
      if (rec.similarity < .999) assert.ok(rec.whisper.trim() || rec.secondSimilarity === 0);
      assert.equal(rec.playerRate, {fanfan:.84, paopao:.75, lili:.9, songsong:.9, glow:.9, teacher:1, momo:.9, shasha:.9}[role]);
      files.add(path.basename(url));
    }
  }
  assert.deepEqual([...expected], []);
  assert.deepEqual(new Set(fs.readdirSync(path.join(root, 'assets/library/voice'))), files);
  assert.equal(evidence.profiles.fanfan.companion.locale, 'en-GB');
  assert.equal(evidence.profiles.paopao.companion.locale, 'en-US');
  for (const [role, name] of Object.entries({lili: 'Lili', songsong: 'Songsong', glow: 'Glow'})) {
    const actor = evidence.profiles[role].companion;
    assert.equal(actor.name, name);
    assert.equal(actor.subject, 'english');
    assert.match(actor.locale, /^en-(GB|US)$/);
    assert.ok(Object.keys(evidence.clips[role]).length > 0);
  }
  assert.equal(evidence.profiles.teacher.speaker, 'Serena');
});

test('tone evidence belongs to installed poem recordings, including both 月 and the corrected 曲 and 宾', () => {
  const evidence = JSON.parse(fs.readFileSync(path.join(root, 'assets/library/voice-generation.json'), 'utf8'));
  const tone = JSON.parse(fs.readFileSync(path.join(root, 'assets/library/poetry-pronunciation.json'), 'utf8')).lines;
  for (const [phrase, row] of Object.entries(tone)) {
    assert.equal(row.sha256, evidence.clips.teacher[phrase].sha256, phrase);
  }
  assert.match(tone['曲项向天歌。'].recognized, /^qu1 xiang4/);
  assert.match(tone['唐，骆宾王。'].recognized, /luo4 bin1 wang2/);
  for (const phrase of ['床前明月光，', '举头望明月，']) assert.match(tone[phrase].recognized, /ming2 yue4/);
  assert.match(tone['为有暗香来。'].recognized, /^wei4 you3/);
});
