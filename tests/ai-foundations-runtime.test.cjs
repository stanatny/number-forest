const test=require('node:test');
const assert=require('node:assert/strict');
const registry=require('../src/ai-lessons.js');
const {prepare}=require('../src/ai-requests.js');
const {create}=require('../src/ai-progress.js');
const createLearners=require('../src/learners.js');
const clone=value=>JSON.parse(JSON.stringify(value));
const config={provider:'openrouter',model:'fixture:free',revision:1};
function planned(id,liveIndex=0){
  const course=registry.get(id),stages=clone(course.stages),stage=stages.filter(s=>s.type==='live')[liveIndex],index=stages.findIndex(s=>s.id===stage.id);
  return {course,stage,config,draft:{text:stage.prompt},active:{courseId:id,sessionId:'new-round',stageIndex:index,stageSnapshots:stages,completedStageIds:stages.slice(0,index).map(s=>s.id),drafts:{},results:{}}};
}
function reply(f,id,text='这是一份本轮候选。'){
  f.active.results[id]={live:[{source:'live',sessionId:f.active.sessionId,status:'received',reviewed:true,provider:config.provider,requestedModel:config.model,model:'actual-fixture',confirmedText:'本轮已经确认过的请求',text,recordedAt:1}],rehearsal:[],replay:[]};
}
function progressFixture(){
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i]??null,get length(){return map.size;}};
  const learners=createLearners(()=>storage);learners.create('测试孩子','叶');return {learners,progress:create(learners)};
}

test('a new goal can be wholly child-authored, and only explicitly confirmed task material is sent',()=>{
  const f=planned('ai-13');f.active.drafts['ai-13-stage-1']={text:'给故事里的一片叶子起一个名字。'};
  f.active.drafts['unrelated-private']={text:'不要发送的个人想法'};
  const plan=prepare(f);assert.equal(plan.canSend,true);assert.match(plan.input,/一片叶子/);assert.doesNotMatch(plan.input,/个人想法/);assert.deepEqual(plan.context,[]);
  f.active.completedStageIds=[];assert.equal(prepare(f).canSend,false,'typing alone does not confirm the material');
});

test('an explicit request material cannot bypass the private-observation boundary or carry unknown choices',()=>{
  const f=planned('ai-13');f.active.drafts['ai-13-stage-1']={selectedIds:['not-a-real-card']};
  assert.equal(prepare(f).canSend,false);
  f.active.drafts['ai-13-stage-1']={selectedIds:['cup']};f.active.stageSnapshots[0].localOnly=true;
  assert.equal(prepare(f).canSend,false,'a future author must not accidentally whitelist a private observation');
});

test('an optional real-world adjustment receives the chosen actual outcome, never an oral completion flag as fabricated evidence',()=>{
  const f=planned('ai-21',1),materials=f.active.stageSnapshots[1],observation=f.active.stageSnapshots[3];
  f.active.drafts[materials.id]={selectedIds:[materials.choices[0].id]};
  f.active.drafts[observation.id]={choiceId:observation.responseOptions[0].id,completed:true};
  f.active.drafts['ai-21-stage-1']={text:'这份独立尝试留在本机'};reply(f,'ai-21-stage-3');
  const plan=prepare(f);assert.equal(plan.canSend,true);assert.match(plan.input,new RegExp(observation.responseOptions[0].requestText));assert.doesNotMatch(plan.input,/独立尝试留在本机/);assert.equal(plan.context.length,1);
  f.active.drafts[observation.id]={completed:true};assert.equal(prepare(f).canSend,false,'no invented physical result is substituted for missing words');
});

test('authored continuation uses precisely the approved source and refuses a changed service/model',()=>{
  const f=planned('ai-17',1);for(const id of f.stage.conditionStageIds){const s=f.active.stageSnapshots.find(s=>s.id===id);f.active.drafts[id]={selectedIds:[s.choices[0].id],text:'这是孩子自己说的'+s.title};}
  reply(f,'ai-17-stage-2','前一次真实活动候选');
  f.active.results['unrelated']={live:[{...f.active.results['ai-17-stage-2'].live[0],text:'不能混进来的回应'}]};
  const plan=prepare(f);assert.equal(plan.canSend,true);assert.deepEqual(plan.context.map(x=>x.output),['前一次真实活动候选']);
  f.config={...config,model:'changed-model'};assert.equal(prepare(f).canSend,false);
});

test('skipping optional help survives resume and completes only required interactions without a phantom model result',()=>{
  const {progress}=progressFixture(),id='ai-19';let r=progress.start(id,{requireLive:true});
  progress.advance(id);progress.advance(id);assert.throws(()=>progress.skipOptional(id),/只有明确/);
  progress.recordResult(id,{stageId:'ai-19-stage-3',sessionId:r.active.sessionId,source:'live',requestId:'required',status:'received',text:'先看看哪张图里有风。',reviewed:true});
  progress.advance(id);progress.advance(id);r=progress.skipOptional(id);
  assert.equal(r.active.stageId,'ai-19-stage-6');assert.equal(r.active.results['ai-19-stage-5'],undefined);
  progress.leave();r=progress.start(id,{requireLive:true});assert.equal(r.active.stageId,'ai-19-stage-6');
  progress.finish(id);const sum=progress.summary(id);
  assert.equal(sum.completedRounds,1);assert.equal(sum.expectedLive,1);assert.equal(sum.liveCompleted,1);assert.equal(sum.liveAttempts,1);assert.equal(sum.optionalLiveCompleted,0);assert.equal(sum.optionalLiveSkipped,1);
});

test('a pending optional request must be cancelled before skip, and a failed attempt remains recorded after skip',()=>{
  const {progress}=progressFixture(),id='ai-19';let r=progress.start(id);
  for(let i=0;i<4;i++)progress.advance(id);
  const attempt={stageId:'ai-19-stage-5',sessionId:r.active.sessionId,source:'live',requestId:'optional',status:'pending',reviewed:false};
  progress.recordResult(id,attempt);assert.throws(()=>progress.skipOptional(id),/取消正在等待/);
  progress.recordResult(id,{...attempt,status:'failed'});r=progress.skipOptional(id);
  assert.equal(r.active.results[attempt.stageId].live[0].status,'failed');assert.equal(progress.summary(id).optionalLiveCompleted,0);assert.equal(progress.summary(id).liveAttempts,1);
});
test('a reviewed optional response cannot also be counted as skipped',()=>{
  const {progress}=progressFixture(),id='ai-19';const r=progress.start(id);
  for(let i=0;i<4;i++)progress.advance(id);
  progress.recordResult(id,{stageId:'ai-19-stage-5',sessionId:r.active.sessionId,source:'live',requestId:'optional-done',status:'received',reviewed:true,text:'再观察一下帽子周围发生了什么。'});
  assert.throws(()=>progress.skipOptional(id),/已经收到并核对/);
  assert.equal(progress.summary(id).optionalLiveCompleted,1);assert.equal(progress.summary(id).optionalLiveSkipped,0);
});
