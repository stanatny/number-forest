'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const learners=require('../src/learners.js');
for(const file of ['math','chinese','english','math-challenge','words','calculation','hanzi','bay-bank','literacy','levels','observation']){
  require('../src/bridge-'+file+'.js');
}
require('../src/learning-paths.js');
require('../src/preschool.js');
const {BridgeObservation:obs,Preschool}=globalThis;

test('22 family skills have distinct A and B prompts and a real, same-subject practice lesson',()=>{
  const ids=new Set(),prompts=new Set();
  const chars=new Set(Preschool.list('chinese').filter(c=>c.lexical).flatMap(c=>c.wordList));
  assert.deepEqual(['math','chinese','english'].map(s=>obs.checks.filter(c=>c.subject===s).length),[8,7,7]);
  for(const c of obs.checks){
    assert.equal(Preschool.get(c.id),undefined);
    ids.add(c.id);
    const lesson=Preschool.get(c.course);
    assert.equal(lesson.subject,c.subject);
    assert.ok(lesson.bridge);
    assert.equal(ParkLearningPaths.position(c.subject,lesson.id),lesson.order);
    for(const material of ['A','B']){
      const task=c[material], other=c[material==='A'?'B':'A'];
      assert.ok(task.setup && task.text && task.watch);
      prompts.add(task.text);
      const html=obs.challenge(c,material);
      assert.ok(html.includes(task.text));
      if(task.print)assert.match(html,/data-only-card/);
      else assert.match(html,/<details class="bc-script">/);
      assert.ok(!html.includes(task.watch) && !html.includes(other.text));
      assert.doesNotMatch(html,/<option|<select|<input|<form|data-course=|data-speak/);
      if(c.subject==='english')assert.doesNotMatch(task.text,/\p{Script=Han}/u);
      if(c.subject==='chinese' && task.print){
        for(const ch of task.text.match(/\p{Script=Han}/gu))assert.ok(chars.has(ch),ch);
      }
      if(['print','read','sound'].includes(c.skill))assert.equal(task.print,true);
      if(['listen','spell'].includes(c.skill))assert.ok(!task.print);
    }
  }
  assert.equal(ids.size,22);
  assert.equal(prompts.size,44);
});

test('a second independent demonstration must wait for the selected review date and use different material',()=>{
  const c=obs.checks[0], start=new Date(2026,11,20,20).getTime();
  for(const days of [14,21,28]){
    const first=obs.checkEntry(c,{days,result:'0',note:'    first try  '},'A',start);
    const due=new Date(2026,11,20+days,9).getTime();
    const second=obs.checkEntry(c,{days,result:'0'},'B',due);
    assert.equal(first.note,'first try');
    assert.equal(first.skill,c.skill);
    assert.equal(obs.checkState([]).material,'A');
    assert.equal(obs.checkState([first],start).material,'B');
    assert.equal(obs.checkState([first],due-86400000).due,false);
    assert.equal(obs.checkState([first],due).due,true);
    assert.equal(obs.checkState([first,second],due).material,'A');
    assert.equal(obs.checkState([first,second],due).repeated,true);
    assert.equal(obs.checkState([first,{...second,material:'A'}]).repeated,false);
    assert.equal(obs.checkState([first,{...second,at:start}]).repeated,false);
    for(const result of ['1','2','3','4','5','6']){
      const supported=obs.checkEntry(c,{result,days},'B',due);
      assert.notEqual(supported.level,0);
      assert.equal(obs.checkState([first,supported]).repeated,false);
      assert.equal(obs.checkState([{...supported,material:'A',at:start,due},second]).repeated,false);
    }
  }
  for(const invalid of [{result:'7',days:14},{result:'',days:21},{result:'0',days:1}]){
    assert.throws(()=>obs.checkEntry(c,invalid,'A'));
  }
  assert.throws(()=>obs.checkEntry(c,{result:'0',days:14},'C'));
});

test('check summaries are per learner and do not replace lesson scores, classroom drafts, or home notes',()=>{
  const values=new Map();
  const db={get length(){return values.size;},key:i=>[...values.keys()][i],getItem:k=>values.get(k)??null,
    setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const store=globalThis.ForestLearners=learners(()=>db);
  const a=store.create('Learner A','🌱');
  const c=obs.checks[0],lesson=Preschool.get(c.course);
  const existing={version:1,active:null,history:[],observations:[obs.entry({level:1,aid:1,days:28,note:'earlier'})]};
  store.set(Preschool.recordKey(lesson),existing);
  const item=obs.checkEntry(c,{result:'3',days:14,note:'<private>'},'A',0);
  store.set(Preschool.recordKey(c),{...Preschool.record(c),observations:[item]});
  assert.deepEqual(Preschool.record(lesson),existing);
  assert.deepEqual(Preschool.record(c).history,[]);
  assert.equal(Preschool.scoreSummary(lesson,Preschool.record(lesson)).bestStars,null);
  const html=obs.family();
  assert.match(html,/提示方法后完成 · 到期复看/);
  assert.doesNotMatch(html,/<private>|&lt;private&gt;/);
  assert.equal((html.match(/data-check="/g)||[]).length,22);
  const backup=store.exportBackup();
  assert.ok(backup.entries.some(([key])=>key===Preschool.recordKey(c)));
  store.create('Learner B','🌱');
  assert.equal(Preschool.record(c).observations,undefined);
  assert.doesNotMatch(obs.family(),/提示方法后完成 · 到期复看/);
  store.select(a.id);
  assert.deepEqual(Preschool.record(c).observations,[item]);
  store.resetProgress();
  assert.equal(Preschool.record(c).observations,undefined);
});

const primary=require('../src/primary-foundations.js');
const maths=id=>Preschool.get('bridge-ma-'+String(id).padStart(2,'0'));
const independent=c=>({passed:true,evidence:c.questions.map(q=>({skill:Preschool.skill(c,q),first:true,hinted:false}))});
function oneLesson(html,id) {
  const lesson=primary.get(id)||Preschool.get(id);
  assert.equal(lesson.subject,'math');
  assert.deepEqual(Array.from(html.matchAll(/data-course-subject="math" data-course="([^"]+)"/g),m=>m[1]),[id]);
  assert.ok(html.includes(lesson.title) && html.includes('第 '+lesson.order+' 课'));
  if(lesson.term)assert.ok(html.includes(primary.terms[lesson.term-1].label));
}

test('independent A and B checks lead only to relevant first grade maths lessons',()=>{
  const destinations={quantity:'autumn-math-03',parts:'autumn-math-04',problem:'autumn-math-12',
    pattern:'spring-math-08',space:'autumn-math-09',votes:'spring-math-09'};
  for(const c of obs.checks.filter(c=>c.subject==='math')){
    const a=obs.checkEntry(c,{days:14,result:'0'},'A',0);
    const b=obs.checkEntry(c,{days:14,result:'0'},'B',a.due);
    const review=rows=>obs.checkReview(c,rows,obs.checkState(rows));
    assert.doesNotMatch(review([a]),/data-course=/);
    assert.doesNotMatch(review([a,{...b,material:'A'}]),/data-course=/);
    assert.doesNotMatch(review([a,{...b,at:0}]),/data-course=/);
    oneLesson(review([a,{...b,level:1,aid:3}]),c.course);
    if(destinations[c.skill])oneLesson(review([a,b]),destinations[c.skill]);
    else assert.doesNotMatch(review([a,b]),/data-course=|一年级|一上/);
  }
});

test('maths transfer is optional and needs ten first tries without hints or a missing flag',()=>{
  for(const [n,target] of [[11,'spring-math-12'],[21,'autumn-math-11'],[22,'spring-math-01'],
    [25,'spring-math-04'],[26,'spring-math-11'],[27,'spring-math-11'],[53,'spring-math-03'],[54,'spring-math-12']]){
    const c=maths(n),h=independent(c), render=r=>obs.mathFollowUp(c,r);
    const html=render(h);
    assert.match(html,/换个情境试一试/);
    assert.match(html,/选做/);
    oneLesson(html,target);
    for(const bad of [undefined,{}, {...h,passed:false}, {...h,evidence:h.evidence.slice(1)},
      {...h,evidence:Array(10)}, {...h,evidence:h.evidence.map(()=>({first:true}))}])assert.equal(render(bad),'');
    h.evidence[3].hinted=true;
    assert.doesNotMatch(render(h),/一年级|换个情境试一试/);
  }
  for(const c of [maths(17),maths(18),maths(32),Preschool.get('bridge-zh-01')]){
    assert.equal(obs.mathFollowUp(c,independent(c)),'');
  }
});

test('mixed practice uses the recorded skill, preserves first mistakes and gives a single prerequisite',()=>{
  for(const [n,targets] of [[53,[26,29,27,31,32,29,51,31,16,32]],[54,[29,29,31,32,29,31,32,29,31,32]]]){
    const c=maths(n);
    for(const [i,target] of targets.entries()){
      const h=independent(c);
      const row=h.evidence[i];
      if(i%2)row.hinted=true;
      else Object.assign(row,{first:false,corrected:true});
      h.evidence.reverse();
      const copy=JSON.stringify(h);
      const html=obs.mathFollowUp(c,h);
      assert.ok(html.includes(row.skill));
      oneLesson(html,maths(target).id);
      assert.equal(JSON.stringify(h),copy);
      row.skill='旧题';
      assert.equal(obs.mathFollowUp(c,h),'');
    }
  }
  const c=maths(54),h=independent(c);
  for(const i of [0,2,5])h.evidence[i].first=false;
  oneLesson(obs.mathFollowUp(c,h),'bridge-ma-31');
});

test('all 24 forest transfers display an existing goal and title, never changing previous results',()=>{
  let count=0;
  for(const c of Preschool.list('math').filter(c=>c.bridge)){
    const h=independent(c);
    const before=JSON.stringify(h);
    const html=obs.mathFollowUp(c,h);
    assert.equal(JSON.stringify(h),before);
    if(!html)continue;
    const target=primary.get(html.match(/data-course="([^"]+)"/)[1]);
    oneLesson(html,target.id);
    assert.ok(html.includes(target.goal));
    count++;
  }
  assert.equal(count,24);
});
