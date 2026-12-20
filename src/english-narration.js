/* The read-aloud preference follows the family across park pages on this device. */
(function (root) {
  'use strict';
  function preference(key, eventName) {
    const read = () => root.localStorage.getItem(key) === 'on';
    let enabled = false;
    try { enabled = read(); } catch {}
    function notify() { root.dispatchEvent(new Event(eventName)); }
    function set(value) {
      enabled = Boolean(value);
      try { root.localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
      notify();
    }
    root.addEventListener('storage', event => {
      if (event.key !== key && event.key !== null) return;
      let next;
      try { next = read(); } catch { return; }
      if (enabled !== next) { enabled = next; notify(); }
    });
    return {get: () => enabled, set};
  }
  const narration = preference('number-forest-read-aloud-v1', 'numberforest:readaloud');
  // Older one-off replays could turn narration on. Only an explicit opt-in starts new questions.
  const questions = preference('number-forest-auto-questions-v1', 'numberforest:autoread');
  // A word or short direction needs its natural consonants and rhythm. A words-per-minute
  // estimate becomes meaningful on passages, where we can also allow for their pauses.
  const gradeWordsPerMinute = [100, 110, 120, 130, 140, 150];
  const minimumGradeRate = [.90, .92, .94, .96, .98, 1];
  function courseRate(grade, words, duration, slower) {
    const target = gradeWordsPerMinute[grade - 1];
    if (!target) return 1;
    let rate = 1;
    if (words > 8 && Number.isFinite(duration) && duration > 0) {
      const suggested = target * duration / (60 * words);
      rate = Math.min(1, Math.max(minimumGradeRate[grade - 1], suggested));
    }
    // A second full slowdown on an already slowed clip makes speech rough on mobile.
    return slower ? Math.max(.85, rate * .90) : rate;
  }
  root.EnglishNarration = Object.freeze({
    isEnabled: narration.get, setEnabled: narration.set, courseRate,
    autoReadEnabled: questions.get, setAutoRead: questions.set,
    stop: () => root.dispatchEvent(new Event('numberforest:stop-english-voice'))
  });
})(window);
