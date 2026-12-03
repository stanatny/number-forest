const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {gunzipSync} = require('node:zlib');
const root = path.resolve(__dirname, '..');
const cast = require('../scripts/language-cast.json').companions;
for (const subject of ['chinese', 'english', 'math']) require('../src/preschool-'+subject+'.js');
require('../src/preschool-forest-chart.js');
require('../src/preschool-forest-activities.js');
require('../src/preschool.js');
require('../assets/preschool/voice-map.js');

function spokenLines(course) {
  return [
    ...[...course.pages, ...(course.reading || [])].map(p => p.text),
    ...[...course.questions, ...(course.previousQuestions || []), ...Object.values(course.workshopQuestions || {})].flatMap(q => [q.prompt, q.spokenPrompt, q.listen, q.passage, q.explain, q.reasoning?.spoken, q.bay?.example?.line, ...q.options, ...globalThis.Preschool.operationCues(q)]),
    course.transfer
  ].filter(Boolean);
}

test('each learner-facing course line has complete, local audio for its narrator or both English companions', () => {
  const receipts = JSON.parse(gunzipSync(fs.readFileSync(path.join(root, 'scripts', 'preschool-voice-receipts.json.gz'))));
  const maps = globalThis.PreschoolAudio;
  assert.deepEqual(Object.keys(maps).sort(), ['fanfan', 'paopao', 'teacher']);
  assert.equal(receipts.reference.teacher.voice, 'Serena');
  assert.equal(receipts.reference.fanfan.locale, 'en-GB');
  assert.equal(receipts.reference.paopao.locale, 'en-US');
  const expected = {teacher: new Set(), fanfan: new Set(), paopao: new Set()};
  for (const course of globalThis.PreschoolCourses) {
    const speakers = course.subject === 'english' ? ['fanfan', 'paopao'] : ['teacher'];
    for (const speaker of speakers) {
      for (const text of spokenLines(course)) expected[speaker].add(String(text).trim());
    }
  }
  for (const speaker of Object.keys(maps)) {
    if (speaker !== 'teacher') assert.equal(receipts.reference[speaker].ref, cast[speaker].reference.sha256);
    const map = maps[speaker];
    assert.deepEqual(new Set(Object.keys(map)), expected[speaker], speaker);
    const referenced = new Set();
    for (const [line, paths] of Object.entries(map)) {
      const parts = Array.isArray(paths) ? paths : [paths];
      assert.ok(parts.length, speaker+' '+line);
      for (const url of parts) {
        assert.match(url, new RegExp('^assets/preschool/'+speaker+'/[a-f0-9]{20}\\.mp3$'), line);
        referenced.add(url);
      }
    }
    const checked = new Set();
    for (const row of Object.values(receipts.receipts[speaker])) {
      assert.ok(referenced.has(row.url), row.url);
      const hash = createHash('sha256').update(fs.readFileSync(path.join(root,row.url))).digest('hex');
      assert.equal(hash, row.sha256, row.url);
      assert.equal(path.basename(row.url), hash.slice(0,20)+'.mp3');
      assert.ok(row.seconds > .16 && row.seconds < 45, row.url);
      assert.ok(row.codecTokens > 2 && row.codecTokens < 259, row.url);
      checked.add(row.url);
    }
    assert.deepEqual(checked, referenced);
  }
});

const readArchive = name => JSON.parse(gunzipSync(fs.readFileSync(path.join(root, 'scripts', name))));

test('independent transcriptions cover every active clip in every course', () => {
  const audit = readArchive('preschool-voice-audit.json.gz');
  const archive = readArchive('preschool-voice-receipts.json.gz');
  const courses = globalThis.PreschoolCourses;
  assert.deepEqual(new Set(Object.keys(audit.courses)), new Set(courses.map(c => c.id)));
  const known = new Set();
  const byUrl = new Map();
  for (const rows of Object.values(archive.receipts)) {
    for (const row of Object.values(rows)) {
      known.add(row.sha256);
      byUrl.set(row.url, row.sha256);
      if (row.batch) assert.ok(archive.batches[row.batch]?.length, row.url);
    }
  }
  assert.deepEqual(new Set(Object.keys(audit.clips)), known);
  for (const course of courses) {
    const speakers = course.subject === 'english' ? ['fanfan', 'paopao'] : ['teacher'];
    for (const speaker of speakers) {
      const mapping = globalThis.PreschoolAudio[speaker];
      const lines = new Set(spokenLines(course).map(line => String(line).trim()));
      const hashes = new Set([...lines].flatMap(line => [].concat(mapping[line])).map(url => byUrl.get(url)));
      assert.equal(audit.courses[course.id][speaker].displayedLines, lines.size);
      assert.equal(audit.courses[course.id][speaker].transcribed, hashes.size);
      let secondary = 0;
      for (const hash of hashes) {
        const result = audit.clips[hash];
        assert.equal(typeof result.asr, 'string');
        if (result.similarity < audit.secondaryThreshold) assert.equal(typeof result.whisper, 'string', hash);
        if (typeof result.whisper === 'string') secondary++;
      }
      assert.equal(audit.courses[course.id][speaker].secondASR, secondary);
    }
  }
});

test('the two exam stories leave time to listen, and question retakes respect each child voice’s player rate', () => {
  const archive = readArchive('preschool-voice-receipts.json.gz');
  for (const [role, rate] of Object.entries({fanfan: .84, paopao: .75})) {
    const records = Object.values(archive.receipts[role]);
    const byUrl = new Map(records.map(row => [row.url, row]));
    for (const course of globalThis.PreschoolCourses.filter(c => ['pre-en-23','pre-en-24'].includes(c.id))) {
      const passage = course.questions.find(q => q.listen).listen;
      const urls = [].concat(globalThis.PreschoolAudio[role][passage]);
      const seconds = urls.reduce((sum, url) => sum + byUrl.get(url).seconds / rate, 0);
      assert.ok(seconds >= 30 && seconds <= 45, course.id+' '+role+' '+seconds);
    }
    const changed = records.filter(row => row.questionPace);
    assert.ok(changed.length > 0);
    for (const row of changed) {
      const pace = row.questionPace;
      assert.equal(pace.nativePlaybackRate, rate);
      assert.ok(row.seconds > pace.sourceSeconds, row.url);
      assert.ok(pace.words * 60 / (row.seconds / rate) < 146, row.url);
    }
  }
});

test('audited Mandarin polyphones use the selected acoustic retake in the active teacher voice', () => {
  const reviewed = require('../scripts/preschool-mandarin-polyphones.json');
  const receipts = readArchive('preschool-voice-receipts.json.gz').receipts.teacher;
  const audit = readArchive('preschool-voice-audit.json.gz').clips;
  const urls = new Set(Object.values(globalThis.PreschoolAudio.teacher).flat());
  assert.ok(Object.keys(reviewed).some(text => text.includes('同行')));
  assert.ok(Object.keys(reviewed).some(text => text.includes('晕开')));
  for (const [text, row] of Object.entries(reviewed)) {
    assert.ok(urls.has(row.url), text);
    assert.ok(row.targetPinyin, text);
    assert.equal(row.sha256, receipts[text].sha256, text);
    assert.deepEqual(audit[row.sha256].checkedPronunciation, row.targetPinyin);
  }
});

test('the recorded multiplication table contains all 45 facts, and the two password questions speak the leading zero', () => {
  const audit = readArchive('preschool-voice-audit.json.gz').clips;
  const teacher = readArchive('preschool-voice-receipts.json.gz').receipts.teacher;
  const heard = new Map(Object.values(teacher).map(row => [row.url, audit[row.sha256].asr]));
  const recordings = globalThis.PreschoolAudio.teacher;
  const facts = Object.keys(recordings).filter(line => /^一[一二三四五六七八九]得[一二三四五六七八九]。/.test(line));
  assert.equal(facts.length, 9);
  assert.equal(facts.reduce((n, line) => n + line.split('。').filter(Boolean).length, 0), 45);
  const transcript = line => [].concat(recordings[line]).map(url => heard.get(url)).join('').replace(/[\s\p{P}]/gu, '');
  for (const line of facts) assert.equal(transcript(line), line.replace(/。/g,''), line);
  const passwords = Object.keys(recordings).filter(line => line.includes('密码') && /09|零、九/.test(line));
  assert.equal(passwords.length,2);
  for (const line of passwords) assert.match(transcript(line), /零九/);
  assert.match(transcript('1·0'), /一零/);
});
