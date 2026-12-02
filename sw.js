/* Number Forest: project-scoped offline shell, illustrations and played voices. */
'use strict';

importScripts('assets/image-cache.js');
const IMAGES = self.NUMBER_FOREST_IMAGES;
const VERSION = '0.14.0-preview.5';
const SCOPE = new URL(self.registration.scope);
const PREFIX = 'number-forest:' + SCOPE.pathname + ':';
const CACHES = Object.freeze({
  shell: PREFIX + VERSION + ':shell',
  art: PREFIX + 'images-v1',
  audio: PREFIX + VERSION + ':audio'
});
const SHELL = [
  'index.html', 'assets/languages/offline.json', 'src/learners.js', 'src/park-catalog.js', 'src/park-views.js', 'src/language-lessons.js', 'src/park-shell.js',
  'styles/parks.css', 'styles/language-lessons.css', 'styles/park-shell.css',
  'styles/main.css', 'styles/playful.css', 'styles/badges.css', 'styles/formulas.css', 'styles/assessment.css', 'styles/practice.css',
  'styles/storybook.css', 'styles/decimal.css', 'styles/negative.css', 'styles/parity.css', 'styles/negative-operations.css', 'styles/remainder.css',
  'src/core.js', 'src/catalog.js', 'assets/chapters/manifest.js', 'src/assessment.js', 'src/formulas.js', 'src/views.js', 'src/feedback.js', 'src/audio.js',
  'src/effects.js', 'src/badge-art.js', 'src/speech.js', 'src/narration.js',
  'src/story-interactions.js', 'src/companion.js', 'assets/companion/manifest.js', 'assets/companion/voice/manifest.js', 'src/cache.js', 'src/app.js',
  'src/chapters/decimal.js', 'src/chapters/negative.js', 'src/chapters/parity.js',
  'src/chapters/negative-operations.js', 'src/negative-operation-view.js', 'src/chapters/remainder.js', 'src/remainder-view.js',
  'assets/voice/manifest.js', 'assets/narration/voice/manifest.js', 'assets/remainder/voice/manifest.js'
];
const INDEX = new URL('index.html', SCOPE).href;
const SHELL_SET = new Set(SHELL);
const FIRST_IMAGES = ['assets/parks/preschool.webp', 'assets/acorn.svg', 'assets/storybook/forest-world.webp',
  'assets/languages/oasis.webp', 'assets/languages/bay.webp', 'assets/companion/lili-idle.webp'];

function relativePath(url) {
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return null;
  let relative;
  try { relative = decodeURIComponent(url.pathname.slice(SCOPE.pathname.length)); }
  catch (_) { return null; }
  if (relative.split('/').some(part => part === '.local' || part === '.git' || part === '..')) return null;
  return relative;
}

function kindOf(url) {
  const path = relativePath(url);
  if (path === null) return null;
  if (path === '' || path === 'index.html') return 'document';
  if (path === 'version.json') return 'version';
  if (path === 'assets/chapters/manifest.js' || path === 'assets/voice/manifest.js' || path === 'assets/companion/voice/manifest.js' || path === 'assets/narration/voice/manifest.js' || path === 'assets/remainder/voice/manifest.js') return 'manifest';
  if (SHELL_SET.has(path)) return 'shell';
  if (Object.hasOwn(IMAGES, path)) return 'art';
  if (/^assets\/(?:music|voice|companion\/voice|narration\/voice|remainder\/voice|languages\/voice)\/[a-zA-Z0-9_./-]+\.(mp3|m4a|aac|ogg|wav|webm)$/i.test(path)) return 'audio';
  return null;
}

function keyOf(url) {
  const key = new URL(url);
  key.hash = '';
  // A deployed HTML version shares its own precache entries. Other versions
  // retain separate keys, so a fresh HTML response cannot receive older JS.
  if (key.searchParams.get('v') === VERSION) key.searchParams.delete('v');
  return key.href;
}

function cacheable(response) {
  if (!response || response.status !== 200 || response.type === 'opaque') return false;
  return !response.url || relativePath(new URL(response.url)) !== null;
}

function audioResponse(response) {
  return cacheable(response) && /^audio\//i.test(response.headers.get('Content-Type') || '');
}

async function remember(cache, key, response) {
  if (!cacheable(response)) return;
  try { await cache.put(key, response.clone()); }
  catch (_) { /* A full storage quota must not interrupt the game or playback. */ }
}

function imageKey(path, revision = IMAGES[path]) {
  const url = new URL(path, SCOPE);
  url.searchParams.set('rev', revision);
  return url.href;
}

async function imageDigest(response) {
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

const fetchingImages = new Map();
async function loadImage(path, background = false) {
  let job = fetchingImages.get(path);
  if (!job) {
    job = (async () => {
      const key = imageKey(path);
      let cache;
      try {
        cache = await caches.open(CACHES.art);
        const saved = await cache.match(key);
        if (saved) return {response:saved, stored:true};
      } catch (_) { /* The network remains usable when browser storage is unavailable. */ }
      const response = await fetch(key, {cache:'no-store', priority:background ? 'low' : 'auto'});
      if (!cacheable(response) || await imageDigest(response) !== IMAGES[path]) throw new Error('Image revision unavailable: ' + path);
      try {
        if (cache) {
          await cache.put(key, response.clone());
          return {response, stored:true};
        }
      } catch (_) { /* Still deliver the verified image to the foreground. */ }
      return {response, stored:false};
    })().finally(() => fetchingImages.delete(path));
    fetchingImages.set(path, job);
  }
  const result = await job;
  return {response:background ? null : result.response.clone(), stored:result.stored};
}

async function foregroundImage(path) {
  try { return (await loadImage(path)).response; }
  catch (_) {
    // A failed update must never overwrite a working revision.
    try {
      const cache = await caches.open(CACHES.art);
      const previous = await cache.match(new URL(path, SCOPE).href, {ignoreSearch:true});
      if (previous) return previous;
      // The previous release may still own the only copy if quota prevented migration.
      for (const name of (await caches.keys()).filter(legacyArt)) {
        const old = await (await caches.open(name)).match(new URL(path, SCOPE).href, {ignoreSearch:true});
        if (old && /^image\//i.test(old.headers.get('Content-Type') || '')) return old;
      }
    } catch (_) {}
    return new Response('Image temporarily unavailable.', {status:503});
  }
}

function legacyArt(name) {
  return name.startsWith(PREFIX) && name.endsWith(':art');
}

async function migrateImages(cache, oldCaches) {
  for (const name of oldCaches) {
    const old = await caches.open(name);
    for (const request of await old.keys()) {
      const path = relativePath(new URL(request.url));
      if (!Object.hasOwn(IMAGES, path)) continue;
      const key = imageKey(path);
      if (await cache.match(key)) continue;
      const saved = await old.match(request);
      if (!cacheable(saved) || !/^image\//i.test(saved.headers.get('Content-Type') || '')) continue;
      // Old releases used bare URLs. Preserve their actual digest, including a
      // changed picture that may be the only working copy during an outage.
      const migratedKey = imageKey(path, await imageDigest(saved));
      if (!await cache.match(migratedKey)) await cache.put(migratedKey, saved);
    }
  }
}

let warmingImages;
function warmImages() {
  if (warmingImages) return warmingImages;
  warmingImages = (async () => {
    const cache = await caches.open(CACHES.art);
    const legacy = (await caches.keys()).filter(legacyArt);
    if (legacy.length) await migrateImages(cache, legacy);
    const existing = await cache.keys();
    const cached = new Set(existing.map(request => request.url));
    const urls = [...new Set([...FIRST_IMAGES.filter(path => Object.hasOwn(IMAGES, path)), ...Object.keys(IMAGES)])];
    const queue = urls.filter(path => !cached.has(imageKey(path)));
    const retry = [];
    let storageFull = false;
    async function fill(paths, failed) {
      while (paths.length && !storageFull) {
        const path = paths.shift();
        try {
          if (!(await loadImage(path, true)).stored) storageFull = true;
        } catch (_) { if (failed) failed.push(path); }
      }
    }
    await Promise.all([fill(queue, retry), fill(queue, retry)]);
    if (retry.length && !storageFull) await fill(retry);
    // Keep the previous bytes for an interrupted replacement. Only inspect
    // entries from the starting snapshot; another worker may be warming new art.
    for (const request of existing) {
      const path = relativePath(new URL(request.url));
      if (!Object.hasOwn(IMAGES, path) || (request.url !== imageKey(path) && await cache.match(imageKey(path)))) {
        await cache.delete(request);
      }
    }
    for (const name of legacy) await caches.delete(name);
  })().catch(() => { /* Reopen, reconnect, or a direct request can resume warming. */ })
    .finally(() => { warmingImages = null; });
  return warmingImages;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(CACHES.shell);
    const queue = SHELL.slice();
    async function fetchShell() {
      while (queue.length) {
        const url = new URL(queue.shift(), SCOPE).href;
        if (await shell.match(url)) continue;
        const response = await fetch(new Request(url, {cache:'reload'}));
        if (!cacheable(response)) throw new Error('Offline shell unavailable: ' + url);
        await shell.put(url, response);
      }
    }
    await Promise.all(Array.from({length:3}, fetchShell));
    await self.skipWaiting();
  })());
});

// Pictures warm independently. Only a visited subject downloads its audio pack.
const warming = new Map();
async function warmSubject(subject) {
  let paths = [];
  if (subject !== 'math') {
    const shell = await caches.open(CACHES.shell);
    const url = new URL('assets/languages/offline.json', SCOPE).href;
    const response = await shell.match(url) || await fetch(url);
    paths = (await response.json())[subject].filter(path => path.endsWith('.mp3'));
  }
  paths.push('assets/music/' + subject + '.mp3');
  const cache = await caches.open(CACHES.audio);
  async function fill() {
    while (paths.length) {
      const url = new URL(paths.shift(), SCOPE).href;
      if (await cache.match(url)) continue;
      const response = await fetch(url, {cache:'reload'});
      if (audioResponse(response)) await cache.put(url, response);
    }
  }
  await Promise.all(Array.from({length:4}, fill));
}
self.addEventListener('message', event => {
  if (event.data?.type === 'warm-images') {
    event.waitUntil((async () => {
      await warmImages();
      if (event.source?.type !== 'window') return;
      // Advance a displayed image's URL only after its verified replacement
      // is available. Otherwise a decoded fallback can linger at the new URL.
      try {
        const cache = await caches.open(CACHES.art);
        const saved = new Set((await cache.keys()).map(request => request.url));
        const available = Object.fromEntries(Object.entries(IMAGES).filter(([path]) => saved.has(imageKey(path))));
        event.source.postMessage({type:'image-revisions', images:available});
      } catch (_) { /* Storage can be revoked or the client can have closed. */ }
    })());
    return;
  }
  const subject = event.data?.subject;
  if (event.data?.type !== 'visit-subject' || !['math','english','chinese'].includes(subject)) return;
  if (!warming.has(subject)) warming.set(subject, warmSubject(subject).catch(() => {}).finally(() => warming.delete(subject)));
  event.waitUntil(warming.get(subject));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set(Object.values(CACHES));
    const stale = (await caches.keys()).filter(name => name.startsWith(PREFIX) && !keep.has(name) && !legacyArt(name));
    await Promise.all(stale.map(name => caches.delete(name)));
    await self.clients.claim();
    // A separate message event lets fetch run while the optional artwork warms.
    self.registration.active?.postMessage({type:'warm-images'});
  })());
});

async function networkFirst(request, key) {
  const cache = await caches.open(CACHES.shell);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(request, { cache: 'no-store', signal: controller.signal });
    if (cacheable(response)) {
      await remember(cache, key, response);
      return response;
    }
    const saved = await cache.match(key);
    return saved || response;
  } catch (_) {
    const saved = await cache.match(key);
    return saved || new Response('This page is not available offline yet.', {
      status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  } finally { clearTimeout(timeout); }
}

async function staleWhileRevalidate(event, cacheName, key) {
  const cache = await caches.open(cacheName);
  const saved = await cache.match(key);
  const fresh = fetch(event.request).then(async response => {
    await remember(cache, key, response);
    return response;
  }).catch(() => null);
  event.waitUntil(fresh.then(() => {}));
  if (saved) return saved;
  return await fresh || new Response('This resource is not available offline yet.', { status: 503 });
}

async function byteRange(response, range) {
  const body = await response.arrayBuffer();
  const size = body.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start, end;
  if (match && (match[1] || match[2])) {
    if (!match[1]) {
      const suffix = Number(match[2]);
      start = suffix > 0 ? Math.max(0, size - suffix) : size;
      end = size - 1;
    } else {
      start = Number(match[1]);
      end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    }
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size, 'Accept-Ranges': 'bytes' } });
  }
  const headers = new Headers(response.headers);
  headers.delete('Content-Encoding');
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Accept-Ranges', 'bytes');
  return new Response(body.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers });
}

async function voice(request, key) {
  const cache = await caches.open(CACHES.audio);
  const range = request.headers.get('Range');
  let response = await cache.match(key);
  if (!response) {
    // Safari may request a small range before any full-file request. Fetch the
    // complete file once so later playback and ranges work without a network.
    const headers = new Headers(request.headers);
    headers.delete('Range');
    headers.delete('If-Range');
    try {
      response = await fetch(new Request(request, { headers, cache:'reload' }));
      if (audioResponse(response)) await remember(cache, key, response);
    } catch (_) {
      return new Response('This voice has not been downloaded yet.', { status: 503 });
    }
  }
  // Never treat a partial upstream response as a complete cached audio file.
  if (range && audioResponse(response)) return byteRange(response, range);
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const kind = kindOf(url);
  if (!kind) return;
  if (kind === 'document') event.respondWith(networkFirst(request, INDEX));
  else if (kind === 'version' || kind === 'manifest') event.respondWith(networkFirst(request, keyOf(url)));
  else if (kind === 'art') event.respondWith(foregroundImage(relativePath(url)));
  else if (kind === 'audio') event.respondWith(voice(request, keyOf(url)));
  else event.respondWith(staleWhileRevalidate(event, CACHES[kind], keyOf(url)));
});
