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

test('both shelves have unique stable works, scene art and sound hotspots tied to published files',()=>{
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
