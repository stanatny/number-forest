const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const vm = require('node:vm');
const lessons = require('../src/english-roadmap.js');
const covers = require('../src/english-covers.js');
const manifest = require('../assets/english-roadmap/covers/generation.json');
const root = path.resolve(__dirname, '..');

test('each classroom card, including extra practice, has its own published cover composition', () => {
  assert.deepEqual(Object.keys(covers).sort(), lessons.map(lesson => lesson.id).sort());
  assert.equal(new Set(Object.values(covers).map(cover => [cover.scene, cover.clipping].join(':'))).size, lessons.length);
  for (const cover of Object.values(covers)) {
    for (const src of [cover.scene, cover.clipping, cover.thumbnail].filter(Boolean)) {
      assert.match(src, /^assets\/[a-z0-9/-]+\.webp$/);
      assert.ok(fs.statSync(path.join(root, src)).size > 300, src);
    }
    assert.ok(cover.scene);
  }
  const browser = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, 'src/english-covers.js'), 'utf8'), browser);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.EnglishCourseCovers)), covers);
});

test('primary lessons never share a painting, even with different stickers, filenames or crops', () => {
  const artwork = new Map(Object.values(manifest.scenes).map(item => [item.files[768].path, item]));
  const originals = new Set(), large = new Set(), small = new Set();
  for (const lesson of lessons.filter(lesson => lesson.grade)) {
    const cover = covers[lesson.id];
    const item = artwork.get(cover.scene);
    assert.ok(item, lesson.id + ' must have its own illustration');
    assert.equal(cover.thumbnail, item.files[384].path, lesson.id);
    for (const [seen, sha] of [[originals, item.sourceSha256], [large, item.files[768].sha256], [small, item.files[384].sha256]]) {
      assert.ok(!seen.has(sha), lesson.id + ' reuses a primary course illustration');
      seen.add(sha);
    }
  }
});

test('each new school illustration has its authored prompt, references and both fingerprinted sizes', () => {
  for (const src of manifest.references) assert.ok(fs.existsSync(path.join(root, src)));
  const used = new Set(Object.values(covers).flatMap(cover => [cover.scene, cover.thumbnail]));
  for (const illustration of Object.values(manifest.scenes)) {
    assert.ok(illustration.prompt);
    if (illustration.profile) {
      const profile = manifest.profiles[illustration.profile];
      assert.ok(profile.model && profile.promptPrefix);
      for (const src of profile.references) assert.ok(fs.existsSync(path.join(root, src)), src);
    }
    assert.match(illustration.sourceSha256, /^[a-f0-9]{64}$/);
    for (const width of [384, 768]) {
      const item = illustration.files[width];
      const bytes = fs.readFileSync(path.join(root, item.path));
      const sha = createHash('sha256').update(bytes).digest('hex');
      assert.equal(item.sha256, sha);
      assert.equal(item.bytes, bytes.length);
      assert.ok(item.path.endsWith('-' + width + '-' + sha.slice(0,12) + '.webp'));
      assert.ok(used.has(item.path), item.path);
    }
  }
});
