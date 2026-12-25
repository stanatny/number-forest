/* The album and award screens use the same badge artwork and unlock rules.
 * Completion belongs to the learner's course record; the album has no save key. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.ParkBadges = factory(root);
})(globalThis, function (park) {
  'use strict';

  const catalogue = [];
  function course(subject, courseId, zh, en, lessonZh, lessonEn, image, glyph) {
    catalogue.push({subject, courseId, zh, en, lessonZh, lessonEn, image, glyph});
  }
  function forest(id, zh, en, lessonZh, lessonEn) {
    course('math', id, zh, en, lessonZh, lessonEn, 'assets/badges/forest/' + id + '.webp', '✦');
  }
  function language(subject, id, zh, en, lessonZh, lessonEn, glyph) {
    course(subject, id, zh, en, lessonZh, lessonEn, 'assets/badges/park/' + id + '.webp', glyph);
  }
  forest('bonds', '松果小屋', 'Acorn Cottage', '分合、比较与规律', 'Number Bonds and Patterns');
  forest('arithmetic', '丰收果篮', 'Harvest Basket', '20以内加减法', 'Addition and Subtraction to 20');
  forest('groups', '阳光花园', 'Sunshine Garden', '乘法与分组', 'Multiplication and Groups');
  forest('sharing', '分享之星', 'Sharing Star', '除法与平均分', 'Division and Sharing');
  forest('remainder', '余数小发现', 'Remainder Explorer', '除法与余数', 'Division and Remainders');
  forest('clock', '滴答时光', 'Tick-Tock Clock', '认识时钟与时间', 'Clocks and Time');
  forest('decimal', '十分花朵', 'Tenths Blossom', '认识小数', 'Meet Decimals');
  forest('negative', '零点雪峰', 'Zero Peak', '认识负数', 'Meet Negative Numbers');
  forest('negative-operations', '雪地加减', 'Snow Trail', '负数加减法', 'Adding and Subtracting Negative Numbers');
  forest('parity', '森林密钥', 'Forest Key', '奇偶数与密码', 'Odd, Even and Secret Codes');

  course('chinese', null, '绿洲书芽章', 'Oasis Book Sprout', '汉字绿洲', 'Hanzi Oasis', 'assets/languages/badge-oasis.webp', ['芽', '🌱']);
  language('chinese', 'hanzi-sun-moon', '绿洲识字章', 'Oasis Reader', '认识日月山水', 'Sun, Moon, Mountain and Water', '☀');
  language('chinese', 'hanzi-living-words', '绿洲词语章', 'Oasis Word Finder', '把字读成生活词', 'Everyday Words', '✤');
  language('chinese', 'hanzi-seed-story', '种子故事章', 'Seed Storyteller', '听故事：种子长大了', 'The Growing Seed', '✿');

  course('english', null, '贝壳小探员', 'Seashell Scout', '字母海湾', 'Letter Bay', 'assets/languages/badge-bay.webp', '★');
  language('english', 'alphabet-signs', '字母侦探章', 'Letter Spotter Badge', '寻找大写字母', 'Spot the big letters', 'A');
  language('english', 'alphabet-a-d', '字母朋友章', 'Letter Friends Badge', '大小写配对', 'Big and little letters', '★');
  language('english', 'harbor-first-words', '听音水手章', 'Listening Sailor Badge', '码头听词', 'Listen at the docks', '⚓');

  // Registered chapters can be played before their custom artwork is commissioned.
  function genericForestBadge(chapter) {
    return {subject: 'math', courseId: chapter.id, zh: '森林发现', en: 'Forest Discovery',
      lessonZh: chapter.title || chapter.id, lessonEn: '',
      image: 'assets/storybook/acorn.webp', glyph: '✦'};
  }
  function describe(definition, locale) {
    const {subject, courseId, image, glyph} = definition;
    const english = /^en(?:-|$)/i.test(locale);
    const lesson = english ? definition.lessonEn : definition.lessonZh;
    const name = english ? definition.en : definition.zh;
    let criteria = courseId
      ? (english ? 'Finish “' + lesson + '”.' : '完成「' + lesson + '」。')
      : (english ? 'Finish any lesson in ' + lesson + '.' : '完成' + lesson + '的任意一课。');
    if (english && courseId && !lesson) criteria = 'Finish this maths lesson.';
    if (courseId && !definition.legacy) criteria += english ? ' Earn at least one star in a new round.' : '新一轮至少获得一颗星。';
    return {id: subject + ':' + (courseId || 'first-lesson'), subject, courseId, name, criteria, lessonTitle:lesson, image,
      glyph:Array.isArray(glyph) ? glyph[english ? 1 : 0] : glyph,
      ...(definition.legacy ? {legacy:true} : {})};
  }
  function aiBadge(course) {
    return {subject:'ai',courseId:course.id,legacy:Boolean(course.legacy),
      zh:(course.legacy?'旧版冰川探索':'冰川探索')+' · '+course.order,
      en:(course.legacy?'Legacy Glacier Explorer ':'Glacier Explorer ')+course.order,
      lessonZh:(course.legacy?'旧版 · ':'')+course.title,
      lessonEn:(course.legacy?'Legacy AI exploration ':'AI exploration ')+course.order,
      image:'assets/ai/badge-glacier.webp',glyph:'✦'};
  }
  const preschoolStages = {'小班':'Early Years', '中班':'Middle Years', '大班':'Before Grade 1'};
  function roadmapCourses() {
    return (park.EnglishCourseDirectory || []).filter(course => !course.id.startsWith('pre-en-'));
  }
  function roadmapBadge(course) {
    const grade = course.gradeLevels?.[0];
    const stage = course.keywords.find(key => Object.hasOwn(preschoolStages, key));
    const zh = grade ? '一二三四五六'[grade-1]+'年级' : stage || '学前';
    const en = grade ? 'Grade '+grade : preschoolStages[stage] || 'Preschool';
    return {subject:'english', courseId:course.id, zh:zh+' · '+course.title, en:en+' · '+course.title,
      lessonZh:course.title, lessonEn:course.title, image:'assets/languages/badge-bay.webp', glyph:'★',
      countsForFirst:course.parkIds.includes('preschool')};
  }
  function workshopBadge(c) {
    const math=c.subject==='math';
    return {subject:c.subject,courseId:c.id,zh:(math?'橡树工坊':'校园图书馆')+' · '+(c.term===2?'一下':'一上')+' '+c.order,
      en:(math?'Oak Workshop ':'School Library ')+(c.term===2?'Spring ':'Autumn ')+c.order,lessonZh:c.title,
      lessonEn:'Grade 1 '+(math?'Maths ':'Chinese ')+(c.term===2?'Spring ':'Autumn ')+c.order,countsForFirst:false,
      image:math?'assets/badges/forest/arithmetic.webp':'assets/languages/badge-oasis.webp',glyph:math?'✦':'✿'};
  }
  function badge(subject, courseId, locale = 'zh') {
    const task=park.PrimaryFoundations?.get(courseId);
    if(task?.subject===subject)return describe(workshopBadge(task),locale);
    if(subject==='ai' && park.AiLessons?.get(courseId)) {
      return describe(aiBadge(park.AiLessons.get(courseId)),locale);
    }
    const definition = catalogue.find(item => item.subject === subject && item.courseId === courseId);
    if (definition) return describe(definition, locale);
    const advanced=park.Preschool?.get(courseId);
    if(advanced?.subject===subject) return describe(park.Preschool.award(advanced),locale);
    if (subject==='english') {
      const roadmap = roadmapCourses().find(course => course.id === courseId);
      if (roadmap) return describe(roadmapBadge(roadmap), locale);
    }
    const chapter = subject === 'math' && park.NumberForestCore?.getChapter(courseId);
    return chapter ? describe(genericForestBadge(chapter), locale) : null;
  }
  function courseScore(subject, courseId) {
    if (!courseId || !park.ForestLearners.current()) return {rounds:0, bestStars:null};
    const task=park.PrimaryFoundations?.get(courseId);
    if(task?.subject===subject) {
      const history=park.ForestLearners.get(park.PrimaryFoundations.recordKey(task))?.history || [];
      return {rounds:history.filter(h=>h.stars>0).length,bestStars:history.length?Math.max(...history.map(h=>h.stars)):null};
    }
    if (subject==='ai') {
      const progress=park.AiGlacier?.summary(courseId);
      return {rounds:progress?.awardedRounds ?? progress?.completedRounds ?? 0, bestStars:progress?.bestStars ?? null};
    }
    const advanced=park.Preschool?.get(courseId);
    if (advanced?.subject===subject) {
      const summary=park.Preschool.scoreSummary(advanced);
      return {rounds:summary.passedRounds, bestStars:summary.bestStars};
    }
    if (subject==='english' && (courseId.startsWith('partner-pre-en-') || park.EnglishCourseDirectory?.some(course => course.id === courseId))) {
      const record = park.ForestLearners.get('course.english-roadmap.'+courseId.replace(/^partner-/,''));
      const rated=(record?.rounds || []).map(round=>round.stars).filter(Number.isInteger);
      const rounds=record?.completionCount || (record?.completed || record?.previouslyCompleted ? 1 : 0);
      return {rounds,bestStars:rated.length?Math.max(...rated):null};
    }
    if (subject==='math') {
      const record=park.ForestMath.record(courseId);
      return {rounds:record?.passedRounds ?? record?.sessions ?? 0, bestStars:record?.bestStars ?? null};
    }
    const progress=park.ForestLanguages.summary(subject,courseId);
    return {rounds:progress.passedRounds ?? progress.rounds, bestStars:progress.bestStars ?? null};
  }
  function courseRounds(subject, courseId) { return courseScore(subject,courseId).rounds; }
  function courseCompleted(subject, courseId) { return courseRounds(subject, courseId) > 0; }
  function collection(locale = 'zh') {
    const earnedSubjects = new Set();
    const knownMath = new Set(catalogue.filter(item => item.subject === 'math').map(item => item.courseId));
    const moreMath = (park.NumberForestCore?.chapters || []).filter(chapter => !knownMath.has(chapter.id)).map(genericForestBadge);
    const advanced=(park.Preschool?.list() || []).map(c=>park.Preschool.award(c));
    // Current lessons lead the album. Retired lessons retain their stable badge
    // IDs when earned, without adding a second set of locked course entries.
    const currentAi=park.AiLessons?.list() || [];
    const currentAiIds=new Set(currentAi.map(c=>c.id));
    const archivedAi=(park.AiLessons?.all?.() || []).filter(c=>!currentAiIds.has(c.id));
    const archivedAiIds=new Set(archivedAi.map(c=>c.id));
    const ai=[...currentAi,...archivedAi].map(aiBadge);
    const english = roadmapCourses().map(roadmapBadge);
    const primary=(park.PrimaryFoundations?.courses||[]).map(workshopBadge);
    const items = [...catalogue, ...advanced, ...moreMath, ...ai, ...english, ...primary].map(definition => {
      const item = describe(definition, locale);
      const score = courseScore(item.subject, item.courseId);
      const earned = score.rounds>0;
      if (earned && definition.countsForFirst !== false) earnedSubjects.add(item.subject);
      return {...item, earned, bestStars:score.bestStars};
    }).filter(item=>item.subject!=='ai'||!archivedAiIds.has(item.courseId)||item.earned);
    for (const item of items) {
      if (!item.courseId) item.earned = earnedSubjects.has(item.subject);
    }
    return items;
  }
  function escape(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }
  function awardStage(item, eyebrow, description) {
    const embedded = park.NumberForestBadgeArt?.sources;
    const hasForestArt = item.subject === 'math' && item.image.startsWith('assets/badges/forest/');
    const front = hasForestArt ? (embedded?.[item.courseId] || item.image) : item.image;
    const reverse = item.subject === 'math'
      ? (embedded?.forestReverse || 'assets/badges/forest/reverse.webp')
      : (embedded?.reverse || 'assets/badges/reverse.svg');
    return '<section class="badge-reveal is-loading" data-award-subject="' + escape(item.subject) +
      '" data-badge-id="' + escape(item.id) + '" aria-label="' + escape(item.name) + '">' +
      '<p class="eyebrow">' + escape(eyebrow) + '</p><div class="badge-stage" aria-hidden="true">' +
      '<div class="badge-beams"></div><div class="badge-orbits"><i></i><i></i></div>' +
      '<div class="badge-charge"></div><div class="badge-shockwave"></div><div class="badge-floor"></div><div class="badge-aura"></div>' +
      '<div class="badge-stars">' + '<span>✦</span>'.repeat(12) + '</div><span class="badge-fallback">' + escape(item.glyph) + '</span>' +
      '<div class="badge-coin"><div class="badge-edge"></div><div class="badge-face badge-front"><img src="' +
      escape(front) + '" alt=""></div><div class="badge-face badge-back"><img src="' + escape(reverse) +
      '" alt=""></div></div></div><h1 class="badge-title">' + escape(item.name) +
      '</h1><p class="badge-description">' + escape(description) + '</p></section>';
  }
  function reveal(reveal) {
    // Start the entire reveal from one clock, after the actual DOM images decode.
    // A small gold medal is visible immediately, including a failed-image case.
    const pictures = [...reveal.querySelectorAll('.badge-face img')];
    const loaded = pictures.map(image => image.decode ? image.decode() : new Promise((resolve, reject) => {
      if (image.complete) return image.naturalWidth ? resolve() : reject();
      image.onload = resolve; image.onerror = reject;
    }));
    Promise.all(loaded).then(() => {
      if (!reveal.isConnected) return;
      requestAnimationFrame(() => {
        if (!reveal.isConnected) return;
        reveal.classList.remove('is-loading');
        reveal.dataset.artReady = 'true';
        if (document.hidden || reveal.classList.contains('is-settled') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
          reveal.classList.add('is-settled');
        } else {
          reveal.classList.add('is-animating');
          park.NumberForestEffects?.celebrate(reveal.querySelector('.badge-stage'), { finale: true });
        }
      });
    }).catch(() => {
      if (!reveal.isConnected) return;
      reveal.classList.add('is-fallback', 'is-settled');
      reveal.dataset.artReady = 'fallback';
    });
  }
  return Object.freeze({badge, collection, courseRounds, courseCompleted, awardStage, reveal});
});
