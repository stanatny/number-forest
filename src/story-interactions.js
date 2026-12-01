(function (root) {
  'use strict';

  // Pure presentation: the app owns selection, checking, records and navigation.
  // Listen after the native button handler has refreshed the proposed formula.
  var mounted = null;
  var DURATION = 440;
  var TARGET = '.mission-bridge .formula-card[data-state="preview"] .formula-primary .formula-token.is-unknown.is-preview > strong';

  function stop() {
    if (mounted) mounted.dispose();
    mounted = null;
  }

  function mount(main) {
    if (mounted && mounted.main === main) {
      mounted.clear();
      return stop;
    }
    stop();
    if (!main || typeof main.addEventListener !== 'function') return function () {};
    var doc = main.ownerDocument;
    if (!doc || !doc.body) return function () {};
    var preference = typeof root.matchMedia === 'function' ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var active = null;
    var disposed = false;

    function clear() {
      var effect = active;
      active = null;
      if (!effect) return;
      if (effect.timeout !== null) root.clearTimeout(effect.timeout);
      effect.animations.forEach(function (animation) {
        animation.onfinish = null;
        animation.oncancel = null;
        try { animation.cancel(); } catch (_) {}
      });
      effect.chip.remove();
    }

    function visibleBounds(element) {
      var rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.right <= 0 || rect.bottom <= 0 || rect.left >= root.innerWidth || rect.top >= root.innerHeight) return null;
      return rect;
    }

    function onClick(event) {
      if (disposed || doc.hidden || preference?.matches || main.dataset.screen !== 'game') return;
      var button = event.target?.closest?.('[data-answer]');
      if (!button || !main.contains(button) || button.disabled || button.getAttribute('aria-pressed') !== 'true') return;
      var target = main.querySelector(TARGET);
      // Comparison selections highlight a known quantity, not an unknown
      // numeric slot; password digits also do not represent a complete answer.
      if (!target || typeof target.animate !== 'function') return;
      var from = visibleBounds(button), to = visibleBounds(target);
      if (!from || !to) return;
      var text = target.textContent.trim();
      if (!text || text === '?' || text.length > 24) return;
      clear();
      var chip = doc.createElement('span');
      if (typeof chip.animate !== 'function') return;
      chip.className = 'story-answer-preview';
      chip.dataset.storyEffect = 'answer-preview';
      chip.setAttribute('aria-hidden', 'true');
      var label = doc.createElement('span');
      label.textContent = text;
      var question = doc.createElement('span');
      question.textContent = '?';
      question.style.cssText = 'font-size:13px;font-weight:800;opacity:.8;';
      chip.append(label, question);
      var x = from.left + from.width / 2, y = from.top + from.height / 2;
      var dx = to.left + to.width / 2 - x, dy = to.top + to.height / 2 - y;
      chip.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;z-index:1000;pointer-events:none;user-select:none;display:flex;align-items:center;gap:5px;max-width:210px;padding:5px 11px;border:2px dashed #b28b3f;border-radius:13px;background:#fff2c4;color:#71552b;box-shadow:0 3px 0 #d6b66c66;font:800 ' + (text.length > 6 ? '16px' : '25px') + '/1.25 system-ui,sans-serif;white-space:nowrap;transform:translate(-50%,-50%);';
      doc.body.appendChild(chip);
      var effect = { chip: chip, target: target, button: button, animations: [], timeout: null };
      active = effect;
      function finish() { if (active === effect) clear(); }
      try {
        var flight = chip.animate([
          { transform: 'translate(-50%,-50%) translate(0px,0px) scale(.82)', opacity: .6, offset: 0 },
          { transform: 'translate(-50%,-50%) translate(' + (dx * .48) + 'px,' + (dy * .48 - 20) + 'px) scale(1)', opacity: .95, offset: .48 },
          { transform: 'translate(-50%,-50%) translate(' + dx + 'px,' + dy + 'px) scale(.93)', opacity: 0, offset: 1 }
        ], { duration: DURATION, easing: 'cubic-bezier(.22,.65,.32,1)', fill: 'none' });
        effect.animations.push(flight);
        var pulse = target.animate([
          { boxShadow: '0 0 0 0 rgba(210,166,67,0)', offset: 0 },
          { boxShadow: '0 0 0 0 rgba(210,166,67,0)', offset: .5 },
          { boxShadow: '0 0 0 7px rgba(210,166,67,.25)', offset: .76 },
          { boxShadow: '0 0 0 11px rgba(210,166,67,0)', offset: 1 }
        ], { duration: DURATION, easing: 'ease-out', fill: 'none' });
        effect.animations.push(pulse);
        flight.onfinish = finish;
        flight.oncancel = finish;
        // A canceled/unsupported animation must not leave an overlay behind.
        effect.timeout = root.setTimeout(finish, DURATION + 80);
      } catch (_) { finish(); }
    }

    function onVisibility() { if (doc.hidden) clear(); }
    function onPreference() { if (preference?.matches) clear(); }
    var observer = typeof root.MutationObserver === 'function' ? new root.MutationObserver(function () {
      if (active && (!active.target.isConnected || !active.button.isConnected || main.dataset.screen !== 'game')) clear();
    }) : null;
    if (observer) observer.observe(main, { childList: true, subtree: true });
    main.addEventListener('click', onClick);
    doc.addEventListener('visibilitychange', onVisibility);
    root.addEventListener('pagehide', clear);
    root.addEventListener('resize', clear);
    root.addEventListener('scroll', clear, { capture: true, passive: true });
    if (preference?.addEventListener) preference.addEventListener('change', onPreference);
    else if (preference?.addListener) preference.addListener(onPreference);

    mounted = {
      main: main,
      clear: clear,
      dispose: function () {
        if (disposed) return;
        disposed = true;
        clear();
        if (observer) observer.disconnect();
        main.removeEventListener('click', onClick);
        doc.removeEventListener('visibilitychange', onVisibility);
        root.removeEventListener('pagehide', clear);
        root.removeEventListener('resize', clear);
        root.removeEventListener('scroll', clear, true);
        if (preference?.removeEventListener) preference.removeEventListener('change', onPreference);
        else if (preference?.removeListener) preference.removeListener(onPreference);
      }
    };
    return stop;
  }

  root.NumberForestStoryInteractions = Object.freeze({ mount: mount, stop: stop });
})(globalThis);
