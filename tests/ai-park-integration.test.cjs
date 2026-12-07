const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

class MemoryStorage{
  constructor(){this.values=new Map();this.writes=0;}
  get length(){return this.values.size;}
  key(index){return [...this.values.keys()][index]??null;}
  getItem(key){return this.values.get(key)??null;}
  setItem(key,value){this.writes++;this.values.set(key,String(value));}
  removeItem(key){this.values.delete(key);}
}
const plain=value=>JSON.parse(JSON.stringify(value));
const ids=rows=>Array.from(rows,row=>row.id);

// Exercise the real production readers and writers. Only unrelated subject
// readers and the AiGlacier UI-to-progress adapter are replaced; no DOM/API.
function park(storage=new MemoryStorage()){
  const env=vm.createContext({localStorage:storage,
    NumberForestCore:{chapters:[]},Preschool:{list:()=>[],get:()=>undefined},
    ForestMath:{record:()=>null},ForestLanguages:{summary:()=>({rounds:0})}});
  for(const script of ['learners','ai-curriculum-v2','ai-lessons','lesson-stars','ai-progress','ai-requests','park-catalog','learning-paths','park-badges','subject-directory']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',script+'.js'),'utf8'),env,{filename:script+'.js'});
  }
  let clock=100,sequence=0;
  const progress=env.AiProgress.create(env.ForestLearners,{now:()=>++clock,makeId:()=>`integration-${++sequence}`});
  env.AiGlacier={summary:id=>progress.summary(id),recent:()=>progress.recent()};
  return {env,storage,learners:env.ForestLearners,progress,dir:env.ParkDirectory,badges:env.ParkBadges,
    lessons:env.AiLessons,paths:env.ParkLearningPaths,catalog:env.ParkCatalog.create(env.AiLessons.list())};
}
function complete(app,id,{requireLive=!app.lessons.get(id).legacy,firstCorrect=4}={}){
  let record=app.progress.start(id,{requireLive});
  while(record.active.stageIndex<record.active.stageSnapshots.length-1){
    const stage=record.active.stageSnapshots[record.active.stageIndex];
    if(stage.invitationCard)app.progress.saveDraft(id,{text:'请来图书角听故事。'});
    if(requireLive&&stage.type==='live'){
      if(stage.optional){record=app.progress.skipOptional(id);continue;}
      app.progress.recordResult(id,{stageId:stage.id,sessionId:record.active.sessionId,source:'live',
        requestId:'fixture-'+stage.id+'-'+record.active.sessionId,text:'集成测试的已核对回应',reviewed:true});
    }
    record=app.progress.advance(id);
  }
  if(record.active.learningCheck){
    const stage=record.active.stageSnapshots.at(-1);
    if(stage.invitationCard)app.progress.saveDraft(id,{text:'请来图书角听故事。'});
    if(stage.trial)app.progress.saveDraft(id,{choiceId:stage.trial.options[0].id,text:'我试过并记下了结果。'});
    app.progress.advance(id);const check=app.progress.beginCheck(id).active;
    if(check.bridgeResponse&&!check.bridgeResponse.completed){
      app.progress.confirmPractice(id,check.sessionId,true);
      app.progress.completeBridge(id,check.sessionId);
    }
    let index=0;
    for(const q of record.active.learningCheck.questions){
      if(index++>=firstCorrect)app.progress.answerCheck(id,q.id,q.choices.find(c=>c.id!==q.answer).id);
      app.progress.answerCheck(id,q.id,q.answer);app.progress.nextCheck(id,q.id);
    }
    const {application,extraApplications=[]}=record.active.learningCheck;
    let previous;
    for(const task of [application,...extraApplications]){
      if(previous)app.progress.nextApplication(id,record.active.sessionId,previous.id);
      const evidence=task.followUps.map((_,i)=>'我的新发现'+i),answer=evidence.join('，');
      app.progress.saveApplicationDraft(id,task.id,answer);
      if(index++>=firstCorrect){
        const partial=evidence.map((q,i)=>i===0?q:'');
        app.progress.recordApplicationReview(id,{sessionId:record.active.sessionId,taskId:task.id,answer,
          result:{verdict:'revise',feedback:'再说说你是怎么想的。',nextStep:task.followUps.at(-1),evidence:partial}});
      }
      app.progress.recordApplicationReview(id,{sessionId:record.active.sessionId,taskId:task.id,answer,
        result:{verdict:'met',feedback:'说明清楚。',nextStep:'',evidence}});
      previous=task;
    }
  }
  return app.progress.finish(id,{observation:'与成人一起核对',note:'本轮完成探索，未作知识评分'});
}
function earned(app){return ids(Array.from(app.badges.collection()).filter(b=>b.subject==='ai'&&b.earned));}
function filter(app){
  const toggle=new EventTarget();toggle.isConnected=true;let renders=0;
  const include=app.dir.bindProgressFilter({querySelector:()=>toggle},()=>{renders++;},{subject:'ai',
    courses:[{chapters:app.lessons.list()}]});
  return {toggle,include,renders:()=>renders,enable(){toggle.checked=true;toggle.dispatchEvent(new Event('change'));}};
}
function shell(app){
  // Minimal host elements keep the production shell event handlers and renderers
  // in use; this checks record/catalogue integration, not browser layout.
  class Element{
    constructor(){this.dataset={};this.nodes=new Map();this.value='';this.title='';this.isConnected=true;this.innerHTML='';}
    addEventListener(){}
    querySelector(selector){
      if(selector==='.park-dialog-error')return null;
      if(!this.nodes.has(selector))this.nodes.set(selector,new Element());
      return this.nodes.get(selector);
    }
    getAttribute(){return '';}
    setAttribute(){}
    contains(){return false;}
    append(){}
    focus(){}
    replaceChildren(node){this.firstElementChild=node;}
  }
  const nodes=new Map(),listeners=new Map();
  const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
  app.env.document={title:'学习乐园',documentElement:{lang:'zh-CN'},body:new Element(),
    getElementById:get,querySelectorAll:()=>[],addEventListener:(type,handler)=>listeners.set(type,handler),
    createElement:()=>Object.assign(new Element(),{content:{firstElementChild:new Element()}})};
  Object.assign(app.env.ForestMath,{recent:()=>null,soundEnabled:()=>true});
  Object.assign(app.env.ForestLanguages,{courses:()=>[],recent:()=>null});
  Object.assign(app.env.AiGlacier,{isOpen:()=>false});
  Object.assign(app.env,{window:app.env,Event,scrollTo(){},addEventListener(){},dispatchEvent(){},
    NumberForestAudio:{setTheme(){},isEnabled:()=>false},NumberForestSpeech:{stop(){}},
    ParkViews:{overview:()=>'<section></section>'}});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/park-shell.js'),'utf8'),app.env,{filename:'park-shell.js'});
  return {main:get('main'),async action(action){
    const button={dataset:{parkAction:action},hasAttribute:()=>false};
    await listeners.get('click')({target:{closest:()=>button}});
  }};
}

test('the twelve current glacier courses are searchable only in their open park and follow four teaching stages',()=>{
  const app=park(),expected=Array.from({length:12},(_,i)=>'ai-'+String(i+13).padStart(2,'0'));
  assert.deepEqual(ids(app.catalog.list({subject:'ai',parkId:'preschool'})),expected);
  assert.deepEqual(ids(app.catalog.list({query:'ＡＩ 冰川'})),expected,'NFKC search includes the subject and area');
  assert.deepEqual(ids(app.catalog.list({query:'接着 刚才'})),['ai-18']);
  assert.deepEqual(ids(app.catalog.list({query:'只求 一点提示'})),['ai-19']);
  assert.deepEqual(ids(app.catalog.list({subject:'english'})),[]);
  assert.deepEqual(ids(app.catalog.list({parkId:'primary'})),[]);
  const area=app.catalog.parks.find(p=>p.id==='preschool').areas.find(a=>a.subject==='ai');
  assert.equal(area.worldId,'glacier');assert.equal(area.availability,'open');
  const reversed=app.lessons.list().reverse();
  assert.deepEqual(ids(app.paths.sort('ai',reversed)),expected);
  assert.deepEqual(ids(reversed),expected.slice().reverse(),'sorting does not mutate a catalogue result');
  const groups=app.lessons.categories.map(category=>({category,chapters:reversed.filter(c=>c.categoryId===category.id)})).reverse();
  const stages=app.paths.stages('ai',groups);
  assert.deepEqual(Array.from(stages,s=>s.category.title),['认识 AI','表达与协作','一起做，也核验','创造与探索']);
  assert.deepEqual(Array.from(stages,s=>ids(s.chapters)),[expected.slice(0,3),expected.slice(3,6),expected.slice(6,9),expected.slice(9)]);
  assert.deepEqual(expected.map(id=>app.paths.position('ai',id)),Array.from({length:12},(_,i)=>i+1));
  assert.equal(app.paths.first('ai',id=>!expected.slice(0,3).includes(id)),'ai-16');
});

test('AI parent marks change directory status without changing drafts or awarding exploration badges',()=>{
  const app=park(),{learners,progress,dir}=app,id='ai-13';
  assert.equal(dir.courseFinished('ai',id),false);
  assert.throws(()=>dir.setParentMarked('ai',id,true),/用户/);
  assert.equal(app.storage.length,0);
  learners.create('甲','叶');progress.start(id,{requireLive:true});progress.saveDraft(id,{selectedIds:['glove']});
  const before=plain(progress.load(id));
  dir.setParentMarked('ai',id,true);
  assert.equal(dir.parentMarked('ai',id),true);assert.equal(dir.parentMarkStatus('ai',id),'learned');
  assert.equal(dir.courseFinished('ai',id),true);assert.deepEqual(plain(progress.load(id)),before);
  assert.deepEqual(earned(app),[]);assert.equal(progress.recent(),null);
  dir.setParentMarked('ai',id,false);
  assert.equal(dir.parentMarkStatus('ai',id),null);assert.equal(dir.courseFinished('ai',id),false);
  assert.equal(progress.recent().courseId,id);
  complete(app,id);
  assert.equal(progress.summary(id).liveCompleted,progress.summary(id).expectedLive,'only received and reviewed response fixtures count');
  assert.deepEqual(earned(app),['ai:'+id]);
  dir.setParentStatuses('ai',[id],'unlearned');
  assert.equal(dir.parentMarked('ai',id),false);assert.equal(dir.parentMarkStatus('ai',id),'unlearned');
  assert.equal(dir.courseFinished('ai',id),false);assert.deepEqual(earned(app),['ai:'+id]);
  complete(app,id);
  assert.equal(dir.parentMarkStatus('ai',id),null,'a new completed exploration supersedes the earlier unlearned mark');
  assert.equal(dir.courseFinished('ai',id),true);assert.equal(progress.summary(id).completedRounds,2);
});

test('AI batch marks are one atomic write, retain per-course round baselines and restore automatic status',()=>{
  const app=park(),{learners,progress,dir,storage}=app;
  learners.create('甲','叶');complete(app,'ai-13');progress.start('ai-14');progress.saveDraft('ai-14',{selectedIds:['thumb']});
  const records=['ai-13','ai-14','ai-15'].map(id=>plain(progress.load(id))),writes=storage.writes;
  dir.setParentStatuses('ai',['ai-13','ai-14','ai-15','ai-14'],'unlearned');
  assert.equal(storage.writes,writes+1,'deduplicated batch is committed in one learner-store write');
  assert.deepEqual(['ai-13','ai-14','ai-15'].map(id=>learners.parentMark('ai',id).roundsAtMark),[1,0,0]);
  assert.deepEqual(['ai-13','ai-14','ai-15'].map(id=>dir.parentMarkStatus('ai',id)),['unlearned','unlearned','unlearned']);
  assert.deepEqual(['ai-13','ai-14','ai-15'].map(id=>plain(progress.load(id))),records);
  assert.equal(progress.recent().courseId,'ai-14','truthy explicit unlearned objects keep the active lesson');
  const snapshot=plain(learners.exportBackup());
  assert.throws(()=>dir.setParentStatuses('ai',['ai-13'],'invalid'),/有效/);
  assert.throws(()=>dir.setParentStatuses('ai',[''],'learned'),/标识/);
  const put=storage.setItem.bind(storage);storage.setItem=()=>{throw Error('storage full');};
  assert.throws(()=>dir.setParentStatuses('ai',['ai-13','ai-14'],'learned'),/storage full/);
  storage.setItem=put;assert.deepEqual(plain(learners.exportBackup()),snapshot);
  dir.setParentStatuses('ai',['ai-13','ai-14','ai-15'],'learned');
  assert.ok(['ai-13','ai-14','ai-15'].every(id=>dir.courseFinished('ai',id)));
  assert.deepEqual(earned(app),['ai:ai-13'],'parent batch cannot manufacture earned badges');
  dir.setParentStatuses('ai',['ai-13','ai-14','ai-15'],null);
  assert.deepEqual(['ai-13','ai-14','ai-15'].map(id=>dir.courseFinished('ai',id)),[true,false,false]);
});

test('AI drafts, source distinctions and marks survive backup/import and full reset clears only that learner progress',()=>{
  const app=park(),{learners,progress,dir}=app;
  const owner=learners.create('甲','叶');learners.set('ai.companion','xueya');complete(app,'ai-13');
  const active=progress.start('ai-14').active;progress.saveDraft('ai-14',{selectedIds:['thumb'],text:'我看到拇指'});
  const live=active.stageSnapshots.find(s=>s.type==='live');
  progress.recordResult('ai-14',{stageId:live.id,sessionId:active.sessionId,source:'live',status:'pending',
    requestId:'pending-ai02',text:'',confirmedText:'请说明看得见的依据',provider:'example',requestedModel:'selected-model'});
  progress.recordResult('ai-14',{stageId:live.id,source:'rehearsal',requestId:'case-ai02',text:'案例演练，不是本次实时回应'});
  dir.setParentStatuses('ai',['ai-13'],'unlearned');dir.setParentStatuses('ai',['ai-15'],'learned');
  const backup=plain(learners.exportBackup());
  assert.ok(backup.entries.some(([key])=>key==='course.ai-14'));
  assert.ok(backup.entries.some(([key])=>key.startsWith('parent-mark.ai.')));
  const restored=park();restored.learners.importBackup(backup);
  assert.equal(restored.learners.current().id,owner.id);
  assert.deepEqual(plain(restored.progress.load('ai-14')),plain(progress.load('ai-14')));
  assert.equal(restored.progress.start('ai-14').active.sessionId,active.sessionId);
  assert.equal(restored.progress.summary('ai-14').liveAttempts,1);
  assert.equal(restored.progress.summary('ai-14').liveCompleted,0);
  assert.equal(restored.progress.summary('ai-14').rehearsalCompleted,1);
  assert.equal(restored.dir.parentMarkStatus('ai','ai-13'),'unlearned');
  assert.equal(restored.dir.parentMarkStatus('ai','ai-15'),'learned');
  assert.deepEqual(earned(restored),['ai:ai-13']);
  restored.learners.resetProgress();
  assert.equal(restored.learners.current().id,owner.id);assert.equal(restored.learners.get('ai.companion'),'xueya');
  assert.equal(restored.progress.load('ai-14').active,null);assert.equal(restored.progress.recent(),null);
  assert.equal(restored.dir.parentMarkStatus('ai','ai-13'),null);assert.equal(restored.dir.parentMarkStatus('ai','ai-15'),null);
  assert.deepEqual(earned(restored),[]);
  assert.ok(restored.learners.exportBackup().entries.every(([key])=>!key.startsWith('course.')&&!key.startsWith('parent-mark.')));
  assert.equal(progress.summary('ai-13').completedRounds,1,'reset of an imported copy does not alter the source');
});

test('AI recent activity, marks, earned badges and drafts stay isolated when the learner changes',()=>{
  const app=park(),{learners,progress,dir}=app;
  const a=learners.create('甲','叶');complete(app,'ai-13');progress.start('ai-14');progress.saveDraft('ai-14',{text:'甲的观察'});
  dir.setParentStatuses('ai',['ai-15'],'learned');const aSnapshot=plain(learners.exportBackup());
  const b=learners.create('乙','花');
  assert.throws(()=>progress.saveDraft('ai-14',{text:'过期写入'}),/学习者或进度已变化/);
  assert.equal(progress.recent(),null);assert.deepEqual(earned(app),[]);assert.equal(dir.parentMarkStatus('ai','ai-15'),null);
  progress.start('ai-16');progress.saveDraft('ai-16',{selectedIds:['paper']});dir.setParentStatuses('ai',['ai-13'],'unlearned');
  assert.equal(progress.recent().courseId,'ai-16');assert.equal(progress.load('ai-14').active,null);
  learners.select(a.id);progress.start('ai-14');
  assert.equal(progress.load('ai-14').active.drafts['ai-14-stage-1'].text,'甲的观察');
  assert.equal(progress.recent().courseId,'ai-14');assert.equal(dir.courseFinished('ai','ai-15'),true);
  assert.deepEqual(earned(app),['ai:ai-13']);assert.deepEqual(plain(learners.exportBackup()),aSnapshot);
  learners.resetProgress();assert.equal(dir.courseFinished('ai','ai-15'),false);assert.deepEqual(earned(app),[]);
  learners.select(b.id);progress.start('ai-16');
  assert.equal(progress.load('ai-16').active.drafts['ai-16-stage-1'].selectedIds[0],'paper');
  assert.equal(dir.parentMarkStatus('ai','ai-13'),'unlearned');assert.equal(progress.recent().courseId,'ai-16');
});

test('the shared unfinished filter follows AI marks and actual exploration completion without confusing drafts with completion',()=>{
  const app=park();app.learners.create('甲','叶');const view=filter(app);view.enable();
  app.progress.start('ai-13',{requireLive:true});app.progress.saveDraft('ai-13',{selectedIds:['glove']});
  const key=app.learners.storageKey('course.ai-13');
  assert.equal(view.include('ai','ai-13'),true);app.dir.refreshProgress(key);
  assert.equal(view.renders(),1,'a saved draft does not count as a completion');
  app.dir.setParentStatuses('ai',['ai-13'],'learned');assert.equal(view.include('ai','ai-13'),false);
  app.dir.setParentStatuses('ai',['ai-13'],'unlearned');assert.equal(view.include('ai','ai-13'),true);
  complete(app,'ai-13');app.dir.refreshProgress(key);
  assert.equal(view.include('ai','ai-13'),false);assert.equal(view.toggle.checked,true);
  assert.deepEqual(earned(app),['ai:ai-13']);
  app.learners.create('乙','花');const sibling=filter(app);
  assert.equal(sibling.toggle.checked,false,'filter preference belongs to the learner');
  sibling.enable();assert.equal(sibling.include('ai','ai-13'),true);assert.deepEqual(earned(app),[]);
});

test('opening the current curriculum preserves legacy keys, snapshots, parent marks and earned badges without migration writes',()=>{
  const previous=park(),{learners,progress,dir}=previous;
  learners.create('旧版小读者','叶');complete(previous,'ai-01');
  progress.start('ai-02');progress.saveDraft('ai-02',{selectedIds:['thumb'],text:'旧版观察保留'});
  dir.setParentStatuses('ai',['ai-03'],'learned');dir.setParentStatuses('ai',['ai-04'],'unlearned');
  const backup=plain(learners.exportBackup()),oldDraft=plain(progress.load('ai-02'));
  const writes=previous.storage.writes;
  const current=park(previous.storage),expected=Array.from({length:12},(_,i)=>'ai-'+String(i+13).padStart(2,'0'));
  assert.deepEqual(ids(current.lessons.list()),expected);
  assert.deepEqual(ids(current.lessons.legacy()),Array.from({length:12},(_,i)=>'ai-'+String(i+1).padStart(2,'0')));
  assert.equal(current.lessons.all().length,24);
  assert.deepEqual(ids(current.catalog.list({subject:'ai'})),expected,'retired lessons do not flood the current catalogue');
  assert.equal(current.paths.first('ai'),'ai-13');assert.equal(current.paths.position('ai','ai-01'),undefined);
  assert.equal(current.progress.recent(),null,'a retired draft does not replace the new learning path suggestion');
  assert.deepEqual(plain(current.progress.load('ai-02')),oldDraft);
  assert.equal(current.dir.parentMarkStatus('ai','ai-03'),'learned');
  assert.equal(current.dir.parentMarkStatus('ai','ai-04'),'unlearned');
  const view=filter(current);view.enable();
  assert.ok(expected.every(id=>view.include('ai',id)),'legacy completions and marks cannot hide a current lesson');
  assert.ok(expected.every(id=>current.progress.summary(id).completedRounds===0));
  const album=Array.from(current.badges.collection()).filter(b=>b.subject==='ai');
  assert.deepEqual(album.map(b=>b.id),[...expected.map(id=>'ai:'+id),'ai:ai-01']);
  assert.deepEqual(earned(current),['ai:ai-01']);
  assert.equal(album.at(-1).legacy,true);assert.match(album.at(-1).name,/旧版/);
  assert.match(current.badges.badge('ai','ai-01').criteria,/旧版/);
  assert.match(current.badges.badge('ai','ai-01','en').name,/Legacy/);
  assert.equal(current.storage.writes,writes,'catalogue, badges and summary reads must not rewrite old storage');
  assert.deepEqual(plain(current.learners.exportBackup()),backup,'original entry keys and values remain byte-equivalent data');
  const imported=park();imported.learners.importBackup(backup);
  assert.deepEqual(plain(imported.learners.exportBackup().entries),backup.entries);
  assert.deepEqual(plain(imported.progress.load('ai-02')),oldDraft);assert.deepEqual(earned(imported),['ai:ai-01']);
  imported.learners.create('新用户','花');
  assert.deepEqual(earned(imported),[]);assert.equal(imported.dir.parentMarkStatus('ai','ai-03'),null);
  assert.equal(imported.progress.load('ai-02').active,null);
});

test('the production park shell exposes labelled legacy records but global search contains only current lessons',async()=>{
  const app=park();app.learners.create('新旧课程小读者','叶');
  complete(app,'ai-01');app.progress.start('ai-02');app.progress.saveDraft('ai-02',{text:'旧版草稿'});
  app.dir.setParentStatuses('ai',['ai-03'],'learned');app.dir.setParentStatuses('ai',['ai-15'],'unlearned');
  const before=plain(app.learners.exportBackup()),writes=app.storage.writes,view=shell(app);
  await view.action('parent');
  for(const id of ['ai-01','ai-02','ai-03']){
    assert.ok(view.main.innerHTML.includes('冰川 AI · 旧版 · '+app.lessons.get(id).title),id+' remains visible as a legacy record');
  }
  assert.match(view.main.innerHTML,/旧版课程记录已保留，不计入新版课程进度/);
  assert.match(view.main.innerHTML,/家长标记：已学/);
  assert.match(view.main.innerHTML,/冰川 AI · 我和 AI 各做什么/);
  assert.match(view.main.innerHTML,/家长标记：未学/);
  await view.action('search');
  const results=view.main.querySelector('#library-results').innerHTML;
  assert.equal((results.match(/data-course-subject="ai"/g)||[]).length,12);
  assert.match(results,/data-course="ai-13"/);assert.match(results,/data-course="ai-24"/);
  assert.doesNotMatch(results,/data-course="ai-0[1-9]"|data-course="ai-1[0-2]"/);
  assert.equal(app.storage.writes,writes);assert.deepEqual(plain(app.learners.exportBackup()),before);
});

test('four first submissions set the result and badges for every open AI lesson',()=>{
  const app=park();app.learners.create('小鱼','叶');
  const expected=[0,0,1,2,3];
  for(const [i,lesson] of app.lessons.list().entries()){
    const id=lesson.id,correct=i%5,stars=expected[correct];
    complete(app,id,{firstCorrect:correct});
    const sum=app.progress.summary(id);
    assert.deepEqual(plain(sum.lastStarResult),{correct,total:4,stars,passed:stars>0},id);
    assert.equal(sum.awardedRounds,Number(stars>0));assert.equal(sum.bestStars,stars);
    assert.equal(app.dir.courseFinished('ai',id),stars>0);
    assert.equal(earned(app).includes('ai:'+id),stars>0);
  }
  const id='ai-13';
  complete(app,id,{firstCorrect:4});complete(app,id,{firstCorrect:0});
  const summary=app.progress.summary(id);
  assert.equal(summary.awardedRounds,1);assert.equal(summary.completedRounds,3);
  assert.equal(summary.lastStarResult.stars,0);assert.equal(summary.bestStars,3);
  assert.ok(earned(app).includes('ai:'+id));
});
