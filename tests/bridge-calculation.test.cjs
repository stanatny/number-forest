'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/bridge-calculation.js');
require('../src/bridge-math-board.js');
const courses = globalThis.BridgeCourses.filter(c=>c.calculation);
const section = (lo,hi) => courses.filter(c=>c.order>=lo && c.order<=hi);
const tasks = (lo,hi) => section(lo,hi).flatMap(c=>c.questions);
const range = n => Array.from({length:n},(_,i)=>i+1);

test('a continuous route of 52 lessons with independent input, short demos and complete voice plans', () => {
  const prompts=new Set();
  const phrases=new Set();
  const record=lines=>{
    assert.ok(lines.length && lines.every(text=>typeof text==='string' && text.trim()));
    for (const text of lines) phrases.add(text);
  };
  assert.deepEqual(courses.map(c=>c.order),range(52).map(n=>n+20));
  assert.deepEqual([...new Set(courses.map(c=>c.boardUnit))],range(13).map(n=>n+6));
  for (const c of courses) {
    assert.equal(c.id,'bridge-ma-'+c.order);
    assert.ok(c.topic && c.title && c.transfer && c.goal && c.keywords.length);
    assert.equal(c.coverIndex,c.order);
    assert.match(BridgeCalculation.cover(c.order),/companion\/(lili|songsong)-/);
    assert.ok(c.pages.length>=2);
    record(c.transferLines);
    for (const page of c.pages) {
      assert.ok(page.title && page.text);
      record(page.voiceLines);
    }
    assert.equal(c.questions.length,10);
    for (const q of c.questions) {
      assert.ok(q.skill && q.explain && q.prompt);
      assert.ok(!prompts.has(q.prompt),q.prompt);
      prompts.add(q.prompt);
      record(q.spokenLines);
      record(q.explainLines);
      const {answer,unit}=q.numberInput;
      assert.ok(Number.isInteger(answer) && answer>=0 && answer<=100,q.prompt);
      assert.equal(answer+unit,q.options[q.answer]);
      assert.equal(new Set(q.options).size,q.options.length);
      assert.doesNotMatch(q.spokenLines.join(''),/[得□＝]/);
      if (q.recall) assert.equal(q.board.type,'tile');
    }
  }
  assert.equal(prompts.size,520);
  // The 20 life situations are recorded as whole prompts, explanations
  // and equations. All other lessons retain the original clip budget.
  assert.ok(phrases.size<=220+20*3+1);
});

test('arithmetic checks independently of the generator, including zero, 100 and missing operands', () => {
  const symbols={'＋':'加上','－':'减去','×':'乘以','÷':'除以','□':'哪个数','＝':'等于'};
  const operations={'＋':(a,b)=>a+b,'－':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b};
  for (const q of tasks(21,72)) {
    if (!q.relation) continue;
    const {answer}=q.numberInput;
    const [expr,sum]=q.relation.split(' ＝ ');
    const fields=expr.split(' ');
    assert.equal(q.relation.split('□').length,2);
    const n=x=>x==='□'?answer:Number(x);
    let result=n(fields[0]);
    for(let i=1;i<fields.length;i+=2){
      result=operations[fields[i]](result,n(fields[i+1]));
      assert.ok(Number.isInteger(result) && result>=0 && result<=100,q.prompt);
    }
    assert.equal(result,n(sum),q.prompt);
    if (!q.numberInput.unit) {
      const words=fields.map(x=>symbols[x] || x);
      assert.deepEqual(q.spokenLines,sum==='□'?[...words,'等于几？']:[...words,'等于',sum],q.prompt);
    }
  }
  assert.deepEqual(tasks(21,21).map(q=>q.numberInput.answer),[11,12,12,13,14,16,16,13,15,18]);
  assert.deepEqual(tasks(22,22).map(q=>q.numberInput.answer),[9,8,6,8,7,9,8,9,3,5]);
  assert.deepEqual(tasks(23,23).map(q=>q.numberInput.answer),[12,16,20,10,2,3,11,11,16,3]);
  assert.deepEqual(tasks(24,24).map(q=>q.numberInput.answer),[4,8,9,6,6,8,12,15,8,0]);
  assert.deepEqual(tasks(25,25).map(q=>q.numberInput.answer),[50,46,37,55,89,50,40,29,62,0]);
  assert.deepEqual(tasks(26,26).map(q=>q.numberInput.answer),[24,32,50,72,73,65,85,92,92,100]);
  assert.deepEqual(tasks(27,27).map(q=>q.numberInput.answer),[15,25,32,17,24,26,26,25,17,62]);
  assert.deepEqual(tasks(28,28).map(q=>q.numberInput.answer),[58,60,48,28,44,53,77,36,46,82]);
});

test('45 traditional rhymes and all 81 ordered pairs in both directions, first taught and later recalled', () => {
  const rhymes=section(33,41).flatMap(c=>c.pages.find(p=>p.board.type==='rhymes').voiceLines);
  assert.equal(new Set(rhymes).size,45);
  assert.equal(rhymes[0],'一一得一。');
  assert.ok(['二五一十。','三七二十一。','九九八十一。'].every(line=>rhymes.includes(line)));
  const expected = range(9).flatMap(a=>range(9).map(b=>a+','+b));
  for (const op of ['×','÷']) {
    for (const [lo,hi] of [[33,50],[55,72]]) {
      const facts=tasks(lo,hi).filter(q=>q.fact?.op===op);
      assert.deepEqual(facts.map(q=>q.fact.a+','+q.fact.b).sort(),expected);
      for(const q of facts){
        const {a,b}=q.fact;
        assert.equal(q.numberInput.answer,op==='×'?a*b:b);
        if (lo===55) assert.ok(q.recall);
        assert.equal(q.relation,op==='×'?a+' × '+b+' ＝ □':(a*b)+' ÷ '+a+' ＝ □');
        assert.ok(rhymes.includes(q.explainLines[0]));
      }
    }
  }
  for(const c of section(55,72)){
    assert.ok(c.shuffle);
    assert.equal(c.questions.filter(q=>q.recall).length,9);
    assert.equal(new Set(c.questions.filter(q=>q.fact).map(q=>q.fact.op)).size,2);
  }
});

test('mixed stories keep the operation open and use the unit asked for in each setting', () => {
  const answers=order=>tasks(order,order).map(q=>q.options[q.answer]);
  assert.deepEqual(answers(53),['45人','30元','23元','7人','5篮','32把','82本','5支','34枚','9条']);
  assert.deepEqual(answers(54),['10瓶','19元','5朵','3组','34个','5本','13桌','36人','12枚','3盒']);
  const prior=order=>section(order,order)[0].priorQuestions.map(q=>q.options[q.answer]);
  assert.deepEqual(prior(53),['45块','30块','23块','7块','5盘','32块','82块','5块','34块','9盘']);
  assert.deepEqual(prior(54),['10块','11块','5块','3盘','34块','15块','3盘','36块','12块','3盘']);
  for(const q of tasks(53,54)){
    assert.doesNotMatch(q.prompt,/饼干|每盘/);
    const markup=BridgeCalculation.render(q.board);
    assert.equal(q.board.items.length,q.board.labels.length);
    for(const [,n,unit] of q.board.labels){
      assert.ok(unit && q.prompt.includes(n+unit));
      assert.ok(markup.includes(n+'<small>'+unit+'</small>'));
    }
    assert.equal((markup.match(/<svg |<img /g)||[]).length,q.board.items.length);
    assert.doesNotMatch(markup,/bm-glyph/);
    assert.deepEqual(new Set([...markup.matchAll(/src="([^"]+)"/g)].map(m=>m[1])),new Set(BridgeMathBoard.assets(q.board)));
    assert.ok(q.explain.includes(q.options[q.answer]));
    const equations=q.explainLines[1].slice(0,-1).split('，');
    const visible=q.board.labels.map(row=>row[1]);
    assert.equal(equations.length,visible.length-1);
    let value=visible[0];
    for (const [i,eq] of equations.entries()) {
      const [a,op,b,equals,n]=eq.split(' ');
      assert.equal(Number(a),value);
      assert.equal(Number(b),visible[i+1]);
      assert.equal(equals,'＝');
      value={'＋':value+Number(b),'－':value-Number(b),'×':value*Number(b),'÷':value/Number(b)}[op];
      assert.equal(value,Number(n));
    }
    assert.equal(value,q.numberInput.answer);
  }
  for (const q of [...tasks(53,54),...tasks(23,28).filter(q=>q.numberInput.unit)]) {
    assert.ok(!q.relation);
    assert.equal(q.prompt,q.spokenLines.join(''));
    assert.deepEqual(q.board.labels.map(row=>row[1]),q.prompt.match(/\d+/g).map(Number));
    assert.doesNotMatch(BridgeCalculation.render(q.board),/[＋－÷×＝]/);
  }
  for(const q of tasks(31,32)){
    const {total,divisor,sharing}=q.board;
    assert.equal(total/divisor,q.numberInput.answer);
    assert.equal(q.numberInput.unit,sharing?'块':'盘');
    assert.equal(q.prompt.includes('平均分'),sharing);
  }
});

test('drawings expose exactly the quantities they represent, and blind cards have no countable clues', () => {
  for (const c of courses) {
    for (const t of [...c.pages,...c.questions]) {
      const b=t.board;
      assert.equal(b.kind,'calculation');
      const html=BridgeCalculation.render(b);
      assert.ok(html.length);
      assert.doesNotMatch(html,/undefined|NaN|Infinity/);
      const n=part=>html.split(part).length-1;
      if(b.type==='array')assert.equal(n('class="bc-cookie"'),b.per*b.groups);
      if(b.type==='rotate')assert.equal(n('class="bc-cookie"'),2*b.per*b.groups);
      if(b.type==='divide'){
        assert.equal(n('class="bc-cookie"'),b.total+(b.sharing?0:b.divisor));
        assert.equal(n('class="bc-dish"'),b.sharing?b.divisor:0);
      }
      if(b.type==='bundles')assert.equal(n('class="bc-rod"'),b.a+(b.b || 0));
      if(b.type==='strips'){
        assert.equal(n('bm-slot '),20);
        assert.equal(n('bm-slot bc-'),b.sets[0]+Math.max(0,b.sets[1]));
      }
      if (t.recall) {
        assert.equal(n('class="bc-cookie"'),0);
        assert.deepEqual(b.values,t.relation.split(' ＝ ')[0].split(' ').map(x=>isNaN(Number(x))?x:Number(x)));
      }
    }
  }
});

test('every trip and two-step problem requires the pictured operations as well as the answer',()=>{
  const {evaluateSteps,symbols}=BridgeCalculation;
  for(const q of tasks(53,54)){
    const steps=q.explainLines[1].slice(0,-1).split('，').map(s=>s.split(' '));
    const ans={operators:steps.map(s=>s[1]),numberDraft:String(q.numberInput.answer)};
    assert.equal(evaluateSteps(q,{numberDraft:ans.numberDraft}).complete,false);
    if(steps.length===2){
      assert.equal(evaluateSteps(q,ans).complete,false);
      ans.middleDraft=steps[0][4];
      assert.match(evaluateSteps(q,{...ans,middleDraft:'999'}).message,/第一步/);
    }
    assert.equal(evaluateSteps(q,ans).correct,true);
    assert.match(evaluateSteps(q,{...ans,numberDraft:'999'}).message,/得数/);
    for(const [i,op]of ans.operators.entries()){
      for(const other of symbols.filter(s=>s!==op)){
        const operators=ans.operators.slice();operators[i]=other;
        const result=evaluateSteps(q,{...ans,operators});
        assert.equal(result.complete,true);
        assert.equal(result.correct,false);
        assert.match(result.message,i===0?/前两张/:/最后一个/);
      }
    }
  }
  for(const q of tasks(51,52))assert.equal(q.mathSteps,undefined);
});
