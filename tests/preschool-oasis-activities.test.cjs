'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync,existsSync} = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const repo = path.resolve(__dirname,'..');
const interact = require('../src/preschool-interact.js');
const oasis = require('../src/preschool-oasis-activities.js');
require('../src/preschool-chinese.js');
require('../assets/preschool/voice-map.js');
const books = globalThis.PreschoolCourses.filter(c => c.subject === 'chinese');
const questions = books.flatMap(c=>c.questions);
const interactive = questions.filter(q=>q.interaction?.oasis);
const existing = p => existsSync(path.join(repo,p));
const digest = p => createHash('sha256').update(readFileSync(path.join(repo,p))).digest('hex');

test('every Oasis book mixes hands-on literacy with independent reading and preserves the previous graded material',()=>{
  assert.equal(books.length,24);
  const kinds = new Set();
  for (const book of books) {
    assert.equal(book.questions.length,10);
    assert.equal(book.previousQuestions.length,10);
    const types = new Set();
    book.questions.forEach((q,i)=>{
      const previous=book.previousQuestions[i];
      assert.ok(!previous.interaction?.oasis && !previous.studioVoice);
      assert.equal(previous.prompt,q.prompt);
      if(q.interaction?.oasis) {
        types.add(q.interaction.oasis.mode);
        kinds.add(q.interaction.oasis.mode);
        assert.ok(q.skill && q.skill!=='阅读理解');
      }
    });
    assert.ok(types.size>=2,book.id);
    assert.ok(book.questions.some(q=>!q.interaction),book.id+' retains independent comprehension');
  }
  for(const mode of ['gallery','label','hear','fill','word','sentence','picture','evidence','document','locate','sort'])assert.ok(kinds.has(mode),mode);
});

test('children can try a wrong entry, undo it, build a complete answer and grade all hands-on Oasis tasks',()=>{
  for(const q of interactive) {
    const spec=q.interaction, board=spec.oasis;
    let draft=[];
    assert.equal(interact.complete(q,draft),false);
    assert.deepEqual(interact.select(q,[],'pick:0:unknown-card'),[]);
    const right=spec.steps.map(x=>x.answer);
    for(const [i,step] of spec.steps.entries()){
      const html=oasis.render(q,draft);
      assert.ok(html.includes('pick:'+i+':'+step.answer),q.prompt);
      assert.ok(step.choices.length>=2 && new Set(step.choices.map(x=>x.label)).size===step.choices.length);
      draft=interact.select(q,draft,'pick:'+i+':'+step.answer);
    }
    assert.ok(interact.correct(q,draft),q.prompt);
    const wrong = spec.steps[0].choices.find(card=>card.id!==right[0]).id;
    const rejected = [wrong,...right.slice(1)];
    assert.ok(interact.complete(q,rejected));assert.ok(!interact.correct(q,rejected));
    assert.deepEqual(interact.select(q,rejected,'back:0'),[]);
    assert.doesNotMatch(oasis.render(q,draft,true),/data-value="pick:/);
    if(board.art)assert.ok(existing(board.art) && board.alt,q.prompt);
    for(const art of board.images||[])assert.ok(existing(art),art);
    if(board.mode==='sort'){
      assert.equal(board.slips.length,spec.steps.length);
      assert.ok(new Set(spec.steps.map(step=>step.answer)).size>1,q.prompt);
    }
    if(board.mode==='document')assert.ok(board.fields.every(row=>row.field && row.value));
    if(board.mode==='locate')assert.ok(board.spots.every(p=>p.x>0&&p.x<100&&p.y>0&&p.y<100));
  }
});

test('highlightable evidence is verbatim from the indicated page; the two final books link two observations',()=>{
  for(const book of books)for(const q of book.questions){
    const s=q.interaction,o=s?.oasis;
    if(o?.mode!=='evidence')continue;
    s.steps.forEach((step,i)=>{
      const leaf=book.reading[(o.leaves?.[i]||o.leaf)-1];
      assert.ok(leaf.text.includes(step.choices.map(c=>c.label).join('')),book.id+': '+q.prompt);
    });
  }
  for(const b of books.slice(-2))assert.ok(b.questions.some(q=>q.interaction?.oasis?.leaves?.length>=2),b.id);
});

test('standalone grapheme, photo and listening tasks use the exact recorded Mandarin prompts, target words and feedback',()=>{
  const teacher=globalThis.PreschoolAudio.teacher;
  const pilot=readFileSync(path.join(repo,'scripts/generate-language-voice.py'),'utf8');
  const retakes=JSON.parse(readFileSync(path.join(repo,'scripts/mandarin-teacher-retakes.json'),'utf8'));
  function verify(text, clips){
    if(teacher[text] && JSON.stringify([].concat(teacher[text]))===JSON.stringify(clips)) {
      for(const p of clips)assert.equal(path.basename(p,'.mp3'),digest(p).slice(0,20));
      return;
    }
    assert.equal(clips.length,1,text);
    const file=clips[0],name=path.basename(file,'.mp3');
    assert.ok(existing(file),file);
    if(retakes[name]){assert.equal(retakes[name].text,text);assert.equal(digest(file),retakes[name].sha256);}
    else assert.ok(pilot.includes("'"+name+"': '"+text+"'"),name+': '+text);
  }
  const tasks=questions.filter(q=>q.studioVoice);
  assert.ok(tasks.length>=12);
  for(const q of tasks){
    const v=q.studioVoice,o=q.interaction.oasis;
    verify(v.prompt,[v.promptClips[0]]);
    if(v.heardTarget)verify(v.heardTarget,v.promptClips.slice(1));
    verify(v.explain,v.explainClips);
    assert.equal(q.passage,undefined,'An old passage would distract from this standalone task');
    const html=oasis.render(q,[]);
    if(o.mode==='fill'){
      assert.ok(!html.includes(v.heardTarget),'The sound-to-print answer is missing from the printed word.');
      const answer=q.interaction.steps[0].choices.find(c=>c.id===q.interaction.steps[0].answer).label;
      assert.equal(o.face.replace('□',answer),v.heardTarget);
    }
    if(o.mode==='gallery'){
      assert.equal(v.heardTarget,undefined);
      assert.equal(v.promptClips.length,1);
      assert.ok(!v.prompt.includes(o.face));
      assert.equal(o.images.length,q.interaction.steps[0].choices.length);
      assert.equal(new Set(o.images).size,o.images.length);
    }
  }
  const moon=tasks.find(q=>q.studioVoice.explainClips.includes('assets/languages/voice/meaning-yue.mp3'));
  assert.ok(moon);
  assert.equal(retakes['meaning-yue'].pinyin,'yuè');
});

test('picture-to-print board instructions do not supply the spoken label; intentional listening items retain their target recording',()=>{
  for(const q of questions.filter(q=>q.studioVoice)){
    const mode=q.interaction.oasis.mode;
    const v=q.studioVoice;
    if(mode==='label'){
      const s=q.interaction.steps[0], target=s.choices.find(card=>card.id===s.answer).label;
      assert.ok(!v.prompt.includes(target));
      assert.deepEqual(v.promptClips,['assets/languages/voice/pick-sign.mp3']);
    }else if(mode==='fill'||mode==='hear'){
      assert.ok(v.heardTarget && v.promptClips.length>=2);
    }
  }
  const bank=books[19].questions[5].interaction.steps[0];
  assert.equal(bank.choices.find(c=>c.id===bank.answer).label,'岸');
  assert.ok(!bank.prompt.includes('码头'));
});
