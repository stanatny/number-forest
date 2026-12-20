const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const lessons = require('../src/english-roadmap.js');
const covers = require('../src/english-covers.js');
const assets = require('../src/english-lesson-assets.js');
const englishAudio = require('../assets/english-roadmap/audio-cache.json');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test('each classroom download covers both voices, word cards, illustrations and saved editions of that lesson', () => {
  const cache = {self:{}};
  vm.runInNewContext(read('assets/image-cache.js'), cache);
  vm.runInNewContext(read('assets/audio-cache.js'), cache);
  const allRecordings = new Set();
  for (const lesson of lessons) {
    const paths = assets.paths(lesson.id);
    const files = new Set(paths);
    assert.equal(paths.length, files.size, lesson.id);
    const required = [
      ...Object.values(covers[lesson.id]).filter(Boolean),
      'assets/languages/badge-bay.webp', 'assets/badges/reverse.svg', 'assets/music/english.mp3',
      ...(lesson.grade ? ['assets/english-roadmap/finn-primary.webp', 'assets/english-roadmap/piper-primary.webp'] :
        ['assets/languages/fanfan.webp', 'assets/languages/paopao.webp'])
    ];
    const expectedAudio = new Set();
    for (const edition of [lesson, lesson.previousEdition].filter(Boolean)) {
      for (const [i, step] of edition.steps.entries()) {
        if (step.image) required.push(step.image);
        for (const frame of step.pictures || []) if (frame.src) required.push(frame.src);
        for (const card of step.wordCards || []) required.push(card.image, card.finn, card.piper);
        for (const buddy of ['finn','piper']) {
          const stem = step.questionStem || lesson.id + '-' + i;
          expectedAudio.add('assets/english-roadmap/questions/' + stem + '-' + buddy + '.mp3');
          if (step.audio) expectedAudio.add('assets/english-roadmap/voice/' + lesson.id + '-' + i + '-' + buddy + '.mp3');
        }
      }
    }
    for (const file of required) assert.ok(files.has(file), lesson.id + ' missing ' + file);
    const clips = paths.filter(file => file.startsWith('assets/english-roadmap/') && file.endsWith('.mp3'));
    assert.deepEqual(new Set(clips), expectedAudio, lesson.id);
    for (const clip of clips) allRecordings.add(clip);
    for (const file of files) {
      if (/^assets\/preschool\/(fanfan|paopao)\/[0-9a-f]{20}\.mp3$/.test(file)) {
        assert.ok(fs.statSync(path.resolve(__dirname, '..', file)).size > 0);
      } else {
        assert.ok(englishAudio[file] || cache.self.NUMBER_FOREST_AUDIO[file] || cache.self.NUMBER_FOREST_IMAGES[file],
          lesson.id + ' uncacheable ' + file);
      }
    }
  }
  assert.deepEqual(allRecordings, new Set(Object.keys(englishAudio)));
});

test('directory IDs resolve in the browser and keep partner activities separate from Letter Bay', () => {
  const browser = vm.createContext({LESSONS:lessons, EnglishCourseCovers:covers});
  vm.runInContext(read('src/english-directory.js'), browser);
  vm.runInContext(read('src/english-lesson-assets.js'), browser);
  const {paths} = browser.EnglishLessonAssets;
  for (const course of browser.EnglishCourseDirectory) {
    const files = Array.from(paths(course.id));
    assert.ok(files.length, course.id);
    assert.deepEqual(files, assets.paths(course.id.replace(/^partner-/, '')));
  }
  for (const id of ['ai-13','bridge-en-01','practice-a2-1','unknown']) assert.equal(paths(id).length, 0);
});

test('playback follows shared question stems, earlier listening sources and the independent writing desk', () => {
  const lesson = lessons.find(item => item.id === 'en-cup-or-bag');
  const i = lesson.steps.findIndex(step => Number.isInteger(step.listenFrom));
  assert.equal(assets.recording(lesson, i, 'material', 'piper'),
    'assets/english-roadmap/voice/en-cup-or-bag-' + lesson.steps[i].listenFrom + '-piper.mp3');
  const shared = lessons.find(l => l.steps.some(step => step.questionStem && !step.questionStem.startsWith(l.id + '-')));
  const j = shared.steps.findIndex(step => step.questionStem && !step.questionStem.startsWith(shared.id + '-'));
  assert.equal(assets.recording(shared, j, 'question', 'finn'),
    'assets/english-roadmap/questions/' + shared.steps[j].questionStem + '-finn.mp3');
  const paper = require('../src/english-practice-writing.js')[0];
  assert.equal(assets.recording(paper, 0, 'question', 'finn'),
    'assets/english-roadmap/mock-listening/writing-instructions-finn.mp3');
});

test('the catalogue keeps download and open separate, and direct lesson changes focus once per course', () => {
  const actions = [], events = {}, cards = new Map();
  const node = {
    dataset:{}, addEventListener() {}, pause() {}, hasAttribute:() => false, focus() {}, setAttribute() {},
    querySelector:() => null, querySelectorAll:() => []
  };
  const location = {hash:'#lesson/en-cup-or-bag', href:'https://example.test/park/src/english.html'};
  const browser = vm.createContext({
    location, history:{state:null, pushState() {}}, scrollTo() {},
    document:{
      documentElement:{}, addEventListener() {}, getElementById:() => node,
      querySelector:selector => selector.startsWith('.') ? node : null
    },
    addEventListener:(type, callback) => { events[type] = callback; },
    LESSONS:lessons, EnglishCourseCovers:covers, EnglishLessonAssets:assets,
    EnglishNarration:{autoReadEnabled:() => false}, EnglishPracticeSets:{href:() => '#papers'},
    EnglishExamDesk:require('../src/english-exam-desk.js'), EnglishExamSequence:require('../src/english-exam-sequence.js'),
    EnglishLessonScore:require('../src/english-lesson-score.js'), EnglishWritingReview:require('../src/english-writing-review.js'),
    ParkDirectory:{
      mount(host, {groups,renderCard}) {
        for (const group of groups({query:''})) {
          for (const item of group.chapters) cards.set(item.id, renderCard(item));
        }
      }
    },
    ParkDownloads:{
      control:(subject,id,en) => '<button data-save="' + subject + ':' + id + ':' + en + '"></button>',
      focus:(...args) => actions.push(args), leave:() => actions.push('leave')
    }
  });
  browser.window = browser;
  vm.runInContext(read('src/subject-atlas.js'), browser);
  vm.runInContext(read('src/english-classroom.js'), browser);
  for (const hash of ['#lesson/en-cup-or-bag', '#lesson/pre-en-17', '#preschool', '#primary']) {
    location.hash = hash;
    events.hashchange();
  }
  assert.deepEqual(actions, [['english','en-cup-or-bag',true], 'leave', ['english','partner-pre-en-17',true], 'leave']);
  assert.equal(cards.size, lessons.length);
  for (const [id, html] of cards) {
    assert.ok(html.endsWith('</button><button data-save="english:' + id + ':true"></button>'), id);
  }
});
