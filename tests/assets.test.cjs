const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { enumerateCorpus, normalizeText } = require('../scripts/voice-corpus.cjs');
const { enumerateCorpus: enumeratePracticeCorpus } = require('../scripts/practice-voice-corpus.cjs');
const root = path.resolve(__dirname, '..');

test('all registered course covers resolve to distinct, fingerprinted local WebP assets and offline entries', () => {
  const context = { window: {} };
  const manifestPath = path.join(root, 'assets/chapters/manifest.js');
  const manifest = fs.readFileSync(manifestPath);
  vm.runInNewContext(manifest.toString(), context);
  const sources = context.window.NumberForestChapterArt.sources;
  const receipt = JSON.parse(fs.readFileSync(path.join(root, 'assets/chapters/illustrated/generation.json')));
  const Core = require('../src/core.js');
  for (const filename of fs.readdirSync(path.join(root, 'src/chapters')).filter(name => name.endsWith('.js'))) require(path.join(root, 'src/chapters', filename));
  const ids = Core.chapters.map(chapter => chapter.id);
  assert.deepEqual(Object.keys(sources).sort(), ids.sort());
  assert.equal(new Set(Object.values(sources)).size, ids.length);
  assert.equal(crypto.createHash('sha256').update(manifest).digest('hex'), receipt.manifestSha256);
  const worker = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/image-cache.js'), 'utf8'), worker);
  for (const [id, filename] of Object.entries(sources)) {
    assert.match(filename, /^assets\/chapters\/illustrated\/[a-z-]+-[a-f0-9]{12}\.webp$/);
    const bytes = fs.readFileSync(path.join(root, filename));
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
    const digest = crypto.createHash('sha256').update(bytes).digest('hex');
    assert.equal(digest, receipt.artwork[id].sha256);
    assert(filename.includes(digest.slice(0, 12)));
    assert.equal(worker.self.NUMBER_FOREST_IMAGES[filename], digest, 'Offline artwork revision: ' + id);
    const thumbnail = 'assets/chapters/thumbnails/' + id + '.webp';
    const small = fs.readFileSync(path.join(root, thumbnail));
    assert.equal(small.subarray(8,12).toString(), 'WEBP');
    assert(small.length < bytes.length, 'Lightweight backup: ' + id);
    assert.equal(crypto.createHash('sha256').update(small).digest('hex'), receipt.artwork[id].thumbnailSha256);
    assert.equal(worker.self.NUMBER_FOREST_IMAGES[thumbnail], receipt.artwork[id].thumbnailSha256);
  }
});

test('the image cache inventory matches all deployed artwork and ignores other media', () => {
  const { execFileSync } = require('node:child_process');
  execFileSync(process.execPath, ['scripts/image-cache.mjs', '--check'], { cwd: root });
  const worker = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/image-cache.js'), 'utf8'), worker);
  const revisions = worker.self.NUMBER_FOREST_IMAGES;
  const packs = JSON.parse(fs.readFileSync(path.join(root, 'assets/languages/offline.json'), 'utf8'));
  for (const url of Object.values(packs).flat()) {
    assert.equal(Object.hasOwn(revisions, url), !url.endsWith('.mp3'), url);
  }
  assert.ok(Object.hasOwn(revisions, 'assets/parks/preschool.webp'));
});

test('every original lesson prompt and recorded guide resolves to a local audio file', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/voice/manifest.js'), 'utf8'), context);
  const clips = context.window.NumberForestVoiceClips;
  const corpus = enumerateCorpus();
  const required = [...corpus.prompts, ...corpus.common, ...corpus.guidance];
  const missing = required.filter(text => !clips[normalizeText(text)]);
  assert.deepEqual(missing, [], 'New or changed questions need complete spoken recordings');
  for (const filename of Object.values(clips)) {
    assert.match(filename, /^assets\/voice\/serena-[a-f0-9]{20}\.mp3$/);
    const audio = fs.readFileSync(path.join(root, filename));
    assert(audio.length > 1000, filename + ' is empty or truncated');
    assert.equal(audio.subarray(0, 3).toString(), 'ID3', filename + ' must be an MP3');
  }
});

test('every extension question, hint, instruction and password phrase has an installed local recording', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/narration/voice/manifest.js'), 'utf8'), context);
  const clips = context.window.NumberForestNarrationClips;
  const corpus = enumeratePracticeCorpus();
  assert.deepEqual(corpus.rows.filter(row => !clips[row.key]).map(row => row.text), [], 'Supplemental coverage must be complete before release');
  for (const row of corpus.rows) {
    const filename = clips[row.key];
    assert.match(filename, /^assets\/narration\/voice\/[a-zA-Z0-9_-]+\.mp3$/);
    const audio = fs.readFileSync(path.join(root, filename));
    assert(audio.length > 1000, filename + ' is empty or truncated');
    assert.equal(audio.subarray(0, 3).toString(), 'ID3', filename + ' must be an MP3');
  }
});

test('the ceremony embeds the album’s forest editions and uses each subject’s correct reverse', () => {
  class Image { decode() { return Promise.resolve(); } }
  const context = { Image };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'src/badge-art.js'), 'utf8'), context);
  const park = require('../src/park-badges.js')({ForestLearners:{current: () => null}, NumberForestBadgeArt:context.NumberForestBadgeArt});
  const math = park.collection().filter(b => b.subject === 'math');
  const sources = context.NumberForestBadgeArt.sources;
  const files = Object.fromEntries(math.map(b => [b.courseId, b.image]));
  files.forestReverse = 'assets/badges/forest/reverse.webp';
  files.reverse = 'assets/badges/reverse.svg';
  assert.deepEqual(Object.keys(sources).sort(), Object.keys(files).sort());
  assert.deepEqual(Array.from(context.NumberForestBadgeArt.preloaded, image => image.src).sort(), Object.values(sources).sort());
  for (const [id, filename] of Object.entries(files)) {
    const source = sources[id];
    const prefix = id === 'reverse' ? 'data:image/svg+xml;base64,' : 'data:image/webp;base64,';
    assert.ok(source.startsWith(prefix), filename);
    const decoded = Buffer.from(source.slice(prefix.length), 'base64');
    assert.deepEqual(decoded, fs.readFileSync(path.join(root, filename)), 'Regenerate embedded badge art after editing ' + id);
  }
  for (const badge of park.collection()) {
    const stage = park.awardStage(badge, 'Award', 'Complete');
    assert.ok(stage.includes(badge.subject === 'math' ? sources[badge.courseId] : badge.image), badge.id);
    assert.ok(stage.includes(badge.subject === 'math' ? sources.forestReverse : sources.reverse), badge.id);
  }
});
