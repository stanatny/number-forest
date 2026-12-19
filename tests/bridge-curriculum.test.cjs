'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const interact = require('../src/preschool-interact.js');
require('../src/catalog.js');
require('../src/preschool-oasis-activities.js');
require('../src/preschool-bay-activities.js');
require('../src/bridge-math-board.js');
const subjects = {math:'ma', chinese:'zh', english:'en'};
for (const subject of Object.keys(subjects)) {
  require('../src/preschool-' + subject + '.js');
  require('../src/bridge-' + subject + '.js');
}
require('../src/bridge-math-challenge.js');
require('../src/bridge-challenge-art.js');
require('../src/bridge-math-choices.js');
require('../src/bridge-words.js');
require('../src/bridge-observation.js');
require('../src/learning-paths.js');
require('../src/preschool.js');
const {Preschool: library, ParkLearningPaths: paths, BridgeMathBoard: board} = globalThis;
const main = library.list().filter(c => c.bridge);
const questions = subject => main.filter(c => c.subject === subject).flatMap(c => c.questions);
const response = q => q.options[q.answer];

test('92 bridge lessons have teaching material and 920 distinct, answerable tasks', () => {
  assert.equal(main.length, 92);
  const prompts = new Set();
  for (const c of main) {
    assert.ok(c.title && c.goal && c.transfer && c.pages.length >= 2, c.id);
    assert.ok(c.pages.every(page => page.title && page.text), c.id);
    assert.equal(c.questions.length, 10, c.id);
    if (!c.wordList) assert.ok(c.questions.some(q => q.interaction), c.id);
    else assert.equal(c.questions.filter(q=>q.wordMode==='read').length,5);
    for (const q of c.questions) {
      assert.ok(q.prompt.trim() && q.skill && q.explain.trim(), c.id);
      const key = q.wordMode ? [q.prompt,q.listen || q.wordPicture].join('|') : q.prompt.trim();
      assert.ok(!prompts.has(key), c.id + ' repeated ' + key);
      prompts.add(key);
      assert.ok(q.options.length >= 2 && q.options.every(s => s.trim()), q.prompt);
      assert.equal(new Set(q.options.map(s => s.trim())).size, q.options.length, q.prompt);
      assert.ok(Number.isInteger(q.answer) && response(q), q.prompt);
    }
  }
  assert.equal(prompts.size, 920);
});

const languages = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], ...Array.from({length:6}, (_,i)=>[13,14,15,16].map(x=>x+4*i))];
const maths = [[1, 2, 3, 4], [13, 14, 15, 16], [5, 6, 7, 8], [9, 10, 11, 12], [17, 18], [19, 20]];

test('catalogue, lesson numbers and recommendations agree, with old courses still searchable', () => {
  for (const [subject, code] of Object.entries(subjects)) {
    const plan = subject === 'math' ? maths : languages;
    const idFor = n => 'bridge-' + code + '-' + String(n).padStart(2, '0');
    const ids = plan.flat().map(idFor);
    const all = library.list(subject);
    assert.deepEqual(all.slice(0, ids.length).map(c => c.id), ids);
    assert.deepEqual(all.filter(c => c.bridge).map(c => c.id), ids);
    const groups = library.groups(subject, {categoryId:'all'});
    const stages = paths.stages(subject, groups);
    for (const [i, numbers] of plan.entries()) {
      const {category, chapters} = stages[i];
      assert.deepEqual(chapters.map(c => c.id), numbers.map(idFor));
      assert.ok(chapters.every(c => c.topic === category.title));
      for (const c of chapters) {
        const position = ids.indexOf(c.id) + 1;
        assert.equal(paths.position(subject, c.id), position);
        assert.equal(c.order, position);
        assert.equal(c.curriculumOrder, position);
        assert.equal(c.categoryId, 'bridge-' + subject + '-' + (i + 1));
      }
    }
    const done = new Set();
    for (const id of ids) {
      assert.equal(paths.first(subject, key => !done.has(key)), id);
      done.add(id);
    }
    assert.equal(paths.first(subject, key => !done.has(key)), undefined);
    const optional = library.get('pre-' + code + '-01');
    assert.ok(stages.slice(plan.length).some(s => s.chapters.includes(optional)));
    const hits = library.groups(subject, {categoryId:'all', query:optional.title});
    assert.ok(hits.some(g => g.chapters.includes(optional)));
  }
});

test('inserting four lessons keeps the original maths titles, covers and progress keys on their ids', t => {
  const titles = ['给野餐桌摆餐具','谁还缺一双雨靴','口袋里藏了多少','小熊上车又下车',
    '从最后一页往回找','同一盒徽章，分两次','给花车编一条花边','看图去小亭子',
    '给小桥量木板','大家最想玩什么','集市上的十片叶子','自己带队去露营'];
  const original = globalThis.ForestLearners;
  t.after(() => {
    if (original === undefined) delete globalThis.ForestLearners;
    else globalThis.ForestLearners = original;
  });
  const answers = Array.from({length:10}, (_, i) => i === 6 ? {numberDraft:'9'} : {});
  const saved = {version:1, active:{activityEdition:3, index:6, answers}, history:[]};
  const slot = 'math.lesson.test.bridge-ma-12';
  globalThis.ForestLearners = {get:(key, fallback) =>
    key === 'math.reset' ? {id:'test'} : key === slot ? saved : fallback};
  for (const c of main.filter(c => c.subject === 'math')) {
    const idNumber = Number(c.id.slice(-2));
    if (idNumber <= titles.length) assert.equal(c.title, titles[idNumber - 1], c.id);
    assert.equal(c.coverIndex, idNumber);
    assert.doesNotMatch(board.cover(c.coverIndex), /undefined|NaN/, c.id);
    assert.equal(library.recordKey(c), 'math.lesson.test.' + c.id);
    assert.equal(library.award(c).courseId, c.id);
    assert.equal(library.award(c).zh, '森林数学章 · ' + c.order);
  }
  const camp = library.get('bridge-ma-12');
  assert.equal(camp.order, 16);
  assert.equal(library.record(camp).active, saved.active);
  assert.equal(library.questionFor(camp, saved.active, saved.active.index).skill, '隐藏总量');
  assert.equal(library.record(library.get('bridge-ma-16')).active, null);
});

function render(c, q, selections) {
  if (q.bay) return globalThis.PreschoolBayActivities.render(c, q, {selections}, false);
  if (q.interaction.oasis) return globalThis.PreschoolOasisActivities.render(q, selections);
  return interact.render(q, selections);
}

test('each step matters, and every wrong draft can be revised with the controls on screen', () => {
  for (const c of main) for (const q of c.questions.filter(q => q.interaction)) {
    const {cards, steps, answer} = q.interaction;
    const key = cards ? answer : steps.map(s => s.answer);
    const choices = i => cards || steps[i].choices;
    const labels = key.map((id, i) => choices(i).find(card => card.id === id).label);
    assert.equal(labels.join(q.bay?.kind === 'reply' ? ' ' : ' → '), response(q), q.prompt);
    if (cards) assert.notDeepEqual(cards.map(card => card.id), key, q.prompt);
    const act = (draft, token) => {
      const html = render(c, q, draft);
      assert.ok(html.includes('data-value="' + token + '"'), q.prompt + ' ' + token);
      if (c.subject === 'english') assert.doesNotMatch(html, /\p{Script=Han}/u);
      return interact.select(q, draft, token);
    };
    function fill(draft, target) {
      for (let i = draft.length; i < target.length; i++) {
        assert.equal(interact.complete(q, draft), false, q.prompt);
        assert.equal(interact.correct(q, draft), false, q.prompt);
        draft = act(draft, 'pick:' + i + ':' + target[i]);
      }
      assert.equal(interact.complete(q, draft), true, q.prompt);
      return draft;
    }
    for (let i = 0; i < key.length; i++) {
      const wrong = [...key];
      if (cards) {
        const j = (i+1) % key.length;
        [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
      } else {
        wrong[i] = choices(i).find(card => card.id !== key[i]).id;
      }
      const draft = fill([], wrong);
      assert.equal(interact.correct(q, draft), false, q.prompt);
      const retry = wrong.findIndex((id, n) => id !== key[n]);
      const prefix = act(draft, 'back:' + retry);
      assert.deepEqual(prefix, key.slice(0, retry));
      assert.equal(interact.correct(q, fill(prefix, key)), true, q.prompt);
      assert.deepEqual(draft, wrong, 'retry mutated the earlier draft');
    }
  }
});

test('math boards preserve quantities, measurement offsets and independently entered results', () => {
  for (const c of main.filter(c => c.subject === 'math')) {
    for (const task of [...c.pages, ...c.questions]) {
      if (!task.board) continue;
      const {kind, rows, items} = task.board;
      const html = board.render(task);
      assert.doesNotMatch(html, /undefined|NaN/);
      assert.match(html, /<div class="bm-board">.+<\/div>/);
      if (kind === 'objects' || kind === 'map') {
        const marks = [...html.matchAll(/data-mark="([^"]+)"/g)].map(m => m[1]);
        const total = kind === 'map' ? items.length : rows.reduce((n, row) => n + row.length - 1, 0);
        assert.equal(marks.length, total, task.prompt || task.title);
        assert.equal(new Set(marks).size, total);
      }
      if (kind === 'bars') {
        for (const [, start, length] of rows) {
          assert.ok(html.includes('从第' + (start+1) + '格到第' + (start+length) + '格'));
        }
        assert.equal((html.match(/bm-on/g) || []).length, rows.reduce((n, row) => n + row[2], 0));
      }
    }
  }
  const math = questions('math');
  for (const q of math.filter(q => q.numberInput)) {
    const {answer, unit} = q.numberInput;
    assert.ok(Number.isInteger(answer) && answer >= 0, q.prompt);
    assert.equal(response(q), answer + unit, q.prompt);
    if (!q.relation) continue;
    assert.equal(q.relation.split('□').length, 2, q.prompt);
    const equation = q.relation.replace('□', String(answer)).replace(/\s/g, '');
    const [, left, op, right, total] = equation.match(/^(\d+)([＋－])(\d+)＝(\d+)$/);
    const result = op === '＋' ? Number(left) + Number(right) : Number(left) - Number(right);
    assert.equal(result, Number(total), q.prompt);
  }
  const check = (skill, solve) => {
    const q = math.find(q => q.skill === skill);
    assert.equal(q.numberInput.answer, solve(q.board.rows), skill);
  };
  check('排除干扰', ([row]) => row.filter(x => x === '勺').length);
  check('调平两组', ([a,b]) => (a.length - b.length) / 2);
  check('两个条件同时满足', ([row]) => row.filter(x => x === '红方').length);
  check('测量求差', ([a,b]) => a[2] - b[2]);
  check('统计总人数', rows => rows.reduce((sum, [, n]) => sum + n, 0));
});

test('ten frames show two groups and the remaining spaces in ten individually markable cells', () => {
  const shop = library.get('bridge-ma-15');
  const frames = [...shop.pages, ...shop.questions].filter(task => task.board?.kind === 'ten');
  assert.equal(frames.length, 5);
  const empty = library.get('bridge-ma-17').pages.find(p => p.board?.kind === 'ten');
  assert.equal(empty.board.a + empty.board.b, 0);
  for (const task of [...frames, empty]) {
    const {a, b} = task.board;
    assert.ok(Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a + b <= 10);
    const html = board.render(task);
    const slots = [...html.matchAll(/bm-slot bm-(green|orange|empty)"/g)].map(m => m[1]);
    assert.deepEqual(slots, [...Array(a).fill('green'), ...Array(b).fill('orange'), ...Array(10-a-b).fill('empty')]);
    const ids = [...html.matchAll(/data-mark="ten-(\d+)"/g)].map(m => Number(m[1]));
    assert.deepEqual(ids, Array.from({length:10}, (_, i) => i));
    if (task.numberInput) assert.equal(task.numberInput.answer, 10 - a - b, task.prompt);
  }
});

test('six arithmetic lessons require written answers within ten, including hidden operands and zero', () => {
  // Independent solutions in question order, omitting multi-step tasks.
  const answers = {
    13:[2+1, 2+6, 5+0, 3+6, 2+2, 5+5, 3+3, 4+1],
    14:[5-2, 8-3, 6-0, 4-4, 9-2, 9-5, 7-4, 10-(5-2)],
    15:[10-7, 10-(3+2), 10-3, 10-9, 10-2, 10-4, 5-1, 10-10],
    16:[4+2, 4-2, 9-4, 8-5, 10-3, 5+3, Math.max(0,6-7), 5-(9-5)],
    17:[5+3, 9-4, 7-5, 4+2, 2+7, 10-3+1, 6-6, 7-4, 10-6],
    18:[7-4, 9-5, 4+6, 7-3, 7-0, 8-6, 4+3-2, 2+4, 10-3]
  };
  const courses = main.filter(c => c.arithmetic);
  assert.deepEqual(courses.map(c => c.coverIndex), [13, 14, 15, 16, 17, 18]);
  for (const c of courses) {
    const numbers = c.questions.filter(q => q.numberInput);
    assert.deepEqual(numbers.map(q => q.numberInput.answer), answers[c.coverIndex], c.id);
    assert.ok(numbers.every(q => !q.interaction && q.numberInput.answer <= 10), c.id);
    assert.ok(numbers.filter(q => !q.board && !q.relation).length >= 4, c.id);
    assert.ok(numbers.filter(q => q.relation).length >= 2, c.id);
    assert.equal(c.questions.filter(q => q.interaction?.steps?.length >= 2).length, c.checkpoint ? 1 : 2);
  }
});

test('both checkups independently sample each of five skills twice, with contrasting error checks', () => {
  const expected = ['合并与增加','拿走与剩下','补齐与比较','缺数与倒推','换条件与检验'];
  const checks = main.filter(c => c.checkpoint);
  assert.deepEqual(checks.map(c => c.id), ['bridge-ma-17','bridge-ma-18']);
  for (const c of checks) {
    assert.ok(c.questions.every(q => !q.board && !q.hint), c.id);
    assert.equal(c.questions.filter(q => q.relation).length, 3, c.id);
    for (const skill of expected) {
      assert.equal(c.questions.filter(q => q.skill === skill).length, 2, skill);
    }
    const evidence = c.questions.map(q => ({first:q.numberInput != null, corrected:!!q.interaction}));
    const groups = library.evidenceGroups(c, {evidence});
    assert.equal(groups.length, 5);
    for (const g of groups) {
      assert.equal(g.total, 2);
      assert.equal(g.firstCorrect, g.name === '换条件与检验' ? 1 : 2);
      assert.equal(g.corrected, g.name === '换条件与检验' ? 1 : 0);
    }
  }
  assert.deepEqual(checks.map(c => response(c.questions.at(-1))),
    ['吃的和剩的 → 少记一根','全队八人 → 多记一人']);
});

test('Letter Bay stays in English and the phonics keys match the words and sounds', () => {
  for (const c of globalThis.BridgeCourses.filter(c => c.subject === 'english')) {
    assert.doesNotMatch(JSON.stringify(c), /\p{Script=Han}/u, c.id);
  }
  const english = questions('english');
  for (const [listen, expected] of [['Map. Mat.', 'm'], ['Mat', 't'], ['Cat. Hat.', 'mat'], ['pen', 'e'], ['A net', 't']]) {
    assert.equal(response(english.find(q => q.listen === listen)), expected, listen);
  }
  for (const q of english) {
    if (q.bay?.kind === 'spelling') assert.equal(response(q).split(' → ').join(''), q.bay.word);
    if (q.bay?.kind === 'read-label') assert.equal(response(q), q.bay.word);
    if (q.bay?.face) assert.equal(response(q).toLowerCase().replace(/^a /, ''), q.bay.face);
  }
});

test('independent reading reserves sources and choices for the reader, including evidence pages', () => {
  const book = library.get('bridge-zh-12');
  assert.ok(book.independentBook && book.reading.length > 1);
  assert.ok(book.questions.every(q => q.independentSource));
  const evidence = book.questions.filter(q => q.interaction?.oasis?.mode === 'evidence');
  assert.ok(evidence.length);
  for (const q of evidence) {
    const {oasis, steps} = q.interaction;
    assert.equal(steps[0].choices.map(card => card.label).join(''), book.reading[oasis.leaf-1].text);
  }
  for (const q of [...questions('chinese'), ...questions('english')]) {
    if (q.listen) {
      assert.ok(library.questionSpeech(q).lines.includes(q.listen), q.prompt);
      assert.deepEqual(library.questionSpeech(q, true).lines, [q.spokenPrompt || q.prompt]);
    }
    if (!(q.independentSource || q.passage || q.bay?.face || (q.bay?.word && !q.listen))) continue;
    assert.ok(q.silentOptions && !q.listen && !q.readSteps, q.prompt);
    assert.deepEqual(library.questionSpeech(q).lines, [q.spokenPrompt || q.prompt]);
    const cues = library.operationCues(q);
    assert.deepEqual(cues, q.interaction?.oasis ? q.interaction.steps.map(s => s.prompt) : [], q.prompt);
    const source = q.passage || q.bay?.face || q.bay?.word;
    if (source) {
      const lines = [...library.questionSpeech(q).lines, ...cues];
      for (const line of lines) {
        if (/^[A-Z]$/.test(source)) assert.ok(!line.match(/[A-Za-z]+/g)?.includes(source), q.prompt);
        else assert.ok(!line.toLowerCase().includes(source.toLowerCase()), q.prompt);
      }
    }
  }
});

test('oral tasks cue visible choices in display order, independent of the answer key', () => {
  for (const q of [...questions('math'), ...questions('chinese')]) {
    if (!q.interaction || !(q.listen || q.readSteps || q.board)) continue;
    const {cards, steps, oasis} = q.interaction;
    const cues = library.operationCues(q);
    const banks = cards ? [cards] : steps.map(step => step.choices);
    assert.equal(cues.length, banks.length, q.prompt);
    banks.forEach((bank, i) => {
      assert.ok(cues[i].includes(bank.map(card => card.label).join('，')), q.prompt);
      if (oasis?.slips) assert.ok(cues[i].includes(oasis.slips[i]), q.prompt);
    });
    const changed = structuredClone(q);
    if (cards) changed.interaction.answer.reverse();
    else for (const step of changed.interaction.steps) step.answer = step.choices.find(c => c.id !== step.answer).id;
    assert.deepEqual(library.operationCues(changed), cues, q.prompt);
  }
});

test('every picture word is taught, heard without print and matched without an oral answer', () => {
  const fs=require('node:fs');
  for (const subject of ['chinese','english']) {
    const words=new Set();
    const lessons=main.filter(c=>c.subject===subject && c.wordList);
    assert.equal(lessons.length,24);
    for(const c of lessons) {
      assert.equal(c.wordList.length,5);
      for(const word of c.wordList) {
        assert.ok(!words.has(word),word);
        words.add(word);
        const page=c.pages.find(p=>p.title===word);
        assert.ok(page.text.toLowerCase().includes(word));
        assert.ok(fs.existsSync(page.art),page.art);
        const [hear,read]=c.questions.filter(q=>q.target===word);
        assert.equal(hear.wordMode,'listen');
        assert.equal(hear.listen,page.text);
        assert.equal(hear.optionArt[hear.answer],page.art);
        assert.equal(new Set(hear.optionArt).size,3);
        assert.deepEqual(hear.optionArt,hear.options.map(key=>c.pages.find(p=>p.title===key).art));
        assert.equal(read.wordMode,'read');
        assert.equal(read.wordPicture,page.art);
        assert.deepEqual(library.questionSpeech(read).lines,[read.prompt]);
        assert.ok(read.silentOptions && !read.listen && !read.optionArt);
        assert.equal(response(read),word);
        assert.equal(response(hear),word);
        assert.ok(library.voiceLines(c).has(hear.listen));
      }
    }
    assert.equal(words.size,120);
  }
});

test('word evidence preserves initial misses, separates recognition and ignores untouched drafts', () => {
  const c=library.get('bridge-zh-13');
  const word=c.wordList[0];
  const data={history:[{evidence:[{target:word,wordMode:'listen',first:false,corrected:true}]}],
    active:{answers:[{first:true},{first:null}],questionOrder:[c.questions.findIndex(q=>q.target===word&&q.wordMode==='read'),
      c.questions.findIndex(q=>q.target===word&&q.wordMode==='listen')]}};
  const [a,b]=BridgeObservation.wordResults(c,data);
  assert.equal(a.read.first,true);
  assert.equal(a.listen.first,false);
  assert.ok(a.listen.corrected);
  assert.equal(b.read,undefined);
  assert.equal(b.listen,undefined);
  assert.match(BridgeObservation.wordTable(c,data),/已订正/);
});

test('math choice pictures are distinct and independent of the correct answer', () => {
  let count=0;
  for(const q of questions('math')) {
    if(q.numberInput){
      assert.ok(q.numberInput.answer>=0 && q.numberInput.answer<=10);
      continue;
    }
    const banks=q.interaction?.steps.map(s=>s.choices) ||
      [q.options.map((label,i)=>({label,challenge:q.challengeChoices?.[i]}))];
    banks.forEach((cards,step)=>{
      const images=cards.map(card=>{
        if(card.challenge)return BridgeChallengeArt.choice(card.challenge);
        const img=BridgeMathChoices.render(q,card.label,step);
        assert.equal(img,BridgeMathChoices.render({...q,answer:null,interaction:null},card.label,step));
        return img;
      });
      assert.equal(new Set(images).size,cards.length,q.prompt);
      for(const img of images){
        assert.ok(img && !/undefined|NaN/.test(img),q.prompt);
        count++;
      }
    });
  }
  assert.equal(count,464);
  const market=library.get('bridge-ma-11');
  for(const q of market.questions.filter(q=>q.board?.kind==='market')){
    const price=q.board.prices.find(([k])=>k==='梨')[1];
    assert.ok(q.priceCue.includes(price===2?'梨两片':'梨三片'));
    assert.ok(library.voiceLines(market).has(q.priceCue));
  }
});
