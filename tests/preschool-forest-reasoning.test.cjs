const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
require('../src/preschool-math.js');
const {render,renderClues} = require('../src/preschool-forest-reasoning.js');

test('all non-chart maths lessons contain two model-and-explain investigations with archived questions',()=>{
  const routes=new Set();
  for(const course of globalThis.PreschoolCourses.filter(c=>c.subject==='math'&&c.id!=='pre-ma-08')){
    const enhanced=course.questions.filter(q=>q.reasoning);
    assert.equal(enhanced.length,2,course.id);
    for(const q of enhanced){
      const i=course.questions.indexOf(q), prior=course.workshopQuestions[i];
      assert.ok(prior&&!prior.reasoning,course.id+'/'+i);
      assert.ok(q.reasoning.ask&&q.reasoning.spoken);
      assert.equal(new Set(q.reasoning.choices).size,3);
      assert.ok(q.reasoning.choices.every(choice=>q.reasoning.spoken.includes(choice)));
      assert.ok(Number.isInteger(q.reasoning.answer)&&q.reasoning.answer>=0&&q.reasoning.answer<3);
      const clues=renderClues(q);
      for(const card of q.reasoning.cards) {
        assert.ok(fs.existsSync(path.resolve(__dirname,'..',card.art)),card.art);
        assert.ok(clues.includes(card.text));
      }
      assert.match(clues,/hear-reason/);
      assert.equal((render(q,{}).match(/aria-pressed="false"/g)||[]).length,3);
      const correct=render(q,{reasoningChoice:q.reasoning.answer,checked:true});
      assert.equal((correct.match(/aria-pressed="true"/g)||[]).length,1);
      assert.equal((correct.match(/ disabled/g)||[]).length,3);
      routes.add(q.reasoning.answer);
    }
  }
  assert.deepEqual([...routes].sort(),[0,1,2]);
});
