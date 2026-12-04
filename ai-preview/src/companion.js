(function (root) {
  'use strict';

  // Presentation only. Selection, assessment and the single voice player remain
  // owned by the app. A decoded atlas is optional; a complete portrait is not.
  var DEFAULTS = {
    idle: 'assets/companion/lili-idle.webp',
    thinking: 'assets/companion/lili-thinking.webp',
    happy: 'assets/companion/lili-happy.webp',
    wave: { src: 'assets/companion/lili-wave.webp', cols: 3, rows: 2, frames: 6, frameMs: 160 }
  };
  var mounted = null;
  var lastEvent = null;
  var ownVoicePlaying = false;
  var images = new Map();

  function moodName(value) { return value === 'thinking' || value === 'happy' ? value : 'idle'; }
  function characterName(value) { return value === 'songsong' ? 'songsong' : 'lili'; }
  function source(value) { return typeof value === 'string' ? value : value && typeof value.src === 'string' ? value.src : ''; }
  function art(character) {
    var manifest = root.NumberForestCompanionArt || {};
    var characters = manifest.characters || {};
    var fallback = characters.lili || manifest;
    var selected = characters[character] || fallback;
    var poses = selected.poses || selected;
    var fallbackPoses = fallback.poses || fallback;
    var wave = selected.wave || fallback.wave || DEFAULTS.wave;
    return {
      character: characters[character] ? character : 'lili',
      idle: source(poses.idle) || source(fallbackPoses.idle) || DEFAULTS.idle,
      thinking: source(poses.thinking) || source(fallbackPoses.thinking) || DEFAULTS.thinking,
      happy: source(poses.happy) || source(fallbackPoses.happy) || DEFAULTS.happy,
      wave: {
        src: source(wave) || DEFAULTS.wave.src,
        cols: Number.isInteger(wave.cols) ? wave.cols : 3,
        rows: Number.isInteger(wave.rows) ? wave.rows : 2,
        frames: Number.isInteger(wave.frames) ? wave.frames : 6,
        frameMs: Number.isFinite(wave.frameMs) ? Math.max(100, Math.min(250, wave.frameMs)) : 160
      }
    };
  }

  function currentSource(src) {
    var cache = root.NumberForestCache;
    return cache && cache.resolveImageURL ? cache.resolveImageURL(src) : src;
  }

  function decoded(src) {
    src = currentSource(src);
    if (images.has(src)) return images.get(src);
    var promise = new Promise(function (resolve) {
      if (!src || typeof root.Image !== 'function') { resolve(null); return; }
      var image = new root.Image();
      var finished = false;
      function finish(ok) {
        if (finished) return;
        finished = true;
        image.onload = image.onerror = null;
        resolve(ok && image.naturalWidth && image.naturalHeight ? { src: src, width: image.naturalWidth, height: image.naturalHeight } : null);
      }
      image.onload = function () {
        if (typeof image.decode !== 'function') { finish(true); return; }
        try { Promise.resolve(image.decode()).then(function () { finish(true); }, function () { finish(false); }); }
        catch (_) { finish(false); }
      };
      image.onerror = function () { finish(false); };
      image.decoding = 'async';
      image.src = src;
    });
    // Cache failures too: repeated math repaints must not retry missing artwork.
    // A verified new artwork revision gets its own decode, including an atlas.
    images.set(src, promise);
    return promise;
  }

  function stop() {
    var previous = mounted;
    mounted = null;
    ownVoicePlaying = false;
    if (previous) previous.dispose();
  }

  function mount(main, options) {
    options = options || {};
    var stage = main && main.querySelector && main.querySelector('[data-companion-stage]');
    var portrait = stage && stage.querySelector('img.companion-portrait');
    if (!stage || !portrait || !main.ownerDocument) { stop(); return function () {}; }
    var context = options.context === 'home' ? 'home' : 'game';
    var character = characterName(options.character);
    var mood = moodName(options.mood);
    var eventKey = options.eventKey == null ? '' : String(options.eventKey);
    var changed = !lastEvent || lastEvent.context !== context || lastEvent.key !== eventKey || lastEvent.mood !== mood || lastEvent.character !== character;
    lastEvent = { context: context, key: eventKey, mood: mood, character: character };
    if (mounted && mounted.main === main && mounted.stage === stage) {
      mounted.update(options, changed);
      return mounted.dispose;
    }
    // A math repaint can replace the stage while the same character line plays.
    // Preserve that channel state here; explicit stop() still clears it.
    if (mounted) mounted.dispose();

    var doc = main.ownerDocument;
    var sprite = stage.querySelector('.companion-sprite');
    var artwork = art(character);
    var preference = typeof root.matchMedia === 'function' ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var timers = new Set();
    var animation = null;
    var restTimer = null;
    var poseRequest = 0;
    var motionRequest = 0;
    var motionBusy = false;
    var disposed = false;
    var degraded = false;
    var pageActive = true;
    var inView = boundsVisible();
    var characterSpeaking = ownVoicePlaying;
    var onTalk = typeof options.onTalk === 'function' ? options.onTalk : null;
    var controller;

    function fallbackSource() { return currentSource('assets/companion/thumbnails/' + character + '.webp'); }
    function current() { return !disposed && mounted === controller && stage.isConnected && main.contains(stage); }
    function boundsVisible() {
      var rect = stage.getBoundingClientRect();
      return !!(rect.width && rect.height && rect.bottom > 0 && rect.right > 0 && rect.top < root.innerHeight && rect.left < root.innerWidth);
    }
    function visible() { return current() && pageActive && !doc.hidden && inView; }
    function canMove() { return visible() && !degraded && !(preference && preference.matches); }
    function later(callback, delay) {
      var timer = root.setTimeout(function () { timers.delete(timer); callback(); }, delay);
      timers.add(timer);
      return timer;
    }
    function staticPortrait() {
      portrait.hidden = false;
      portrait.style.visibility = '';
      if (sprite) { sprite.hidden = true; sprite.style.display = 'none'; sprite.style.backgroundPosition = '0% 0%'; }
      stage.dataset.motion = 'still';
      delete stage.dataset.frame;
    }
    function cancelMotion() {
      motionRequest++;
      motionBusy = false;
      timers.forEach(function (timer) { root.clearTimeout(timer); });
      timers.clear();
      restTimer = null;
      if (animation) {
        var previous = animation;
        animation = null;
        previous.onfinish = previous.oncancel = null;
        try { previous.cancel(); } catch (_) {}
      }
      staticPortrait();
    }
    function speaking() { stage.dataset.speaking = visible() && characterSpeaking ? 'true' : 'false'; }
    function fallback() {
      if (!current()) return;
      degraded = true;
      poseRequest++;
      cancelMotion();
      stage.dataset.art = 'fallback';
      var src = fallbackSource();
      if (portrait.getAttribute('src') !== src) portrait.setAttribute('src', src);
    }
    function setPose(nextMood) {
      mood = moodName(nextMood);
      stage.dataset.mood = mood;
      if (degraded) return;
      var ticket = ++poseRequest;
      var url = artwork[mood];
      decoded(url).then(function (image) {
        if (!current() || ticket !== poseRequest) return;
        if (!image) { fallback(); return; }
        portrait.setAttribute('src', image.src);
        stage.dataset.art = 'ready';
      });
    }
    function rest() {
      if (context !== 'home' || !canMove() || motionBusy || restTimer !== null) return;
      restTimer = later(function () { restTimer = null; wave(); }, 10000 + Math.random() * 4000);
    }
    function wave() {
      cancelMotion();
      if (!canMove() || !sprite) { rest(); return; }
      motionBusy = true;
      var ticket = motionRequest;
      var atlas = artwork.wave;
      decoded(atlas.src).then(function (image) {
        if (!current() || ticket !== motionRequest || !canMove()) return;
        if (!image || atlas.cols < 1 || atlas.rows < 1 || atlas.frames < 1 || atlas.frames > 6 || atlas.frames > atlas.cols * atlas.rows || image.width % atlas.cols || image.height % atlas.rows) { fallback(); return; }
        sprite.style.backgroundImage = 'url(' + JSON.stringify(image.src) + ')';
        sprite.style.backgroundSize = (atlas.cols * 100) + '% ' + (atlas.rows * 100) + '%';
        sprite.style.backgroundRepeat = 'no-repeat';
        sprite.hidden = false;
        sprite.style.display = 'block';
        portrait.style.visibility = 'hidden';
        stage.dataset.motion = 'wave';
        var frame = 0;
        function paint() {
          if (!current() || ticket !== motionRequest || !canMove()) { cancelMotion(); return; }
          var x = frame % atlas.cols, y = Math.floor(frame / atlas.cols);
          sprite.style.backgroundPosition = (atlas.cols === 1 ? 0 : x * 100 / (atlas.cols - 1)) + '% ' + (atlas.rows === 1 ? 0 : y * 100 / (atlas.rows - 1)) + '%';
          stage.dataset.frame = String(frame);
          later(function () {
            frame++;
            if (frame < atlas.frames) paint();
            else { motionBusy = false; staticPortrait(); rest(); }
          }, atlas.frameMs);
        }
        paint();
      });
    }
    function feedback() {
      if (mood === 'idle') { wave(); return; }
      cancelMotion();
      if (!canMove() || typeof portrait.animate !== 'function') { rest(); return; }
      var ticket = motionRequest;
      try {
        motionBusy = true;
        animation = portrait.animate(mood === 'happy' ? [
          { transform: 'translateY(0) rotate(0deg)' },
          { transform: 'translateY(-8px) rotate(-3deg)', offset: .4 },
          { transform: 'translateY(0) rotate(2deg)', offset: .75 },
          { transform: 'translateY(0) rotate(0deg)' }
        ] : [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-4deg)', offset: .45 },
          { transform: 'rotate(0deg)' }
        ], { duration: 560, easing: 'ease-in-out', fill: 'none' });
        function finish() {
          if (!current() || ticket !== motionRequest) return;
          cancelMotion();
          rest();
        }
        animation.onfinish = finish;
        animation.oncancel = finish;
        later(finish, 640);
      } catch (_) { cancelMotion(); rest(); }
    }
    function onClick(event) {
      var button = event.target && event.target.closest && event.target.closest('[data-companion-talk]');
      if (!current() || !button || !main.contains(button) || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
      // Invoke synchronously, before any image promise, for Safari's audio gesture.
      try {
        var result = onTalk && onTalk();
        if (result && typeof result.catch === 'function') result.catch(function () {});
      } catch (_) { /* Unavailable speech must never block play or navigation. */ }
      if (current()) wave();
    }
    function updateVisibility() {
      if (doc.hidden || !pageActive) { characterSpeaking = false; ownVoicePlaying = false; }
      if (!visible() || (preference && preference.matches)) cancelMotion();
      else rest();
      speaking();
    }
    function onPageHide() { pageActive = false; updateVisibility(); }
    function onPageShow() { pageActive = true; inView = boundsVisible(); updateVisibility(); }
    function onBounds() { inView = boundsVisible(); updateVisibility(); }
    function onSpeech(event) {
      var detail = event.detail || {};
      characterSpeaking = detail.channel === 'character' && detail.status === 'playing';
      ownVoicePlaying = characterSpeaking;
      speaking();
    }
    function onImageError() { if (portrait.getAttribute('src') !== fallbackSource()) fallback(); }
    var observer = typeof root.IntersectionObserver === 'function' ? new root.IntersectionObserver(function (entries) {
      if (disposed || !entries.length) return;
      inView = entries[entries.length - 1].isIntersecting;
      updateVisibility();
    }, { threshold: 0 }) : null;
    var removalObserver = typeof root.MutationObserver === 'function' ? new root.MutationObserver(function () {
      if (!stage.isConnected || !main.contains(stage)) controller.dispose();
    }) : null;

    controller = {
      main: main,
      stage: stage,
      update: function (next, eventChanged) {
        context = next.context === 'home' ? 'home' : 'game';
        onTalk = typeof next.onTalk === 'function' ? next.onTalk : null;
        var nextCharacter = characterName(next.character);
        if (nextCharacter !== character) {
          cancelMotion();
          poseRequest++;
          character = nextCharacter;
          artwork = art(character);
          degraded = false;
          stage.dataset.character = artwork.character;
          delete stage.dataset.art;
        }
        setPose(next.mood);
        if (eventChanged) feedback();
      },
      react: function (nextMood) {
        setPose(nextMood);
        if (lastEvent) lastEvent.mood = mood;
        feedback();
      },
      dispose: function () {
        if (disposed) return;
        disposed = true;
        poseRequest++;
        cancelMotion();
        stage.dataset.speaking = 'false';
        if (observer) observer.disconnect();
        if (removalObserver) removalObserver.disconnect();
        main.removeEventListener('click', onClick);
        portrait.removeEventListener('error', onImageError);
        doc.removeEventListener('visibilitychange', updateVisibility);
        root.removeEventListener('pagehide', onPageHide);
        root.removeEventListener('pageshow', onPageShow);
        root.removeEventListener('resize', onBounds);
        root.removeEventListener('scroll', onBounds, true);
        root.removeEventListener('numberforest:speech', onSpeech);
        if (preference && preference.removeEventListener) preference.removeEventListener('change', updateVisibility);
        else if (preference && preference.removeListener) preference.removeListener(updateVisibility);
        if (mounted === controller) mounted = null;
      }
    };
    mounted = controller;
    stage.dataset.character = artwork.character;
    if (!portrait.getAttribute('src')) portrait.setAttribute('src', fallbackSource());
    staticPortrait();
    speaking();
    if (sprite) { sprite.setAttribute('aria-hidden', 'true'); sprite.style.pointerEvents = 'none'; }
    main.addEventListener('click', onClick);
    portrait.addEventListener('error', onImageError);
    doc.addEventListener('visibilitychange', updateVisibility);
    root.addEventListener('pagehide', onPageHide);
    root.addEventListener('pageshow', onPageShow);
    root.addEventListener('resize', onBounds);
    if (!observer) root.addEventListener('scroll', onBounds, { capture: true, passive: true });
    root.addEventListener('numberforest:speech', onSpeech);
    if (preference && preference.addEventListener) preference.addEventListener('change', updateVisibility);
    else if (preference && preference.addListener) preference.addListener(updateVisibility);
    if (observer) observer.observe(stage);
    if (removalObserver && doc.documentElement) removalObserver.observe(doc.documentElement, { childList: true, subtree: true });
    setPose(mood);
    if (changed) feedback();
    else rest();
    return controller.dispose;
  }

  function react(mood) { if (mounted) mounted.react(mood); }
  root.NumberForestCompanion = Object.freeze({ mount: mount, stop: stop, react: react });
})(globalThis);
