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
