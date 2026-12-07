const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
const ready={available:true,config:{provider:'openrouter',model:'fixture-model',capabilities:{text:true,image:true}}};
function fixture(initial={available:true,config:null},modern=false){
  const values=new Map(),events=new Map(),documentEvents=new Map(),speech=[],fetches=[],inputAudio=[];let status=initial,read=null,stops=0,ids=0;
  const main={innerHTML:'',dataset:{},classList:{toggle(){},remove(){}},
    querySelector(){return null;},querySelectorAll(){return [];},focus(){},
    addEventListener:(name,fn)=>events.set(name,fn)};
  const sandbox={console,AbortController,crypto:{randomUUID:()=> 'fixture-id-'+(++ids)},CSS:{escape:x=>x},
    localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k),key:i=>[...values.keys()][i]??null,get length(){return values.size;}},
    document:{getElementById:()=>main,activeElement:null,hidden:false,addEventListener:(name,fn)=>documentEvents.set(name,fn)},
    scrollY:0,scrollTo(){},addEventListener(){},dispatchEvent(){},CustomEvent:class{},
    NumberForestSpeech:{stop(){stops++;},async playClips(clips){speech.push(clips);return true;}},
    NumberForestAudio:{setInputActive:active=>inputAudio.push(active)},
    fetch:async url=>{fetches.push(url);return {json:async()=>JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/ai/voice-index.json'),'utf8'))};},
    AiConnection:{snapshot:()=>status,status:async()=>read?read():status},
    ParkAtlas:{hero:()=>'',buddyShelf:()=>'',buddyCards:()=>'',course:()=>''},
    ParkDirectory:{mount(){},courseFinished:()=>false}};
  sandbox.window=sandbox;
  const context=vm.createContext(sandbox);
  for(const file of ['learners','ai-sketch',...(modern?['ai-curriculum-v2']:[]),'ai-lessons','lesson-stars','ai-progress','ai-requests','ai-glacier'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8'),context,{filename:file+'.js'});
  context.ForestLearners.create('测试孩子','叶');
  return {api:context.AiGlacier,main,context,values,speech,fetches,inputAudio,setStatus:s=>{status=s;},setRead:fn=>{read=fn;},
    setHidden(value){context.document.hidden=value;documentEvents.get('visibilitychange')?.();},
    record:id=>context.ForestLearners.get('course.'+id),
    async click(name,attributes={}){const button={disabled:false,dataset:{aiAction:name,...attributes}};events.get('click')({target:{closest:()=>button}});for(let i=0;i<12;i++)await Promise.resolve();},
    typeField(id,value){events.get('input')({target:{id,value,matches:()=>false}});},
    typeAnswer(value){events.get('input')({target:{id:'ai-application-answer',value,matches:()=>false}});},
    async pick(field,id){const button={disabled:false,dataset:{[field]:id}};events.get('click')({target:{closest:()=>button}});for(let i=0;i<12;i++)await Promise.resolve();},
    async submitInvite(code,remember=true){const input={value:code},check={checked:remember};
      events.get('submit')({preventDefault(){},target:{dataset:{aiForm:'invite'},querySelector:selector=>selector==='#ai-invite-code'?input:selector==='#ai-remember-invite'?check:null}});
      for(let i=0;i<12;i++)await Promise.resolve();return input;},
    get stops(){return stops;}};
}

const invitationSetup={available:true,manualAvailable:false,invitationAvailable:true,config:null};
test('static invitation setup provides a usable password entry without pretending manual key configuration is available',async()=>{
  const h=fixture(invitationSetup,true);h.context.location={protocol:'https:',hostname:'stanatny.github.io',pathname:'/number-forest/'};
  await h.api.open('ai-13');
  assert.match(h.main.innerHTML,/data-ai-form="invite"/);assert.match(h.main.innerHTML,/id="ai-invite-code" type="password"/);
  assert.match(h.main.innerHTML,/id="ai-remember-invite" type="checkbox" checked/);assert.match(h.main.innerHTML,/固定使用 OpenRouter Free/);
  assert.match(h.main.innerHTML,/免费额度由大家共用/);assert.doesNotMatch(h.main.innerHTML,/id="ai-api-key"|data-ai-form="connect"/);
  assert.match(h.main.innerHTML,/使用自己的 OpenRouter \/ DeepSeek Key/);assert.equal(h.record('ai-13'),null);
});
test('invitation is cleared from its form immediately, respects remember choice and only enables the requested course after explicit continuation',async()=>{
  const h=fixture(invitationSetup,true),late=deferred(),calls=[];await h.api.open('ai-13');
  const active={...invitationSetup,config:{provider:'openrouter',model:'openrouter/free',mode:'invite',capabilities:{text:true,image:true}}};
  h.context.AiConnection.unlockInvitation=async(code,remember,signal)=>{calls.push({code,remember,signal});await late.promise;h.setStatus(active);return active;};
  const input=await h.submitInvite('fixture-private-invitation',false);
  assert.equal(input.value,'');assert.equal(calls.length,1);assert.equal(calls[0].code,'fixture-private-invitation');assert.equal(calls[0].remember,false);
  assert.match(h.main.innerHTML,/正在验证与测试/);assert.doesNotMatch(h.main.innerHTML,/fixture-private-invitation/);assert.equal(h.record('ai-13'),null);
  late.resolve();for(let i=0;i<20;i++)await Promise.resolve();
  assert.match(h.main.innerHTML,/邀请码体验/);assert.match(h.main.innerHTML,/断开并忘记邀请码/);assert.match(h.main.innerHTML,/连接后继续刚才的课程/);
  assert.equal(h.record('ai-13'),null,'connection alone must not silently start or complete a child round');
  await h.click('return-activity');assert.ok(h.record('ai-13')?.active);
  assert.equal(JSON.stringify(h.context.ForestLearners.exportBackup()).includes('fixture-private-invitation'),false);
});
test('invalid invitation stays on parent setup, exposes no credential and does not create any learner progress',async()=>{
  const h=fixture(invitationSetup,true);await h.api.open('ai-13');
  let calls=0;h.context.AiConnection.unlockInvitation=async()=>{calls++;throw Error('邀请码不正确，请确认。');};
  const input=await h.submitInvite('fixture-wrong-invitation');assert.equal(input.value,'');assert.equal(calls,1);
  assert.match(h.main.innerHTML,/邀请码不正确/);assert.doesNotMatch(h.main.innerHTML,/fixture-wrong-invitation/);assert.equal(h.record('ai-13'),null);
  assert.equal([...h.values.values()].some(value=>value.includes('fixture-wrong-invitation')),false);
  await h.submitInvite('   ');assert.equal(calls,1);assert.match(h.main.innerHTML,/请填写朋友给你的邀请码/);
});
test('leaving while invitation validation is pending aborts its UI job and cannot open or repaint a stale child course',async()=>{
  const h=fixture(invitationSetup,true),late=deferred();await h.api.open('ai-13');let captured;
  h.context.AiConnection.unlockInvitation=async(code,remember,signal)=>{captured=signal;await late.promise;return invitationSetup;};
  await h.submitInvite('fixture-pending-invitation');h.api.leave();h.main.innerHTML='<section>另一门课</section>';h.main.dataset.screen='chinese';
  assert.equal(captured.aborted,true);late.resolve();for(let i=0;i<20;i++)await Promise.resolve();
  assert.equal(h.main.innerHTML,'<section>另一门课</section>');assert.equal(h.main.dataset.screen,'chinese');assert.equal(h.record('ai-13'),null);
});
test('a remembered but disconnected invitation has an explicit forget action and keeps learner records intact',async()=>{
  const h=fixture({...invitationSetup,remembered:true},true);await h.api.open('ai-13');let forgotten=0;
  h.context.AiConnection.forgetInvitation=async()=>{forgotten++;h.setStatus(invitationSetup);};
  assert.match(h.main.innerHTML,/data-ai-action="forget-invitation"/);await h.click('forget-invitation');assert.equal(forgotten,1);
  assert.doesNotMatch(h.main.innerHTML,/这个浏览器记住了邀请码/);assert.match(h.main.innerHTML,/已忘记邀请码/);assert.equal(h.record('ai-13'),null);
});

test('the start button revisits the current curriculum after every course is learned',async()=>{
  const h=fixture(ready,true);
  h.context.ParkDirectory.courseFinished=()=>true;
  await h.api.open();await h.click('start-first');
  assert.ok(h.record('ai-13')?.active);
  assert.equal(h.record('ai-01'),null,'completing the current catalog must not start a legacy round');
});

test('an unconnected course entry opens parent setup and never creates a learner round',async()=>{
  const h=fixture();await h.api.open('ai-01');
  assert.match(h.main.innerHTML,/家长|连接/);assert.match(h.main.innerHTML,/ai-api-key/);
  assert.equal(h.record('ai-01'),null);assert.equal(h.api.active(),null);
  assert.doesNotMatch(h.main.innerHTML,/基础课程和案例演练仍可使用/);
});

test('the project requirements page has real goal-specific cards, refuses oral-only completion and caps selections',async()=>{
  const h=fixture(ready);await h.api.open('ai-12');await h.click('begin');await h.pick('aiItem','story');await h.click('next');
  assert.match(h.main.innerHTML,/data-ai-brief-item="story-seal"/);assert.doesNotMatch(h.main.innerHTML,/data-ai-brief-item="invite-puzzle"/);
  await h.click('spoken-reflection');await h.click('next');assert.equal(h.record('ai-12').active.stageIndex,1,'an oral flag does not create a requirement for AI');
  await h.pick('aiBriefItem','story-seal');await h.pick('aiBriefItem','story-house');await h.pick('aiBriefItem','story-hat');
  assert.deepEqual(Array.from(h.record('ai-12').active.drafts['ai-12-stage-2'].selectedIds),['story-seal','story-house']);
  assert.match(h.main.innerHTML,/最多选两张/);
  await h.pick('aiBriefItem','story-seal');await h.pick('aiBriefItem','story-hat');
  assert.deepEqual(Array.from(h.record('ai-12').active.drafts['ai-12-stage-2'].selectedIds),['story-house','story-hat']);
});
test('the verification experiment connects a private observation to the actual reviewed reply without grading agreement',async()=>{
  const h=fixture(ready);await h.api.open('ai-09');await h.click('begin');
  assert.match(h.main.innerHTML,/先看图/);assert.match(h.main.innerHTML,/同一张图/);
  assert.equal((h.main.innerHTML.match(/class="ai-evidence-fish"/g)||[]).length,3);
  assert.doesNotMatch(h.main.innerHTML,/class="ai-object-tray"|看看我的摆法/);
  await h.click('next');assert.equal(h.record('ai-09').active.stageIndex,0,'an empty observation does not advance');
  await h.pick('aiQuantity','3');await h.click('next');assert.equal(h.record('ai-09').active.stageIndex,1);
  h.api.leave();const r=h.record('ai-09');r.active.stageIndex=2;r.active.stageId='ai-09-stage-3';
  r.active.completedStageIds=['ai-09-stage-1','ai-09-stage-2'];
  r.active.results['ai-09-stage-2']={live:[{status:'received',reviewed:true,text:'我看到五条鱼。',recordedAt:1}],rehearsal:[{status:'received',reviewed:true,text:'do not use this example'}],replay:[]};
  h.context.ForestLearners.set('course.ai-09',r);await h.api.open('ai-09');
  assert.match(h.main.innerHTML,/3 条鱼/);assert.match(h.main.innerHTML,/我看到五条鱼/);
  assert.doesNotMatch(h.main.innerHTML,/do not use this example/);
  await h.pick('aiComparison','forged');await h.click('next');assert.equal(h.record('ai-09').active.stageIndex,2);
  await h.pick('aiComparison','uncertain');await h.click('next');
  const saved=h.record('ai-09');assert.equal(saved.active.stageIndex,3);
  assert.equal(saved.active.drafts['ai-09-stage-3'].choiceId,'uncertain');
  assert.equal(saved.active.drafts['ai-09-stage-3'].outcome,undefined,'uncertainty is not marked wrong and the model is not a grader');
});
test('comparison cannot use an unreviewed, failed or example response as live evidence',async()=>{
  const h=fixture(ready);await h.api.open('ai-09');h.api.leave();const r=h.record('ai-09');
  r.active.stageIndex=2;r.active.stageId='ai-09-stage-3';r.active.completedStageIds=['ai-09-stage-1','ai-09-stage-2'];
  r.active.results['ai-09-stage-2']={live:[{status:'received',reviewed:false,text:'not reviewed'}],rehearsal:[{status:'received',reviewed:true,text:'example only'}],replay:[]};
  h.context.ForestLearners.set('course.ai-09',r);await h.api.open('ai-09');
  assert.equal(h.record('ai-09').active.stageIndex,1,'resume revisits the real response before any comparison');
});
test('new evidence instructions use their own recordings while an attempted legacy round keeps its original cue',async()=>{
  const voices=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/ai/voice-index.json'),'utf8'));
  const h=fixture(ready);await h.api.open('ai-09');await h.click('begin');await h.click('listen');
  assert.ok(voices.xiaobei['ai-09:evidence-observe']);
  assert.equal(h.speech.at(-1)[0].url,voices.xiaobei['ai-09:evidence-observe']);
  await h.pick('aiQuantity','3');await h.click('next');await h.click('listen');
  assert.ok(voices.xiaobei['ai-09:evidence-live-fish']);
  assert.equal(h.speech.at(-1)[0].url,voices.xiaobei['ai-09:evidence-live-fish']);
  h.api.leave();const r=h.record('ai-09');r.active.stageIndex=0;r.active.stageId='ai-09-stage-1';r.active.contentVersion=1;
  r.active.stageSnapshots.forEach(s=>{delete s.evidence;delete s.voiceKey;});
  r.active.results['ai-09-stage-2']={live:[{status:'failed',requestId:'legacy'}],rehearsal:[],replay:[]};
  h.context.ForestLearners.set('course.ai-09',r);await h.api.open('ai-09');await h.click('listen');
  assert.equal(h.speech.at(-1)[0].url,voices.xiaobei['ai-09:ai-09-stage-1']);
});
test('a missing new cue or picture label never falls back to the old activity instruction',async()=>{
  const h=fixture(ready),voices=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/ai/voice-index.json'),'utf8'));
  delete voices.xiaobei['ai-09:evidence-observe'];delete voices.xiaobei['label:小鱼'];
  h.context.fetch=async()=>({json:async()=>voices});
  await h.api.open('ai-09');await h.click('begin');await h.click('listen');
  assert.equal(h.speech.length,0);assert.match(h.main.innerHTML,/暂时没有声音/);
  await h.pick('aiItem','fish-1');assert.equal(h.speech.length,0);
});
test('hearing a choice activity reads one instruction, leaving picture labels for individual taps',async()=>{
  const h=fixture(ready);await h.api.open('ai-01');
  // Resume a real saved round at the choice node; never call model services.
  h.api.leave();
  const record=h.record('ai-01');record.active.stageIndex=4;record.active.stageId='ai-01-stage-5';
  const live=record.active.stageSnapshots[2];record.active.results[live.id]={live:[{status:'received',reviewed:true,text:'fixture response'}],rehearsal:[],replay:[]};
  h.context.ForestLearners.set('course.ai-01',record);
  await h.api.open('ai-01');await h.click('listen');
  assert.equal(h.speech.length,1);assert.equal(h.speech[0].length,1,'do not queue every answer choice');
  const voices=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/ai/voice-index.json'),'utf8'));
  assert.equal(h.speech[0][0].url,voices.xiaobei['ai-01:ai-01-stage-5']);
  assert.match(h.fetches[0],/voice-index\.json\?v=/,'an old worker must not return its edition of the narration map');
});

test('AI task pictures and companion UI use immutable artwork paths before a new worker takes control',async()=>{
  const h=fixture(ready),art=require('../assets/ai/art-map.js');h.context.AiArtwork=art;
  await h.api.open('ai-04');
  assert.ok(h.main.innerHTML.includes(art['assets/ai/materials-shelter.webp']));
  assert.doesNotMatch(h.main.innerHTML,/src="assets\/ai\/materials-shelter\.webp"/);
  await h.click('begin');
  assert.ok(h.main.innerHTML.includes(art['assets/ai/xiaobei.webp']));
  assert.doesNotMatch(h.main.innerHTML,/src="assets\/ai\/xiaobei\.webp"/);
});
test('the static site cannot open an AI lesson without a connector',async()=>{
  const h=fixture({available:false,config:null});await h.api.open('ai-07');
  assert.match(h.main.innerHTML,/家庭 AI 服务/);assert.equal(h.record('ai-07'),null);
  assert.doesNotMatch(h.main.innerHTML,/基础课程和案例演练仍可使用/);
});
test('official GitHub Pages gives a plain AI experience link instead of an unusable parent setup',async t=>{
  for(const pathname of ['/number-forest/','/number-forest/ai-preview/'])await t.test(pathname,async()=>{
    const h=fixture({available:false,config:null});
    h.context.location={protocol:'https:',hostname:'stanatny.github.io',pathname};
    await h.api.open('ai-07');
    assert.match(h.main.innerHTML,/<a\b[^>]*href="https:\/\/ai-preview\.stanatbj\.cn\/"[^>]*>打开可连接的 AI 体验站<\/a>/);
    assert.match(h.main.innerHTML,/独立站点/);assert.match(h.main.innerHTML,/选择或创建学习者/);
    assert.match(h.main.innerHTML,/在体验站填写自己的 API Key/);
    assert.match(h.main.innerHTML,/两个网址的学习记录分别保存/);assert.match(h.main.innerHTML,/不会自动转移/);
    assert.match(h.main.innerHTML,/不会携带 Key 或课程草稿/);
    assert.doesNotMatch(h.main.innerHTML,/ai-parent-steps|ai-api-key|name="ai-provider"|data-ai-action="parent"|连接 Key|选模型并测试|完成 Key、模型选择/);
    assert.equal(h.record('ai-07'),null);assert.equal(h.api.active(),null);assert.equal(h.fetches.length,0);
  });
});
test('the unavailable official Pages home exposes the same direct experience entry',async()=>{
  const h=fixture({available:false,config:null});
  h.context.location={protocol:'https:',hostname:'stanatny.github.io',pathname:'/number-forest/ai-preview/'};
  h.context.ParkAtlas.hero=({actions})=>actions;
  await h.api.open();
  assert.match(h.main.innerHTML,/href="https:\/\/ai-preview\.stanatbj\.cn\/"/);
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="parent"|data-ai-action="start-first"|ai-connection-steps/);
  assert.equal(h.api.active(),null);assert.equal(h.fetches.length,0);
});
test('unavailable local and unknown sites show recovery guidance without sending families to another site',async t=>{
  for(const [hostname,pathname]of [['127.0.0.1','/'],['localhost','/number-forest/'],['example.com','/number-forest/'],['stanatny.github.io.evil.example','/number-forest/'],['stanatny.github.io','/number-forest-other/']])await t.test(hostname+pathname,async()=>{
    const h=fixture({available:false,config:null});h.context.location={protocol:'https:',hostname,pathname};
    await h.api.open('ai-07');
    assert.match(h.main.innerHTML,/管理员/);assert.match(h.main.innerHTML,/data-ai-action="refresh-status"/);
    assert.doesNotMatch(h.main.innerHTML,/ai-preview\.stanatbj\.cn|ai-parent-steps|ai-api-key|name="ai-provider"|data-ai-action="parent"|连接 Key|选模型并测试/);
    h.setStatus({available:true,config:null});await h.click('refresh-status');
    assert.match(h.main.innerHTML,/ai-api-key/,'a recovered service restores the actual setup');
  });
});
test('an available family service keeps the full setup on official Pages without an external detour',async()=>{
  const h=fixture({available:true,config:null});
  h.context.location={protocol:'https:',hostname:'stanatny.github.io',pathname:'/number-forest/'};
  await h.api.open('ai-07');
  assert.match(h.main.innerHTML,/data-ai-form="connect"/);assert.match(h.main.innerHTML,/id="ai-api-key" type="password"/);
  assert.match(h.main.innerHTML,/value="openrouter"/);assert.match(h.main.innerHTML,/value="deepseek"/);
  assert.match(h.main.innerHTML,/连接并读取模型列表/);assert.match(h.main.innerHTML,/选模型并测试/);
  assert.doesNotMatch(h.main.innerHTML,/ai-preview\.stanatbj\.cn/);
});
test('a lost service removes old Key instructions when parent setup is checked again',async()=>{
  const h=fixture({available:true,config:null});
  h.context.location={protocol:'https:',hostname:'stanatny.github.io',pathname:'/number-forest/'};
  await h.api.open('ai-07');assert.match(h.main.innerHTML,/完成 Key、模型选择/);
  h.setStatus({available:false,config:null});await h.click('refresh-status');
  assert.match(h.main.innerHTML,/打开可连接的 AI 体验站/);
  assert.doesNotMatch(h.main.innerHTML,/ai-api-key|ai-parent-steps|完成 Key、模型选择/);
});
test('a text-only configuration is directed to model setup before a picture lesson starts',async()=>{
  const h=fixture({...ready,config:{...ready.config,capabilities:{text:true,image:false}}});
  await h.api.open('ai-01');assert.equal(h.record('ai-01'),null);
  assert.match(h.main.innerHTML,/看图测试/);assert.match(h.main.innerHTML,/ai-api-key/);
  await h.api.open('ai-05');assert.ok(h.record('ai-05').active,'a purely textual lesson accepts a tested text model');
});
test('a current validated configuration opens and resumes the same saved course round',async()=>{
  const h=fixture(ready);await h.api.open('ai-01');
  const round=h.record('ai-01').active.sessionId;
  assert.match(h.main.innerHTML,/这次要发现什么/);
  h.api.leave();await h.api.open('ai-01');
  assert.equal(h.record('ai-01').active.sessionId,round);
});
test('a late sketch preview export failure cannot alter a newer drawing, a removed attachment or a resumed generation',async t=>{
  for(const change of ['drawing','remove','generation'])await t.test(change,async()=>{
    const h=fixture(ready,true),id='ai-16',stageId='ai-16-stage-3';
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/ai-requests.js'),'utf8'),h.context,{filename:'ai-requests.js'});
    await h.api.open(id);h.api.leave();
    const oldDrawing={version:1,strokes:[[[100,100]],[[500,500]]]},oldFingerprint=h.context.AiSketch.fingerprint(oldDrawing);
    const saved=h.record(id);saved.active.stageIndex=2;saved.active.stageId=stageId;
    saved.active.completedStageIds=['ai-16-stage-1','ai-16-stage-2'];
    saved.active.drafts={
      'ai-16-stage-1':{text:'我想请故事里的小北来。'},
      'ai-16-stage-2':{text:'我们一起画长长的鱼。'},
      [stageId]:{text:'这是我的画。',drawing:oldDrawing,drawingAttached:true,drawingHash:'a'.repeat(64)}
    };
    h.context.ForestLearners.set('course.'+id,saved);
    let rejectOld,exports=0;
    const oldExport=new Promise((_,reject)=>{rejectOld=reject;});
    const original=h.context.AiSketch;
    h.context.AiSketch={...original,exportPNG:drawing=>{
      exports++;if(exports===1)return oldExport;
      const sha256=original.fingerprint(drawing)===oldFingerprint?'a'.repeat(64):'b'.repeat(64);
      return Promise.resolve({data:'AQ==',mime:'image/png',sha256,width:800,height:500});
    }};
    h.main.querySelector=selector=>selector==='#ai-request-text'?{value:'这是我确认过的画和说明。'}:null;
    await h.api.open(id);assert.equal(exports,1,'the original attachment export is deliberately unresolved');
    if(change==='drawing'){
      await h.click('sketch-open');await h.click('sketch-undo');await h.click('sketch-attach');
      assert.equal(h.record(id).active.drafts[stageId].drawingHash,'b'.repeat(64));
    }else if(change==='remove')await h.click('sketch-remove');
    else{await h.click('parent');await h.click('return-activity');assert.ok(exports>=2,'returning starts a fresh export after cancelWork');}
    await h.click('confirm-input');
    const before=JSON.stringify(h.context.ForestLearners.exportBackup());
    assert.equal(h.record(id).active.drafts[stageId].checked,true,'the current materials have their own valid confirmation');
    rejectOld(Error('late failure from the superseded PNG'));
    for(let i=0;i<16;i++)await Promise.resolve();
    assert.ok(JSON.stringify(h.context.ForestLearners.exportBackup())===before,'the outdated rejection must not save over the current attachment or confirmation');
    assert.doesNotMatch(h.main.innerHTML,/late failure from the superseded PNG/,'the outdated error must not replace the current activity status');
  });
});
test('leaving or changing learner while connection status is pending cannot start a stale course',async t=>{
  for(const change of ['leave','learner'])await t.test(change,async()=>{
    const h=fixture(ready),d=deferred();h.setRead(()=>d.promise);
    const pending=h.api.open('ai-01');
    assert.equal(h.record('ai-01'),null,'entry must wait for server status');
    if(change==='leave')h.api.leave();else h.context.ForestLearners.create('另一个孩子','花');
    d.resolve(ready);await pending;
    assert.equal(h.record('ai-01'),null);assert.equal(h.api.active(),null);
  });
});
test('a connection that expires before beginning redirects to setup and preserves the saved round',async()=>{
  const h=fixture(ready);await h.api.open('ai-01');const round=h.record('ai-01').active.sessionId;
  h.setStatus({available:true,config:null});await h.click('begin');
  assert.match(h.main.innerHTML,/ai-api-key/);
  assert.doesNotMatch(h.main.innerHTML,/ai-reflection|ai-request-text|ai-stage-progress/);
  assert.equal(h.record('ai-01').active.sessionId,round);
  await h.click('return-activity');assert.match(h.main.innerHTML,/ai-api-key/,'return is not a bypass');
});

test('a late parent status refresh cannot repaint another subject or a different learner',async t=>{
  for(const change of ['leave','learner'])await t.test(change,async()=>{
    const h=fixture({available:false,config:null});await h.api.open('ai-01');
    const late=deferred();h.setRead(()=>late.promise);await h.click('refresh-status');
    h.api.leave();if(change==='learner')h.context.ForestLearners.create('乙','花');
    h.main.dataset.screen='chinese';h.main.innerHTML='<section>另一门课</section>';
    late.resolve(ready);for(let i=0;i<12;i++)await Promise.resolve();
    assert.equal(h.api.isOpen(),false);assert.equal(h.main.dataset.screen,'chinese');
    assert.equal(h.main.innerHTML,'<section>另一门课</section>');
  });
});

function microphone(stopResult=Promise.resolve({audio:'fixture-wav'})){
  let active=true,cancels=0,stops=0,onStop;
  return {device:{active:()=>active,stop(){stops++;active=false;return stopResult;},cancel(){cancels++;active=false;}},
    connect:options=>{onStop=options.onStop;},autoStop(){active=false;onStop?.();},
    get cancels(){return cancels;},get stops(){return stops;}};
}
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};

async function openVoiceActivity(h){
  h.setStatus({...ready,config:{...ready.config,voiceEnabled:true}});
  await h.api.open('ai-01');h.api.leave();
  const record=h.record('ai-01'),index=record.active.stageSnapshots.findIndex(s=>s.type==='live');
  record.active.stageIndex=index;record.active.stageId=record.active.stageSnapshots[index].id;
  record.active.completedStageIds=record.active.stageSnapshots.slice(0,index).map(s=>s.id);
  h.context.ForestLearners.set('course.ai-01',record);await h.api.open('ai-01');
  assert.match(h.main.innerHTML,/data-ai-action="record"[^>]*>说一句/,'exercise the live activity that actually offers recording');
}

test('microphone permission and capture stop narration and hold the music input gate',async()=>{
  const h=fixture(ready),permission=deferred(),mic=microphone();
  h.context.AiVoiceInput={start:options=>{mic.connect(options);return permission.promise;}};
  await openVoiceActivity(h);await h.click('listen');
  const previousSpeech=h.speech.length,previousStops=h.stops;
  await h.click('record');
  assert.deepEqual(h.inputAudio,[true],'music must pause before requesting permission');
  assert.ok(h.stops>previousStops,'an existing narration is stopped before microphone access');
  await h.click('listen');assert.equal(h.speech.length,previousSpeech,'permission wait cannot start narration');
  permission.resolve(mic.device);await settle();
  await h.click('listen');assert.equal(h.speech.length,previousSpeech,'active capture cannot start narration');
  assert.deepEqual(h.inputAudio,[true]);
  h.api.leave();assert.deepEqual(h.inputAudio,[true,false]);assert.equal(mic.cancels,1);
});

test('a permission refusal releases the input gate and restores the listen action',async()=>{
  const h=fixture(ready),permission=deferred();h.context.AiVoiceInput={start:()=>permission.promise};
  await openVoiceActivity(h);await h.click('record');
  permission.reject(Error('fixture microphone refused'));await settle();
  assert.deepEqual(h.inputAudio,[true,false]);assert.match(h.main.innerHTML,/fixture microphone refused/);
  await h.click('listen');assert.equal(h.speech.length,1);
});

test('a narration map that arrives after microphone startup cannot start playback',async()=>{
  const h=fixture(ready),map=deferred(),mic=microphone();
  h.context.fetch=()=>map.promise;h.context.AiVoiceInput={start:async()=>mic.device};
  await openVoiceActivity(h);await h.click('listen');await h.click('record');
  map.resolve({json:async()=>JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/ai/voice-index.json'),'utf8'))});await settle();
  assert.equal(h.speech.length,0);assert.deepEqual(h.inputAudio,[true]);
  h.api.leave();
});

test('recording remains compatible when the optional shared audio API is unavailable',async()=>{
  const h=fixture(ready),mic=microphone();delete h.context.NumberForestAudio;
  h.context.AiVoiceInput={start:async()=>mic.device};
  await openVoiceActivity(h);await h.click('record');assert.match(h.main.innerHTML,/正在录音/);
  await h.click('cancel');assert.equal(mic.cancels,1);
  await h.click('listen');assert.equal(h.speech.length,1);
});

test('manual and automatic microphone stop release music before the transcription wait',async t=>{
  for(const automatic of [false,true])await t.test(automatic?'automatic':'manual',async()=>{
    const h=fixture(ready),encoded=deferred(),transcribed=deferred(),mic=microphone(encoded.promise);let calls=0;
    h.context.AiVoiceInput={start:async options=>{mic.connect(options);return mic.device;}};
    h.context.AiConnection.transcribe=async audio=>{assert.equal(audio,'fixture-wav');assert.equal(h.inputAudio.at(-1),false);calls++;return transcribed.promise;};
    await openVoiceActivity(h);await h.click('record');
    if(automatic)mic.autoStop();else await h.click('record');
    await settle();assert.equal(mic.stops,1);assert.deepEqual(h.inputAudio,[true]);
    encoded.resolve({audio:'fixture-wav'});await settle();
    assert.equal(calls,1);assert.deepEqual(h.inputAudio,[true,false]);
    await h.click('listen');assert.equal(h.speech.length,1,'the microphone has closed while ASR is pending');
    transcribed.resolve({text:'我确认的一句话。'});await settle();
    assert.match(h.main.innerHTML,/我确认的一句话/);
  });
});

test('a recording conversion failure releases the input gate',async()=>{
  const h=fixture(ready),encoded=deferred(),mic=microphone(encoded.promise);
  h.context.AiVoiceInput={start:async()=>mic.device};
  await openVoiceActivity(h);await h.click('record');await h.click('record');
  encoded.reject(Error('fixture encoding failed'));await settle();
  assert.deepEqual(h.inputAudio,[true,false]);assert.match(h.main.innerHTML,/fixture encoding failed/);
});

test('cancel, exit and hiding release a permission wait or an active microphone',async t=>{
  for(const state of ['permission','capture'])for(const end of ['cancel','leave','hidden'])await t.test(state+' '+end,async()=>{
    const h=fixture(ready),permission=deferred(),mic=microphone();
    h.context.AiVoiceInput={start:()=>state==='permission'?permission.promise:Promise.resolve(mic.device)};
    await openVoiceActivity(h);await h.click('record');
    if(end==='cancel')await h.click('cancel');else if(end==='leave')h.api.leave();else h.setHidden(true);
    assert.deepEqual(h.inputAudio,[true,false]);
    if(state==='capture')assert.equal(mic.cancels,1);
    else{permission.resolve(mic.device);await settle();assert.equal(mic.cancels,1);assert.deepEqual(h.inputAudio,[true,false]);}
  });
});

test('late permission success or refusal cannot release a newer microphone input gate',async t=>{
  for(const outcome of ['resolve','reject'])await t.test(outcome,async()=>{
    const h=fixture(ready),first=deferred(),old=microphone(),current=microphone();let starts=0;
    h.context.AiVoiceInput={start:()=>++starts===1?first.promise:Promise.resolve(current.device)};
    await openVoiceActivity(h);await h.click('record');await h.click('cancel');await h.click('record');
    assert.deepEqual(h.inputAudio,[true,false,true]);
    if(outcome==='resolve')first.resolve(old.device);else first.reject(Error('late permission failure'));
    await settle();assert.deepEqual(h.inputAudio,[true,false,true]);
    assert.equal(current.cancels,0);assert.equal(old.cancels,outcome==='resolve'?1:0);
    assert.doesNotMatch(h.main.innerHTML,/late permission failure/);
    await h.click('listen');assert.equal(h.speech.length,0);
    h.api.leave();assert.deepEqual(h.inputAudio,[true,false,true,false]);
  });
});

test('a late stopped recording cannot release a newer input gate or send old audio to ASR',async()=>{
  const h=fixture(ready),encoded=deferred(),old=microphone(encoded.promise),current=microphone();let starts=0,transcriptions=0;
  h.context.AiVoiceInput={start:async()=>++starts===1?old.device:current.device};
  h.context.AiConnection.transcribe=async()=>{transcriptions++;return {text:'old input'};};
  await openVoiceActivity(h);await h.click('record');await h.click('record');await h.click('cancel');await h.click('record');
  encoded.resolve({audio:'old-wav'});await settle();
  assert.deepEqual(h.inputAudio,[true,false,true]);assert.equal(transcriptions,0);assert.equal(current.cancels,0);
  h.api.leave();assert.deepEqual(h.inputAudio,[true,false,true,false]);
});


test('each intro offers explicit goal narration and leaving stops a pending playback',async()=>{
  const h=fixture(ready,true);
  for(const c of h.context.AiLessons.list()){
    await h.api.open(c.id);
    const round=h.record(c.id).active,before=h.speech.length;
    assert.match(h.main.innerHTML,/data-ai-action="read-goal"/);
    assert.equal(h.main.innerHTML.includes('data-ai-round="'+round.sessionId+'"'),true);
    assert.equal(before,c.order-1,'opening a lesson does not start narration');
    await h.click('read-goal',{aiRound:round.sessionId});
    assert.equal(h.speech.length,before+1);const clip=h.speech.at(-1)[0];
    assert.equal(clip.url,round.learningCheck.goalVoicePath);assert.equal(clip.channel,'ai:learning-goal');
    const stops=h.stops;await h.click('teach');assert.ok(h.stops>stops);
    await h.click('read-goal',{aiRound:round.sessionId});assert.equal(h.speech.length,before+1);
  }
  await h.api.open('ai-13');
  const playing=deferred();h.context.NumberForestSpeech.playClips=()=>playing.promise;
  await h.click('read-goal',{aiRound:h.record('ai-13').active.sessionId});
  const stops=h.stops;await h.click('begin');assert.ok(h.stops>stops);
  playing.resolve(false);await Promise.resolve();
  assert.doesNotMatch(h.main.innerHTML,/这次声音没有播放/);
});

test('older rounds reuse narration only when their displayed goal still matches',async()=>{
  const h=fixture(ready,true),id='ai-13';await h.api.open(id);
  const record=h.record(id),active=record.active,old=JSON.parse(JSON.stringify(active));
  delete active.learningCheck.goalVoicePath;old.sessionId='old-finished';old.learningCheck.goal='我能说明原来这道题的目标。';
  old.checkAnswers=Object.fromEntries(old.learningCheck.questions.map(q=>[q.id,{first:q.answer,last:q.answer}]));
  record.history.push(old);h.api.leave();h.context.ForestLearners.set('course.'+id,record);
  await h.api.open(id);assert.ok(h.main.innerHTML.includes(old.learningCheck.goal));
  assert.equal((h.main.innerHTML.match(/data-ai-action="read-goal"/g)||[]).length,1);
  await h.click('read-goal',{aiRound:old.sessionId});assert.equal(h.speech.length,0);
  await h.click('read-goal',{aiRound:active.sessionId});assert.equal(h.speech.at(-1)[0].url,h.context.AiLessons.get(id).learningCheck.goalVoicePath);
});

test('resuming the evidence lesson pairs the example and its narration with the box while preserving the saved round',async()=>{
  const h=fixture(ready,true),id='ai-20';
  await h.api.open(id);
  const method=h.context.AiLessons.get(id).learningCheck.method;
  assert.equal(method.scene,'closed-box');
  assert.match(method.example,/盒/);
  assert.doesNotMatch([method.example,method.action,method.effect,method.takeaway].join(''),/项圈|铃铛|门后/);
  const record=h.record(id);
  record.active.learningCheck.method={
    example:'图上画着带铃铛的项圈。',action:'猜猜门后有什么。',effect:'旧示例。',takeaway:'旧小结。',
    voicePath:'assets/ai/learning-checks/ai-20-method-v2.mp3'
  };
  const old=JSON.parse(JSON.stringify(record.active));
  old.sessionId='finished-before-box-fix';
  old.checkAnswers=Object.fromEntries(old.learningCheck.questions.map(q=>[q.id,{first:q.answer,last:q.answer}]));
  record.history.push(old);
  h.api.leave();
  h.context.ForestLearners.set('course.'+id,record);
  await h.api.open(id);
  await h.click('teach');
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="read-method"/);
  await h.click('teach-next');
  assert.ok(h.main.innerHTML.includes(method.example));
  assert.ok(h.main.innerHTML.includes(method.action));
  assert.doesNotMatch(h.main.innerHTML,/铃铛|项圈/);
  await h.click('read-method');
  assert.equal(h.speech.at(-1)[0].url,method.voicePath);

  await h.click('teach-next');
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="read-method"/);
  const played=h.speech.length;
  await h.click('read-method');
  assert.equal(h.speech.length,played);
  h.api.leave();
  const underway=h.record(id),round=underway.active;
  round.stageIndex=round.stageSnapshots.findIndex(s=>s.scene==='closed-box');
  assert.equal(round.stageIndex,3);
  round.stageId=round.stageSnapshots[round.stageIndex].id;
  round.completedStageIds=round.stageSnapshots.slice(0,round.stageIndex).map(s=>s.id);
  round.drafts[round.stageSnapshots[0].id]={text:'我看见帽子挨着书。'};
  const earlierLive=round.stageSnapshots.find(s=>s.type==='live');
  round.results[earlierLive.id]={live:[{source:'live',status:'received',reviewed:true,text:'帽子在书旁边。',sessionId:round.sessionId}],rehearsal:[]};
  h.context.ForestLearners.set('course.'+id,underway);
  const before=h.record(id);
  await h.api.open(id);
  assert.ok(h.main.innerHTML.includes(method.example));
  assert.match(h.main.innerHTML,/data-ai-action="read-method"/);
  await h.click('read-method');
  assert.equal(h.speech.at(-1)[0].url,method.voicePath);
  const after=h.record(id);
  assert.deepEqual(after.history,before.history);
  for(const field of ['sessionId','stageIndex','stageId','completedStageIds','drafts','results','stageSnapshots','learningCheck','checkAnswers']){
    assert.deepEqual(after.active[field],before.active[field],field);
  }
});

test('an earlier identify-the-reply snapshot resumes with its own questions and application feedback',async()=>{
  const h=fixture(ready,true),id='ai-13';
  h.context.ParkBadges={badge:()=>({}),awardStage:()=>'',reveal(){}};
  await h.api.open(id);
  const record=h.record(id),a=record.active;
  assert.ok(h.main.innerHTML.includes(a.learningCheck.goal));
  await h.click('begin');assert.ok(h.main.innerHTML.includes(a.learningCheck.activityPurpose));
  h.api.leave();
  // Real saved rounds carry their own question and bridge, even after a new syllabus is installed.
  delete a.assessmentMode;delete a.learningCheck.guide;delete a.stageSnapshots.at(-1).trial;
  a.stageSnapshots.at(-1).completionLabel='我已经做过或说给家人听了';
  a.learningCheck.bridge={mode:'identify-reply',sourceStageIds:['ai-13-stage-1','ai-13-stage-2'],
    prompt:'哪一句是这次 AI 给你的起名建议？',transfer:'换个情境自己试一试。',voicePath:'assets/ai/learning-checks/ai-13-bridge.mp3'};
  a.learningCheck.questions=[{id:'ask',prompt:'你折了一只纸船，想请 AI 帮它想个名字。你会发哪一句？',
    choices:[{id:'observation',label:'我折好了一只纸船。'},{id:'request',label:'帮我的纸船想个名字吧。'}],
    answer:'request',explanation:'你告诉了工具要帮什么忙。',retryHint:'哪一句请对方做一件事？',voicePath:'assets/ai/learning-checks/ai-13-ask.mp3'}];
  a.learningCheck.application=h.context.AiLessons.assessmentFor(id,'application-method-v2').application;
  a.stageIndex=a.stageSnapshots.length-1;a.stageId=a.stageSnapshots.at(-1).id;
  a.completedStageIds=a.stageSnapshots.slice(0,-1).map(s=>s.id);
  a.drafts[a.stageId]={completed:true};
  const live=a.stageSnapshots.find(s=>s.type==='live');
  a.drafts[a.stageSnapshots[0].id]={selectedIds:['hat']};
  const accepted={source:'live',status:'received',sessionId:a.sessionId,reviewed:true,text:'草莓帽',recordedAt:2,confirmedText:'技术拼装提示'};
  a.results[live.id]={live:[accepted,{...accepted,sessionId:'previous-round',text:'上一轮的名字',recordedAt:3},
    {...accepted,reviewed:false,text:'未经家长核对',recordedAt:4}],rehearsal:[{...accepted,text:'教学示例'}]};
  h.context.ForestLearners.set('course.'+id,record);
  await h.api.open(id);await h.click('next');
  const [first,...rest]=a.learningCheck.questions;
  assert.match(h.main.innerHTML,/回看我的作品/);assert.match(h.main.innerHTML,/红帽子/);assert.match(h.main.innerHTML,/草莓帽/);
  assert.doesNotMatch(h.main.innerHTML,/技术拼装提示|上一轮的名字|未经家长核对|教学示例/);
  const upcoming=h.record(id).active.bridgeResponse;
  await h.click('read-bridge');assert.equal(h.speech.at(-1)[0].url,a.learningCheck.bridge.voicePath);
  const chosen=upcoming.materials.findIndex(m=>m.kind==='choice'),reply=upcoming.materials.findIndex(m=>m.kind==='reply');
  await h.click('pick-bridge',{aiRound:a.sessionId,bridgeSlot:String(chosen)});
  assert.match(h.main.innerHTML,/data-correct="false"/);assert.equal(Object.keys(h.record(id).active.checkAnswers).length,0);
  h.api.leave();await h.api.open(id);assert.match(h.main.innerHTML,/data-correct="false"/);
  await h.click('pick-bridge',{aiRound:a.sessionId,bridgeSlot:String(reply)});
  assert.match(h.main.innerHTML,/data-correct="true"/);assert.equal(h.record(id).active.bridgeResponse.first,chosen);
  await h.click('complete-bridge',{aiRound:a.sessionId});assert.ok(h.main.innerHTML.includes(a.learningCheck.bridge.transfer));
  assert.ok(h.main.innerHTML.includes(first.prompt));assert.ok(!h.main.innerHTML.includes(first.explanation));
  await h.click('read-check');assert.equal(h.speech.at(-1)[0].url,first.voicePath);
  assert.equal(h.record(id).active.checkAnswers[first.id],undefined,'listening to the question is not an answer');
  const wrong=first.choices.find(c=>c.id!==first.answer).id;
  await h.click('answer-check',{aiQuestion:first.id,aiChoice:wrong});
  assert.ok(h.main.innerHTML.includes(first.retryHint));assert.match(h.main.innerHTML,/data-correct="false"/);
  h.api.leave();await h.api.open(id);assert.ok(h.main.innerHTML.includes(first.retryHint));
  await h.click('answer-check',{aiQuestion:first.id,aiChoice:first.answer});
  assert.ok(h.main.innerHTML.includes(first.explanation));assert.match(h.main.innerHTML,/data-correct="true"/);
  await h.click('next-check',{aiQuestion:first.id});
  for(const q of rest){
    assert.ok(h.main.innerHTML.includes(q.prompt));await h.click('answer-check',{aiQuestion:q.id,aiChoice:q.answer});
    await h.click('next-check',{aiQuestion:q.id});
  }
  const task=a.learningCheck.application;
  assert.ok(h.main.innerHTML.includes(task.prompt));assert.ok(h.main.innerHTML.includes(task.stimulus));
  assert.ok(!h.main.innerHTML.includes(task.criteria[0]));
  await h.click('read-check');assert.equal(h.speech.at(-1)[0].url,task.voicePath);
  h.typeAnswer('我想选月亮号。');
  let calls=0;
  h.context.AiConnection.assessActivity=async payload=>{
    calls++;assert.deepEqual(Object.keys(payload).sort(),['answer','courseId','taskId']);assert.equal(payload.courseId,id);assert.equal(payload.taskId,task.id);
    if(calls===1)throw Error('offline');
    if(calls===2)return {verdict:'revise',feedback:'你说出了谁来选。',nextStep:'你想请 AI 帮你做哪件事？',evidence:['','选月亮号']};
    return {verdict:'met',feedback:'你请 AI 想名字，也说明了自己来选。',nextStep:'',evidence:['请帮我的小车想个名字','我挑月亮号']};
  };
  await h.click('submit-application');assert.match(h.main.innerHTML,/还没有收到评语/);
  assert.equal(h.record(id).active.applicationResponse.first,undefined);
  await h.click('submit-application');assert.match(h.main.innerHTML,/data-verdict="revise"/);
  assert.ok(h.main.innerHTML.includes(task.followUps[0]));
  assert.match(h.main.innerHTML,/补充后再试/);assert.match(h.main.innerHTML,/带着这条建议完成/);
  h.api.leave();await h.api.open(id);assert.match(h.main.innerHTML,/我想选月亮号。/);
  assert.equal(calls,2,'opening and restoring never send the answer');
  h.typeAnswer('请帮我的小车想个名字，我挑月亮号。');
  await h.click('submit-application');assert.match(h.main.innerHTML,/data-verdict="met"/);
  await h.click('finish-application');
  assert.match(h.main.innerHTML,/选择题已订正/);assert.ok(h.main.innerHTML.includes(first.explanation));
  assert.equal(h.record(id).history.at(-1).starResult,undefined,'an earlier snapshot retains its original completion agreement');
  assert.match(h.main.innerHTML,/你最先说/);assert.match(h.main.innerHTML,/你请 AI 想名字/);
  assert.equal(h.record(id).history.length,1);assert.deepEqual(h.fetches,[]);
  assert.ok(h.main.innerHTML.indexOf('ai-application-summary')<h.main.innerHTML.indexOf('<details class="ai-check-details">'));
  await h.click('read-goal',{aiRound:a.sessionId});assert.equal(h.speech.at(-1)[0].url,a.learningCheck.goalVoicePath);
  h.api.leave();await h.api.open(id);assert.ok(h.main.innerHTML.includes('上次探索的回顾'));
  assert.equal((h.main.innerHTML.match(/data-ai-action="read-goal"/g)||[]).length,2);
  const played=h.speech.length;await h.click('read-goal',{aiRound:a.sessionId});assert.equal(h.speech.length,played+1);
});

test('a pending application review cannot send twice, survive navigation, or overwrite a revised answer',async()=>{
  const h=fixture(ready,true),id='ai-13';await h.api.open(id);h.api.leave();
  const saved=h.record(id),a=saved.active;
  a.stageIndex=a.stageSnapshots.length-1;a.stageId=a.stageSnapshots.at(-1).id;
  a.completedStageIds=a.stageSnapshots.map(s=>s.id);a.checkIndex=a.learningCheck.questions.length;
  for(const q of a.learningCheck.questions)a.checkAnswers[q.id]={first:q.answer,last:q.answer};
  const live=a.stageSnapshots.find(s=>s.type==='live');a.results[live.id]={live:[{status:'received',reviewed:true,text:'课程请求的回应'}]};
  h.context.ForestLearners.set('course.'+id,saved);
  await h.api.open(id);h.typeAnswer('请给小车起名，我来选。');
  const late=deferred();let calls=0,signal;
  h.context.AiConnection.assessActivity=(payload,s)=>{calls++;signal=s;return late.promise;};
  await h.click('submit-application');await h.click('submit-application');assert.equal(calls,1);
  h.api.leave();assert.equal(signal.aborted,true);
  await h.api.open(id);h.typeAnswer('我还有别的想法。');
  late.resolve({verdict:'met',feedback:'迟到的反馈',nextStep:''});await settle();
  assert.equal(h.record(id).active.applicationResponse.last,undefined);
  assert.equal(h.record(id).active.applicationResponse.draft,'我还有别的想法。');
  assert.doesNotMatch(h.main.innerHTML,/迟到的反馈/);
  h.setStatus(invitationSetup);await h.click('submit-application');
  assert.match(h.main.innerHTML,/data-ai-form="invite"/);assert.equal(calls,1);
});

test('unclear can retry the same words, then a child may keep a revise suggestion in the completed review',async()=>{
  const h=fixture(ready,true),id='ai-13';await h.api.open(id);h.api.leave();
  h.context.ParkBadges={badge:()=>({}),awardStage:()=>'',reveal(){}};
  const saved=h.record(id),a=saved.active;
  a.stageIndex=a.stageSnapshots.length-1;a.stageId=a.stageSnapshots.at(-1).id;
  a.completedStageIds=a.stageSnapshots.map(s=>s.id);a.checkIndex=a.learningCheck.questions.length;
  for(const q of a.learningCheck.questions)a.checkAnswers[q.id]={first:q.answer,last:q.answer};
  const live=a.stageSnapshots.find(s=>s.type==='live');
  a.results[live.id]={live:[{status:'received',reviewed:true,text:'课程请求的回应'}]};
  h.context.ForestLearners.set('course.'+id,saved);await h.api.open(id);h.typeAnswer('我选月亮号。');
  let count=0;
  h.context.AiConnection.assessActivity=async()=>++count===1?
    {verdict:'unclear',feedback:'还没看明白。',nextStep:'你来选什么呢？',evidence:['','']}:
    {verdict:'revise',feedback:'你说了谁来选。',nextStep:'请 AI 帮你做什么？',evidence:['','我选月亮号']};
  await h.click('submit-application');assert.match(h.main.innerHTML,/再请 AI 看看/);
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="finish-application"/);
  await h.click('submit-application');assert.equal(count,2);
  assert.equal(h.record(id).active.applicationResponse.firstAssessedVerdict,'revise');
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="finish-application"/);
  let previous=a.learningCheck.application;
  for(const task of a.learningCheck.extraApplications){
    await h.click('next-application',{aiRound:a.sessionId,aiTask:previous.id});
    assert.ok(h.main.innerHTML.includes(task.title));
    const evidence=task.followUps.map((_,i)=>'我的新发现'+i);
    h.typeAnswer(evidence.join('，'));
    h.context.AiConnection.assessActivity=async()=>({verdict:'met',feedback:'你说明了自己的想法。',nextStep:'',evidence});
    await h.click('submit-application');previous=task;
  }
  await h.click('finish-application');
  assert.match(h.main.innerHTML,/本轮首答达标 3 \/ 4 题/);assert.match(h.main.innerHTML,/★★☆/);
  assert.match(h.main.innerHTML,/首次明确反馈：需要补充/);
  assert.match(h.main.innerHTML,/选择题首答全对/);assert.match(h.main.innerHTML,/表达题还可以补充/);
  assert.ok(h.main.innerHTML.includes(a.learningCheck.application.followUps[0]));assert.equal(h.record(id).history.length,1);
});

async function openDecision(id){
  const h=fixture(ready,true);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/ai-requests.js'),'utf8'),h.context);
  await h.api.open(id);h.api.leave();
  const r=h.record(id),a=r.active,decision=a.stageSnapshots.find(s=>s.decisionLoop);
  a.stageIndex=a.stageSnapshots.indexOf(decision);a.stageId=decision.id;
  a.completedStageIds=a.stageSnapshots.slice(0,a.stageIndex).map(s=>s.id);
  for(const s of a.stageSnapshots.slice(0,a.stageIndex)){
    if(s.type==='plan')a.drafts[s.id]={selectedIds:[s.choices[0].id],text:'我想给帽子起名字'};
    if(s.type==='live')a.results[s.id]={live:[{source:'live',status:'received',reviewed:true,provider:'openrouter',model:'fixture-model',sessionId:a.sessionId,requestId:'original-'+s.id,confirmedText:'给一顶红帽子起名字。',text:'它叫云朵帽。'}]};
  }
  h.context.ForestLearners.set('course.'+id,r);
  await h.api.open(id);return {h,decision};
}

test('thinking stays on the decision, an independent idea continues without another request, and acceptance is sufficient',async()=>{
  for(const choice of ['keep','own']){
    const {h,decision}=await openDecision('ai-24'),id='ai-24',decisionId=decision.id;
    await h.pick('aiItem','check');await h.click('next');
    assert.equal(h.record(id).active.stageId,decisionId);
    assert.match(h.main.innerHTML,/云朵帽/);assert.match(h.main.innerHTML,/data-ai-decision="reflect"/);
    await h.pick('aiItem',choice);
    if(choice==='own'){
      await h.click('next');assert.equal(h.record(id).active.stageId,decisionId);
      h.typeField('ai-decision-note','我把帽子叫小树屋。');h.api.leave();await h.api.open(id);
      assert.match(h.main.innerHTML,/我把帽子叫小树屋/);await h.click('decision-own');
    }else await h.click('next');
    const a=h.record(id).active;
    assert.equal(a.stageId,'ai-24-stage-6');assert.equal(a.drafts[decisionId].firstDecisionId,'check');
    assert.ok(a.skippedStageIds.includes('ai-24-stage-5'));assert.equal(a.results['ai-24-stage-5'],undefined);
  }
});

test('a revised request uses the reviewed reply, waits for confirmation, resumes and returns to the same comparison',async()=>{
  const routes=[
    ['ai-13','own','own',5],['ai-14','not-yet','useful',4],['ai-16','own','keep',5],
    ['ai-17','not-yet','keep',6],['ai-18','own','own',6],['ai-19','different','try',6],
    ['ai-22','mix','mine',6],['ai-24','own','own',6],
  ];
  for(const [id,reconsider,finalChoice,destination] of routes){
    const {h,decision}=await openDecision(id),sent=[];
    assert.match(h.main.innerHTML,/看过.*建议了，你想怎么做/);
    assert.doesNotMatch(h.main.innerHTML,/选一张作为起点|data-ai-plan-summary/);
    h.context.AiConnection.chat=async(payload)=>{sent.push(payload);return {requestId:payload.requestId,model:'fixture-model',provider:'openrouter',text:'它现在叫月亮帽。'};};
    await h.pick('aiItem',reconsider);h.typeField('ai-decision-note','名字里要有月亮。');await h.click('decision-revise');
    const target=decision.decisionLoop.revisionStageId||decision.decisionLoop.sourceStageId;
    assert.equal(h.record(id).active.stageId,target);assert.equal(sent.length,0);
    h.api.leave();await h.api.open(id);await h.click('next');
    assert.equal(h.record(id).active.stageId,target);assert.match(h.main.innerHTML,/名字里要有月亮/);
    h.main.querySelector=selector=>selector==='#ai-request-text'?{value:'名字里要有月亮。',focus(){}}:null;
    await h.click('confirm-input');await h.click('send');assert.equal(sent.length,1);
    assert.match(sent[0].input,/名字里要有月亮/);assert.ok(sent[0].context.some(pair=>pair.output==='它叫云朵帽。'));
    await h.click('next');assert.equal(h.record(id).active.stageId,target);
    await h.click('approve-response');await h.click('next');assert.equal(h.record(id).active.stageId,decision.id);
    assert.match(h.main.innerHTML,/它叫云朵帽/);assert.match(h.main.innerHTML,/它现在叫月亮帽/);
    assert.deepEqual(Array.from(h.record(id).active.drafts[decision.id].selectedIds),[]);assert.equal(sent.length,1);
    await h.pick('aiItem',finalChoice);
    const route=decision.choices.find(c=>c.id===finalChoice).route;
    await h.click(route==='own'?'decision-own':'next');
    assert.equal(h.record(id).active.stageId,id+'-stage-'+destination);assert.equal(sent.length,1);
  }
});

test('a child can leave the rewrite before sending, and an exhausted budget still allows a local decision',async()=>{
  const {h,decision}=await openDecision('ai-13'),id='ai-13';
  await h.pick('aiItem','own');h.typeField('ai-decision-note','保留帽子，改成绿叶。');
  await h.click('decision-revise');await h.click('decision-return');
  assert.equal(h.record(id).active.stageId,decision.id);assert.match(h.main.innerHTML,/改成绿叶/);
  h.api.leave();
  const r=h.record(id),replies=r.active.results[decision.decisionLoop.sourceStageId].live;
  replies.push({...replies[0],requestId:'used',text:'',status:'failed',reviewed:false});
  h.context.ForestLearners.set('course.'+id,r);await h.api.open(id);
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="decision-revise"/);
  await h.click('decision-own');assert.equal(h.record(id).active.stageId,'ai-13-stage-5');
});

test('returning after an interrupted optional rewrite closes that attempt and keeps the independent route open',async()=>{
  const {h,decision}=await openDecision('ai-24'),id='ai-24',target=decision.decisionLoop.revisionStageId;
  await h.pick('aiItem','own');h.typeField('ai-decision-note','我只改帽子的名字。');await h.click('decision-revise');h.api.leave();
  const r=h.record(id),a=r.active;
  a.drafts[target].requestId='interrupted';
  a.results[target]={live:[{source:'live',status:'pending',requestId:'interrupted',reviewed:false,sessionId:a.sessionId}]};
  h.context.ForestLearners.set('course.'+id,r);await h.api.open(id);await h.click('decision-return');
  assert.equal(h.record(id).active.stageId,decision.id);
  await h.click('decision-own');const resumed=h.record(id).active;
  assert.equal(resumed.stageId,'ai-24-stage-6');assert.equal(resumed.results[target].live[0].status,'cancelled');
  assert.equal(resumed.drafts[decision.id].reason,'我只改帽子的名字。');
  assert.ok(resumed.skippedStageIds.includes(target));
});

async function openGuidedStage(id,number){
  const h=fixture(ready,true);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/ai-requests.js'),'utf8'),h.context);
  await h.api.open(id);h.api.leave();
  const record=h.record(id),a=record.active;
  a.stageIndex=number-1;a.stageId=a.stageSnapshots[a.stageIndex].id;
  for(const prior of a.stageSnapshots.slice(0,a.stageIndex)){
    a.completedStageIds.push(prior.id);
    if(prior.type==='live')a.results[prior.id]={live:[{source:'live',sessionId:a.sessionId,
      requestId:prior.id,status:'received',reviewed:true,text:'这是刚才的真实建议。'}]};
  }
  h.context.ForestLearners.set('course.'+id,record);await h.api.open(id);return h;
}

test('the first lesson asks children to identify the approved live reply beside the actual request and retry a mix-up',async()=>{
  const id='ai-13',h=await openGuidedStage(id,3);h.api.leave();
  const previous=h.record(id),a=previous.active,result=a.results['ai-13-stage-2'].live[0];
  result.childRequestExcerpt='请给我手里的红帽子起名字。';result.text='叫它小红云。';
  h.context.ForestLearners.set('course.'+id,previous);await h.api.open(id);
  assert.match(h.main.innerHTML,/请给我手里的红帽子起名字/);assert.match(h.main.innerHTML,/叫它小红云/);
  assert.doesNotMatch(h.main.innerHTML,/我找到两边的话了|ai-reviewed-material/);
  await h.click('match-reply',{speaker:'words'});await h.click('next');
  assert.equal(h.record(id).active.stageIndex,2);assert.match(h.main.innerHTML,/哪句给出了名字/);
  h.api.leave();await h.api.open(id);assert.match(h.main.innerHTML,/哪句给出了名字/);
  await h.click('match-reply',{speaker:'reply'});assert.match(h.main.innerHTML,/由你决定/);
  await h.click('next');assert.equal(h.record(id).active.stageIndex,3);
});

test('requesting family help reopens the concrete classroom question until the family confirms or chooses again',async()=>{
  for(const [id,step,choice,clue] of [
    ['ai-15',3,'ask','谁能伸手拿材料'],
    ['ai-20',5,'together','指一指盒盖'],
  ]){
    const h=await openGuidedStage(id,step);
    await h.pick('aiItem',choice);await h.click('next');
    assert.equal(h.record(id).active.stageIndex,step-1);
    assert.ok(h.main.innerHTML.includes(clue));assert.match(h.main.innerHTML,/这是刚才的真实建议/);
    h.api.leave();await h.api.open(id);assert.match(h.main.innerHTML,/我们看过了，继续/);
    await h.click('confirm-follow-up');assert.equal(h.record(id).active.stageIndex,step);
  }
  const h=await openGuidedStage('ai-20',5);
  await h.pick('aiItem','together');await h.pick('aiItem','not-visible');await h.click('next');
  assert.equal(h.record('ai-20').active.stageIndex,5);
});

test('an untried experiment can be performed now or explicitly left untried',async()=>{
  for(const [id,realResult] of [['ai-21','stood'],['ai-23','waiting']]){
    for(const tryNow of [true,false]){
      const h=await openGuidedStage(id,4);
      await h.pick('aiReflectChoice','not-tried');await h.click('next');
      assert.equal(h.record(id).active.stageIndex,3);
      assert.match(h.main.innerHTML,/我现在试试/);assert.match(h.main.innerHTML,/记录还没试，继续/);
      if(tryNow){
        await h.click('try-activity');await h.click('next');
        assert.equal(h.record(id).active.stageIndex,3);
        await h.pick('aiReflectChoice',realResult);await h.click('next');
      }else await h.click('confirm-follow-up');
      const active=h.record(id).active;
      assert.equal(active.stageIndex,4);
      assert.equal(active.drafts[id+'-stage-4'].choiceId,tryNow?realResult:'not-tried');
    }
  }
});

test('an edited answer keeps the previous review folded and a failed new check creates no verdict for the draft',async()=>{
  const h=fixture(ready,true),id='ai-20';
  await h.api.open(id);h.api.leave();
  const saved=h.record(id),a=saved.active,task=a.learningCheck.application;
  a.stageIndex=a.stageSnapshots.length-1;a.stageId=a.stageSnapshots.at(-1).id;
  a.completedStageIds=a.stageSnapshots.map(s=>s.id);a.checkIndex=a.learningCheck.questions.length;
  const previous='丢蓝水壶的朋友到操场来。',draft='蓝水壶在图书角，谁落下了？';
  const last={answer:previous,verdict:'revise',feedback:'你还记得蓝水壶。',nextStep:task.followUps[0],evidence:['','蓝水壶']};
  a.applicationResponse={draft,first:last,last};
  h.context.ForestLearners.set('course.'+id,saved);await h.api.open(id);
  for(const material of task.materials)assert.ok(h.main.innerHTML.includes(material.text));
  assert.ok(h.main.innerHTML.includes(task.prompt));assert.ok(h.main.innerHTML.includes(draft));
  assert.match(h.main.innerHTML,/<details[^>]*><summary>查看上一版回答和反馈<\/summary>/);
  assert.doesNotMatch(h.main.innerHTML,/data-verdict="revise"/);
  h.context.AiConnection.assessActivity=async()=>{throw Error('offline');};
  await h.click('submit-application');
  const current=h.record(id).active.applicationResponse;
  assert.equal(current.draft,draft);assert.equal(current.last.answer,previous);
  assert.match(h.main.innerHTML,/还没有收到评语/);
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="finish-application"/);
});

test('the game trial uses the actual activity, requirement and reviewed reply, and carries a deferred trial directly into the quiz',async()=>{
  const h=fixture(ready,true),id='ai-17';await h.api.open(id);h.api.leave();
  const stored=h.record(id),a=stored.active,last=a.stageSnapshots.at(-1);
  a.stageIndex=a.stageSnapshots.length-1;a.stageId=last.id;
  a.completedStageIds=a.stageSnapshots.slice(0,-1).map(s=>s.id);
  a.drafts[a.stageSnapshots[0].id]={text:'我想搭一座桥'};
  a.drafts[a.stageSnapshots[2].id]={text:'只用一只手'};
  a.results[a.stageSnapshots[1].id]={live:[{sessionId:a.sessionId,source:'live',text:'最初可以先搭一座桥。',status:'received',reviewed:true,recordedAt:1}]};
  a.results[a.stageSnapshots[3].id]={live:[
    {sessionId:a.sessionId,source:'live',text:'不能显示的未核对回话',status:'received',reviewed:false,recordedAt:2},
    {sessionId:a.sessionId,source:'live',text:'先把两块积木放平。',status:'received',reviewed:true,recordedAt:1}
  ]};
  h.context.ForestLearners.set('course.'+id,stored);await h.api.open(id);await h.click('begin');
  assert.match(h.main.innerHTML,/我想搭一座桥/);assert.match(h.main.innerHTML,/只用一只手/);assert.match(h.main.innerHTML,/先把两块积木放平/);
  assert.doesNotMatch(h.main.innerHTML,/不能显示的未核对回话|spoken-reflection/);
  await h.click('next');assert.equal(h.record(id).active.checkIndex,undefined);
  await h.click('trial-result',{outcome:'c'});assert.match(h.main.innerHTML,/待试玩/);await h.click('next');
  const reached=h.record(id).active;
  assert.equal(reached.checkIndex,0);assert.equal(reached.bridgeResponse.trialOutcome,'现在没有材料，还没试');
  assert.match(h.main.innerHTML,/刚才我的记录：现在没有材料，还没试/);
  assert.doesNotMatch(h.main.innerHTML,/data-ai-action="complete-bridge"/);
});

test('the game trial foregrounds the chosen original or personal plan, including an oral plan',async()=>{
  for(const [decision,expected] of [
    [{selectedIds:['keep']},'原来是轻放积木'],
    [{selectedIds:['not-yet'],independentDecision:true,reason:'轮流加一块'},'轮流加一块'],
    [{selectedIds:['not-yet'],independentDecision:true},'用刚才讲给家人的办法']
  ]){
    const h=fixture(ready,true),id='ai-17';await h.api.open(id);h.api.leave();
    const stored=h.record(id),a=stored.active,stages=a.stageSnapshots;
    a.stageIndex=stages.length-1;a.stageId=stages.at(-1).id;a.completedStageIds=stages.slice(0,-1).map(s=>s.id);
    a.drafts[stages[4].id]=decision;
    for(const [ix,words] of [[1,'原来是轻放积木'],[3,'新版是停下游戏']]){
      a.results[stages[ix].id]={live:[{source:'live',sessionId:a.sessionId,text:words,status:'received',reviewed:true,recordedAt:1}]};
    }
    h.context.ForestLearners.set('course.'+id,stored);await h.api.open(id);await h.click('begin');
    const presented=h.main.innerHTML.split('再看看之前的玩法')[0];
    assert.ok(presented.includes(expected));assert.doesNotMatch(presented,/新版是停下游戏/);
  }
});

test('the activity card and a custom activity are complete alternatives, including on resume and in the next request',async()=>{
  const h=fixture(ready,true),id='ai-17';
  await h.api.open(id);await h.click('begin');
  assert.match(h.main.innerHTML,/data-ai-item="blocks"/);
  assert.doesNotMatch(h.main.innerHTML,/id="ai-reflection"/);
  await h.pick('aiItem','blocks');
  await h.click('plan-words');
  assert.doesNotMatch(h.main.innerHTML,/data-ai-item="blocks"/);
  await h.click('next');assert.equal(h.record(id).active.stageIndex,0);
  h.typeField('ai-reflection','我要折一条纸蛇');
  await h.click('plan-cards');
  assert.match(h.main.innerHTML,/data-ai-item="blocks"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*data-ai-item="blocks"/);
  h.api.leave();await h.api.open(id);await h.click('begin');
  assert.doesNotMatch(h.main.innerHTML,/id="ai-reflection"/);
  await h.click('next');
  assert.equal(h.record(id).active.stageIndex,1);
  assert.match(h.main.innerHTML,/这次带给 AI 的材料/);
  assert.match(h.main.innerHTML,/data-ai-complete-request[^>]*>[^<]*积木/);
  assert.doesNotMatch(h.main.innerHTML,/纸蛇/);
});
