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
