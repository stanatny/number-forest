'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const book=require('../src/primary-foundations.js');
const illustrations=require('../src/primary-illustrations.js');
const lessons=book.list('chinese',2);
const questions=lessons.flatMap(c=>c.questions);
const at=order=>lessons.find(c=>c.order===order).questions;

test('spring literacy adds four units and leaves the autumn readers and cover choices separate',()=>{
  const all=book.list('chinese');
  assert.equal(lessons.length,12);
  assert.equal(new Set(all.map(c=>c.cover)).size,24);
  assert.equal(new Set(lessons.map(c=>c.category)).size,4);
  assert.equal(new Set(questions.map(q=>JSON.stringify([q.prompt,q.card,q.listen]))).size,120);
  for(const [i,c] of lessons.entries()){
    assert.equal(c.id,'spring-chinese-'+String(i+1).padStart(2,'0'));
    assert.equal(c.unit,Math.floor(i/3));
    assert.ok(c.questions.some(q=>q.kind==='pick'));
    assert.ok(c.questions.some(q=>q.kind==='show'));
    assert.notEqual(book.recordKey(c),book.recordKey(book.list('chinese',1)[i]));
  }
});

test('children use a dictionary index from capitals to syllables, then check pronunciation and meaning',()=>{
  const dictionary=at(4);
  const examples=dictionary.filter(q=>q.kind==='pick');
  for(const [hint,answer] of [['fēng','F'],['shān','shan'],['mǐ','12页'],['mǎ','马'],['huā','花']]){
    const q=examples.find(q=>q.card.includes(hint));
    assert.ok(q&&book.judge(q,answer),hint);
    assert.ok(!q.listen);
  }
  assert.ok(dictionary.some(q=>q.kind==='order'&&q.answer==='找大写字母找音节和页码翻到正文页'));
  assert.match(lessons[3].transfer,/字典/);
  for(const [word,reading] of [['长江','cháng'],['长高','zhǎng'],['还书','huán']]){
    const q=at(5).find(q=>q.kind==='pick'&&q.card.replace(/[【】「」]/g,'').includes(word));
    assert.ok(q&&book.judge(q,reading),word);
    assert.ok(!q.prompt.includes(reading)&&!q.listen);
    assert.ok(!q.prompt.includes(word[0]),'reading prompt cannot pronounce its target character');
    if(word!=='长江')assert.ok(q.card.includes('【'+word[0]+'】'));
  }
});

test('readings stay in print even when choosing between whole sentences',()=>{
  const q=at(5).find(q=>q.card==='huán　hái');
  assert.ok(q&&!q.listen);
  assert.doesNotMatch(q.prompt,/还|hái|huán/);
  assert.ok(q.options.every(option=>option.includes('【还】')));
  assert.ok(book.judge(q,'我【还】想画画。'));
});

test('listening passages, print-only cards, oral recitation and handwriting do different jobs',()=>{
  const heard=questions.filter(q=>q.listen);
  assert.equal(heard.length,3);
  for(const q of heard){
    assert.equal(q.card,'');
    assert.ok(q.listen.includes(q.answer));
    assert.ok(!q.prompt.includes(q.answer));
  }
  assert.ok(at(6).some(q=>q.kind==='write'&&q.why.includes('提手旁')));
  const recall=at(9).find(q=>q.kind==='show'&&q.why.includes('早有蜻蜓立上头'));
  assert.ok(recall&&!recall.listen);
  assert.doesNotMatch(recall.card+recall.prompt,/蜻蜓/);
  assert.ok(at(10).some(q=>q.kind==='show'&&q.prompt.includes('留言')));
  assert.ok(at(11).some(q=>q.kind==='show'&&q.prompt.includes('商量')));
  assert.ok(at(12).some(q=>q.kind==='show'&&q.prompt.includes('纸上写')));
});

test('picture talk uses three actual scenes and family observation rather than a guessed answer',()=>{
  const scenes=questions.filter(q=>q.card?.type==='scene');
  assert.deepEqual(new Set(scenes.map(q=>q.card.n)),new Set([5,6,7]));
  for(const q of scenes){
    assert.match(illustrations.render(q.card),/<svg/);
    assert.equal(q.kind,'show');
    assert.ok(!q.listen&&!q.answer);
    assert.ok(!book.judge(q,'help')&&book.judge(q,'solo'));
  }
});
