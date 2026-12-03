'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Core = require('../src/core.js');
for (const id of ['decimal', 'negative', 'negative-operations', 'parity', 'remainder']) require('../src/chapters/' + id + '.js');
const Catalog = require('../src/catalog.js');
const ids = chapters => chapters.map(chapter => chapter.id);
const originalIds = ['bonds', 'arithmetic', 'groups', 'sharing', 'remainder', 'clock', 'decimal', 'negative', 'negative-operations', 'parity'];
function fresh(file, name) {
  const sandbox = {};
  vm.runInNewContext(fs.readFileSync(require.resolve(file), 'utf8'), sandbox);
  return sandbox[name];
}

test('classic and Node catalogs expose all ten chapters once in four nonempty domains', () => {
  const browser = fresh('../src/catalog.js', 'NumberForestCatalog');
  assert.deepEqual(JSON.parse(JSON.stringify(browser.categories(Core.chapters))), Catalog.categories(Core.chapters));
  assert.deepEqual(ids(Catalog.select(Core.chapters)), originalIds);
  assert.deepEqual(Catalog.categories(Core.chapters).map(category => [category.id, category.count]), [
    ['number', 3], ['operations', 5], ['life', 1], ['reasoning', 1]
  ]);
  const grouped = Catalog.groups(Core.chapters);
  assert.equal(new Set(grouped.flatMap(group => ids(group.chapters))).size, 10);
  assert.equal(grouped.reduce((sum, group) => sum + group.chapters.length, 0), 10);
  assert.deepEqual(grouped.map(group => ids(group.chapters)), [
    ['bonds', 'decimal', 'negative'], ['arithmetic', 'groups', 'sharing', 'remainder', 'negative-operations'], ['clock'], ['parity']
  ]);
  assert.deepEqual(Catalog.categories([]), []);
  assert.deepEqual(Catalog.groups([], { query: '加法' }), []);
  assert.deepEqual(Catalog.categories([Core.getChapter('clock')]).map(category => category.id), ['life']);
});

test('explicit operation names and scene aliases find the intended knowledge chapters', () => {
  const query = text => ids(Catalog.select(Core.chapters, { query: text }));
  assert.ok(query('加法').includes('arithmetic'), '加减法 alone does not contain the substring 加法');
  assert.ok(query('加法').includes('negative-operations'));
  assert.ok(query('减法').includes('arithmetic'));
  assert.ok(query('乘法').includes('groups'));
  assert.ok(query('除法').includes('sharing'));
  assert.ok(query('除法').includes('remainder'));
  for (const text of ['余数', '有余数除法', '整除']) assert.deepEqual(query(text), ['remainder']);
  for (const text of ['单双', '单双数', '单数', '双数', '奇数', '偶数']) assert.deepEqual(query(text), ['parity']);
  for (const text of ['时钟', '钟表', '时间']) assert.deepEqual(query(text), ['clock']);
  for (const [id, alias] of Object.entries({
    bonds: '松果小屋', arithmetic: '森林补给', groups: '种子花园', sharing: '野餐草地', clock: '滴答树屋',
    decimal: '小数花圃', negative: '雪山数轴', 'negative-operations': '雪地加减站', parity: '奇偶密码屋'
  })) {
    assert.deepEqual(query(alias), [id]);
    assert.ok(!Core.getChapter(id).title.includes(alias), 'Old scene names remain searchable without replacing the teaching title');
  }
});

test('search normalizes both sides and requires every word, alongside the category filter', () => {
  assert.deepEqual(ids(Catalog.select(Core.chapters, { query: '２０　加法' })), ['arithmetic', 'groups']);
  assert.deepEqual(ids(Catalog.select(Core.chapters, { categoryId: 'number', query: '加法' })), ['decimal']);
  assert.deepEqual(ids(Catalog.select(Core.chapters, { categoryId: 'operations', query: '负数 加法' })), ['negative-operations']);
  assert.deepEqual(Catalog.select(Core.chapters, { categoryId: 'life', query: '加法' }), []);
  assert.deepEqual(ids(Catalog.select(Core.chapters, { query: ' \n\t ' })), originalIds);
  const fields = [
    { id: 'title', title: 'ＡＢＣ' }, { id: 'subtitle', subtitle: 'ABC' },
    { id: 'description', description: 'Abc' }, { id: 'level', level: 'abc' }, { id: 'keywords', keywords: ['ａｂｃ'] }
  ];
  assert.deepEqual(ids(Catalog.select(fields, { query: 'aBc' })), ids(fields));
  assert.deepEqual(Catalog.select(fields, { query: 'abc missing' }), []);
  const filtered = Catalog.groups(Core.chapters, { query: '加法' });
  assert.deepEqual(filtered.map(group => [group.category.id, group.category.count]), [['number', 1], ['operations', 3]]);
  assert.deepEqual(Catalog.categories(Core.chapters).map(category => category.count), [3, 5, 1, 1], 'Search does not mutate the full category counts');
});

test('unknown and unclassified chapters remain reachable, then move when their domain registers', () => {
  const catalog = fresh('../src/catalog.js', 'NumberForestCatalog');
  const uncategorized = { id: 'puzzle', title: '拼图' };
  const geometry = { id: 'shapes', title: '认识形状', categoryId: 'geometry', curriculumOrder: 5 };
  const chapters = [Core.getChapter('clock'), uncategorized, geometry];
  assert.deepEqual(Array.from(catalog.categories(chapters), category => [category.id, category.count]), [['life', 1], ['other', 2]]);
  assert.deepEqual(Array.from(catalog.select(chapters, { categoryId: 'other' }), c => c.id), ['shapes', 'puzzle']);
  const definition = { id: 'geometry', title: '图形与空间', description: '认识形状与位置', mark: '△', order: 25 };
  const registered = catalog.registerCategory(definition);
  definition.title = 'external change';
  assert.equal(registered.title, '图形与空间');
  assert.ok(Object.isFrozen(registered));
  assert.deepEqual(Array.from(catalog.categories(chapters), category => [category.id, category.count]), [['geometry', 1], ['life', 1], ['other', 1]]);
  assert.deepEqual(Array.from(catalog.select(chapters, { categoryId: 'geometry' }), c => c.id), ['shapes']);
  assert.deepEqual(Array.from(catalog.select(chapters, { categoryId: 'other' }), c => c.id), ['puzzle']);
  assert.deepEqual(Array.from(catalog.select(chapters, { categoryId: 'unregistered' })), []);
});

test('future chapters and categories register without any catalog chapter list edits', () => {
  const core = fresh('../src/core.js', 'NumberForestCore');
  const catalog = fresh('../src/catalog.js', 'NumberForestCatalog');
  core.registerChapter({ id: 'shapes', title: '认识形状', categoryId: 'geometry', keywords: ['三角形'], curriculumOrder: 15,
    generator: () => ({ answer: 3, maxAnswer: 5 }) });
  assert.equal(catalog.categories(core.chapters).find(category => category.id === 'other').count, 1);
  catalog.registerCategory({ id: 'geometry', title: '图形与空间', order: 25 });
  const found = catalog.groups(core.chapters, { query: '三角形' });
  assert.equal(found.length, 1);
  assert.equal(found[0].category.id, 'geometry');
  assert.equal(found[0].chapters[0], core.getChapter('shapes'));
  assert.equal(core.createTask('shapes').answer, 3);
});

test('chapter keywords are validated, copied and frozen independently of the caller', () => {
  const core = fresh('../src/core.js', 'NumberForestCore');
  const words = [' 加法 ', 'plus'];
  const definition = { id: 'extension', title: '延伸', categoryId: ' operations ', keywords: words, curriculumOrder: 0,
    generator: () => ({ answer: 0, maxAnswer: 1 }) };
  const chapter = core.registerChapter(definition);
  words[0] = '减法'; words.push('injected'); definition.keywords = ['replacement'];
  assert.deepEqual(Array.from(chapter.keywords), ['加法', 'plus']);
  assert.equal(chapter.categoryId, 'operations');
  assert.ok(Object.isFrozen(chapter));
  assert.ok(Object.isFrozen(chapter.keywords));
  assert.throws(() => chapter.keywords.push('changed'), /extensible|read only|readonly/i);
  assert.equal(chapter.generator, undefined);
  for (const [index, metadata] of [
    { keywords: '加法' }, { keywords: [''] }, { keywords: [' '] }, { keywords: [5] }, { keywords: [null] }, { keywords: Array(1) },
    { categoryId: '' }, { categoryId: 4 }, { curriculumOrder: NaN }, { curriculumOrder: Infinity }, { curriculumOrder: '10' }
  ].entries()) assert.throws(() => core.registerChapter({ id: 'invalid-' + index, generator() {}, ...metadata }), /must be/);
  assert.doesNotThrow(() => core.registerChapter({ id: 'minimal', generator() {} }));
  assert.equal(core.getChapter('minimal').keywords, undefined);
});

test('sorting is stable, leaves inputs intact and safely places missing curriculum orders last', () => {
  const chapters = Object.freeze([
    Object.freeze({ id: 'missing-a' }), Object.freeze({ id: 'later', curriculumOrder: 30 }),
    Object.freeze({ id: 'first-a', curriculumOrder: 10 }), Object.freeze({ id: 'missing-b' }),
    Object.freeze({ id: 'first-b', curriculumOrder: 10 })
  ]);
  const before = ids(chapters);
  assert.deepEqual(ids(Catalog.select(chapters)), ['first-a', 'first-b', 'later', 'missing-a', 'missing-b']);
  assert.deepEqual(ids(chapters), before);
  const grouped = Catalog.groups(chapters);
  grouped[0].chapters.pop();
  assert.equal(chapters.length, 5);
  assert.equal(Catalog.categories(chapters)[0].count, 5);
});

test('registry rejects invalid or reserved identities and handles prototype-like IDs as plain data', () => {
  const catalog = fresh('../src/catalog.js', 'NumberForestCatalog');
  for (const definition of [null, {}, { id: '', title: 'Empty' }, { id: 'all', title: 'All' }, { id: 'other', title: 'Other' },
    { id: 'invalid', title: 'Invalid', order: Infinity }, { id: 'invalid', title: 'Invalid', description: 2 }]) {
    assert.throws(() => catalog.registerCategory(definition));
  }
  assert.throws(() => catalog.registerCategory({ id: 'number', title: 'Again' }), /already registered/);
  const chapter = { id: 'safe', categoryId: '__proto__' };
  assert.equal(catalog.categories([chapter])[0].id, 'other');
  catalog.registerCategory({ id: '__proto__', title: '安全类别' });
  assert.equal(catalog.categories([chapter])[0].id, '__proto__');
  for (const input of [null, {}, [null], [{}], Array(1)]) assert.throws(() => catalog.select(input), /array of chapter metadata/);
});

test('park directories find a whole topic or intersect it with a course keyword', () => {
  assert.deepEqual(ids(Catalog.select(Core.chapters, {query:'数与数量 负数'})), ['negative']);
  const {coursesById} = require('../src/language-lessons.js');
  const courses = [...coursesById.values()];
  const english = courses.filter(course => course.subjectId === 'english');
  const chinese = courses.filter(course => course.subjectId === 'chinese');
  assert.deepEqual(ids(Catalog.select(english, {query:'ｆｉｒｓｔ ＢＯＡＴ'})), ['harbor-first-words']);
  assert.deepEqual(ids(Catalog.select(english, {query:'lowercase matching'})), ['alphabet-a-d']);
  assert.deepEqual(ids(Catalog.select(chinese, {query:'词语 组词'})), ['hanzi-living-words']);
  assert.deepEqual(ids(Catalog.select(chinese, {query:'排序 种子'})), ['hanzi-seed-story']);
});

test('each open course has one learning position shared by the full directory and filtered results', () => {
  require('../src/learning-paths.js');
  const paths = globalThis.ParkLearningPaths;
  for (const file of ['math', 'english', 'chinese']) require('../src/preschool-'+file+'.js');
  const {coursesById} = require('../src/language-lessons.js');
  const originals = {math:Core.chapters};
  for (const s of ['chinese','english']) originals[s] = [...coursesById.values()].filter(c=>c.subjectId===s);
  for (const [subject, starter] of [['english','alphabet-signs'], ['chinese','hanzi-sun-moon'], ['math','bonds']]) {
    const items = [...globalThis.PreschoolCourses.filter(c=>c.subject===subject), ...originals[subject]];
    const groups = [{category:{id:'test'},chapters:items}];
    const ordered = paths.stages(subject,groups).flatMap(g=>g.chapters);
    assert.deepEqual(ids(ordered), ids(paths.sort(subject,items)));
    assert.equal(new Set(ids(ordered)).size,items.length);
    assert.equal(ordered[0].id,starter);
    assert.equal(paths.first(subject),starter);
    assert.equal(paths.first(subject,id => id !== starter),ordered[1].id);
    assert.equal(paths.first(subject,() => false),undefined);
    ordered.forEach((c,i)=>assert.equal(paths.position(subject,c.id),i+1));
    const subset = items.filter((_,i)=>i%2===0);
    assert.deepEqual(ids(paths.stages(subject,[{category:{id:'filter'},chapters:subset}]).flatMap(g=>g.chapters)),
      ids(ordered.filter(c=>subset.includes(c))));
  }
  assert.ok(paths.position('english','alphabet-a-d')<paths.position('english','harbor-first-words'));
  assert.ok(paths.position('english','pre-en-17')<paths.position('english','pre-en-23'));
  assert.ok(paths.position('math','clock')<paths.position('math','pre-ma-07'));
  const future = {id:'new-poem'};
  assert.equal(paths.stages('chinese',[{category:{id:'poems'},chapters:[future]}])[0].chapters[0],future);
});
