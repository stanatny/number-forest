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
  root.EnglishNarration = Object.freeze({
    isEnabled: () => enabled, setEnabled,
    stop: () => root.dispatchEvent(new Event('numberforest:stop-english-voice'))
  });
})(window);
