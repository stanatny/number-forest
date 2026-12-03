const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/preschool-math.js');
const forest = require('../src/preschool-forest-activities.js');
const courses = globalThis.PreschoolCourses.filter(c => c.subject === 'math');
const apply = (q, state, tokens) => tokens.forEach(token => forest.update(q,state,token));
const repeat = (n,token) => Array(n).fill(token);

// Model the actions a child would perform. Check against the original authored answer.
function answerMoves(q) {
  const f=q.forest;
  const value=q.numberInput?.answer;
  switch(f.kind){
    case 'place': return [...repeat(f.t,'a+'), ...repeat(f.u,'b+')];
    case 'trail': {
      const distance=value-f.start, sign=distance<0?'-':'';
      return [...repeat(Math.floor(Math.abs(distance)/10),'jump:'+sign+'10'), ...repeat(Math.abs(distance)%10,'jump:'+sign+'1')];
    }
    case 'balance': case 'skyline': return repeat(value,'n+');
    case 'clock': return repeat((f.end-f.start)/5,'n+');
    case 'shape': case 'pattern': return ['option:'+q.answer];
    case 'ruler': return Array.from({length:f.b-f.a},(_,i)=>'mark:'+(f.a+i));
    case 'fruit-chart': {
      if(f.mode==='move')return ['move:0'];
      if(f.mode==='restore')return repeat(4,'stamp:1:+');
      if(f.mode==='add')return repeat(2,'stamp:0:+');
      if(f.mode==='rescale')return [...repeat(4,'stamp:0:+'),...repeat(2,'stamp:1:+')];
      const firstUnpaired=Math.min(...f.rows);
      const marks=f.rows.flatMap((n,row)=>Array.from({length:n},(_,i)=>i)
        .filter(i=>f.mode==='total' || (f.mode==='row' ? row===f.target : i>=firstUnpaired))
        .map(i=>'circle:'+row+':'+i));
      return f.mode==='lead'?[...marks,...repeat(3,'paper:+')]:marks;
    }
    case 'graph': return Array.from({length:f.a+f.b},(_,i)=>i).filter(i=>f.ask===1 || i<f.a && (f.ask===0||i>=f.b)).map(i=>'mark:'+i);
    case 'array-build': case 'equation': return [...repeat(f.per,'a+'),...repeat(f.groups,'b+')];
    case 'pack': return [...repeat(f.ask==='cars'?Math.ceil(f.total/f.size):Math.floor(f.total/f.size),'n+'), ...repeat(f.sent||0,'a+')];
    case 'share': return repeat(f.total/f.groups,'round');
    case 'parcel': return [...repeat(Math.abs(f.boxChange),f.boxChange>0?'a+':'a-'),...repeat(Math.abs(f.looseChange),f.looseChange>0?'b+':'b-')];
    case 'reverse': return ['op:'+(f.times||f.g===f.p?'add-p':'add-g'), 'op:'+(f.times?'divide-g':'sub-p')];
    case 'lock': return [...repeat(f.shift,'dial:0:1'),...repeat(f.shift,'dial:1:1')];
    case 'chest': return ['option:'+q.answer,...f.clues.flatMap(([color,present],i)=>
      repeat((q.options[q.answer][0]===color)===present?1:2,'truth:'+i))];
    case 'pairs': return Array.from({length:f.a},(_,i)=>['from:'+i,...Array.from({length:f.b},(_,j)=>j)
      .filter(j=>!f.closed||i!==f.closed[0]||j!==f.closed[1]).map(j=>'to:'+j)]).flat();
    case 'queue': return repeat(f.move,'n+');
    default: throw Error('missing model case '+f.kind);
  }
}

test('all 240 forest problems have question-specific working material and resumable original questions',()=>{
  let count=0,models=0;
  for(const c of courses){
    assert.equal(c.previousQuestions.length,10);
    for(const [i,q] of c.questions.entries()){
      count++;
      assert.equal(c.previousQuestions[i].prompt,(c.workshopQuestions?.[i] || q).prompt);
      assert.equal(c.previousQuestions[i].forest,undefined);
      assert.ok(forest.instruction(q).length>5);
      assert.match(forest.render(q,{order:[2,0,1]}),/class="forest-workshop"/);
      if(q.forest.response!=='model')continue;
      models++;
      const ans={order:[2,0,1],draft:null,checked:null,first:null};
      assert.equal(forest.complete(q,ans),false);
      assert.equal(forest.correct(q,ans),false);
      apply(q,ans,answerMoves(q));
      if(q.forest.enterResult){
        assert.equal(forest.complete(q,ans),false,'need the child’s own number: '+q.prompt);
        ans.numberDraft=String(q.numberInput.answer+1);
        assert.equal(forest.correct(q,ans),false,q.prompt);
        ans.numberDraft=String(q.numberInput.answer);
      }
      assert.equal(forest.complete(q,ans),true,c.id+' '+i);
      assert.equal(forest.correct(q,ans),true,c.id+' '+i+' '+q.forest.kind);
      assert.equal(ans.first,null);
      if(q.numberInput)assert.equal(ans.numberDraft,String(q.numberInput.answer),q.prompt);
      else assert.equal(ans.draft,q.answer);
      const saved=JSON.stringify(ans);ans.checked=true;forest.update(q,ans,'n+');ans.checked=null;
      assert.equal(JSON.stringify(ans),saved);
    }
  }
  assert.equal(count,240);
  assert.equal(models,178);
});

test('matching the number alone cannot pass an incorrect construction or unsupported deduction',()=>{
  const cases=[
    [courses[8].questions[0],['a+','a+','a+','b+','b+']], // six acorns, transposed rows
    [courses[5].questions[1],Array.from({length:7},(_,i)=>'mark:'+i)], // seven intervals, wrong endpoints
    [courses[16].questions[0],['give:0','give:0']], // two on one plate, other plates empty
    [courses[21].questions[6],['option:0','truth:0','truth:1','truth:2']], // right chest, wrong clues
    [courses[23].questions[7],['from:0','to:0','to:1','from:1','to:0','to:1','from:2','to:0']] // five routes, including the closed one
  ];
  for(const [q,moves] of cases){
    const ans={};apply(q,ans,moves);if(q.forest.enterResult)ans.numberDraft=String(q.numberInput.answer);
    assert.ok(forest.complete(q,ans),q.prompt);
    assert.equal(forest.correct(q,ans),false,q.prompt);
  }
});

test('the two-wheel lock asks for the transformed code without announcing the wrap-around result', () => {
  const course = courses.find(c => c.id === 'pre-ma-21');
  const q = course.questions[5];
  for (const variant of [q, course.previousQuestions[5]]) {
    assert.match(variant.prompt, /原密码是零、九/);
    assert.doesNotMatch(variant.prompt, /回到|变成零/);
    assert.equal(variant.options[variant.answer], '1·0');
  }
  assert.doesNotMatch(forest.instruction(q), /回到|变成零/);
  const ans = {};
  apply(q, ans, ['dial:0:1','dial:1:1']);
  assert.equal(forest.correct(q,ans),true);
});
