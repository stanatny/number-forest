const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/preschool-math.js');
require('../src/preschool-chinese.js');
require('../src/preschool-english.js');
const {forCourse} = require('../src/preschool-question-order.js');
const courses = globalThis.PreschoolCourses;
const courseById=id=>courses.find(course=>course.id===id);
const oneBased=course=>forCourse(course).map(index=>index+1);
function keptInOrder(course,...sourceNumbers){
  const order=oneBased(course);
  const positions=sourceNumbers.map(n=>order.indexOf(n));
  assert.ok(positions.every((p,i)=>p>=0 && (i===0 || p>positions[i-1])), course.id+' '+sourceNumbers);
}

test('all 72 authored progressions visit each original prompt once and leave historic indexing intact',()=>{
  assert.equal(courses.length,72);
  let moved=0;
  for(const course of courses){
    const originals=[...course.questions];
    const order=forCourse(course);
    assert.deepEqual([...order].sort((a,b)=>a-b),[0,1,2,3,4,5,6,7,8,9],course.id);
    assert.ok(order.every(i=>originals[i]===course.questions[i]));
    assert.equal(course.questions[order[0]].prompt,originals[order[0]].prompt);
    moved+=order.some((n,i)=>n!==i)?1:0;
    order.reverse();
    assert.notDeepEqual(order,forCourse(course),course.id+' returned a mutable shared plan');
  }
  assert.equal(moved,63);
});

test('Oasis moves picture and single-character work forward while both independent books keep their clue chronology',()=>{
  const introduction=courseById('pre-zh-01');
  assert.deepEqual(oneBased(introduction).slice(0,3),[4,5,7]);
  keptInOrder(introduction,3,1,2,6,8,9,10);
  keptInOrder(courseById('pre-zh-04'),1,3,4,5,6,7,9,10);
  keptInOrder(courseById('pre-zh-09'),1,2,3,5,6,7,8,9,10);
  for(const id of ['pre-zh-23','pre-zh-24'])assert.deepEqual(oneBased(courseById(id)),[1,2,3,4,5,6,7,8,9,10]);
});

test('Bay anchors the first ten lessons in the illustrated vocabulary before independent listening and speaking',()=>{
  for(const course of courses.filter(c=>c.subject==='english' && Number(c.id.slice(-2))<=10)){
    const first=course.questions[forCourse(course)[0]];
    assert.equal(first.bay?.kind,'picture',course.id);
    assert.ok(first.bay.art.endsWith('.webp') || first.bay.word==='red',course.id);
  }
  keptInOrder(courseById('pre-en-08'),2,1,6,7,4,9,10);
  keptInOrder(courseById('pre-en-13'),1,2,4,7,8,10);
  keptInOrder(courseById('pre-en-23'),1,2,3,7,6,8,10);
  keptInOrder(courseById('pre-en-24'),1,4,5,7,6,8,9,10);
});

test('Forest retains the deliberate vote sequence, defers mathematical explanations, and opens multiplication with a physical array',()=>{
  assert.deepEqual(oneBased(courseById('pre-ma-08')),[1,2,3,4,5,6,7,8,9,10]);
  for(const course of courses.filter(c=>c.subject==='math' && c.id!=='pre-ma-08')){
    const qs=forCourse(course).map(i=>course.questions[i]);
    assert.ok(!qs.slice(0,2).some(q=>q.reasoning),course.id);
    assert.ok(qs.slice(-3).some(q=>q.reasoning),course.id);
  }
  for(let n=10;n<=15;n++){
    const course=courseById('pre-ma-'+n);
    assert.equal(course.questions[forCourse(course)[0]].forest.kind,'array-build');
  }
  keptInOrder(courseById('pre-ma-20'),1,3,2,9,8);
});

test('unlisted courses follow author order, and additions to an existing course stay reachable',()=>{
  assert.deepEqual(forCourse({id:'pre-en-25',questions:Array(3)}),[0,1,2]);
  assert.deepEqual(forCourse({id:'example',questions:[]}),[]);
  const id='pre-en-04';
  assert.deepEqual(forCourse({id,questions:Array(12)}).slice(-2),[10,11]);
  assert.deepEqual(forCourse({id,questions:Array(3)}).toSorted((a,b)=>a-b),[0,1,2]);
});
