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
      constructor() { this.src = ''; this.playing = false; this.pauses = 0; this.loads = 0; this.playbackRate = this.defaultPlaybackRate = 1; this.preservesPitch = this.webkitPreservesPitch = false; players.push(this); }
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
    disableAutoRead() {
      root.EnglishNarration = {autoReadEnabled: () => false};
      windowListeners.get('numberforest:autoread')();
    },
    pagehide() { windowListeners.get('pagehide')(); }
  };
}

test('turning off automatic reading cancels queued question parts without interrupting manual replay', async () => {
  const h = harness();
  const first = h.api.speakParts(['读题。', '读题。'], {autoQuestion:true});
  h.requests[0].resolve();
  await first;
  h.players[0].onended();
  assert.ok(h.timers.size > 0);
  h.disableAutoRead();
  assert.equal(h.timers.size, 0);
  assert.equal(h.players[0].src, '');
  const replay = h.api.speakParts(['读题。']);
  h.requests[1].resolve();
  await replay;
  h.disableAutoRead();
  assert.equal(h.players[0].src, 'question.mp3');
  assert.equal(h.players[0].playing, true);
});

function runTimer(h, delay) {
  const entry = [...h.timers.entries()].find(([, timer]) => timer.delay === delay);
  assert.ok(entry, 'expected a pending ' + delay + 'ms timer');
  h.timers.delete(entry[0]);
  entry[1].fn();
}

function planHarness() {
  const h = harness();
  h.root.NumberForestNarrationClips = {
    '原密码。': 'prefix.mp3', '零': 'zero.mp3', '一': 'one.mp3', '问规则。': 'rule.mp3'
  };
  return h;
}

test('companion pace is 0.9 with pitch preservation and teacher pace is restored on replacement', async () => {
  const h = harness();
  const hello = h.api.speak('你好。');
  assert.equal(h.players[0].playbackRate, 0.9);
  assert.equal(h.players[0].defaultPlaybackRate, 0.9);
  assert.equal(h.players[0].preservesPitch, true);
  assert.equal(h.players[0].webkitPreservesPitch, true);
  const question = h.api.speak('读题。');
  assert.equal(h.players[0].playbackRate, 1);
  assert.equal(h.players[0].defaultPlaybackRate, 1);
  h.requests.forEach(request => request.resolve());
  assert.equal(await hello, false);
  assert.equal(await question, true);
  assert.equal(h.players.length, 1);
});

test('preschool English questions keep the selected voice pace, pitch and listening pause on replay', async () => {
  const { lessonClips, questionClips } = require('../src/language-lessons.js');
  const h = harness();
  for (const [pal, rate] of [['fanfan', 0.84], ['paopao', 0.75]]) {
    const plan = lessonClips('english', pal, questionClips({ kind: 'listen-upper', target: 'B' }));
    for (let replay = 0; replay < 2; replay++) {
      const start = h.api.playClips(plan);
      const audio = h.players[0];
      assert.equal(audio.playbackRate, rate);
      assert.equal(audio.preservesPitch, true);
      h.requests.at(-1).resolve();
      await start;
      audio.onended();
      runTimer(h, 650);
      assert.ok(audio.src.endsWith(pal + '-b.mp3'));
      assert.equal(audio.defaultPlaybackRate, rate);
      assert.equal(audio.playbackRate, rate);
      h.requests.at(-1).resolve();
      audio.onended();
    }
  }
  const start = h.api.playClips(lessonClips('chinese', 'momo', ['greeting'], true));
  assert.equal(h.players[0].playbackRate, 0.9);
  h.requests.at(-1).resolve();
  await start;
});

test('every mixed-plan clause chooses its own channel pace on the same player', async () => {
  const h = harness();
  const start = h.api.speakParts(['你好。', '读题。', '你好。'], { gapMs: 0 });
  for (const [index, rate] of [0.9, 1, 0.9].entries()) {
    assert.equal(h.players[0].playbackRate, rate);
    assert.equal(h.players[0].defaultPlaybackRate, rate);
    assert.equal(h.players[0].preservesPitch, true);
    h.players[0].onplaying();
    h.requests[index].resolve();
    if (index === 0) assert.equal(await start, true);
    h.players[0].onended();
  }
  assert.equal(h.players.length, 1);
  assert.equal(h.status().status, 'idle');
});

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
  assert.equal(timeout.delay, 35000);
  timeout.fn();
  assert.equal(h.status().status, 'unavailable');
  const count = h.events.length;
  playing();
  h.requests[0].resolve();
  assert.equal(await promise, false);
  assert.equal(h.events.length, count);
});

test('slow first bytes and subsequent media progress extend startup until playback or its overall deadline', async () => {
  const h = harness();
  let elapsed = 0;
  h.root.Date = { now: () => elapsed };
  h.api.speak('读题。');
  const audio = h.players[0];
  const initialTimer = [...h.timers.keys()][0];
  elapsed = 14000;
  audio.onloadedmetadata();
  assert.equal(h.timers.has(initialTimer), false);
  elapsed = 45000;
  audio.onprogress();
  assert.equal(h.status().status, 'loading');
  elapsed = 75000;
  audio.onprogress();
  assert.equal([...h.timers.values()][0].delay, 15000);
  audio.onplaying();
  audio.onprogress();
  assert.equal(h.timers.size, 0);
  assert.equal(h.status().status, 'playing');
  h.api.speak('你好。');
  elapsed += 90001;
  audio.onprogress();
  assert.equal(h.status().status, 'unavailable');
  assert.equal(h.timers.size, 0);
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

test('supplemental narration keeps original recordings first and precedes character dialogue', async () => {
  const h = harness();
  h.root.NumberForestNarrationClips = { '读题。': 'supplement-duplicate.mp3', '你好。': 'supplement.mp3' };
  const original = h.api.speak('读题！');
  assert.equal(h.requests[0].src, 'question.mp3');
  h.requests[0].resolve();
  assert.equal(await original, true);
  const supplement = h.api.speak('你好。', { character: 'songsong' });
  assert.equal(h.requests[1].src, 'supplement.mp3');
  assert.equal(h.status().channel, 'narration');
  h.requests[1].resolve();
  assert.equal(await supplement, true);
});

test('new remainder narration preserves accepted teacher priority and restores teacher pace on the shared player', async () => {
  const h = harness();
  h.root.NumberForestNarrationClips = { '旧补充。': 'accepted-supplement.mp3' };
  h.root.NumberForestRemainderVoiceClips = {
    '读题。': 'remainder-duplicate.mp3', '旧补充。': 'remainder-supplement-duplicate.mp3',
    '余数是多少。': 'remainder-question.mp3'
  };
  const hello = h.api.speak('你好。');
  assert.equal(h.players[0].playbackRate, 0.9);
  const remainder = h.api.speak('余数是多少？');
  assert.equal(h.requests.at(-1).src, 'remainder-question.mp3');
  assert.equal(h.status().channel, 'narration');
  assert.equal(h.players[0].playbackRate, 1);
  h.requests.forEach(request => request.resolve());
  assert.equal(await hello, false);
  assert.equal(await remainder, true);
  for (const [text, expected] of [['读题。', 'question.mp3'], ['旧补充。', 'accepted-supplement.mp3']]) {
    const started = h.api.speak(text);
    assert.equal(h.requests.at(-1).src, expected);
    h.requests.at(-1).resolve();
    assert.equal(await started, true);
  }
  assert.equal(h.api.hasParts(['余数是多少？', '没有录音。']), false);
  assert.equal(h.players.length, 1);
});

test('a password plan speaks every repeated digit in order with one player and one ducking interval', async () => {
  const h = planHarness();
  const texts = ['原密码。', '零', '零', '一', '问规则。'];
  assert.equal(h.api.hasParts(texts), true);
  const started = h.api.speakParts(texts);
  assert.equal(h.requests.length, 1, 'first play is synchronous in the touch gesture');
  h.players[0].onplaying(); h.requests[0].resolve();
  assert.equal(await started, true, 'the result has the existing speak start-request semantics');
  const idleBefore = h.events.filter(event => event.type === 'numberforest:speech' && event.status === 'idle').length;
  for (let index = 0; index < texts.length - 1; index++) {
    h.players[0].onended();
    assert.equal(h.events.filter(event => event.type === 'numberforest:speech' && event.status === 'idle').length, idleBefore);
    assert.equal(h.events.filter(event => event.type === 'numberforest:voice').at(-1).active, true);
    runTimer(h, 120);
    h.players[0].onplaying(); h.requests[index + 1].resolve();
  }
  assert.deepEqual(h.requests.map(request => request.src), ['prefix.mp3', 'zero.mp3', 'zero.mp3', 'one.mp3', 'rule.mp3']);
  assert.equal(h.players.length, 1);
  h.players[0].onended();
  assert.equal(h.status().status, 'idle');
  assert.equal(h.timers.size, 0);
  assert.deepEqual(h.events.filter(event => event.type === 'numberforest:voice').map(event => event.active), [true, false]);
});

test('invalid or incomplete plans are refused before any part plays', async () => {
  const h = planHarness();
  for (const texts of [null, '原密码。', [], [''], ['零', null], new Array(2), ['原密码。', '缺一段']]) {
    assert.equal(h.api.hasParts(texts), false);
    assert.equal(await h.api.speakParts(texts), false);
  }
  assert.equal(h.players.length, 0);
  assert.equal(h.requests.length, 0);
  assert.equal(h.timers.size, 0);
  assert.equal(h.status().status, 'unavailable');
});

test('stopping in a clause gap prevents late timers and background events from starting the next part', async () => {
  for (const exit of ['stop', 'hidden', 'pagehide']) {
    const h = planHarness();
    const started = h.api.speakParts(['原密码。', '零']);
    h.players[0].onplaying();
    const stale = { ended: h.players[0].onended, playing: h.players[0].onplaying };
    h.players[0].onended();
    const gap = [...h.timers.values()].find(timer => timer.delay === 120);
    if (exit === 'stop') h.api.stop(); else h[exit]();
    assert.equal(h.timers.size, 0);
    const count = h.events.length;
    gap.fn(); stale.ended(); stale.playing();
    h.requests[0].resolve();
    assert.equal(await started, false);
    assert.equal(h.requests.length, 1);
    assert.equal(h.players[0].playing, false);
    assert.equal(h.events.length, count);
  }
});

test('completed-part callbacks and delayed rejections cannot affect the following clause', async () => {
  const h = planHarness();
  const started = h.api.speakParts(['原密码。', '零']);
  const stale = { playing: h.players[0].onplaying, ended: h.players[0].onended, error: h.players[0].onerror };
  h.players[0].onplaying(); h.players[0].onended();
  stale.ended();
  assert.equal([...h.timers.values()].filter(timer => timer.delay === 120).length, 1);
  runTimer(h, 120);
  h.players[0].onplaying();
  const events = JSON.stringify(h.events);
  stale.playing(); stale.ended(); stale.error();
  h.requests[0].reject(new Error('old part was superseded'));
  assert.equal(await started, false);
  assert.equal(JSON.stringify(h.events), events);
  assert.equal(h.players[0].src, 'zero.mp3');
  assert.equal(h.players[0].playing, true);
  h.requests[1].resolve();
});

test('character dialogue and a multipart question replace each other without reviving old gaps', async () => {
  const h = planHarness();
  const question = h.api.speakParts(['原密码。', '零']);
  h.players[0].onplaying(); h.players[0].onended();
  const oldGap = [...h.timers.values()].find(timer => timer.delay === 120);
  const dialogue = h.api.speak('你好。');
  oldGap.fn();
  assert.equal(h.requests.length, 2);
  assert.equal(h.requests[1].src, 'lili.mp3');
  h.players[0].onplaying();
  assert.equal(h.status().channel, 'character');
  const replacement = h.api.speakParts(['零', '一']);
  h.players[0].onplaying();
  assert.equal(h.status().channel, 'narration');
  assert.equal(h.requests[2].src, 'zero.mp3');
  h.requests.forEach(request => request.resolve());
  assert.equal(await question, false);
  assert.equal(await dialogue, false);
  assert.equal(await replacement, true);
  assert.equal(h.players.length, 1);
});

test('a later part error or loading timeout stops the entire plan with a narration failure', async () => {
  for (const failure of ['error', 'timeout', 'rejection']) {
    const h = planHarness();
    const started = h.api.speakParts(['原密码。', '零', '一']);
    h.players[0].onplaying(); h.requests[0].resolve();
    assert.equal(await started, true);
    h.players[0].onended(); runTimer(h, 120);
    const staleEnded = h.players[0].onended;
    if (failure === 'error') h.players[0].onerror();
    else if (failure === 'timeout') runTimer(h, 35000);
    else { h.requests[1].reject(new Error('second file unavailable')); await new Promise(setImmediate); }
    assert.equal(h.status().status, 'unavailable');
    assert.equal(h.status().channel, 'narration');
    assert.equal(h.timers.size, 0);
    assert.equal(h.players[0].playing, false);
    staleEnded();
    assert.equal(h.requests.length, 2, 'the third part never starts');
    if (failure !== 'rejection') h.requests[1].resolve();
  }
});

test('zero and bounded custom gaps retain sequential playback', async () => {
  for (const [gapMs, expected] of [[0, 0], [-20, 0], [900, 300], [NaN, 120]]) {
    const h = planHarness();
    const started = h.api.speakParts(['零', '一'], { gapMs });
    h.players[0].onplaying(); h.requests[0].resolve();
    assert.equal(await started, true);
    h.players[0].onended();
    if (expected) runTimer(h, expected);
    assert.equal(h.requests[1].src, 'one.mp3');
    h.requests[1].resolve();
  }
});

test('preparing an entire plan deduplicates downloads while missing and file plans stay read-only', async () => {
  const h = planHarness(), fetched = [];
  h.root.fetch = url => { fetched.push(url); return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) }); };
  h.api.prepareParts(['原密码。', '零']);
  assert.deepEqual(fetched, [], 'file:// plays local MP3 directly');
  h.root.location.protocol = 'https:';
  h.api.prepareParts(['原密码。', '零', '零', '一']);
  h.api.prepareParts(['零', '一']);
  h.api.prepare('原密码。');
  assert.deepEqual(fetched, ['prefix.mp3', 'zero.mp3', 'one.mp3']);
  h.api.prepareParts(['问规则。', '缺一段']);
  assert.deepEqual(fetched, ['prefix.mp3', 'zero.mp3', 'one.mp3'], 'an incomplete plan is not partially prepared');
  assert.equal(h.players.length, 0);
});

test('a listening story completes only on the final audible segment and never after cancellation', () => {
  const h=harness();
  const clip=url=>({url,channel:'narration',pauseAfterMs:0});
  let finished=0;
  const start=()=>h.api.playClips([clip('begin.mp3'),clip('end.mp3')],{onComplete(){finished++;}});
  start();
  const audio=h.players[0];
  const stoppedEnd=audio.onended;
  h.api.stop();
  stoppedEnd();
  assert.equal(finished,0);
  start();
  audio.onended();
  assert.equal(finished,0);
  const staleFinal=audio.onended;
  h.api.speak('你好。');
  staleFinal();
  assert.equal(finished,0);
  start();
  audio.onended();
  const final=audio.onended;
  final();final();
  assert.equal(finished,1);
});
