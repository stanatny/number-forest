import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const packDir = 'assets/preschool/voice-packs';

export function preschoolCache(root, audioRevisions) {
  const voices = {};
  vm.runInNewContext(readFileSync(path.join(root, 'assets/preschool/voice-map.js'), 'utf8'), voices);
  const lessons = {};
  for (const language of ['math','chinese','english']) {
    vm.runInNewContext(readFileSync(path.join(root, 'src/preschool-' + language + '.js'), 'utf8'), lessons);
  }
  for (const file of ['preschool-forest-chart', 'preschool-forest-activities', 'preschool']) {
    vm.runInNewContext(readFileSync(path.join(root,'src',file+'.js'),'utf8'),lessons);
  }
  // These files are immutable. The 80-bit prefix in each filename verifies playback
  // without requiring thousands of URL/digest pairs in the worker's startup script.
  const immutable = new Set();
  for (const [file, hash] of Object.entries(audioRevisions)) {
    if (!file.startsWith('assets/preschool/')) continue;
    if (!/^assets\/preschool\/(teacher|fanfan|paopao)\/[a-f0-9]{20}\.mp3$/.test(file) ||
        path.basename(file, '.mp3') !== hash.slice(0,20)) throw Error('Preschool audio filename must match its bytes: ' + file);
    immutable.add(file);
    delete audioRevisions[file];
  }

  const outputs = [];
  const packs = {};
  const activeClips = new Set();
  for (const c of lessons.PreschoolCourses) {
    const lines = new Set([c.transfer, ...c.pages.map(p => p.text), ...(c.reading || []).map(p => p.text)]);
    for (const q of [...c.questions, ...(c.previousQuestions || []), ...Object.values(c.workshopQuestions || {})]) {
      for (const text of [q.prompt, q.spokenPrompt, q.listen, q.passage, q.explain, q.reasoning?.spoken, q.bay?.example?.line, ...q.options, ...lessons.Preschool.operationCues(q)]) if (text) lines.add(text);
    }
    const tables = {};
    for (const speaker of c.subject === 'english' ? ['fanfan','paopao'] : ['teacher']) {
      tables[speaker] = {};
      for (const line of lines) {
        const entry = voices.PreschoolAudio[speaker]?.[line];
        if (!entry) continue;
        for (const clip of [].concat(entry)) {
          if (!immutable.has(clip)) throw Error('A lesson voice references missing local audio: ' + clip);
          activeClips.add(clip);
        }
        tables[speaker][line] = entry;
      }
    }
    // A classic script also works when the site is opened directly using file://.
    const bytes = '(function (voices) {\n' + Object.entries(tables).map(([speaker, lines]) =>
      '  Object.assign(voices.' + speaker + ' ||= Object.create(null), ' + JSON.stringify(lines) + ');'
    ).join('\n') + '\n})(globalThis.PreschoolAudio ||= Object.create(null));\n';
    const id = c.id + '-' + digest(bytes).slice(0,20);
    packs[c.id] = id;
    outputs.push([path.join(root, packDir, id + '.js'), bytes]);
  }
  const index = '/* Generated local lesson recording maps. */\nglobalThis.PreschoolVoicePacks = ' + JSON.stringify(packs) + ';\n';
  outputs.push([path.join(root, 'assets/preschool/voice-index.js'), index]);
  // Shelf recordings share the park's immutable media cache and upgrade grace period.
  // An audio digest in the filename keeps this growing catalogue off the startup path.
  for (const [file, hash] of Object.entries(audioRevisions)) {
    if (!file.startsWith('assets/library/voice/')) continue;
    if (file !== 'assets/library/voice/' + hash.slice(0,24) + '.mp3') throw Error('Library audio filename must match its bytes: ' + file);
    activeClips.add(file);
    delete audioRevisions[file];
  }
  const inventory = JSON.stringify([...activeClips, ...Object.values(packs).map(id => packDir + '/' + id + '.js')].sort()) + '\n';
  outputs.push([path.join(root, 'assets/preschool/audio-inventory.json'), inventory]);
  const keep = new Set(Object.values(packs).map(id => id + '.js'));
  let prior = [];
  try { prior = readdirSync(path.join(root, packDir)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const obsolete = prior.filter(name => /^pre-(?:en|ma|zh)-\d{2}-[a-f0-9]{20}\.js$/.test(name) && !keep.has(name));
  return {outputs, obsolete:obsolete.map(name => path.join(root, packDir, name)), revision:digest(inventory)};
}
