const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const lessons = require('../src/english-roadmap.js');
const reviewer = require('../src/english-writing-review.js');
const root = path.join(__dirname, '..');

test('every preschool group and primary grade has a two-term progression with distinct unit numbers', () => {
  const main = lessons.filter(l => !l.extra);
  assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);
  for (const group of ['小班','中班','大班',1,2,3,4,5,6]) {
    for (const term of [1,2]) {
      const rows = main.filter(l => (l.grade || l.stage) === group && l.term === term);
      if (typeof group === 'number') {
        assert.equal(rows.length, 12, 'Grade '+group+' term '+term);
        for (let i=0; i<rows.length; i+=3) {
          assert.equal(rows[i].coverLessonId, rows[i+2].id);
          assert.equal(rows[i+1].coverLessonId, rows[i+2].id);
        }
      } else assert.ok(rows.length >= 3, group+' term '+term);
      assert.deepEqual(rows.map(l => l.unit), rows.map((_,i) => i+1));
    }
  }
});

test('each preparatory lesson introduces a distinct recording and keeps its answer out of the prompt', () => {
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9']+/g, ' ').trim();
  const scripts = new Set();
  for (const lesson of lessons.filter(lesson => lesson.coverLessonId && !lesson.extra)) {
    const listening = lesson.steps.filter(step => step.audio);
    assert.ok(listening.length, lesson.id);
    for (const step of listening) {
      const script = normalize(step.audio);
      assert.ok(!scripts.has(script), lesson.id + ' repeats an earlier recording');
      scripts.add(script);
      if (step.options) {
        const answer = normalize(step.options[step.answer]);
        const prompt = normalize([step.title, step.instruction, step.audioLabel].join(' '));
        assert.ok(!(' ' + prompt + ' ').includes(' ' + answer + ' '), lesson.id + ' gives away the answer');
      }
    }
  }
});

test('classroom loads its curriculum before the reviewer; directory agrees with the actual lessons', () => {
  const html = fs.readFileSync(path.join(root,'src/english.html'),'utf8');
  const scope = vm.createContext({});
  for (const m of html.matchAll(/<script src="(src\/(?:primary-english-lessons|english-roadmap[^"?]*|english-writing-review)\.js)(?:\?[^"]*)?"/g)) {
    vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),scope);
  }
  vm.runInContext(fs.readFileSync(path.join(root,'src/english-directory.js'),'utf8'),scope);
  assert.deepEqual(Array.from(scope.LESSONS,l=>l.id),lessons.map(l=>l.id));
  assert.deepEqual(Array.from(scope.EnglishCourseDirectory,l=>l.id),lessons.filter(l=>!l.id.startsWith('pre-en-')).map(l=>l.id));
  assert.ok(scope.EnglishWritingReview);
  for (const l of scope.LESSONS) for (const [i,s] of l.steps.entries()) {
    if (s.review) assert.ok(scope.EnglishWritingReview.supports(l,i), l.id);
  }
});

test('shared tools return to the originating map or English lesson when session storage is unavailable', () => {
  const source=fs.readFileSync(path.join(root,'src/english-park-tools.js'),'utf8');
  const document={getElementById:()=>null,baseURI:'https://example.org/park/'};
  for (const route of ['', '#primary', '#lesson/en-g3-t2-station']) {
    let returned;
    const location={
      hash:'#english-tool/badges/visit?'+new URLSearchParams({from:route}),
      replace:url=>{returned=url;}
    };
    const window={sessionStorage:{getItem(){throw Error('Storage unavailable');}}};
    vm.runInNewContext(source,{window,location,document,URL,URLSearchParams});
    const visit=window.EnglishParkTools.incoming();
    assert.equal(visit.route,route);
    window.EnglishParkTools.finish(visit);
    assert.equal(returned,document.baseURI+'src/english.html'+route);
  }
});

test('English learners see English lesson briefs, feedback and search results at every level', () => {
  for (const {stage, steps, ...lesson} of lessons) {
    // Stage identifiers are shared with old records. Observer notes appear in the family guide.
    const learnerSteps = steps.map(({observe, ...step}) => step);
    assert.doesNotMatch(JSON.stringify([lesson, learnerSteps]), /\p{Script=Han}/u, lesson.id);
  }
  const scope = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, 'src/english-directory.js'), 'utf8'), scope);
  for (const {id, area, title, description} of scope.EnglishCourseDirectory) {
    assert.doesNotMatch([area, title, description].join(' '), /\p{Script=Han}/u, id);
  }
});

test('each taught unit has usable skill activities, both recorded voices and valid writing criteria', () => {
  for (const l of lessons) {
    assert.ok(l.goal && l.summary && l.steps.length >= 3, l.id);
    assert.ok(l.steps.some(s=>s.audio),l.id);
    for (const [i,s] of l.steps.entries()) {
      assert.ok(s.title && s.instruction && s.feedback, l.id);
      if (s.options) {
        assert.ok(s.options.length >= 2 && Number.isInteger(s.answer) && s.answer >= 0 && s.answer < s.options.length, l.id);
        assert.equal(new Set(s.options).size,s.options.length);
      }
      if (s.audio) {
        assert.ok(!s.instruction.includes(s.audio),l.id);
        for (const voice of ['finn','piper']) {
          const filename=path.join(root,'assets/english-roadmap/voice',l.id+'-'+i+'-'+voice+'.mp3');
          assert.ok(fs.statSync(filename).size>1000,filename);
        }
      }
      const images = [s.image,...(s.pictures||[]).map(frame=>frame.src)].filter(Boolean);
      for (const file of images) assert.ok(fs.statSync(path.join(root,file)).size>0,file);
      if (l.grade && s.response) {
        assert.ok(reviewer.supports(l,i),l.id);
        const messages=reviewer.messages(l,i,'I would like to try this.');
        assert.ok(messages[0].content.length <= 8000,l.id+' exceeds the invitation route limit');
        assert.ok(messages[1].content.includes('I would like to try this.'));
        assert.equal(reviewer.responseFormat(l,i).json_schema.strict,true);
      }
    }
  }
});

test('each primary term has a new writing assignment with a usable brief, checklist and level-appropriate example', () => {
  const assignments = lessons.flatMap(lesson => lesson.steps.filter(step => step.writingPractice).map(step => ({lesson, step})));
  const terms = new Set(assignments.map(({lesson}) => lesson.grade + '-' + lesson.term));
  const planned = [1, 2, 3, 4, 5, 6].flatMap(grade => [grade + '-1', grade + '-2']);
  assert.deepEqual([...terms].sort(), planned);
  for (const {lesson, step} of assignments) {
    assert.ok(step.material && step.materialLabel && step.response && step.review.example, lesson.id);
    assert.ok(step.review.criteria.length >= 2, lesson.id);
    assert.equal(new Set(step.review.criteria).size, step.review.criteria.length, lesson.id);
    if (step.wordLimit) {
      const messages = reviewer.messages(lesson, lesson.steps.indexOf(step), step.review.example);
      assert.match(messages[0].content, /"lengthStatus":"met"/, lesson.id + ' example must satisfy its word range');
    }
  }
});

test('both A2 picture stories present three distinct ordered illustrations and a 35-word minimum', () => {
  const sets = new Set();
  for (const id of ['en-shell-picture-story','en-rainy-replacement']) {
    const lesson = lessons.find(item => item.id === id);
    const story = lesson.steps.find(step => step.examWriting === 'A2' && step.pictures);
    assert.equal(story.minWords ?? story.wordLimit[0], 35);
    assert.equal(story.pictures.length, 3);
    for (const frame of story.pictures) {
      assert.ok(frame.src && frame.alt, id);
      assert.ok(!sets.has(frame.src), frame.src);
      sets.add(frame.src);
      assert.ok(!story.material.includes(frame.alt), id);
    }
  }
});

test('B1 and B2 checkpoints include the compulsory task and the correct number of alternatives', () => {
  const b1 = lessons.find(lesson => lesson.id === 'en-g3-t2-station');
  const [email, b1Choice] = b1.steps.filter(step => step.examWriting === 'B1');
  assert.equal(email.material.split('\n').filter(line => /^\[.+\]$/.test(line)).length, 4);
  assert.match(b1Choice.material, /ARTICLE:/);
  assert.match(b1Choice.material, /STORY:/);
  const b2 = lessons.find(lesson => lesson.id === 'en-6-spring-open-day');
  const [essay, b2Choice] = b2.steps.filter(step => step.examWriting === 'B2');
  assert.match(essay.material, /idea of your own/i);
  assert.deepEqual(b2Choice.material.match(/^[2-4] · (?:ARTICLE|EMAIL|STORY)/gm),
    ['2 · ARTICLE', '3 · EMAIL', '4 · STORY']);
  assert.deepEqual(essay.wordLimit, [140,190]);
  assert.deepEqual(b2Choice.wordLimit, [140,190]);
});

test('B2 long turn offers two photographs to inspect before the paired decision', () => {
  const speaking = lessons.find(lesson => lesson.id === 'en-6-spring-open-day').steps[3];
  assert.equal(speaking.kind, 'speaking');
  assert.equal(speaking.pictures.length, 2);
  assert.notEqual(speaking.pictures[0].src, speaking.pictures[1].src);
  for (const picture of speaking.pictures) {
    assert.ok(picture.alt && fs.statSync(path.join(root, picture.src)).size > 1000);
    assert.ok(!speaking.material.includes(picture.alt));
  }
  assert.match(speaking.instruction, /Decide together/);
});
