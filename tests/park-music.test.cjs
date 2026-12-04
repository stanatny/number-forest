const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const script = fs.readFileSync(path.join(__dirname, '../src/audio.js'), 'utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));

function page({ storage = new Map(), allow = false } = {}) {
  const win = new EventTarget();
  const doc = new EventTarget();
  doc.hidden = false;
  const players = [];
  class Media {
    constructor() { this.paused = true; this.plays = 0; players.push(this); }
    play() {
      this.plays++;
      if (!allow) return Promise.reject(new Error('NotAllowedError'));
      this.paused = false;
      return Promise.resolve();
    }
    pause() { this.paused = true; }
  }
  class EventWithDetail extends Event {
    constructor(type, {detail}) { super(type); this.detail = detail; }
  }
  const env = {
    Audio: Media, CustomEvent: EventWithDetail, document: doc,
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    addEventListener: win.addEventListener.bind(win), dispatchEvent: win.dispatchEvent.bind(win)
  };
  vm.runInNewContext(script, env);
  return { audio: env.NumberForestAudio, players, doc,
    gesture() { allow = true; win.dispatchEvent(new Event('click')); },
    voice(active) { win.dispatchEvent(new EventWithDetail('numberforest:voice', { detail: { active } })); }
  };
}

test('new player defaults on, retries blocked autoplay on a gesture, loops and ducks narration', async () => {
  const { audio, players, gesture, voice } = page();
  assert.equal(audio.isEnabled(), true);
  await flush();
  const media = players[0];
  assert.equal(media.paused, true);
  gesture();
  assert.equal(media.paused, false);
  assert.equal(media.loop, true);
  assert.equal(media.src, 'assets/music/park.mp3');
  const volume = media.volume;
  voice(true);
  assert.ok(media.volume < volume / 2);
  audio.setTheme('math');
  assert.equal(media.src, 'assets/music/math.mp3');
  assert.ok(media.volume < volume / 2);
  voice(false);
  assert.equal(media.volume, volume);
});

test('theme swaps reuse a single player and foreground resumes the most recent scene', async () => {
  const { audio, players, doc } = page({ allow: true });
  const media = players[0];
  audio.setTheme('english');
  audio.setTheme('chinese');
  audio.setTheme('english');
  const plays = media.plays;
  audio.setTheme('english');
  audio.setTheme('unknown');
  assert.equal(media.plays, plays);
  assert.equal(players.length, 1);
  assert.equal(media.src, 'assets/music/english.mp3');
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.ok(media.paused);
  audio.setTheme('math');
  assert.ok(media.paused);
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  await flush();
  assert.equal(media.src, 'assets/music/math.mp3');
  assert.equal(media.paused, false);
});

test('mute persists on returning and an explicit enable starts the selected scene', () => {
  const storage = new Map();
  const first = page({ storage, allow: true });
  first.audio.setEnabled(false);
  const { audio, players, gesture } = page({ storage, allow: true });
  assert.equal(audio.isEnabled(), false);
  audio.setTheme('chinese');
  gesture();
  assert.equal(players.length, 0);
  audio.setEnabled(true);
  assert.equal(players[0].src, 'assets/music/chinese.mp3');
  assert.equal(players[0].paused, false);
  assert.equal(page({ storage }).audio.isEnabled(), true);
});

test('microphone input pauses music without changing preference and gestures cannot restart it', async () => {
  const { audio, players, gesture, doc, voice } = page({ allow: true });
  const media = players[0];
  audio.setInputActive(true);
  assert.equal(media.paused, true);
  assert.equal(audio.isEnabled(), true);
  const plays = media.plays;
  gesture();
  audio.setTheme('english');
  await audio.setEnabled(true);
  await audio.resumeOnVisible();
  voice(true);
  assert.equal(media.plays, plays, 'a microphone hold outranks gestures, themes, enabling and visibility');
  assert.equal(media.paused, true);
  audio.setInputActive(false);
  assert.equal(media.src, 'assets/music/english.mp3');
  assert.equal(media.paused, false);
  assert.equal(players.length, 1);
  assert.ok(media.volume < .2, 'finishing input must still respect an active narration');
  voice(false);
  assert.equal(media.volume, .34);
});

test('finishing microphone input respects mute and background state', async () => {
  const { audio, players, doc } = page({ allow: true });
  const media = players[0];
  audio.setInputActive(true);
  await audio.setEnabled(false);
  audio.setInputActive(false);
  assert.equal(media.paused, true, 'input completion cannot undo an explicit mute');
  audio.setInputActive(true);
  await audio.setEnabled(true);
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  audio.setInputActive(false);
  assert.equal(media.paused, true, 'input completion cannot restart a hidden page');
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(media.paused, false);
});

test('the glacier has a separate content-addressed local loop and switching back restores the park', () => {
  const { audio, players } = page({ allow: true });
  const media = players[0];
  audio.setTheme('ai');
  assert.match(media.src, /^assets\/music\/ai-[a-f0-9]{20}\.mp3$/);
  const bytes = fs.readFileSync(path.join(__dirname, '..', media.src));
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert.equal(path.basename(media.src), 'ai-'+digest.slice(0,20)+'.mp3');
  assert.ok(fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8').includes(media.src), 'offline warm-up includes the current loop');
  assert.equal(media.loop, true);
  audio.setTheme('park');
  assert.equal(media.src, 'assets/music/park.mp3');
  assert.equal(players.length, 1, 'returning from the glacier must not stack players');
});
