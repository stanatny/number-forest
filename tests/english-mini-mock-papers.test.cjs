const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const papers = require('../src/english-mini-mock-papers.js');
const previouslyPractised = require('../src/english-exam-questions.js').sets;
const root = path.join(__dirname, '..');

test('each exam term has a distinct five-item paper and one independent listening clip', () => {
  const expected = ['2-1', '3-2', '5-2', '6-2'];
  assert.deepEqual(Object.keys(papers), expected);
  const ids = new Set();
  const passages = new Set(Object.values(previouslyPractised).flat().map(set => set.passage).filter(Boolean));
  for (const [term, paper] of Object.entries(papers)) {
    const recordings = paper.items.filter(item => item.audio);
    assert.equal(paper.items.length, 5, term);
    assert.equal(recordings.length, 1, term);
    assert.ok(paper.title && paper.minutes > 0);
    assert.ok(paper.items.some(item => item.skill === 'Reading'));
    assert.equal(recordings[0].audio, 'assets/english-roadmap/mock-listening/' + term + '.mp3');
    assert.ok(fs.statSync(path.join(root, recordings[0].audio)).size > 1000);
    assert.equal(recordings[0].skill, 'Listening');
    assert.equal(recordings[0].passage, undefined, 'No visible listening transcript');
    for (const item of paper.items) {
      assert.ok(!ids.has(item.id), item.id);
      ids.add(item.id);
      assert.ok(item.part && item.prompt && item.explanation, item.id);
      if (item.passage) {
        assert.ok(!passages.has(item.passage), 'fresh stimulus for ' + item.id);
        passages.add(item.passage);
      }
      if (item.choices) {
        assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.choices.length, item.id);
        assert.equal(new Set(item.choices).size, item.choices.length);
        assert.equal(item.answers, undefined);
      } else {
        assert.ok(item.answers?.length > 0 && item.answers.every(s => typeof s === 'string' && s.trim()), item.id);
        assert.equal(item.answer, undefined);
      }
    }
  }
});

test('the last B2 paper includes a 2–5 word transformation, contractions and standard spelling variants', () => {
  const transform = papers['6-2'].items.find(item => item.part === 'Reading and Use of English · Part 4');
  assert.ok(transform.answers.includes('was not until Jo reread'));
  assert.ok(transform.answers.includes("wasn't until Jo re-read"));
  for (const answer of transform.answers) {
    const tokens = answer.toLowerCase().replace("wasn't", 'was not').split(/\s+/);
    assert.ok(tokens.includes('until') && tokens.length >= 2 && tokens.length <= 5);
  }
  const time = papers['2-1'].items.find(item => item.audio);
  assert.ok(time.answers.includes('2:30') && time.answers.includes('14:30'));
  assert.ok(!time.answers.includes('3:00'));
});

test('the browser and script consumers receive the same four papers', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, 'src/english-mini-mock-papers.js'), 'utf8'), context);
  assert.equal(JSON.stringify(context.EnglishMiniMockPapers), JSON.stringify(papers));
});
