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
          assert.ok(clip.phonemes.length > 0, name);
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

test('regional voice and phoneme selection travel together for the same letter name', () => {
  const {cast: roles, clips} = require('../assets/languages/voice-english.json');
  assert.equal(roles.fanfan.voice,'bm_george');
  assert.equal(roles.paopao.voice,'af_bella');
  assert.match(clips['paopao-a'].phonemes,/ɚ.*eɪ/);
  assert.match(clips['fanfan-a'].phonemes,/tə.*eɪ/);
});
