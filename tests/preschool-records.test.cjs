const assert = require('node:assert/strict');
const test = require('node:test');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function library(){
  const storage=new Map(), context=vm.createContext({
    ForestLearners:{get:(key,fallback=null)=>storage.has(key)?storage.get(key):fallback},
  });
  for(const file of ['lesson-stars','preschool-math','preschool-chinese','preschool-english','preschool']){
    const filename=path.join(__dirname,'..','src',file+'.js');
    vm.runInContext(readFileSync(filename,'utf8'),context,{filename});
  }
  return {lib:context.Preschool,storage};
}

test('the shared catalogue keeps stable IDs, titles, teaching, ten tasks and transferable evidence in three subjects',()=>{
  const {lib}=library();
  const all=lib.list();
  assert.equal(all.length,72);
  assert.equal(new Set(all.map(c=>c.id)).size,72);
  for(const subject of ['chinese','math','english']){
    const courses=lib.list(subject);
    assert.equal(courses.length,24);
    for(const [index,c] of courses.entries()){
      assert.equal(c.order,index+1);
      assert.ok(c.pages.length>=3 && c.title && c.goal && c.transfer);
      assert.equal(c.questions.length,10);
      for(const q of c.questions){
        assert.ok(q.prompt && q.explain && q.options[q.answer]);
        assert.equal(new Set(q.options).size,q.options.length);
      }
    }
  }
});

test('mathematics-only reset switches only maths records and the active learner can resume language independently',()=>{
  const {lib,storage}=library(), math=lib.get('pre-ma-16'),zh=lib.get('pre-zh-23');
  storage.set(lib.recordKey(math),{version:1,active:null,history:[{firstCorrect:9}]});
  storage.set(lib.recordKey(zh),{version:1,active:{phase:'book',leaf:3,updatedAt:100},history:[]});
  assert.equal(lib.record(math).history.length,1);
  storage.set('math.reset',{id:'generationB'});
  assert.equal(lib.record(math).history.length,0);
  assert.equal(lib.record(zh).active.leaf,3);
  assert.equal(lib.recent('chinese').courseId,zh.id);
});

test('first attempts, corrections and help aggregate separately across skills for parent observations',()=>{
  const {lib}=library(), c=lib.get('pre-en-01');
  const groups=lib.evidenceGroups(c,{evidence:[
    {skill:'Listening',first:true,corrected:false,hinted:false},
    {skill:'Listening',first:false,corrected:true,hinted:true},
    {skill:'Reading',first:true,corrected:false,hinted:false},
  ]});
  assert.equal(groups.length,2);
  assert.equal(groups[0].firstCorrect,1);
  assert.equal(groups[0].corrected,1);
  assert.equal(groups[0].hinted,1);
  assert.equal(groups[0].total,2);
  assert.equal(groups[1].firstCorrect,1);
});

test('a failed first save leaves the player inactive so navigation does not retry the failed write', () => {
  const {lib} = library();
  const quota = new Error('QuotaExceededError');
  let writes = 0;
  const env = vm.createContext({
    Preschool: lib,
    ForestLearners: {current: () => ({id:'reader'}), set() { writes++; throw quota; }},
    NumberForestSpeech: {stop() {}},
    document: {getElementById() { return {}; }, addEventListener() {}},
    addEventListener() {}
  });
  const filename = path.join(__dirname, '..', 'src', 'preschool-player.js');
  vm.runInContext(readFileSync(filename, 'utf8'), env, {filename});
  const player = env.PreschoolPlayer;
  assert.throws(() => player.open(lib.get('pre-zh-01')), error => error === quota);
  assert.equal(player.active(), null);
  assert.doesNotThrow(() => { player.pause(); player.leave(); });
  assert.equal(writes, 1);
});

test('an upgrade keeps the question behind every previous first answer and pending draft', () => {
  const {lib} = library();
  const course = {
    previousQuestions:[0,1,2,3,4,5].map(i=>({prompt:'old '+i, options:['A','B','C']})),
    questions:[0,1,2,3,4,5].map(i=>({prompt:'new '+i, options:['甲','乙']}))
  };
  const blank=()=>({first:null,checked:null,draft:null,order:[2,1,0]});
  const active={index:3, answers:Array.from({length:6},blank)};
  Object.assign(active.answers[0],{first:false, checked:true, corrected:true});
  active.answers[1].draft=0;
  active.answers[2].numberDraft='0';
  active.answers[3].selections=['a'];
  active.answers[4].hinted=true;
  lib.upgradeRound(course,active,items=>items.reverse());
  for (let i=0;i<5;i++) {
    assert.equal(lib.questionFor(course,active,i),course.previousQuestions[i]);
    assert.deepEqual(active.answers[i].order,[2,1,0]);
  }
  assert.equal(active.answers[0].first,false);
  assert.equal(active.answers[0].corrected,true);
  assert.equal(lib.questionFor(course,active,5),course.questions[5]);
  assert.deepEqual(active.answers[5].order,[1,0]);
  const migrated=JSON.stringify(active);
  lib.upgradeRound(course,active,()=>{throw Error('should migrate once');});
  assert.equal(JSON.stringify(active),migrated);
});

test('a running workshop keeps touched manipulatives and new rounds persist a separate difficulty order', () => {
  const {lib}=library();
  const q=n=>({prompt:String(n),options:['a','b']});
  const course={questions:[q(0),q(1),q(2)],workshopQuestions:{0:q(10),2:q(12)},previousQuestions:[q(20),q(21),q(22)]};
  const active={activityEdition:2,legacyQuestionIndices:[1],answers:[
    {first:null,forestWork:{touched:true},order:[1,0]}, {first:false,draft:0}, {first:null,order:[0,1]}]};
  lib.upgradeRound(course,active,items=>items.reverse());
  assert.deepEqual(active.answers[0].order,[1,0]);
  assert.equal(lib.questionFor(course,active,0),course.workshopQuestions[0]);
  assert.equal(lib.questionFor(course,active,1),course.previousQuestions[1]);
  assert.equal(lib.questionFor(course,active,2),course.questions[2]);
  assert.equal(active.questionOrder,undefined);
  const fresh=JSON.parse(JSON.stringify({activityEdition:3,questionOrder:[2,0,1]}));
  assert.deepEqual([0,1,2].map(i=>lib.questionFor(course,fresh,i)),[course.questions[2],course.questions[0],course.questions[1]]);
});

test('independent print and listening tasks keep distinct plans on replay and automatic reading',()=>{
  const {lib}=library();
  const read=lib.get('pre-en-17').questions[1];
  assert.deepEqual([...lib.questionSpeech(read).lines],[read.spokenPrompt]);
  assert.doesNotMatch(read.spokenPrompt,/\bmap\b/i);
  const chinese=lib.get('pre-zh-10').questions[9];
  assert.deepEqual([...lib.questionSpeech(chinese).lines],[chinese.spokenPrompt]);
  assert.doesNotMatch(chinese.spokenPrompt,/小芽|叶子/);
  const gallery=lib.get('pre-zh-01').questions[3];
  assert.deepEqual([...lib.questionSpeech(gallery).clips],['assets/languages/voice/pick-picture.mp3']);
  const story=lib.get('pre-en-23').questions[0];
  assert.ok(story.listen);
  assert.deepEqual([...lib.questionSpeech(story).lines],[story.prompt,story.listen]);
  assert.deepEqual([...lib.questionSpeech(story,true).lines],[story.prompt]);
  assert.equal(lib.questionSpeech({prompt:'Read MAP.',silentPrompt:true}),null);
});

test('preschool stars use first submissions and keep previously earned badges across retries',()=>{
  const {lib,storage}=library();
  for(const subject of ['math','chinese','english']){
    const course=lib.list(subject)[0];
    const evidence=n=>Array.from({length:10},(_,i)=>({first:i<n,corrected:i>=n,hinted:true}));
    for(const [n,stars] of [[0,0],[5,0],[6,1],[7,1],[8,2],[9,2],[10,3]]){
      const result=lib.roundScore(course,{evidence:evidence(n)});
      assert.equal(result.correct,n);assert.equal(result.known,10);assert.equal(result.stars,stars);
    }
    const legacy={firstCorrect:10,evidence:[{first:true},{corrected:true}]};
    assert.equal(lib.roundScore(course,legacy).stars,null);
    const history=[legacy,{passed:false,evidence:evidence(5)}];
    storage.set(lib.recordKey(course),{version:1,active:null,history});
    let summary=lib.scoreSummary(course);
    assert.equal(summary.passedRounds,1);assert.equal(summary.latestStars,0);
    history.push({passed:true,evidence:evidence(9)},{passed:false,evidence:evidence(4)});
    summary=lib.scoreSummary(course);
    assert.equal(summary.passedRounds,2);assert.equal(summary.bestStars,2);assert.equal(summary.latestStars,0);
  }
});
