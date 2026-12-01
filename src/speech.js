(function (root) {
  'use strict';
  var player = null;
  var generation = 0;
  var prefetches = new Map();
  var loadingTimer = null;
  var active = false;
  var currentChannel = null;
  function key(text) { return String(text).replace(/\s+/g, '').replace(/[！!？?]/g, '。'); }
  function clip(text, options) {
    var normalized = key(text);
    var narration = (root.NumberForestVoiceClips || {})[normalized];
    if (narration) return { url: narration, channel: 'narration' };
    var maps = root.NumberForestCharacterVoiceById;
    var selected = options && options.character;
    var legacy = root.NumberForestCharacterVoiceClips || {};
    var dictionary = selected ? (maps ? maps[selected] || {} : selected === 'lili' ? legacy : {}) : legacy;
    var character = dictionary[normalized];
    return { url: character || null, channel: character ? 'character' : null };
  }
  function source(text, options) { return clip(text, options).url; }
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
    clearTimeout(loadingTimer);
    if (player) { player.pause(); player.removeAttribute('src'); player.load(); }
    duck(false); status('idle'); currentChannel = null;
  }
  function prepare(text, options) {
    var url = source(text, options);
    // file:// reads the MP3 directly. Online, cache only sentences actually needed.
    if (!url || location.protocol === 'file:' || prefetches.has(url) || !root.fetch) return;
    var request = fetch(url).then(function (response) {
      if (!response.ok) throw new Error('Voice unavailable');
      return response.arrayBuffer();
    }).catch(function () { prefetches.delete(url); });
    prefetches.set(url, request);
    if (prefetches.size > 24) prefetches.delete(prefetches.keys().next().value);
  }
  function speak(text, options) {
    stop();
    var selected = clip(text, options);
    var url = selected.url;
    currentChannel = selected.channel;
    if (!url || document.hidden) { status('unavailable'); return Promise.resolve(false); }
    if (!player) { player = new Audio(); player.preload = 'auto'; }
    var token = generation;
    status('loading');
    function current() { return token === generation; }
    function fail() {
      if (!current()) return;
      var channel = currentChannel;
      stop(); currentChannel = channel; status('unavailable'); currentChannel = null;
    }
    player.onplaying = function () { if (current()) { clearTimeout(loadingTimer); duck(true); status('playing'); } };
    player.onended = function () { if (current()) { duck(false); status('idle'); } };
    player.onerror = fail;
    // Call play directly in the gesture, before awaiting network/decode (Safari).
    player.src = url;
    loadingTimer = setTimeout(fail, 12000);
    var attempt;
    try { attempt = player.play(); } catch (_) { fail(); return Promise.resolve(false); }
    return Promise.resolve(attempt).then(function () { return current(); }, function () { fail(); return false; });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  root.addEventListener('pagehide', stop);
  root.NumberForestSpeech = Object.freeze({ speak: speak, stop: stop, prepare: prepare, has: function (text, options) { return !!source(text, options); }, normalize: key });
})(window);
