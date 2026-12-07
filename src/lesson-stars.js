/* Stars describe independent first attempts in one finished lesson. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LessonStars = factory();
})(globalThis, function () {
  'use strict';
  function evaluate(correct, total) {
    if (!Number.isSafeInteger(total) || total < 1 || !Number.isSafeInteger(correct) || correct < 0 || correct > total) return null;
    if (correct === total) return 3;
    if (total === 2) return correct;
    if (total === 3) return correct === 2 ? 2 : 0;
    if (total === 4) return Math.max(0, correct - 1);
    return correct * 5 >= total * 4 ? 2 : correct * 5 >= total * 3 ? 1 : 0;
  }
  function marks(stars) {
    return Number.isInteger(stars) && stars >= 0 && stars <= 3 ? '★'.repeat(stars) + '☆'.repeat(3-stars) : '';
  }
  return {evaluate, marks};
});
