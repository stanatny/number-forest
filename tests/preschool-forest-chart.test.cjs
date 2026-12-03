const test=require('node:test');
const assert=require('node:assert/strict');
require('../src/preschool-math.js');
const forest=require('../src/preschool-forest-activities.js');
const math=globalThis.PreschoolCourses;
const vote=math.find(c=>c.id==='pre-ma-08');
const fair=math.find(c=>c.id==='pre-ma-24');
const apply=(q,ans,tokens)=>tokens.forEach(t=>forest.update(q,ans,t));
const twice=t=>[t,t];

test('each poll requires pictorial evidence and an independent answer, including equal votes and the second scale',()=>{
  const cases=[
    [['circle:1:0'],['circle:1:0','circle:0:0','circle:0:1','circle:0:2'],3],
    [['circle:1:0','circle:1:1'],['circle:1:0','circle:1:1','circle:1:2','circle:1:3'],2],
    [['circle:0:0'],['circle:0:0','circle:1:0','circle:1:1','circle:1:2'],6],
    [['circle:0:0'],['circle:0:1','circle:0:2','circle:1:0','circle:1:1'],10],
    [['circle:1:0','circle:1:1'],['circle:1:0','circle:1:1','circle:0:2','circle:0:3'],6],
    [twice('stamp:1:+'),[...twice('stamp:1:-'),...twice('stamp:0:+')],8],
    [['move:1'],['move:0','move:0'],0],
    [twice('stamp:1:+'),twice('stamp:1:+'),8],
    [[...twice('stamp:0:+'),...Array(4).fill('stamp:1:+')],[...twice('stamp:1:-'),...twice('stamp:0:+')],6],
    [['circle:1:3',...twice('paper:+')],['paper:+'],3],
    [['move:1'],['move:0','move:0'],3]
  ];
  [...vote.questions,fair.questions[1]].forEach((q,i)=>{
    const [wrong,repair,n]=cases[i],ans={numberDraft:String(n)};
    assert.equal(q.numberInput.answer,n);
    assert.equal(forest.complete(q,ans),false);
    apply(q,ans,wrong);
    assert.equal(forest.complete(q,ans),true);
    assert.equal(forest.correct(q,ans),false,'mistaken construction '+q.prompt);
    const resumed=JSON.parse(JSON.stringify(ans));
    apply(q,resumed,repair);
    assert.equal(forest.correct(q,resumed),true,'corrected construction '+q.prompt);
    resumed.numberDraft=String(n+1);
    assert.equal(forest.correct(q,resumed),false);
  });
});
test('old graphs, sources, legend and image-only evidence are retained',()=>{
  for(const [i,q] of vote.questions.entries()){
    assert.equal(vote.workshopQuestions[i].forest.kind,'graph');
    assert.match(vote.previousQuestions[i].prompt,/苹果\d+格/);
    assert.equal(q.forest.kind,'fruit-chart');
    assert.doesNotMatch(q.prompt,/苹果\d+格|梨\d+格|有[一二三四五六七八九十\d]+枚(?:苹果|梨)章/);
    const html=forest.render(q,{});
    assert.match(html,/assets\/languages\/apple.webp/);
    assert.match(html,/每枚水果章/);
    assert.doesNotMatch(html,/aria-pressed="true"/);
    assert.ok(!html.includes(q.explain));
  }
  assert.deepEqual(Object.keys(fair.workshopQuestions).includes('1'),true);
});
