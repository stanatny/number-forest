const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const media = path.join(__dirname, '../assets/languages');
const cast = require('../scripts/language-cast.json');

test('every companion recording matches the current language, script and installed bytes', () => {
  const regions = {fanfan:'en-GB', paopao:'en-US', shasha:'zh-CN', momo:'zh-CN'};
  const expected = new Set();
  for (const subject of ['english', 'chinese']) {
    const manifest = JSON.parse(fs.readFileSync(path.join(media, 'voice-' + subject + '.json')));
    for (const [id, pal] of Object.entries(cast.companions).filter(([, p]) => p.subject === subject)) {
      assert.equal(pal.locale, regions[id]);
      assert.deepEqual(manifest.cast[id], pal);
      const lines = {greeting: pal.greeting, ...cast[subject]};
      for (const [key, text] of Object.entries(lines)) {
        const name = id + '-' + key;
        const clip = manifest.clips[name];
        assert.equal(clip.text, pal[key] || text, name);
        if (subject === 'english') {
          assert.doesNotMatch(clip.text, /\p{Script=Han}/u, name);
          assert.ok(clip.codecTokens > 0 && clip.codecTokens < clip.decodedWithReference, name);
          assert.ok(clip.decodedWithReference <= 300, name);
        }
        const bytes = fs.readFileSync(path.join(media, 'voice', name + '.mp3'));
        assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), clip.sha256, name);
        assert.ok(clip.seconds > .24 && clip.seconds < 12, name);
        expected.add(name + '.mp3');
      }
    }
  }
  const owned = fs.readdirSync(path.join(media, 'voice')).filter(f => /^(?:fanfan|paopao|momo|shasha)-/.test(f));
  assert.deepEqual(new Set(owned), expected);
  for (const id of Object.keys(regions)) assert.equal(fs.existsSync(path.join(media,'voice',id+'.mp3')),false);
});

test('the English bank binds each child to one distinct, original regional voice reference', () => {
  const {cast: roles, engine} = require('../assets/languages/voice-english.json');
  assert.match(engine.model, /Qwen3-TTS.*Base/);
  assert.notEqual(roles.fanfan.reference.sha256, roles.paopao.reference.sha256);
  assert.match(roles.fanfan.instruction, /five-year-old boy.*standard British English/i);
  assert.match(roles.paopao.instruction, /six-year-old girl.*General American English/i);
  for (const role of [roles.fanfan, roles.paopao]) {
    assert.match(role.reference.designModel, /VoiceDesign/);
    const ref = fs.readFileSync(path.join(__dirname, '../scripts/language-voice-references', role.reference.file));
    assert.equal(crypto.createHash('sha256').update(ref).digest('hex'), role.reference.sha256);
  }
});

test('both Hanzi Oasis companions use the checked fourth-tone 月 for cards, feedback and questions', () => {
  const {coursesById, explainClips, questionClips, lessonClips} = require('../src/language-lessons.js');
  const lesson = coursesById.get('hanzi-sun-moon');
  const task = {kind:'listen-char',target:'月'};
  const patched = require('../scripts/mandarin-teacher-retakes.json');
  const keys = [...explainClips(lesson,'月',task), ...questionClips(task)];
  assert.deepEqual(keys, ['meaning-yue','yue']);
  for (const {id} of lesson.companions) {
    lessonClips('chinese', id, keys).forEach(({url, channel}, i) => {
      const verified = patched[keys[i]];
      assert.equal(channel, 'narration');
      assert.equal(verified.pinyin, 'yuè');
      const bytes = fs.readFileSync(path.join(__dirname, '..', url));
      assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), verified.sha256);
    });
  }
});
