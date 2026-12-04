const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const createLearners=require('../src/learners.js');
const AiProgress=require('../src/ai-progress.js');
const lessons=require('../src/ai-lessons.js');

class MemoryStorage{
  constructor(){this.values=new Map();this.fail=false;}
  get length(){return this.values.size;}
  key(i){return [...this.values.keys()][i]??null;}
  getItem(k){return this.values.get(k)??null;}
  setItem(k,v){if(this.fail && k.includes('course.ai-'))throw Error('storage full');this.values.set(k,String(v));}
  removeItem(k){this.values.delete(k);}
}
function setup(){
  const store=new MemoryStorage(),learners=createLearners(()=>store);
  const learner=learners.create('甲','叶');let clock=100,id=0;
  const progress=AiProgress.create(learners,{now:()=>++clock,makeId:()=>`session-${++id}`});
  return {store,learners,learner,progress};
}
function liveInput(progress,courseId,extra={}){
  const record=progress.load(courseId);
  return {stageId:record.active.stageSnapshots.find(s=>s.type==='live').id,sessionId:record.active.sessionId,
    source:'live',text:'图里有一只手套。',provider:'test-provider',model:'test-model',requestId:'request-1',...extra};
}
function lastStage(progress,id){for(let i=1;i<lessons.get(id).stages.length;i++)progress.advance(id);}

test('stable course keys resume a saved draft and keep stage snapshots',()=>{
  const {learners,progress}=setup();
  const started=progress.start('ai-01');
  assert.equal(progress.recordKey('ai-01'),'course.ai-01');
  progress.saveDraft('ai-01',{selectedIds:['red-glove'],checked:true,outcome:'method-feedback'});
  progress.advance('ai-01');progress.leave();
  const fresh=AiProgress.create(learners).start('ai-01');
  assert.equal(fresh.active.stageIndex,1);
  assert.equal(fresh.active.sessionId,started.active.sessionId);
  assert.deepEqual(fresh.active.drafts[started.active.stageId].selectedIds,['red-glove']);
  assert.equal(fresh.active.stageSnapshots.length,lessons.get('ai-01').stages.length);
});
test('only an unattempted verification round adopts the new evidence workflow and preserves the original observation',()=>{
  for(const attempted of [false,true]){
    const {learners,progress}=setup();progress.start('ai-09',{requireLive:true});progress.leave();
    const old=learners.get('course.ai-09');old.active.contentVersion=1;
    old.active.stageSnapshots.forEach(s=>{delete s.evidence;delete s.localOnly;});
    old.active.drafts['ai-09-stage-1']={value:'4',selectedIds:['fish-1'],checked:true};
    if(attempted)old.active.results['ai-09-stage-2']={live:[{requestId:'original',status:'failed'}],rehearsal:[],replay:[]};
    learners.set('course.ai-09',old);const resumed=progress.start('ai-09',{requireLive:true});
    assert.equal(resumed.active.sessionId,old.active.sessionId);
    assert.equal(resumed.active.drafts['ai-09-stage-1'].value,'4');
    assert.equal(!!resumed.active.stageSnapshots[0].evidence,!attempted);
    assert.equal(resumed.active.contentVersion,attempted?1:2);
  }
});

test('learner switching cannot write the outgoing learner and each child resumes their own draft',()=>{
  const {learners,learner,progress}=setup();
  progress.start('ai-01');progress.saveDraft('ai-01',{text:'甲的想法'});
  const b=learners.create('乙','花');
  assert.throws(()=>progress.saveDraft('ai-01',{text:'不能写进新孩子'}),/学习者或进度已变化/);
  progress.start('ai-01');progress.saveDraft('ai-01',{text:'乙的想法'});
  assert.equal(progress.load('ai-01').active.drafts['ai-01-stage-1'].text,'乙的想法');
  learners.select(learner.id);progress.start('ai-01');
  assert.equal(progress.load('ai-01').active.drafts['ai-01-stage-1'].text,'甲的想法');
  learners.select(b.id);
  assert.equal(progress.load('ai-01').active.drafts['ai-01-stage-1'].text,'乙的想法');
});

test('an old asynchronous reply cannot enter a new learner or a restarted session',()=>{
  const {learners,progress}=setup();
  progress.start('ai-01');const old=liveInput(progress,'ai-01');
  learners.create('乙','花');progress.start('ai-01');
  assert.throws(()=>progress.recordResult('ai-01',old),/当前学习轮次/);
  assert.equal(progress.summary('ai-01').liveCompleted,0);
  const another=liveInput(progress,'ai-01');progress.start('ai-01',{restart:true});
  assert.throws(()=>progress.recordResult('ai-01',another),/当前学习轮次/);
  assert.equal(progress.load('ai-01').archived.length,1);
});

test('progress reset changes the learner generation and rejects an in-flight write',()=>{
  const {learners,progress}=setup();
  progress.start('ai-02');const response=liveInput(progress,'ai-02');
  learners.resetProgress();
  assert.throws(()=>progress.recordResult('ai-02',response),/进度已变化/);
  progress.start('ai-02');
  assert.equal(progress.summary('ai-02').completedRounds,0);
  assert.equal(progress.summary('ai-02').liveCompleted,0);
});

test('another tab updating the same course is not overwritten by a stale draft',()=>{
  const {store,learner,progress}=setup();progress.start('ai-01');
  const otherLearners=createLearners(()=>store);otherLearners.select(learner.id);
  const other=AiProgress.create(otherLearners);other.start('ai-01');other.saveDraft('ai-01',{text:'另一页的新稿'});
  assert.throws(()=>progress.saveDraft('ai-01',{text:'旧页覆盖'}),/另一页已更新/);
  assert.equal(progress.load('ai-01').active.drafts['ai-01-stage-1'].text,'另一页的新稿');
});

test('live, rehearsal and replay remain separate; empty or unreviewed output is not completed live work',()=>{
  const {progress}=setup();progress.start('ai-01');
  const stageId=lessons.get('ai-01').stages.find(s=>s.type==='live').id;
  progress.recordResult('ai-01',{stageId,source:'rehearsal',text:'明确的案例演练',requestId:'case-1'});
  progress.recordResult('ai-01',{stageId,source:'replay',text:'上次的回答',requestId:'old-1'});
  assert.equal(progress.summary('ai-01').liveCompleted,0);
  assert.equal(progress.summary('ai-01').rehearsalCompleted,1);
  assert.throws(()=>progress.recordResult('ai-01',{stageId,source:'live',text:'缺少轮次'}),/绑定/);
  progress.recordResult('ai-01',liveInput(progress,'ai-01',{reviewed:false}));
  assert.equal(progress.summary('ai-01').liveCompleted,0);
  progress.recordResult('ai-01',liveInput(progress,'ai-01',{reviewed:true}));
  assert.equal(progress.summary('ai-01').liveCompleted,1);
  assert.equal(progress.summary('ai-01').liveAttempts,1,'same request is updated, not double-counted');
  progress.recordResult('ai-01',liveInput(progress,'ai-01',{text:' ',requestId:'empty'}));
  assert.equal(progress.summary('ai-01').liveCompleted,1);
  const bucket=progress.load('ai-01').active.results[stageId];
  assert.equal(bucket.live[1].status,'unusable');assert.equal(bucket.rehearsal.length,1);assert.equal(bucket.replay.length,1);
});

test('finishing exploration does not claim live success or assign an AI knowledge score',()=>{
  const {progress}=setup();progress.start('ai-01');
  assert.throws(()=>progress.finish('ai-01'),/走完/);
  lastStage(progress,'ai-01');progress.finish('ai-01',{observation:'需要成人一起核对',note:'愿意继续比较'});
  progress.finish('ai-01');
  const summary=progress.summary('ai-01');
  assert.equal(summary.completedRounds,1);assert.equal(summary.expectedLive,1);assert.equal(summary.liveCompleted,0);
  assert.equal(summary.activeStageIndex,null);assert.equal(summary.observation,'需要成人一起核对');
  const history=progress.load('ai-01').history[0];
  assert.equal(history.completion,'exploration-complete');assert.equal(history.liveCompleted,0);
  for(const field of ['score','knowledgeScore','firstCorrect','accuracy'])assert.equal(history[field],undefined);
});

test('pending attempts survive failure, cancellation and retry without duplicating request IDs',()=>{
  const {progress}=setup();progress.start('ai-01');
  progress.saveDraft('ai-01',{requestId:'request-1',attemptInput:'请介绍这张图。',contextStamp:'context-v1'});
  let saved=progress.load('ai-01').active.drafts['ai-01-stage-1'];
  assert.equal(saved.requestId,'request-1');assert.equal(saved.attemptInput,'请介绍这张图。');assert.equal(saved.contextStamp,'context-v1');
  const pending=liveInput(progress,'ai-01',{status:'pending',text:'',confirmedText:'请介绍这张图。'});
  progress.recordResult('ai-01',pending);
  assert.equal(progress.summary('ai-01').liveAttempts,1);assert.equal(progress.summary('ai-01').liveCompleted,0);
  let result=progress.load('ai-01').active.results[pending.stageId].live[0];
  assert.equal(result.status,'pending');assert.equal(result.reviewed,false);
  for(const status of ['failed','cancelled','unusable']){
    progress.recordResult('ai-01',{stageId:pending.stageId,sessionId:pending.sessionId,source:'live',requestId:pending.requestId,status});
    const sum=progress.summary('ai-01');assert.equal(sum.liveAttempts,1);assert.equal(sum.liveCompleted,0);
    result=progress.load('ai-01').active.results[pending.stageId].live[0];
    assert.equal(result.status,status);assert.equal(result.confirmedText,'请介绍这张图。');assert.equal(result.provider,'test-provider');
  }
  progress.recordResult('ai-01',{...pending,status:'received',text:'图里能看见手套。',reviewed:true});
  assert.equal(progress.summary('ai-01').liveAttempts,1);assert.equal(progress.summary('ai-01').liveCompleted,1);
  assert.equal(progress.load('ai-01').active.results[pending.stageId].live.length,1);
});

test('storage excludes credential/config fields, raw image/audio data and credential-shaped text',()=>{
  const {learners,progress}=setup();progress.start('ai-01');
  progress.saveDraft('ai-01',{selectedIds:['red-glove'],text:'data:image/png;base64,AAAA',apiKey:'not-to-store',
    config:{apiKey:'not-to-store'},audio:'raw-audio',assignments:{'red-glove':'hand',apiKey:'not-to-store'},
    confirmedText:'Bearer something-private'});
  progress.recordResult('ai-01',liveInput(progress,'ai-01',{apiKey:'not-to-store',config:{secret:'not-to-store'},image:'data:image/png;base64,AAAA',audio:'raw-audio'}));
  const record=JSON.stringify(progress.load('ai-01'));
  assert.doesNotMatch(record,/apiKey|not-to-store|raw-audio|data:image|something-private/);
  const backup=learners.exportBackup();
  assert.ok(backup.entries.some(([key])=>key==='course.ai-01'));
  assert.doesNotMatch(JSON.stringify(backup),/apiKey|not-to-store/);
});

test('storage errors preserve the previous record and permit an explicit retry',()=>{
  const {store,progress}=setup();progress.start('ai-01');progress.saveDraft('ai-01',{text:'已保存'});
  store.fail=true;assert.throws(()=>progress.saveDraft('ai-01',{text:'新稿'}),/storage full/);store.fail=false;
  assert.equal(progress.load('ai-01').active.drafts['ai-01-stage-1'].text,'已保存');
  progress.saveDraft('ai-01',{text:'新稿'});
  assert.equal(progress.load('ai-01').active.drafts['ai-01-stage-1'].text,'新稿');
});

test('recent suppresses only learned marks and keeps explicit unlearned objects',()=>{
  const {learners,progress}=setup();progress.start('ai-01');
  for(const mark of [null,false,'unlearned',{roundsAtMark:0},{roundsAtMark:8}]){
    learners.saveParentMarks('ai',()=>({'ai-01':mark}));
    assert.equal(progress.recent().courseId,'ai-01',JSON.stringify(mark));
  }
  for(const mark of [true,'learned']){
    learners.saveParentMarks('ai',()=>({'ai-01':mark}));assert.equal(progress.recent(),null,JSON.stringify(mark));
  }
  learners.saveParentMarks('ai',()=>({'ai-01':null}));progress.start('ai-02');
  assert.equal(progress.recent().courseId,'ai-02');
  learners.saveParentMarks('ai',()=>({'ai-02':'learned'}));
  assert.equal(progress.recent().courseId,'ai-01','a learned newest lesson falls back to an earlier active lesson');
  learners.saveParentMarks('ai',()=>({'ai-02':{roundsAtMark:0}}));
  assert.equal(progress.recent().courseId,'ai-02','reopening restores the newest active lesson');
});

test('browser exposes the same pure factory',()=>{
  const context={AiLessons:lessons};vm.createContext(context);
  vm.runInContext(fs.readFileSync(require.resolve('../src/ai-progress.js'),'utf8'),context);
  assert.equal(typeof context.AiProgress.create,'function');
});

test('unsent legacy project briefs gain actual cards while preserving text; sent requests retain their original snapshot',()=>{
  for(const sent of [false,true]){
    const {progress,learners}=setup();progress.start('ai-12');
    const old=progress.load('ai-12');delete old.active.stageSnapshots[1].brief;delete old.active.stageSnapshots[1].items;
    old.active.contentVersion=1;old.active.stageIndex=2;old.active.stageId='ai-12-stage-3';
    old.active.drafts['ai-12-stage-2']={text:'我希望朋友一起参与。',completed:true};
    if(sent)old.active.results['ai-12-stage-3']={live:[{status:'pending',requestId:'keep-this-request'}],rehearsal:[],replay:[]};
    progress.leave();learners.set('course.ai-12',old);
    const resumed=progress.start('ai-12',{requireLive:true});
    assert.equal(resumed.active.sessionId,old.active.sessionId);
    assert.equal(resumed.active.drafts['ai-12-stage-2'].text,'我希望朋友一起参与。');
    if(sent){assert.deepEqual(resumed.active.stageSnapshots,old.active.stageSnapshots);assert.equal(resumed.active.results['ai-12-stage-3'].live[0].requestId,'keep-this-request');}
    else{assert.ok(resumed.active.stageSnapshots[1].brief);assert.equal(resumed.active.stageIndex,1);assert.equal(resumed.active.drafts['ai-12-stage-2'].completed,false);}
  }
});

test('a sent project cannot reuse an earlier response after changing its goal or brief',()=>{
  const {progress}=setup();progress.start('ai-12');
  progress.saveDraft('ai-12',{selectedIds:['story']});progress.advance('ai-12');
  progress.saveDraft('ai-12',{selectedIds:['story-seal']});progress.advance('ai-12');
  const sent=liveInput(progress,'ai-12',{status:'received',reviewed:true,text:'一段故事。'});progress.recordResult('ai-12',sent);
  const saved=progress.load('ai-12');
  assert.throws(()=>progress.revisit('ai-12','ai-12-stage-2'),/重新探索/);
  assert.throws(()=>progress.revisit('ai-12','ai-12-stage-1'),/重新探索/);
  assert.deepEqual(progress.load('ai-12'),saved,'the original input, response, and budget record remain intact');
});

test('connected classroom rounds require a reviewed real response, not a case or a skipped flag',()=>{
  const {progress}=setup();progress.start('ai-01',{requireLive:true});
  progress.advance('ai-01');progress.advance('ai-01');
  progress.saveDraft('ai-01',{completed:true});
  progress.recordResult('ai-01',{stageId:'ai-01-stage-3',source:'rehearsal',text:'这是案例。',reviewed:true});
  assert.throws(()=>progress.advance('ai-01'),/真实互动/);
  progress.recordResult('ai-01',liveInput(progress,'ai-01',{status:'received',text:'图里有衣物。',reviewed:false}));
  assert.throws(()=>progress.advance('ai-01'),/真实互动/);
  progress.recordResult('ai-01',liveInput(progress,'ai-01',{status:'received',text:'图里有衣物。',reviewed:true}));
  progress.advance('ai-01');
  assert.equal(progress.load('ai-01').active.stageIndex,3);
});

test('resuming an unfinished offline-era round returns to its first missing live node and keeps all drafts',()=>{
  const {progress}=setup();progress.start('ai-01');
  for(let i=0;i<5;i++)progress.advance('ai-01');
  progress.saveDraft('ai-01',{text:'保留我的实物观察'});
  const previous=progress.load('ai-01'),resumed=progress.start('ai-01',{requireLive:true});
  assert.equal(resumed.active.sessionId,previous.active.sessionId);
  assert.equal(resumed.active.stageIndex,2);
  assert.equal(resumed.active.drafts['ai-01-stage-6'].text,'保留我的实物观察');
  assert.equal(resumed.history.length,previous.history.length);
});
