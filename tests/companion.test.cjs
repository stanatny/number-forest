const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/companion.js'), 'utf8');
const FALLBACK = 'assets/companion/thumbnails/lili.webp';

class Target {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
  }
  removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn); }
  emit(type, event = {}) { for (const fn of [...(this.listeners.get(type) || [])]) fn({ type, ...event }); }
  count(type) { return this.listeners.get(type)?.size || 0; }
}

function harness({ reduced = false, assets = {}, manifest = true, waapi = true, intersection = true } = {}) {
  const root = new Target();
  const doc = new Target();
  const preference = new Target();
  const timers = new Map();
  const requests = [];
  const animations = [];
  const observers = [];
  let clock = 0, serial = 0;
  preference.matches = reduced;
  doc.hidden = false;
  doc.documentElement = {};

  function node() {
    const element = new Target();
    element.dataset = {};
    element.style = {};
    element.attributes = new Map();
    element.isConnected = true;
    element.ownerDocument = doc;
    element.rect = { top: 10, left: 10, bottom: 210, right: 210, width: 200, height: 200 };
    element.getBoundingClientRect = () => element.rect;
    element.setAttribute = (name, value) => element.attributes.set(name, String(value));
    element.getAttribute = name => element.attributes.get(name) ?? null;
    if (waapi) element.animate = () => {
      const animation = { canceled: false, cancel() { this.canceled = true; this.oncancel?.(); } };
      animations.push(animation);
      return animation;
    };
    return element;
  }
  const main = node();
  function replaceStage() {
    if (main.stage) main.stage.isConnected = false;
    const stage = node(), portrait = node(), sprite = node(), button = node();
    portrait.setAttribute('src', FALLBACK);
    stage.querySelector = selector => selector === 'img.companion-portrait' ? portrait : selector === '.companion-sprite' ? sprite : null;
    main.stage = stage;
    main.querySelector = selector => selector === '[data-companion-stage]' ? stage : null;
    main.contains = value => stage.isConnected && [stage, portrait, sprite, button].includes(value);
    button.closest = selector => selector === '[data-companion-talk]' ? button : null;
    return { stage, portrait, sprite, button };
  }
  let elements = replaceStage();

  root.document = doc;
  root.innerWidth = 1024;
  root.innerHeight = 768;
  root.matchMedia = () => preference;
  root.setTimeout = (fn, delay) => { const id = ++serial; timers.set(id, { fn, due: clock + delay }); return id; };
  root.clearTimeout = id => timers.delete(id);
  root.Math = Object.create(Math);
  root.Math.random = () => .5;
  root.Image = class {
    set src(value) {
      this.url = value;
      this.config = assets[value] || {};
      requests.push(this);
      if (!this.config.pending) queueMicrotask(() => this.resolve());
    }
    resolve() {
      if (this.config.error) { this.onerror?.(); return; }
      this.naturalWidth = this.config.width || (this.url.includes('wave') ? 600 : 200);
      this.naturalHeight = this.config.height || (this.url.includes('wave') ? 400 : 200);
      this.onload?.();
    }
    decode() { return this.config.decodeError ? Promise.reject(new Error('decode failed')) : Promise.resolve(); }
  };
  if (intersection) root.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; this.kind = 'intersection'; observers.push(this); }
    observe() {}
    disconnect() { this.disconnected = true; }
  };
  root.MutationObserver = class {
    constructor(callback) { this.callback = callback; this.kind = 'mutation'; observers.push(this); }
    observe() {}
    disconnect() { this.disconnected = true; }
  };
  if (manifest) root.NumberForestCompanionArt = {
    idle: '/idle.webp', thinking: { src: '/thinking.webp' }, happy: '/happy.webp',
    wave: { src: '/wave.webp', cols: 3, rows: 2, frames: 6, frameMs: 160 }
  };
  vm.runInNewContext(source, root, { filename: 'companion.js' });
  const api = root.NumberForestCompanion;
  async function flush() { for (let i = 0; i < 10; i++) await Promise.resolve(); }
  async function tick(ms) {
    const end = clock + ms;
    for (let guard = 0; guard < 100; guard++) {
      const next = [...timers.entries()].sort((a, b) => a[1].due - b[1].due)[0];
      if (!next || next[1].due > end) break;
      clock = next[1].due;
      timers.delete(next[0]);
      next[1].fn();
      await flush();
    }
    clock = end;
    await flush();
  }
  return {
    root, doc, main, api, preference, timers, requests, animations, observers, flush, tick,
    get stage() { return elements.stage; }, get portrait() { return elements.portrait; },
    get sprite() { return elements.sprite; }, get button() { return elements.button; },
    replace() { elements = replaceStage(); return elements; },
    tap() { main.emit('click', { target: elements.button }); },
    visibility(value) { doc.hidden = value; doc.emit('visibilitychange'); },
    reduce(value) { preference.matches = value; preference.emit('change'); },
    intersect(value) { observers.filter(o => o.kind === 'intersection' && !o.disconnected).forEach(o => o.callback([{ isIntersecting: value }])); },
    speech(status, channel) { root.emit('numberforest:speech', { detail: { status, channel } }); }
  };
}

test('decoded six-frame wave is finite, preserves the portrait box and returns to a complete pose', async () => {
  const h = harness();
  h.api.mount(h.main, { context: 'game', eventKey: 'task-1', mood: 'idle' });
  assert.equal(h.portrait.getAttribute('src'), FALLBACK);
  assert.equal(h.sprite.hidden, true);
  await h.flush();
  assert.equal(h.portrait.getAttribute('src'), '/idle.webp');
  assert.equal(h.portrait.hidden, false);
  assert.equal(h.portrait.style.visibility, 'hidden');
  assert.equal(h.sprite.style.backgroundSize, '300% 200%');
  assert.equal(h.stage.dataset.frame, '0');
  const positions = [];
  for (let i = 0; i < 6; i++) {
    positions.push(h.sprite.style.backgroundPosition);
    await h.tick(160);
  }
  assert.deepEqual(positions, ['0% 0%', '50% 0%', '100% 0%', '0% 100%', '50% 100%', '100% 100%']);
  assert.equal(h.stage.dataset.motion, 'still');
  assert.equal(h.portrait.style.visibility, '');
  assert.equal(h.sprite.hidden, true);
  assert.equal(h.timers.size, 0);
});

test('home rests for 10–14 seconds between finite greetings; game never repeats on a timer', async () => {
  const h = harness();
  h.api.mount(h.main, { context: 'home', eventKey: 'home' });
  await h.flush();
  h.intersect(true);
  assert.equal(h.timers.size, 1, 'initial observer notification must not start a rest timer during the wave');
  await h.tick(960);
  assert.equal(h.timers.size, 1);
  await h.tick(11999);
  assert.equal(h.stage.dataset.motion, 'still');
  await h.tick(1);
  assert.equal(h.stage.dataset.motion, 'wave');
  h.api.stop();
  assert.equal(h.timers.size, 0);
  assert.equal(h.sprite.hidden, true);
});

test('same event and mood do not replay after repeated mounts or a full DOM replacement', async () => {
  const h = harness();
  const options = { context: 'game', eventKey: 'seed:2:hint', mood: 'happy' };
  h.api.mount(h.main, options);
  await h.flush();
  await h.tick(640);
  assert.equal(h.animations.length, 1);
  h.api.mount(h.main, options);
  h.api.mount(h.main, options);
  await h.flush();
  assert.equal(h.animations.length, 1);
  assert.equal(h.main.count('click'), 1);
  h.replace();
  h.api.mount(h.main, options);
  await h.flush();
  assert.equal(h.animations.length, 1);
  assert.equal(h.timers.size, 0);
  assert.equal(h.main.count('click'), 1);
  h.api.mount(h.main, { ...options, eventKey: 'seed:3' });
  assert.equal(h.animations.length, 2);
  h.api.react('thinking');
  await h.flush();
  assert.equal(h.stage.dataset.mood, 'thinking');
  assert.equal(h.portrait.getAttribute('src'), '/thinking.webp');
  assert.equal(h.animations.length, 3);
});

test('talk calls the callback synchronously once, contains failed audio, and honors synchronous navigation', async () => {
  const h = harness();
  let calls = 0;
  h.api.mount(h.main, { context: 'game', eventKey: '1', onTalk() { calls++; h.api.stop(); return Promise.reject(new Error('audio unavailable')); } });
  await h.flush();
  h.tap();
  assert.equal(calls, 1);
  assert.equal(h.timers.size, 0);
  assert.equal(h.main.count('click'), 0);
  await h.flush();
  assert.equal(h.sprite.hidden, true);
  h.tap();
  assert.equal(calls, 1);
});

test('only the character channel while actually playing marks the companion as speaking', async () => {
  const h = harness();
  h.api.mount(h.main, { context: 'game', eventKey: '1' });
  await h.flush();
  for (const [status, channel] of [['playing', 'narration'], ['playing', undefined], ['loading', 'character']]) {
    h.speech(status, channel);
    assert.equal(h.stage.dataset.speaking, 'false');
  }
  h.speech('playing', 'character');
  assert.equal(h.stage.dataset.speaking, 'true');
  h.speech('playing', 'narration');
  assert.equal(h.stage.dataset.speaking, 'false');
  h.speech('playing', 'character');
  h.visibility(true);
  assert.equal(h.stage.dataset.speaking, 'false');
  h.speech('idle', 'character');
  h.visibility(false);
  assert.equal(h.stage.dataset.speaking, 'false');
});

test('the active character channel survives a stage repaint but not an explicit stop', async () => {
  const h = harness();
  const options = { context: 'game', eventKey: '1' };
  h.api.mount(h.main, options);
  await h.flush();
  h.speech('playing', 'character');
  h.replace();
  h.api.mount(h.main, options);
  assert.equal(h.stage.dataset.speaking, 'true');
  h.api.stop();
  h.replace();
  h.api.mount(h.main, options);
  assert.equal(h.stage.dataset.speaking, 'false');
});

for (const trigger of ['hidden', 'offscreen', 'reduced', 'pagehide', 'stop']) {
  test(`${trigger} cancels all timers and restores a static portrait without late animation revival`, async () => {
    const h = harness();
    h.api.mount(h.main, { context: 'home', eventKey: 'home' });
    await h.flush();
    assert.equal(h.stage.dataset.motion, 'wave');
    if (trigger === 'hidden') h.visibility(true);
    if (trigger === 'offscreen') h.intersect(false);
    if (trigger === 'reduced') h.reduce(true);
    if (trigger === 'pagehide') h.root.emit('pagehide');
    if (trigger === 'stop') h.api.stop();
    assert.equal(h.timers.size, 0);
    assert.equal(h.sprite.hidden, true);
    assert.equal(h.portrait.style.visibility, '');
    await h.tick(30000);
    assert.equal(h.stage.dataset.motion, 'still');
    assert.equal(h.timers.size, 0);
    if (trigger === 'hidden') h.visibility(false);
    if (trigger === 'offscreen') h.intersect(true);
    if (trigger === 'reduced') h.reduce(false);
    if (trigger === 'pagehide') h.root.emit('pageshow');
    if (trigger !== 'stop') {
      assert.equal(h.stage.dataset.motion, 'still');
      assert.equal(h.timers.size, 1, 'returning home waits for the long rest, not an immediate replay');
    }
    h.api.stop();
  });
}

test('late pose/atlas decodes cannot revive detached nodes or overwrite a newer mood', async () => {
  const h = harness({ assets: { '/idle.webp': { pending: true }, '/wave.webp': { pending: true } } });
  h.api.mount(h.main, { context: 'game', eventKey: '1' });
  const old = { stage: h.stage, portrait: h.portrait, sprite: h.sprite };
  h.replace();
  h.api.mount(h.main, { context: 'game', eventKey: '2', mood: 'thinking' });
  await h.flush();
  for (const image of h.requests.filter(image => image.config.pending)) image.resolve();
  await h.flush();
  assert.equal(old.portrait.getAttribute('src'), FALLBACK);
  assert.equal(old.sprite.hidden, true);
  assert.equal(h.portrait.getAttribute('src'), '/thinking.webp');
  assert.equal(h.stage.dataset.motion, 'still');
  h.api.stop();
  assert.equal(h.timers.size, 0);
});

for (const [name, assets] of [
  ['portrait decode', { '/idle.webp': { decodeError: true } }],
  ['atlas load', { '/wave.webp': { error: true } }],
  ['malformed atlas', { '/wave.webp': { width: 601 } }]
]) {
  test(`${name} failure falls back to the existing static buddy, without retries or timers`, async () => {
    const h = harness({ assets });
    h.api.mount(h.main, { context: 'home', eventKey: 'home' });
    await h.flush();
    assert.equal(h.portrait.getAttribute('src'), FALLBACK);
    assert.equal(h.stage.dataset.art, 'fallback');
    assert.equal(h.sprite.hidden, true);
    assert.equal(h.timers.size, 0);
    const requests = h.requests.length;
    h.api.react('happy');
    h.api.mount(h.main, { context: 'home', eventKey: 'home-2' });
    await h.flush();
    assert.equal(h.requests.length, requests);
  });
}

test('missing manifest, reduced motion and unavailable WAAPI are all safe', async () => {
  const h = harness({ manifest: false, reduced: true, waapi: false });
  h.api.mount(h.main, { context: 'game', eventKey: '1', mood: 'happy' });
  await h.flush();
  assert.equal(h.portrait.getAttribute('src'), 'assets/companion/lili-happy.webp');
  assert.equal(h.requests.length, 1);
  assert.equal(h.timers.size, 0);
  h.reduce(false);
  h.api.react('thinking');
  await h.flush();
  assert.equal(h.portrait.getAttribute('src'), 'assets/companion/lili-thinking.webp');
  assert.equal(h.timers.size, 0);
  h.api.mount(null);
  assert.equal(h.main.count('click'), 0);
});

test('removed stages clean up listeners and timers even without a subsequent app mount', async () => {
  const h = harness();
  h.api.mount(h.main, { context: 'home', eventKey: 'home' });
  await h.flush();
  h.stage.isConnected = false;
  h.observers.find(observer => observer.kind === 'mutation').callback();
  assert.equal(h.timers.size, 0);
  assert.equal(h.main.count('click'), 0);
  assert.equal(h.root.count('numberforest:speech'), 0);
  assert.equal(h.sprite.hidden, true);
});

test('without IntersectionObserver, scrolling offscreen also stops and clears motion', async () => {
  const h = harness({ intersection: false });
  h.api.mount(h.main, { context: 'home', eventKey: 'home' });
  await h.flush();
  h.stage.rect = { top: -300, bottom: -100, left: 10, right: 210, width: 200, height: 200 };
  h.root.emit('scroll');
  assert.equal(h.sprite.hidden, true);
  assert.equal(h.timers.size, 0);
  h.api.stop();
  assert.equal(h.root.count('scroll'), 0);
});

function familyArt() {
  const character = id => ({
    idle: `/${id}-idle.webp`, thinking: { src: `/${id}-thinking.webp` }, happy: `/${id}-happy.webp`,
    wave: { src: `/${id}-wave.webp`, cols: 3, rows: 2, frames: 6, frameMs: 160 }
  });
  return { characters: { lili: character('lili'), songsong: character('songsong') } };
}

test('character registry is preferred while a legacy manifest and a missing character still use Lili', async () => {
  const h = harness();
  h.api.mount(h.main, { context: 'game', eventKey: '1', character: 'songsong', mood: 'thinking' });
  await h.flush();
  assert.equal(h.stage.dataset.character, 'lili');
  assert.equal(h.portrait.getAttribute('src'), '/thinking.webp');
  h.api.stop();
  h.root.NumberForestCompanionArt = familyArt();
  delete h.root.NumberForestCompanionArt.characters.songsong;
  h.api.mount(h.main, { context: 'game', eventKey: '2', character: 'songsong', mood: 'happy' });
  await h.flush();
  assert.equal(h.stage.dataset.character, 'lili');
  assert.equal(h.portrait.getAttribute('src'), '/lili-happy.webp');
  h.api.stop();
  h.root.NumberForestCompanionArt = { ...familyArt(), idle: '/legacy-idle.webp' };
  h.api.mount(h.main, { context: 'game', eventKey: '3', character: 'lili' });
  await h.flush();
  assert.equal(h.portrait.getAttribute('src'), '/lili-idle.webp');
});

test('switching companions at the same task refreshes pose and atlas once without duplicating the talk listener', async () => {
  const h = harness();
  h.root.NumberForestCompanionArt = familyArt();
  const options = { context: 'game', eventKey: 'seed:1', mood: 'idle' };
  let calls = 0;
  h.api.mount(h.main, { ...options, character: 'lili', onTalk: () => calls++ });
  await h.flush();
  await h.tick(960);
  h.api.mount(h.main, { ...options, character: 'songsong', onTalk: () => calls++ });
  await h.flush();
  assert.equal(h.stage.dataset.character, 'songsong');
  assert.equal(h.portrait.getAttribute('src'), '/songsong-idle.webp');
  assert.equal(h.stage.dataset.motion, 'wave');
  assert.match(h.sprite.style.backgroundImage, /songsong-wave/);
  await h.tick(960);
  h.api.mount(h.main, { ...options, character: 'songsong', onTalk: () => calls++ });
  await h.flush();
  assert.equal(h.stage.dataset.motion, 'still');
  assert.equal(h.timers.size, 0);
  assert.equal(h.main.count('click'), 1);
  h.tap();
  assert.equal(calls, 1);
  h.api.stop();
});

test('switching away from a failed companion resets degradation and allows the other character to animate', async () => {
  const h = harness({ assets: { '/lili-idle.webp': { error: true } } });
  h.root.NumberForestCompanionArt = familyArt();
  const options = { context: 'game', eventKey: 'seed:1', mood: 'idle' };
  h.api.mount(h.main, { ...options, character: 'lili' });
  await h.flush();
  assert.equal(h.stage.dataset.art, 'fallback');
  h.api.mount(h.main, { ...options, character: 'songsong' });
  await h.flush();
  assert.equal(h.stage.dataset.art, 'ready');
  assert.equal(h.stage.dataset.character, 'songsong');
  assert.equal(h.portrait.getAttribute('src'), '/songsong-idle.webp');
  assert.equal(h.stage.dataset.motion, 'wave');
});

test('a late previous character decode cannot replace the newly chosen portrait or start its atlas', async () => {
  const h = harness({ assets: { '/songsong-idle.webp': { pending: true }, '/songsong-wave.webp': { pending: true } } });
  h.root.NumberForestCompanionArt = familyArt();
  const options = { context: 'game', eventKey: 'seed:1', mood: 'idle' };
  h.api.mount(h.main, { ...options, character: 'songsong' });
  h.api.mount(h.main, { ...options, character: 'lili' });
  await h.flush();
  assert.equal(h.portrait.getAttribute('src'), '/lili-idle.webp');
  for (const image of h.requests.filter(image => image.config.pending)) image.resolve();
  await h.flush();
  assert.equal(h.stage.dataset.character, 'lili');
  assert.equal(h.portrait.getAttribute('src'), '/lili-idle.webp');
  assert.match(h.sprite.style.backgroundImage, /lili-wave/);
  await h.tick(960);
  assert.equal(h.stage.dataset.motion, 'still');
  assert.equal(h.timers.size, 0);
});

test('a replacement atlas uses its new decode while the unchanged portrait stays cached', async () => {
  const h = harness();
  let revision = '';
  h.root.NumberForestCache = { resolveImageURL(src) { return src === '/wave.webp' ? src + revision : src; } };
  h.api.mount(h.main, { context: 'game', eventKey: 'seed:1', mood: 'idle' });
  await h.flush();
  await h.tick(960);
  revision = '?rev=new';
  h.tap();
  await h.flush();
  assert.equal(h.stage.dataset.motion, 'wave');
  assert.match(h.sprite.style.backgroundImage, /wave\.webp\?rev=new/);
  h.tap();
  await h.flush();
  assert.deepEqual(h.requests.map(image => image.url), ['/idle.webp', '/wave.webp', '/wave.webp?rev=new']);
  assert.equal(h.portrait.getAttribute('src'), '/idle.webp');
});
