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
  for (const m of html.matchAll(/<script src="(src\/(?:primary-english-lessons|english-exercises-[a-z]+|english-roadmap[^"?]*|english-writing-review)\.js)(?:\?[^"]*)?"/g)) {
    vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),scope);
  }
  vm.runInContext(fs.readFileSync(path.join(root,'src/english-directory.js'),'utf8'),scope);
  assert.deepEqual(Array.from(scope.LESSONS,l=>l.id),lessons.map(l=>l.id));
  assert.deepEqual(Array.from(scope.EnglishCourseDirectory,l=>l.id),lessons.map(l=>l.id.startsWith('pre-en-')?'partner-'+l.id:l.id));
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

test('each primary lesson has ten distinct answerable questions on the ordinary classroom route', () => {
  const normal = text => String(text ?? '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9←→↑↓]+/g,' ').trim();
  const allNew = new Map();
  for (const lesson of lessons.filter(lesson=>lesson.grade)) {
    const order=lesson.classOrder, steps=lesson.steps;
    assert.deepEqual(order.slice().sort((a,b)=>a-b), steps.flatMap((s,i)=>s.writingPractice?[]:[i]), lesson.id);
    assert.ok(order.filter(i=>steps[i].options || steps[i].response).length>=10,lesson.id+' needs ten actual responses');
    const used=new Set();
    for(const [i,s] of steps.entries()) {
      if(!s.options)continue;
      const listening=steps[s.listenFrom ?? i]?.audio;
      const source=normal(s.material || listening);
      const options=s.options.map(normal);
      const key=JSON.stringify([source,...options.slice().sort()]);
      if(i>=lesson.exerciseStart){
        assert.ok(source,lesson.id+' needs a written or spoken stimulus');
        assert.equal(new Set(options).size,options.length,lesson.id+' repeats an alternative');
        assert.ok(Number.isInteger(s.answer) && s.answer>=0 && s.answer<options.length,lesson.id+' needs a valid key');
        assert.ok(!used.has(key),lesson.id+' repeats a source and answers');
        assert.ok(!allNew.has(key),lesson.id+' duplicates an exercise from '+allNew.get(key));
        allNew.set(key,lesson.id);
        if(s.listenFrom!==undefined) {
          assert.ok(Number.isInteger(s.listenFrom) && s.listenFrom>=0 && s.listenFrom<lesson.exerciseStart && listening,lesson.id+' has no recording to replay');
          assert.ok(!s.material || !normal(s.material).includes(normal(listening)),lesson.id+' prints its listening script');
        }
      }
      used.add(key);
    }
    const original=steps.slice(0,lesson.exerciseStart).filter(s=>!s.writingPractice);
    const capstone=original.at(-1);
    if(capstone.response || capstone.kind==='speaking')assert.equal(steps[order.at(-1)],capstone,lesson.id);
  }
});

test('primary warm-ups and ungraded practice explain their task, and word cards use the two matching recorded labels', () => {
  const reference = {};
  vm.runInNewContext(fs.readFileSync(path.join(root,'assets/preschool/voice-map.js'),'utf8'), reference);
  const inventory = new Set(JSON.parse(fs.readFileSync(path.join(root,'assets/preschool/audio-inventory.json'),'utf8')));
  for (const lesson of lessons.filter(lesson=>lesson.grade)) {
    for (const index of lesson.classOrder) {
      const step = lesson.steps[index];
      if (step.response || step.options) {
        assert.ok(!step.warmup && !step.wordCards,lesson.id+' should require an answer here');
        continue;
      }
      assert.ok(step.instruction && step.feedback,lesson.id+' needs a direction and a self-check');
      if (!step.warmup) {
        assert.ok(['speaking','reflection'].includes(step.kind),lesson.id+' needs a type for this ungraded activity');
        continue;
      }
      assert.equal(index,lesson.classOrder[0],lesson.id+' optional opening');
      assert.ok(lesson.classOrder.some(i=>lesson.steps[i].options || lesson.steps[i].response));
      for (const card of step.wordCards || []) {
        assert.ok(fs.existsSync(path.join(root,card.image)));
        for (const [buddy,role] of [['finn','fanfan'],['piper','paopao']]) {
          assert.equal(card[buddy],reference.PreschoolAudio[role][card.label]);
          assert.ok(inventory.has(card[buddy]));
        }
      }
    }
  }
  const packing = lessons.find(lesson=>lesson.id==='en-cup-or-bag');
  assert.deepEqual(packing.steps[0].wordCards.map(card=>card.label),['A cup','A bag']);
});

test('a classroom round asks a separate question at each choice', () => {
  const seen=new Set();
  for (const lesson of lessons.filter(l=>l.grade)) {
    for (const i of lesson.classOrder) {
      const step=lesson.steps[i];
      if (!step.options) continue;
      const source=step.material || step.audio || lesson.steps[step.listenFrom]?.audio;
      const pair=JSON.stringify([source,step.readQuestion || step.instruction]).toLowerCase();
      assert.ok(!seen.has(pair),lesson.id+' repeats a source and question even if its options have changed');
      seen.add(pair);
    }
    const prompts=lesson.classOrder.map(i=>lesson.steps[i]).filter(s=>s.options)
      .map(s=>(s.readQuestion || s.instruction).trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim());
    assert.equal(new Set(prompts).size,prompts.length,lesson.id);
  }
});
