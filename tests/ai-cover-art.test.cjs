const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const lessons=require('../src/ai-lessons.js');
const root=path.resolve(__dirname,'..');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));

test('every AI lesson keeps a unique inspected character-led cover within the shared image budget',()=>{
  const sources=read('assets/ai/sources/cover-prompts.json').images;
  const manifest=read('assets/ai/manifest.json').images;
  const paths=new Set(), hashes=new Set();
  assert.deepEqual(Object.keys(sources).sort(),lessons.legacy().map(c=>c.id).sort());
  for(const course of lessons.legacy()){
    const expected='assets/ai/covers/'+course.id+'.webp';
    const source=sources[course.id],item=manifest['covers/'+course.id];
    assert.equal(item.path,expected);
    assert.equal(source.path,expected);
    assert.equal(item.role,'course-cover');
    assert.equal(item.width,840);
    assert.equal(item.height,560);
    assert.equal(item.visualReview.productionWebPInspected,true);
    assert.ok(item.bytes>0 && item.bytes<300000,expected);
    const bytes=fs.readFileSync(path.join(root,expected));
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert.equal(hash,item.sha256,expected);
    assert.equal(hash,source.sha256,expected);
    assert.equal(bytes.length,item.bytes);
    paths.add(item.path);hashes.add(hash);
  }
  assert.equal(paths.size,12);
  assert.equal(hashes.size,12,'individual lesson covers must not silently become a repeated generic scene');
});

test('new curriculum covers are distinct and traceable to accepted paintings of their activities',()=>{
  const manifest=read('assets/ai/manifest.json').images;
  const entries=read('assets/ai/sources/foundations-covers.json').courses;
  assert.deepEqual(entries.map(row=>row.courseId).sort(),lessons.list().map(c=>c.id).sort());
  const hashes=new Set();
  for(const course of lessons.list()){
    const row=entries.find(row=>row.courseId===course.id);
    assert.equal(course.coverArt,row.path);
    assert.ok(row.source&&row.reuseReason);
    const image=Object.values(manifest).find(image=>image.path===row.path);
    assert.ok(image?.visualReview.productionWebPInspected,course.id);
    assert.ok(image.width>=840&&image.height>=560&&image.bytes<300000,course.id);
    const actual=createHash('sha256').update(fs.readFileSync(path.join(root,row.path))).digest('hex');
    assert.equal(image.sha256,actual);
    hashes.add(actual);
  }
  assert.equal(hashes.size,12,'each current course keeps its own visible learning activity');
});
