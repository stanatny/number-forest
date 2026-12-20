const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const voices = require('../assets/ai/voice-index.json');
const audio = require('../assets/ai/audio-cache.json');

function glacier() {
  const network = [], actions = [], values = new Map();
  const main = {
    dataset:{}, classList:{toggle() {}, remove() {}}, addEventListener() {}, focus() {},
    querySelector:() => null, querySelectorAll:() => []
  };
  const browser = vm.createContext({
    document:{getElementById:() => main, addEventListener() {}},
    localStorage:{
      getItem:key => values.get(key) ?? null, setItem:(key, value) => values.set(key, value),
      removeItem:key => values.delete(key), get length() {return values.size;}, key:i => [...values.keys()][i]
    },
    addEventListener() {}, dispatchEvent() {}, scrollTo() {}, CustomEvent:class {}, crypto:{randomUUID:() => 'fixture-person-01'},
    NumberForestCache:{version:'test'}, NumberForestSpeech:{stop() {}},
    fetch:async url => {
      network.push(url);
      assert.equal(url, 'assets/ai/voice-index.json?v=test');
      return {json:async () => voices};
    },
    ParkDownloads:{focus:(...args) => actions.push(args), leave:() => actions.push('leave')},
    ParkAtlas:{hero:() => '', buddyShelf:() => '', buddyCards:() => ''},
    ParkDirectory:{mount() {}, courseFinished:() => false},
    AiConnection:{snapshot:() => ({available:true}), status:async () => ({available:true})}
  });
  browser.window = browser;
  for (const file of ['learners','lesson-stars','ai-curriculum-v2','ai-lessons','ai-progress','ai-requests',
    'ai-lesson-assets','ai-glacier']) vm.runInContext(read('src/' + file + '.js'), browser);
  vm.runInContext(read('assets/ai/art-map.js'), browser);
  browser.ForestLearners.create('测试孩子','叶');
  return {browser, network, actions, values};
}

test('Glacier downloads use only published local materials and never connect a model or create a round', async () => {
  const {browser, network, actions, values} = glacier();
  const before = new Map(values);
  const {paths} = browser.AiLessonAssets;
  const cache = {self:{}};
  vm.runInNewContext(read('assets/image-cache.js'), cache);
  vm.runInNewContext(read('assets/audio-cache.js'), cache);
  assert.equal((await paths('unknown')).length, 0);
  assert.deepEqual(network, []);
  const art = file => browser.AiArtwork[file] || file;
  for (const lesson of browser.AiLessons.all()) {
    const media = await paths(lesson.id), files = new Set(media);
    assert.equal(files.size, media.length);
    const includes = file => assert.ok(files.has(file), lesson.id + ' missing ' + file);
    includes(art(lesson.coverArt || 'assets/ai/covers/' + lesson.id + '.webp'));
    includes(art('assets/ai/scene.webp'));
    includes('assets/ai/badge-glacier.webp');
    for (const file of files) {
      assert.match(file, /^assets\/[a-z0-9/-]+\.(mp3|webp|svg)$/);
      assert.ok(cache.self.NUMBER_FOREST_IMAGES[file] || cache.self.NUMBER_FOREST_AUDIO[file] || audio[file], file);
    }
    for (const [file] of JSON.stringify(lesson).matchAll(/assets\/[a-z0-9/-]+\.(?:webp|mp3)/g)) includes(art(file));
    for (const {id} of browser.AiLessons.companions) {
      includes(art('assets/ai/' + id + '.webp'));
      includes(voices[id][lesson.voiceIntroKey || lesson.id]);
      for (const [i, page] of lesson.teaching.entries()) includes(voices[id][page.voiceKey || lesson.id + ':teach:' + i]);
      for (const s of lesson.stages) {
        includes(voices[id][s.voiceKey || s.evidence?.voiceKey || s.brief?.voiceKey || lesson.id + ':' + s.id]);
        if (s.sketch?.enabled) includes(voices[id]['sketch-help']);
        for (const item of [...s.items || [], ...s.groups || [], ...s.choices || [], ...s.responseOptions || [], ...s.trial?.options || []]) {
          includes(voices[id]['label:' + item.label]);
        }
      }
    }
  }
  assert.deepEqual(network, ['assets/ai/voice-index.json?v=test']);
  assert.deepEqual(actions, []);
  assert.deepEqual(values, before);
  assert.ok((await paths('ai-16')).includes('assets/preschool/reading/zh08-envelope.webp'));
  assert.ok((await paths('ai-08')).includes('assets/preschool/oasis-cards/fish.webp'));
  assert.ok(!(await paths('ai-13')).includes(voices.xiaobei['ai-22']));
});

test('automatic Glacier downloads wait for the original model and image checks and leave with the lesson', async () => {
  const {browser, actions} = glacier();
  await browser.AiGlacier.open('ai-13');
  assert.deepEqual(actions, []);
  const capabilities = {text:true,image:false};
  browser.AiConnection.status = async () => ({available:true,config:{provider:'openrouter',model:'fixture',capabilities}});
  await browser.AiGlacier.open('ai-20');
  assert.deepEqual(actions, []);
  capabilities.image = true;
  await browser.AiGlacier.open('ai-20');
  assert.deepEqual(actions, [['ai','ai-20']]);
  browser.AiGlacier.openParent();
  assert.deepEqual(actions, [['ai','ai-20'],'leave']);
  await browser.AiGlacier.open('ai-13');
  browser.AiGlacier.leave();
  assert.deepEqual(actions, [['ai','ai-20'],'leave',['ai','ai-13'],'leave']);
});
