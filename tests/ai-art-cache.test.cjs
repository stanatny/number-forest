const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {aiArtCache}=require('../scripts/ai-art-cache.cjs');
const root=path.resolve(__dirname,'..');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function fixture(){
  fs.mkdirSync(path.join(root,'.local'),{recursive:true});
  const dir=fs.mkdtempSync(path.join(root,'.local/ai-art-test-'));
  function update(text){
    const bytes=Buffer.from(text),file='assets/ai/xiaobei.webp';
    fs.mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});
    fs.writeFileSync(path.join(dir,file),bytes);
    fs.writeFileSync(path.join(dir,'assets/ai/manifest.json'),JSON.stringify({images:{xiaobei:{path:file,sha256:sha(bytes),bytes:bytes.length}}}));
  }
  update('original-art-bytes');
  return {dir,update,cleanup:()=>fs.rmSync(dir,{recursive:true,force:true})};
}

test('AI illustration aliases use actual content hashes in their paths and match canonical bytes',()=>{
  const map=require('../assets/ai/art-map.js');
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/ai/manifest.json'),'utf8'));
  assert.ok(Object.isFrozen(map));
  assert.deepEqual(Object.keys(map).sort(),Object.values(manifest.images).map(v=>v.path).sort());
  for(const item of Object.values(manifest.images)){
    const canonical=fs.readFileSync(path.join(root,item.path));
    const alias=map[item.path];
    assert.match(alias,/^assets\/ai\/art\/[a-z0-9-]+-[a-f0-9]{20}\.webp$/);
    assert.equal(alias.includes('?'),false,'a query alone cannot escape an old pathname-keyed service worker');
    assert.ok(alias.endsWith('-'+sha(canonical).slice(0,20)+'.webp'));
    assert.deepEqual(fs.readFileSync(path.join(root,alias)),canonical);
  }
  assert.deepEqual(aiArtCache(root,{check:true}),map);
  const browser={};
  vm.runInNewContext(fs.readFileSync(path.join(root,'assets/ai/art-map.js'),'utf8'),browser);
  assert.equal(JSON.stringify(browser.AiArtwork),JSON.stringify(map));
});

test('artwork changes create a new URL, detect stale copies without writes, and clean only registered aliases',()=>{
  const f=fixture();
  try{
    const first=aiArtCache(f.dir),canonical='assets/ai/xiaobei.webp';
    const firstAlias=first[canonical];
    const other=path.join(f.dir,'assets/ai/art/manual-unrelated.webp');
    const unownedHash=path.join(f.dir,'assets/ai/art/manual-'+('a'.repeat(20))+'.webp');
    fs.writeFileSync(other,'keep manual');fs.writeFileSync(unownedHash,'also keep manual');
    const mapPath=path.join(f.dir,'assets/ai/art-map.js');
    const beforeMap=fs.readFileSync(mapPath);
    fs.writeFileSync(path.join(f.dir,firstAlias),'corrupted alias');
    assert.throws(()=>aiArtCache(f.dir,{check:true}),/out of date/);
    assert.deepEqual(fs.readFileSync(mapPath),beforeMap);
    assert.equal(fs.readFileSync(path.join(f.dir,firstAlias),'utf8'),'corrupted alias','check must never repair files');
    aiArtCache(f.dir);
    f.update('newly-painted-art-bytes');
    assert.throws(()=>aiArtCache(f.dir,{check:true}),/out of date|Obsolete/);
    const second=aiArtCache(f.dir);
    assert.notEqual(second[canonical],firstAlias);
    assert.equal(fs.existsSync(path.join(f.dir,firstAlias)),false);
    assert.equal(fs.readFileSync(other,'utf8'),'keep manual');
    assert.equal(fs.readFileSync(unownedHash,'utf8'),'also keep manual');
    assert.deepEqual(aiArtCache(f.dir,{check:true}),second);
  }finally{f.cleanup();}
});

test('a stale source manifest fails instead of publishing a misleading fingerprint',()=>{
  const f=fixture();
  try{
    fs.writeFileSync(path.join(f.dir,'assets/ai/xiaobei.webp'),'changed without manifest update');
    assert.throws(()=>aiArtCache(f.dir),/manifest is stale/);
    assert.equal(fs.existsSync(path.join(f.dir,'assets/ai/art-map.js')),false);
  }finally{f.cleanup();}
});
