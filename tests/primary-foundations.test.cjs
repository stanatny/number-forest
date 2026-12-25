'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const zlib=require('node:zlib');
const book=require('../src/primary-foundations.js');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file));
const all=book.courses.flatMap(c=>c.questions);

test('both first grade terms per subject with a model, a home application and ten distinct tasks per lesson',()=>{
  assert.equal(book.courses.length,48);
  assert.equal(new Set(book.courses.map(c=>book.recordKey(c))).size,48);
  assert.equal(new Set(all.map(q=>JSON.stringify([q.prompt,q.card,q.listen,q.options]))).size,480);
  for(const subject of ['math','chinese']){
    assert.equal(book.list(subject).length,24);
    assert.equal(new Set(book.list(subject).map(c=>c.cover)).size,24);
    for(const [i,c] of book.list(subject).entries()){
      assert.equal(book.get(c.id),c);
      assert.deepEqual(c.gradeLevels,[1]);
      assert.deepEqual(c.parkIds,['primary']);
      assert.equal(c.term,i<12?1:2);
      assert.equal(c.order,i%12+1);
      assert.equal(c.category,book.units(subject,c.term)[Math.floor(i%12/3)]);
      assert.ok(c.title&&c.goal&&c.model&&c.transfer&&fs.existsSync(path.join(root,c.cover)));
      assert.equal(c.questions.length,10);
      assert.ok(c.questions.some(q=>q.kind==='show'||q.kind==='write'));
    }
  }
});
function orders(q,used=[],prefix=''){
  if(!q.answer.startsWith(prefix))return [];
  if(used.length===q.options.length)return book.judge(q,used)?[used]:[];
  return q.options.flatMap((t,i)=>used.includes(i)?[]:orders(q,[...used,i],prefix+t));
}
test('answer keys are reachable from the controls and adult help never counts as independent work',()=>{
  for(const q of all){
    assert.ok(q.prompt&&q.why);
    if(q.kind==='order')assert.equal(orders(q).length,1,q.answer);
    else if(q.kind==='number'){
      assert.match(q.answer,/^(0|[1-9]\d?|100)$/);
      assert.ok(book.judge(q,q.answer)&&!book.judge(q,''));
    }else if(q.kind==='pick'){
      assert.equal(new Set(q.options).size,q.options.length);
      assert.deepEqual(q.options.filter(x=>book.judge(q,x)),[q.answer]);
    }else{
      assert.ok(['write','show'].includes(q.kind));
      assert.deepEqual(['solo','help','again',''].map(mark=>book.judge(q,mark)),[true,false,false,false]);
    }
  }
});
test('mathematics keys agree with the dial, equality, missing addends and arithmetic expressions',()=>{
  for(const q of book.list('math').flatMap(c=>c.questions)){
    if(q.card?.type==='clock'&&q.prompt==='钟面上是几点？'){
      assert.equal(q.answer,q.card.h+(q.card.m===30?' 时半':' 时'));
    }
    if(typeof q.card!=='string')continue;
    const m=q.card.match(/^(\d+) (＋|−) (\d+) ＝ □$/);
    if(m)assert.equal(+q.answer,+m[1]+(m[2]==='＋'?1:-1)*Number(m[3]));
    const pair=q.card.match(/^(\d+) □ (\d+)$/);
    if(pair)assert.equal(q.answer,+pair[1]===+pair[2]?'＝':+pair[1]<+pair[2]?'＜':'＞');
    const gap=q.card.match(/^(\d+) ＋ □ ＝ (\d+)$/);
    if(gap)assert.equal(+q.answer,Number(gap[2])-Number(gap[1]));
  }
});
test('every prompt, listening passage, model, explanation and home activity has verified on-demand audio',()=>{
  require('../src/primary-voice.js');
  const inventory=new Set(JSON.parse(read('assets/preschool/audio-inventory.json')));
  const db=JSON.parse(zlib.gunzipSync(read('scripts/primary-voice-receipts.json.gz')));
  const lines=new Set(book.courses.flatMap(c=>[c.model,c.transfer,...c.questions.flatMap(q=>[q.prompt,q.listen,q.why])]).filter(Boolean));
  assert.deepEqual(new Set(Object.keys(PrimaryVoice)),lines);
  const clips=new Set();
  for(const line of lines){
    assert.ok(PrimaryVoice[line]?.length,line);
    assert.deepEqual(PrimaryVoice[line],db.lines[line].map(part=>db.records[part].url));
    for(const part of db.lines[line]){
      const {sha256,url}=db.records[part];
      assert.equal(url,'assets/primary/'+sha256.slice(0,20)+'.mp3');
      assert.ok(inventory.has(url));
      assert.equal(crypto.createHash('sha256').update(read(url)).digest('hex'),sha256);
      clips.add(url);
    }
  }
  assert.deepEqual(new Set(fs.readdirSync(path.join(root,'assets/primary')).map(name=>'assets/primary/'+name)),clips);
});
