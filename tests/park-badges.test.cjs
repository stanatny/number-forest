const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

// Load the production record readers, without visiting a subject or rendering a lesson.
function park(sharedStorage) {
  const values = new Map();
  const storage = sharedStorage || {
    get length() { return values.size; },
    key(i) { return [...values.keys()][i] ?? null; },
    getItem(k) { return values.get(k) ?? null; },
    setItem(k, v) { values.set(k, String(v)); },
    removeItem(k) { values.delete(k); }
  };
  const main = {addEventListener() {}};
  const env = vm.createContext({localStorage: storage, document: {getElementById: () => main, addEventListener() {}},
    setInterval() {}, addEventListener() {}});
  env.window = env;
  for (const script of ['learners', 'core', 'assessment', 'chapters/remainder', 'chapters/decimal', 'chapters/negative',
    'chapters/negative-operations', 'chapters/parity', 'park-badges', 'subject-directory', 'app', 'language-lessons']) {
    vm.runInContext(fs.readFileSync(path.join(root, 'src', script + '.js'), 'utf8'), env, {filename: script + '.js'});
  }
  return env;
}
const earnedIds = env => Array.from(env.ParkBadges.collection()).filter(badge => badge.earned).map(badge => badge.id).sort();

test('every playable course has its own illustrated badge, with stable IDs across both album languages', () => {
  const env = park();
  const zh = Array.from(env.ParkBadges.collection()), en = Array.from(env.ParkBadges.collection('en-GB'));
  const courses = [...Array.from(env.NumberForestCore.chapters, c => c.id), ...Array.from(env.ForestLanguages.courses(), c => c.id)];
  assert.deepEqual(zh.filter(b => b.courseId).map(b => b.courseId).sort(), courses.sort());
  assert.equal(zh.filter(b => !b.courseId).length, 2);
  assert.deepEqual(zh.map(b => b.id), en.map(b => b.id));
  assert.equal(new Set(zh.map(b => b.image)).size, zh.length);
  for (const b of en) {
    assert.doesNotMatch(b.name + b.criteria, /\p{Script=Han}/u);
    assert.ok(fs.statSync(path.join(root, b.image)).isFile(), b.image);
    const ceremony = env.ParkBadges.awardStage(b, 'New badge', b.criteria);
    assert.ok(ceremony.includes(b.image) && ceremony.includes('badge-back') && ceremony.includes(b.name));
    assert.ok(ceremony.includes(b.subject === 'math' ? 'assets/badges/forest/reverse.webp' : 'assets/badges/reverse.svg'));
  }
  assert.deepEqual(earnedIds(env), []);
});

test('legacy claim, replays, profile switch, import and reset are reflected without opening a course', () => {
  const env = park(), store = env.ForestLearners;
  env.localStorage.setItem('number-forest-progress-v1', JSON.stringify({bonds: {sessions: 2}, clock: {completed: 3}}));
  const first = store.create('果果', '🌱');
  assert.deepEqual(earnedIds(env), []);
  store.claimLegacy();
  assert.deepEqual(earnedIds(env), ['math:bonds']);
  const score = {firstCorrect: 0, corrected: 3, hinted: 5};
  store.set('course.hanzi-sun-moon', {version: 1, active: null, history: [score, score]});
  store.set('course.alphabet-a-d', {version: 1, active: null, history: [score]});
  const expected = ['chinese:first-lesson','chinese:hanzi-sun-moon','english:alphabet-a-d','english:first-lesson','math:bonds'];
  const size = env.localStorage.length;
  assert.deepEqual(earnedIds(env), expected);
  assert.equal(env.localStorage.length, size);
  const backup = store.exportBackup();
  const other = park();
  other.ForestLearners.importBackup(backup);
  assert.deepEqual(earnedIds(other), expected);
  store.create('栗子', '🌻');
  assert.deepEqual(earnedIds(env), []);
  store.select(first.id);
  assert.deepEqual(earnedIds(env), expected);
  store.set('math.reset', {id: 'second-math-generation', skipLegacy: true});
  assert.deepEqual(earnedIds(env), expected.filter(id => !id.startsWith('math:')));
  store.resetProgress();
  assert.deepEqual(earnedIds(env), []);
});

test('a newly registered math chapter keeps a collectible default award until artwork is added', () => {
  const env = park();
  env.NumberForestCore.registerChapter({id: 'test-maths', title: '图形迷宫', generator: () => ({})});
  const badge = env.ParkBadges.badge('math', 'test-maths');
  assert.equal(badge.name, '森林发现');
  assert.match(badge.criteria, /图形迷宫/);
  assert.ok(fs.existsSync(path.join(root, badge.image)));
  const stage = env.ParkBadges.awardStage(badge, '获得徽章', '十个任务已完成');
  assert.ok(stage.includes(badge.image));
  assert.equal(env.ParkBadges.collection().find(b => b.id === badge.id).earned, false);
  env.ForestLearners.create('圆圆', '⭐');
  env.ForestLearners.set('math.lesson.test-maths', {record: {sessions: 1}});
  assert.deepEqual(earnedIds(env), [badge.id]);
});

test('the unfinished filter uses full rounds across subjects and remembers only the active learner’s choice', () => {
  const env = park(), store = env.ForestLearners;
  function openFilter() {
    const toggle = new EventTarget();
    const visible = env.ParkDirectory.bindProgressFilter({querySelector: () => toggle}, () => {});
    return {visible, toggle, enable() { toggle.checked = true; toggle.dispatchEvent(new Event('change')); }};
  }
  const guest = openFilter();
  guest.enable();
  assert.equal(guest.visible('english', 'alphabet-a-d'), true);

  const first = store.create('小溪', '🌱');
  env.localStorage.setItem('number-forest-progress-v1', JSON.stringify({clock:{completed:10,sessions:1}, bonds:{completed:3}}));
  store.claimLegacy();
  const history = [{firstCorrect:0, corrected:0, hinted:0}];
  store.set('course.hanzi-sun-moon', {version:1, active:null, history});
  store.set('course.alphabet-a-d', {version:1, active:null, history});
  const maths = openFilter();
  assert.equal(maths.toggle.checked, false);
  assert.equal(maths.visible('math', 'clock'), true);
  maths.enable();
  assert.equal(maths.visible('math', 'clock'), false);
  assert.equal(maths.visible('math', 'bonds'), true);
  const languages = openFilter();
  assert.equal(languages.toggle.checked, true);
  assert.equal(languages.visible('chinese', 'hanzi-sun-moon'), false);
  assert.equal(languages.visible('english', 'alphabet-a-d'), true, 'the original A–D round completes only the first group');
  assert.equal(env.ParkBadges.courseCompleted('english','alphabet-a-d'), true, 'keep the original badge');
  const groups = ['ABCD','EFGH','IJKL','MNOP','QRSTU','VWXYZ'];
  store.set('course.alphabet-a-d', {version:1, active:null, history:groups.map(letterGroup => ({...history[0],letterGroup}))});
  assert.equal(openFilter().visible('english','alphabet-a-d'), false, 'all six groups have been completed');

  store.create('小雨', '🌻');
  const other = openFilter();
  assert.equal(other.toggle.checked, false);
  other.enable();
  assert.equal(other.visible('english', 'alphabet-a-d'), true);
  store.select(first.id);
  assert.equal(openFilter().visible('chinese', 'hanzi-sun-moon'), false);
  store.resetProgress();
  assert.equal(openFilter().visible('chinese', 'hanzi-sun-moon'), true);
  assert.equal(openFilter().visible('math', 'clock'), true);
});

test('an open unfinished filter follows other tabs for this learner and retains its search controls', () => {
  const env = park(), store = env.ForestLearners;
  const first = store.create('哥哥', '🦊');
  const other = store.create('妹妹', '🐳');
  const otherKey = store.storageKey('course.hanzi-sun-moon');
  store.select(first.id);
  const toggle = new EventTarget();
  toggle.isConnected = true;
  let renders = 0;
  const include = env.ParkDirectory.bindProgressFilter({querySelector: () => toggle}, () => { renders++; });
  toggle.checked = true;
  toggle.dispatchEvent(new Event('change'));
  const lesson = 'hanzi-sun-moon';
  assert.equal(include('chinese', lesson), true);
  const key = store.storageKey('course.' + lesson);
  const active = {version:1,active:require('../src/language-lessons.js').newRound(lesson),history:[]};
  env.localStorage.setItem(key, JSON.stringify(active));
  env.ParkDirectory.refreshProgress(key);
  assert.equal(renders, 1, 'answering in the other tab is not completion');
  env.localStorage.setItem(key, JSON.stringify({...active,active:null,history:[{firstCorrect:5,corrected:0,hinted:0}]}));
  env.ParkDirectory.refreshProgress(otherKey);
  assert.equal(renders, 1, 'a sibling’s event must not refresh the list');
  env.ParkDirectory.refreshProgress(key);
  assert.equal(renders, 2);
  assert.equal(include('chinese', lesson), false);
  assert.equal(toggle.checked, true);
  const mathKey = store.storageKey('math.lesson.clock');
  env.localStorage.setItem(mathKey, JSON.stringify({record:{sessions:1}}));
  assert.equal(include('math', 'clock'), false);
  const resetKey = store.storageKey('math.reset');
  env.localStorage.setItem(resetKey, JSON.stringify({id:'new-maths',skipLegacy:true}));
  env.ParkDirectory.refreshProgress(resetKey);
  assert.equal(include('math', 'clock'), true);
  assert.equal(include('chinese', lesson), false);
  toggle.isConnected = false;
  env.localStorage.removeItem(key);
  env.ParkDirectory.refreshProgress(key);
  assert.equal(renders, 3, 'a former screen must not repaint after navigation');
  assert.notEqual(other.id, first.id);
});

test('a parent mark changes catalogue learning status while preserving the round, group history and awards', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  const lesson = 'alphabet-a-d';
  assert.equal(dir.parentMarked('english', lesson), false);
  assert.equal(dir.courseFinished('english', lesson), false);
  assert.throws(() => dir.setParentMarked('english', lesson, true), /用户/);
  assert.equal(env.localStorage.length, 0);
  store.create('小池', '🐟');
  const round = require('../src/language-lessons.js').newRound(lesson);
  const key = 'course.' + lesson;
  store.set(key, {version:1, active:round, history:[]});
  const draft = env.localStorage.getItem(store.storageKey(key));
  dir.setParentMarked('english', lesson, true);
  assert.equal(dir.parentMarked('english', lesson), true);
  assert.equal(dir.parentMarked('chinese', lesson), false);
  assert.equal(dir.courseFinished('english', lesson), true);
  assert.equal(env.localStorage.getItem(store.storageKey(key)), draft);
  assert.equal(env.ForestLanguages.letterGroupProgress().completed, 0);
  assert.deepEqual(earnedIds(env), []);
  dir.setParentMarked('english', lesson, false);
  assert.equal(dir.courseFinished('english', lesson), false);
  assert.equal(env.localStorage.getItem(store.storageKey(key)), draft);

  dir.setParentMarked('chinese', 'hanzi-sun-moon', true);
  store.set('course.hanzi-sun-moon', {version:1, active:null, history:[{firstCorrect:3, hinted:2, corrected:1}]});
  dir.setParentMarked('chinese', 'hanzi-sun-moon', false);
  assert.equal(dir.courseFinished('chinese', 'hanzi-sun-moon'), true);
  assert.deepEqual(earnedIds(env), ['chinese:first-lesson','chinese:hanzi-sun-moon']);
});

test('marks follow their learner through backup, mathematics-only reset and full reset', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  const a = store.create('小池', '🐟');
  dir.setParentMarked('math', 'clock', true);
  dir.setParentMarked('english', 'alphabet-a-d', true);
  const b = store.create('小溪', '🍃');
  assert.equal(dir.parentMarked('math', 'clock'), false);
  dir.setParentMarked('math', 'bonds', true);
  store.select(a.id);

  const restored = park();
  restored.ForestLearners.importBackup(store.exportBackup());
  assert.equal(restored.ParkDirectory.parentMarked('math', 'clock'), true);
  assert.equal(restored.ParkDirectory.parentMarked('english', 'alphabet-a-d'), true);
  assert.deepEqual(earnedIds(restored), []);

  store.set('math.reset', {id:'new-generation'});
  assert.equal(dir.parentMarked('math', 'clock'), false);
  assert.equal(dir.parentMarked('english', 'alphabet-a-d'), true);
  assert.equal(store.exportBackup().entries.some(([key]) => key.startsWith('parent-mark.math.')), false);
  dir.setParentMarked('math', 'clock', true);
  assert.equal(dir.parentMarked('math', 'clock'), true);
  store.resetProgress();
  assert.equal(dir.parentMarked('math', 'clock'), false);
  assert.equal(dir.parentMarked('english', 'alphabet-a-d'), false);
  assert.equal(store.exportBackup().entries.length, 0);
  store.select(b.id);
  assert.equal(dir.parentMarked('math', 'bonds'), true);
});

test('mark changes refresh a catalogue in either filter state, including changes from another tab', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  const learner = store.create('小池', '🐟');
  const other = park(env.localStorage);
  const toggle = new EventTarget();
  toggle.isConnected = true;
  let changed = 0;
  const include = dir.bindProgressFilter({querySelector: () => toggle}, () => { changed++; });
  const lesson = 'hanzi-sun-moon';
  const key = store.storageKey(store.parentMarkKey('chinese', lesson));
  dir.setParentMarked('chinese', lesson, true);
  assert.equal(changed, 1);
  assert.equal(include('chinese', lesson), true);
  assert.equal(other.ParkDirectory.parentMarked('chinese', lesson), true);
  other.ParkDirectory.setParentMarked('chinese', lesson, false);
  dir.refreshProgress(key);
  assert.equal(changed, 2);
  assert.equal(dir.parentMarked('chinese', lesson), false);
  toggle.checked = true;
  toggle.dispatchEvent(new Event('change'));
  assert.equal(include('chinese', lesson), true);
  other.ParkDirectory.setParentMarked('chinese', lesson, true);
  dir.refreshProgress(key);
  assert.equal(include('chinese', lesson), false);
  dir.setParentMarked('chinese', lesson, false);
  assert.equal(include('chinese', lesson), true);
  assert.equal(changed, 5);

  other.ForestLearners.create('小溪', '🍃');
  other.ParkDirectory.setParentMarked('chinese', lesson, true);
  dir.refreshProgress(other.ForestLearners.storageKey(other.ForestLearners.parentMarkKey('chinese', lesson)));
  assert.equal(changed, 5);
  assert.equal(store.current().id, learner.id);
  assert.equal(include('chinese', lesson), true);
  env.localStorage.setItem = () => { throw new Error('QuotaExceeded'); };
  assert.throws(() => dir.setParentMarked('chinese', lesson, true), /QuotaExceeded/);
  assert.equal(changed, 5);
  assert.equal(dir.parentMarked('chinese', lesson), false);
});
