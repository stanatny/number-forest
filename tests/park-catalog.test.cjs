const test = require('node:test');
const assert = require('node:assert/strict');
const catalog = require('../src/park-catalog.js');

const letters = { id: 'alphabet', subject: 'english', title: '认识 A–D', keywords: ['ABCD', '字母'], gradeLevels: [1, 2] };
const words = { id: 'hanzi', subject: 'chinese', title: '认识日月山水', keywords: ['识字'] };
const ruler = { id: 'ruler', subject: 'math', title: '用尺量长度', gradeLevels: [2], parkIds: ['primary'] };
const planned = { id: 'planned', subject: 'english', title: '未来课程', availability: 'building' };
const courses = [letters, words, ruler, planned];

test('courses are scoped by park, including the newly opened grade one areas', () => {
  const directory = catalog.create(courses);
  assert.deepEqual(directory.list().map(c => c.id), ['alphabet', 'hanzi', 'ruler']);
  assert.deepEqual(directory.list({ parkId: 'primary' }).map(c=>c.id), ['ruler']);
  assert.equal(directory.parks.find(p => p.id === 'primary').availability, 'open');
  assert.deepEqual(directory.parks[1].areas.filter(a => a.availability === 'open').map(a => a.subject), ['english','math','chinese']);
  assert.deepEqual(directory.parks[0].areas.filter(a => a.availability === 'open').map(a => a.worldId),
    ['number-forest', 'hanzi-oasis', 'letter-bay', 'glacier']);
  assert.deepEqual(directory.list({ parkId: 'preschool', grade: 6 }).map(c => c.id), ['alphabet', 'hanzi']);
  assert.deepEqual(directory.list({ query: '字母 ＡｂＣｄ', subject: 'english' }).map(c => c.id), ['alphabet']);
  assert.deepEqual(directory.list({ query: '字母', subject: 'chinese' }), []);
});

test('opening one primary park combines subject, grade, normalized search and shared lesson IDs', () => {
  const primary = { ...catalog.parks[1], availability: 'open', areas: [
    { id: 'pm', title: '数学工坊', subject: 'math', worldId: 'workshop', availability: 'open' },
    { id: 'pe', title: '英语码头', subject: 'english', worldId: 'dock', availability: 'open', lessonIds: ['alphabet'] },
    { id: 'pr', title: '英语复习室', subject: 'english', worldId: 'dock', availability: 'open', lessonIds: ['alphabet'] },
    { id: 'pc', title: '语文剧场', subject: 'chinese', worldId: 'theatre', availability: 'building', lessonIds: ['hanzi'] }
  ] };
  const directory = catalog.create(courses, [catalog.parks[0], primary]);
  assert.deepEqual(directory.list().map(c => c.id), ['alphabet', 'hanzi', 'ruler']);
  assert.deepEqual(directory.list({ parkId: 'primary', grade: '2' }).map(c => c.id), ['alphabet', 'ruler']);
  assert.deepEqual(directory.list({ parkId: 'primary', grade: 1 }).map(c => c.id), ['alphabet']);
  assert.deepEqual(directory.list({ parkId: 'primary', grade: 3 }), []);
  assert.deepEqual(directory.list({ parkId: 'primary', grade: 'all' }).map(c => c.id), ['alphabet','ruler']);
  const found = directory.list({ parkId: 'primary', grade: 2, subject: 'english', query: '小学 ＡＢｃＤ' });
  assert.deepEqual(found.map(c => c.id), ['alphabet']);
  assert.deepEqual(found[0].parkIds, ['preschool', 'primary']);
  assert.deepEqual(directory.list({ parkId: 'preschool', query: '英语码头' }), []);
  assert.equal(directory.list({ parkId: 'primary', subject: 'chinese' }).length, 0);
});

test('invalid primary enrollment is reported before making a course selectable', () => {
  const primary = { ...catalog.parks[1], availability: 'open', areas: [
    { id: 'pe', subject: 'english', worldId: 'reading', availability: 'open', lessonIds: ['alphabet'] }
  ] };
  const parks = [catalog.parks[0], primary];
  assert.throws(() => catalog.create([{ ...letters, gradeLevels: [] }], parks), /标注适用年级/);
  assert.throws(() => catalog.create([{ ...letters, gradeLevels: [0, 7] }], parks), /一至六/);
  assert.throws(() => catalog.create([words], parks), /缺失或学科不一致/);
  assert.throws(() => catalog.create([letters, letters], parks), /唯一标识/);
});
