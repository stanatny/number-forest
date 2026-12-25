'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const book=require('../src/primary-foundations.js');
const log=require('../assets/primary-school/generation.json');
const file=name=>fs.readFileSync(path.join(__dirname,'..',name));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

test('school companions and covers are distinct, local and traceable to each character sheet',()=>{
  const seen=new Set();
  const originals=new Set();
  const check=(url,record)=>{
    assert.equal(record.path,url);
    assert.match(url,/^assets\/primary-school\/[\w-]+-[a-f0-9]{12}\.webp$/);
    const bytes=file(url), hash=digest(bytes);
    assert.equal(bytes.subarray(8,12).toString(),'WEBP');
    assert.ok(url.endsWith('-'+hash.slice(0,12)+'.webp'));
    assert.equal(record.sha256,hash);
    assert.ok(!seen.has(hash),url);
    seen.add(hash);
    return bytes.length;
  };
  assert.equal(log.manifestSha256,digest(file('assets/primary-school/manifest.js')));
  for(const [subject,world] of Object.entries(book.worlds)){
    const pair=log.artwork[subject];
    for(const [id] of world.pals){
      check(book.portrait(id),pair[id]);
      assert.ok(pair.references.some(r=>r.sha256===digest(file('assets/companions-gallery/'+id+'.webp'))));
    }
    for(const c of book.list(subject)){
      const info=log.artwork[c.id];
      assert.ok(info.prompt && info.references.some(r=>r.sha256===pair.originalSha256),c.id);
      assert.ok(!originals.has(info.originalSha256),c.id);
      originals.add(info.originalSha256);
      assert.ok(check(c.cover,info.cover)>check(c.thumbnail,info.thumbnail));
    }
  }
  assert.equal(originals.size,48);
  assert.equal(seen.size,100);
});

test('each entry loads the school art manifest first and only retries the same lesson once',()=>{
  for(const name of ['index.html','src/open.html','src/family-plans.html']){
    const page=file(name).toString();
    assert.match(page,/assets\/primary-school\/manifest\.js[\s\S]+src\/primary-foundations\.js/);
  }
  const course=book.courses[0];
  let requests=0;
  const image={dataset:{preview:course.thumbnail},set src(value){requests++;assert.equal(value,course.thumbnail)}};
  book.fallback(image);book.fallback(image);
  assert.equal(requests,1);
});
