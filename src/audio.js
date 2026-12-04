(function (root) {
  'use strict';

  const tracks = {
    park: 'assets/music/park.mp3',
    math: 'assets/music/math.mp3',
    chinese: 'assets/music/chinese.mp3',
    english: 'assets/music/english.mp3',
    ai: 'assets/music/ai-afd7d04e2591a2c7dfa8.mp3'
  };
  const key = 'number-forest:background-music';
  let enabled = true;
  try { enabled = root.localStorage.getItem(key) !== 'off'; } catch (_) {}
  let theme = 'park';
  let loadedTheme;
  let media;
  let pending;
  let context;
  let gain;
  let voiceActive = false;
  let inputActive = false;
  let suspended = false;

  function mix() {
    const volume = voiceActive ? 0.10 : 0.34;
    if (gain) {
      gain.gain.setTargetAtTime(volume, context.currentTime, voiceActive ? 0.045 : 0.14);
    } else if (media) {
      media.volume = volume;
    }
  }

  // iPad Safari can leave HTMLMediaElement.volume under hardware control.
  // The gain node also lets the narration ramp the music down smoothly.
  function unlockMixer() {
    const AudioContext = root.AudioContext || root.webkitAudioContext;
    if (!AudioContext || root.location?.protocol === 'file:' || !media) return;
    try {
      if (!context) context = new AudioContext();
      const connect = () => {
        if (context.state !== 'running' || gain) return;
        const node = context.createGain();
        node.gain.value = voiceActive ? 0.10 : 0.34;
        const input = context.createMediaElementSource(media);
        input.connect(node);
        node.connect(context.destination);
        gain = node;
        media.volume = 1;
      };
      if (context.state === 'running') connect();
      else context.resume().then(connect).catch(() => {});
    } catch (_) { /* Media playback also works without Web Audio. */ }
  }

  function play() {
    if (!enabled || inputActive || suspended || root.document.hidden || typeof root.Audio !== 'function') return;
    if (!media) {
      media = new root.Audio();
      media.loop = true;
      media.preload = 'auto';
      mix();
    }
    if (loadedTheme !== theme) {
      media.pause();
      pending = undefined;
      media.src = tracks[theme];
      loadedTheme = theme;
    }
    if (pending || !media.paused) return;
    // A rejected autoplay is retried on a gesture. Keep the explicit preference.
    try {
      const attempt = Promise.resolve(media.play());
      pending = attempt;
      attempt.catch(() => {}).finally(() => {
        if (pending === attempt) pending = undefined;
      });
    } catch (_) {}
  }

  function pause() {
    pending = undefined;
    if (media) media.pause();
  }

  async function setEnabled(value) {
    enabled = value === true;
    try { root.localStorage.setItem(key, enabled ? 'on' : 'off'); } catch (_) {}
    if (enabled) {
      play();
      unlockMixer();
    } else pause();
    root.dispatchEvent(new root.CustomEvent('numberforest:music', { detail: { enabled } }));
    return enabled;
  }

  function setTheme(next) {
    if (!Object.prototype.hasOwnProperty.call(tracks, next)) return;
    theme = next;
    play();
  }

  function setInputActive(value) {
    const next = value === true;
    if (inputActive === next) return;
    inputActive = next;
    if (inputActive) pause();
    else play();
  }

  function pauseForHidden() {
    suspended = true;
    pause();
  }

  async function resumeOnVisible() {
    if (!root.document.hidden) {
      suspended = false;
      play();
      if (enabled && context) unlockMixer();
    }
    return enabled;
  }

  root.document.addEventListener('visibilitychange', () => {
    if (root.document.hidden) pauseForHidden();
    else resumeOnVisible();
  });
  root.addEventListener('pagehide', pauseForHidden);
  root.addEventListener('pageshow', resumeOnVisible);
  const gesture = () => {
    if (!enabled || inputActive || suspended || root.document.hidden) return;
    play();
    unlockMixer();
  };
  root.addEventListener('pointerdown', gesture, true);
  root.addEventListener('keydown', gesture, true);
  root.addEventListener('click', gesture, true);
  root.addEventListener('numberforest:voice', event => {
    voiceActive = event.detail?.active === true;
    mix();
  });

  root.NumberForestAudio = Object.freeze({
    setTheme, setEnabled, setInputActive, isEnabled: () => enabled, pauseForHidden, resumeOnVisible
  });
  play();
})(globalThis);
