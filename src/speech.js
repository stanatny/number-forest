(function (root) {
  'use strict';
  var player = null;
  var generation = 0;
  var prefetches = new Map();
  var loadingTimer = null;
  var gapTimer = null;
  var active = false;
  var autoQuestion = false;
  var currentChannel = null;
  function key(text) { return String(text).replace(/\s+/g, '').replace(/[！!？?]/g, '。'); }
  function clip(text, options) {
    var normalized = key(text);
    var narration = (root.NumberForestVoiceClips || {})[normalized];
    if (narration) return { url: narration, channel: 'narration' };
    var supplement = (root.NumberForestNarrationClips || {})[normalized];
    if (supplement) return { url: supplement, channel: 'narration' };
    var remainder = (root.NumberForestRemainderVoiceClips || {})[normalized];
    if (remainder) return { url: remainder, channel: 'narration' };
    var maps = root.NumberForestCharacterVoiceById;
    var selected = options && options.character;
    var legacy = root.NumberForestCharacterVoiceClips || {};
    var dictionary = selected ? (maps ? maps[selected] || {} : selected === 'lili' ? legacy : {}) : legacy;
    var character = dictionary[normalized];
    return { url: character || null, channel: character ? 'character' : null };
  }
  function source(text, options) { return clip(text, options).url; }
  function parts(texts, options) {
    if (!Array.isArray(texts) || !texts.length) return null;
    var selected = [];
    for (var index = 0; index < texts.length; index++) {
      if (typeof texts[index] !== 'string' || !texts[index].trim()) return null;
      var item = clip(texts[index], options);
      if (!item.url) return null;
      selected.push(item);
    }
    return selected;
  }
  function status(value) {
    document.documentElement.dataset.voice = value;
    root.dispatchEvent(new CustomEvent('numberforest:speech', { detail: { status: value, channel: currentChannel } }));
  }
  function duck(value) {
    if (active === value) return;
    active = value;
    root.dispatchEvent(new CustomEvent('numberforest:voice', { detail: { active: value } }));
  }
  function stop() {
    generation++;
    autoQuestion = false;
    clearTimeout(loadingTimer);
    clearTimeout(gapTimer);
    loadingTimer = gapTimer = null;
    if (player) { player.pause(); player.removeAttribute('src'); player.load(); }
    duck(false); status('idle'); currentChannel = null;
  }
  function prepareUrl(url) {
    // file:// reads the MP3 directly. Online, cache only sentences actually needed.
    if (!url || location.protocol === 'file:' || prefetches.has(url) || !root.fetch) return;
    var request = fetch(url).then(function (response) {
      if (!response.ok) throw new Error('Voice unavailable');
      return response.arrayBuffer();
    }).catch(function () { prefetches.delete(url); });
    prefetches.set(url, request);
    if (prefetches.size > 24) prefetches.delete(prefetches.keys().next().value);
  }
  function prepare(text, options) { prepareUrl(source(text, options)); }
  function prepareParts(texts, options) {
    var selected = parts(texts, options);
    if (!selected) return;
    if (root.NumberForestCache?.supported) {
      root.NumberForestCache.primeAudio(selected.map(function (item) { return item.url; }));
    } else selected.forEach(function (item) { prepareUrl(item.url); });
  }
  function playClips(selected, options) {
    stop();
    currentChannel = selected && selected[0] ? selected[0].channel : null;
    if (!selected || !selected.length || selected.some(function (item) { return !item.url; }) || document.hidden) { status('unavailable'); return Promise.resolve(false); }
    if (!player) { player = new Audio(); player.preload = 'auto'; }
    autoQuestion = options?.autoQuestion === true;
    var token = generation;
    var currentIndex = -1;
    var requestedGap = options && options.gapMs;
    var defaultGap = Number.isFinite(requestedGap) ? Math.max(0, Math.min(300, Math.round(requestedGap))) : 120;
    function current() { return token === generation; }
    function playPart(index) {
      if (!current()) return Promise.resolve(false);
      currentIndex = index;
      var ended = false;
      var started = false;
      var startupDeadline = Date.now() + 90000;
      var item = selected[index];
      var gap = Number.isFinite(item.pauseAfterMs) ? Math.max(0, item.pauseAfterMs) : defaultGap;
      currentChannel = item.channel;
      status('loading');
      function currentPart() { return current() && currentIndex === index && !ended; }
      function fail() {
        if (!currentPart()) return;
        var channel = currentChannel;
        stop(); currentChannel = channel; status('unavailable'); currentChannel = null;
      }
      // WebKit may make several range requests before its first playing event.
      // Allow new data to extend the wait while still releasing a stalled player.
      function waitForData() {
        if (!currentPart() || started) return;
        clearTimeout(loadingTimer);
        var remaining = startupDeadline - Date.now();
        if (remaining <= 0) { fail(); return; }
        loadingTimer = setTimeout(fail, Math.min(35000, remaining));
      }
      player.onprogress = waitForData;
      player.onloadedmetadata = waitForData;
      player.onplaying = function () {
        if (!currentPart()) return;
        var firstPlaying = !started;
        started = true;
        clearTimeout(loadingTimer); loadingTimer = null;
        duck(true); status('playing');
        if (firstPlaying && typeof options?.onPartStart === 'function') options.onPartStart(index);
      };
      player.onended = function () {
        if (!currentPart()) return;
        ended = true;
        clearTimeout(loadingTimer); loadingTimer = null;
        player.pause();
        if (index + 1 === selected.length) {
          duck(false); status('idle'); currentChannel = null;
          if (current() && typeof options?.onComplete === 'function') options.onComplete();
        } else if (gap === 0) {
          playPart(index + 1);
        } else {
          gapTimer = setTimeout(function () {
            gapTimer = null;
            if (current()) playPart(index + 1);
          }, gap);
        }
      };
      player.onerror = fail;
      // The first play stays in the gesture. Later clauses reuse this same
      // authorized element; repeated digit URLs remain separate spoken parts.
      // Set both rates for each new source; this player also serves greetings and other subjects.
      var rate = Number.isFinite(item.playbackRate) && item.playbackRate > 0
        ? item.playbackRate : (currentChannel === 'character' ? 0.9 : 1);
      player.defaultPlaybackRate = rate;
      player.src = item.url;
      player.playbackRate = rate;
      if ('preservesPitch' in player) player.preservesPitch = true;
      if ('webkitPreservesPitch' in player) player.webkitPreservesPitch = true;
      waitForData();
      var attempt;
      try { attempt = player.play(); } catch (_) { fail(); return Promise.resolve(false); }
      return Promise.resolve(attempt).then(function () { return current(); }, function () { fail(); return false; });
    }
    return playPart(0);
  }
  function speak(text, options) { return playClips([clip(text, options)], options); }
  function speakParts(texts, options) { return playClips(parts(texts, options), options); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  root.addEventListener('numberforest:autoread', function () {
    if (autoQuestion && !root.EnglishNarration.autoReadEnabled()) stop();
  });
  root.addEventListener('pagehide', stop);
  root.NumberForestSpeech = Object.freeze({
    speak: speak, playClips: playClips, stop: stop, prepare: prepare, has: function (text, options) { return !!source(text, options); },
    speakParts: speakParts, prepareParts: prepareParts, hasParts: function (texts, options) { return !!parts(texts, options); }, normalize: key
  });
})(window);
