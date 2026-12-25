/* Number Forest: project-scoped offline shell, illustrations and played voices. */
'use strict';

importScripts('assets/image-cache.js', 'assets/audio-cache.js');
const AUDIO = self.NUMBER_FOREST_AUDIO;
const MATH_INDEX = 'assets/math-audio-cache.json';
const LETTER_INDEX = 'assets/languages/letter-audio-cache.json';
const ENGLISH_INDEX = 'assets/english-roadmap/audio-cache.json';
const AI_INDEX = 'assets/ai/audio-cache.json';
const LESSON_INVENTORY = 'assets/preschool/audio-inventory.json';
const LESSON_GRACE = 'assets/preschool/.previous-cache.json';
const IMAGES = self.NUMBER_FOREST_IMAGES;
const VERSION = '0.14.0-preview.88';
const SCOPE = new URL(self.registration.scope);
const PREFIX = 'number-forest:' + SCOPE.pathname + ':';
const CACHES = Object.freeze({
  shell: PREFIX + VERSION + ':shell',
  art: PREFIX + 'images-v1',
  packs: PREFIX + 'lesson-packs-v1',
  audio: PREFIX + 'audio-v1'
});
const SHELL = [
  'assets/primary-school/manifest.js','src/primary-foundations.js','src/primary-illustrations.js','src/primary-voice.js','src/primary-workshop.js','styles/primary-workshop.css','src/english-transfer.js',
  'src/ai-lesson-assets.js', 'src/park-downloads.js', 'styles/park-downloads.css', 'src/lesson-assets.js', 'src/english-lesson-assets.js',
  'src/family-plans.html','src/family-plans.js','styles/family-plans.css',
  'src/english.html','src/english-covers.js','src/english-narration.js','src/english-park-tools.js','styles/english-tools.css','src/english-directory.js','src/primary-english-lessons.js','src/english-roadmap.js',
  'src/english-exercises-junior.js','src/english-exercises-middle.js','src/english-exercises-senior.js',
  'src/english-roadmap-junior.js','src/english-roadmap-middle.js','src/english-roadmap-senior.js',
  'src/english-practice-production.js','src/english-practice-writing.js','src/english-practice-reading.js','src/english-practice-papers-v1.js','src/english-practice-listening.js','src/english-practice-clock.js','styles/english-practice-clock.css','src/english-practice-sets.js',
  'src/english-mini-mock.js','src/english-mini-mock-papers.js',
  'src/english-exam-sequence.js','src/english-exam-desk.js','styles/english-exam-desk.css','src/english-exam-questions.js','styles/english-exam-questions.css',
  'src/english-settings.js','src/english-lesson-score.js','src/english-classroom.js','src/english-writing-review.js','src/english-writing-photo.js',
  'styles/english-classroom.css','styles/english-workbook.css','styles/english-campus.css','styles/english-settings.css',
  'src/ai-invite.js','src/ai-browser-client.js','src/ai-connection.js',
  'src/ai-sketch.js','styles/ai-sketch.css','src/ai-curriculum-v2.js','src/ai-lessons.js','src/ai-progress.js','src/ai-requests.js','src/ai-client.js','src/ai-voice-input.js','src/ai-glacier.js','styles/ai-glacier.css','assets/ai/voice-index.json','assets/ai/art-map.js',
  'index.html', 'src/open.html', 'assets/languages/offline.json', 'src/lesson-stars.js','src/learners.js', 'src/park-catalog.js', 'src/park-views.js', 'src/language-lessons.js', 'src/park-shell.js',
  'styles/badge-book.css', 'styles/subject-atlas.css', 'styles/subject-directory.css', 'src/park-badges.js', 'src/subject-atlas.js', 'src/learning-paths.js', 'src/preschool-question-order.js', 'src/subject-directory.js', 'styles/parks.css', 'styles/language-lessons.css', 'styles/park-shell.css',
  'styles/main.css', 'styles/playful.css', 'styles/badges.css', 'styles/formulas.css', 'styles/assessment.css', 'styles/practice.css',
  'styles/storybook.css', 'styles/decimal.css', 'styles/negative.css', 'styles/parity.css', 'styles/negative-operations.css', 'styles/remainder.css',
  'src/bridge-math.js', 'src/bridge-math-challenge.js', 'src/bridge-challenge-art.js', 'src/bridge-math-choices.js', 'src/bridge-words.js',
  'src/bridge-calculation.js', 'src/bridge-hanzi.js', 'src/bridge-bay-bank.js', 'src/bridge-literacy.js', 'src/bridge-levels.js', 'styles/bridge-levels.css', 'styles/bridge-calculation.css',
  'styles/bridge-math-choices.css', 'styles/bridge-challenge-art.css', 'src/bridge-chinese.js', 'src/bridge-english.js', 'src/bridge-math-board.js', 'src/bridge-observation.js', 'styles/bridge.css', 'styles/bridge-math.css',
  'src/preschool-math.js', 'src/preschool-chinese.js', 'src/preschool-english.js', 'src/preschool.js', 'src/preschool-interact.js', 'src/preschool-word-dock.js', 'src/preschool-player.js', 'src/preschool-math-tools.js', 'assets/preschool/voice-index.js', 'styles/preschool-interact.css', 'styles/preschool.css',
  'src/preschool-oasis-activities.js', 'src/preschool-bay-activities.js', 'src/preschool-forest-chart.js', 'src/preschool-forest-reasoning.js', 'src/preschool-forest-activities.js',
  'styles/preschool-workshop.css', 'styles/preschool-oasis-activities.css', 'styles/preschool-bay-activities.css', 'styles/preschool-forest-activities.css', 'styles/forest-materials.css', 'styles/preschool-forest-chart.css', 'styles/preschool-forest-reasoning.css',
  'src/reading-library-english.js', 'src/reading-library-poetry.js', 'assets/library/voice-map.js', 'src/reading-library.js', 'styles/reading-library.css',
  'src/core.js', 'src/catalog.js', 'assets/chapters/manifest.js', 'src/assessment.js', 'src/formulas.js', 'src/views.js', 'src/feedback.js', 'src/audio.js',
  'src/effects.js', 'src/badge-art.js', 'src/speech.js', 'src/narration.js',
  'src/story-interactions.js', 'src/companion.js', 'assets/companion/manifest.js', 'assets/companion/voice/manifest.js', 'src/cache.js', 'src/app.js',
  'src/chapters/decimal.js', 'src/chapters/negative.js', 'src/chapters/parity.js',
  'src/chapters/negative-operations.js', 'src/negative-operation-view.js', 'src/chapters/remainder.js', 'src/remainder-view.js',
  'assets/voice/manifest.js', 'assets/narration/voice/manifest.js', 'assets/remainder/voice/manifest.js'
];
const INDEX = new URL('index.html', SCOPE).href;
const LAUNCHER = new URL('src/open.html', SCOPE).href;
const DOCUMENTS = new Map([['', INDEX], ['index.html', INDEX], ['src/open.html', LAUNCHER],
  ['src/english.html', new URL('src/english.html', SCOPE).href],
  ['src/family-plans.html',new URL('src/family-plans.html',SCOPE).href]]);
const SHELL_SET = new Set(SHELL);
const FIRST_IMAGES = ['assets/english-roadmap/primary-school-map.webp', 'assets/parks/preschool.webp', 'assets/storybook/acorn.webp', 'assets/storybook/forest-world.webp',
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
  if (path.startsWith('api/')) return null;
  if (DOCUMENTS.has(path)) return 'document';
  if (path === 'src/release.json' || path === 'version.json') return 'version';
  if (SHELL_SET.has(path)) return 'shell';
  if (Object.hasOwn(IMAGES, path)) return 'art';
  if (lessonPackRevision(path)) return 'lesson-pack';
  if (Object.hasOwn(AUDIO, path) || audioIndexFor(path) || immutableAudioRevision(path)) return 'audio';
  return null;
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

function mediaKey(path, revision) {
  const url = new URL(path, SCOPE);
  url.searchParams.set('rev', revision);
  return url.href;
}

async function contentDigest(response) {
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

// A stalled body must not hold a shared media slot after the UI times out.
// Verify all bytes before storing, even when the request is a retry.
const RETRY_DELAYS = [600, 1600, 3600];
async function downloadFile(url, options, consume) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), 18000);
  try {
    const response = await fetch(url, {...options,signal:controller.signal});
    if (!cacheable(response)) {
      const status = response.status;
      const transient = status >= 500 || [408,425,429].includes(status);
      const error = packError(transient ? 'network' : 'unavailable');
      const after = response.headers.get('Retry-After');
      if (after) error.delay = /^\d+$/.test(after) ? Number(after)*1000 : Date.parse(after)-Date.now();
      throw error;
    }
    return await consume(response);
  } catch (error) {
    if (error.retryCode || error.name==='QuotaExceededError') throw error;
    throw packError('network');
  } finally {
    clearTimeout(timer);
  }
}

function downloadMedia(url, options, revision, audio = false) {
  return downloadFile(url,options,async response=>{
    if ((audio && !audioResponse(response)) || !(await contentDigest(response)).startsWith(revision)) {
      throw packError('integrity');
    }
    return response;
  });
}

// A first visit can also lose one stylesheet or script before downloads are
// available. Retry that file alone, never activate an incomplete application.
async function installFile(url,options,consume) {
  for (let attempt=0;;attempt++) {
    try { return await downloadFile(url,options,consume); }
    catch (error) {
      const delay = Math.max(RETRY_DELAYS[attempt] || 0,error.delay || 0);
      if (error.retryCode!=='network' || attempt>=RETRY_DELAYS.length ||
          delay>30000 || self.navigator?.onLine===false) throw error;
      await new Promise(resolve=>setTimeout(resolve,delay));
    }
  }
}

const fetchingImages = new Map();
async function loadImage(path, background = false, firstVisit = false) {
  let job = fetchingImages.get(path);
  if (!job) {
    job = (async () => {
      const key = mediaKey(path, IMAGES[path]);
      let cache;
      try {
        cache = await caches.open(CACHES.art);
        const saved = await cache.match(key);
        if (saved) return {response:saved, stored:true};
      } catch (_) { /* The network remains usable when browser storage is unavailable. */ }
      let response;
      if (firstVisit) {
        // The uncontrolled HTML may already have loaded this exact image. Reuse
        // its HTTP cache entry if its bytes match the current edition.
        try {
          const candidate = await fetch(new URL(path, SCOPE).href, {mode:'same-origin', cache:'only-if-cached', priority:'low'});
          if (cacheable(candidate) && await contentDigest(candidate) === IMAGES[path]) response = candidate;
        } catch (_) {}
      }
      if (!response) {
        response = await downloadMedia(key, {cache:'no-store', priority:background ? 'low' : 'auto'}, IMAGES[path]);
      }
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
      const key = mediaKey(path, IMAGES[path]);
      if (await cache.match(key)) continue;
      const saved = await old.match(request);
      if (!cacheable(saved) || !/^image\//i.test(saved.headers.get('Content-Type') || '')) continue;
      // Old releases used bare URLs. Preserve their actual digest, including a
      // changed picture that may be the only working copy during an outage.
      const migratedKey = mediaKey(path, await contentDigest(saved));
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
    const previous = new Set(existing.map(request => relativePath(new URL(request.url))));
    // Refresh previously used assets, never crawl the whole catalogue on first visit.
    const urls = [...new Set([...FIRST_IMAGES, ...previous])].filter(path => Object.hasOwn(IMAGES,path));
    const queue = urls.filter(path => !cached.has(mediaKey(path, IMAGES[path])));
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
      if (!Object.hasOwn(IMAGES, path) || (request.url !== mediaKey(path, IMAGES[path]) && await cache.match(mediaKey(path, IMAGES[path])))) {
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
    // These small, low-priority downloads overlap shell installation. Activation
    // and the page retry anything interrupted without waiting on optional media.
    if (!self.registration.active) {
      warmFirstImages();
      warmAudio(START_AUDIO, 1);
    }
    const shell = await caches.open(CACHES.shell);
    // A host can briefly serve the old HTML during deployment. Do not pair
    // that document (or a partial cache left by a failed install) with this worker.
    const [index, launcher] = await Promise.all([offlineEntry(INDEX), offlineEntry(LAUNCHER)]);
    const queue = SHELL.filter(path => path !== 'index.html' && path !== 'src/open.html');
    async function fetchShell() {
      while (queue.length) {
        const path = queue.shift();
        const url = new URL(path, SCOPE).href;
        const versioned = /\.(?:js|css)$/.test(path);
        const source = versioned ? url + '?v=' + VERSION : url;
        // Revalidate even a previous failed attempt. A static host's 200 HTML
        // fallback is not a usable script, stylesheet or JSON document.
        await installFile(source, {cache:'no-cache',priority:'low'},response=>{
          if (!path.endsWith('.html') && /^text\/html/i.test(response.headers.get('Content-Type') || '')) {
            throw packError('integrity','Offline shell unavailable: ' + url);
          }
          return shell.put(url,response);
        });
      }
    }
    // Devices with downloaded math questions need their verification index
    // before switching workers, even if they go offline immediately afterward.
    const names = (await caches.keys()).filter(name => name === CACHES.audio || legacyAudio(name));
    const preserveAudioIndexes = async () => {
      const needed = new Set();
      for (const name of names) {
        const keys = await (await caches.open(name)).keys();
        for (const request of keys) {
          const index = audioIndexFor(relativePath(new URL(request.url)));
          if (index) needed.add(index);
        }
      }
      await Promise.all([...needed].map(getAudioIndex));
    };
    const downloads = await Promise.allSettled([...Array.from({length:3}, fetchShell), preserveAudioIndexes()]);
    const failure = downloads.find(job => job.status === 'rejected');
    if (failure) throw failure.reason;
    await shell.put(LAUNCHER, launcher);
    await shell.put(INDEX, index);
    await self.skipWaiting();
  })());
});

async function offlineEntry(url) {
  const {response,html} = await installFile(url + '?v=' + VERSION, {cache:'no-store'},
    async response=>({response,html:await response.clone().text()}));
  const hasBase = html.includes('<base href="../">');
  if (!html.includes('src/cache.js?v=' + VERSION + '"') || hasBase !== (url === LAUNCHER)) {
    throw new Error('Matching offline homepage unavailable: ' + url);
  }
  return response;
}

function warmFirstImages() {
  return (async () => {
    for (const path of FIRST_IMAGES) {
      if (Object.hasOwn(IMAGES, path)) await loadImage(path, true, true).catch(() => {});
    }
  })();
}

function immutableAudioRevision(path) {
  return /^assets\/preschool\/(?:teacher|fanfan|paopao)\/([a-f0-9]{20})\.mp3$/.exec(path)?.[1] ||
    /^assets\/primary\/([a-f0-9]{20})\.mp3$/.exec(path)?.[1] ||
    /^assets\/library\/voice\/([a-f0-9]{24})\.mp3$/.exec(path)?.[1] ||
    /^assets\/ai\/recordings\/(?:xiaobei|xueya)-[a-z0-9-]+-([a-f0-9]{20})\.mp3$/.exec(path)?.[1];
}
function lessonPackRevision(path) {
  return /^assets\/preschool\/voice-packs\/(?:pre|bridge)-(?:en|ma|zh)-\d{2,3}-([a-f0-9]{20})\.js$/.exec(path)?.[1];
}
function audioIndexFor(path) {
  if (/^assets\/english-roadmap\/(?:voice|questions)\/[a-z0-9-]+\.mp3$/.test(path)) return ENGLISH_INDEX;
  if (/^assets\/(?:voice|narration\/voice|remainder\/voice)\/[a-zA-Z0-9_-]+\.mp3$/.test(path)) return MATH_INDEX;
  if (/^assets\/languages\/voice\/(?:fanfan|paopao)-[e-z]\.mp3$/.test(path)) return LETTER_INDEX;
  if (/^assets\/ai\/(?:voice|retakes|learning-checks)\/[a-zA-Z0-9_-]+\.(?:mp3|m4a|aac|ogg|wav|webm)$/.test(path)) return AI_INDEX;
  return null;
}
function audioIndexRevision(path) {
  if (path === ENGLISH_INDEX) return self.NUMBER_FOREST_ENGLISH_AUDIO_REVISION;
  if (path === MATH_INDEX) return self.NUMBER_FOREST_MATH_AUDIO_REVISION;
  if (path === LETTER_INDEX) return self.NUMBER_FOREST_LETTER_AUDIO_REVISION;
  if (path === AI_INDEX) return self.NUMBER_FOREST_AI_AUDIO_REVISION;
  return null;
}
const audioIndexes = new Map();
function getAudioIndex(path) {
  if (audioIndexes.has(path)) return audioIndexes.get(path);
  const request = (async () => {
    const hash = audioIndexRevision(path);
    if (!hash) throw new Error('Unknown recording index: '+path);
    const url = mediaKey(path,hash);
    let cache;
    try {
      cache = await caches.open(CACHES.audio);
      const saved = await cache.match(url);
      if (saved) return await saved.json();
    } catch (_) {}
    const response = await downloadMedia(url,{cache:'no-cache'},hash);
    if (cache) await remember(cache,url,response);
    return response.json();
  })().catch(error=>{audioIndexes.delete(path);throw error;});
  audioIndexes.set(path,request);
  return request;
}
async function audioHash(path) {
  const index=audioIndexFor(path);
  return immutableAudioRevision(path) || AUDIO[path] || (index && (await getAudioIndex(index))[path]);
}

function legacyAudio(name) {
  return name.startsWith(PREFIX) && name.endsWith(':audio');
}
async function verifiedOldAudio(path, revision, names) {
  for (const name of names) {
    const old = await caches.open(name);
    const response = await old.match(new URL(path, SCOPE).href, {ignoreSearch:true});
    if (audioResponse(response) && await contentDigest(response) === revision) return response;
  }
}
let legacyAudioNames;
function oldAudioCaches() {
  if (!legacyAudioNames) legacyAudioNames = caches.keys().then(names => names.filter(legacyAudio));
  return legacyAudioNames;
}

const fetchingAudio = new Map();
async function loadAudio(path, background = false) {
  let job = fetchingAudio.get(path);
  if (!job) {
    job = (async () => {
      const hash = await audioHash(path);
      if (!hash) throw new Error('Unknown audio');
      const key = mediaKey(path, hash);
      let cache, response;
      try {
        cache = await caches.open(CACHES.audio);
        const saved = await cache.match(key);
        if (saved) return saved;
        if (!immutableAudioRevision(path)) response = await verifiedOldAudio(path, hash, await oldAudioCaches());
      } catch (_) {}
      if (!response) {
        response = await downloadMedia(key, {cache:'no-store', priority:background ? 'low' : 'high'},hash,true);
      }
      if (cache) await remember(cache, key, response);
      return response;
    })().finally(() => fetchingAudio.delete(path));
    fetchingAudio.set(path, job);
  }
  const response = await job;
  if (!background) return response.clone();
}

const voiceDir = 'assets/languages/voice/';
const START_AUDIO = ['assets/music/park.mp3', voiceDir + 'fanfan-greeting.mp3', voiceDir + 'paopao-greeting.mp3'];
const audioQueue = new Map();
let warmingAudio;
function warmAudio(paths, priority) {
  for (const path of paths) {
    if (typeof path === 'string' && (Object.hasOwn(AUDIO, path) || audioIndexFor(path) || immutableAudioRevision(path))) {
      audioQueue.set(path, Math.min(audioQueue.get(path) ?? priority, priority));
    }
  }
  if (warmingAudio) return warmingAudio;
  async function fill() {
    while (audioQueue.size) {
      let next, rank = Infinity;
      for (const [path, value] of audioQueue) {
        if (value < rank) { next = path; rank = value; }
      }
      audioQueue.delete(next);
      try { await loadAudio(next, true); } catch (_) { /* Retry on revisit or reconnect. */ }
    }
  }
  warmingAudio = Promise.all([fill(), fill()]).finally(() => { warmingAudio = null; });
  return warmingAudio;
}
function warmSubject(subject) {
  const music = subject === 'ai' ? 'assets/music/ai-afd7d04e2591a2c7dfa8.mp3' : 'assets/music/' + subject + '.mp3';
  return warmAudio([music], 2);
}

async function fetchLessonPack(path) {
  const url = new URL(path, SCOPE).href;
  let cache;
  try {
    cache = await caches.open(CACHES.audio);
    const saved = await cache.match(url);
    if (saved) return saved;
  } catch (_) {}
  const response = await downloadMedia(url, {cache:'no-cache'},lessonPackRevision(path));
  if (cache) await remember(cache, url, response);
  return response;
}

const loadingPacks = new Map();
async function lessonPack(path) {
  let job = loadingPacks.get(path);
  if (!job) {
    job = fetchLessonPack(path).finally(() => loadingPacks.delete(path));
    loadingPacks.set(path, job);
  }
  return (await job).clone();
}
const lessonQueues = new Map();
function warmLesson(source, data) {
  const client = source?.id || 'local';
  let state = lessonQueues.get(client);
  if (!state) {
    state = {latest:null, running:null};
    lessonQueues.set(client, state);
  }
  // Supersede earlier pages and partner choices, including when the child is
  // paging quickly. Finish at most the downloads already in flight.
  state.latest = {
    map:lessonPackRevision(data.map) ? data.map : null,
    audio:[...new Set(data.audio || [])].filter(path => immutableAudioRevision(path) || Object.hasOwn(AUDIO,path) || audioIndexFor(path)).slice(0,12),
    art:[...new Set(data.art || [])].filter(path => Object.hasOwn(IMAGES, path)).slice(0,8)
  };
  if (state.running) return state.running;
  state.running = (async () => {
    while (state.latest) {
      const plan = state.latest, available = {};
      async function audio() {
        for (const path of plan.audio) {
          if (state.latest !== plan) break;
          await loadAudio(path, true).catch(() => {});
        }
      }
      async function art() {
        for (const path of plan.art) {
          if (state.latest !== plan) break;
          try { if ((await loadImage(path, true)).stored) available[path] = IMAGES[path]; } catch (_) {}
        }
      }
      await Promise.all([audio(), art(), plan.map && lessonPack(plan.map).catch(() => {})]);
      if (source?.type === 'window' && Object.keys(available).length) {
        source.postMessage({type:'image-revisions', images:available});
      }
      if (state.latest === plan) state.latest = null;
    }
  })().finally(() => lessonQueues.delete(client));
  return state.running;
}

async function publishedLessonFiles(cache) {
  const revision = self.NUMBER_FOREST_PRESCHOOL_INVENTORY;
  const key = mediaKey(LESSON_INVENTORY, revision);
  let response = await cache.match(key);
  if (!response) {
    response = await fetch(key, {cache:'no-cache', priority:'low'});
    if (!cacheable(response) || await contentDigest(response) !== revision) throw Error('Lesson inventory unavailable');
    await remember(cache, key, response);
  }
  return new Set(await response.json());
}

// Keep already-downloaded math recordings available offline across an upgrade.
// Stale voice bytes are never served under a new content revision.
async function tidyAudio() {
  const cache = await caches.open(CACHES.audio);
  for (const name of await oldAudioCaches()) {
    const old = await caches.open(name);
    for (const request of await old.keys()) {
      const path = relativePath(new URL(request.url));
      const revision = await audioHash(path);
      if (!revision) continue;
      const key = mediaKey(path, revision);
      if (await cache.match(key)) continue;
      const response = await old.match(request);
      if (audioResponse(response) && await contentDigest(response) === revision) await cache.put(key, response);
    }
    await caches.delete(name);
  }
  legacyAudioNames = Promise.resolve([]);
  let published;
  const graceURL = new URL(LESSON_GRACE, SCOPE).href;
  const marker = await cache.match(graceURL);
  const prior = marker ? await marker.json() : {};
  const revision = self.NUMBER_FOREST_PRESCHOOL_INVENTORY;
  const expired = new Set(prior.revision === revision ? [] : prior.paths || []);
  const retained = [];
  for (const request of await cache.keys()) {
    const path = relativePath(new URL(request.url));
    // New AI cue files verify themselves by their filename digest. A newer
    // page may have fetched one before this worker updates; an older inventory
    // must not discard that verified offline copy.
    if(path?.startsWith('assets/ai/recordings/')&&immutableAudioRevision(path))continue;
    if (immutableAudioRevision(path) || lessonPackRevision(path)) {
      // Offline upgrades can continue using their known content-addressed files.
      published ??= publishedLessonFiles(cache).catch(() => null);
      const allowed = await published;
      if (allowed && !allowed.has(path)) {
        // The previous edition can still be running in a child's lesson. Give
        // its local recordings and maps one migration before reclaiming them.
        if (expired.has(path)) await cache.delete(request);
        else retained.push(path);
      }
      continue;
    }
    if (path === LESSON_GRACE) continue;
    const revision = path === LESSON_INVENTORY ? self.NUMBER_FOREST_PRESCHOOL_INVENTORY :
      audioIndexRevision(path) || await audioHash(path);
    if (!revision || request.url !== mediaKey(path, revision)) await cache.delete(request);
  }
  if (published && await published) {
    await remember(cache, graceURL, new Response(JSON.stringify({revision,paths:retained})));
  }
}

// Each lesson references the same verified media used for live playback. A record
// describes ownership, not another copy of the media or any learner's progress.
const PACK_LIMIT = 3;
const PACK_URL = new URL('__offline__/packs.json', SCOPE).href;
let registryQueue = Promise.resolve();
const activeJobs = new Map();
const pendingPins = new Set();
const validPack = key => typeof key === 'string' && /^(math|chinese|english|library|ai):[a-z0-9_-]{1,120}$/.test(key);
function packResource(path) {
  if (typeof path !== 'string' || !/^assets\/[A-Za-z0-9_./-]+$/.test(path) || path.includes('..')) return null;
  if (Object.hasOwn(IMAGES,path)) return 'art';
  if (lessonPackRevision(path)) return 'map';
  if (Object.hasOwn(AUDIO,path) || audioIndexFor(path) || immutableAudioRevision(path)) return 'audio';
  return null;
}
function packError(code,message=code) { return Object.assign(new Error(message),{retryCode:code}); }
async function mediaSnapshot() {
  const paths = new Map();
  for (const name of [CACHES.art,CACHES.audio]) {
    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const path = relativePath(new URL(request.url));
      if (!paths.has(path)) paths.set(path,[]);
      paths.get(path).push({cache,request});
    }
  }
  return paths;
}
// Serialize metadata and eviction only. Foreground playback, multiple tabs and
// explicit downloads can still share existing in-flight media requests.
function registry(change) {
  const task = registryQueue.then(async () => {
    const cache = await caches.open(CACHES.packs);
    const raw = await cache.match(PACK_URL);
    const data = raw ? await raw.json() : {items:{},visits:{}};
    const {items,visits} = data;
    if (self.clients.matchAll && Object.keys(visits).length) {
      const live = new Set((await self.clients.matchAll({type:'window'})).map(c=>c.id));
      for (const owner of Object.keys(visits)) if (!live.has(owner)) delete visits[owner];
    }
    // The same millisecond can include several finishes, touches and tab changes.
    data.sequence = (data.sequence || 0) + 1;
    const result = await change(items,visits,data.sequence);
    if (result?.readonly) return result;
    const held = new Set([...Object.values(visits), ...activeJobs.keys()]);
    const recent = Object.keys(items).filter(k=>!items[k].pinned && !pendingPins.has(k))
      .sort((a,b)=>items[b].used-items[a].used);
    const expired = recent.slice(PACK_LIMIT).filter(k=>!held.has(k));
    if (expired.length) {
      const saved = await mediaSnapshot();
      const discard = new Set(expired.flatMap(k=>items[k].paths));
      for (const k of expired) delete items[k];
      for (const item of Object.values(items)) for (const path of item.paths) discard.delete(path);
      for (const path of discard) {
        if (START_AUDIO.includes(path) || FIRST_IMAGES.includes(path) || !packResource(path)) continue;
        for (const entry of saved.get(path) || []) await entry.cache.delete(entry.request);
      }
    }
    await cache.put(PACK_URL,new Response(JSON.stringify(data)));
    if (expired.length && self.clients.matchAll) {
      for (const client of await self.clients.matchAll({type:'window'})) client.postMessage({type:'packs-removed',keys:expired});
    }
    return result;
  });
  registryQueue = task.catch(()=>{});
  return task;
}
async function storedPacks() {
  return registry(async items=>{
    const ready = {};
    const complete = Object.entries(items).filter(([,item])=>item.version===VERSION && item.keys);
    if (complete.length) {
      const saved = await mediaSnapshot();
      const urls = new Set([...saved.values()].flatMap(group=>group.map(entry=>entry.request.url)));
      for (const [key,item] of complete) if (item.keys.every(url=>urls.has(url))) ready[key]=item.pinned;
    }
    const refresh = Object.keys(items).filter(key=>items[key].pinned && !Object.hasOwn(ready,key));
    return {readonly:true,ready,refresh};
  });
}
// Share the three background lanes across all tabs and packs. A child tapping
// Play or opening a question still bypasses this queue.
const waitingForMedia = [];
let freeLanes = 3;
async function inBackground(task) {
  if (freeLanes) freeLanes--;
  else await new Promise(resolve=>waitingForMedia.push(resolve));
  try { await task(); }
  finally {
    if (waitingForMedia.length) waitingForMedia.shift()();
    else freeLanes++;
  }
}
async function saveResource(path,keys) {
  const kind=packResource(path);
  if (kind==='art') {
    if (!(await loadImage(path,true)).stored) throw packError('storage');
    keys.add(mediaKey(path,IMAGES[path]));
    return;
  }
  let url;
  if (kind==='map') {
    const response=await lessonPack(path);
    if (!cacheable(response)) throw packError('network');
    url=new URL(path,SCOPE).href;
  } else {
    await loadAudio(path,true);
    url=mediaKey(path,await audioHash(path));
    const index=audioIndexFor(path);
    if (index) keys.add(mediaKey(index,audioIndexRevision(index)));
  }
  // Normal playback tolerates a failed cache.put(). Offline readiness cannot.
  if (!await caches.match(url,{cacheName:CACHES.audio})) throw packError('storage');
  keys.add(url);
}
async function preparePack(data,port,owner) {
  const {key,version,type}=data;
  if (version!==VERSION) throw packError('update');
  if (type==='list-packs') return storedPacks();
  if (type==='leave-pack') {
    return registry((items,visits)=>{if (visits[owner]===key)delete visits[owner];});
  }
  if (!validPack(key)) throw packError('invalid');
  if (type==='unpin-pack') {
    await registry((items,visits,used)=>{if(items[key]){items[key].pinned=false;items[key].used=used;}});
    return {pinned:false};
  }
  if (type==='touch-pack') {
    return registry((items,visits,used)=>{
      visits[owner]=key;
      if(items[key])items[key].used=used;
    });
  }
  if (!Array.isArray(data.paths) || !data.paths.length || data.paths.length>5000 ||
      data.paths.some(path=>!packResource(path))) throw packError('invalid');
  const paths=[...new Set(data.paths)];
  const keys=new Set();
  let done=0, stopped=false, wake;
  port.onmessage=event=>{
    if (event.data==='pause') { stopped=true; wake?.(); }
  };
  const report=(retry=0)=>port.postMessage({state:'progress',done,total:paths.length,retry});
  report();
  activeJobs.set(key,(activeJobs.get(key)||0)+1);
  if (data.pin) pendingPins.add(key);
  try {
    await registry((items,visits,used)=>{
      const old=items[key];
      if (data.focus) visits[owner]=key;
      items[key]={version:VERSION,paths,used,pinned:old?.pinned===true,
        keys:old?.version===VERSION && old.keys || null};
    });
    // One bad file must not strand all later pages. Finish the healthy files
    // first, then retry only transient misses. Back off outside the shared lanes.
    let pending=paths, permanent, fatal;
    for (let attempt=0;pending.length;attempt++) {
      let next=0, consecutive=0, delay=RETRY_DELAYS[attempt];
      const failed=[];
      const running=()=>!stopped && !fatal && consecutive<3 && next<pending.length;
      async function lane() {
        while (running()) {
          const path=pending[next++];
          try {
            await inBackground(()=>!stopped && !fatal && saveResource(path,keys));
            if (stopped || fatal) return;
            consecutive=0;
            done++;
            if (done<paths.length) report(attempt);
          } catch (err) {
            if (err.retryCode==='network') {
              failed.push(path);
              consecutive++;
              if (err.delay>delay) delay=err.delay;
              if (self.navigator?.onLine===false) fatal=packError('offline');
            } else if (['unavailable','integrity'].includes(err.retryCode)) {
              permanent=err;
            } else fatal=err;
          }
        }
      }
      await Promise.all([lane(),lane(),lane()]);
      if (stopped) throw packError('paused');
      if (fatal) throw fatal;
      pending=failed.concat(pending.slice(next));
      if (!pending.length) break;
      if (!delay || delay>30000) throw packError('network');
      report(attempt+1);
      await new Promise(resolve=>{
        const timer=setTimeout(resolve,delay);
        wake=()=>{clearTimeout(timer);resolve();};
      });
      wake=null;
      if (stopped) throw packError('paused');
    }
    if (permanent) throw permanent;
    const saved = await mediaSnapshot();
    const urls = new Set([...saved.values()].flatMap(group=>group.map(entry=>entry.request.url)));
    if (stopped) throw packError('paused');
    if ([...keys].some(url=>!urls.has(url))) throw packError('storage');
    return await registry(items=>{
      const item=items[key];
      item.keys=[...keys];
      item.pinned ||= data.pin===true;
      return {pinned:item.pinned,done,total:paths.length};
    });
  } catch (error) {
    const code=error.name==='QuotaExceededError' ? 'storage' : error.retryCode || 'network';
    throw Object.assign(packError(code),{done,total:paths.length});
  } finally {
    const n=activeJobs.get(key)-1;
    if (n) activeJobs.set(key,n);
    else {
      activeJobs.delete(key);
      pendingPins.delete(key);
    }
  }
}

self.addEventListener('message', event => {
  if (['prepare-pack','list-packs','touch-pack','leave-pack','unpin-pack'].includes(event.data?.type)) {
    const port=event.ports?.[0];
    if (!port || !event.source?.id) return;
    event.waitUntil(preparePack(event.data,port,event.source.id).then(
      result=>port.postMessage({state:'done',...result}),
      error=>port.postMessage({state:'error',code:error.name==='QuotaExceededError'?'storage':error.retryCode||'network',
        done:error.done,total:error.total})
    ).finally(()=>port.close()));
    return;
  }

  if (event.data?.type === 'tidy-audio') {
    event.waitUntil(tidyAudio().catch(() => {}));
    return;
  }
  if (event.data?.type === 'prime-lesson' && Array.isArray(event.data.audio) && Array.isArray(event.data.art)) {
    event.waitUntil(warmLesson(event.source, event.data));
    return;
  }
  if (event.data?.type === 'prime-audio' && Array.isArray(event.data.paths)) {
    event.waitUntil(warmAudio(event.data.paths.slice(0, 24), 0));
    return;
  }
  if (event.data?.type === 'warm-images') {
    event.waitUntil(warmAudio(START_AUDIO, 1));
    event.waitUntil((async () => {
      await warmImages();
      if (event.source?.type !== 'window') return;
      // Advance a displayed image's URL only after its verified replacement
      // is available. Otherwise a decoded fallback can linger at the new URL.
      try {
        const cache = await caches.open(CACHES.art);
        const saved = new Set((await cache.keys()).map(request => request.url));
        const available = Object.fromEntries(Object.entries(IMAGES).filter(([path]) => saved.has(mediaKey(path, IMAGES[path]))));
        event.source.postMessage({type:'image-revisions', images:available});
      } catch (_) { /* Storage can be revoked or the client can have closed. */ }
    })());
    return;
  }
  const subject = event.data?.subject;
  if (event.data?.type !== 'visit-subject' || !['math','english','chinese','ai'].includes(subject)) return;
  event.waitUntil(warmSubject(subject).catch(() => {}));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set(Object.values(CACHES));
    const names = await caches.keys();
    // An older tab may still load a versioned file while this worker takes
    // control. Keep its shell, and protect any installation started after ours.
    const shells = names.filter(name => name.startsWith(PREFIX) && name.endsWith(':shell'));
    const position = shells.indexOf(CACHES.shell);
    for (const name of shells.slice(position)) keep.add(name);
    for (const name of shells.slice(0, position).reverse()) {
      if (await caches.match(INDEX, {cacheName:name})) {
        keep.add(name);
        break;
      }
    }
    const stale = names.filter(name => name.startsWith(PREFIX) && !keep.has(name) && !legacyArt(name) && !legacyAudio(name));
    await Promise.all(stale.map(name => caches.delete(name)));
    await self.clients.claim();
    // A separate message event lets fetch run while the optional artwork warms.
    self.registration.active?.postMessage({type:'warm-images'});
    self.registration.active?.postMessage({type:'tidy-audio'});
  })());
});

async function navigate(request, fallbackURL) {
  // Allow a slow online visit to finish. Use a deadline only when this
  // installation can actually offer a complete offline page as a fallback.
  const installed = await caches.match(fallbackURL, {cacheName:CACHES.shell}).catch(() => null);
  // In-app navigation can open the installed classroom immediately. External
  // visits, reloads and explicit release probes still check the published HTML.
  if (installed && request.mode === 'navigate' && request.referrer?.startsWith(SCOPE.href) &&
      request.cache === 'default' && !new URL(request.url).searchParams.has('nf-update')) return installed;
  const controller = new AbortController();
  const timeout = installed ? setTimeout(() => controller.abort(), 15000) : null;
  try {
    const response = await fetch(request, {cache:'no-store', signal:controller.signal});
    // New HTML may reference files that we haven't downloaded yet. Keep the
    // offline snapshot tied to the worker that installed all of its scripts.
    return cacheable(response) ? response : installed || response;
  } catch (_) {
    return installed || new Response('This page is not available offline yet.', {status:503});
  } finally {
    clearTimeout(timeout);
  }
}

async function shellResource(request, url) {
  const edition = url.searchParams.get('v') || VERSION;
  url.searchParams.delete('v');
  // Each edition's files are installed together. Refreshing an old URL in
  // the background would write today's bytes into yesterday's offline shell.
  const cached = await caches.match(url.href, {cacheName:PREFIX + edition + ':shell'}).catch(() => null);
  if (cached) return cached;
  return fetch(request, {cache:'no-store'});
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

async function voice(request, path) {
  try {
    // Fetch and verify a complete clip once, including when Safari asks for its
    // first two bytes. Warming and playback share the same in-flight response.
    const response = await loadAudio(path);
    const range = request.headers.get('Range');
    return range ? byteRange(response, range) : response;
  } catch (_) {
    return new Response('This recording is not available yet.', {status:503});
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const kind = kindOf(url);
  if (!kind) return;
  if (kind === 'document') {
    event.respondWith(navigate(request, DOCUMENTS.get(relativePath(url))));
  }
  else if (kind === 'version') event.respondWith(fetch(request, {cache:'no-store'}).catch(() => new Response(null, {status:503})));
  else if (kind === 'art') event.respondWith(foregroundImage(relativePath(url)));
  else if (kind === 'lesson-pack') event.respondWith(lessonPack(relativePath(url))
    .catch(()=>new Response('Lesson recording map is unavailable.', {status:503})));
  else if (kind === 'audio') event.respondWith(voice(request, relativePath(url)));
  else event.respondWith(shellResource(request, url));
});
