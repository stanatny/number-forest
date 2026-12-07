const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const lessons=require('../src/ai-lessons.js');
const {prepare}=require('../src/ai-requests.js');
const clone=value=>JSON.parse(JSON.stringify(value));
function fixture(id='ai-01',liveIndex=0){
  const course=lessons.get(id),stages=clone(course.stages),stage=stages.filter(s=>s.type==='live')[liveIndex];
  const index=stages.findIndex(s=>s.id===stage.id);
  const active={courseId:id,sessionId:'session-a',stageIndex:index,stageSnapshots:stages,
    completedStageIds:stages.slice(0,index).map(s=>s.id),drafts:{},results:{}};
  if(id==='ai-12'){
    active.drafts['ai-12-stage-1']={selectedIds:['story']};
    active.drafts['ai-12-stage-2']={selectedIds:['story-seal']};
  }
  return {course,active,stage,draft:{text:stage.prompt},config:{provider:'openrouter',model:'fixed:free',revision:1}};
}
function addReply(f,stageId,extra={}){
  const bucket=f.active.results[stageId] || (f.active.results[stageId]={live:[],rehearsal:[],replay:[]});
  const value={sessionId:f.active.sessionId,source:'live',status:'received',reviewed:true,
    provider:f.config.provider,requestedModel:f.config.model,model:'actual-model:free',
    confirmedText:'请写一个故事开头。',text:'小海豹在冰屋前找到红帽子。',requestId:'past-1',recordedAt:10,...extra};
  bucket.live.push(value);return value;
}
function priorLive(f){return f.active.stageSnapshots.slice(0,f.active.stageIndex).filter(s=>s.type==='live').at(-1);}

test('only earlier stages confirmed with Next supply card labels, order and reflection, not profile data',()=>{
  const f=fixture('ai-06');
  const [cards,sequence]=f.active.stageSnapshots;
  f.active.drafts[cards.id]={selectedIds:['seal','red-hat'],apiKey:'never-include'};
  f.active.drafts[sequence.id]={order:['who','where','what']};
  f.active.profile={name:'Do not send',apiKey:'never-include'};
  f.active.drafts[f.stage.id]={text:'unsubmitted draft must not leak'};
  const output=prepare(f);
  assert.equal(output.canSend,true);
  assert.match(output.input,/小海豹、红帽子/);assert.match(output.input,/小海豹出发 → 来到冰屋 → 发现红帽子/);
  assert.doesNotMatch(output.input,/never-include|Do not send|unsubmitted draft/);
  f.active.completedStageIds=[];
  assert.equal(prepare(f).input,f.draft.text);
  const reflected=fixture('ai-04');
  reflected.active.drafts[reflected.active.stageSnapshots[1].id]={text:'我想折一个底座。'};
  assert.match(prepare(reflected).input,/我想折一个底座/);
});

test('project requirements are real confirmed conditions, scoped to the selected work and limited to two cards',()=>{
  for(const [goal,card,words] of [['story','story-house','故事发生在冰屋'],['invite','invite-puzzle','邀请朋友一起玩拼图'],['helper','helper-find','帮我寻找物品']]){
    const f=fixture('ai-12');f.active.drafts['ai-12-stage-1']={selectedIds:[goal]};
    f.active.drafts['ai-12-stage-2']={selectedIds:[card],text:'请说得简短一点。'};
    const plan=prepare(f);assert.equal(plan.canSend,true);assert.ok(plan.input.includes(words));assert.match(plan.input,/请说得简短一点/);
  }
  const f=fixture('ai-12');
  for(const bad of [{completed:true},{selectedIds:['invite-draw']},{selectedIds:['missing']},{selectedIds:['story-seal','story-seal']},{selectedIds:['story-seal','story-house','story-hat']}]){
    f.active.drafts['ai-12-stage-2']=bad;assert.equal(prepare(f).canSend,false,JSON.stringify(bad));
  }
  f.active.drafts['ai-12-stage-2']={text:'希望主角帮助小伙伴。'};assert.equal(prepare(f).canSend,true,'a recorded custom requirement is also valid');
  f.active.completedStageIds=f.active.completedStageIds.filter(id=>id!=='ai-12-stage-2');assert.equal(prepare(f).canSend,false,'unconfirmed requirements are never submitted');
});

test('visual requests do not receive already counted objects or objective sorting answers as facts',()=>{
  const f=fixture('ai-09');
  f.active.drafts[f.active.stageSnapshots[0].id]={selectedIds:['fish-1','fish-2','fish-3'],text:'三条鱼'};
  const output=prepare(f);
  assert.equal(output.canSend,true);assert.match(output.input,/几条鱼/);
  assert.doesNotMatch(output.input,/三条鱼|小鱼|fish-1/);
  const sorting=fixture('ai-03');
  sorting.active.drafts[sorting.active.stageSnapshots[0].id]={assignments:{glove:'hand',boots:'foot'}};
  assert.doesNotMatch(prepare(sorting).input,/的摆法/);
  for(const liveIndex of [0,1]){
    const methods=fixture('ai-08',liveIndex),first=methods.active.stageSnapshots[0],help=methods.active.stageSnapshots[1];
    methods.active.drafts[first.id]={selectedIds:['fish-1','fish-2','fish-3']};
    methods.active.drafts[help.id]={selectedIds:['method']};
    const input=prepare(methods).input;
    assert.doesNotMatch(input,/小鱼|fish-[123]/,'method-only requests must not reveal the original count through repeated selected-card labels');
    assert.match(input,/给一种方法/,'the child\'s desired help remains a valid condition');
  }
});
test('private evidence stays local even if a future presentation uses open reflection controls',()=>{
  for(const liveIndex of [0,1]){
    const f=fixture('ai-09',liveIndex);
    for(const prior of f.active.stageSnapshots.filter(s=>s.localOnly)){
      prior.type='reflect';f.active.drafts[prior.id]={selectedIds:['fish-1'],value:'3',text:'不要发给 AI 的个人观察'};
    }
    if(liveIndex)addReply(f,'ai-09-stage-2',{text:'独立上一题的模型回答'});
    const plan=prepare(f);assert.equal(plan.canSend,true);
    assert.doesNotMatch(plan.input,/个人观察|小鱼|fish-1/);assert.deepEqual(plan.context,[]);
  }
});

test('current wording is preserved and overlong input is rejected without silent truncation',()=>{
  const f=fixture();f.draft.text='  请按我的话回答。\n不要替我改意思。  ';
  assert.equal(prepare(f).input,f.draft.text);
  f.draft.text='字'.repeat(1201);
  const output=prepare(f);assert.equal(output.canSend,false);assert.match(output.reason,/超过1200字/);assert.equal(output.input.length,1201);
  f.draft.text='𠮷'.repeat(1200);assert.equal(prepare(f).canSend,true,'API limit counts Unicode characters, not UTF-16 halves');
  f.draft.text=' ';assert.equal(prepare(f).canSend,false,'empty draft is not replaced by a canned prompt');
});

test('continuation requires the immediately preceding real, reviewed live node in this session and config',()=>{
  for(const id of ['ai-06','ai-07','ai-11','ai-12']){
    const f=fixture(id,1),previous=priorLive(f);
    assert.equal(prepare(f).canSend,false,id);
    addReply(f,previous.id,{reviewed:false});assert.equal(prepare(f).canSend,false);
    f.active.results[previous.id].live=[];
    f.active.results[previous.id].rehearsal.push({text:'案例演练',reviewed:true,status:'received'});
    assert.equal(prepare(f).canSend,false);
    addReply(f,previous.id);assert.equal(prepare(f).canSend,true,id);
  }
  const f=fixture('ai-12',2),first=f.active.stageSnapshots.filter(s=>s.type==='live')[0];
  addReply(f,first.id);assert.equal(prepare(f).canSend,false,'a first draft cannot impersonate the missing revised second node');
});

test('independent trials never receive earlier live answers as conversation clues',()=>{
  for(const id of ['ai-02','ai-03','ai-05','ai-08','ai-09']){
    const f=fixture(id,1),previous=priorLive(f);
    addReply(f,previous.id,{confirmedText:'上个问题',text:'这是手套，三条鱼，按用途分组。'});
    const output=prepare(f);
    assert.equal(output.canSend,true,id);assert.deepEqual(output.context,[],id);
    assert.doesNotMatch(output.input,/这是手套，三条鱼，按用途分组/);
    const stamp=output.contextStamp;
    f.active.results[previous.id].live[0].text='修改旧答案也不应改变独立任务';
    assert.equal(prepare(f).contextStamp,stamp,id);
  }
});

test('only eligible live replies become at most two chronological user/assistant pairs',()=>{
  const f=fixture('ai-12',2),prior=f.active.stageSnapshots.filter(s=>s.type==='live').slice(0,2);
  addReply(f,prior[0].id,{recordedAt:30,text:'较新的第一节点回应',requestId:'three'});
  addReply(f,prior[0].id,{recordedAt:10,text:'较旧回应',requestId:'one'});
  addReply(f,prior[1].id,{recordedAt:20,text:'修改后的回应',requestId:'two'});
  for(const [id,extra]of [
    ['wrong-provider',{provider:'deepseek'}],['wrong-model',{requestedModel:'other:free'}],
    ['unreviewed',{reviewed:false}],['failed',{status:'failed'}],['wrong-session',{sessionId:'someone-else'}],
    ['rehearsal-in-live-bucket',{source:'rehearsal'}],['missing-request',{confirmedText:''}]
  ])addReply(f,prior[1].id,{requestId:id,recordedAt:100,...extra});
  const output=prepare(f);
  assert.equal(output.canSend,false,'unsuitable or unreviewed live attempts still consume the request budget');
  assert.match(output.reason,/次数已用完/);assert.equal(output.context.length,2);
  assert.deepEqual(output.context.map(p=>p.output),['修改后的回应','较新的第一节点回应']);
  assert.ok(output.context.every(p=>Object.keys(p).sort().join(',')==='input,output'));
});

test('requested route matches changing underlying models; old records require actual model equality',()=>{
  const f=fixture('ai-06',1),previous=priorLive(f);
  f.config.model='openrouter/free';
  addReply(f,previous.id,{requestedModel:'openrouter/free',model:'random-free-provider'});
  assert.equal(prepare(f).canSend,true);
  f.active.results[previous.id].live[0].requestedModel='';
  assert.equal(prepare(f).canSend,false);
  f.active.results[previous.id].live[0].model='openrouter/free';
  assert.equal(prepare(f).canSend,true);
});

test('oversized context is not silently shortened and presented as the original conversation',()=>{
  const f=fixture('ai-06',1);
  addReply(f,priorLive(f).id,{text:'字'.repeat(601)});
  const output=prepare(f);assert.equal(output.canSend,false);assert.match(output.reason,/前文超出/);
  assert.equal(output.context[0].output.length,601);
});

test('stable stamps contain no key/revision identity and rendering alone generates no request ID',()=>{
  const f=fixture();let calls=0;
  const first=prepare(f);assert.equal(first.requestId,null);assert.equal(first.canSend,true);
  const second=prepare({...f,config:{...f.config,revision:999,apiKey:'not-in-stamp'}});
  assert.equal(second.contextStamp,first.contextStamp);
  assert.doesNotMatch(JSON.stringify(second),/not-in-stamp/);
  const sent=prepare({...f,makeId:()=>{calls++;return 'new-request';}});
  assert.equal(calls,1);assert.equal(sent.requestId,'new-request');
  assert.notEqual(prepare({...f,draft:{text:'另一句话'}}).contextStamp,first.contextStamp);
  assert.notEqual(prepare({...f,stage:{...f.stage,scene:'another-scene'}}).contextStamp,first.contextStamp);
});

test('pending, failed and cancelled retries reuse the exact payload ID even when the attempt budget is exhausted',()=>{
  for(const status of ['pending','failed','cancelled']){
    const f=fixture(),initial=prepare({...f,makeId:()=>`retry-${status}`});
    f.draft={text:f.draft.text,requestId:initial.requestId,attemptInput:initial.input,contextStamp:initial.contextStamp};
    addReply(f,f.stage.id,{requestId:initial.requestId,status,text:'',reviewed:false});
    let calls=0;const retry=prepare({...f,makeId:()=>{calls++;return 'must-not-generate';}});
    assert.equal(retry.attempts,1);assert.equal(retry.remaining,0);assert.equal(retry.canSend,true);
    assert.equal(retry.reuse,true);assert.equal(retry.requestId,initial.requestId);assert.equal(calls,0);
  }
});

test('attempt counting deduplicates IDs and includes rejected/failed work, never rehearsal or replay',()=>{
  const f=fixture('ai-02');
  addReply(f,f.stage.id,{requestId:'same',status:'pending',text:''});
  addReply(f,f.active.stageSnapshots.find(s=>s.type==='live'&&s.id!==f.stage.id).id,{requestId:'same',status:'failed',text:''});
  f.active.results.example={live:[],rehearsal:[{requestId:'case'}],replay:[{requestId:'replay'}]};
  const output=prepare(f);assert.equal(output.attempts,1);assert.equal(output.remaining,1);
  addReply(f,f.stage.id,{requestId:'another',status:'unusable',text:''});
  const full=prepare(f);assert.equal(full.canSend,false);assert.equal(full.attempts,2);assert.match(full.reason,/次数已用完/);
});

test('edits require an explicit new attempt and never bypass the course budget',()=>{
  const f=fixture('ai-02');const original=prepare({...f,makeId:()=> 'original'});
  addReply(f,f.stage.id,{requestId:'original',status:'failed',text:''});
  f.draft={text:'我改了当前请求。',requestId:'original',attemptInput:original.input,contextStamp:original.contextStamp};
  let calls=0;const makeId=()=>{calls++;return 'explicit-new';};
  const blocked=prepare({...f,makeId});assert.equal(blocked.canSend,false);assert.equal(blocked.newAttemptRequired,true);assert.equal(calls,0);
  const next=prepare({...f,makeId,newAttempt:true});assert.equal(next.canSend,true);assert.equal(next.requestId,'explicit-new');assert.equal(next.reuse,false);
  addReply(f,f.stage.id,{requestId:next.requestId,status:'cancelled',text:''});
  const full=prepare({...f,makeId,newAttempt:true});assert.equal(full.canSend,false);assert.equal(calls,1);
});

test('an explicit UI action may clear the saved attempt fields before requesting a fresh ID',()=>{
  const f=fixture('ai-02');const original=prepare({...f,makeId:()=> 'original'});
  addReply(f,f.stage.id,{requestId:'original',status:'failed',text:''});
  f.draft={text:'我改了当前请求。',requestId:'original',attemptInput:original.input,contextStamp:original.contextStamp};
  assert.equal(prepare(f).newAttemptRequired,true);
  // The UI's explicit new-attempt button clears these persisted fields.
  Object.assign(f.draft,{requestId:'',attemptInput:'',contextStamp:''});
  assert.equal(prepare(f).requestId,null,'rendering alone does not allocate an attempt');
  const fresh=prepare({...f,makeId:()=> 'explicit-new'});
  assert.equal(fresh.canSend,true);assert.equal(fresh.requestId,'explicit-new');
  assert.equal(fresh.reuse,false);assert.equal(fresh.attempts,1);assert.equal(fresh.remaining,1);
  addReply(f,f.stage.id,{requestId:fresh.requestId,status:'pending',text:''});
  Object.assign(f.draft,{requestId:'',attemptInput:'',contextStamp:''});
  let calls=0;
  const full=prepare({...f,makeId:()=>{calls++;return 'over-budget';}});
  assert.equal(full.canSend,false);assert.match(full.reason,/次数已用完/);assert.equal(calls,0);
});

test('a completed or unusable request is not reused as a new model response',()=>{
  for(const status of ['received','unusable']){
    const f=fixture('ai-02');const first=prepare({...f,makeId:()=> 'old'});
    addReply(f,f.stage.id,{requestId:'old',status});
    f.draft={text:f.draft.text,requestId:'old',attemptInput:first.input,contextStamp:first.contextStamp};
    const out=prepare(f);assert.equal(out.canSend,false);assert.equal(out.reuse,false);assert.equal(out.newAttemptRequired,true);
  }
});

test('invalid stage/config and duplicate or invalid new IDs fail closed without touching inputs',()=>{
  const f=fixture(),before=JSON.stringify(f);
  assert.equal(prepare({...f,config:null}).canSend,false);
  assert.equal(prepare({...f,stage:f.course.stages[0]}).canSend,false);
  assert.equal(prepare({...f,makeId:()=> 'bad id'}).canSend,false);
  assert.equal(JSON.stringify(f),before);
  const context={};vm.createContext(context);
  vm.runInContext(fs.readFileSync(require.resolve('../src/ai-requests.js'),'utf8'),context);
  assert.equal(typeof context.AiRequests.prepare,'function');
  assert.equal(context.AiRequests.prepare(f).canSend,true);
});

test('application review sends only the authored task and the submitted words and accepts distinct child feedback states',()=>{
  const {activityMessages,activityResponseFormat,parseActivityReview}=require('../src/ai-requests.js');
  const registered={get:id=>id==='course'?{learningCheck:{goal:'表达自己的请求',application:{
    id:'application',prompt:'请说出你想让 AI 帮的一步。',stimulus:'你准备做一张小卡片。',criteria:['自己选择一步具体帮助。']
  }}}:null};
  const body={courseId:'course',taskId:'application',answer:'  我想请 AI 想三个卡片标题。  '};
  const messages=activityMessages(registered,body);
  assert.deepEqual(messages.map(m=>m.role),['system','user']);
  assert.deepEqual(JSON.parse(messages[1].content),{answer:body.answer.trim()});
  assert.deepEqual(JSON.parse(messages[0].content.split('\n').at(-1)),{goal:'表达自己的请求',task:'请说出你想让 AI 帮的一步。',stimulus:'你准备做一张小卡片。',criteria:['自己选择一步具体帮助。']});
  for(const extra of [{taskId:'obsolete'},{courseId:'wrong'},{answer:'   '},{answer:'字'.repeat(401)},{criteria:['anything']},{sessionId:'private'},{context:[]}]){
    assert.throws(()=>activityMessages(registered,{...body,...extra}));
  }
  assert.equal(activityResponseFormat().json_schema.strict,true);
  for(const verdict of ['met','revise','unclear']){
    const result={verdict,feedback:'你提到了卡片。',nextStep:verdict==='met'?'':'想让 AI 帮哪一步？'};
    assert.deepEqual(parseActivityReview(JSON.stringify(result)),result);
  }
  for(const raw of ['true','很好！',JSON.stringify({verdict:true,feedback:'好',nextStep:''}),JSON.stringify({verdict:'met',feedback:'好'}),JSON.stringify({verdict:'unclear',feedback:'还需想想',nextStep:''}),JSON.stringify({verdict:'met',feedback:'<img>',nextStep:''}),JSON.stringify({verdict:'met',feedback:'好',nextStep:'',answer:'private'})])assert.throws(()=>parseActivityReview(raw));
});

test('method reviews ground each criterion in the child’s own words before showing success',()=>{
  const {prepareActivityReview,activityResponseFormat,parseActivityReview}=require('../src/ai-requests.js');
  const application={id:'method',stimulus:'纸塔总向一边倒。',prompt:'你想问哪个小问题，自己怎么试？',
    criteria:['说出观察到的困难','要一种明确的帮助','说出自己动手的一步'],
    followUps:['你的塔怎么了？','想先请 AI 帮你检查哪里？','你自己会先试哪一步？']};
  const registry={get:id=>id==='tower'?{learningCheck:{goal:'自己完成作品',application}}:null};
  function grade(answer,result){
    const assessment=prepareActivityReview(registry,{courseId:'tower',taskId:'method',answer});
    return parseActivityReview(JSON.stringify(result),'',assessment);
  }
  const met={verdict:'met',feedback:'你把想试的步骤说清了。',nextStep:''};
  assert.deepEqual(activityResponseFormat(application).json_schema.schema.properties.evidence.required,['step1','step2','step3']);
  assert.throws(()=>grade('   ',met));
  assert.throws(()=>grade('给我一点提示',met));
  const vague=grade('给我一点提示',{...met,evidence:['','','']});
  assert.equal(vague.verdict,'revise');assert.equal(vague.nextStep,application.followUps[0]);
  assert.notEqual(vague.feedback,met.feedback);
  const copied=grade(application.prompt,{...met,evidence:['哪个小问题','你想问','自己怎么试']});
  assert.equal(copied.verdict,'revise');assert.deepEqual(copied.evidence,['','','']);
  const partial=grade('纸塔老往右歪，请给一点提示',{...met,evidence:['往右歪','','']});
  assert.equal(partial.verdict,'revise');assert.ok(partial.feedback.includes('往右歪'));assert.equal(partial.nextStep,application.followUps[1]);
  const same=grade('给我一点提示',{...met,evidence:Array(3).fill('给我一点提示')});
  assert.equal(same.verdict,'revise');
  assert.throws(()=>grade('纸塔老往右歪',{...met,evidence:['往右歪','底座该怎么摆','我动手']}));
  assert.throws(()=>grade('试试',{...met,evidence:['试试']}));
  for(const [answer,evidence] of [
    ['我的塔总往左歪，帮我看下面哪边没摆齐，我来挪一块。',['总往左歪','帮我看下面哪边没摆齐','我来挪一块']],
    ['它一放就倒。底下能怎么查呀？我自己把底下排好看看。',['一放就倒','底下能怎么查呀','自己把底下排好看看']]
  ])assert.deepEqual(grade(answer,{...met,evidence}),{...met,evidence});
  assert.throws(()=>grade('…',{...met,verdict:'unclear',evidence:['','','']}));
});

test('one child-authored sentence can demonstrate two actions, with only registered source material reaching the reviewer',()=>{
  const {prepareActivityReview,parseActivityReview}=require('../src/ai-requests.js');
  const application={id:'application-use-v3',prompt:'大家要去哪里找水壶？',stimulus:'请你改一改广播。',
    materials:[{label:'值日记录',text:'蓝水壶在图书角。'},{label:'AI 的建议',text:'到操场拿。'}],
    criteria:['说清认领地点','说明要认领什么'],followUps:['该去哪儿找？','是去找什么呢？']};
  const registry={get:()=>({learningCheck:{goal:'把广播改准确',application}})};
  const answer='水壶在放书的角落！';
  const assessment=prepareActivityReview(registry,{courseId:'course',taskId:application.id,answer});
  const authored=JSON.parse(assessment.messages[0].content.split('\n').at(-1));
  assert.deepEqual(authored.materials,application.materials);
  assert.deepEqual(JSON.parse(assessment.messages[1].content),{answer});
  const result={verdict:'met',feedback:'你告诉大家该去哪里找水壶。',nextStep:'',evidence:[answer,answer]};
  assert.deepEqual(parseActivityReview(JSON.stringify(result),'',assessment),result);
  assert.deepEqual(parseActivityReview(JSON.stringify({...result,evidence:{step2:answer,step1:answer}}),'',assessment),result);
  assert.throws(()=>parseActivityReview(JSON.stringify({...result,evidence:{step3:answer,step1:answer}}),'',assessment));
  assert.throws(()=>prepareActivityReview(registry,{courseId:'course',taskId:application.id,answer,materials:[{label:'换题'}]}));
});
