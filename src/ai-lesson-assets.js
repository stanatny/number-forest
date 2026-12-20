/* Only authored Glacier materials belong in a pack. Live replies, keys and drafts stay out. */
(function (root) {
  'use strict';

  const art = path => root.AiArtwork?.[path] || path;
  function learningClips(value, files) {
    if (!value || typeof value !== 'object') return;
    for (const [name, child] of Object.entries(value)) {
      if (name === 'voicePath' || name === 'goalVoicePath') files.add(child);
      else learningClips(child, files);
    }
  }

  async function paths(id) {
    const course = root.AiLessons.get(id);
    if (!course) return [];
    const {voiceIndex, scenePath, pictureFor} = root.AiGlacier.lessonMedia;
    const voices = await voiceIndex();
    const files = new Set([art(course.coverArt || 'assets/ai/covers/' + id + '.webp'), art('assets/ai/scene.webp')]);
    const cues = new Set(['welcome', 'operate', 'retry', 'finish', course.voiceIntroKey || id]);
    function scene(key) {
      if (key === 'count') files.add('assets/preschool/oasis-cards/fish.webp');
      else if (key === 'count-new') files.add('assets/preschool/props/cup.webp');
      else if (key) files.add(scenePath(key));
    }

    for (const [index, page] of course.teaching.entries()) {
      scene(page.visual);
      cues.add(page.voiceKey || id + ':teach:' + index);
    }
    for (const point of course.historyTrail || []) files.add(art(point.image));
    for (const stage of course.stages) {
      scene(stage.scene);
      scene(stage.trial?.scene);
      if (stage.sketch?.enabled) cues.add('sketch-help');
      if (stage.invitationCard) files.add('assets/preschool/reading/zh08-envelope.webp');
      if (stage.brief) {
        for (const cover of ['07', '05', '10']) files.add(art('assets/ai/covers/ai-' + cover + '.webp'));
      }
      cues.add(stage.voiceKey || stage.evidence?.voiceKey || stage.brief?.voiceKey || id + ':' + stage.id);
      for (const item of [...stage.items || [], ...stage.choices || [], ...stage.responseOptions || []]) {
        files.add(pictureFor(item, stage, id));
        cues.add('label:' + item.label);
      }
      for (const item of [...stage.groups || [], ...stage.trial?.options || []]) cues.add('label:' + item.label);
    }
    scene(course.learningCheck?.method?.scene);
    learningClips(course.learningCheck, files);
    learningClips(root.AiCurriculumV2?.archivedApplications?.[id], files);

    for (const buddy of root.AiLessons.companions) {
      files.add(art('assets/ai/' + buddy.id + '.webp'));
      const clips = voices[buddy.id];
      for (const cue of cues) {
        if (!clips?.[cue]) throw Error('Missing Glacier recording for ' + id);
        files.add(clips[cue]);
      }
      // Earlier rounds keep their original stage and teaching cues.
      for (const [key, path] of Object.entries(clips)) {
        if (key === id || key.startsWith(id + ':') || key.startsWith(id + '-stage-')) files.add(path);
      }
    }
    files.add('assets/ai/badge-glacier.webp');
    files.add('assets/badges/reverse.svg');
    files.add('assets/parks/preschool.webp');
    files.add('assets/storybook/acorn.webp');
    files.add('assets/music/park.mp3');
    files.add('assets/music/ai-afd7d04e2591a2c7dfa8.mp3');
    return [...files];
  }

  root.AiLessonAssets = Object.freeze({paths});
})(globalThis);
