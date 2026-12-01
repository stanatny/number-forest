const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/speech.js'), 'utf8');

function harness({ narration = { '读题。': 'question.mp3' }, character = { '你好。': 'lili.mp3' } } = {}) {
  const events = [], players = [], requests = [], timers = new Map();
  const windowListeners = new Map(), documentListeners = new Map();
  let nextTimer = 0;
  const doc = { hidden: false, documentElement: { dataset: {} }, addEventListener(type, fn) { documentListeners.set(type, fn); } };
  const root = {
    document: doc, location: { protocol: 'file:' },
    NumberForestVoiceClips: narration, NumberForestCharacterVoiceClips: character,
    CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
    dispatchEvent(event) { events.push({ type: event.type, ...event.detail }); },
    addEventListener(type, fn) { windowListeners.set(type, fn); },
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    Audio: class {
      constructor() { this.src = ''; this.playing = false; this.pauses = 0; this.loads = 0; players.push(this); }
      pause() { this.playing = false; this.pauses++; }
      removeAttribute(name) { if (name === 'src') this.src = ''; }
      load() { this.loads++; }
      play() {
        assert.equal(players.filter(player => player.playing).length, 0, 'previous sound is stopped before any replacement starts');
        this.playing = true;
        let resolve, reject;
        const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
        requests.push({ src: this.src, resolve, reject, promise });
        return promise;
      }
    }
  };
  root.window = root;
  vm.runInNewContext(source, root, { filename: 'speech.js' });
  return {
    api: root.NumberForestSpeech, root, doc, events, players, requests, timers,
    status() { return events.filter(event => event.type === 'numberforest:speech').at(-1); },
    hidden() { doc.hidden = true; documentListeners.get('visibilitychange')(); },
    pagehide() { windowListeners.get('pagehide')(); }
  };
}

test('narration → character uses one player and calls play synchronously with the new channel', async () => {
  const h = harness();
  const question = h.api.speak(' 读题！ ');
  assert.equal(h.requests.length, 1, 'play happens before speak returns, preserving the user gesture');
  assert.equal(h.requests[0].src, 'question.mp3');
  h.players[0].onplaying();
  assert.equal(h.status().channel, 'narration');
  const hello = h.api.speak('你好？');
  assert.equal(h.players.length, 1);
  assert.equal(h.requests[1].src, 'lili.mp3');
  assert.ok(h.players[0].pauses >= 1);
  assert.equal(h.status().channel, 'character');
  assert.equal(h.status().status, 'loading');
  h.players[0].onplaying();
  assert.equal(h.status().channel, 'character');
  assert.equal(h.status().status, 'playing');
  assert.equal(h.timers.size, 0);
  h.requests[0].resolve();
  h.requests[1].resolve();
  assert.equal(await question, false);
  assert.equal(await hello, true);
  assert.deepEqual(h.events.filter(event => event.type === 'numberforest:voice').map(event => event.active), [true, false, true]);
});

test('stale callbacks and rejected play promises cannot stop or relabel the replacement sound', async () => {
  const h = harness();
  const old = h.api.speak('读题。');
  const stale = { playing: h.players[0].onplaying, ended: h.players[0].onended, error: h.players[0].onerror };
  const current = h.api.speak('你好。');
  h.players[0].onplaying();
  const before = JSON.stringify(h.events);
  stale.playing(); stale.ended(); stale.error();
  h.requests[0].reject(new Error('superseded request'));
  assert.equal(await old, false);
  assert.equal(JSON.stringify(h.events), before);
  assert.equal(h.players[0].src, 'lili.mp3');
  assert.equal(h.players[0].playing, true);
  h.requests[1].resolve();
  assert.equal(await current, true);
});

test('explicit stop cancels loading and playing, then ignores late callbacks', async () => {
  const h = harness();
  const promise = h.api.speak('你好。');
  const playing = h.players[0].onplaying;
  assert.equal(h.timers.size, 1);
  h.api.stop();
  assert.equal(h.timers.size, 0);
  assert.equal(h.players[0].src, '');
  assert.equal(h.players[0].playing, false);
  const before = JSON.stringify(h.events);
  playing();
  h.requests[0].resolve();
  assert.equal(await promise, false);
  assert.equal(JSON.stringify(h.events), before);
  assert.equal(h.status().status, 'idle');
});

test('legacy narration works without a character manifest, and existing narration wins a duplicate key', async () => {
  const h = harness({ character: undefined });
  delete h.root.NumberForestCharacterVoiceClips;
  assert.equal(h.api.has('读题！'), true);
  assert.equal(h.api.has('你好。'), false);
  assert.equal(await h.api.speak('不存在。'), false);
  assert.equal(h.players.length, 0);
  assert.equal(h.status().status, 'unavailable');
  h.root.NumberForestCharacterVoiceClips = { '读题。': 'different-character.mp3' };
  const promise = h.api.speak('读题。');
  assert.equal(h.requests[0].src, 'question.mp3');
  assert.equal(h.status().channel, 'narration');
  h.requests[0].resolve();
  assert.equal(await promise, true);
  delete h.root.NumberForestVoiceClips;
  delete h.root.NumberForestCharacterVoiceClips;
  assert.doesNotThrow(() => h.api.prepare('无字典'));
  assert.equal(await h.api.speak('无字典'), false);
});

test('a failed character recording resolves false, clears ducking and leaves no loading timer', async () => {
  const h = harness();
  const promise = h.api.speak('你好。');
  h.players[0].onplaying();
  h.requests[0].reject(new Error('audio decode unavailable'));
  assert.equal(await promise, false);
  assert.equal(h.players[0].playing, false);
  assert.equal(h.status().status, 'unavailable');
  assert.equal(h.status().channel, 'character', 'a character failure must not turn into a narration status');
  assert.equal(h.timers.size, 0);
  assert.equal(h.events.filter(event => event.type === 'numberforest:voice').at(-1).active, false);
});

test('background and page exit cancel the one player and reject late completion', async () => {
  for (const exit of ['hidden', 'pagehide']) {
    const h = harness();
    const promise = h.api.speak('你好。');
    h.players[0].onplaying();
    h[exit]();
    assert.equal(h.players[0].playing, false);
    assert.equal(h.timers.size, 0);
    assert.equal(h.status().status, 'idle');
    h.requests[0].resolve();
    assert.equal(await promise, false);
    if (exit === 'hidden') {
      assert.equal(await h.api.speak('你好。'), false);
      assert.equal(h.requests.length, 1);
    }
  }
});

test('loading timeout cancels without throwing or allowing a late playback callback to reactivate', async () => {
  const h = harness();
  const promise = h.api.speak('你好。');
  const playing = h.players[0].onplaying;
  const timeout = [...h.timers.values()][0];
  assert.equal(timeout.delay, 12000);
  timeout.fn();
  assert.equal(h.status().status, 'unavailable');
  const count = h.events.length;
  playing();
  h.requests[0].resolve();
  assert.equal(await promise, false);
  assert.equal(h.events.length, count);
});

test('the same dialogue selects Lili or Songsong explicitly, with one player and narration priority intact', async () => {
  const h = harness({ character: { '你好。': 'legacy-lili.mp3' } });
  h.root.NumberForestCharacterVoiceById = {
    lili: { '你好。': 'lili-hello.mp3', '读题。': 'lili-duplicate.mp3' },
    songsong: { '你好。': 'songsong-hello.mp3', '读题。': 'songsong-duplicate.mp3' }
  };
  const girl = h.api.speak('你好！', { character: 'lili' });
  assert.equal(h.requests[0].src, 'lili-hello.mp3');
  h.players[0].onplaying();
  const boy = h.api.speak('你 好？', { character: 'songsong' });
  assert.equal(h.requests[1].src, 'songsong-hello.mp3');
  assert.equal(h.players.length, 1);
  assert.ok(h.players[0].pauses >= 1);
  h.players[0].onplaying();
  assert.equal(h.status().channel, 'character');
  h.requests[0].resolve(); h.requests[1].resolve();
  assert.equal(await girl, false);
  assert.equal(await boy, true);

  const narration = h.api.speak('读题。', { character: 'songsong' });
  assert.equal(h.requests[2].src, 'question.mp3');
  assert.equal(h.status().channel, 'narration');
  h.requests[2].resolve();
  assert.equal(await narration, true);
  const legacy = h.api.speak('你好。');
  assert.equal(h.requests[3].src, 'legacy-lili.mp3');
  h.requests[3].resolve();
  assert.equal(await legacy, true);
  assert.equal(h.players.length, 1);
});

test('an explicitly missing character voice never borrows the other character or legacy voice', async () => {
  const h = harness({ character: { '你好。': 'legacy-lili.mp3' } });
  h.root.NumberForestCharacterVoiceById = { lili: { '你好。': 'lili-hello.mp3' } };
  assert.equal(h.api.has('你好。', { character: 'songsong' }), false);
  assert.equal(await h.api.speak('你好。', { character: 'songsong' }), false);
  h.root.NumberForestCharacterVoiceById.songsong = {};
  assert.equal(await h.api.speak('你好。', { character: 'songsong' }), false);
  delete h.root.NumberForestCharacterVoiceById;
  assert.equal(h.api.has('你好。', { character: 'songsong' }), false, 'a missing whole registry must not fall through to Lili');
  assert.equal(await h.api.speak('你好。', { character: 'songsong' }), false);
  assert.equal(h.players.length, 0);
  assert.equal(h.requests.length, 0);
  assert.equal(h.timers.size, 0);
  assert.equal(h.status().status, 'unavailable');
  assert.equal(h.api.has('你好。'), true, 'the old no-options API still has its legacy voice');
  const narration = h.api.speak('读题。', { character: 'songsong' });
  assert.equal(h.requests[0].src, 'question.mp3', 'a missing character must not block real narration');
  h.requests[0].resolve();
  assert.equal(await narration, true);
});
