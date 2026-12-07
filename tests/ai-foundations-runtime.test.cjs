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
function finishPractice(progress,id){
  const a=progress.load(id).active;
  progress.confirmPractice(id,a.sessionId,true);
  progress.completeBridge(id,a.sessionId);
}
function meetApplication(progress,id){
  const a=progress.load(id).active,taskId=a.learningCheck.application.id;
  const evidence=id==='ai-19'?['两块都是蓝色','教我对一对边试试']:['给飞机换个名字','它转着圈飞'];
  const answer=evidence.join('，')+'。';
  progress.saveApplicationDraft(id,taskId,answer);
  progress.recordApplicationReview(id,{sessionId:a.sessionId,taskId,answer,result:{verdict:'met',feedback:'你说明了自己的办法。',nextStep:'',evidence}});
  if(a.assessmentMode==='first-submissions'){
    let previous=taskId;
    for(const task of a.learningCheck.extraApplications){
      progress.nextApplication(id,a.sessionId,previous);
      const quotes=task.followUps.map((_,i)=>'我的新发现'+i),words=quotes.join('，');
      progress.saveApplicationDraft(id,task.id,words);
      progress.recordApplicationReview(id,{sessionId:a.sessionId,taskId:task.id,answer:words,result:{verdict:'met',feedback:'说清楚了。',nextStep:'',evidence:quotes}});
      previous=task.id;
    }
  }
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
  progress.recordResult(id,{stageId:'ai-19-stage-3',sessionId:r.active.sessionId,source:'live',requestId:'required',status:'received',text:'先看看底下一层的积木有没有对齐。',reviewed:true});
  progress.advance(id);progress.advance(id);r=progress.skipOptional(id);
  assert.equal(r.active.stageId,'ai-19-stage-6');assert.equal(r.active.results['ai-19-stage-5'],undefined);
  progress.leave();r=progress.start(id,{requireLive:true});assert.equal(r.active.stageId,'ai-19-stage-6');
  progress.advance(id);r=progress.beginCheck(id);
  assert.deepEqual(r.active.bridgeResponse.materials.map(m=>m.quote),['先看看底下一层的积木有没有对齐。']);
  assert.throws(()=>progress.completeBridge(id,r.active.sessionId),/先留下/);
  assert.throws(()=>progress.pickBridge(id,r.active.sessionId,0),/试做/);
  progress.confirmPractice(id,r.active.sessionId,true);
  progress.confirmPractice(id,r.active.sessionId,false);
  assert.throws(()=>progress.completeBridge(id,r.active.sessionId),/先留下/);
  finishPractice(progress,id);
  assert.equal(progress.load(id).active.bridgeResponse.draft,'','an oral reply does not invent a written answer');
  for(const q of r.active.learningCheck.questions){progress.answerCheck(id,q.id,q.answer);progress.nextCheck(id,q.id);}
  meetApplication(progress,id);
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


test('learning checks keep the first answer through retries and resume, and do not permit premature completion',()=>{
  const {progress}=progressFixture(),id='ai-13';
  let round=progress.start(id).active;
  assert.throws(()=>progress.beginCheck(id),/先完成/);
  for(const _ of round.stageSnapshots)progress.advance(id);
  assert.throws(()=>progress.finish(id),/随堂小测/);
  round=progress.beginCheck(id).active;finishPractice(progress,id);
  const [first,...rest]=round.learningCheck.questions;
  const wrong=q=>q.choices.find(c=>c.id!==q.answer).id;
  assert.throws(()=>progress.nextCheck(id,first.id),/先试着/);
  assert.throws(()=>progress.answerCheck(id,first.id,'made-up'),/一个回答/);
  progress.answerCheck(id,first.id,wrong(first));progress.leave();round=progress.start(id).active;
  assert.equal(round.checkIndex,0);assert.equal(round.checkAnswers[first.id].first,wrong(first));
  progress.answerCheck(id,first.id,first.answer);progress.answerCheck(id,first.id,wrong(first));
  assert.deepEqual(progress.load(id).active.checkAnswers[first.id],{first:wrong(first),last:first.answer});
  progress.nextCheck(id,first.id);assert.throws(()=>progress.nextCheck(id,first.id),/已变化/);
  for(const q of rest){progress.answerCheck(id,q.id,q.answer);progress.nextCheck(id,q.id);}
  meetApplication(progress,id);
  const saved=progress.finish(id).history.at(-1);
  assert.equal(progress.summary(id).checkOutcome,'corrected');assert.equal(saved.liveAttempts,0);
  assert.deepEqual(saved.results,{});assert.equal(Object.keys(saved.checkAnswers).length,round.learningCheck.questions.length);
  assert.equal(progress.finish(id).history.length,1);
});

test('old rounds retain their original activities and never acquire an invented check result',()=>{
  const {learners,progress}=progressFixture(),id='ai-13',old=progress.start(id);
  progress.leave();delete old.active.learningCheck;delete old.active.checkAnswers;
  learners.set('course.'+id,old);
  const oldRound=progress.start(id).active;assert.equal(oldRound.learningCheck,undefined);
  for(const _ of oldRound.stageSnapshots)progress.advance(id);
  progress.finish(id);assert.equal(progress.summary(id).checkOutcome,'unassessed');
  const newRound=progress.start(id).active;assert.ok(newRound.learningCheck);
  for(const _ of newRound.stageSnapshots)progress.advance(id);
  progress.beginCheck(id);finishPractice(progress,id);
  for(const q of newRound.learningCheck.questions){
    progress.answerCheck(id,q.id,q.choices.find(c=>c.id!==q.answer).id);progress.nextCheck(id,q.id);
  }
  meetApplication(progress,id);
  progress.finish(id);assert.equal(progress.summary(id).checkOutcome,'practice');
  assert.equal(progress.load(id).history[0].checkAnswers,undefined);
});

test('application reviews bind to the saved round and draft; unanswered, unclear and revised drafts cannot finish',()=>{
  const {progress}=progressFixture(),id='ai-13',a=progress.start(id).active,taskId=a.learningCheck.application.id;
  const answer='换个名字吧';
  assert.throws(()=>progress.saveApplicationDraft(id,taskId,answer),/表达题已变化/);
  for(const _ of a.stageSnapshots)progress.advance(id);
  progress.beginCheck(id);progress.confirmPractice(id,a.sessionId,true);progress.completeBridge(id,a.sessionId);
  for(const q of a.learningCheck.questions){progress.answerCheck(id,q.id,q.answer);progress.nextCheck(id,q.id);}
  assert.throws(()=>progress.finish(id),/交给 AI/);
  assert.throws(()=>progress.saveApplicationDraft(id,taskId,'x'.repeat(401)),/最多 400/);
  assert.throws(()=>progress.saveApplicationDraft(id,taskId,'Bearer fixture-credential'),/连接信息/);
  progress.saveApplicationDraft(id,taskId,answer);
  const review={sessionId:a.sessionId,taskId,answer,result:{verdict:'unclear',feedback:'还想听听你的办法。',nextStep:'可以说说谁来选吗？',evidence:['','']}};
  assert.throws(()=>progress.recordApplicationReview(id,{...review,sessionId:'different'}),/已经变化/);
  assert.throws(()=>progress.recordApplicationReview(id,{...review,answer:'另一份回答'}),/已经变化/);
  assert.throws(()=>progress.recordApplicationReview(id,{...review,result:{verdict:'maybe'}}),/完整反馈/);
  progress.recordApplicationReview(id,review);
  assert.throws(()=>progress.finish(id),/交给 AI/);
  progress.leave();assert.equal(progress.start(id).active.applicationResponse.first.verdict,'unclear');
  const revised='请给我的纸飞机想个名，它会绕个圈又回来。';
  progress.saveApplicationDraft(id,taskId,revised);
  progress.recordApplicationReview(id,{...review,answer:revised,result:{verdict:'met',feedback:'你把飞机怎么飞说清了。',nextStep:'',evidence:['给我的纸飞机想个名','绕个圈又回来']}});
  progress.saveApplicationDraft(id,taskId,answer);
  assert.throws(()=>progress.finish(id),/交给 AI/);
  progress.saveApplicationDraft(id,taskId,revised);
  const saved=progress.finish(id).history.at(-1).applicationResponse;
  assert.equal(saved.first.answer,answer);assert.equal(saved.last.answer,revised);
});

test('rounds saved before the open application keep their original last question and can still finish',()=>{
  const {learners,progress}=progressFixture(),id='ai-13',saved=progress.start(id);
  progress.leave();delete saved.active.learningCheck.application;delete saved.active.learningCheck.bridge;
  learners.set('course.'+id,saved);
  const a=progress.start(id).active;
  for(const _ of a.stageSnapshots)progress.advance(id);
  progress.beginCheck(id);
  for(const q of a.learningCheck.questions){progress.answerCheck(id,q.id,q.answer);progress.nextCheck(id,q.id);}
  assert.equal(progress.finish(id).history[0].applicationResponse,undefined);
});

test('a child may finish with the model’s suggestion on the unchanged answer, even if all choices were correct',()=>{
  const {progress}=progressFixture(),id='ai-13',a=progress.start(id).active,taskId=a.learningCheck.application.id;
  for(const _ of a.stageSnapshots)progress.advance(id);
  progress.beginCheck(id);progress.confirmPractice(id,a.sessionId,true);progress.completeBridge(id,a.sessionId);
  for(const q of a.learningCheck.questions){progress.answerCheck(id,q.id,q.answer);progress.nextCheck(id,q.id);}
  const answer='我挑月亮号。',result={verdict:'revise',feedback:'你说了谁来选。',nextStep:'你想请 AI 做什么？',evidence:['','我挑月亮号']};
  progress.saveApplicationDraft(id,taskId,answer);
  progress.recordApplicationReview(id,{sessionId:a.sessionId,taskId,answer,result});
  progress.saveApplicationDraft(id,taskId,'我来选红色的。');
  assert.throws(()=>progress.finish(id),/现在的回答/);
  progress.saveApplicationDraft(id,taskId,answer);
  assert.equal(progress.finish(id).history[0].applicationResponse.last.nextStep,a.learningCheck.application.followUps[0]);
  assert.equal(progress.summary(id).applicationVerdict,'revise');
  assert.equal(progress.summary(id).checkOutcome,'independent');
});

test('all twelve reviews use scoped activity evidence, with locally saved work and a separate transfer check',()=>{
  const courses=registry.list().filter(c=>c.learningCheck?.bridge);
  assert.equal(courses.length,12);
  for(const course of courses){
    const {progress}=progressFixture(),id=course.id;
    const a=progress.start(id,{requireLive:true}).active;
    for(const stage of a.stageSnapshots){
      if(stage.type==='live'){
        const words='我在这次提交时选择的要求 '+stage.id;
        progress.saveDraft(id,{text:words});
        const request={stageId:stage.id,sessionId:a.sessionId,source:'live',requestId:stage.id,
          confirmedText:'供工具使用的技术说明。'+words};
        progress.recordResult(id,{...request,status:'pending',reviewed:false});
        progress.recordResult(id,{...request,status:'received',text:'本次同意展示的建议 '+stage.id,reviewed:true});
        progress.saveDraft(id,{text:'批准之后未发送的新草稿'});
      }else{
        const draft={text:'这一项我留下的话 '+stage.id};
        if(stage.choices?.length)draft.selectedIds=[stage.choices[0].id];
        if(stage.decisionLoop)Object.assign(draft,{reason:'我的改法 '+stage.id,independentDecision:true});
        progress.saveDraft(id,draft);
      }
      progress.advance(id);
    }
    const round=progress.beginCheck(id).active;
    if(round.learningCheck.bridge.mode==='invitation-card'){
      assert.equal(round.bridgeResponse,undefined,'no confirmation before the new invitation task');
      const card=round.learningCheck.bridge.sourceStageIds[0];
      assert.equal(round.drafts[card].text,'这一项我留下的话 '+card);
      const repair=round.learningCheck.questions[0];
      progress.answerCheck(id,repair.id,repair.answer);
      continue;
    }
    const {materials}=round.bridgeResponse,all=materials.map(m=>m.quote).join(' ');
    assert.doesNotMatch(all,/技术说明|未发送的新草稿/);
    for(const stageId of round.learningCheck.bridge.sourceStageIds){
      const stage=a.stageSnapshots.find(s=>s.id===stageId);
      if(stage.type==='live')assert.ok(all.includes('本次同意展示的建议 '+stageId));
    }
    const decision=a.stageSnapshots.find(s=>s.decisionLoop?.revisionStageId);
    if(decision){
      assert.ok(all.includes(decision.decisionLoop.revisionStageId),'the optional approved revision is available in '+id);
      assert.ok(all.includes('我的改法 '+decision.id));
      assert.ok(all.includes('这一项我留下的话 '+a.stageSnapshots.at(-1).id));
    }
    if(id==='ai-20')assert.ok(materials.some(m=>m.scene==='closed-box'));
    if(id==='ai-13'){
      progress.confirmPractice(id,a.sessionId,true);
    }else{
      assert.throws(()=>progress.saveBridgeDraft(id,'old-round','不要串轮。'),/已经变化/);
      assert.throws(()=>progress.saveBridgeDraft(id,a.sessionId,'Bearer test-secret'),/连接信息/);
      progress.saveBridgeDraft(id,a.sessionId,'我准备给这个建议加一个条件。');
      progress.leave();assert.equal(progress.start(id).active.bridgeResponse.draft,'我准备给这个建议加一个条件。');
    }
    progress.completeBridge(id,a.sessionId);
    assert.equal(Object.keys(progress.load(id).active.checkAnswers).length,0);
    const first=a.learningCheck.questions[0];progress.answerCheck(id,first.id,first.answer);
  }
});

test('an invitation round retains the actual card across a restart and cannot finish with only an oral checkmark',()=>{
  const {learners,progress}=progressFixture(),id='ai-16';
  const saved=progress.start(id),last=saved.active.stageSnapshots.at(-1);
  for(const _ of saved.active.stageSnapshots.slice(0,-1))progress.advance(id);
  progress.saveDraft(id,{completed:true,text:' '});
  assert.throws(()=>progress.advance(id),/邀请卡/);
  progress.saveDraft(id,{choiceId:'write',text:'小北，来和我一起搭桥吧！'});
  progress.leave();
  assert.equal(progress.start(id).active.drafts[last.id].text,'小北，来和我一起搭桥吧！');
  progress.advance(id);const quiz=progress.beginCheck(id).active;
  assert.ok(quiz.bridgeResponse.materials.some(m=>m.quote==='小北，来和我一起搭桥吧！'));
  assert.equal(quiz.learningCheck.bridge.mode,'practice-product');
  assert.throws(()=>progress.completeBridge(id,quiz.sessionId),/先留下/);
  progress.saveBridgeDraft(id,quiz.sessionId,'我们已经备好积木，你直接来就行。');
  progress.completeBridge(id,quiz.sessionId);

  // A child resuming an earlier round still has its original oral prompt.
  progress.leave();
  delete last.invitationCard;
  saved.active.stageIndex=saved.active.stageSnapshots.length-1;
  saved.active.stageId=last.id;
  saved.active.completedStageIds=saved.active.stageSnapshots.slice(0,-1).map(step=>step.id);
  saved.active.drafts[last.id]={completed:true};
  saved.active.contentVersion=3;
  saved.active.learningCheck.bridge={sourceStageIds:['ai-16-stage-3','ai-16-stage-4']};
  learners.set('course.'+id,saved);progress.start(id);
  assert.ok(progress.advance(id).active.completedStageIds.includes(last.id));
});

test('a saved pre-bridge quiz continues directly to its original questions',()=>{
  const {learners,progress}=progressFixture(),id='ai-14',saved=progress.start(id);
  progress.leave();delete saved.active.learningCheck.bridge;
  learners.set('course.'+id,saved);
  const a=progress.start(id).active,live=a.stageSnapshots.find(s=>s.type==='live');
  progress.recordResult(id,{stageId:live.id,sessionId:a.sessionId,source:'live',text:'过去的回复',reviewed:true});
  for(const _ of a.stageSnapshots)progress.advance(id);
  const round=progress.beginCheck(id).active;
  assert.equal(round.bridgeResponse,undefined);
  const first=round.learningCheck.questions[0];progress.answerCheck(id,first.id,first.answer);
});

test('early revisions in the two-part expression lessons preserve the next required turn',()=>{
  for(const id of ['ai-17','ai-18']){
    const f=planned(id),first=f.stage,last=f.active.stageSnapshots.filter(s=>s.type==='live').at(-1);
    for(const stageId of last.conditionStageIds){
      const plan=f.active.stageSnapshots.find(s=>s.id===stageId);
      f.active.drafts[stageId]={selectedIds:[plan.choices[0].id],text:'我自己想说的要求'};
    }
    reply(f,first.id);f.active.results[first.id].live[0].requestId='original';
    assert.equal(prepare(f).remaining,1);assert.equal(prepare(f).canSend,true);
    f.active.results[first.id].live.push({...f.active.results[first.id].live[0],requestId:'revision'});
    assert.equal(prepare(f).remaining,0);assert.match(prepare(f).reason,/留给后面的必做/);
    f.stage=last;f.active.stageIndex=f.active.stageSnapshots.indexOf(last);
    f.active.completedStageIds=f.active.stageSnapshots.slice(0,f.active.stageIndex).map(s=>s.id);
    assert.equal(prepare(f).canSend,true);assert.equal(prepare(f).remaining,1);
  }
});

test('each hands-on outcome can be resumed with its original meaning, including when a trial could not run',()=>{
  const {learners,progress}=progressFixture(),id='ai-17';
  const a=progress.start(id).active;
  for(const stage of a.stageSnapshots.slice(0,-1))progress.advance(id);
  progress.saveDraft(id,{completed:true});assert.throws(()=>progress.advance(id,{completeTrial:true}),/真实发生/);
  progress.saveDraft(id,{choiceId:'c'});progress.leave();
  assert.equal(progress.start(id).active.drafts[a.stageId]?.completed,undefined);
  progress.advance(id,{completeTrial:true});
  const saved=progress.beginCheck(id).active;
  assert.equal(saved.bridgeResponse.trialOutcome,'现在没有材料，还没试');
  assert.equal(saved.bridgeResponse.draft,'');
  assert.equal(saved.bridgeResponse.parentWitnessed,undefined);
  assert.equal(saved.checkIndex,0);
  // A round saved before these activities keeps its own checkbox and separate practice.
  progress.leave();const old=progress.load(id);delete old.active.checkIndex;delete old.active.bridgeResponse;
  delete old.active.stageSnapshots.at(-1).trial; delete old.active.learningCheck.bridge.completedInStage;
  learners.set('course.'+id,old);progress.start(id);const legacy=progress.beginCheck(id).active;
  assert.equal(legacy.bridgeResponse.completed,false);
});

test('optional challenges have independent drafts, model feedback, and resumable positions',()=>{
  const {learners,progress}=progressFixture(),id='ai-13';
  const round=progress.start(id).active,check=round.learningCheck;
  // Enter from a completed check with an existing first response, as on page reload.
  for(const stage of round.stageSnapshots)progress.advance(id);
  const saved=progress.load(id);progress.leave();
  saved.active.completedStageIds=round.stageSnapshots.map(stage=>stage.id);
  saved.active.checkIndex=check.questions.length;
  saved.active.checkAnswers=Object.fromEntries(check.questions.map(q=>[q.id,{first:q.answer,last:q.answer}]));
  learners.set('course.'+id,saved);progress.start(id);
  const tasks=[check.application,...check.extraApplications];
  const answer='请给它想一个名字，它绕着圈飞。';
  const result={verdict:'met',feedback:'你说出了想请人帮什么忙。',nextStep:'',evidence:['想一个名字','绕着圈飞']};
  const start=round.sessionId;
  assert.throws(()=>progress.nextApplication(id,start,tasks[0].id),/反馈/);
  progress.saveApplicationDraft(id,tasks[0].id,answer);
  progress.recordApplicationReview(id,{sessionId:start,taskId:tasks[0].id,answer,result});
  progress.nextApplication(id,start,tasks[0].id);
  assert.throws(()=>progress.nextApplication(id,start,tasks[0].id),/重新打开/);
  assert.throws(()=>progress.recordApplicationReview(id,{sessionId:start,taskId:tasks[0].id,answer,result}),/已变化/);
  assert.equal(progress.applicationState(progress.load(id).active),undefined);
  progress.saveApplicationDraft(id,tasks[1].id,'我想接着试。');
  progress.leave();const resumed=progress.start(id).active;
  assert.equal(progress.applicationTask(resumed).id,tasks[1].id);
  assert.equal(progress.applicationState(resumed).draft,'我想接着试。');
  assert.throws(()=>progress.nextApplication(id,'a-different-round',tasks[1].id),/重新打开/);
  const second='请给两盆花起不同的名字。';
  progress.saveApplicationDraft(id,tasks[1].id,second);
  progress.recordApplicationReview(id,{sessionId:start,taskId:tasks[1].id,answer:second,
    result:{verdict:'revise',feedback:'你提到了两盆花。',nextStep:tasks[1].followUps[1],evidence:['两盆花','']}});
  progress.nextApplication(id,start,tasks[1].id);
  progress.saveApplicationDraft(id,tasks[2].id,'我在想怎么开场。');
  const completed=progress.finish(id).history.at(-1);
  assert.equal(progress.applicationState(completed,tasks[0]).last.answer,answer);
  assert.equal(progress.applicationState(completed,tasks[1]).last.verdict,'revise');
  assert.deepEqual(progress.applicationState(completed,tasks[2]),{draft:'我在想怎么开场。'});
});

test('all authored extra challenges resolve by course and task for the local and invitation graders',()=>{
  for(const c of registry.list()){
    const check=c.learningCheck;
    assert.equal(check.extraApplications.length,2);
    assert.equal(new Set([check.application,...check.extraApplications].map(t=>t.title)).size,3);
    for(const task of check.extraApplications){
      const payload={courseId:c.id,taskId:task.id,answer:'这是我的试做。'};
      const plan=require('../src/ai-requests.js').prepareActivityReview(registry,payload);
      assert.equal(plan.task,task);
      assert.deepEqual(plan.task.criteria,task.criteria);
      assert.equal(task.followUps.length,task.criteria.length);
      assert.ok(task.criteria.length>=2);
      for(const material of task.materials||[])assert.ok(JSON.stringify(plan.messages).includes(material.text));
    }
  }
});
