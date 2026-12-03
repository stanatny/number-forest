const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { lessons, tasksFor, questionClips, lessonClips, newRound, check, totals } = require('../src/language-lessons.js');

test('Letter Bay binds each saved companion ID to its English name, accent and own recordings', () => {
  const cast = require('../scripts/language-cast.json').companions;
  for (const [id, name, locale] of [['fanfan','Finn','en-GB'], ['paopao','Piper','en-US']]) {
    const pal = lessons.english.companions.find(row => row.id === id);
    assert.equal(pal.name, name);
    assert.equal(pal.locale, locale);
    assert.equal(pal.about, id === 'fanfan' ? 'Puffin boy · British English' : 'Otter girl · American English');
    assert.equal(pal.greeting, cast[id].greeting);
    assert.deepEqual([cast[id].name, cast[id].locale], [name, locale]);
    assert.deepEqual(lessonClips('english',id,['greeting'],true), [{url:'assets/languages/voice/'+id+'-greeting.mp3',channel:'character'}]);
  }
});

for (const [subject, lesson] of Object.entries(lessons)) {
  test(subject + ' introduces exactly four targets and exercises each twice before mixed review', () => {
    for (let attempt = 0; attempt < 60; attempt++) {
      const tasks = tasksFor(subject);
      assert.equal(tasks.length, 10);
      assert.equal(lesson.items.length, 4);
      for (const item of lesson.items) assert.equal(tasks.slice(0, 8).filter(t => t.target === item).length, 2);
      assert.notEqual(tasks[8].target, tasks[9].target);
      for (const [step,t] of tasks.entries()) {
        assert.equal(new Set(t.choices).size, step < 2 ? 2 : step < 4 ? 3 : 4);
        assert.equal(t.choices.filter(v => v === t.correct).length, 1);
        if (t.kind.endsWith('-lower')) assert.ok(t.choices.every(v => v === v.toLowerCase()));
        if (t.kind.endsWith('-upper')) assert.ok(t.choices.every(v => v === v.toUpperCase()));
        for (const pal of lesson.companions) {
          for (const clip of lessonClips(subject, pal.id, questionClips(t))) {
            assert.ok(fs.statSync(path.join(__dirname, '..', clip.url)).size > 1400);
          }
        }
      }
    }
  });
  test(subject + ' keeps unchecked responses neutral and preserves first mistakes after correction', () => {
    const r = newRound(subject), a = r.answers[0], t = r.tasks[0];
    assert.equal(r.phase, 'intro');
    a.draft = 'invalid';
    check(t, a);
    assert.strictEqual(a.first, null);
    a.draft = t.choices.find(v => v !== t.correct);
    assert.strictEqual(a.first, null);
    check(t, a);
    assert.strictEqual(a.first, false);
    a.draft = t.correct;
    check(t, a);
    assert.strictEqual(a.first, false);
    assert.strictEqual(a.corrected, true);
    assert.deepEqual(totals(r.answers), { firstCorrect: 0, hinted: 0, corrected: 1 });
  });
}

const {coursesById,explainClips} = require('../src/language-lessons.js');
const offline = require('../assets/languages/offline.json');
test('every language course has ten gradable tasks and bundled audio in its own offline inventory', () => {
  for (const course of coursesById.values()) {
    const assets=new Set(offline[course.subjectId]);
    const kinds=new Set();
    for (let run=0;run<24;run++) {
      const tasks=tasksFor(course.id);
      assert.equal(tasks.length,10);
      for (const task of tasks) {
        kinds.add(task.kind);
        assert.ok(task.choices.length>=2 && task.choices.length<=4);
        assert.equal(new Set(task.choices).size,task.choices.length);
        assert.equal(task.choices.filter(c=>c===task.correct).length,1);
        const narration = [...questionClips(task), ...explainClips(course,task.target,task)];
        for (const pal of course.companions) {
          const replies = ['greeting', 'hint-' + course.mode, 'correct', 'retry', 'finish'];
          const clips = [...lessonClips(course.subjectId, pal.id, narration), ...lessonClips(course.subjectId, pal.id, replies, true)];
          for (const clip of clips) {
            assert.ok(assets.has(clip.url), course.id + ' ' + clip.url);
            if (course.subjectId === 'english') assert.ok(path.basename(clip.url).startsWith(pal.id + '-'));
          }
        }
      }
    }
    assert.ok(kinds.size>=2);
    for (const item of course.items) assert.ok(tasksFor(course.id).some(t=>t.target===item));
    for (const url of assets) assert.ok(fs.statSync(path.join(__dirname,'..',url)).size>0);
  }
});
test('new readers start with two uppercase signs, then receive larger sets and meaningful matching tasks', () => {
  const signs=tasksFor('alphabet-signs');
  assert.deepEqual(new Set(signs[0].choices),new Set(['A','B']));
  assert.equal(signs.at(-1).choices.length,4);
  const words=tasksFor('hanzi-living-words');
  for(const t of words.filter(t=>t.kind==='word-build')) assert.equal(t.correct,[...t.target][1]);
  const cargo=tasksFor('harbor-first-words');
  for(const t of cargo.filter(t=>t.kind==='cargo-initial')) assert.equal(t.correct,t.target[0].toUpperCase());
  const story=tasksFor('hanzi-seed-story');
  assert.equal(new Set(story.map(t=>t.kind)).size,10);
  assert.equal(story.find(t=>t.kind==='story-first').correct,'seed');
  assert.equal(story.find(t=>t.kind==='story-last').correct,'flower');
});

test('the six separately selectable letter groups teach both cases of every letter in ten steps',()=>{
  const {letterGroups}=require('../src/language-lessons.js');
  assert.equal(letterGroups.join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  const voices=require('../assets/languages/voice-english.json').clips;
  for(const group of letterGroups){
    const round=newRound('alphabet-a-d',group);
    assert.equal(round.letterGroup,group);
    assert.equal(round.tasks.length,10);
    for(const letter of group){
      const attempts=round.tasks.filter(t=>t.target===letter);
      assert.ok(attempts.some(t=>t.correct===letter),letter+' uppercase');
      assert.ok(attempts.some(t=>t.correct===letter.toLowerCase()),letter+' lowercase');
      assert.ok(attempts.some(t=>t.kind.startsWith('listen-')),letter+' listening');
      assert.ok(attempts.some(t=>t.kind.startsWith('match-')),letter+' matching');
      for(const pal of ['fanfan','paopao']){
        const key=pal+'-'+letter.toLowerCase();
        assert.ok(voices[key].seconds>.4);
        assert.ok(fs.existsSync(path.join(__dirname,'../assets/languages/voice',key+'.mp3')));
      }
    }
    for(const task of round.tasks)assert.ok(task.choices.every(choice=>group.includes(choice.toUpperCase())));
  }
  assert.match(voices['fanfan-z'].text,/zed/i);
  assert.match(voices['paopao-z'].text,/zee/i);
});

test('printed words and picture signs give a target-independent instruction until checked', () => {
  const words = coursesById.get('hanzi-living-words');
  for (const [target,id] of [['日出','rising'],['月亮','moon'],['高山','mountain'],['河水','river']]) {
    const savedTask = {kind:'word-picture',target,correct:target};
    assert.deepEqual(questionClips(savedTask), ['word-read-picture']);
    assert.deepEqual(explainClips(words,target,savedTask), ['word-'+id]);
    assert.deepEqual(questionClips({kind:'word-build',target}), ['word-build','say-'+id],
      'the word is the listening stimulus when filling in a missing written character');
  }
  for (const [kind,target] of [['pick-sun','日'],['pick-moon','月'],['pick-mountain','山'],['pick-water','水']]) {
    assert.deepEqual(questionClips({kind,target}), ['pick-sign']);
    assert.deepEqual(questionClips({kind:'pick-picture',target}), ['pick-picture']);
  }
  for (const group of require('../src/language-lessons.js').letterGroups) {
    for (const task of newRound('alphabet-a-d',group).tasks) {
      const expected = task.kind.startsWith('listen-') ? [task.kind,task.target.toLowerCase()] : [task.kind];
      assert.deepEqual(questionClips(task),expected);
    }
  }
});
