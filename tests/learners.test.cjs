const test = require('node:test');
const assert = require('node:assert/strict');
const createStore = require('../src/learners.js');

function browser() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, raw) { values.set(key, String(raw)); },
    removeItem(key) { values.delete(key); }
  };
}

test('profiles with matching names keep independent sessions and tab identities', () => {
  const device = browser();
  const tab = createStore(() => device);
  assert.equal(tab.current(), null);
  const a = tab.create('小禾', '🌱');
  const otherTab = createStore(() => device);
  assert.equal(otherTab.current().id, a.id);
  const b = tab.create('小禾', '🌱');
  const c = tab.create('小满', '☀️');
  assert.equal(tab.list().length, 3);
  otherTab.set('session', { round: 4 });
  tab.select(b.id);
  assert.equal(tab.get('session'), null);
  tab.set('session', { round: 7 });
  assert.equal(otherTab.get('session').round, 4);
  tab.select(c.id);
  assert.equal(tab.get('session'), null);
  assert.equal(createStore(() => device).current().id, c.id);
});

test('a stale writer cannot overwrite a newer draft after another tab writes', () => {
  const device = browser();
  const first = createStore(() => device);
  first.create('禾', '🌱');
  const second = createStore(() => device);
  assert.equal(first.get('draft'), null);
  assert.equal(second.get('draft'), null);
  second.set('draft', 2);
  assert.throws(() => first.set('draft', 1), /另一页/);
  assert.equal(first.get('draft'), 2);
});

test('legacy data is claimed once and never assigned on creation', () => {
  const device = browser();
  device.setItem('number-forest-progress-v1', '{"arithmetic":{"completed":2}}');
  device.setItem('number-forest-companion-v1', 'songsong');
  const store = createStore(() => device);
  const a = store.create('小禾', '🌱');
  assert.equal(store.get('math.legacy'), null);
  assert.equal(store.hasLegacy(), true);
  assert.equal(store.claimLegacy(), true);
  assert.equal(store.claimLegacy(), true);
  store.create('小满', '☀️');
  assert.equal(store.claimLegacy(), false);
  assert.equal(store.get('math.legacy'), null);
  store.select(a.id);
  assert.equal(store.get('math.legacy').companion, 'songsong');
  assert.equal(device.getItem('number-forest-progress-v1'), '{"arithmetic":{"completed":2}}');
});

test('re-import restores one profile, refuses divergent snapshots and duplicates no grades', () => {
  const src = browser(), dest = browser();
  const a = createStore(() => src), b = createStore(() => dest);
  const p = a.create('小禾', '🌱');
  a.set('lesson', { completed: 2 });
  const saved = a.exportBackup();
  assert.equal(b.importBackup(saved).id, p.id);
  assert.equal(b.importBackup(saved).id, p.id);
  b.set('lesson', { completed: 3 });
  assert.throws(() => b.importBackup(saved), /不同进度/);
  assert.equal(b.get('lesson').completed, 3);
});

test('storage failure while creating or selecting cannot switch the active learner', () => {
  const device = browser(), store = createStore(() => device);
  store.create('小禾', '🌱');
  const p = store.create('小满', '☀️');
  const original = device.setItem;
  device.setItem = function (k, v) {
    if (k.endsWith('last-user')) throw new Error('QuotaExceeded');
    original(k, v);
  };
  assert.throws(() => store.create('新用户', '⭐'), /QuotaExceeded/);
  assert.equal(store.list().length, 2);
  assert.equal(store.current().id, p.id);
});

test('damaged legacy data never blocks choosing an existing learner', () => {
  const device = browser(), store = createStore(() => device);
  const a = store.create('小禾', '🌱');
  store.create('小满', '☀️');
  device.setItem('number-forest-progress-v1', '{"unfinished"');
  assert.equal(store.hasLegacy(), true);
  assert.throws(() => store.claimLegacy(), /无法读取/);
  assert.equal(store.select(a.id).id, a.id);
  assert.equal(device.getItem('number-forest-progress-v1'), '{"unfinished"');
});

test('changing an avatar preserves the learner ID and progress, including after reload', () => {
  const device = browser(), tab = createStore(() => device);
  const sibling = tab.create('小宁', '🍎');
  const learner = tab.create('小池', '🐟');
  tab.set('course.alphabet-a-d', { completed: 2 });
  const otherTab = createStore(() => device);
  assert.deepEqual(otherTab.current(), learner);

  const updated = tab.setAvatar('🐬');
  assert.deepEqual(updated, { ...learner, avatar: '🐬' });
  assert.deepEqual(otherTab.current(), updated);
  assert.deepEqual(createStore(() => device).current(), updated);
  assert.deepEqual(tab.get('course.alphabet-a-d'), { completed: 2 });
  assert.deepEqual(tab.list().find(profile => profile.id === sibling.id), sibling);

  assert.throws(() => tab.setAvatar(''));
  const put = device.setItem;
  device.setItem = () => { throw new Error('QuotaExceeded'); };
  assert.throws(() => tab.setAvatar('🐙'), /QuotaExceeded/);
  device.setItem = put;
  assert.deepEqual(tab.current(), updated);
});

test('reset clears math, Chinese and English for one learner and keeps personal choices', () => {
  const device = browser(), tab = createStore(() => device);
  const math = 'math.lesson.add', zh = 'course.hanzi-sun-moon', en = 'course.alphabet-a-d';
  const sibling = tab.create('小宁', '🍎');
  tab.set(en, { index: 6 });
  const learner = tab.create('小池', '🐟');
  tab.set('pal.chinese', 'momo');
  tab.set('math.companion', 'songsong');
  for (const key of [math, zh, en, 'math.reset']) tab.set(key, { index: 4 });

  tab.resetProgress();
  assert.deepEqual(tab.current(), learner);
  for (const key of [math, zh, en, 'math.reset']) {
    assert.equal(tab.get(key), null, key);
    assert.equal(createStore(() => device).get(key), null, key);
  }
  assert.equal(tab.get('pal.chinese'), 'momo');
  assert.equal(tab.get('math.companion'), 'songsong');
  tab.set(en, { index: 1 });
  tab.select(sibling.id);
  assert.deepEqual(tab.get(en), { index: 6 });
  tab.select(learner.id);
  assert.deepEqual(tab.get(en), { index: 1 });
});

test('a stale tab cannot restore a draft or remove a new round, even after repeated resets', () => {
  const device = browser(), owner = createStore(() => device), key = 'course.hanzi-seed-story';
  owner.create('小池', '🐟');
  owner.set(key, { scene: 3 });
  const stale = createStore(() => device);
  const pending = stale.get(key);
  for (let n = 1; n <= 2; n++) {
    owner.resetProgress();
    owner.set(key, { scene: n });
    assert.throws(() => stale.set(key, pending), /重置/);
    assert.throws(() => stale.remove(key), /重置/);
    assert.deepEqual(owner.get(key), { scene: n });
  }
  stale.acceptReset();
  assert.deepEqual(stale.get(key), { scene: 2 });
  stale.set(key, { scene: 4 });
  assert.deepEqual(owner.get(key), { scene: 4 });
});

test('reset leaves unclaimed legacy progress available and does not re-award a claimed snapshot', () => {
  const device = browser(), tab = createStore(() => device);
  const raw = '{"addition":{"completed":2}}';
  device.setItem('number-forest-progress-v1', raw);
  device.setItem('number-forest-companion-v1', 'songsong');
  const learner = tab.create('小池', '🐟');
  tab.resetProgress();
  assert.equal(tab.hasLegacy(), true);
  assert.equal(tab.claimLegacy(), true);
  assert.deepEqual(tab.get('math.legacy').records, JSON.parse(raw));
  assert.ok(tab.exportBackup().entries.some(([key]) => key === 'math.legacy'));

  tab.resetProgress();
  assert.equal(tab.get('math.legacy'), null);
  assert.equal(tab.hasLegacy(), false);
  assert.equal(device.getItem('number-forest-progress-v1'), raw);
  const sibling = tab.create('小宁', '🍎');
  assert.equal(tab.claimLegacy(), false);
  assert.equal(tab.get('math.legacy'), null);
  tab.select(learner.id);
  assert.equal(tab.get('math.legacy'), null);
  assert.equal(tab.list().length, 2);
  assert.notEqual(learner.id, sibling.id);
});

test('a failed reset changes no course and a cleanup error after reset cannot reveal retired records', () => {
  const device = browser(), tab = createStore(() => device);
  tab.create('小池', '🐟');
  const keys = ['math.lesson.clock', 'course.hanzi-sun-moon', 'course.alphabet-a-d'];
  for (const key of keys) tab.set(key, { completed: 1 });
  const before = tab.exportBackup();
  const put = device.setItem;
  device.setItem = () => { throw new Error('QuotaExceeded'); };
  assert.throws(() => tab.resetProgress(), /QuotaExceeded/);
  device.setItem = put;
  assert.deepEqual(tab.exportBackup(), before);
  const reopened = createStore(() => device);
  for (const key of keys) assert.deepEqual(reopened.get(key), { completed: 1 });

  device.removeItem = () => { throw new Error('CleanupFailed'); };
  tab.resetProgress();
  const after = createStore(() => device);
  for (const key of keys) assert.equal(after.get(key), null);
  assert.deepEqual(after.exportBackup().entries, []);
});

test('backup from a stale tab reflects the live post-reset generation and cannot revive a draft', () => {
  const device = browser(), tab = createStore(() => device);
  device.setItem('number-forest-progress-v1', '{"addition":{"completed":2}}');
  const learner = tab.create('小池', '🐟');
  tab.claimLegacy();
  const stale = createStore(() => device);
  tab.set('course.hanzi-sun-moon', { round: 1 });
  const old = stale.get('course.hanzi-sun-moon');
  tab.set('pal.english', 'paopao');
  device.removeItem = () => { throw new Error('CleanupFailed'); };
  tab.resetProgress();
  tab.set('course.alphabet-a-d', { round: 2 });
  const backup = stale.exportBackup();
  assert.deepEqual(backup.learner, learner);
  assert.deepEqual(Object.fromEntries(backup.entries), {
    'pal.english': 'paopao', 'course.alphabet-a-d': { round: 2 }
  });
  assert.throws(() => stale.set('course.hanzi-sun-moon', old), /重置/);

  const blankDevice = browser(), restored = createStore(() => blankDevice);
  restored.importBackup(backup);
  assert.deepEqual(restored.get('course.alphabet-a-d'), { round: 2 });
  assert.equal(restored.get('course.hanzi-sun-moon'), null);
  assert.equal(restored.get('math.legacy'), null);
  assert.equal(restored.get('pal.english'), 'paopao');
  assert.deepEqual(restored.importBackup(backup), learner);
});

test('reading bookmarks stay with the child across backup, reset and switching', () => {
  const device = browser(), store = createStore(() => device);
  const first = store.create('大宝','🌱');
  const key = 'reading.bay-little-boat';
  store.set(key,{page:2});
  const backup = store.exportBackup();
  const second = store.create('小宝','☀️');
  assert.equal(store.get(key), null);
  store.set(key,{page:0,finished:true});
  store.select(first.id);
  assert.equal(store.get(key).page,2);
  store.resetProgress();
  assert.equal(store.get(key),null);
  store.select(second.id);
  assert.equal(store.get(key).finished,true);
  const otherDevice = browser(), imported = createStore(() => otherDevice);
  imported.importBackup(backup);
  assert.equal(imported.get(key).page,2);
});

test('navigating between English and the park retains the learner selected in that tab', () => {
  const shared=browser(), tabA=browser(), tabB=browser();
  const first=createStore(()=>shared,()=>tabA);
  const a=first.create('A','🐿️');
  const second=createStore(()=>shared,()=>tabB);
  const b=second.create('B','🦊');
  const classroom=createStore(()=>shared,()=>tabA);
  assert.equal(classroom.current().id,a.id);
  classroom.set('course.english-roadmap.test',{draft:'my story'});
  assert.equal(second.get('course.english-roadmap.test'),null);
  assert.equal(createStore(()=>shared,()=>tabB).current().id,b.id);
  assert.deepEqual(createStore(()=>shared,()=>tabA).get('course.english-roadmap.test'),{draft:'my story'});
});

test('a restored classroom checks this tab for a child switch while siblings in other tabs remain independent', () => {
  const device=browser(), sameTab=browser(), separateTab=browser();
  const desk=createStore(()=>device,()=>sameTab);
  const robin=desk.create('Robin','🌱');
  const other=createStore(()=>device,()=>separateTab);
  const kai=other.create('Kai','🐬');
  assert.equal(desk.isTabOwner(robin.id),true);
  const picker=createStore(()=>device,()=>sameTab);
  picker.select(kai.id);
  assert.equal(desk.isTabOwner(robin.id),false);
  assert.equal(desk.isTabOwner(null),false);
  assert.equal(other.isTabOwner(kai.id),true);
});
