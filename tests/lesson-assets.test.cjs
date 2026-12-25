'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {enumerateCorpus, normalizeText} = require('../scripts/voice-corpus.cjs');

global.window = global.self = global;
for (const file of [
  'src/core', 'src/chapters/decimal', 'src/chapters/negative', 'src/chapters/negative-operations',
  'src/chapters/parity', 'src/chapters/remainder', 'assets/chapters/manifest', 'assets/companion/manifest',
  'assets/companion/voice/manifest', 'assets/voice/manifest', 'assets/narration/voice/manifest',
  'assets/remainder/voice/manifest', 'assets/preschool/voice-index', 'assets/image-cache', 'assets/audio-cache',
  'src/bridge-math', 'src/bridge-math-challenge', 'src/bridge-challenge-art', 'src/bridge-math-choices',
  'src/bridge-math-board', 'src/bridge-chinese', 'src/bridge-english', 'src/bridge-words',
  'src/bridge-calculation', 'src/bridge-hanzi', 'src/bridge-bay-bank', 'src/bridge-literacy',
  'src/preschool-math', 'src/preschool-chinese', 'src/preschool-english', 'src/preschool',
  'src/preschool-interact', 'src/preschool-forest-chart', 'src/preschool-forest-activities',
  'src/preschool-math-tools', 'src/preschool-bay-activities', 'src/preschool-oasis-activities', 'src/lesson-assets'
]) require('../' + file + '.js');
global.ParkBadges = require('../src/park-badges.js')(global);
const languages = require('../src/language-lessons.js');
const inventory = new Set([
  ...Object.keys(NUMBER_FOREST_IMAGES), ...Object.keys(NUMBER_FOREST_AUDIO),
  ...require('../assets/preschool/audio-inventory.json'),
  ...Object.keys(require('../assets/math-audio-cache.json')),
  ...Object.keys(require('../assets/languages/letter-audio-cache.json'))
]);
const mapFile = id => 'assets/preschool/voice-packs/' + PreschoolVoicePacks[id] + '.js';
const loaded = [];
global.NumberForestCache = {
  async loadLessonSpeech(id) {
    loaded.push(id);
    require('../' + mapFile(id));
  }
};

async function plan(subject, id) {
  const paths = await LessonAssets.paths(subject, id);
  const files = new Set(paths);
  assert.equal(files.size, paths.length, id);
  for (const file of files) assert.ok(inventory.has(file), id + ' uncacheable ' + file);
  assert.ok(files.has('assets/music/' + subject + '.mp3'));
  assert.ok(files.has(ParkBadges.badge(subject, id).image));
  if (subject === 'math') {
    for (const table of Object.values(NumberForestCharacterVoiceById)) {
      for (const clip of Object.values(table)) assert.ok(files.has(clip), id + ' ' + clip);
    }
  } else {
    for (const pal of languages.lessons[subject].companions) {
      for (const key of ['greeting','retry','correct','finish']) {
        assert.ok(files.has('assets/languages/voice/' + pal.id + '-' + key + '.mp3'));
      }
    }
  }
  return files;
}

const media = text => text.match(/assets\/[\w/-]+\.(?:webp|svg|png|mp3)/g) || [];
test('every preschool download includes the exact lesson map, recordings, saved editions and rendered materials', async () => {
  assert.equal(Preschool.list().length, Object.keys(PreschoolVoicePacks).length);
  for (const course of Preschool.list()) {
    const {id,subject} = course;
    const before = loaded.length;
    const files = await plan(subject,id);
    assert.ok(files.has('assets/parks/preschool.webp') && files.has(Preschool.scenery[subject]),id);
    for (const pal of (subject === 'math' ? Object.keys(NumberForestCharacterVoiceById) :
      languages.lessons[subject].companions.map(p => p.id))) {
      assert.ok(files.has('assets/companions-gallery/' + pal + '.webp'),id);
    }
    assert.deepEqual(loaded.slice(before), [id]);
    assert.deepEqual([...files].filter(p => p.endsWith('.js')), [mapFile(id)]);
    const recordings = media(fs.readFileSync(path.join(__dirname,'..',mapFile(id)), 'utf8'));
    const direct = media(JSON.stringify(course));
    for (const file of direct) assert.ok(files.has(file), id + ' missing ' + file);
    // The real scripts progressively merge every loaded table into one global.
    // Check the set in both directions to catch leakage from previous downloads.
    const isSpeech = p => p.startsWith('assets/preschool/') && p.endsWith('.mp3');
    assert.deepEqual(new Set([...files].filter(isSpeech)), new Set([...recordings,...direct].filter(isSpeech)), id);

    const check = html => {
      for (const file of media(html)) assert.ok(files.has(file), id + ' missing ' + file);
    };
    if (subject === 'math') {
      if (course.bridge) check(BridgeMathBoard.cover(course.coverIndex ?? course.order));
      else check(PreschoolMathTools.render(course));
    }
    for (const q of [...course.pages, ...course.questions]) {
      const answer = {draft:null, checked:null, selections:[], order:q.options?.map((_,i) => i)};
      if (q.board) check(BridgeMathBoard.render(q, answer));
      if (q.forest) check(PreschoolForestActivities.render(q, answer));
      if (q.bay) check(PreschoolBayActivities.render(course, q, answer, false));
      if (q.oasisReading) check(PreschoolOasisActivities.readingChoices(q, answer, false));
      if (course.bridge && subject === 'math') {
        for (const file of BridgeMathChoices.assets(q)) assert.ok(files.has(file), id + ' missing ' + file);
      }
    }
  }
});

test('grade one packs include both school portraits and only the current lesson art and narration', async () => {
  const primary = require('../src/primary-foundations.js');
  require('../src/primary-voice.js');
  assert.equal(primary.courses.length,48);
  for (const course of primary.courses) {
    const {id,subject,cover,thumbnail,questions} = course;
    const files = await plan(subject,id);
    const expectedArt = new Set([
      cover, thumbnail, ...primary.worlds[subject].pals.map(([pal]) => primary.portrait(pal)),
      'assets/english-roadmap/primary-school-map.webp', 'assets/english-roadmap/primary-school-map-mobile.webp',
      'assets/storybook/acorn.webp', ParkBadges.badge(subject,id).image,
      subject === 'math' ? 'assets/badges/forest/reverse.webp' : 'assets/badges/reverse.svg'
    ]);
    assert.deepEqual(new Set([...files].filter(p => /\.(webp|svg|png)$/.test(p))),expectedArt,id);
    assert.ok(!files.has(Preschool.scenery[subject]) && !files.has('assets/parks/preschool.webp'),id);
    assert.ok(![...files].some(p => /^assets\/(preschool|companions-gallery|languages\/companions)\//.test(p)),id);
    const lines = [course.model,course.transfer,...questions.flatMap(q => [q.prompt,q.listen,q.why])].filter(Boolean);
    const recordings = new Set(lines.flatMap(line => PrimaryVoice[line]));
    assert.deepEqual(new Set([...files].filter(p => p.startsWith('assets/primary/'))),recordings,id);
  }
  await assert.rejects(LessonAssets.paths('chinese','autumn-math-01'),/Unknown lesson/);
});

test('unknown courses, wrong subjects and missing recordings cannot produce a ready download', async () => {
  const before = loaded.length;
  await assert.rejects(LessonAssets.paths('ai','ai-13'));
  await assert.rejects(LessonAssets.paths('math','bridge-en-01'));
  await assert.rejects(LessonAssets.paths('chinese','alphabet-signs'));
  assert.equal(loaded.length, before);
  const course = Preschool.get('bridge-en-01');
  const text = [...Preschool.voiceLines(course)][0];
  await plan(course.subject,course.id);
  const saved = PreschoolAudio.paopao[text];
  delete PreschoolAudio.paopao[text];
  try {
    await assert.rejects(LessonAssets.paths(course.subject,course.id), /Missing lesson recording/);
  } finally {
    PreschoolAudio.paopao[text] = saved;
  }
});

test('all six original language lessons include both companions, every letter group and answer explanations', async () => {
  for (const lesson of languages.coursesById.values()) {
    const files = await plan(lesson.subjectId,lesson.id);
    for (const pal of lesson.companions) {
      const clips = (keys,character) => languages.lessonClips(lesson.subjectId,pal.id,keys,character);
      const replies = clips(['hint-' + lesson.mode, 'greeting', 'retry', 'correct', 'finish'],true);
      const groups = lesson.mode === 'pair' ? languages.letterGroups : [undefined];
      for (const group of groups) for (const seed of [0,0.3,0.6,0.9]) {
        for (const task of languages.tasksFor(lesson.id, () => seed, group)) {
          const keys = [...languages.questionClips(task), ...languages.explainClips(lesson,task.target,task)];
          for (const clip of [...replies,...clips(keys)]) assert.ok(files.has(clip.url), lesson.id + ' ' + clip.url);
        }
      }
    }
  }
});

test('each classic maths chapter covers its own complete generated narration and method hints', async () => {
  const {counts,common,guidance} = enumerateCorpus();
  const guides = {bonds:[0,5,6], arithmetic:[1,2,3,4], groups:[7,8,9], sharing:[10,11], clock:[12,13]};
  for (const [index, {chapter,uniquePrompts}] of counts.chapters.entries()) {
    const files = await plan('math',chapter);
    // The original generators draw at most two integers with at most 21
    // choices each. Verify exhaustiveness against the independent corpus.
    const prompts = new Set();
    for (let round=0; round<10; round++) for (let i=0; i<21; i++) for (let j=0; j<21; j++) {
      const values = [i/21,j/21];
      prompts.add(NumberForestCore.createTask(chapter, {round,random:() => values.shift()}).prompt);
    }
    assert.equal(prompts.size, uniquePrompts, chapter);
    const lines = [...prompts, ...common.slice(0,4), common[4+index], ...guides[chapter].map(i => guidance[i])];
    const expected = new Set(lines.map(text => NumberForestVoiceClips[normalizeText(text)]));
    assert.deepEqual(new Set([...files].filter(p => p.startsWith('assets/voice/'))), expected, chapter);
  }
  for (const script of ['practice','remainder']) {
    const {rows} = require('../scripts/' + script + '-voice-corpus.cjs').enumerateCorpus();
    const clips = script === 'practice' ? NumberForestNarrationClips : NumberForestRemainderVoiceClips;
    for (const id of new Set(rows.flatMap(row => row.chapters))) {
      const files = await plan('math',id);
      const expected = new Set(rows.filter(row => row.chapters.includes(id)).map(row => clips[row.key]));
      const actual = new Set([...files].filter(p => /^assets\/(narration|remainder)\/voice\//.test(p)));
      assert.deepEqual(actual, expected, id);
    }
  }
});

test('the page holds three voice maps, keeps shared lines and the playing lesson, and reloads evicted maps', async () => {
  const vm = require('node:vm');
  const pending = new Map();
  const location = new URL('file:///games/index.html');
  const page = vm.createContext({
    URL, Event, location, navigator:{}, dispatchEvent() {}, Preschool, PreschoolVoicePacks,
    document:{
      currentScript:{src:new URL('src/cache.js', location).href},
      createElement:() => ({remove() {}}),
      head:{append(tag) { pending.set(tag.src, tag); }}
    }
  });
  page.window = page;
  const run = file => vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),page);
  run('src/cache.js');
  run('src/lesson-assets.js');
  const cache = page.NumberForestCache;
  function finish(id, success = true) {
    const url = new URL(mapFile(id), location).href;
    const tag = pending.get(url);
    assert.ok(tag, 'expected a new script for ' + id);
    pending.delete(url);
    if (!success) return tag.onerror();
    run(mapFile(id));
    tag.onload();
  }
  function load(id) {
    const request = cache.loadLessonSpeech(id);
    finish(id);
    return request;
  }
  const first = cache.loadLessonSpeech('bridge-en-01');
  assert.equal(first, cache.loadLessonSpeech('bridge-en-01'));
  finish('bridge-en-01', false);
  await assert.rejects(first, /unavailable/);
  const old = await load('bridge-en-01');
  const shared = await load('bridge-en-04');
  const held = await load('pre-zh-01');
  const recent = await load('bridge-en-02');
  function check(...tables) {
    for (const speaker of ['teacher','fanfan','paopao']) {
      const expected = Object.assign({}, ...tables.map(table => table[speaker]));
      assert.deepEqual({...page.PreschoolAudio[speaker]},expected);
    }
  }
  assert.ok(old.paopao['Thank you.'] && shared.paopao['Thank you.']);
  check(shared,held,recent);
  assert.equal(await cache.loadLessonSpeech('bridge-en-04'), shared);
  const restored = await load('bridge-en-01');
  assert.deepEqual(restored, old);
  check(shared,recent,restored);

  // A child stays on one page while other downloads finish out of order.
  cache.primeLesson(Preschool.get('bridge-en-04'),'fanfan','teach',{page:0});
  const queue = ['pre-en-01','pre-en-02','pre-en-03','pre-en-04'].map(id => cache.loadLessonSpeech(id));
  for (const n of [3,2,4,1]) {
    finish('pre-en-0' + n);
    await queue[n-1];
  }
  check(shared,await queue[3],await queue[0]);
  cache.visitSubject('chinese');
  const next = await load('pre-zh-01');
  check(await queue[3],await queue[0],next);

  // Finish several scripts before awaiting any of them. Lessons 1 and 4
  // share phrases even though the intervening lessons evict lesson 1.
  const ids = [1,2,3,5,4].map(n => 'bridge-en-0' + n);
  const burst = ids.map(id => cache.loadLessonSpeech(id));
  for (const id of ids) finish(id);
  const results = await Promise.all(burst);
  check(...results.slice(-3));
  assert.deepEqual(results[0],old);
  assert.deepEqual(results[4],shared);
  assert.equal(pending.size,0);
});
