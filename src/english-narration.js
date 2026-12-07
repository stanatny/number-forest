/* The read-aloud preference follows the family across park pages on this device. */
(function (root) {
  'use strict';
  const key = 'number-forest-read-aloud-v1';
  let enabled = false;
  try { enabled = root.localStorage.getItem(key) === 'on'; } catch {}
  function notify() { root.dispatchEvent(new Event('numberforest:readaloud')); }
  function setEnabled(value) {
    enabled = Boolean(value);
    try { root.localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
    notify();
  }
  root.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    let next = false;
    try { next = root.localStorage.getItem(key) === 'on'; } catch { return; }
    if (enabled !== next) { enabled = next; notify(); }
  });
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
    isEnabled: () => enabled, setEnabled, courseRate,
    stop: () => root.dispatchEvent(new Event('numberforest:stop-english-voice'))
  });
})(window);
