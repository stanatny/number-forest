'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../src/core.js');
for(const chapter of ['decimal','negative','negative-operations','parity','remainder'])require('../src/chapters/'+chapter+'.js');
const identity=Array.from({length:10},(_,i)=>i);
function random(seed){
  let x=seed;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
test('ten new classic schedules are permutations of the original seeded generators, including challenge settings',()=>{
  assert.equal(core.chapters.length,10);
  for(const {id} of core.chapters){
    const order=core.practiceOrderFor(id);
    assert.deepEqual([...order].sort((a,b)=>a-b),identity);
    for(let round=0;round<10;round++)for(const [seed,challenge] of [[123,false],[4305,true],[81,true]]){
      const old=core.createTask(id,{round:order[round],random:random(seed),challenge});
      const next=core.createTask(id,{round,practiceOrder:order,random:random(seed),challenge});
      assert.deepEqual(next,old,id+' '+round);
    }
    order.reverse();assert.notDeepEqual(order,core.practiceOrderFor(id));
  }
});
test('before upgrading, saved groups began by adding a basket; a fresh run begins by counting a complete display',()=>{
  const ordered=(id,round)=>core.createTask(id,{round,practiceOrder:core.practiceOrderFor(id),random:random(9535)});
  const legacy=core.createTask('groups',{round:0,random:random(9535)});
  assert.equal(legacy.kind,'groups');
  assert.equal(ordered('groups',0).kind,'group-total');
  assert.equal(ordered('arithmetic',0).kind,'numberline');
  assert.equal(ordered('bonds',0).kind,'compare');
  assert.equal(ordered('bonds',9).kind,'sequence');
  assert.equal(ordered('clock',9).model.advance,60);
  assert.equal(ordered('remainder',0).model.mode,'guide');
  assert.equal(ordered('remainder',9).model.mode,'maximum');
  assert.deepEqual(core.practiceOrderFor('negative'),identity);
});
test('a damaged schedule cannot silently restore the wrong question',()=>{
  for(const practiceOrder of [null,[],Array(10).fill(3),[...identity.slice(0,9),10],[...identity.slice(0,9),undefined]]){
    assert.throws(()=>core.createTask('groups',{round:0,practiceOrder}),/practiceOrder/);
  }
});
