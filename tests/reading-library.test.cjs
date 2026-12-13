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
  assert.equal(english.get('bay-hop-home')?.shelf, 'story-adventures');
});

test('Hop, Hop, Home! matches the ten-star story, comparison puzzle and paired solution', () => {
  const {pages} = books.find(book => book.id === 'bay-hop-home');
  assert.equal(pages.length, 14);
  assert.deepEqual([...new Set(pages.map(p => p.speaker))].sort(), ['fanfan','glow','lili','paopao','songsong']);
  assert.doesNotMatch(JSON.stringify(pages), /\p{Script=Han}/u);
  assert.equal(pages[7].starTotal, 10);
  assert.match(pages[7].text, /ten stars/);
  assert.deepEqual({...pages[8].puzzle}, {kind:'compare-groups', total:10, extraGold:2});
  assert.match(pages[8].text, /two more gold stars than blue/);
  assert.deepEqual({...pages[9].starGroups}, {gold:6, blue:4});
  assert.match(pages[9].text, /Six gold and four blue/);
});

test('lantern requires checking, allows overshoot and retry, and saves only a reading bookmark', async () => {
  const id = 'bay-hop-home', key = 'reading.' + id;
  const nodes = new Map(), bookmarks = new Map([[key, {page:8}]]);
  const host = {
    dataset: {},
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, {focus() {}, scrollIntoView() {}});
      return nodes.get(selector);
    },
    querySelectorAll() { return []; }
  };
  const context = {
    URL, ReadingLibraryTitles: books, ReadingLibraryShelves: scope.ReadingLibraryShelves,
    NumberForestSpeech: {stop() {}},
    ForestLearners: {get: k => bookmarks.get(k), set: (k,v) => bookmarks.set(k,v)},
    addEventListener() {},
    document: {
      currentScript: {src: 'https://example.test/src/reading-library.js'},
      getElementById() { return null; },
      createElement() { return {}; },
      head: {appendChild(script) { script.onload(); }}
    }
  };
  vm.runInNewContext(read('src/reading-library.js').toString(), context);
  // A direct link restores this learner's bookmarked page, including legacy drafts.
  bookmarks.set(key, {page:8, lantern:{page:8, added:3, checked:true}});
  context.ParkReadingLibrary.mount(host, 'english', id);
  await new Promise(resolve => setImmediate(resolve));
  assert.match(host.innerHTML, /Hop, Hop, Home!/);
  const tap = (readAction,book=id) => host.onclick({target:{closest:() => ({dataset:{readAction,book}})}});
  const display = () => host.querySelector('[data-lantern-display]').innerHTML;
  const next = host.querySelector('.read-next');
  const repeat = (action,n) => { for (let i = 0; i < n; ++i) tap(action); };
  const checkWrong = regex => {
    tap('check-stars');
    assert.match(display(),regex);
    assert.equal(next.disabled,true);
    tap('next');
    assert.equal(bookmarks.get(key).page,8);
  };
  // A correct answer from the previous edition must not open the new puzzle.
  assert.equal((display().match(/★/g) || []).length, 0);
  assert.equal(next.disabled, true);
  repeat('add-gold', 5);
  repeat('add-blue', 3);
  checkWrong(/Only 8/);
  tap('back');
  tap('open', 'bay-little-boat');
  assert.doesNotMatch(host.innerHTML, /read-lantern/);
  tap('back');
  tap('open');
  assert.match(display(), /Only 8/);
  repeat('add-blue', 2);
  checkWrong(/Equal rows/);
  tap('remove-gold');
  tap('add-blue');
  checkWrong(/Blue has more/);
  repeat('add-gold', 3);
  repeat('remove-blue', 3);
  checkWrong(/Gold has 4 extra/);
  tap('add-blue');
  checkWrong(/too many/);
  tap('remove-gold');
  assert.equal(next.disabled, true);
  assert.doesNotMatch(display(), /6 \+ 4 = 10/);
  tap('check-stars');
  assert.match(display(), /6 \+ 4 = 10.*6 − 4 = 2/);
  assert.equal(next.disabled, false);
  tap('next');
  assert.equal(host.innerHTML.match(/★/g).length, 10);
  tap('prev');
  assert.equal(next.disabled, false);
  for (let i=9; i<14; i++) tap('next');
  tap('finish');
  assert.deepEqual([...bookmarks.keys()], [key]);
  assert.deepEqual({...bookmarks.get(key)}, {page:0, finished:true, lantern:null});

  // Exhaust the two counters. Checking a saved draft must validate both constraints.
  const solutions = [];
  for (let gold=0; gold<=10; gold++) {
    for (let blue=0; blue<=10; blue++) {
      bookmarks.set(key, {page:8, lantern:{page:8,gold,blue,checked:false}});
      tap('open');
      assert.equal(next.disabled, true);
      tap('check-stars');
      if (!next.disabled) solutions.push([gold,blue]);
    }
  }
  assert.deepEqual(solutions, [[6,4]]);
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
    }else assert.ok(book.pages.every(p=>['fanfan','paopao','lili','songsong','glow'].includes(p.speaker) && p.text));
  }
});

test('reading metadata and voice maps stay out of the park landing page and in its offline shell',()=>{
  const html=read('index.html').toString(), worker=read('sw.js').toString();
  for(const script of ['src/reading-library-english.js','src/reading-library-poetry.js','assets/library/voice-map.js']){
    assert.ok(!html.includes('src="'+script+'?'));
    assert.ok(worker.includes("'"+script+"'"));
  }
});
