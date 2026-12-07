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
  for (const script of ['learners', 'core', 'lesson-stars', 'assessment', 'chapters/remainder', 'chapters/decimal', 'chapters/negative',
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
    assert.doesNotMatch(b.name + b.criteria + b.lessonTitle + b.glyph, /\p{Script=Han}/u);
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

test('a remote draft updates the suggested lesson without replacing catalogue controls', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  store.create('小池', '🐟');
  const id = 'hanzi-sun-moon';
  const toggle = new EventTarget();
  toggle.isConnected = true;
  let listings = 0, suggestions = 0;
  const include = dir.bindProgressFilter({querySelector:() => toggle}, () => { listings++; }, {
    subject:'chinese', courses:[{chapters:[{id}]}], onProgressChange:() => { suggestions++; }
  });
  assert.equal(include.finished('chinese', id), false);
  const key = store.storageKey('course.' + id);
  const record = {version:1, active:require('../src/language-lessons.js').newRound(id), history:[]};
  env.localStorage.setItem(key, JSON.stringify(record));
  dir.refreshProgress(key);
  assert.deepEqual([listings, suggestions], [0, 1]);
  dir.setParentMarked('english', 'alphabet-a-d', true);
  dir.refreshProgress(store.storageKey('course.alphabet-a-d'));
  assert.deepEqual([listings, suggestions], [0, 1]);
  env.localStorage.setItem(key, JSON.stringify({...record, active:null, history:[{firstCorrect:4, hinted:0, corrected:0}]}));
  dir.refreshProgress(key);
  assert.deepEqual([listings, suggestions], [1, 2]);
  assert.equal(include.finished('chinese', id), true);
});

test('a batch overrides earlier practice and yields to a new completed round without changing the evidence', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  store.create('小池', '🐟');
  const id = 'clock', other = 'bonds', recordKey = 'math.lesson.' + id;
  store.set(recordKey, {record:{sessions:2, firstCorrect:14}});
  dir.setParentStatuses('math', [id, other], 'unlearned');
  assert.equal(dir.parentMarkStatus('math', id), 'unlearned');
  assert.equal(dir.courseFinished('math', id), false);
  assert.equal(dir.parentMarked('math', id), false);
  assert.deepEqual(earnedIds(env), ['math:clock']);
  assert.equal(store.get(recordKey).record.firstCorrect, 14);
  store.set(recordKey, {record:{sessions:2, firstCorrect:17}});
  assert.equal(dir.courseFinished('math', id), false);
  store.set(recordKey, {record:{sessions:3, firstCorrect:19}});
  assert.equal(dir.courseFinished('math', id), true);
  assert.equal(dir.parentMarkStatus('math', id), null);
  assert.equal(dir.parentMarkStatus('math', other), 'unlearned');
  dir.setParentStatuses('math', [id], 'unlearned');
  assert.equal(dir.courseFinished('math', id), false);
  dir.setParentStatuses('math', [id, other], null);
  assert.equal(dir.parentMarkStatus('math', other), null);
  assert.equal(dir.courseFinished('math', id), true);
});

test('alphabet re-learning honors group coverage and a new round after the mark', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  store.create('小池', '🐟');
  const id = 'alphabet-a-d', key = 'course.' + id;
  const round = letterGroup => ({firstCorrect:4, corrected:0, hinted:0, letterGroup});
  const history = [round('ABCD')];
  const save = () => store.set(key, {version:1, active:null, history});
  save();
  dir.setParentStatuses('english', [id], 'unlearned');
  history.push(round('ABCD'));
  save();
  assert.equal(dir.courseFinished('english', id), false);
  history.push(...['EFGH','IJKL','MNOP','QRSTU','VWXYZ'].map(round));
  save();
  assert.equal(dir.courseFinished('english', id), true);
  dir.setParentStatuses('english', [id], 'unlearned');
  assert.equal(dir.courseFinished('english', id), false);
  history.push(round('QRSTU'));
  save();
  assert.equal(dir.parentMarkStatus('english', id), null);
  assert.equal(dir.courseFinished('english', id), true);
});

test('legacy booleans and their automatic overrides survive backup, import and failed batch writes', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  store.create('小池', '🐟');
  const a = 'hanzi-sun-moon', b = 'hanzi-living-words';
  store.set(store.parentMarkKey('chinese', a), true);
  store.set('course.' + b, {version:1, active:null, history:[{firstCorrect:8, corrected:0, hinted:0}]});
  const old = park();
  old.ForestLearners.importBackup(store.exportBackup());
  assert.equal(old.ParkDirectory.parentMarkStatus('chinese', a), 'learned');
  let writes = 0;
  const put = env.localStorage.setItem;
  env.localStorage.setItem = (key, value) => { writes++; put(key, value); };
  dir.setParentStatuses('chinese', [a,b,a], 'unlearned');
  assert.equal(writes, 1);
  const saved = store.exportBackup();
  env.localStorage.setItem = () => { throw Error('QuotaExceeded'); };
  assert.throws(() => dir.setParentStatuses('chinese', [a,b], 'learned'), /QuotaExceeded/);
  assert.deepEqual(store.exportBackup(), saved);
  const restored = park();
  restored.ForestLearners.importBackup(saved);
  for (const id of [a,b]) assert.equal(restored.ParkDirectory.parentMarkStatus('chinese', id), 'unlearned');
  restored.ParkDirectory.setParentStatuses('chinese', [a,b], null);
  assert.equal(restored.ParkDirectory.courseFinished('chinese', a), false);
  assert.equal(restored.ParkDirectory.courseFinished('chinese', b), true);
  const copied = park();
  copied.ForestLearners.importBackup(restored.ForestLearners.exportBackup());
  assert.equal(copied.ParkDirectory.parentMarkStatus('chinese', a), null);
});

test('overlapping writes from two tabs preserve both batches and a later explicit change wins', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  store.create('小池', '🐟');
  const other = park(env.localStorage).ParkDirectory;
  const a = 'bonds', b = 'clock', c = 'arithmetic';
  const put = env.localStorage.setItem;
  // The second window writes after the first has read the current revision and before its commit.
  env.localStorage.setItem = (key, value) => {
    env.localStorage.setItem = put;
    other.setParentStatuses('math', [b, c], 'unlearned');
    put(key, value);
  };
  dir.setParentStatuses('math', [a, b], 'learned');
  for (const tab of [dir, other]) {
    assert.equal(tab.parentMarkStatus('math', a), 'learned');
    assert.equal(tab.parentMarkStatus('math', c), 'unlearned');
  }
  assert.equal(dir.parentMarkStatus('math', b), other.parentMarkStatus('math', b));
  other.setParentStatuses('math', [b], null);
  assert.equal(dir.parentMarkStatus('math', b), null);
  assert.equal(dir.parentMarkStatus('math', a), 'learned');
  assert.equal(dir.parentMarkStatus('math', c), 'unlearned');
});

test('card reads reuse the subject index and refresh it on events even when storage size is unchanged', () => {
  const env = park(), store = env.ForestLearners, dir = env.ParkDirectory;
  store.create('小池', '🐟');
  const other = park(env.localStorage);
  dir.setParentStatuses('chinese', ['hanzi-sun-moon'], 'learned');
  env.localStorage.setItem('unrelated', 'temporary value');
  let scans = 0;
  const listKey = env.localStorage.key;
  env.localStorage.key = i => { scans++; return listKey(i); };
  assert.equal(dir.parentMarkStatus('chinese', 'hanzi-sun-moon'), 'learned');
  const firstScan = scans;
  for (let i = 0; i < 30; i++) dir.parentMarkStatus('chinese', 'hanzi-living-words');
  assert.equal(scans, firstScan);

  let changed;
  const put = env.localStorage.setItem;
  env.localStorage.setItem = (key, value) => { changed = key; put(key, value); };
  other.ParkDirectory.setParentStatuses('chinese', ['hanzi-living-words'], 'learned');
  env.localStorage.removeItem('unrelated');
  dir.refreshProgress(changed);
  assert.equal(dir.parentMarkStatus('chinese', 'hanzi-living-words'), 'learned');
});

test('roadmap course awards follow the learner and keep Letter Bay’s first lesson local to that park', () => {
  const env = park(), learners = env.ForestLearners, medals = env.ParkBadges;
  vm.runInContext(fs.readFileSync(path.join(root,'src/english-directory.js'),'utf8'), env);
  const first = learners.create('甲', '🐻');
  const preschool = 'en-tiny-table', primary = 'en-garden-shed';
  const key = id => 'course.english-roadmap.'+id;
  const items = Array.from(medals.collection('en'));
  assert.equal(new Set(items.map(item=>item.id)).size, items.length);
  for (const course of env.EnglishCourseDirectory) {
    const item = items.find(b=>b.courseId===course.id);
    assert.ok(item && item.name.includes(course.title) && item.criteria.includes(course.title));
    assert.equal(item.lessonTitle, course.title);
    assert.doesNotMatch(item.name + item.criteria, /\p{Script=Han}/u);
    assert.equal(item.image,'assets/languages/badge-bay.webp');
    assert.deepEqual(medals.badge('english',course.id,'en').name, item.name);
  }
  assert.match(medals.badge('english',primary,'en-GB').name, /Grade 1/);
  assert.match(medals.badge('english',preschool,'zh').name, /小班/);
  // The older preschool player's pre-en-* keys are outside the roadmap's award registry.
  assert.ok(!env.EnglishCourseDirectory.some(course=>course.id.startsWith('pre-en-')));
  learners.set(key(preschool), {completed:false, last:1});
  learners.set(key(primary), {completed:true});
  assert.deepEqual(earnedIds(env), ['english:'+primary]);
  learners.set(key(preschool), {completed:true});
  assert.deepEqual(earnedIds(env), ['english:'+primary,'english:'+preschool,'english:first-lesson'].sort());
  learners.set(key(primary), {completed:false, previouslyCompleted:true});
  assert.equal(medals.courseCompleted('english',primary), true);
  learners.create('乙', '🐱');
  assert.deepEqual(earnedIds(env), []);
  learners.select(first.id);
  assert.equal(medals.courseCompleted('english',preschool), true);
  assert.equal(medals.courseCompleted('english',primary), true);
});

test('English classroom manual marks follow completions and isolate short partner activities', () => {
  const env=park(), learners=env.ForestLearners, directory=env.ParkDirectory;
  vm.runInContext(fs.readFileSync(path.join(root,'src/english-directory.js'),'utf8'),env);
  learners.create('小读者','🌱');
  const normal='en-garden-shed', short='partner-pre-en-17';
  const record=(id,value)=>learners.set('course.english-roadmap.'+id,value);
  record(normal,{completed:true}); // Existing classroom record from before completion counters.
  assert.equal(directory.courseFinished('english',normal),true);
  directory.setParentStatuses('english',[normal,short],'unlearned');
  assert.equal(directory.courseFinished('english',normal),false);
  record(normal,{completed:true,completionCount:2});
  assert.equal(directory.courseFinished('english',normal),true);
  assert.equal(directory.courseFinished('english',short),false);
  record('pre-en-17',{completed:true,completionCount:1});
  assert.equal(directory.courseFinished('english',short),true);
  assert.equal(learners.parentMark('english','pre-en-17'),null);
});

test('original chapter and language awards survive a failed replay, with legacy scores shown only when known', () => {
  const env=park(), store=env.ForestLearners;
  store.create('星星','🌱');
  store.set('math.lesson.bonds',{record:{sessions:2}});
  let math=env.ForestMath.record('bonds');
  assert.equal(math.passedRounds,2);
  assert.equal(math.bestStars,null);
  assert.equal(math.lastStars,null);
  store.set('math.lesson.bonds',{record:{sessions:4,passedRounds:1,lastStars:0,bestStars:2}});
  math=env.ForestMath.record('bonds');
  assert.equal(math.sessions,4);
  assert.equal(math.passedRounds,1);
  assert.equal(math.lastStars,0);
  assert.equal(math.bestStars,2);
  assert.equal(env.ParkBadges.courseRounds('math','bonds'),1);
  const id='alphabet-a-d';
  function grade(firstCorrect,finishedAt) {return {firstCorrect,corrected:0,hinted:0,finishedAt};}
  function history(rows) {store.set('course.'+id,{version:1,active:null,history:rows});}
  const failed={...grade(4,2),stars:0};
  history([failed]);
  assert.equal(env.ParkBadges.courseCompleted('english',id),false);
  history([grade(1,1),{...grade(8,2),stars:2},{...failed,finishedAt:3}]);
  let summary=env.ForestLanguages.summary('english',id);
  assert.equal(summary.rounds,3);
  assert.equal(summary.passedRounds,2);
  assert.equal(summary.bestStars,2);
  assert.equal(summary.lastStars,0);
  assert.equal(env.ParkBadges.courseRounds('english',id),2);
  history([{...grade(3,1),evidence:[{first:true}]}]);
  summary=env.ForestLanguages.summary('english',id);
  assert.equal(summary.bestStars,null);
  assert.equal(summary.lastStars,null);
  assert.equal(summary.passedRounds,1);
});
