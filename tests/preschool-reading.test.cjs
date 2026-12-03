const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'src/preschool-chinese.js'), 'utf8'), context);
const courses = Array.from(context.PreschoolCourses);
const han = text => text.match(/\p{Script=Han}/gu) || [];
const titleOrder = [
  '山下有一家', '门开了', '谁的红雨伞', '是谁拿了伞？',
  '一张借书卡', '书包里的留言', '跟着路牌找门', '给小龟送一封信',
  '种子醒了', '小芽先去哪儿', '是谁说的「我」', '讲给没读过的人',
  '两位朋友一把伞', '过桥前还是过桥后', '门为什么关了', '换一句，结局变了吗',
  '叶子观察簿', '读一张寻猫启事', '两位伙伴讲同一天', '看目录找答案',
  '封面能告诉我什么', '遇到生词怎么办', '第一次读《夜里的小灯》', '第一次读《落在门前的信》'
];

test('the 24 Chinese books stay in approved order, with level-appropriate page counts and target characters present in the book', () => {
  assert.deepEqual(courses.map(c => c.title), titleOrder);
  const targets = new Set();
  const topics = new Set();
  courses.forEach((c, i) => {
    assert.equal(c.id, 'pre-zh-' + String(i + 1).padStart(2, '0'));
    assert.equal(c.subject, 'chinese');
    topics.add(c.topic);
    assert.ok(c.pages.length >= 2 && c.goal && c.transfer);
    const n = c.reading.length;
    assert.ok(i < 8 ? n >= 4 && n <= 6 : i < 20 ? n >= 6 && n <= 8 : n >= 8 && n <= 12, c.id);
    const story = c.reading.map(p => p.text).join('');
    assert.equal(new Set(c.reading.map(p => p.text)).size, n);
    assert.ok(c.focus.length >= 6 && c.focus.length <= 10);
    assert.equal(new Set(c.focus).size, c.focus.length);
    for (const char of c.focus) {
      assert.equal(han(char).length, 1);
      assert.ok(story.includes(char), c.id + ' should include ' + char);
      targets.add(char);
    }
    if (i >= 20) assert.ok(han(story).length >= 120 && han(story).length <= 220, c.id);
  });
  assert.equal(topics.size, 6);
  assert.ok(targets.size >= 180 && targets.size <= 240);
});

test('each book has ten distinct answerable questions, three different choices, distributed keys and its own feedback', () => {
  for (const c of courses) {
    assert.equal(c.questions.length, 10, c.id);
    const prompts = new Set(), feedback = new Set(), keys = new Set();
    for (const q of c.questions) {
      assert.equal(q.options.length, 3);
      assert.equal(new Set(q.options.map(x => x.trim())).size, 3);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3);
      assert.ok(q.prompt && q.options.every(x => x.trim()) && han(q.explain).length >= 5);
      prompts.add(q.prompt); feedback.add(q.explain); keys.add(q.answer);
    }
    assert.equal(prompts.size, 10, c.id);
    assert.equal(feedback.size, 10, c.id);
    assert.equal(keys.size, 3, c.id);
  }
});

test('assessment books reserve their prose for reading and ask for sequence, textual evidence and cause', () => {
  for (const c of courses.slice(-2)) {
    const teaching = c.pages.map(p => p.text).join('');
    for (const page of c.reading) assert.ok(!teaching.includes(page.text));
    const questions = c.questions.map(q => q.prompt).join('');
    assert.match(questions, /排好/);
    assert.match(questions, /翻[回到]/);
    assert.match(questions, /为什么/);
    assert.doesNotMatch(teaching, /黄光|石阶|湿信|木梳/);
  }
});

test('the four pilot and independent books have changing scene art; every declared page illustration exists locally', () => {
  for (const i of [3, 13, 22, 23]) {
    assert.ok(new Set(courses[i].reading.map(x => x.art).filter(Boolean)).size >= 3, courses[i].id);
  }
  for (const c of courses) for (const p of c.reading) {
    if (!p.art) continue;
    assert.match(p.art, /^assets\/[\w/-]+\.webp$/);
    assert.ok(fs.statSync(path.join(root, p.art)).size > 0, p.art);
  }
});

test('sequence questions use the book events as movable cards and support a wrong as well as a right order', () => {
  const interaction = require('../src/preschool-interact.js');
  for (const [book, question] of [[9, 9], [23, 8], [24, 9]]) {
    const q = courses[book - 1].questions[question - 1];
    const expected = Array.from(q.interaction.answer);
    const presented = Array.from(q.interaction.cards, card => card.id);
    assert.equal(q.interaction.locale, 'zh');
    assert.notDeepEqual(presented, expected);
    assert.equal(interaction.correct(q, expected), true);
    assert.equal(interaction.correct(q, [...expected].reverse()), false);
    assert.ok(q.interaction.cards.every(card => fs.existsSync(path.join(root, card.art))));
  }
});

test('every original book includes scene-specific artwork; companion choices use matching local portraits', () => {
  for (const c of courses) {
    assert.ok(c.reading.some(p => p.art), c.id);
    for (const q of c.questions) {
      if (!q.optionArt) continue;
      assert.equal(q.optionArt.length, q.options.length);
      // A size comparison uses the same spoon at two deliberately different scales.
      const appearances=q.optionArt.map((art,i)=>art+'@'+(q.oasisReading?.scales?.[i] ?? 1));
      assert.equal(new Set(appearances).size, q.options.length);
      assert.ok(q.optionArt.every(target => fs.existsSync(path.join(root, target))));
    }
  }
});
