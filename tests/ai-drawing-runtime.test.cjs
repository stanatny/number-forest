const test=require('node:test');
const assert=require('node:assert/strict');
const lessons=require('../src/ai-lessons.js');
const {prepare}=require('../src/ai-requests.js');
const sketch=require('../src/ai-sketch.js');
const {create}=require('../src/ai-progress.js');
const createLearners=require('../src/learners.js');
const config={provider:'openrouter',model:'drawing-fixture',capabilities:{text:true,image:true}};
const drawing={version:1,strokes:[[[100,100],[800,100],[800,800]],[[500,500]]]};
function fixture(id='ai-16',number=0){
  const course=lessons.get(id),stages=structuredClone(course.stages),stage=stages.filter(s=>s.type==='live')[number],index=stages.indexOf(stage);
  const active={courseId:id,sessionId:'drawing-round',stageIndex:index,stageSnapshots:stages,completedStageIds:stages.slice(0,index).map(s=>s.id),drafts:{},results:{}};
  for(const s of stages.slice(0,index))if(s.type==='plan')active.drafts[s.id]={selectedIds:[],text:'我想用自己的办法'+s.title};
  return {course,stage,active,config,draft:{text:''}};
}
function sourceReply(f,id){
  f.active.results[id]={live:[{source:'live',requestId:'source-reply',status:'received',reviewed:true,sessionId:f.active.sessionId,provider:config.provider,requestedModel:config.model,confirmedText:'我想介绍自己画的杯子',text:'你画的旁边是什么？',recordedAt:1,inputDrawing:drawing,imageHash:'a'.repeat(64)}]};
}
function storageFixture(){
  const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i]??null,get length(){return map.size;}};
  const learners=createLearners(()=>storage);learners.create('草图孩子','叶');return {learners,progress:create(learners),map};
}

test('card and own-word answers are independently complete and only the active answer reaches the model',()=>{
  const f=fixture('ai-17'),first=f.active.stageSnapshots[0],blocks=first.choices.find(c=>c.id==='blocks');
  const answer={planMode:'cards',selectedIds:[blocks.id],text:'我自己剪一只小纸狗'};
  f.active.drafts[first.id]=answer;
  const cards=prepare(f);
  assert.equal(cards.canSend,true);
  assert.ok(cards.input.includes(blocks.label));
  assert.doesNotMatch(cards.input,/小纸狗/);
  answer.planMode='words';
  const words=prepare(f);
  assert.equal(words.canSend,true);
  assert.match(words.input,/小纸狗/);
  assert.ok(!words.input.includes(blocks.label));
  answer.text='  ';
  assert.equal(prepare(f).canSend,false,'a parked card cannot validate an empty custom answer');
  answer.planMode='cards';answer.selectedIds=[];answer.text='我自己剪一只小纸狗';
  assert.equal(prepare(f).canSend,false,'parked words cannot validate an empty card answer');
});

test('word-only production tasks and archived mandatory expression still require what the child actually said',()=>{
  for(const id of ['ai-19','ai-16']){
    const f=fixture(id),source=f.active.stageSnapshots.find(s=>id==='ai-19'?s.planEntry==='own-words':s.type==='plan');
    if(id==='ai-16'){
      delete source.planEntry;
      source.requireOwnWords=true;
    }
    f.active.drafts[source.id]={selectedIds:[source.choices[0].id],text:''};
    assert.equal(prepare(f).canSend,false);
    f.active.drafts[source.id].text='我想用三片叶子，请只提醒我第一步';
    const plan=prepare(f);
    assert.equal(plan.canSend,true);
    assert.match(plan.input,/三片叶子/);
    assert.ok(!plan.input.includes(source.choices[0].requestText));
  }
});

test('attached drawings require valid ink, a PNG hash and a tested image model before requests are enabled',()=>{
  const f=fixture();f.draft={drawing,drawingAttached:true,drawingHash:'a'.repeat(64)};
  assert.equal(prepare(f).canSend,true);
  assert.match(prepare(f).input,/黑白简笔画/);
  f.draft.drawing=sketch.empty();assert.equal(prepare(f).canSend,false);
  f.draft.drawing=drawing;f.draft.drawingHash='not-a-hash';assert.equal(prepare(f).canSend,false);
  f.draft.drawingHash='a'.repeat(64);f.config={...config,capabilities:{text:true,image:false}};
  assert.equal(prepare(f).canSend,false);
  f.draft.drawingAttached=false;assert.equal(prepare(f).canSend,true,'the text-only alternative is still available');
});

test('changing a drawing changes the confirmation stamp and cannot reuse an earlier failed request',()=>{
  const f=fixture();f.draft={drawing,drawingAttached:true,drawingHash:'a'.repeat(64)};
  const original=prepare(f);f.active.results[f.stage.id]={live:[{source:'live',sessionId:f.active.sessionId,requestId:'drawing-request',provider:config.provider,requestedModel:config.model,status:'failed'}]};
  Object.assign(f.draft,{requestId:'drawing-request',attemptInput:original.input,contextStamp:original.contextStamp});
  assert.equal(prepare(f).reuse,true);
  f.draft.drawingHash='b'.repeat(64);const changed=prepare(f);
  assert.notEqual(changed.contextStamp,original.contextStamp);assert.equal(changed.reuse,false);assert.equal(changed.newAttemptRequired,true);
});

test('later visual steps do not silently acquire a preceding drawing from text-only conversation context',()=>{
  const f=fixture('ai-18',1);sourceReply(f,'ai-18-stage-2');
  const plan=prepare(f);assert.equal(plan.canSend,true);assert.equal(plan.context.length,1);
  assert.equal(plan.context[0].image,undefined);assert.doesNotMatch(plan.input,/附图是孩子的黑白简笔画/);
  f.draft={drawing,drawingAttached:true,drawingHash:'a'.repeat(64)};
  assert.match(prepare(f).input,/附图是孩子的黑白简笔画/,'the current stage must explicitly attach its picture');
});

test('the project modification is the child’s current explicit request, while the private judgement remains local',()=>{
  const f=fixture('ai-24',1);sourceReply(f,'ai-24-stage-3');
  f.active.drafts['ai-24-stage-4']={text:'私人比较只留本机'};
  assert.equal(prepare(f).canSend,false,'a generic alternative is no longer substituted for absent modification words');
  f.draft.text='我想把帽子改成黄色，其他保留';
  const plan=prepare(f);assert.equal(plan.canSend,true);assert.match(plan.input,/帽子改成黄色/);assert.doesNotMatch(plan.input,/私人比较只留本机/);
});

test('drafts persist bounded strokes and hashes without image Base64, and confirmed request drawings remain immutable copies',()=>{
  const {learners,progress,map}=storageFixture();progress.start('ai-16');
  const value=structuredClone(drawing);
  progress.saveDraft('ai-16',{drawing:value,drawingUndo:value,drawingAttached:true,drawingHash:'a'.repeat(64),image:'data:image/png;base64,secret'});
  value.strokes[0][0][0]=900;
  const record=progress.load('ai-16'),id=record.active.stageId;
  assert.equal(record.active.drafts[id].drawing.strokes[0][0][0],100);
  assert.doesNotMatch(JSON.stringify([...map.values()]),/data:image|base64,secret/);
  progress.saveDraft('ai-16',{drawing:{...drawing,credential:'secret'},drawingHash:'broken'});
  assert.deepEqual(progress.load('ai-16').active.drafts[id].drawing,drawing);
  assert.equal(progress.load('ai-16').active.drafts[id].drawingHash,'');
  const live=record.active.stageSnapshots.find(s=>s.type==='live');
  const result={stageId:live.id,sessionId:record.active.sessionId,source:'live',requestId:'keep-picture',status:'pending',reviewed:false,inputDrawing:drawing,imageHash:'a'.repeat(64)};
  progress.recordResult('ai-16',result);
  progress.recordResult('ai-16',{...result,status:'received',text:'我还看不清，你画的是谁？',reviewed:true});
  progress.saveDraft('ai-16',{drawing:sketch.empty(),drawingAttached:false,drawingUndo:null});
  assert.deepEqual(progress.load('ai-16').active.results[live.id].live[0].inputDrawing,drawing);
  const other=learners.create('另一个孩子','叶');assert.equal(learners.current().id,other.id);
  assert.equal(learners.get('course.ai-16'),null,'a second learner cannot acquire the first learner’s drawing');
});

test('pre-update rounds retain their original snapshots; a fresh exploration enables the drawing edition and archives the old one',()=>{
  const {learners,progress}=storageFixture();progress.start('ai-18');progress.leave();
  const saved=learners.get('course.ai-18');saved.active.contentVersion=1;
  saved.active.stageSnapshots[0].instruction='historical instruction';
  for(const s of saved.active.stageSnapshots){delete s.sketch;delete s.requireOwnWords;delete s.expressionInput;delete s.voiceKey;}
  learners.set('course.ai-18',saved);
  const old=progress.start('ai-18',{requireLive:true});assert.equal(old.active.contentVersion,1);assert.equal(old.active.stageSnapshots[0].instruction,'historical instruction');
  const fresh=progress.start('ai-18',{restart:true,requireLive:true});assert.equal(fresh.active.contentVersion,lessons.get('ai-18').contentVersion);assert.ok(fresh.active.stageSnapshots.some(s=>s.sketch?.enabled));
  assert.equal(fresh.archived.at(-1).stageSnapshots[0].instruction,'historical instruction');
});
