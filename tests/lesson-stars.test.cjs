const {test}=require('node:test');
const assert=require('node:assert/strict');
const {evaluate,marks}=require('../src/lesson-stars.js');
test('first-attempt scores scale to the number of independent tasks in the lesson',()=>{
  for (const [n,expected] of [[2,[0,1,3]],[3,[0,0,2,3]],[4,[0,0,1,2,3]],[10,[0,0,0,0,0,0,1,1,2,2,3]]]) {
    assert.deepEqual(Array.from({length:n+1},(_,i)=>evaluate(i,n)),expected);
  }
  for(const [c,n] of [[0,0],[undefined,4],[3,2],[4.5,5],[0,-1]]) assert.equal(evaluate(c,n),null);
  assert.equal(marks(null),'');assert.equal(marks(0),'☆☆☆');assert.equal(marks(2),'★★☆');
});
