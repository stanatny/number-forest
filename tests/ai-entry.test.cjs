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
  for(const file of ['learners','ai-sketch',...(modern?['ai-curriculum-v2']:[]),'ai-lessons','ai-progress','ai-glacier'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8'),context,{filename:file+'.js'});
  context.ForestLearners.create('测试孩子','叶');
  return {api:context.AiGlacier,main,context,values,speech,fetches,inputAudio,setStatus:s=>{status=s;},setRead:fn=>{read=fn;},
    setHidden(value){context.document.hidden=value;documentEvents.get('visibilitychange')?.();},
    record:id=>context.ForestLearners.get('course.'+id),
    async click(name){const button={disabled:false,dataset:{aiAction:name}};events.get('click')({target:{closest:()=>button}});for(let i=0;i<12;i++)await Promise.resolve();},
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
