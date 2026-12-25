const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const courses = require('../src/english-roadmap.js');
const transfers = require('../src/english-transfer.js');
const review = require('../src/english-writing-review.js');
const assets = require('../src/english-lesson-assets.js');
const root = path.resolve(__dirname, '..');

test('every primary term adds two fresh situations linked to a skill from a published lesson', () => {
  assert.equal(courses.filter(item=>item.grade).length,151);
  assert.equal(transfers.lessons.length,24);
  assert.equal(new Set(transfers.lessons.map(l=>l.id)).size,24);
  assert.equal(new Set(transfers.lessons.map(l=>l.steps[0].material)).size,24);
  for (let grade=1;grade<=6;grade++) for (let term=1;term<=2;term++) {
    const a=transfers.find(grade,term), b=transfers.find(grade,term,'b');
    assert.equal(a.skill,b.skill);
    assert.equal(a.practise,b.practise);
    assert.equal(transfers.route(a),'#transfer/'+grade+'/'+term);
    assert.equal(transfers.route(b,true),'#transfer/'+grade+'/'+term+'/b/write');
    assert.notEqual(a.speaking.prompt,b.speaking.prompt);
    assert.notEqual(a.speaking.partner,b.speaking.partner);
    assert.notEqual(a.steps[0].instruction,b.steps[0].instruction);
    const source=courses.find(item=>item.id===a.practise);
    assert.deepEqual([source.grade,source.term],[grade,term]);
    for (const task of [a,b]){
      assert.ok(!courses.some(l=>l.id===task.id));
      assert.doesNotMatch(JSON.stringify(task),/\p{Script=Han}/u);
      assert.equal(task.speaking.criteria.length,3);
      assert.equal(task.steps.length,1);
      assert.ok(task.steps[0].response && !task.steps[0].options);
      for(const buddy of ['finn','piper']) {
        const clip=assets.recording(task,0,'question',buddy);
        assert.ok(clip.endsWith('writing-instructions-'+buddy+'.mp3'));
        assert.ok(fs.statSync(path.join(root,clip)).size>500);
      }
    }
  }
});

test('the two checks keep separate speaking records and retries preserve the first observation and its date', () => {
  const criteria=transfers.find(1,1).speaking.criteria;
  const record={answers:{1:true}};
  assert.equal(transfers.finish(record,criteria),false);
  record.answers.support='help';
  const now=new Date(2026,11,22).getTime();
  assert.equal(transfers.finish(record,criteria,now),true);
  assert.equal(transfers.finish(record,criteria),false);
  assert.equal(transfers.spokenStatus(record.first),'1/3 with help');
  record.submitted=false;
  record.answers={0:true,1:true,2:true,support:'solo'};
  assert.ok(transfers.finish(record,criteria));
  assert.equal(transfers.spokenStatus(record.latest),'3/3 on my own');
  assert.equal(transfers.spokenStatus(record.first),'1/3 with help');
  assert.equal(transfers.nextCheck(record,null),'');
  const writing={firstVerdict:{correct:false,support:'solo',at:new Date(2026,11,25).getTime()}};
  assert.equal(transfers.nextCheck(record,writing),'8 Jan 2027');
  assert.equal(transfers.writingStatus(writing),'Revise');
  writing.done=true;
  assert.equal(transfers.writingStatus(writing),'Revised');
  assert.match(transfers.independence(writing),/on my own/);
});

test('family and connected reviews use identical authored material for all 24 tasks, with no oral notes or help history', () => {
  const browser=vm.createContext({});
  const html=fs.readFileSync(path.join(root,'src/english.html'),'utf8');
  for(const script of html.matchAll(/<script src="(src\/english-(?:transfer|writing-review)\.js)/g)){
    vm.runInContext(fs.readFileSync(path.join(root,script[1]),'utf8'),browser);
  }
  assert.equal(review.findLesson('transfer-7-1-a'),undefined);
  for (const task of transfers.lessons) {
    const step=task.steps[0];
    const draft='My own words.';
    assert.equal(review.findLesson(task.id),task);
    assert.ok(review.supports(task,0));
    assert.ok(!review.supports(task,1));
    const messages=review.messages(task,0,draft);
    const client=browser.EnglishWritingReview;
    assert.equal(JSON.stringify(client.messages(client.findLesson(task.id),0,draft)),JSON.stringify(messages));
    const materials=JSON.parse(messages[0].content.split('Authored classroom task and criteria:\n')[1]);
    assert.equal(materials.instruction,step.instruction);
    assert.deepEqual(materials.sources,[{label:step.materialLabel,reading:step.material}]);
    assert.deepEqual(JSON.parse(messages[1].content),{draft});
    const checklist=review.checklist(task,0).join(' ');
    for(const point of step.review.criteria)assert.ok(checklist.includes(point));
    assert.ok(!checklist.includes(task.speaking.partner));
    assert.ok(review.responseFormat(task,0).json_schema.strict);
    if(task.grade>=5)assert.equal(materials.writingLevel,'B2');
  }
});
