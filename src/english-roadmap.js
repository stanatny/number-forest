/* Keep the original practice IDs so bookmarks and saved drafts still open. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./primary-english-lessons.js'), require('./english-roadmap-junior.js'),
      require('./english-roadmap-middle.js'), require('./english-roadmap-senior.js'));
  } else {
    root.LESSONS = factory(root.LESSONS, root.EnglishRoadmapJunior, root.EnglishRoadmapMiddle, root.EnglishRoadmapSenior);
  }
})(globalThis, function (practice, junior, middle, senior) {
  'use strict';
  const extra = practice.map(lesson => ({...lesson, extra: true,
    title:lesson.grade ? lesson.title : lesson.title+' · With a Partner', stage: lesson.grade ? undefined : '大班',
    term: lesson.id === 'primary-2-a2-key' ? 1 : 2}));
  return [...junior, ...middle, ...senior, ...extra];
});
