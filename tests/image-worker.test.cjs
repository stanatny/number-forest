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
      async keys() { return [...stores.keys()]; },
      async delete(name) { return stores.delete(name); }
    }
  };
  return device;
}

function startWorker(device, revisions, voices = {}, mathRevision) {
  const events = {};
  const self = {
    registration: { scope },
    addEventListener(name, listener) { events[name] = listener; }
  };
  vm.runInNewContext(source, {
    self, URL, Response, Request, Headers, crypto: webcrypto, caches: device.caches,
    importScripts(file, audio) {
      assert.equal(audio, 'assets/audio-cache.js');
      self.NUMBER_FOREST_AUDIO = voices;
      self.NUMBER_FOREST_MATH_AUDIO_REVISION = mathRevision;
      assert.equal(file, 'assets/image-cache.js');
      self.NUMBER_FOREST_IMAGES = revisions;
    },
    async fetch(input) {
      const url = new URL(typeof input === 'string' ? input : input.url);
      const asset = url.pathname.slice(new URL(scope).pathname.length);
      device.requests.push(asset);
      return new Response(device.bytes(asset), { headers: { 'Content-Type': asset.endsWith('.mp3') ? 'audio/mpeg' : asset.endsWith('.json') ? 'application/json' : 'image/svg+xml' } });
    }
  });
  return {
    fetch(relative, headers) {
      let result;
      events.fetch({ request: new Request(new URL(relative, scope), {headers}), respondWith(promise) { result = promise; } });
      assert.ok(result, 'SW should handle ' + relative);
      return result;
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
  await startWorker(device, revisions).warm();
  assert.deepEqual(device.requests.slice().sort(), files.slice().sort());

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

test('both audio inventories match deployed recordings, with large math indices off the startup path', () => {
  require('node:child_process').execFileSync(process.execPath, ['scripts/image-cache.mjs','--audio','--check'], {cwd:path.resolve(__dirname,'..')});
  const manifest = { self:{} };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../assets/audio-cache.js'),'utf8'), manifest);
  assert.ok(manifest.self.NUMBER_FOREST_AUDIO[hello]);
  assert.ok(manifest.self.NUMBER_FOREST_AUDIO[music]);
  assert.ok(Object.keys(manifest.self.NUMBER_FOREST_AUDIO).length < 200);
  const math = fs.readFileSync(path.resolve(__dirname,'../assets/math-audio-cache.json'));
  assert.equal(digest(math), manifest.self.NUMBER_FOREST_MATH_AUDIO_REVISION);
  assert.ok(Object.keys(JSON.parse(math)).length > 1000);
});
