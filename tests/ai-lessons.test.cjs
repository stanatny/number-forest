const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const registry=require('../src/ai-lessons.js');
const lessons={...registry,list:()=>registry.legacy()};

test('twelve stable glacier lessons have a three-part teaching order and bounded live budgets',()=>{
  const all=lessons.list();
  assert.equal(all.length,12);
  assert.equal(new Set(all.map(c=>c.id)).size,12);
  all.forEach((c,i)=>{
    assert.equal(c.id,'ai-'+String(i+1).padStart(2,'0'));
    assert.equal(c.order,i+1);
    assert.equal(c.subject,'ai');
    assert.equal(c.worldId,'glacier');
    assert.deepEqual(c.parkIds,['preschool']);
    assert.equal(c.categoryId,['ai-notice','ai-collaborate','ai-check-create'][Math.floor(i/4)]);
    assert.equal(c.duration,'15–20分钟');
    assert.ok(c.stages.length>=6 && c.stages.length<=8);
    assert.equal(c.maxCalls,c.stages.filter(s=>s.type==='live').length);
    assert.ok(c.maxCalls>=1 && c.maxCalls<=3);
    assert.equal(c.teachingSkippable,true);
    assert.ok(c.teaching.length>0 && c.teaching.every(p=>p.title && p.text));
  });
  assert.ok(lessons.get('ai-01').stages.some(s=>s.type==='live' && s.requiresImage));
});

test('activities include manipulable grouping, sequencing, evidence, live material and reflection',()=>{
  const kinds=new Set(lessons.list().flatMap(c=>c.stages.map(s=>s.type)));
  assert.deepEqual([...kinds].sort(),['choose','live','observe','reflect','sequence','sort']);
  for(const course of lessons.list()){
    assert.ok(new Set(course.stages.map(s=>s.type)).size>=3);
    assert.ok(course.stages.some(s=>s.homeActivity));
    assert.ok(course.stages.some(s=>s.type==='reflect'));
    assert.notEqual(course.stages.filter(s=>s.type==='choose').length,course.stages.length);
    assert.equal(new Set(course.stages.map(s=>s.id)).size,course.stages.length);
    for(const s of course.stages){
      assert.ok(s.title && s.instruction && s.scene);
      if(s.type==='sort'){
        assert.ok(s.items.length>1 && s.groups.length>1);
        assert.deepEqual(Object.keys(s.answer).sort(),s.items.map(i=>i.id).sort());
        assert.ok(Object.values(s.answer).every(id=>s.groups.some(g=>g.id===id)));
      }
      if(s.type==='sequence')assert.deepEqual([...s.answer].sort(),s.items.map(i=>i.id).sort());
      if(s.type==='choose' && s.answer!==undefined)assert.ok(s.choices.some(v=>v.id===s.answer));
      if(s.type==='observe' && s.answer)assert.ok(s.answer.every(id=>s.items.some(v=>v.id===id)));
    }
  }
});

test('every live stage has an explicit non-live rehearsal and human review prompts, never an answer key',()=>{
  for(const s of lessons.list().flatMap(c=>c.stages).filter(s=>s.type==='live')){
    assert.equal(typeof s.requiresImage,'boolean');
    assert.ok(s.prompt);
    assert.match(s.rehearsal,/案例演练，非本次实时结果/);
    assert.ok(s.reviewQuestion && s.observationPrompt);
    assert.equal(s.parentReviewRequired,true);
    assert.equal(s.assessmentMode,'unscored');
    assert.equal(s.answer,undefined);
    assert.doesNotMatch(s.prompt,/故意.*(?:答错|出错)|必须.*认错/);
  }
});

test('lesson ten separates training illustration from real inference and counting prompts do not reveal counts',()=>{
  const ten=lessons.get('ai-10');
  assert.equal(ten.trainingMode,'illustration-only');
  assert.equal(ten.actualTraining,false);
  assert.ok(ten.teaching.some(p=>/没有重新训练/.test(p.text)));
  const live=ten.stages.filter(s=>s.type==='live');
  assert.equal(live.length,1);
  assert.equal(live[0].requiresImage,true);
  assert.match(live[0].instruction,/不声称触发模型训练/);
  const actual=ten.stages.find(s=>s.title==='图解与实际操作');
  assert.equal(actual.answer,undefined,'offline rehearsal cannot be graded as a real invocation');
  assert.ok(actual.choices.some(c=>c.id==='rehearsal'));
  for(const s of lessons.get('ai-09').stages.filter(s=>s.type==='live')){
    assert.doesNotMatch(s.prompt,/[二三四五六七八九十\d]+(?:条鱼|个圆|个物品)/);
  }
  assert.ok(lessons.get('ai-03').stages.some(s=>s.type==='choose' && /重新训练/.test(s.instruction)));
});

test('companions are two human-like peers with standard Mandarin, not the AI device',()=>{
  assert.deepEqual(lessons.companions.map(p=>p.name),['小北','雪芽']);
  assert.deepEqual(lessons.companions.map(p=>p.gender),['boy','girl']);
  assert.deepEqual(lessons.companions.map(p=>p.species),['polar-bear','arctic-fox']);
  lessons.companions.forEach(p=>{assert.equal(p.locale,'zh-CN');assert.match(p.voiceInstruction,/标准普通话/);assert.match(p.role,/伙伴/);});
});

test('browser global and Node registry share immutable authored content',()=>{
  const context={};vm.createContext(context);
  vm.runInContext(fs.readFileSync(require.resolve('../src/ai-lessons.js'),'utf8'),context);
  assert.equal(context.AiLessons.get('ai-12').order,12);
  assert.ok(Object.isFrozen(lessons.get('ai-01').stages));
  const list=lessons.list();list.pop();
  assert.equal(lessons.list().length,12);
  assert.equal(lessons.get('unknown'),undefined);
});

test('clothing cards match existing artwork and authored color/use groupings',()=>{
  const course=lessons.get('ai-03');
  const sorts=course.stages.filter(s=>s.type==='sort');
  assert.deepEqual(sorts[0].items.map(i=>i.id),['glove','boots','blue-coat','yellow-coat']);
  assert.deepEqual(sorts[0].answer,{glove:'hand',boots:'foot','blue-coat':'body','yellow-coat':'body'});
  assert.deepEqual(sorts[1].answer,{glove:'blue',boots:'plain','blue-coat':'blue','yellow-coat':'blue'});
  assert.match(course.stages.find(s=>s.title==='同图换个标准').rehearsal,/黄外套的内衬也有蓝条纹/);
  for(const c of lessons.list())for(const s of c.stages)for(const i of [...s.items || [],...s.choices || []]){
    if(i.image)assert.ok(fs.existsSync(path.join(__dirname,'..',i.image)),i.image);
  }
  assert.ok(sorts[0].items.every(i=>i.image));
  assert.ok(lessons.list().every(c=>c.voiceIntro));
});

test('count cards use the displayed fish artwork and default revision provides a concrete condition',()=>{
  for(const id of ['ai-08','ai-09']){
    const fish=lessons.get(id).stages.find(s=>s.scene==='count' && s.type==='observe').items;
    assert.ok(fish.every(i=>i.image==='assets/preschool/oasis-cards/fish.webp'));
  }
  const newPicture=lessons.get('ai-10').stages.find(s=>s.scene==='gloves-new');
  assert.match(newPicture.rehearsal,/一双蓝色手套/);
  const revision=lessons.get('ai-11').stages.filter(s=>s.type==='live')[1];
  assert.match(revision.prompt,/只有一盒积木，需要轮流使用/);
  assert.doesNotMatch(revision.prompt,/孩子确认的一个新条件/);
  assert.match(revision.rehearsal,/交换/);
});

test('counting cards keep stable IDs without spoken ordinal answer clues',()=>{
  const fishStages=['ai-08','ai-09'].map(id=>lessons.get(id).stages.find(s=>s.type==='observe' && s.scene==='count'));
  for(const stage of fishStages){
    assert.deepEqual(stage.items.map(i=>i.id),['fish-1','fish-2','fish-3']);
    assert.ok(stage.items.every(i=>i.label==='小鱼'));
  }
  const cups=lessons.get('ai-08').stages.find(s=>s.type==='observe' && s.scene==='count-new').items;
  assert.deepEqual(cups.map(i=>i.id),['cup-1','cup-2','cup-3','cup-4']);
  assert.ok(cups.every(i=>i.label==='杯子'));
  for(const course of lessons.list())for(const stage of course.stages){
    for(const item of [...stage.items || [],...stage.choices || []]){
      if(/^fish-\d+$/.test(item.id))assert.equal(item.label,'小鱼');
      if(/^cup-\d+$/.test(item.id))assert.equal(item.label,'杯子');
    }
  }
});

test('visible clue choices identify glove parts with explicit focus and story seals use their own artwork',()=>{
  const clue=lessons.get('ai-02').stages[0];
  assert.deepEqual(clue.items.map(i=>[i.id,i.label,i.focus]),[
    ['thumb','拇指','thumb'],['fingers','分开的手指','fingers'],['cuff','手腕口','cuff']]);
  assert.ok(clue.items.every(i=>i.image==='assets/preschool/bay-cards/glove.webp'));
  for(const course of lessons.list())for(const s of course.stages){
    for(const i of [...s.items || [],...s.choices || []].filter(i=>i.id==='seal')){
      assert.equal(i.image,'assets/preschool/bay-actions/seal.webp');
    }
  }
});
