const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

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
