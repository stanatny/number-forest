const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../src/cache.js'), 'utf8');
const {version} = require('../src/release.json');
const next = (Number(version.split('.')[0]) + 1) + '.0.0';

function page(query = '') {
  const window = new EventTarget();
  const document = new EventTarget();
  const location = new URL('https://example.test/games/' + query);
  const moves = [];
  const probes = [];
  const ui = {overview:true, dialog:false};
  let answer;
  let now = 0;
  document.readyState = 'loading';
  document.currentScript = {src:new URL('src/cache.js', location).href};
  document.querySelector = selector => selector.startsWith('#main') ? ui.overview : ui.dialog;
  window.setInterval = () => 0;
  location.replace = url => moves.push(new URL(url));
  const history = {replaceState:(_state, _title, url) => { location.href = url; }};
  const fetch = (url, options) => {
    probes.push({url:url.href, cache:options.cache});
    return new Promise(resolve => { answer = v => resolve({ok:true, json:async () => ({version:v})}); });
  };
  vm.runInNewContext(source, {
    window, document, location, history, navigator:{onLine:true}, performance:{now:() => now},
    URL, Event, AbortController, setTimeout, clearTimeout, fetch
  });
  return {ui, location, moves, probes, check:window.NumberForestCache.checkRelease,
    reply:value => answer(value), advance:ms => { now += ms; }};
}

test('a restored overview requests the published release afresh and preserves its URL context', async () => {
  const p = page('?demo=1#top');
  const result = p.check();
  await p.check();
  assert.deepEqual(p.probes, [{url:'https://example.test/games/src/release.json',cache:'no-store'}]);
  p.reply(next);
  await result;
  assert.equal(p.moves[0].href, 'https://example.test/games/?demo=1&nf-update=' + next + '#top');
  p.advance(5000);
  await p.check();
  assert.equal(p.moves.length, 1);
});

test('a release arriving after a child starts a lesson or opens a profile dialog waits for the overview', async () => {
  for (const activity of [{overview:false}, {dialog:true}]) {
    const p = page();
    const result = p.check();
    Object.assign(p.ui, activity);
    p.reply(next);
    await result;
    p.advance(500);
    await p.check();
    assert.equal(p.probes.length, 1);
    assert.equal(p.moves.length, 0);
    Object.assign(p.ui, {overview:true, dialog:false});
    const home = p.check(true);
    p.reply(next);
    await home;
    assert.equal(p.moves.length, 1);
  }
});

test('the loaded release cleans up its own update URL while a stale fallback avoids a reload loop', async () => {
  const p = page('?keep=1&nf-update=' + version);
  const same = p.check();
  p.reply(version);
  await same;
  assert.equal(p.location.search, '?keep=1');
  assert.equal(p.moves.length, 0);
  const stale = page('?nf-update=' + next);
  const attempt = stale.check();
  stale.reply(next);
  await attempt;
  assert.equal(stale.moves.length, 0);
  stale.advance(121000);
  const later = stale.check();
  stale.reply(next);
  await later;
  assert.equal(stale.moves.length, 1);
});

const launcherScript = fs.readFileSync(path.join(__dirname, '../src/open.html'), 'utf8')
  .match(/<script>([\s\S]*?)<\/script>/)[1];
const parkHome = 'https://example.test/games/';
const tick = () => new Promise(resolve => setImmediate(resolve));

function launcher(getRegistration) {
  const window = new EventTarget();
  const moves = [];
  const timers = new Set();
  const location = {href:parkHome + 'src/open.html', replace:url => moves.push(url)};
  const message = {textContent:''};
  vm.runInNewContext(launcherScript, {
    URL, window, location, navigator:{onLine:true, serviceWorker:{getRegistration}},
    document:{getElementById:() => message},
    setTimeout:(fn, ms) => { assert.ok(ms > 0 && Number.isFinite(ms)); timers.add(fn); return fn; },
    clearTimeout:fn => timers.delete(fn)
  });
  return {window, moves, timers, message};
}

test('the launcher automatically enters on a first visit and waits only for a pending upgrade', async () => {
  const first = launcher(async () => undefined);
  await tick();
  assert.deepEqual(first.moves, [parkHome]);
  assert.equal(first.timers.size, 0);

  const worker = new EventTarget();
  const registration = {scope:parkHome, update:async () => { registration.installing = worker; }};
  const returning = launcher(async () => registration);
  await tick();
  assert.deepEqual(returning.moves, []);
  worker.state = 'activated';
  worker.dispatchEvent(new Event('statechange'));
  returning.window.dispatchEvent(new Event('offline'));
  assert.deepEqual(returning.moves, [parkHome]);
  assert.equal(returning.timers.size, 0);
});

test('a stalled or failed launcher update falls back once, and leaving cancels its redirect', async () => {
  const failed = launcher(async () => ({scope:parkHome, update:async () => { throw Error('offline'); }}));
  await tick();
  assert.deepEqual(failed.moves, [parkHome]);

  for (const cause of ['deadline', 'offline', 'pagehide']) {
    let finish;
    const stalled = launcher(() => new Promise(resolve => { finish = resolve; }));
    if (cause === 'deadline') {
      const [expire] = stalled.timers;
      expire();
    } else {
      stalled.window.dispatchEvent(new Event(cause));
    }
    finish(undefined);
    await tick();
    assert.deepEqual(stalled.moves, cause === 'pagehide' ? [] : [parkHome]);
    assert.equal(stalled.timers.size, 0);
  }
});
