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
