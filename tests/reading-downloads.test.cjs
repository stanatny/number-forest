const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {createHash} = require('node:crypto');
const vm = require('node:vm');
const scope = 'https://example.test/number-forest/';
const read = file => readFileSync(join(__dirname,'..',file));
const run = (file, context) => vm.runInNewContext(read(file).toString(), context, {filename:file});

function reader() {
  const context = {URL, document:{currentScript:{src:scope + 'src/reading-library.js'}}};
  for (const script of ['src/reading-library.js','src/reading-library-english.js',
    'src/reading-library-poetry.js','assets/library/voice-map.js']) run(script,context);
  return context;
}

test('a download includes the selected title’s art, cast, narration, music and interactive sounds', () => {
  const {ReadingLibraryTitles:books, ReadingLibraryVoices:voices, ParkReadingLibrary:{paths}} = reader();
  for (const book of books) {
    const media = paths(book.id);
    assert.equal(media.length,new Set(media).size,book.id);
    const has = file => assert.ok(file && media.includes(file),book.id + ' needs ' + file);
    has('assets/storybook/acorn.webp');
    has(book.subject === 'english' ? 'assets/languages/bay-scene.webp' : 'assets/languages/oasis-scene.webp');
    has('assets/music/' + book.subject + '.mp3');
    if (book.art) has(book.art);
    for (const leaf of book.pages || [book]) {
      has(leaf.art);
      for (const spot of leaf.spots) has('assets/library/sounds/' + spot.sound + '.mp3');
      if (book.pages) has(voices[leaf.speaker][leaf.text]);
      else {
        for (const text of [book.title,book.dynasty + '，' + book.author + '。',...book.lines]) has(voices.teacher[text]);
        for (const text of [book.guide.text,book.discovery]) has(voices[book.guide.speaker][text]);
      }
    }
    for (const other of books) {
      if (other !== book) assert.ok(!media.includes(other.art || other.pages[0].art));
    }
  }
  const hop = paths('bay-hop-home');
  for (const file of ['library/art/glow','companion/lili-idle','companion/songsong-idle',
    'languages/companions/fanfan-wave','languages/companions/paopao-wave']) assert.ok(hop.includes('assets/'+file+'.webp'));
  assert.ok(paths('oasis-goose').includes('assets/languages/companions/momo-wave.webp'));
  assert.ok(paths('oasis-spring-dawn').includes('assets/languages/companions/shasha-wave.webp'));
  assert.equal(paths('unknown').length,0);
  delete voices.glow;
  assert.equal(paths('bay-hop-home').length,0);
  assert.equal(paths('all-english').length,0);
});

test('each library is the union of its titles and all files have a supported worker revision', async () => {
  const {ReadingLibraryTitles:books, ParkReadingLibrary:{paths}} = reader();
  const worker = {
    self:{registration:{scope}, addEventListener() {}}, URL,
    importScripts(...files) { for (const file of files) run(file,worker); }
  };
  run('sw.js',worker);
  for (const subject of ['english','chinese']) {
    const media = paths('all-' + subject);
    const union = new Set(books.filter(book => book.subject === subject).flatMap(book => paths(book.id)));
    assert.equal(media.length,union.size);
    assert.deepEqual(new Set(media),union);
    for (const file of media) {
      const kind = worker.kindOf(new URL(file,scope));
      assert.ok(['audio','art'].includes(kind),file);
      assert.equal(worker.packResource(file),kind,file);
      const revision = kind === 'audio' ? await worker.audioHash(file) : worker.self.NUMBER_FOREST_IMAGES[file];
      assert.ok(revision && createHash('sha256').update(read(file)).digest('hex').startsWith(revision),file);
    }
  }
});

test('search keeps the complete library action and each matching title has a separate download button', async () => {
  for (const subject of ['english','chinese']) {
    const context = reader(), catalog = {}, controls = [], focus = [];
    const english = subject === 'english';
    const books = context.ReadingLibraryTitles.filter(book => book.subject === subject);
    const host = {dataset:{}, querySelector: selector => selector === '[data-read-catalog]' ? catalog : {focus() {}},
      querySelectorAll: () => []};
    context.document.createElement = () => ({});
    context.document.getElementById = () => null;
    context.document.head = {appendChild: script => script.onload()};
    context.addEventListener = context.removeEventListener = () => {};
    context.NumberForestSpeech = {stop() {}};
    context.ForestLearners = {get() { return {}; }};
    context.ParkDownloads = {
      control(kind,id,en,label) {
        controls.push([kind,id,en,label]);
        return '<button data-save="' + id + '"></button>';
      },
      focus: (...args) => focus.push(args), leave: () => focus.push('leave')
    };
    context.ParkReadingLibrary.mount(host,subject);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(controls.shift(),['library','all-' + subject,english,english ? 'Download library' : '下载书架']);
    assert.equal(controls.length,books.length);
    for (const book of books) {
      assert.ok(catalog.innerHTML.includes('</button><button data-save="' + book.id + '">'));
      assert.deepEqual(controls.find(([,id]) => id === book.id),['library',book.id,english,undefined]);
    }
    host.oninput({target:{matches: () => true, value:books[0].title}});
    assert.equal(catalog.innerHTML.match(/data-save=/g).length,1);
    assert.ok(host.innerHTML.includes('data-save="all-' + subject + '"'));
    assert.deepEqual(focus,[]);
    const tap = readAction => host.onclick({target:{closest: () => ({dataset:{readAction,book:books[0].id}})}});
    tap('open');
    if (english) tap('next');
    tap('back');
    tap('open');
    context.ParkReadingLibrary.close();
    const start = ['library',books[0].id,english];
    assert.deepEqual(focus,[start,'leave',start,'leave']);
  }
});
