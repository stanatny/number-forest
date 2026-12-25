/* A download covers the authored lesson, including other speakers and resumed
 * editions, without looking at a learner's saved answers or drawing a new round. */
(function (root) {
  'use strict';

  const companions = {math:['lili','songsong'], chinese:['shasha','momo'], english:['fanfan','paopao']};
  const friends = ['bear','fox','rabbit','hedgehog'].map(id => 'assets/storybook/friend-' + id + '.webp');
  const lang = 'assets/languages/';
  const voice = key => lang + 'voice/' + key + '.mp3';

  // Companions keep their voices as they grow up. Pick artwork by park below.
  function shared(subject, id) {
    const files = new Set([
      'assets/music/park.mp3', 'assets/music/' + subject + '.mp3',
      'assets/storybook/acorn.webp', root.ParkBadges.badge(subject,id).image,
      subject === 'math' ? 'assets/badges/forest/reverse.webp' : 'assets/badges/reverse.svg'
    ]);
    for (const pal of companions[subject]) {
      if (subject === 'math') {
        for (const path of Object.values(root.NumberForestCharacterVoiceById[pal])) files.add(path);
      } else {
        for (const key of ['greeting','retry','correct','finish']) files.add(voice(pal + '-' + key));
      }
    }
    return files;
  }

  function preschoolArt(subject, files) {
    files.add('assets/parks/preschool.webp');
    files.add(root.Preschool.scenery[subject]);
    for (const pal of companions[subject]) {
      files.add('assets/companions-gallery/' + pal + '.webp');
      if (subject === 'math') {
        const art = root.NumberForestCompanionArt.characters[pal];
        for (const path of [art.idle, art.thinking, art.happy, art.wave.src]) files.add(path);
        files.add('assets/companion/thumbnails/' + pal + '.webp');
      } else {
        for (const pose of ['wave','thinking','happy']) files.add(lang + 'companions/' + pal + '-' + pose + '.webp');
      }
    }
  }

  // Artwork and studio recordings may be nested in reading pages, operation
  // steps, distractors, help cards and earlier versions of an activity.
  function collectMedia(value, files) {
    if (value && typeof value === 'object') {
      for (const child of Object.values(value)) collectMedia(child, files);
    } else if (typeof value === 'string' && /^assets\/[\w/-]+\.(?:webp|svg|png|mp3)$/.test(value)) {
      files.add(value);
    }
  }

  // These materials are drawn by CSS or constructed by a renderer at play time.
  const forestMaterials = {
    'fruit-chart':['forest-studio/market','props/pear','bay-cards/ticket'],
    ruler:['forest-studio/twig'], clock:['forest-studio/clock'], weights:['forest-studio/weight','props/basket'],
    stacks:['forest-studio/cube'], skyline:['forest-studio/cube'], share:['props/plate','forest-studio/tray'],
    pack:['forest-studio/pouch'], array:['forest-studio/tray'], 'array-build':['forest-studio/tray'],
    equation:['forest-studio/tray'], parcel:['forest-studio/tray'], chest:['props/box'], pairs:['props/hat','props/scarf']
  };
  function activityMedia(course, questions, files) {
    collectMedia(course, files);
    files.add(root.Preschool.cover(course));
    files.add(root.Preschool.coverThumbnail(course));
    if (course.bridge && course.subject === 'math') {
      const cover = root.BridgeMathBoard.cover(course.coverIndex ?? course.order);
      for (const path of cover.match(/assets\/[\w/-]+\.webp/g) || []) files.add(path);
      for (const item of [...course.pages, ...questions]) {
        if (item.board) for (const path of root.BridgeMathBoard.assets(item.board)) files.add(path);
      }
      for (const q of questions) for (const path of root.BridgeMathChoices.assets(q)) files.add(path);
    }
    for (const q of questions) {
      if (q.oasisReading?.diagram?.[0] === 'leaves') files.add('assets/preschool/props/leaf.webp');
      if (q.bay?.face) files.add(lang + 'harbor-sign.webp');
      if (q.bay) files.add('assets/preschool/bay-cards/ticket.webp');
      if (!q.forest) continue;
      const kind = q.forest.kind;
      for (const file of forestMaterials[kind] || []) files.add('assets/preschool/' + file + '.webp');
      if (kind === 'fruit-chart') files.add(lang + 'apple.webp');
      if (kind === 'queue' || kind === 'share' || q.forest.ask === 'cars') for (const path of friends) files.add(path);
    }
    // This demonstration uses a tray before the children try packing pouches.
    if (course.id === 'pre-ma-18') files.add('assets/preschool/forest-studio/tray.webp');
  }

  function editions(course) {
    return [...course.questions, ...(course.previousQuestions || []), ...Object.values(course.workshopQuestions || {})];
  }

  // Voice packs merge into PreschoolAudio. Keep a small per-pack index so an
  // overlapping download can finish even after its lines leave the player.
  function recordings(course) {
    const questions = editions(course);
    const lines = root.Preschool.voiceLines({...course, questions});
    if (!course.bridge) {
      for (const q of questions) {
        for (const text of [q.prompt, q.passage, q.reasoning?.spoken, ...q.options]) if (text) lines.add(text);
      }
    }
    const tables = Object.create(null);
    for (const speaker of course.subject === 'english' ? companions.english : ['teacher']) {
      const table = tables[speaker] = Object.create(null);
      for (const text of lines) {
        const clips = root.PreschoolAudio?.[speaker]?.[text];
        if (!clips?.length) throw Error('Missing lesson recording for ' + course.id + ' / ' + speaker);
        table[text] = clips;
      }
    }
    return tables;
  }

  async function preschool(course, files) {
    const pack = root.PreschoolVoicePacks[course.id];
    if (!pack) throw Error('Unknown lesson voice map');
    files.add('assets/preschool/voice-packs/' + pack + '.js');
    const tables = await root.NumberForestCache.loadLessonSpeech(course.id) || recordings(course);
    activityMedia(course, editions(course), files);
    for (const table of Object.values(tables)) {
      for (const path of Object.values(table).flat()) files.add(path);
    }
  }

  // All random targets, including every letter group, are available offline.
  const words = ['rising','moon','mountain','river'];
  const cargo = ['apple','boat','cat','dog'];
  const languageLessons = {
    'hanzi-sun-moon': {
      subject:'chinese', hints:['char'], art:['sun','moon','mountain','water', ...words.map(id => 'word-' + id)],
      lines:['pick-picture','pick-sign', ...['ri','yue','shan','shui'].flatMap(id => [id, 'meaning-' + id])]
    },
    'hanzi-living-words': {
      subject:'chinese', hints:['word','char'], art:words.map(id => 'word-' + id),
      lines:['word-read-picture','word-build', ...words.flatMap(id => ['say-' + id, 'guess-' + id, 'word-' + id])]
    },
    'hanzi-seed-story': {
      subject:'chinese', hints:['story'], art:['seed','pour','sprout','flower'],
      lines:['seed','pour','sprout','flower','first','water','shoot','last','next-seed','before-flower','before-water',
        'help','after-shoot','after-pour'].map(id => 'story-' + id)
    },
    'alphabet-signs': {
      subject:'english', hints:['sign'], art:['harbor-sign'], lines:['same-upper','listen-upper', ...'abcd']
    },
    'alphabet-a-d': {
      subject:'english', hints:['pair'], art:['harbor-pair'],
      lines:['listen-upper','listen-lower','match-upper','match-lower','twin', ...'abcdefghijklmnopqrstuvwxyz']
    },
    'harbor-first-words': {
      subject:'english', hints:['cargo'], art:cargo,
      lines:['cargo-hear','cargo-find','cargo-initial', ...cargo.flatMap(id => ['cargo-' + id, 'find-' + id, id[0]])]
    }
  };
  function language(lesson, id, files) {
    files.add(lang + 'covers/' + id + '.webp');
    files.add(root.ParkBadges.badge(lesson.subject,null).image);
    for (const file of lesson.art) files.add(lang + file + '.webp');
    for (const pal of companions[lesson.subject]) {
      for (const hint of lesson.hints) files.add(voice(pal + '-hint-' + hint));
      for (const line of lesson.lines) files.add(voice(lesson.subject === 'english' ? pal + '-' + line : line));
    }
  }

  // The classic chapters store recordings by normalized sentence, without
  // lesson IDs. The corpus tests check each group against the real generators.
  const original = {
    bonds:/篮子需要(?:[1-9]|10)颗|^两篮松果|小松果排好队|数一数空位|一颗对一颗|先找两个挨着|松果小屋徽章/,
    arithmetic:/篮子需要(?:1[1-9]|20)颗|出发，向|颗果子，|把两篮松果|把送给朋友|还要添上|看看跳动|丰收果篮徽章/,
    groups:/每篮|阳光花园徽章/,
    sharing:/每袋|小伙伴|分享之星徽章/,
    clock:/时针|几点|滴答时光徽章/
  };
  const practice = {
    decimal:/小数|涂|花带|整条/,
    negative:/哪个数|度线|先找到−|先站在|在数轴上找到|先找起点|气温|沿着数轴|越往左|这些数从左到右/,
    'negative-operations':/\(−|正负卡片|温度变化/,
    parity:/奇数|偶数|密码|^[零一二三四五六七八九]。|^从左到右|单独剩下/
  };
  function classic(id, files) {
    files.add(root.NumberForestChapterArt.sources[id]);
    files.add('assets/chapters/thumbnails/' + id + '.webp');
    files.add('assets/storybook/forest-glade.webp');
    files.add('assets/storybook/forest-thumbnail.webp');
    if (id === 'sharing') for (const path of friends) files.add(path);
    const lines = original[id] ? root.NumberForestVoiceClips :
      practice[id] ? root.NumberForestNarrationClips : root.NumberForestRemainderVoiceClips;
    const pattern = original[id] || practice[id];
    for (const [text, path] of Object.entries(lines)) {
      if (!pattern || pattern.test(text)) files.add(path);
    }
    for (const [text, path] of Object.entries(root.NumberForestVoiceClips)) {
      if (/^(欢迎来到|再试试看|一起看看提示|答对啦。你发现)/.test(text)) files.add(path);
    }
  }

  async function paths(subject, id) {
    const school = root.PrimaryFoundations?.get(id);
    if (school) {
      if (school.subject !== subject) throw Error('Unknown lesson');
      const files = shared(subject,id);
      files.add(school.cover);
      files.add(school.thumbnail);
      for (const pal of companions[subject]) files.add(root.PrimaryFoundations.portrait(pal));
      for (const line of [school.model,school.transfer,...school.questions.flatMap(q=>[q.prompt,q.listen,q.why])].filter(Boolean)) {
        const clips = root.PrimaryVoice?.[line];
        if (!clips?.length) throw Error('Missing primary recording');
        for (const url of clips) files.add(url);
      }
      files.add('assets/english-roadmap/primary-school-map.webp');
      files.add('assets/english-roadmap/primary-school-map-mobile.webp');
      return [...files];
    }
    const course = root.Preschool.get(id);
    const lesson = Object.hasOwn(languageLessons, id) && languageLessons[id];
    const chapter = subject === 'math' && root.NumberForestCore.getChapter(id) &&
      (Object.hasOwn(original,id) || Object.hasOwn(practice,id) || id === 'remainder');
    if (!chapter && (!course || course.subject !== subject) && (!lesson || lesson.subject !== subject)) {
      throw Error('Unknown lesson');
    }
    const files = shared(subject, id);
    preschoolArt(subject, files);
    if (course) await preschool(course, files);
    else if (lesson) language(lesson, id, files);
    else classic(id, files);
    return [...files];
  }

  root.LessonAssets = Object.freeze({paths, recordings});
})(globalThis);
