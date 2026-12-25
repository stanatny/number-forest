import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const packDir = 'assets/preschool/voice-packs';

export function preschoolCache(root, audioRevisions) {
  const voices = {};
  vm.runInNewContext(readFileSync(path.join(root, 'assets/preschool/voice-map.js'), 'utf8'), voices);
  const added = JSON.parse(readFileSync(path.join(root,'scripts/bridge-voice-map.json'),'utf8'));
  const lessons = {};
  for (const language of ['math','chinese','english']) {
    vm.runInNewContext(readFileSync(path.join(root, 'src/bridge-' + language + '.js'), 'utf8'), lessons);
    vm.runInNewContext(readFileSync(path.join(root, 'src/preschool-' + language + '.js'), 'utf8'), lessons);
  }
  for (const file of ['bridge-math-challenge', 'bridge-words', 'bridge-calculation', 'bridge-hanzi', 'bridge-bay-bank', 'bridge-literacy', 'preschool-forest-chart', 'preschool-forest-activities', 'preschool']) {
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
  for (const c of [...lessons.PreschoolCourses, ...lessons.Preschool.list().filter(c=>c.bridge)]) {
    const lines = c.bridge ? lessons.Preschool.voiceLines(c) : new Set([c.transfer, ...c.pages.map(p => p.text), ...(c.reading || []).map(p => p.text)]);
    if (!c.bridge) for (const q of [...c.questions, ...(c.previousQuestions || []), ...Object.values(c.workshopQuestions || {})]) {
      for (const text of [q.prompt, q.spokenPrompt, q.listen, q.passage, q.explain, q.reasoning?.spoken, q.bay?.example?.line, ...q.options, ...lessons.Preschool.operationCues(q)]) if (text) lines.add(text);
    }
    const tables = {};
    for (const speaker of c.subject === 'english' ? ['fanfan','paopao'] : ['teacher']) {
      tables[speaker] = {};
      for (const line of lines) {
        const entry = voices.PreschoolAudio[speaker]?.[line] || (c.bridge && added[speaker][line]);
        if (c.bridge && !entry) throw Error('Missing bridge narration ' + c.id + ' ' + speaker + ' ' + line);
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
  // Course numbers are consecutive. Keep all 80 bits per digest without
  // repeating course prefixes, under 6.25 KiB for the full three-subject route.
  const byPrefix = {};
  for (const [course, name] of Object.entries(packs)) {
    const [, prefix, number] = /^(.+-)(\d+)$/.exec(course);
    (byPrefix[prefix] ||= [])[Number(number)-1] = name.slice(-20);
  }
  const sources = Object.entries(byPrefix).map(([prefix, hashes]) => {
    if (hashes.join('').length !== hashes.length*20) throw Error('Gap in voice index: ' + prefix);
    return [prefix, Buffer.from(hashes.join(''), 'hex').toString('base64')];
  });
  const index = 'globalThis.PreschoolVoicePacks={};for(let[p,s]of' + JSON.stringify(sources) +
    ')Array.from(atob(s),c=>c.charCodeAt().toString(16).padStart(2,"0")).join("").match(/.{20}/g).forEach((h,i)=>{let k=p+String(i+1).padStart(2,"0");PreschoolVoicePacks[k]=k+"-"+h});\n';
  outputs.push([path.join(root, 'assets/preschool/voice-index.js'), index]);
  // Shelf recordings share the park's immutable media cache and upgrade grace period.
  // An audio digest in the filename keeps this growing catalogue off the startup path.
  for (const [file, hash] of Object.entries(audioRevisions)) {
    const primary = file.startsWith('assets/primary/');
    if (!primary && !file.startsWith('assets/library/voice/')) continue;
    const stem = primary ? 'assets/primary/' + hash.slice(0,20) : 'assets/library/voice/' + hash.slice(0,24);
    if (file !== stem + '.mp3') throw Error('Lesson audio filename must match its bytes: ' + file);
    activeClips.add(file);
    delete audioRevisions[file];
  }
  const inventory = JSON.stringify([...activeClips, ...Object.values(packs).map(id => packDir + '/' + id + '.js')].sort()) + '\n';
  outputs.push([path.join(root, 'assets/preschool/audio-inventory.json'), inventory]);
  const keep = new Set(Object.values(packs).map(id => id + '.js'));
  let prior = [];
  try { prior = readdirSync(path.join(root, packDir)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const obsolete = prior.filter(name => /^(?:pre|bridge)-(?:en|ma|zh)-\d{2,3}-[a-f0-9]{20}\.js$/.test(name) && !keep.has(name));
  return {outputs, obsolete:obsolete.map(name => path.join(root, packDir, name)), revision:digest(inventory)};
}
