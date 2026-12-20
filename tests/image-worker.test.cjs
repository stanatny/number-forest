const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash, webcrypto } = require('node:crypto');

const source = fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8');
const scope = 'https://example.test/number-forest/';
const picture = 'assets/acorn.svg';
const oldImage = '<svg><circle r="2"/></svg>';
const newImage = '<svg><circle r="3"/></svg>';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function makeCache(device) {
  const entries = new Map();
  return {
    async match(key, options = {}) {
      const url = typeof key === 'string' ? key : key.url;
      if (options.ignoreSearch) {
        const wanted = new URL(url);
        for (const [saved, response] of entries) {
          const found = new URL(saved);
          if (found.origin === wanted.origin && found.pathname === wanted.pathname) return response.clone();
        }
      }
      return entries.get(url)?.clone();
    },
    async put(url, response) {
      if (device.full) throw new Error('Quota exceeded');
      entries.set(url, response.clone());
    },
    async keys() { return Array.from(entries.keys(), url => new Request(url)); },
    async delete(request) { return entries.delete(request.url); }
  };
}

function makeDevice() {
  const stores = new Map();
  const device = {
    requests: [],
    bytes: () => oldImage,
    caches: {
      async open(name) {
        if (!stores.has(name)) stores.set(name, makeCache(device));
        return stores.get(name);
      },
      async match(key, {cacheName}) { return stores.get(cacheName)?.match(key); },
      async keys() { return [...stores.keys()]; },
      async delete(name) { return stores.delete(name); }
    }
  };
  return device;
}

function startWorker(device, revisions, voices = {}, mathRevision, lessonInventory, letterRevision, aiRevision, englishRevision) {
  const events = {};
  const self = {
    registration: { scope, active:{postMessage() {}} },
    clients: { async claim() {} },
    async skipWaiting() { device.activated = true; },
    addEventListener(name, listener) { events[name] = listener; }
  };
  vm.runInNewContext(source, {
    self, URL, Response, Request, Headers, crypto: webcrypto, caches: device.caches,
    AbortController, setTimeout: device.timeout || setTimeout, clearTimeout,
    importScripts(file, audio) {
      assert.equal(audio, 'assets/audio-cache.js');
      self.NUMBER_FOREST_AUDIO = voices;
      self.NUMBER_FOREST_MATH_AUDIO_REVISION = mathRevision;
      self.NUMBER_FOREST_LETTER_AUDIO_REVISION = letterRevision;
      self.NUMBER_FOREST_AI_AUDIO_REVISION = aiRevision;
      self.NUMBER_FOREST_ENGLISH_AUDIO_REVISION = englishRevision;
      self.NUMBER_FOREST_PRESCHOOL_INVENTORY = lessonInventory;
      assert.equal(file, 'assets/image-cache.js');
      self.NUMBER_FOREST_IMAGES = revisions;
    },
    async fetch(input, options) {
      const url = new URL(typeof input === 'string' ? input : input.url);
      const asset = url.pathname.slice(new URL(scope).pathname.length);
      device.requests.push(asset);
      if (device.respond) return device.respond(url, options);
      return new Response(device.bytes(asset), { headers: { 'Content-Type': asset.endsWith('.mp3') ? 'audio/mpeg' : asset.endsWith('.json') ? 'application/json' : 'image/svg+xml' } });
    }
  });
  return {
    lifecycle(name) {
      let job;
      events[name]({waitUntil(promise) { job = promise; }});
      assert.ok(job);
      return job;
    },
    fetch(relative, headers) {
      let result;
      events.fetch({ request: new Request(new URL(relative, scope), {headers}), respondWith(promise) { result = promise; } });
      assert.ok(result, 'SW should handle ' + relative);
      return result;
    },
    async command(data,id='client',onProgress) {
      const replies = [];
      const port = {close(){},postMessage(result){
        replies.push(structuredClone(result));
        if (result.state === 'progress' && onProgress) onProgress(result,port);
      }};
      let job;
      events.message({source:{id},ports:[port],data:{version:require('../package.json').version,...data},
        waitUntil(promise) { job = promise; }});
      assert.ok(job);
      await job;
      return replies;
    },
    warm(data = {type:'warm-images'}) {
      const jobs = [];
      events.message({data, waitUntil(promise) { jobs.push(promise); }});
      assert.ok(jobs.length, 'SW should keep background work alive');
      return Promise.all(jobs);
    }
  };
}

test('concurrent image URL aliases share a fetch and return independently readable bodies', async () => {
  const device = makeDevice();
  const worker = startWorker(device, { [picture]: digest(oldImage) });
  const responses = await Promise.all([worker.fetch(picture + '?v=0.13'), worker.fetch(picture + '?v=preview')]);
  assert.deepEqual(await Promise.all(responses.map(r => r.text())), [oldImage, oldImage]);
  assert.equal(await (await worker.fetch(picture)).text(), oldImage);
  assert.deepEqual(device.requests, [picture]);
});

test('bad replacement bytes preserve the last verified image, and failed writes can be retried', async () => {
  const device = makeDevice();
  const before = startWorker(device, { [picture]: digest(oldImage) });
  device.bytes = () => '<html>not yet deployed</html>';
  assert.equal((await before.fetch(picture)).status, 503);
  device.bytes = () => oldImage;
  assert.equal(await (await before.fetch(picture)).text(), oldImage);

  const after = startWorker(device, { [picture]: digest(newImage) });
  device.bytes = () => '<html>deployment in progress</html>';
  assert.equal(await (await after.fetch(picture)).text(), oldImage);
  device.bytes = () => newImage;
  device.full = true;
  assert.equal(await (await after.fetch(picture)).text(), newImage);
  device.full = false;
  assert.equal(await (await after.fetch(picture)).text(), newImage);
  assert.equal(await (await after.fetch(picture)).text(), newImage);
  assert.deepEqual(device.requests, Array(5).fill(picture));
});

test('warming a new image inventory transfers only the picture whose bytes changed', async () => {
  const manifest = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/image-cache.js'), 'utf8'), manifest);
  const files = Object.keys(manifest.self.NUMBER_FOREST_IMAGES);
  const revisions = Object.fromEntries(files.map(file => [file, digest(oldImage)]));
  const device = makeDevice();
  const worker = startWorker(device,revisions);
  await worker.warm();
  assert.deepEqual(device.requests.slice().sort(), [
    'assets/english-roadmap/primary-school-map.webp','assets/parks/preschool.webp','assets/storybook/acorn.webp',
    'assets/storybook/forest-world.webp','assets/languages/oasis.webp','assets/languages/bay.webp','assets/companion/lili-idle.webp'
  ].sort());
  await worker.fetch(picture);

  device.requests.length = 0;
  device.bytes = file => file === picture ? newImage : oldImage;
  const update = startWorker(device, { ...revisions, [picture]: digest(newImage) });
  await update.warm();
  await update.warm();
  assert.equal(await (await update.fetch(picture + '?v=older')).text(), newImage);
  assert.deepEqual(device.requests, [picture]);
});

test('upgrading a legacy art cache keeps a same-name replacement usable during a failed deploy', async () => {
  const device = makeDevice();
  const oldCache = await device.caches.open('number-forest:/number-forest/:0.14.0-preview.3:art');
  await oldCache.put(new URL(picture + '?v=0.13.0', scope).href,
    new Response(oldImage, {headers:{'Content-Type':'image/svg+xml'}}));
  const update = startWorker(device, { [picture]: digest(newImage) });
  device.bytes = () => 'incomplete';
  await update.warm();
  assert.equal(await (await update.fetch(picture)).text(), oldImage);
  device.bytes = () => newImage;
  await update.warm();
  assert.equal(await (await update.fetch(picture)).text(), newImage);
});

const hello = 'assets/languages/voice/fanfan-greeting.mp3';
const music = 'assets/music/park.mp3';
const q = 'assets/voice/serena-test.mp3';
const mathIndex = 'assets/math-audio-cache.json';

test('startup primes common voices, not the math library; cached foreground ranges are network-free', async () => {
  const device = makeDevice(), abc = 'audio-0123456789';
  device.bytes = () => abc;
  const worker = startWorker(device, {}, { [hello]: digest(abc), [music]: digest(abc) });
  const [, range] = await Promise.all([worker.warm(), worker.fetch(hello, {Range:'bytes=0-1'})]);
  assert.equal(range.status, 206);
  assert.equal(range.headers.get('Content-Range'), 'bytes 0-1/' + abc.length);
  assert.equal(await range.text(), 'au');
  assert.deepEqual(device.requests.sort(), [hello,music].sort());
  device.bytes = () => { throw new Error('offline'); };
  assert.equal(await (await worker.fetch(hello, {Range:'bytes=-3'})).text(), '789');
  assert.equal((await worker.fetch(hello, {Range:'bytes=999-'})).status, 416);
  assert.equal(await (await worker.fetch(music+'?v=past')).text(), abc);
  assert.equal(device.requests.length, 2);
});

test('updates keep unchanged audio and math indices; refuse old voice bytes and resume interrupted downloads', async () => {
  const device = makeDevice(), index = JSON.stringify({[q]:digest('question')});
  const voices = { [hello]: digest('voice-1'), [music]: digest('park') };
  const audio = { [hello]:'voice-1', [music]:'park', [q]:'question', [mathIndex]:index };
  device.bytes = path => audio[path];
  const a = startWorker(device, {}, voices, digest(index));
  await a.warm();
  assert.deepEqual(device.requests.slice().sort(), [hello,music].sort());
  await a.warm({type:'prime-audio',paths:[q,q]});
  assert.equal(await (await a.fetch(q)).text(),'question');
  assert.deepEqual(device.requests.slice(-2), [mathIndex,q]);
  device.requests.length = 0;
  const b = startWorker(device, {}, {...voices, [hello]:digest('voice-2')}, digest(index));
  assert.equal((await b.fetch(hello)).status, 503);
  assert.equal(await (await b.fetch(music)).text(), 'park');
  assert.equal(await (await b.fetch(q)).text(), 'question');
  audio[hello] = 'voice-2';
  await b.warm(); await b.warm({type:'tidy-audio'});
  assert.equal(await (await b.fetch(hello)).text(),'voice-2');
  assert.deepEqual(device.requests, [hello,hello]);
});

test('verified legacy recordings migrate offline without deleting another project cache', async () => {
  const device = makeDevice(), names = ['number-forest:/number-forest/:preview.7:audio','number-forest:/separate/:preview.7:audio'];
  for (const name of names) {
    const cache = await device.caches.open(name);
    await cache.put(new URL(music, scope).href, new Response('park', {headers:{'Content-Type':'audio/mpeg'}}));
  }
  const worker = startWorker(device, {}, {[music]:digest('park')});
  device.bytes = () => { throw new Error('offline'); };
  await worker.warm({type:'tidy-audio'});
  assert.equal(await (await worker.fetch(music)).text(), 'park');
  assert.deepEqual(device.requests, []);
  assert.ok((await device.caches.keys()).includes(names[1]));
  assert.ok(!(await device.caches.keys()).includes(names[0]));
});

test('audio inventories match deployed recordings while math, letter and AI indices stay off startup', () => {
  require('node:child_process').execFileSync(process.execPath, ['scripts/image-cache.mjs','--audio','--check'], {cwd:path.resolve(__dirname,'..')});
  const manifest = { self:{} };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../assets/audio-cache.js'),'utf8'), manifest);
  assert.ok(manifest.self.NUMBER_FOREST_AUDIO[hello]);
  assert.ok(manifest.self.NUMBER_FOREST_AUDIO[music]);
  assert.ok(Object.keys(manifest.self.NUMBER_FOREST_AUDIO).length < 200);
  const math = fs.readFileSync(path.resolve(__dirname,'../assets/math-audio-cache.json'));
  assert.equal(digest(math), manifest.self.NUMBER_FOREST_MATH_AUDIO_REVISION);
  assert.ok(Object.keys(JSON.parse(math)).length > 1000);
  const letters = fs.readFileSync(path.resolve(__dirname,'../assets/languages/letter-audio-cache.json'));
  assert.equal(digest(letters),manifest.self.NUMBER_FOREST_LETTER_AUDIO_REVISION);
  assert.equal(Object.keys(JSON.parse(letters)).length,44);
  assert.equal(manifest.self.NUMBER_FOREST_AUDIO['assets/languages/voice/fanfan-z.mp3'],undefined);
  const english = fs.readFileSync(path.resolve(__dirname,'../assets/english-roadmap/audio-cache.json'));
  assert.equal(digest(english),manifest.self.NUMBER_FOREST_ENGLISH_AUDIO_REVISION);
  const englishPaths = Object.keys(JSON.parse(english)).sort();
  const editions = require('../src/english-roadmap.js').flatMap(lesson => lesson.previousEdition ? [lesson,lesson.previousEdition] : [lesson]);
  const expected = editions.flatMap(lesson => lesson.steps.flatMap((step,i) =>
    ['finn','piper'].flatMap(role => {
      const name = lesson.id+'-'+i+'-'+role+'.mp3';
      const question = 'assets/english-roadmap/questions/'+(step.questionStem || lesson.id+'-'+i)+'-'+role+'.mp3';
      return step.audio ? [question, 'assets/english-roadmap/voice/'+name] : [question];
    })));
  assert.deepEqual(englishPaths, [...new Set(expected)].sort());
  assert.ok(englishPaths.every(file => !manifest.self.NUMBER_FOREST_AUDIO[file]));
  const ai = fs.readFileSync(path.resolve(__dirname,'../assets/ai/audio-cache.json'));
  assert.equal(digest(ai),manifest.self.NUMBER_FOREST_AI_AUDIO_REVISION);
  assert.ok(Object.keys(JSON.parse(ai)).length>=400);
  assert.ok(Object.keys(JSON.parse(ai)).every(file=>/^assets\/ai\/(?:voice|retakes|recordings|learning-checks)\//.test(file)));
  assert.ok(!Object.keys(manifest.self.NUMBER_FOREST_AUDIO).some(file=>/^assets\/ai\/(?:voice|retakes|recordings|learning-checks)\//.test(file)));
});

test('letter recordings load their own small index and replay offline with the selected accent', async () => {
  const device=makeDevice(), path='assets/languages/letter-audio-cache.json';
  const gb='assets/languages/voice/fanfan-z.mp3', us='assets/languages/voice/paopao-z.mp3';
  const index=JSON.stringify({[gb]:digest('zed'),[us]:digest('zee')});
  device.bytes=file=>({[path]:index,[gb]:'zed',[us]:'zee'})[file];
  const worker=startWorker(device,{}, {},undefined,undefined,digest(index));
  await worker.warm({type:'prime-audio',paths:[gb,us]});
  assert.equal(device.requests.filter(file=>file===path).length,1);
  assert.ok(!device.requests.includes(mathIndex));
  device.bytes=()=>{throw Error('offline');};
  assert.equal(await (await worker.fetch(gb)).text(),'zed');
  assert.equal(await (await worker.fetch(us)).text(),'zee');
});

test('English instructions and listening materials replay as distinct recordings offline', async () => {
  const device=makeDevice();
  const prefix='assets/english-roadmap/';
  const instruction=prefix+'questions/en-garden-shed-2-finn.mp3';
  const listening=prefix+'voice/en-garden-shed-2-finn.mp3';
  const clips={[instruction]:'read the question', [listening]:'hear the clue'};
  const index=JSON.stringify({[instruction]:digest(clips[instruction]),[listening]:digest(clips[listening])});
  device.bytes=file => file===prefix+'audio-cache.json' ? index : clips[file];
  const open=()=>startWorker(device,{}, {},undefined,undefined,undefined,undefined,digest(index));
  const player=open();
  assert.equal(await (await player.fetch(instruction)).text(), clips[instruction]);
  assert.ok(!device.requests.includes(listening));
  assert.equal(await (await player.fetch(listening)).text(), clips[listening]);
  const downloads=device.requests.slice();
  device.bytes=()=>{ throw new Error('offline'); };
  const reopened=open();
  assert.equal(await (await reopened.fetch(instruction,{Range:'bytes=0-3'})).text(),'read');
  assert.equal(await (await reopened.fetch(listening)).text(),clips[listening]);
  assert.deepEqual(device.requests,downloads);
});

const aiIndex='assets/ai/audio-cache.json';
const polarVoice='assets/ai/voice/xiaobei-welcome-fixture.mp3';
const foxVoice='assets/ai/voice/xueya-welcome-fixture.mp3';
test('first AI playback fetches only its own index, switches peers and replays both voices offline',async()=>{
  const device=makeDevice(),index=JSON.stringify({[polarVoice]:digest('polar voice'),[foxVoice]:digest('fox voice')});
  device.bytes=file=>({[aiIndex]:index,[polarVoice]:'polar voice',[foxVoice]:'fox voice'})[file];
  const worker=startWorker(device,{}, {},undefined,undefined,undefined,digest(index));
  await worker.warm();assert.deepEqual(device.requests,[],'unvisited AI does not add a startup index download');
  await Promise.all([worker.warm({type:'prime-audio',paths:[polarVoice]}),worker.fetch(polarVoice)]);
  assert.deepEqual(device.requests,[aiIndex,polarVoice]);
  await worker.warm({type:'prime-lesson',audio:[foxVoice],art:[]});
  assert.equal(await (await worker.fetch(foxVoice)).text(),'fox voice');
  assert.deepEqual(device.requests,[aiIndex,polarVoice,foxVoice]);
  const requests=device.requests.slice();device.bytes=()=>{throw Error('offline');};
  const reopened=startWorker(device,{}, {},undefined,undefined,undefined,digest(index));
  await reopened.warm({type:'tidy-audio'});
  assert.equal(await (await reopened.fetch(polarVoice)).text(),'polar voice');
  assert.equal(await (await reopened.fetch(foxVoice,{Range:'bytes=0-2'})).text(),'fox');
  assert.deepEqual(device.requests,requests);
  assert.ok(!device.requests.includes(mathIndex));
  assert.ok(!device.requests.includes('assets/languages/letter-audio-cache.json'));
  assert.ok(!device.requests.includes('assets/preschool/audio-inventory.json'));
});

test('AI indices verify their digest and changed inventories prune only stale AI entries',async()=>{
  const device=makeDevice(),first=JSON.stringify({[polarVoice]:digest('polar voice'),[foxVoice]:digest('fox voice')});
  const audio={[aiIndex]:'incomplete',[polarVoice]:'polar voice',[foxVoice]:'fox voice'};
  device.bytes=file=>audio[file];
  const worker=startWorker(device,{}, {},undefined,undefined,undefined,digest(first));
  assert.equal((await worker.fetch(polarVoice)).status,503);
  assert.deepEqual(device.requests,[aiIndex],'unverified indices never permit a clip fetch');
  audio[aiIndex]=first;await worker.warm({type:'prime-audio',paths:[polarVoice,foxVoice]});
  const nextVoice='assets/ai/retakes/xueya-next-fixture.mp3';
  const next=JSON.stringify({[polarVoice]:digest('polar voice'),[nextVoice]:digest('new fox voice')});
  audio[aiIndex]=next;audio[nextVoice]='new fox voice';device.requests.length=0;
  const updated=startWorker(device,{}, {},undefined,undefined,undefined,digest(next));
  await updated.warm({type:'tidy-audio'});
  assert.deepEqual(device.requests,[aiIndex]);
  assert.equal(await (await updated.fetch(polarVoice)).text(),'polar voice');
  assert.equal(await (await updated.fetch(nextVoice)).text(),'new fox voice');
  assert.equal((await updated.fetch(foxVoice)).status,503,'a removed voice is not served under the current inventory');
  const keys=(await (await device.caches.open('number-forest:/number-forest/:audio-v1')).keys()).map(r=>r.url);
  assert.ok(keys.includes(new URL(aiIndex+'?rev='+digest(next),scope).href));
  assert.ok(!keys.includes(new URL(aiIndex+'?rev='+digest(first),scope).href));
  assert.ok(!keys.some(url=>new URL(url).pathname.endsWith(foxVoice)));
  assert.deepEqual(device.requests,[aiIndex,nextVoice]);
  device.bytes=()=>{throw Error('offline');};
  assert.equal(await (await updated.fetch(nextVoice,{Range:'bytes=0-2'})).text(),'new','a retake also supports offline range playback');
});

test('new AI cue filenames verify their own bytes and survive an older inventory and offline range replay',async()=>{
  const device=makeDevice(),text='a checked project brief instruction',hash=digest(text).slice(0,20);
  const clip='assets/ai/recordings/xiaobei-brief-'+hash+'.mp3';
  device.bytes=()=> 'wrong voice bytes';const worker=startWorker(device,{});
  assert.equal((await worker.fetch(clip)).status,503,'wrong bytes cannot fill an immutable URL');
  device.bytes=()=>text;assert.equal(await(await worker.fetch(clip)).text(),text);
  await worker.warm({type:'tidy-audio'});
  device.bytes=()=>{throw Error('offline');};
  assert.equal(await(await worker.fetch(clip,{Range:'bytes=2-8'})).text(),text.slice(2,9));
  assert.ok(!device.requests.includes(aiIndex),'a new cue does not depend on a stale AI index');
});
test('shelf narration uses its filename digest for warming, offline replay and byte ranges', async () => {
  const device = makeDevice();
  const recording = 'a little paper boat', hash = digest(recording).slice(0,24);
  const clip = 'assets/library/voice/' + hash + '.mp3';
  const inventoryPath = 'assets/preschool/audio-inventory.json';
  const inventory = JSON.stringify([clip]);
  device.bytes = path => path === inventoryPath ? inventory : 'wrong edition';
  const worker = startWorker(device, {}, {}, undefined, digest(inventory));
  assert.equal((await worker.fetch(clip)).status,503);
  device.bytes = path => path === inventoryPath ? inventory : recording;
  await worker.warm({type:'prime-audio',paths:[clip]});
  await worker.warm({type:'tidy-audio'});
  device.bytes = () => { throw Error('offline'); };
  const range = await worker.fetch(clip, {Range:'bytes=2-7'});
  assert.equal(range.status,206);
  assert.equal(await range.text(), 'little');
  assert.equal(await (await worker.fetch(clip)).text(),recording);
  assert.equal((await worker.fetch('src/release.json')).status,503);
});

test('a new lesson warms only selected illustrations and clips; replacement bytes and ranges are verified offline', async () => {
  const image = 'assets/preschool/reading/pier.webp', unused = 'assets/preschool/reading/museum.webp';
  const original = 'first recording', next = 'new recording';
  const clip = text => 'assets/preschool/fanfan/' + digest(text).slice(0,20) + '.mp3';
  const pack = text => 'assets/preschool/voice-packs/pre-en-06-' + digest(text).slice(0,20) + '.js';
  const catalog = 'assets/preschool/audio-inventory.json';
  const text = '/* lesson map */';
  const firstClip = clip(original), secondClip = clip(next), map = pack(text);
  const input = {[image]:oldImage,[unused]:oldImage,[firstClip]:original,[secondClip]:'wrong bytes',[map]:text};
  const device = makeDevice();
  device.bytes = path => { if (!(path in input)) throw Error('offline'); return input[path]; };
  const first = startWorker(device, {[image]:digest(oldImage), [unused]:digest(oldImage)});
  await first.warm();
  assert.deepEqual(device.requests, []);
  await first.warm({type:'prime-lesson',map,audio:[firstClip],art:[image]});
  assert.deepEqual(device.requests.slice().sort(), [image,firstClip,map].sort());
  assert.equal(await (await first.fetch(map)).text(),text);
  const range = await first.fetch(firstClip,{Range:'bytes=1-3'});
  assert.equal(range.status,206);
  assert.equal(await range.text(),'irs');
  assert.equal(device.requests.length,3);

  input[image]=newImage;
  const inventory = JSON.stringify([secondClip,map]);
  input[catalog]=inventory;
  const updated = startWorker(device,{[image]:digest(newImage),[unused]:digest(oldImage)}, {}, null, digest(inventory));
  await updated.warm();
  assert.equal(await (await updated.fetch(image)).text(),newImage);
  assert.equal((await updated.fetch(secondClip)).status,503);
  input[secondClip]=next;
  assert.equal(await (await updated.fetch(secondClip)).text(),next);
  await updated.warm({type:'tidy-audio'});
  const saved = (await (await device.caches.open('number-forest:/number-forest/:audio-v1')).keys()).map(x=>x.url);
  assert.ok(saved.some(x=>x.includes(secondClip)));
  assert.ok(saved.some(x=>x.includes(map)));
  assert.ok(saved.some(x=>x.includes(firstClip)),'a previous edition that is still open can finish offline');
  await updated.warm({type:'tidy-audio'});
  assert.equal(await (await updated.fetch(firstClip)).text(),original);
  const thirdInventory=JSON.stringify([map,secondClip]);
  input[catalog]=thirdInventory;
  const third=startWorker(device,{[image]:digest(newImage)}, {}, null, digest(thirdInventory));
  await third.warm({type:'tidy-audio'});
  const later=(await (await device.caches.open('number-forest:/number-forest/:audio-v1')).keys()).map(x=>x.url);
  assert.ok(!later.some(x=>x.includes(firstClip)),'an orphan in two successive published inventories is reclaimed');
  assert.ok(later.some(x=>x.includes(secondClip)));
  assert.ok(!device.requests.includes(unused));
});

test('no lesson recording or per-course phrase map belongs to the startup inventories', () => {
  const worker = {self:{}};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../assets/audio-cache.js'),'utf8'),worker);
  assert.ok(!Object.keys(worker.self.NUMBER_FOREST_AUDIO).some(x=>x.startsWith('assets/preschool/')));
  const inventory=fs.readFileSync(path.resolve(__dirname,'../assets/preschool/audio-inventory.json'));
  assert.equal(digest(inventory),worker.self.NUMBER_FOREST_PRESCHOOL_INVENTORY);
  const files=new Set(JSON.parse(inventory));
  for (const name of fs.readdirSync(path.resolve(__dirname,'../assets/library/voice'))) {
    const clip = 'assets/library/voice/' + name;
    assert.ok(files.has(clip));
    assert.ok(!Object.hasOwn(worker.self.NUMBER_FOREST_AUDIO, clip));
  }
  const page={atob};
  const index=fs.readFileSync(path.resolve(__dirname,'../assets/preschool/voice-index.js'));
  // Keep the 6.25 KiB startup budget even with the extended curriculum.
  assert.ok(index.length < 6400, 'voice pack index: ' + index.length + ' bytes');
  vm.runInNewContext(index.toString(),page);
  assert.equal(Object.keys(page.PreschoolVoicePacks).length, 72 + 378);
  assert.equal(Object.keys(page.PreschoolVoicePacks).filter(id=>id.startsWith('pre-')).length,72);
  const bridgeIds = Object.keys(page.PreschoolVoicePacks).filter(id => id.startsWith('bridge-'));
  assert.equal(bridgeIds.length, 378);
  for (const [subject, count] of [['ma',72],['zh',156],['en',150]]) {
    for (let i = 1; i <= count; i++) {
      const id = 'bridge-' + subject + '-' + String(i).padStart(2, '0');
      assert.ok(Object.hasOwn(page.PreschoolVoicePacks, id), 'missing voice pack ' + id);
    }
  }
  for (const [id,pack] of Object.entries(page.PreschoolVoicePacks)) {
    const name='assets/preschool/voice-packs/'+pack+'.js';
    const data=fs.readFileSync(path.resolve(__dirname,'..',name));
    assert.equal(pack,id+'-'+digest(data).slice(0,20));
    assert.ok(files.has(name));
  }
  assert.doesNotMatch(fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),/voice-map\.js/);
});

const edition = require('../package.json').version;
const shellName = release => 'number-forest:/number-forest/:' + release + ':shell';
const indexURL = new URL('index.html', scope).href;
const index = (release, base = '') => '<html>' + base + '<script src="src/cache.js?v=' + release + '"></script></html>';

test('a slow online navigation keeps waiting for new HTML; offline still opens its installed edition', async () => {
  const device = makeDevice();
  const installed = await device.caches.open(shellName(edition));
  await installed.put(indexURL, new Response(index(edition)));
  let releaseResponse;
  let timeoutDelay;
  device.timeout = (_, delay) => { timeoutDelay = delay; };
  device.respond = (_, options) => new Promise((resolve, reject) => {
    assert.equal(options.cache, 'no-store');
    options.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    releaseResponse = resolve;
  });
  const worker = startWorker(device, {});
  const navigation = worker.fetch('');
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(timeoutDelay > 4400, 'a healthy 4.4 second connection must receive fresh HTML');
  releaseResponse(new Response(index('next')));
  assert.equal(await (await navigation).text(), index('next'));
  device.respond = () => { throw new Error('offline'); };
  assert.equal(await (await worker.fetch('index.html?nf-update=next')).text(), index(edition));
  const launcher = new URL('src/open.html', scope).href;
  const nestedEntry = index(edition, '<base href="../">');
  await installed.put(launcher, new Response(nestedEntry));
  assert.equal(await (await worker.fetch('src/open.html?nf-update=next')).text(), nestedEntry);
  const classroom = new URL('src/english.html', scope).href;
  await installed.put(classroom, new Response('English Harbour'));
  assert.equal(await (await worker.fetch('src/english.html?entry=shared')).text(), 'English Harbour');
  // A release probe cannot mistake an offline cache for the server's release.
  for (const probe of ['src/release.json', 'version.json']) {
    await installed.put(new URL(probe, scope).href, new Response('{"version":"stale"}'));
    const unavailable = await worker.fetch(probe);
    assert.equal(unavailable.status,503);
    assert.equal(await unavailable.text(),'');
  }
});

test('new HTML and old open tabs load their own code without contaminating saved shells', async () => {
  const device = makeDevice(), worker = startWorker(device, {});
  const file = 'assets/chapters/manifest.js';
  const canonical = new URL(file, scope).href;
  const older = await device.caches.open(shellName('prior'));
  await older.put(canonical, new Response('old manifest'));
  const current = await device.caches.open(shellName(edition));
  await current.put(canonical, new Response('current manifest'));
  device.respond = (url, options) => {
    assert.equal(options.cache, 'no-store');
    assert.equal(url.searchParams.get('v'), 'next');
    return new Response('next manifest');
  };
  assert.equal(await (await worker.fetch(file + '?v=prior')).text(), 'old manifest');
  assert.equal(await (await worker.fetch(file + '?v=next')).text(), 'next manifest');
  assert.equal(await (await worker.fetch(file + '?v=' + edition)).text(), 'current manifest');
  assert.deepEqual(device.requests, [file]);
});

// Keep per-file aborts real, but skip the wall-clock waits between retries.
function skipBackoff(fn,ms) {
  return setTimeout(fn,ms === 18000 ? ms : 0);
}

test('a temporary failure during installation retries only the missing script', async () => {
  const device = makeDevice();
  device.timeout = skipBackoff;
  const file = 'src/english-classroom.js';
  let attempts = 0;
  device.respond = url => {
    if (url.pathname.endsWith('/index.html')) return new Response(index(edition));
    if (url.pathname.endsWith('/src/open.html')) return new Response(index(edition,'<base href="../">'));
    if (url.pathname.endsWith('/'+file) && ++attempts===1) return new Response(null,{status:503});
    return new Response('complete');
  };
  await startWorker(device,{}).lifecycle('install');
  assert.equal(device.activated,true);
  assert.equal(attempts,2);
  assert.equal(device.requests.filter(path=>path==='styles/parks.css').length,1);
  const saved = await device.caches.open(shellName(edition));
  assert.equal(await (await saved.match(new URL(file,scope).href)).text(),'complete');
});

test('a partial deployment cannot activate and a retry repairs incomplete entries', async () => {
  const device = makeDevice(), worker = startWorker(device, {});
  const saved = await device.caches.open(shellName(edition));
  const file = 'styles/parks.css', url = new URL(file, scope).href;
  await saved.put(url, new Response('partial install'));
  let htmlRelease = 'prior', fallback = true;
  let nestedEntry = index('prior', '<base href="../">');
  device.respond = (request, options) => {
    if (request.pathname.endsWith('/src/open.html')) {
      assert.equal(options.cache, 'no-store');
      assert.equal(request.searchParams.get('v'), edition);
      return new Response(nestedEntry, {headers:{'Content-Type':'text/html'}});
    }
    if (request.pathname.endsWith('/index.html')) {
      assert.equal(options.cache, 'no-store');
      return new Response(index(htmlRelease), {headers:{'Content-Type':'text/html'}});
    }
    if (request.pathname.endsWith(file) && fallback) {
      return new Response('host error', {headers:{'Content-Type':'text/html'}});
    }
    return new Response('complete');
  };
  await assert.rejects(worker.lifecycle('install'), /Matching offline homepage/);
  assert.equal(device.activated, undefined);
  htmlRelease = edition;
  // A release can arrive piecemeal, or a host can return the root page for the nested URL.
  for (const mismatched of [index('prior', '<base href="../">'), index(edition)]) {
    nestedEntry = mismatched;
    await assert.rejects(worker.lifecycle('install'), /src\/open\.html/);
    assert.equal(device.activated, undefined);
    assert.equal(await saved.match(indexURL), undefined);
  }
  nestedEntry = index(edition, '<base href="../">');
  await assert.rejects(worker.lifecycle('install'), /Offline shell unavailable/);
  assert.equal(await saved.match(indexURL), undefined);
  assert.equal(device.activated, undefined);
  fallback = false;
  await worker.lifecycle('install');
  assert.equal(await (await saved.match(url)).text(), 'complete');
  assert.equal(await (await saved.match(indexURL)).text(), index(edition));
  assert.equal(device.activated, true);
  device.respond = () => { throw new Error('offline'); };
  for (const entry of ['', 'index.html', 'src/open.html']) {
    const html = await (await worker.fetch(entry + '?keep=1')).text();
    assert.equal(html, entry === 'src/open.html' ? nestedEntry : index(edition));
    assert.equal(await (await worker.fetch('styles/parks.css?v=' + edition)).text(), 'complete');
  }
});

test('activation retains the preceding shell and cannot delete a newer in-progress installation', async () => {
  const device = makeDevice(), worker = startWorker(device, {});
  for (const release of ['obsolete', 'prior', 'failed', edition, 'installing']) {
    const cache = await device.caches.open(shellName(release));
    if (release !== 'failed' && release !== 'installing') await cache.put(indexURL, new Response(index(release)));
  }
  await worker.lifecycle('activate');
  assert.deepEqual(await device.caches.keys(), ['prior', edition, 'installing'].map(shellName));
});

test('a saved lesson survives a worker restart, including audio ranges and the question index', async () => {
  const device = makeDevice();
  const audio = 'question';
  const index = JSON.stringify({[q]:digest(audio)});
  device.bytes = path => path === q ? audio : path === mathIndex ? index : oldImage;
  const start = () => startWorker(device,{[picture]:digest(oldImage)},{},digest(index));
  const key = 'math:example';
  const replies = await start().command({type:'prepare-pack',key,paths:[picture,q,q],pin:true});
  assert.deepEqual(replies.map(m=>m.done), [0,1,2]);
  assert.deepEqual(replies.at(-1), {state:'done',pinned:true,done:2,total:2});
  device.requests.length = 0;
  device.bytes = () => {throw Error('offline');};
  device.timeout = skipBackoff;
  const next = start();
  assert.deepEqual((await next.command({type:'list-packs'}))[0].ready,{[key]:true});
  assert.equal(await (await next.fetch(picture)).text(),oldImage);
  assert.equal(await (await next.fetch(q,{Range:'bytes=0-2'})).text(),'que');
  assert.deepEqual(device.requests,[]);
  const store = await device.caches.open((await device.caches.keys()).find(name=>name.endsWith('images-v1')));
  await store.delete((await store.keys())[0]);
  assert.deepEqual((await next.command({type:'list-packs'}))[0].ready,{});
  assert.equal((await next.command({type:'prepare-pack',key,paths:[q,picture]})).at(-1).state,'error');
});

test('pause and network failures retain verified files for retry without false completion', async () => {
  const device = makeDevice();
  const paths = Array.from({length:9},(_,i)=>'assets/preschool/'+i+'.webp');
  const worker = startWorker(device,Object.fromEntries(paths.map(path=>[path,digest(oldImage)])));
  const plan = {type:'prepare-pack',key:'chinese:unit',paths,pin:true};
  const pause = (data,port)=>{ if(data.done===1)port.onmessage({data:'pause'}); };
  const interrupted = await worker.command(plan,'client',pause);
  assert.equal(interrupted.at(-1).code,'paused');
  assert.ok(device.requests.length>0 && device.requests.length<paths.length);
  device.bytes = file => file === paths.at(-1) ? 'incorrect' : oldImage;
  assert.equal((await worker.command(plan)).at(-1).state,'error');
  assert.deepEqual((await worker.command({type:'list-packs'}))[0].ready,{});
  device.bytes = ()=>oldImage;
  assert.equal((await worker.command(plan)).at(-1).pinned,true);
  assert.deepEqual(device.requests.sort(),[...paths,paths.at(-1)].sort());
});

function bookDownload() {
  const device = makeDevice();
  device.timeout = skipBackoff;
  const paths = Array.from({length:44},(_,i)=>'assets/book/page-'+i+'.svg');
  const images = Object.fromEntries(paths.map(path=>[path,digest(oldImage)]));
  const plan = {type:'prepare-pack',key:'library:bay-hop-home',paths,pin:true};
  return {device,images,plan};
}

test('one flaky page lets the other 43 files finish, then recovers automatically', async () => {
  const {device,images,plan} = bookDownload();
  const missing = plan.paths[5];
  let attempts = 0;
  device.respond = url => url.pathname.endsWith(missing) && ++attempts<=2 ?
    new Response(null,{status:503}) : new Response(oldImage);
  const worker = startWorker(device,images);
  const replies = await worker.command(plan);
  assert.deepEqual(replies.filter(r=>r.retry).map(r=>[r.retry,r.done]),[[1,43],[2,43]]);
  assert.deepEqual(replies.at(-1),{state:'done',done:44,total:44,pinned:true});
  assert.deepEqual(device.requests,[...plan.paths,missing,missing]);
});

test('exhausted retries keep partial progress across restart without a false Saved state', async () => {
  const {device,images,plan} = bookDownload();
  const missing = plan.paths[1];
  device.respond = url => url.pathname.endsWith(missing) ? new Response(null,{status:503}) : new Response(oldImage);
  const failure = (await startWorker(device,images).command(plan)).at(-1);
  assert.deepEqual(failure,{state:'error',code:'network',done:43,total:44});
  assert.equal(device.requests.filter(path=>path===missing).length,4);
  device.requests.length=0;
  device.respond=null;
  const worker = startWorker(device,images);
  assert.deepEqual((await worker.command({type:'list-packs'}))[0].ready,{});
  assert.equal((await worker.command(plan)).at(-1).pinned,true);
  assert.deepEqual(device.requests,[missing]);
});

test('a pause interrupts the retry delay and a denied file is never retried automatically',async()=>{
  const {device,images,plan} = bookDownload();
  plan.paths = [plan.paths[0]];
  device.respond = ()=>new Response(null,{status:429,headers:{'Retry-After':'2'}});
  const worker = startWorker(device,images);
  const replies = await worker.command(plan,'client',(message,port)=>{
    if (message.retry) queueMicrotask(()=>port.onmessage({data:'pause'}));
  });
  assert.equal(replies.at(-1).code,'paused');
  assert.equal(device.requests.length,1);
  device.respond = ()=>new Response(null,{status:403});
  assert.equal((await worker.command(plan)).at(-1).code,'unavailable');
  assert.equal(device.requests.length,2);
});

test('a response that stalls after headers is aborted and retried before marking it saved',async()=>{
  const {device,images,plan} = bookDownload();
  plan.paths = [plan.paths[0]];
  device.timeout = (fn,ms)=>setTimeout(fn,ms===18000 ? 50 : 0);
  device.respond = (url,{signal})=>device.requests.length===1 ? new Response(new ReadableStream({
    start(controller){signal.addEventListener('abort',()=>controller.error(new Error('lost connection')));}
  })) : new Response(oldImage);
  const replies = await startWorker(device,images).command(plan);
  assert.equal(replies.at(-1).pinned,true);
  assert.equal(device.requests.length,2);
});

test('recency eviction protects pinned materials, other open tabs and shared files',async()=>{
  const device=makeDevice();
  const file = id=>'assets/preschool/'+id+'.webp';
  const names=['saved','a','b','c','d','e','shared'];
  const worker=startWorker(device,Object.fromEntries(names.map(id=>[file(id),digest(oldImage)])));
  const key = id=>'math:'+id;
  const prepare = id=>worker.command({type:'prepare-pack',key:key(id),paths:[file(id),file('shared')],
    pin:id==='saved',focus:true},id==='a'?'second':'first');
  const list = async()=>(await worker.command({type:'list-packs'}))[0].ready;
  for (const id of ['saved','a','b','c','d']) await prepare(id);
  assert.deepEqual(await list(),{'math:saved':true,'math:a':false,'math:b':false,'math:c':false,'math:d':false});
  await worker.command({type:'leave-pack',key:key('a')},'second');
  assert.deepEqual(await list(),{'math:saved':true,'math:b':false,'math:c':false,'math:d':false});
  await worker.command({type:'touch-pack',key:key('b')},'first');
  await prepare('e');
  assert.deepEqual(await list(),{'math:saved':true,'math:b':false,'math:d':false,'math:e':false});
  device.requests.length=0;
  for (const name of names) await worker.fetch(file(name));
  assert.deepEqual(device.requests,[file('a'),file('c')]);
  await worker.command({type:'unpin-pack',key:key('saved')});
  assert.equal((await list())[key('saved')],false);
  assert.equal(Object.keys(await list()).length,3);
});

test('download requests reject unknown resources, mismatched editions and unavailable storage',async()=>{
  const device=makeDevice();
  const worker=startWorker(device,{[picture]:digest(oldImage)});
  const plan={type:'prepare-pack',key:'library:book',paths:[picture],pin:true};
  for(const paths of [[],['api/review'],['https://outside.test/photo.svg'],[picture,'assets/../sw.js']]){
    assert.equal((await worker.command({...plan,paths})).at(-1).code,'invalid');
  }
  assert.equal((await worker.command({...plan,version:'older'})).at(-1).code,'update');
  assert.deepEqual(device.requests,[]);
  device.full=true;
  assert.equal((await worker.command(plan)).at(-1).state,'error');
  assert.deepEqual((await worker.command({type:'list-packs'}))[0].ready,{});
});

test('two manual packs share a background limit without evicting the three most recent lessons',async()=>{
  const device=makeDevice();
  const paths=Array.from({length:12},(_,i)=>'assets/preschool/card-'+i+'.webp');
  const worker=startWorker(device,Object.fromEntries(paths.map(path=>[path,digest(oldImage)])));
  let inFlight=0, high=0;
  device.respond=async()=>{
    high=Math.max(high,++inFlight);
    await new Promise(resolve=>setImmediate(resolve));
    inFlight--;
    return new Response(oldImage,{headers:{'Content-Type':'image/svg+xml'}});
  };
  const prepare=(suffix,files,pin)=>worker.command({type:'prepare-pack',key:'math:'+suffix,paths:files,pin});
  for(let i=0;i<3;i++)await prepare('unit-'+i,[paths[i]],false);
  const results=await Promise.all([prepare('pin-a',paths.slice(3,8),true),prepare('pin-b',paths.slice(8),true)]);
  assert.ok(results.every(replies=>replies.at(-1).pinned));
  assert.equal(high,3);
  assert.equal(Object.keys((await worker.command({type:'list-packs'}))[0].ready).length,5);
});
