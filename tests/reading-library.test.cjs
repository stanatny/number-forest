const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file));
const sha = file => crypto.createHash('sha256').update(read(file)).digest('hex');
const scope = {};
for (const type of ['english','poetry']) vm.runInNewContext(read('src/reading-library-'+type+'.js').toString(),scope);
const books = scope.ReadingLibraryTitles;
const sounds = JSON.parse(read('assets/library/sounds/manifest.json'));

test('each English book belongs to a registered shelf and existing titles keep their shelf assignments', () => {
  const shelves = scope.ReadingLibraryShelves;
  assert.ok(Array.isArray(shelves));
  const byId = new Map();
  for (const shelf of shelves) {
    assert.ok(typeof shelf.id === 'string' && shelf.id.trim());
    assert.ok(typeof shelf.title === 'string' && shelf.title.trim());
    assert.ok(!byId.has(shelf.id), 'duplicate shelf ID: ' + shelf.id);
    byId.set(shelf.id, shelf.title);
  }
  assert.equal(byId.get('little-stories'), 'Little Stories');
  assert.equal(byId.get('story-adventures'), 'Story Adventures');

  const english = new Map(books.filter(book => book.subject === 'english').map(book => [book.id, book]));
  for (const book of english.values()) {
    assert.ok(byId.has(book.shelf), book.id + ' needs a registered shelf');
    assert.ok(Array.isArray(book.pages) && book.pages.length > 0, book.id + ' needs at least one page');
  }
  assert.equal(english.get('bay-little-boat')?.shelf, 'little-stories');
  assert.equal(english.get('bay-rain-song')?.shelf, 'little-stories');
  assert.equal(english.get('bay-borrowed-shell')?.shelf, 'story-adventures');
});

test('a newly registered shelf appears in the library and participates in search', async () => {
  const extraShelf = { id: 'test-shore', title: 'Shore Field Guides' };
  const existingBook = books.find(book => book.id === 'bay-little-boat');
  const adventure = books.find(book => book.id === 'bay-borrowed-shell');
  const extraBook = {
    ...existingBook, id: 'test-starfish', title: 'The Starfish Walk', shelf: extraShelf.id,
    languageFocus: 'Movement verbs', pages: Array(5).fill(existingBook.pages[0])
  };
  const catalog = {}, emptyMessage = {};
  const host = {
    dataset: {},
    querySelector(selector) {
      if (selector === '[data-read-catalog]') return catalog;
      if (selector === '.read-empty') return emptyMessage;
      return null;
    }
  };
  const context = {
    URL, ReadingLibraryShelves: [...scope.ReadingLibraryShelves, extraShelf],
    ReadingLibraryTitles: [existingBook, adventure, extraBook],
    NumberForestSpeech: { stop() {} }, ForestLearners: { get() { return {}; } },
    addEventListener() {},
    document: {
      currentScript: { src: 'https://example.test/src/reading-library.js' },
      createElement() { return {}; },
      head: { appendChild(script) { script.onload(); } }
    }
  };
  vm.runInNewContext(read('src/reading-library.js').toString(), context);
  context.ParkReadingLibrary.mount(host, 'english');
  await new Promise(resolve => setImmediate(resolve));
  assert.match(catalog.innerHTML, /data-read-shelf="test-shore"/);
  assert.match(catalog.innerHTML, /Shore Field Guides/);
  assert.match(catalog.innerHTML, /data-book="test-starfish"/);
  assert.match(catalog.innerHTML, /5 pages/);
  assert.match(catalog.innerHTML, /data-book="bay-little-boat"/);

  function search(value) {
    host.oninput({ target: { value, matches: selector => selector === '.read-search' } });
  }
  for (const term of [extraBook.title, extraBook.languageFocus]) {
    search(term);
    assert.match(catalog.innerHTML, /Shore Field Guides/);
    assert.match(catalog.innerHTML, /data-book="test-starfish"/);
  }
  search(extraShelf.title);
  assert.match(catalog.innerHTML, /data-book="test-starfish"/);
  assert.doesNotMatch(catalog.innerHTML, /data-book="bay-little-boat"|Little Stories/);
  search('nothing-matches-this');
  assert.doesNotMatch(catalog.innerHTML, /data-book=/);
  assert.equal(emptyMessage.hidden, false);
  search('');
  assert.match(catalog.innerHTML, /data-book="bay-little-boat"/);
  assert.match(catalog.innerHTML, /data-book="test-starfish"/);
  assert.equal(emptyMessage.hidden, true);
});

test('books and poems have unique stable IDs, scene art and sound hotspots tied to published files',()=>{
  assert.equal(new Set(books.map(b=>b.id)).size,books.length);
  const art = new Set();
  for (const book of books) {
    assert.ok(book.title && book.blurb);
    for(const scene of book.pages || [book]) {
      assert.ok(scene.alt && scene.spots.length && read(scene.art).subarray(8,12).equals(Buffer.from('WEBP')));
      assert.ok(!art.has(scene.art),'each spread has its own art');
      art.add(scene.art);
      for(const spot of scene.spots){
        assert.ok(spot.label && [spot.x,spot.y].every(n=>Number.isFinite(n) && n>0 && n<100));
        const file='assets/library/sounds/'+spot.sound+'.mp3';
        assert.equal(sounds[spot.sound].sha256,sha(file));
      }
    }
    if(book.subject==='chinese'){
      assert.ok(book.guide.text && book.discovery && book.lines.every(s=>s.length));
      assert.ok(book.author && book.dynasty && new URL(book.source).protocol==='https:');
    }else assert.ok(book.pages.every(p=>['fanfan','paopao'].includes(p.speaker) && p.text));
  }
});

test('reading metadata and voice maps stay out of the park landing page and in its offline shell',()=>{
  const html=read('index.html').toString(), worker=read('sw.js').toString();
  for(const script of ['src/reading-library-english.js','src/reading-library-poetry.js','assets/library/voice-map.js']){
    assert.ok(!html.includes('src="'+script+'?'));
    assert.ok(worker.includes("'"+script+"'"));
  }
});
