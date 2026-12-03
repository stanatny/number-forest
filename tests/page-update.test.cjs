const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../src/cache.js'), 'utf8');
const {version} = require('../src/release.json');
const next = (Number(version.split('.')[0]) + 1) + '.0.0';

const parkHome = 'https://example.test/games/';

function page(query = '', {entry = '', online = true} = {}) {
  const window = new EventTarget();
  const document = new EventTarget();
  const location = new URL(entry + query, parkHome);
  const moves = [];
  const probes = [];
  const ui = {overview:true, dialog:false};
  let answer;
  let now = 0;
  document.readyState = 'loading';
  document.baseURI = parkHome;
  document.currentScript = {src:new URL('src/cache.js', document.baseURI).href};
  document.querySelector = selector => selector.startsWith('#main') ? ui.overview : ui.dialog;
  window.setInterval = () => 0;
  location.replace = url => moves.push(new URL(url));
  const history = {replaceState:(_state, _title, url) => { location.href = url; }};
  const fetch = (url, options) => {
    probes.push({url:url.href, cache:options.cache});
    return new Promise(resolve => { answer = v => resolve({ok:true, json:async () => ({version:v})}); });
  };
  vm.runInNewContext(source, {
    window, document, location, history, navigator:{onLine:online}, performance:{now:() => now},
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

const entries = ['index.html', 'src/open.html'];

test('both public entries open one arrival screen and boot the same app in place', () => {
  const resources = entries.map(entry => {
    const html = fs.readFileSync(path.join(__dirname, '..', entry), 'utf8');
    const url = new URL(entry, parkHome);
    const base = new URL(html.match(/<base\b[^>]*\bhref="([^"]+)"/i)?.[1] || '.', url);
    assert.equal(base.href, parkHome, entry);
    assert.equal([...html.matchAll(/\bid="park-arrival"/g)].length, 1, entry);
    assert.doesNotMatch(html, /<meta\b[^>]*http-equiv=["']refresh["']/i);
    for (const [, script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
      assert.doesNotMatch(script, /\blocation\s*(?:\.\s*(?:replace|assign)\s*\(|(?:\.\s*href)?\s*=(?!=))/);
    }
    const scriptTags = html.match(/<script\b[^>]*\bsrc="[^"]+"[^>]*>/gi) || [];
    assert.ok(scriptTags.some(tag => /\bdefer\b/.test(tag) && tag.includes('src/park-shell.js?')), entry);
    return [...html.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)]
      .map(([, ref]) => new URL(ref, base).href);
  });
  assert.deepEqual(resources[1], resources[0]);
});

test('offline entrances stay on their own URL and later update within that same entry', async () => {
  for (const entry of entries) {
    const query = '?keep=1#park';
    const offline = page(query, {entry, online:false});
    await offline.check();
    assert.deepEqual(offline.probes, []);
    assert.deepEqual(offline.moves, []);
    assert.equal(offline.location.href, new URL(entry + query, parkHome).href);

    const online = page(query, {entry});
    const check = online.check();
    assert.deepEqual(online.probes, [{url:new URL('src/release.json', parkHome).href, cache:'no-store'}]);
    online.reply(next);
    await check;
    assert.deepEqual(online.moves.map(url => url.href), [new URL(entry + '?keep=1&nf-update=' + next + '#park', parkHome).href]);
  }
});

function startup(hidden = false) {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find(([, code]) => code.includes('numberforest:park-ready'))[1];
  const document = new EventTarget();
  const window = new EventTarget();
  // Node's EventTarget needs the options form to remove a capture listener.
  document.removeEventListener = (type, fn, capture = false) =>
    EventTarget.prototype.removeEventListener.call(document, type, fn, {capture});
  const frames = [];
  const styles = [{rel:'stylesheet'}, {rel:'stylesheet'}];
  const attached = [];
  const template = {content:{querySelectorAll:() => styles}, remove() {}};
  document.hidden = hidden;
  document.head = {append(fragment) {
    assert.equal(fragment, template.content);
    attached.push(...styles);
  }};
  const cover = {visible:true, remove() { this.visible = false; }};
  const shell = {hidden:true};
  const retry = {hidden:true};
  const status = {textContent:''};
  document.getElementById = id => ({'park-arrival':cover, 'park-styles':template, 'park-retry':retry, 'park-loading-status':status})[id];
  document.querySelector = () => shell;
  vm.runInNewContext(script, {document, window, requestAnimationFrame:callback => frames.push(callback)});
  return {
    cover, shell, retry, status, attached,
    nextFrame() { for (const callback of frames.splice(0)) callback(); },
    ready:() => window.dispatchEvent(new Event('numberforest:park-ready')),
    parsed:() => document.dispatchEvent(new Event('DOMContentLoaded')),
    style(index, type = 'load') {
      const event = new Event(type);
      assert.ok(attached[index], 'only attached stylesheets can complete');
      Object.defineProperty(event, 'target', {value:attached[index]});
      document.dispatchEvent(event);
    },
    clickRetry(location) {
      const button = html.match(/<button\b[^>]*\bid="park-retry"[^>]*>/)[0];
      vm.runInNewContext(button.match(/\bonclick="([^"]+)"/)[1], {location});
    }
  };
}

test('the arrival cover stays until both the overview and every stylesheet are ready', () => {
  for (const readyFirst of [true, false]) {
    const p = startup();
    if (readyFirst) { p.ready(); p.parsed(); }
    p.nextFrame();
    assert.equal(p.attached.length, 0);
    assert.equal(p.cover.visible, true);
    p.nextFrame();
    assert.equal(p.attached.length, 2);
    p.style(0);
    assert.equal(p.cover.visible, true);
    assert.equal(p.shell.hidden, true);
    p.style(1);
    if (!readyFirst) {
      assert.equal(p.cover.visible, true);
      assert.equal(p.shell.hidden, true);
      p.ready();
    }
    assert.equal(p.cover.visible, false);
    assert.equal(p.shell.hidden, false);
    assert.equal(p.retry.hidden, true);
  }
});

test('a failed stylesheet or missing app keeps the retry control on the arrival cover', () => {
  for (const failed of ['style', 'app']) {
    // Background tabs may suspend animation frames, so links must attach immediately.
    const p = startup(true);
    assert.equal(p.attached.length, 2);
    if (failed === 'style') { p.ready(); p.style(0, 'error'); }
    else p.parsed();
    p.style(0);
    p.style(1);
    p.ready();
    assert.equal(p.cover.visible, true);
    assert.equal(p.shell.hidden, true);
    assert.ok(p.status.textContent);
    assert.equal(p.retry.hidden, false);
    let reloads = 0;
    p.clickRetry({reload() { reloads++; }});
    assert.equal(reloads, 1);
  }
});
