const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const curriculum=require('../src/ai-curriculum-v2.js');
const root=path.resolve(__dirname,'..');

test('AI foundations use new stable IDs and child-owned tasks without reinterpreting legacy completion',()=>{
  assert.deepEqual(curriculum.courses.map(c=>c.id),Array.from({length:12},(_,i)=>'ai-'+(i+13)));
  assert.deepEqual(curriculum.courses.map(c=>c.order),Array.from({length:12},(_,i)=>i+1));
  assert.equal(curriculum.categories.length,4);
  assert.ok(Object.isFrozen(curriculum));
  for(const course of curriculum.courses){
    assert.ok(Object.isFrozen(course.stages));
    assert.ok(course.mission&&course.artifact&&course.childOutcomes.length);
    assert.ok(course.teaching.length>=2&&course.teaching.length<=3);
    assert.ok(course.stages.length>=4&&course.stages.length<=6);
    assert.ok(curriculum.categories.some(category=>category.id===course.categoryId));
    assert.equal(course.actualTraining,false);
  }
  const browser={};
  vm.runInNewContext(fs.readFileSync(path.join(root,'src/ai-curriculum-v2.js'),'utf8'),browser);
  assert.equal(JSON.stringify(browser.AiCurriculumV2),JSON.stringify(curriculum));
});

test('authored request dependencies cannot expose private work or make an optional call secretly mandatory',()=>{
  for(const course of curriculum.courses){
    const required=course.stages.filter(s=>s.type==='live'&&!s.optional);
    assert.ok(required.length>=1&&required.length<=2);
    assert.ok(course.maxCalls>=required.length&&course.maxCalls<=3);
    const previous=new Map();
    for(const stage of course.stages){
      for(const field of ['conditionStageIds','contextStageIds','sourceStageIds','compareDraftStageIds']){
        for(const id of stage[field]||[])assert.ok(previous.has(id),course.id+' '+stage.id+' '+field+' must refer to an earlier stage');
      }
      if(stage.type==='live'){
        for(const id of stage.conditionStageIds)assert.notEqual(previous.get(id).localOnly,true,'private first ideas/observations must not be submitted');
        for(const id of stage.contextStageIds){
          assert.equal(previous.get(id).type,'live');
          assert.notEqual(previous.get(id).optional,true,'a skipped optional call cannot block a later call');
        }
        assert.equal(stage.parentReviewRequired,true);
        assert.equal(stage.assessmentMode,'unscored');
        assert.ok(stage.prompt&&stage.reviewQuestion&&stage.observationPrompt);
      }
      if(stage.type==='review'){
        assert.equal(stage.localOnly,true);
        assert.equal(stage.answer,undefined,'a reaction to a real reply is not automatically right/wrong');
        for(const id of stage.sourceStageIds){
          assert.equal(previous.get(id).type,'live');
          assert.notEqual(previous.get(id).optional,true,'review must remain possible when extra help is skipped');
        }
      }
      for(const field of ['items','choices','responseOptions'])for(const item of stage[field]||[]){
        assert.ok(item.id&&item.label&&item.image);
        assert.ok(fs.existsSync(path.join(root,item.image)),item.image);
        if(stage.type==='plan')assert.ok(item.requestText,'selected cards must represent actual request content');
      }
      previous.set(stage.id,stage);
    }
  }
});

test('the evidence lesson uses independent real pictures without sending the child’s own baseline as the answer',()=>{
  const course=curriculum.courses.find(c=>c.id==='ai-20');
  const live=course.stages.filter(s=>s.type==='live');
  assert.equal(live.length,2);
  for(const stage of live){
    assert.equal(stage.requiresImage,true);
    assert.deepEqual(stage.conditionStageIds,[]);
    assert.deepEqual(stage.contextStageIds,[]);
  }
  assert.equal(course.stages[0].localOnly,true);
  const helper=curriculum.courses.find(c=>c.id==='ai-19');
  assert.equal(helper.stages[0].localOnly,true,'the initial story-card order must not leak into a method-only hint');
});

test('expression practice keeps the child’s own words in the next actual request rather than requiring card selection',()=>{
  const planned={'ai-16':[1,2],'ai-17':[1,3],'ai-18':[1,3],'ai-24':[1,2]};
  for(const [id,numbers] of Object.entries(planned)){
    const course=curriculum.courses.find(c=>c.id===id);
    assert.ok(course.contentVersion>(id==='ai-16'?4:3),'new rounds must not silently reuse the published task version');
    for(const number of numbers){
      const index=course.stages.findIndex(s=>s.id===`${id}-stage-${number}`),stage=course.stages[index];
      assert.equal(stage.type,'plan');
      const originalWords=['ai-18-stage-3','ai-24-stage-2'].includes(stage.id);
      assert.equal(stage.planEntry,originalWords?'own-words':'card-or-words');
      assert.equal(!!stage.requireOwnWords,originalWords);
      assert.equal(stage.allowCustom,true,'a child may express a different idea instead of choosing a preset card');
      assert.equal(stage.localOnly,false,'confirmed task words must be eligible for the explicit request');
      const next=course.stages.slice(index+1).find(s=>s.type==='live');
      assert.ok(next.conditionStageIds.includes(stage.id),'the following actual request must include this confirmed expression');
      assert.equal(stage.answer,undefined,'own words cannot be an automatically scored standard sentence');
    }
    for(const stage of course.stages.filter(s=>s.type==='live')){
      assert.equal(stage.expressionInput,true,'author instructions and child input must have different roles');
      assert.ok(stage.prompt.trim(),'bounded author instructions remain present even when the child input starts empty');
    }
  }
});

test('optional child sketches have explicit provenance and do not turn private review into an upload',()=>{
  const expected=new Map([
    ['ai-16-stage-3',undefined],['ai-18-stage-2',undefined],['ai-18-stage-4','ai-18-stage-2'],
    ['ai-24-stage-3',undefined],['ai-24-stage-5','ai-24-stage-3']
  ]);
  const actual=[];
  for(const course of curriculum.courses){
    const previous=new Map();
    for(const stage of course.stages){
      if(stage.sketch?.enabled){
        actual.push(stage.id);
        assert.equal(stage.type,'live');
        assert.ok(expected.has(stage.id),'a sketch upload must belong to an explicitly authored child task');
        assert.equal(stage.requiresImage,false,'the child can still choose a words-only route');
        assert.equal(stage.sketch.fromStageId,expected.get(stage.id));
        if(stage.sketch.fromStageId){
          const source=previous.get(stage.sketch.fromStageId);
          assert.equal(source?.type,'live');
          assert.equal(source.sketch?.enabled,true,'reuse must refer to a previous eligible drawing, not arbitrary private work');
        }
      }
      previous.set(stage.id,stage);
    }
  }
  assert.deepEqual(actual.sort(),[...expected.keys()].sort());
  const project=curriculum.courses.find(c=>c.id==='ai-24'),review=project.stages[3],followup=project.stages[4];
  assert.equal(review.localOnly,true);
  assert.equal(followup.optional,true);
  assert.equal(followup.requestOwnWords,true,'an optional actual modification needs words explicitly provided in this step');
  assert.ok(followup.requestPlaceholder&&followup.requestHelp);
  assert.ok(!followup.conditionStageIds.includes(review.id),'private adoption/rejection notes cannot be sent automatically');
  assert.deepEqual(followup.contextStageIds,['ai-24-stage-3']);
});

test('revised spoken instructions use new keys while the stage IDs and call budgets stay stable',()=>{
  const versions={
    'ai-16':{count:5,calls:2,changed:[1,2,3,4]},
    'ai-17':{count:6,calls:3,changed:[1,3]},
    'ai-18':{count:6,calls:3,changed:[1,2,3,4,5]},
    'ai-24':{count:6,calls:3,changed:[1,2,3,5]}
  };
  const keys=new Set();
  for(const [id,expected] of Object.entries(versions)){
    const course=curriculum.courses.find(c=>c.id===id);
    assert.equal(course.stages.length,expected.count);
    assert.equal(course.maxCalls,expected.calls);
    assert.deepEqual(course.stages.map(s=>s.id),Array.from({length:expected.count},(_,i)=>`${id}-stage-${i+1}`));
    for(const number of expected.changed){
      const stage=course.stages[number-1];
      assert.equal(stage.voiceKey,stage.id+(stage.planEntry==='card-or-words'?':choose-or-say':':expression-v2'));
      assert.equal(stage.voiceInstruction,stage.instruction);
      assert.ok(!keys.has(stage.voiceKey),'a new instruction cannot overwrite another spoken cue');
      keys.add(stage.voiceKey);
    }
  }
  assert.equal(keys.size,15);
});
