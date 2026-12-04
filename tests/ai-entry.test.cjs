const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const ready={available:true,config:{provider:'openrouter',model:'fixture-model',capabilities:{text:true,image:true}}};
function fixture(initial={available:true,config:null}){
  const values=new Map(),events=new Map(),speech=[],fetches=[];let status=initial,read=null,stops=0,ids=0;
  const main={innerHTML:'',dataset:{},classList:{toggle(){},remove(){}},
    querySelector(){return null;},querySelectorAll(){return [];},focus(){},
    addEventListener:(name,fn)=>events.set(name,fn)};
  const sandbox={console,crypto:{randomUUID:()=> 'fixture-id-'+(++ids)},CSS:{escape:x=>x},
    localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k),key:i=>[...values.keys()][i]??null,get length(){return values.size;}},
    document:{getElementById:()=>main,activeElement:null,addEventListener(){}},
    scrollY:0,scrollTo(){},addEventListener(){},dispatchEvent(){},CustomEvent:class{},
    NumberForestSpeech:{stop(){stops++;},async playClips(clips){speech.push(clips);return true;}},
    fetch:async url=>{fetches.push(url);return {json:async()=>JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/ai/voice-index.json'),'utf8'))};},
    AiConnection:{snapshot:()=>status,status:async()=>read?read():status},
    ParkAtlas:{hero:()=>'',buddyShelf:()=>'',buddyCards:()=>'',course:()=>''},
    ParkDirectory:{mount(){},courseFinished:()=>false}};
  sandbox.window=sandbox;
  const context=vm.createContext(sandbox);
  for(const file of ['learners','ai-lessons','ai-progress','ai-glacier'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8'),context,{filename:file+'.js'});
  context.ForestLearners.create('测试孩子','叶');
  return {api:context.AiGlacier,main,context,values,speech,fetches,setStatus:s=>{status=s;},setRead:fn=>{read=fn;},
    record:id=>context.ForestLearners.get('course.'+id),
    async click(name){const button={disabled:false,dataset:{aiAction:name}};events.get('click')({target:{closest:()=>button}});for(let i=0;i<12;i++)await Promise.resolve();},
    async pick(field,id){const button={disabled:false,dataset:{[field]:id}};events.get('click')({target:{closest:()=>button}});for(let i=0;i<12;i++)await Promise.resolve();},
    get stops(){return stops;}};
}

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
