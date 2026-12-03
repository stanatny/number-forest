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
  for(const script of ['learners','ai-lessons','ai-progress','park-catalog','learning-paths','park-badges','subject-directory']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',script+'.js'),'utf8'),env,{filename:script+'.js'});
  }
  let clock=100,sequence=0;
  const progress=env.AiProgress.create(env.ForestLearners,{now:()=>++clock,makeId:()=>`integration-${++sequence}`});
  env.AiGlacier={summary:id=>progress.summary(id),recent:()=>progress.recent()};
  return {env,storage,learners:env.ForestLearners,progress,dir:env.ParkDirectory,badges:env.ParkBadges,
    lessons:env.AiLessons,paths:env.ParkLearningPaths,catalog:env.ParkCatalog.create(env.AiLessons.list())};
}
function complete(app,id){
  let record=app.progress.start(id);
  while(record.active.stageIndex<record.active.stageSnapshots.length-1)record=app.progress.advance(id);
  return app.progress.finish(id,{observation:'与成人一起核对',note:'本轮完成探索，未作知识评分'});
}
function earned(app){return ids(Array.from(app.badges.collection()).filter(b=>b.subject==='ai'&&b.earned));}
function filter(app){
  const toggle=new EventTarget();toggle.isConnected=true;let renders=0;
  const include=app.dir.bindProgressFilter({querySelector:()=>toggle},()=>{renders++;},{subject:'ai',
    courses:[{chapters:app.lessons.list()}]});
  return {toggle,include,renders:()=>renders,enable(){toggle.checked=true;toggle.dispatchEvent(new Event('change'));}};
}

test('all twelve glacier courses are searchable only in their open park and follow the real teaching path',()=>{
  const app=park(),expected=Array.from({length:12},(_,i)=>'ai-'+String(i+1).padStart(2,'0'));
  assert.deepEqual(ids(app.catalog.list({subject:'ai',parkId:'preschool'})),expected);
  assert.deepEqual(ids(app.catalog.list({query:'ＡＩ 冰川'})),expected,'NFKC search includes the subject and area');
  assert.deepEqual(ids(app.catalog.list({query:'AI 接话'})),['ai-06']);
  assert.deepEqual(ids(app.catalog.list({query:'分一组'})),['ai-03']);
  assert.deepEqual(ids(app.catalog.list({subject:'english'})),[]);
  assert.deepEqual(ids(app.catalog.list({parkId:'primary'})),[]);
  const area=app.catalog.parks.find(p=>p.id==='preschool').areas.find(a=>a.subject==='ai');
  assert.equal(area.worldId,'glacier');assert.equal(area.availability,'open');
  const reversed=app.lessons.list().reverse();
  assert.deepEqual(ids(app.paths.sort('ai',reversed)),expected);
  assert.deepEqual(ids(reversed),expected.slice().reverse(),'sorting does not mutate a catalogue result');
  const groups=app.lessons.categories.map(category=>({category,chapters:reversed.filter(c=>c.categoryId===category.id)})).reverse();
  const stages=app.paths.stages('ai',groups);
  assert.deepEqual(Array.from(stages,s=>s.category.title),['认识具体本领','表达与协作','核对与自主创作']);
  assert.deepEqual(Array.from(stages,s=>ids(s.chapters)),[expected.slice(0,4),expected.slice(4,8),expected.slice(8)]);
  assert.deepEqual(expected.map(id=>app.paths.position('ai',id)),Array.from({length:12},(_,i)=>i+1));
  assert.equal(app.paths.first('ai',id=>!expected.slice(0,4).includes(id)),'ai-05');
});

test('AI parent marks change directory status without changing drafts or awarding exploration badges',()=>{
  const app=park(),{learners,progress,dir}=app,id='ai-01';
  assert.equal(dir.courseFinished('ai',id),false);
  assert.throws(()=>dir.setParentMarked('ai',id,true),/用户/);
  assert.equal(app.storage.length,0);
  learners.create('甲','叶');progress.start(id);progress.saveDraft(id,{selectedIds:['glove']});
  const before=plain(progress.load(id));
  dir.setParentMarked('ai',id,true);
  assert.equal(dir.parentMarked('ai',id),true);assert.equal(dir.parentMarkStatus('ai',id),'learned');
  assert.equal(dir.courseFinished('ai',id),true);assert.deepEqual(plain(progress.load(id)),before);
  assert.deepEqual(earned(app),[]);assert.equal(progress.recent(),null);
  dir.setParentMarked('ai',id,false);
  assert.equal(dir.parentMarkStatus('ai',id),null);assert.equal(dir.courseFinished('ai',id),false);
  assert.equal(progress.recent().courseId,id);
  complete(app,id);
  assert.equal(progress.summary(id).liveCompleted,0,'an offline exploration is not realtime success');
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
  learners.create('甲','叶');complete(app,'ai-01');progress.start('ai-02');progress.saveDraft('ai-02',{selectedIds:['thumb']});
  const records=['ai-01','ai-02','ai-03'].map(id=>plain(progress.load(id))),writes=storage.writes;
  dir.setParentStatuses('ai',['ai-01','ai-02','ai-03','ai-02'],'unlearned');
  assert.equal(storage.writes,writes+1,'deduplicated batch is committed in one learner-store write');
  assert.deepEqual(['ai-01','ai-02','ai-03'].map(id=>learners.parentMark('ai',id).roundsAtMark),[1,0,0]);
  assert.deepEqual(['ai-01','ai-02','ai-03'].map(id=>dir.parentMarkStatus('ai',id)),['unlearned','unlearned','unlearned']);
  assert.deepEqual(['ai-01','ai-02','ai-03'].map(id=>plain(progress.load(id))),records);
  assert.equal(progress.recent().courseId,'ai-02','truthy explicit unlearned objects keep the active lesson');
  const snapshot=plain(learners.exportBackup());
  assert.throws(()=>dir.setParentStatuses('ai',['ai-01'],'invalid'),/有效/);
  assert.throws(()=>dir.setParentStatuses('ai',[''],'learned'),/标识/);
  const put=storage.setItem.bind(storage);storage.setItem=()=>{throw Error('storage full');};
  assert.throws(()=>dir.setParentStatuses('ai',['ai-01','ai-02'],'learned'),/storage full/);
  storage.setItem=put;assert.deepEqual(plain(learners.exportBackup()),snapshot);
  dir.setParentStatuses('ai',['ai-01','ai-02','ai-03'],'learned');
  assert.ok(['ai-01','ai-02','ai-03'].every(id=>dir.courseFinished('ai',id)));
  assert.deepEqual(earned(app),['ai:ai-01'],'parent batch cannot manufacture earned badges');
  dir.setParentStatuses('ai',['ai-01','ai-02','ai-03'],null);
  assert.deepEqual(['ai-01','ai-02','ai-03'].map(id=>dir.courseFinished('ai',id)),[true,false,false]);
});

test('AI drafts, source distinctions and marks survive backup/import and full reset clears only that learner progress',()=>{
  const app=park(),{learners,progress,dir}=app;
  const owner=learners.create('甲','叶');learners.set('ai.companion','xueya');complete(app,'ai-01');
  const active=progress.start('ai-02').active;progress.saveDraft('ai-02',{selectedIds:['thumb'],text:'我看到拇指'});
  const live=active.stageSnapshots.find(s=>s.type==='live');
  progress.recordResult('ai-02',{stageId:live.id,sessionId:active.sessionId,source:'live',status:'pending',
    requestId:'pending-ai02',text:'',confirmedText:'请说明看得见的依据',provider:'example',requestedModel:'selected-model'});
  progress.recordResult('ai-02',{stageId:live.id,source:'rehearsal',requestId:'case-ai02',text:'案例演练，不是本次实时回应'});
  dir.setParentStatuses('ai',['ai-01'],'unlearned');dir.setParentStatuses('ai',['ai-03'],'learned');
  const backup=plain(learners.exportBackup());
  assert.ok(backup.entries.some(([key])=>key==='course.ai-02'));
  assert.ok(backup.entries.some(([key])=>key.startsWith('parent-mark.ai.')));
  const restored=park();restored.learners.importBackup(backup);
  assert.equal(restored.learners.current().id,owner.id);
  assert.deepEqual(plain(restored.progress.load('ai-02')),plain(progress.load('ai-02')));
  assert.equal(restored.progress.start('ai-02').active.sessionId,active.sessionId);
  assert.equal(restored.progress.summary('ai-02').liveAttempts,1);
  assert.equal(restored.progress.summary('ai-02').liveCompleted,0);
  assert.equal(restored.progress.summary('ai-02').rehearsalCompleted,1);
  assert.equal(restored.dir.parentMarkStatus('ai','ai-01'),'unlearned');
  assert.equal(restored.dir.parentMarkStatus('ai','ai-03'),'learned');
  assert.deepEqual(earned(restored),['ai:ai-01']);
  restored.learners.resetProgress();
  assert.equal(restored.learners.current().id,owner.id);assert.equal(restored.learners.get('ai.companion'),'xueya');
  assert.equal(restored.progress.load('ai-02').active,null);assert.equal(restored.progress.recent(),null);
  assert.equal(restored.dir.parentMarkStatus('ai','ai-01'),null);assert.equal(restored.dir.parentMarkStatus('ai','ai-03'),null);
  assert.deepEqual(earned(restored),[]);
  assert.ok(restored.learners.exportBackup().entries.every(([key])=>!key.startsWith('course.')&&!key.startsWith('parent-mark.')));
  assert.equal(progress.summary('ai-01').completedRounds,1,'reset of an imported copy does not alter the source');
});

test('AI recent activity, marks, earned badges and drafts stay isolated when the learner changes',()=>{
  const app=park(),{learners,progress,dir}=app;
  const a=learners.create('甲','叶');complete(app,'ai-01');progress.start('ai-02');progress.saveDraft('ai-02',{text:'甲的观察'});
  dir.setParentStatuses('ai',['ai-03'],'learned');const aSnapshot=plain(learners.exportBackup());
  const b=learners.create('乙','花');
  assert.throws(()=>progress.saveDraft('ai-02',{text:'过期写入'}),/学习者或进度已变化/);
  assert.equal(progress.recent(),null);assert.deepEqual(earned(app),[]);assert.equal(dir.parentMarkStatus('ai','ai-03'),null);
  progress.start('ai-04');progress.saveDraft('ai-04',{selectedIds:['paper']});dir.setParentStatuses('ai',['ai-01'],'unlearned');
  assert.equal(progress.recent().courseId,'ai-04');assert.equal(progress.load('ai-02').active,null);
  learners.select(a.id);progress.start('ai-02');
  assert.equal(progress.load('ai-02').active.drafts['ai-02-stage-1'].text,'甲的观察');
  assert.equal(progress.recent().courseId,'ai-02');assert.equal(dir.courseFinished('ai','ai-03'),true);
  assert.deepEqual(earned(app),['ai:ai-01']);assert.deepEqual(plain(learners.exportBackup()),aSnapshot);
  learners.resetProgress();assert.equal(dir.courseFinished('ai','ai-03'),false);assert.deepEqual(earned(app),[]);
  learners.select(b.id);progress.start('ai-04');
  assert.equal(progress.load('ai-04').active.drafts['ai-04-stage-1'].selectedIds[0],'paper');
  assert.equal(dir.parentMarkStatus('ai','ai-01'),'unlearned');assert.equal(progress.recent().courseId,'ai-04');
});

test('the shared unfinished filter follows AI marks and actual exploration completion without confusing drafts with completion',()=>{
  const app=park();app.learners.create('甲','叶');const view=filter(app);view.enable();
  app.progress.start('ai-01');app.progress.saveDraft('ai-01',{selectedIds:['glove']});
  const key=app.learners.storageKey('course.ai-01');
  assert.equal(view.include('ai','ai-01'),true);app.dir.refreshProgress(key);
  assert.equal(view.renders(),1,'a saved draft does not count as a completion');
  app.dir.setParentStatuses('ai',['ai-01'],'learned');assert.equal(view.include('ai','ai-01'),false);
  app.dir.setParentStatuses('ai',['ai-01'],'unlearned');assert.equal(view.include('ai','ai-01'),true);
  complete(app,'ai-01');app.dir.refreshProgress(key);
  assert.equal(view.include('ai','ai-01'),false);assert.equal(view.toggle.checked,true);
  assert.deepEqual(earned(app),['ai:ai-01']);
  app.learners.create('乙','花');const sibling=filter(app);
  assert.equal(sibling.toggle.checked,false,'filter preference belongs to the learner');
  sibling.enable();assert.equal(sibling.include('ai','ai-01'),true);assert.deepEqual(earned(app),[]);
});
