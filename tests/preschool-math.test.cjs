const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/preschool-math.js');
require('../src/preschool-math-tools.js');
const courses = global.PreschoolCourses;
const tools = global.PreschoolMathTools;

test('every maths lesson has a teaching sequence, ten distinct challenges and a home transfer', () => {
  assert.equal(courses.length,24);
  courses.forEach((lesson,index) => {
    assert.equal(lesson.id,'pre-ma-'+String(index+1).padStart(2,'0'));
    assert.ok(lesson.pages.length>=3 && lesson.transfer);
    assert.equal(lesson.questions.length,10);
    assert.equal(new Set(lesson.questions.map(q=>q.prompt)).size,10,lesson.id);
    for(const q of lesson.questions){
      assert.equal(new Set(q.options).size,q.options.length);
      assert.ok(q.options[q.answer] && q.explain);
    }
  });
});

test('multiplication teaching pairs every traditional rhyme with its numeric fact', () => {
  const pages=courses.slice(9,15).flatMap(c=>c.pages);
  const equations=pages.filter(p=>p.title.startsWith('和')&&p.title.endsWith('相乘')).flatMap(p=>p.text.match(/\d+×\d+＝\d+/g));
  assert.equal(new Set(equations).size,45);
  for(let b=1;b<=9;b++) for(let a=1;a<=b;a++) assert.ok(equations.includes(a+'×'+b+'＝'+(a*b)));
  const rhymes=pages.filter(p=>p.title.startsWith('念一念')).flatMap(p=>p.text.split('。').filter(Boolean));
  assert.equal(new Set(rhymes).size,45);
  for(const line of ['一一得一','二五一十','三四十二','七八五十六','九九八十一'])assert.ok(rhymes.includes(line));
});

test('a shuffled practice deck covers all 45 facts before the next cycle', () => {
  const c={order:16};let state;const cards=new Set();
  for(let i=0;i<45;i++){
    state=tools.update(c,state,'draw');
    cards.add([state.a,state.b].sort((a,b)=>a-b).join(','));
    assert.equal(state.revealed,false);
    tools.update(c,state,'show');
    assert.ok(tools.render(c,state).includes('＝ '+(state.a*state.b)));
  }
  assert.equal(cards.size,45);
  assert.equal(tools.update(c,state,'draw').deck.length,44);
});

test('model ranges, clock rollover, grouping and reversible exclusion marks match the display', () => {
  const course=order=>({order});
  const clock=tools.render(course(7),{a:11,b:3,revealed:true});
  assert.match(clock,/经过 15 分钟，现在是 9:10/);
  assert.match(tools.render(course(18),{a:14,b:4,revealed:true}),/装满 3 袋，余 2 颗/);
  const s=tools.update(course(6),{a:0,b:16},'a-');
  assert.equal(s.a,0);
  assert.equal(tools.update(course(6),s,'b+').b,16);
  const marks=tools.update(course(22),null,'mark1');
  assert.deepEqual(marks.marks,[0,1,0]);
  tools.update(course(22),marks,'mark1');
  tools.update(course(22),marks,'mark1');
  assert.deepEqual(marks.marks,[0,0,0]);
});

test('password choices preserve place values when narrated', () => {
  const q=courses[20].questions;
  assert.equal(q[5].options[q[5].answer],'1·0');
  assert.equal(q[9].options[q[9].answer],'2·1');
  assert.ok([...q[5].options,...q[9].options].every(o=>/^[0-9]·[0-9]$/.test(o)));
});

test('boundaries of every remainder problem agree with integer arithmetic', () => {
  for(const q of courses[17].questions){
    const [total,size]=[...q.prompt.matchAll(/[0-9]+/g)].map(m=>Number(m[0]));
    const n=Number.parseInt(q.options[q.answer],10);
    if(q.prompt.includes('最后剩'))assert.equal(n,total%size);
    else if(q.prompt.includes('几辆车'))assert.equal(n,Math.ceil(total/size));
    else assert.equal(n,Math.floor(total/size));
  }
});

test('the quiz diagrams expose exact data and never leak an unselected computed answer', () => {
  const q=courses[6].questions[6], g=courses[7].workshopQuestions[3];
  assert.equal(q.visual.kind,'clocks');
  assert.equal(q.visual.end-q.visual.start,Number.parseInt(q.options[q.answer],10));
  assert.match(tools.diagram(q.visual),/到达/);
  assert.equal((tools.diagram(g.visual).match(/class="fv-stamp fv-(?:apple|pear)"/g)||[]).length,g.visual.a+g.visual.b);
  assert.ok(courses[1].questions.every(q=>q.reasoning ? q.reasoning.cards[0].text && q.reasoning.choices.length === 3 : q.relation?.endsWith('＝ □')));
});
