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

function startWorker(device, revisions) {
  const events = {};
  const self = {
    registration: { scope },
    addEventListener(name, listener) { events[name] = listener; }
  };
  vm.runInNewContext(source, {
    self, URL, Response, Request, Headers, crypto: webcrypto, caches: device.caches,
    importScripts(file) {
      assert.equal(file, 'assets/image-cache.js');
      self.NUMBER_FOREST_IMAGES = revisions;
    },
    async fetch(input) {
      const url = new URL(typeof input === 'string' ? input : input.url);
      const asset = url.pathname.slice(new URL(scope).pathname.length);
      device.requests.push(asset);
      return new Response(device.bytes(asset), { headers: { 'Content-Type': 'image/svg+xml' } });
    }
  });
  return {
    fetch(relative) {
      let result;
      events.fetch({ request: new Request(new URL(relative, scope)), respondWith(promise) { result = promise; } });
      assert.ok(result, 'SW should handle ' + relative);
      return result;
    },
    warm() {
      let result;
      events.message({ data: {type:'warm-images'}, waitUntil(promise) { result = promise; } });
      assert.ok(result, 'SW should keep image preloading alive');
      return result;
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
