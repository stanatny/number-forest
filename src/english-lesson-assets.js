/* English Harbour and its preschool partner lessons share one playback and download plan. */
(function (root, build) {
  if (typeof module === 'object' && module.exports) {
    module.exports = build(require('./english-roadmap.js'), require('./english-covers.js'));
  } else {
    root.EnglishLessonAssets = build(root.LESSONS, root.EnglishCourseCovers);
  }
})(globalThis, function (lessons, covers) {
  'use strict';

  const art = Object.freeze({
    finn: 'assets/english-roadmap/finn-primary.webp',
    piper: 'assets/english-roadmap/piper-primary.webp',
    'pre-finn': 'assets/languages/fanfan.webp',
    'pre-piper': 'assets/languages/paopao.webp'
  });
  const buddies = ['finn', 'piper'];

  function recording(lesson, index, kind, buddy) {
    const step = lesson.steps[index];
    const base = 'assets/english-roadmap/';
    if (kind === 'question') {
      if (lesson.practiceLevel || lesson.transfer) return base + 'mock-listening/writing-instructions-' + buddy + '.mp3';
      return base + 'questions/' + (step.questionStem || lesson.id + '-' + index) + '-' + buddy + '.mp3';
    }
    return base + 'voice/' + lesson.id + '-' + (step.listenFrom ?? index) + '-' + buddy + '.mp3';
  }

  function paths(id) {
    // Directory IDs distinguish the two partner activities from Letter Bay lessons.
    const key = String(id).replace(/^partner-(?=pre-en-)/, '');
    const lesson = lessons.find(item => item.id === key);
    if (!lesson) return [];
    const files = new Set();
    // Put the first tasks ahead of the campus art when a lesson opens on a slow connection.
    // A saved first-edition round can resume offline before starting the new exercises.
    // Feedback text is part of each step. Recordings can be shared across steps or lessons.
    for (const edition of [lesson, lesson.previousEdition]) {
      if (!edition) continue;
      for (const [index, step] of edition.steps.entries()) {
        if (step.image) files.add(step.image);
        for (const frame of step.pictures || []) if (frame.src) files.add(frame.src);
        for (const card of step.wordCards || []) {
          files.add(card.image);
          for (const buddy of buddies) files.add(card[buddy]);
        }
        for (const buddy of buddies) {
          files.add(recording(edition, index, 'question', buddy));
          if (step.audio || Number.isInteger(step.listenFrom)) files.add(recording(edition, index, 'material', buddy));
        }
      }
    }

    const cover = covers[lesson.id];
    for (const path of [
      'assets/storybook/acorn.webp', 'assets/music/park.mp3', 'assets/music/english.mp3',
      'assets/english-roadmap/primary-school-map.webp', 'assets/english-roadmap/primary-school-map-mobile.webp',
      'assets/preschool/bay-actions/harbour-water.webp', 'assets/languages/bay-scene.webp',
      'assets/languages/badge-bay.webp', 'assets/badges/reverse.svg', cover.scene
    ]) files.add(path);
    if (cover.thumbnail) files.add(cover.thumbnail);
    if (cover.clipping) files.add(cover.clipping);
    if (lesson.grade) files.add('assets/preschool/props/shell.webp');
    if (lesson.id === 'primary-1-book-club') files.add('assets/preschool/props/book.webp');
    if (lesson.id === 'primary-1-lost-and-found') files.add('assets/preschool/props/pencil.webp');
    for (const buddy of buddies) files.add(art[lesson.grade ? buddy : 'pre-' + buddy]);
    return [...files];
  }

  return Object.freeze({art, recording, paths});
});
