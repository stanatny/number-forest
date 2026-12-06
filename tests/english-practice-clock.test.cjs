const test = require('node:test');
const assert = require('node:assert/strict');
const {duration,objectiveMinutes,session} = require('../src/english-practice-clock');

function setup(){
  let ms = 0;
  const data=new Map();
  const root={localStorage:{
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,value)
  }};
  return {root, data, advance:n=>{ms+=n;}, clock:(key='a2.1.objective')=>session(root,key,()=>ms)};
}

test('navigation between questions, active time, pause, resume and completed time',()=>{
  const t=setup(), c=t.clock();
  c.enter(1);t.advance(7000);c.enter(1);t.advance(4000);
  assert.equal(c.snapshot().ms,11000);
  c.pause();t.advance(60000);c.enter(1);
  assert.equal(c.snapshot().phase,'paused');assert.equal(c.snapshot().ms,11000);
  c.work();t.advance(2500);c.finish();t.advance(90000);c.enter(1,true);
  assert.equal(c.snapshot().ms,13500);assert.equal(c.snapshot().first,13500);
  assert.equal(duration(c.snapshot().ms),'0:13');
});

test('explicit pause persists on reentry, unseen pages do not start the clock, and review time is excluded',()=>{
  const t=setup(),c=t.clock('paper.writing.step-1');
  c.enter(undefined,false,false);t.advance(60000);assert.equal(c.snapshot().ms,0);
  c.enter();t.advance(1500);c.leave();t.advance(40000);
  const reloaded=t.clock('paper.writing.step-1');reloaded.enter();t.advance(2500);reloaded.review();
  t.advance(120000);reloaded.leave();assert.equal(reloaded.snapshot().ms,4000);
  const again=t.clock('paper.writing.step-1');again.enter();
  assert.equal(again.snapshot().phase,'review');again.work();t.advance(700);again.pause();
  const later=t.clock('paper.writing.step-1');later.enter();t.advance(3000);
  assert.equal(later.snapshot().phase,'paused');assert.equal(later.snapshot().ms,4700);
});

test('new attempts preserve first finish time and stale tabs cannot revert the round',()=>{
  const t=setup(),c=t.clock(),older=t.clock();
  c.enter(1);t.advance(4100);c.finish();older.enter(1,true);
  c.enter(2);assert.equal(c.snapshot().ms,0);t.advance(1800);
  older.enter(1);older.work();older.pause();older.finish();
  assert.equal(c.snapshot().round,2);assert.equal(c.snapshot().phase,'active');
  c.finish();assert.equal(c.snapshot().first,4100);assert.equal(c.snapshot().ms,1800);
  c.work(true);assert.equal(c.snapshot().round,3);assert.equal(c.snapshot().ms,0);
});

test('previously submitted untimed work has no fabricated first duration',()=>{
  const t=setup(),c=t.clock();
  c.enter(1,true);assert.equal(c.snapshot().timed,false);assert.equal(c.snapshot().first,null);
  c.enter(2);t.advance(2200);c.finish();assert.equal(c.snapshot().first,null);
});

test('a second tab takes over without doubling time and a closed tab cannot add overnight hours',()=>{
  const t=setup(),first=t.clock();
  first.enter(1);t.advance(11000);first.tick();t.advance(2500);
  const second=t.clock();second.enter(1);assert.equal(second.snapshot().ms,13500);
  t.advance(2000);first.leave();assert.equal(second.snapshot().phase,'active');
  assert.equal(second.snapshot().ms,15500);
  t.advance(12000);second.tick();t.advance(3600000);
  const reopened=t.clock();reopened.enter(1);
  assert.ok(reopened.snapshot().ms>=27500 && reopened.snapshot().ms<=37500);
});

test('writing steps, sections, papers, and later learners have independent clocks',()=>{
  const t=setup();let active='learner-a';const profiles=new Map();
  t.root.ForestLearners={
    current:()=>({id:active}),isTabOwner:id=>id===active,
    get:key=>profiles.get(active+'.'+key),set:(key,v)=>profiles.set(active+'.'+key,v)
  };
  const one=t.clock('a2.1.task.0.writing');one.enter();t.advance(2000);one.pause();
  for(const key of ['a2.1.task.1.writing','a2.1.speaking','a2.2.task.0.writing']){
    const other=t.clock(key);other.enter();assert.equal(other.snapshot().ms,0);other.leave();
  }
  active='learner-b';const another=t.clock('a2.1.task.0.writing');another.enter();one.finish();t.advance(500);another.pause();
  assert.equal(another.snapshot().ms,500);
  active='learner-a';assert.equal(one.snapshot().phase,'paused');assert.equal(one.snapshot().ms,2000);
});

test('blocked browser storage keeps practice time for this page and its route changes',()=>{
  const t=setup();
  t.root.localStorage.setItem=()=>{throw new Error('disabled');};
  const c=t.clock();c.enter();t.advance(800);c.leave();t.advance(3000);
  const later=t.clock();later.enter();assert.equal(later.snapshot().ms,800);
  later.finish();assert.equal(later.snapshot().available,false);
});

test('format keeps elapsed minutes above an hour and zero-pads seconds',()=>{
  assert.equal(duration(0),'0:00');assert.equal(duration(60000),'1:00');assert.equal(duration(3659999),'60:59');
});

test('the suggested reading/listening time scales with the items in the selected paper',()=>{
  const twelveRead = Array.from({length:12},()=>({}));
  const eightListen = Array.from({length:8},()=>({audio:'recording.mp3'}));
  assert.equal(objectiveMinutes('a2',twelveRead.concat(eightListen)),24);
  assert.equal(objectiveMinutes('b1',twelveRead.concat(eightListen)),27);
  assert.equal(objectiveMinutes('b2',twelveRead.concat(eightListen)),29);
  assert.equal(objectiveMinutes('a2',[]),null);
});

test('a system date adjustment cannot inflate an active session',t=>{
  const fixture=setup();let monotonic=12000;
  t.mock.method(Date,'now',()=>100000);
  fixture.root.performance={now:()=>monotonic};
  const clock=session(fixture.root,'monotonic-clock');clock.enter();
  monotonic+=2000;Date.now.mock.mockImplementation(()=>99999999);
  assert.equal(clock.snapshot().ms,2000);
});
