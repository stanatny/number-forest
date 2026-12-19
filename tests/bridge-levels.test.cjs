const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
for(const file of ['math','chinese','english','math-challenge','words','calculation','hanzi','bay-bank','literacy','levels','observation']){
  require('../src/bridge-'+file+'.js');
}
require('../src/learning-paths.js');
require('../src/preschool.js');
const {Preschool:lib,BridgeLevels:levels,BridgeObservation:obs}=globalThis;

test('the stage chooser partitions all 378 lessons in curriculum order',()=>{
  for(const [s,n] of [['math',72],['chinese',156],['english',150]]){
    const courses=lib.list(s);
    assert.equal(courses.length,n);
    const groups=levels.sections(s,courses);
    assert.deepEqual(groups.flatMap(g=>g.lessons.map(c=>c.id)),courses.map(c=>c.id));
    assert.ok(groups.every(g=>g.lessons.length>=4 && g.lessons.length<=18));
    for(const c of courses){
      assert.equal(c.questions.length,10);
      assert.equal(ParkLearningPaths.position(s,c.id),c.order);
    }
  }
  assert.equal(new Set(obs.home.map(c=>c.id)).size,12);
  assert.ok(obs.home.every(c=>!lib.get(c.id)));
});

test('each new character and word has separate listening and sentence trials',()=>{
  for(const [s,bank,n] of [['english',BridgeBayBank,570],['chinese',BridgeHanzi,600]]){
    const en=s==='english';
    const courses=lib.list(s).filter(c=>c.lexical);
    const entries=bank.flatMap(g=>g.items);
    const words=new Set(entries.map(i=>i.word));
    assert.equal(courses.length*5,n);
    assert.equal(words.size,n);
    assert.equal(new Set(entries.map(i=>i.example)).size,n);
    assert.equal(new Set(courses.flatMap(c=>c.questions.filter(q=>q.passage).map(q=>q.passage))).size,n);
    if(en)assert.equal(entries.filter(i=>i.word.includes(' ')).length,28);
    const old=lib.list(s).filter(c=>!c.lexical && c.wordList).flatMap(c=>c.wordList);
    assert.equal(old.length,120);
    for(const w of en?old:old.join(''))assert.ok(words.has(w),w);
    for(const [k,c] of courses.entries()){
      const lines=lib.voiceLines(c);
      if(en)assert.doesNotMatch(JSON.stringify([c.pages,c.questions,c.transfer]),/\p{Script=Han}/u);
      for(const item of bank[k].items){
        const [hear,read]=c.questions.filter(q=>q.target===item.word);
        assert.equal(hear.wordMode,'listen');
        assert.equal(read.wordMode,'read');
        assert.ok(!hear.passage && !read.listen && lines.has(hear.listen));
        assert.ok(read.independentSource && read.silentOptions && !lines.has(read.passage));
        assert.ok(!c.pages.some(p=>p.text===read.explain),item.word);
        for(const q of [hear,read]){
          assert.equal(q.options.length,3);
          assert.equal(new Set(q.options).size,3);
          assert.equal(q.options[q.answer],item.word);
          assert.ok(q.options.every(w=>words.has(w)),q.options.join(','));
        }
        assert.deepEqual(read.options.filter(w=>w!==item.word),item.wrong);
        assert.equal(read.passage.replaceAll(en?'___':'□',item.word),read.explain);
        if(!en)assert.ok(!read.passage.includes(item.word));
      }
    }
  }
});

test('九九 records use first submission date, even after correction, review, or resume',()=>{
  const courses=lib.list('math').filter(c=>c.shuffle);
  const c=courses[0],i=c.questions.findIndex(q=>q.recall),f=c.questions[i].fact;
  const saved={history:[]};
  const lookup=()=>levels.facts(courses,item=>item===c?saved:{history:[]});
  const cell=()=>lookup().get(f.a+f.op+f.b);
  const day=new Date(2026,1,1,12).getTime();
  function run(d,first=true,hinted=false){
    saved.history.push({finishedAt:day+900000000,evidence:[{firstAt:day+d*86400000,fact:f,first,hinted,corrected:!first}]});
  }
  assert.equal(lookup().size,162);
  run(0);run(0);assert.equal(cell().days.size,1);
  run(1);assert.equal(cell().days.size,2);
  run(2,false);assert.equal(cell().days.size,0);assert.ok(cell().miss);
  run(3);run(4,true,true);assert.equal(cell().days.size,0);
  saved.active={questionOrder:[i],answers:[{first:true,firstAt:day+5*86400000}]};
  assert.equal(cell().days.size,1);
});

test('each lesson pack plays in isolation, including IDs over 99',()=>{
  const index={atob};
  const asset=name=>fs.readFileSync(__dirname+'/../assets/preschool/'+name+'.js','utf8');
  vm.runInNewContext(asset('voice-index'),index);
  for(const c of lib.list()){
    const ctx={};
    vm.runInNewContext(asset('voice-packs/'+index.PreschoolVoicePacks[c.id]),ctx);
    for(const speaker of c.subject==='english'?['paopao','fanfan']:['teacher']){
      assert.deepEqual(new Set(Object.keys(ctx.PreschoolAudio[speaker])),lib.voiceLines(c),c.id);
    }
  }
});
