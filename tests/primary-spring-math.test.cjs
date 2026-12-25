'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const book=require('../src/primary-foundations.js');
const spring=book.list('math',2);
const question=(lesson,n)=>spring[lesson-1].questions[n-1];
const card=(lesson,n)=>question(lesson,n).card;
const correct=(lesson,n,expected)=>{
  const q=question(lesson,n);
  assert.equal(q.answer,String(expected),'第 '+lesson+' 课第 '+n+' 题 '+q.prompt);
  if(q.kind==='pick')assert.equal(q.options.filter(option=>option===q.answer).length,1);
};

test('spring maths keeps a distinct skill sequence, picture work and explanation in each lesson',()=>{
  assert.equal(spring.length,12);
  assert.equal(new Set(book.list('math').map(c=>c.cover)).size,24);
  const autumnIds=new Set(book.list('math',1).map(c=>book.recordKey(c)));
  for(const [i,lesson] of spring.entries()){
    assert.equal(lesson.id,'spring-math-'+String(i+1).padStart(2,'0'));
    assert.ok(!autumnIds.has(book.recordKey(lesson)));
    assert.equal(lesson.questions.length,10);
    assert.ok(lesson.questions.some(q=>typeof q.card==='object'||q.kind==='order'));
    assert.ok(lesson.questions.some(q=>q.kind==='number'));
    const last=lesson.questions.at(-1);
    assert.equal(last.kind,'show');
    assert.equal(book.judge(last,'help'),false);
    assert.equal(book.judge(last,'solo'),true);
  }
});

test('subtracting across ten distinguishes a removed part from the amount left',()=>{
  const a=card(1,1),b=card(1,2),c=card(2,3),d=card(3,3);
  correct(1,1,a.a-9);
  correct(1,2,b.a+b.b-9);
  correct(2,3,c.a+c.b-8);
  correct(3,3,d.a-d.b);
  correct(2,5,6-1);
  correct(2,9,13-9);
  correct(3,4,15-8);
  correct(3,7,14-8);
  correct(3,9,15-(6+3));
  assert.ok(book.judge(question(2,6),[1,0,2]));
  assert.ok(!book.judge(question(2,6),[0,1,2]));
});

test('bundling tens, counting neighbours and borrowing preserve place value through 100',()=>{
  const total=(l,n)=>card(l,n).t*10+card(l,n).u;
  correct(1,4,total(1,4)-9);
  for(const n of [1,2])correct(4,n,total(4,n));
  correct(4,4,10*card(4,4).t);
  correct(4,7,10+card(4,7).u);
  for(const n of [8,9])correct(4,n,total(4,n)+1);
  correct(4,9,100);
  correct(5,9,48+2*10-1);
  for(const [l,n,sign] of [[5,8,-1],[6,5,1]]){
    const q=question(l,n);
    const order=q.options.map((_,i)=>i).sort((a,b)=>sign*(Number(q.options[a])-Number(q.options[b])));
    assert.ok(book.judge(q,order));
    assert.ok(!book.judge(q,order.reverse()));
  }
  correct(10,1,total(10,1)+20);
  correct(10,2,total(10,2)+2);
  correct(10,3,total(10,3)-30);
  correct(11,1,10-card(11,1).u);
  correct(11,2,total(11,2)+6);
  correct(11,5,10+card(11,5).u);
  correct(11,6,total(11,5)-8);
  correct(11,8,63-28);
});

test('classification, cycles and decisions follow the displayed objects and vote counts',()=>{
  const shapes=(l,n)=>card(l,n).items;
  correct(7,5,shapes(7,5).filter(x=>x==='三角形').length);
  correct(7,7,shapes(7,7).filter(x=>['正方形','长方形','平行四边形'].includes(x)).length);
  for(const [n,period] of [[1,2],[3,3]]){
    const items=shapes(8,n);
    correct(8,n,items[items.indexOf('？')-period]);
  }
  correct(8,4,shapes(8,4)[2]);
  correct(8,6,shapes(8,6)[0]);
  correct(9,1,new Set(shapes(9,1)).size);
  correct(9,2,shapes(9,2).filter(x=>x!=='圆').length);
  const tally=n=>Object.fromEntries(card(9,n).rows);
  const sum=n=>Object.values(tally(n)).reduce((a,b)=>a+b,0);
  const top=n=>card(9,n).rows.filter(([,v])=>v===Math.max(...Object.values(tally(n)))).map(([label])=>label);
  correct(9,3,top(3).join(''));
  correct(9,4,tally(4).梨-tally(4).桃);
  correct(9,5,sum(5));
  correct(9,6,tally(6).跳绳-tally(6).跑步);
  correct(9,7,top(7).join('和'));
  correct(9,8,15-sum(8));
});

test('shopping uses one unit at a time and checks the actual amounts tendered',()=>{
  const jiao=n=>card(12,n).items.reduce((total,s)=>total+parseInt(s,10)*(s.endsWith('元')?10:1),0);
  correct(12,1,jiao(1));
  correct(12,2,jiao(2)*10);
  assert.equal(jiao(3),65);
  correct(12,3,'六元五角');
  correct(12,4,jiao(4));
  correct(12,5,jiao(5)/10-8);
  correct(12,7,18+25);
  correct(12,8,jiao(8)/10-12-17);
  assert.equal(200-jiao(9),35);
  assert.match(question(12,9).why,/三元五角/);
});

test('hundred chart windows align with tens and let children work out hidden values',()=>{
  for(const n of [3,4,7,9,10]){
    const {board,answer,kind}=question(5,n);
    assert.equal(board.first%10,1);
    for(const v of [...board.marks,...board.hidden]){
      assert.ok(v>=board.first&&v<board.first+30&&v<=100);
      assert.ok(!board.marks.includes(v)||!board.hidden.includes(v));
    }
    if(kind==='number'||n===4)assert.ok(board.hidden.includes(+answer));
  }
  assert.deepEqual(question(5,10).board.marks,[55,66]);
});
