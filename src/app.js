(function () {
  'use strict';
  const Core = globalThis.NumberForestCore;
  const Catalog = globalThis.NumberForestCatalog;
  const Assessment = globalThis.NumberForestAssessment;
  const main = document.getElementById('main');
  const Learners = globalThis.ForestLearners;
  const RESET_KEY = 'math.reset';
  function courseKey(id, generation) { return 'math.lesson.' + (generation ? generation + '.' : '') + id; }
  let mathReset = null;
  let owner = null;
  let lessons = new Map();
  let pendingResult = false;
  const ROUND_COUNT = 10;
  const badges = { bonds: '松果小屋', arithmetic: '丰收果篮', groups: '阳光花园', sharing: '分享之星', remainder: '余数小发现', clock: '滴答时光', decimal: '十分花朵', negative: '零点雪峰', parity: '森林密钥', 'negative-operations': '雪地加减' };
  const practiceChapters = new Set(['decimal', 'negative', 'parity', 'negative-operations', 'remainder']);
  function badgeName(id) { return badges[id] || '森林发现'; }
  function legacyChapterPicture(id) { return badges[id] ? 'assets/chapters/' + id + '.svg' : 'assets/playful/hero.svg'; }
  function chapterPicture(id) { return globalThis.NumberForestChapterArt?.sources[id] || legacyChapterPicture(id); }
  function badgeImage(id) { return globalThis.NumberForestBadgeArt?.sources[id] || (practiceChapters.has(id) && id !== 'remainder' ? 'assets/badges/' + id + '.png' : badges[id] || id === 'reverse' ? 'assets/badges/' + id + '.svg' : 'assets/acorn.svg'); }
  const state = { screen: 'inactive', chapter: null, round: 0, task: null, selected: null, hints: false, attempts: 0, solved: false, completed: 0, independent: 0, outcomes: Assessment.create(ROUND_COUNT), timingMode: 'first-answer', manip: 0, bowls: [], changed: false, feedback: '', feedbackSelected: null, sound: false };
  function currentOutcome() { return state.outcomes[state.round] || null; }
  let storageAvailable = true;
  let records = {};
  let timerStarted = null;
  let elapsedMs = 0;
  let homeFilter = 'all';
  let homeQuery = '';
  const companions = { lili: { name: '栗栗', description: '好奇的小探险家' }, songsong: { name: '松松', description: '爱试一试的小伙伴' } };
  let companionId = 'lili';
  let lastSpeech = { status: 'idle', channel: null };
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icons = {
    bonds: '<circle cx="11" cy="12" r="5"/><circle cx="23" cy="12" r="5"/><path d="M11 19v5h12v-5M17 24v5"/>',
    arithmetic: '<path d="M9 7v12M3 13h12M21 13h10M7 27h18"/>',
    groups: '<rect x="3" y="5" width="10" height="10" rx="3"/><rect x="21" y="5" width="10" height="10" rx="3"/><rect x="3" y="23" width="10" height="10" rx="3"/><rect x="21" y="23" width="10" height="10" rx="3"/>',
    sharing: '<circle cx="8" cy="9" r="5"/><circle cx="26" cy="9" r="5"/><path d="M2 27c0-10 12-10 12 0M20 27c0-10 12-10 12 0M17 17v13"/>',
    clock: '<circle cx="17" cy="17" r="14"/><path d="M17 7v10l7 4"/>'
  };
  function icon(id) { return '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[id] || icons.bonds) + '</svg>'; }
  function playIcon(action) {
    const drawings = {
      add: '<path d="M6 17h17M14.5 8.5v17"/><path d="M26 26l3 3 5-6"/>',
      take: '<path d="M7 18h22"/>',
      join: '<path d="M3 11l7 7-7 7M33 11l-7 7 7 7M12 25h12l-2 6h-8z"/><path d="M14 18h8"/>',
      basket: '<path d="M5 17h26l-4 15H9zM10 17l4-9M26 17l-4-9M15 22v5M21 22v5"/><path d="M27 5h8M31 1v8"/>',
      jump: '<path d="M3 29h30M6 23Q18 0 30 22M23 20l7 2-1-7"/><circle cx="6" cy="23" r="2"/>',
      pack: '<path d="M13 13l-4-8h18l-4 8M13 13C1 27 6 32 18 32s17-5 5-19zM12 14h12"/>'
    };
    return '<svg class="play-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (drawings[action] || drawings.add) + '</svg>';
  }
  const counts = ['completed', 'independent', 'assisted', 'retries', 'sessions', 'firstCorrect', 'incorrect', 'corrected'];
  function normalizeRecord(row) {
    if (!row || typeof row !== 'object') return null;
    const result = Object.fromEntries(counts.map(k => [k, Number.isSafeInteger(row[k]) && row[k] >= 0 ? row[k] : 0]));
    for (const k of ['bestMs', 'lastMs', 'legacyBestMs', 'legacyLastMs', 'legacyTenBestMs', 'legacyTenLastMs']) {
      result[k] = Number.isFinite(row[k]) && row[k] > 0 ? row[k] : null;
    }
    if (row.timingRounds !== ROUND_COUNT || row.timingMode !== 'first-answer') {
      const short = row.timingRounds !== ROUND_COUNT;
      result[short ? 'legacyBestMs' : 'legacyTenBestMs'] = result.bestMs;
      result[short ? 'legacyLastMs' : 'legacyTenLastMs'] = result.lastMs;
      result.bestMs = result.lastMs = null;
    }
    result.timingMode = 'first-answer';
    result.timingRounds = ROUND_COUNT;
    return result;
  }
  function combineRecords(old, current) {
    if (!old || !current) return current || old;
    const result = { ...current };
    for (const k of counts) result[k] += old[k];
    for (const k of ['bestMs', 'legacyBestMs', 'legacyTenBestMs']) {
      result[k] = current[k] && old[k] ? Math.min(current[k], old[k]) : current[k] || old[k];
    }
    for (const k of ['lastMs', 'legacyLastMs', 'legacyTenLastMs']) result[k] ||= old[k];
    return result;
  }
  function readLesson(id, legacy, reset) {
    const saved = Learners.get(courseKey(id, reset?.id), null);
    const old = !saved?.legacyIncluded && legacy;
    const oldSession = old?.session?.chapterId === id ? old.session : null;
    return {
      original: JSON.stringify(saved),
      record: combineRecords(normalizeRecord(old?.records?.[id]), normalizeRecord(saved?.record)),
      session: saved?.session || oldSession,
      pendingSession: saved?.pendingSession || (saved?.session && oldSession) || null,
      legacyIncluded: !!(old || saved?.legacyIncluded),
      updatedAt: saved?.updatedAt || 0
    };
  }
  function loadLessons() {
    mathReset = Learners.get(RESET_KEY, null);
    const legacySnapshot = Learners.get('math.legacy', null);
    const legacy = !mathReset?.skipLegacy && legacySnapshot;
    lessons = new Map(Core.chapters.map(c => [c.id, readLesson(c.id, legacy, mathReset)]));
    records = Object.fromEntries([...lessons].filter(([, item]) => item.record).map(([id, item]) => [id, item.record]));
    const chosen = Learners.get('math.companion', legacySnapshot?.companion);
    companionId = Object.hasOwn(companions, chosen) ? chosen : 'lili';
  }
  function writeLesson(id, session, pendingSession) {
    if (Learners.current()?.id !== owner) throw new Error('请回到正在学习的档案后再保存。');
    const item = lessons.get(id);
    if ((Learners.get(RESET_KEY, null)?.id || null) !== (mathReset?.id || null)) throw new Error('当前用户的数学记录刚刚重置，请重新进入。');
    const key = courseKey(id, mathReset?.id);
    if (JSON.stringify(Learners.get(key, null)) !== item.original) throw new Error('另一页已更新这节课，请刷新页面以读取进度。');
    const row = { session, pendingSession, record: records[id] || null, updatedAt: Date.now(), legacyIncluded: item.legacyIncluded };
    Learners.set(key, row);
    Object.assign(item, row, { original: JSON.stringify(row) });
    storageAvailable = true;
  }
  function chapterRecord() {
    return records[state.chapter.id] ||= { completed: 0, independent: 0, assisted: 0, retries: 0, sessions: 0, firstCorrect: 0, incorrect: 0, corrected: 0, timingMode: 'first-answer', timingRounds: ROUND_COUNT };
  }
  function announce(message) { document.getElementById('announcer').textContent = message; }
  const voiceHints = {
    bonds: '数一数空位，再放入松果，把篮子补满。',
    add: '把两篮松果合起来，数一数一共有多少。',
    subtract: '把送给朋友的松果拿走，数一数还剩多少。',
    'missing-addend': '想一想，还要添上多少，才能和右边一样多。',
    numberline: '看看跳动的方向，再数一数跳了几格。',
    compare: '一颗对一颗，看看哪一边更多。也要留意题目问的是多的还是少的。',
    sequence: '先找两个挨着、没有空位的数字，看看每次变多还是变少，再找空位里的数。',
    groups: '每篮的数量不变，多添一篮，就多了这么一篮的松果。',
    'group-total': '先数每篮有几颗，再数一共有几篮。',
    'group-count': '先看看每篮的数量，再数一数一共有几篮。',
    sharing: '每个小伙伴轮流分一颗，分得一样多，才是平均分哦。',
    pack: '每袋装同样多的松果，数一数能装几袋。',
    clock: '先看短短的时针，再看长长的分针。',
    'clock-forward': '让分针往前走，再看看时针走到了哪里。'
  };
  function hintSpeech() { return voiceHints[state.task.kind === 'bonds' && state.task.model.equation ? 'missing-addend' : state.task.kind] || '一起看看提示，动手摆一摆吧。'; }
  function speak(text) {
    if (!state.sound || !text) return;
    globalThis.NumberForestSpeech?.speak(text, { character: companionId });
  }
  function questionParts(task) { return globalThis.NumberForestNarration?.question(task) || (task?.prompt ? [task.prompt] : []); }
  function hintParts(task, includeInstruction = false) {
    if (!task.practice) return [hintSpeech()];
    const narration = globalThis.NumberForestNarration;
    if (!narration) return task.hint ? [task.hint] : [];
    return (includeInstruction ? narration.instruction(task) : []).concat(narration.hint(task));
  }
  function speakParts(parts) {
    if (!state.sound || !parts.length) return;
    globalThis.NumberForestSpeech?.prepareParts(parts, { character: companionId });
    globalThis.NumberForestSpeech?.speakParts(parts, { character: companionId });
  }
  function speakQuestion(task) { speakParts(questionParts(task)); }
  function characterText(id) { const maps = globalThis.NumberForestCharacterLinesById; return (maps ? maps[companionId] : companionId === 'lili' ? globalThis.NumberForestCharacterLines : null)?.[id] || null; }
  function companionPicture(mood) { return 'assets/companion/' + companionId + '-' + mood + '.webp?v=0.13.0'; }
  function feedbackSpeech() { return state.solved ? characterText(currentOutcome() === 'incorrect' ? 'corrected' : 'correct') || '答对啦！你发现了数的秘密。' : state.task.practice ? (globalThis.NumberForestSpeech?.has(state.task.hint, { character: companionId }) ? state.task.hint : characterText('retry')) : hintSpeech(); }
  function speakFeedback() { speak(feedbackSpeech()); }
  function companionStage(mood = 'idle') {
    return '<span class="companion-stage" data-companion-stage data-mood="' + mood + '"><img class="companion-portrait" src="' + companionPicture(mood) + '" width="1024" height="1024" alt=""><span class="companion-sprite" hidden></span></span>';
  }
  function talkToCompanion() {
    const id = state.screen === 'home' ? 'welcome' : state.solved ? (currentOutcome() === 'incorrect' ? 'corrected' : 'correct') : state.feedback ? 'retry' : state.hints ? 'thinking' : 'curious';
    const text = characterText(id);
    if (!text || !globalThis.NumberForestSpeech?.has(text, { character: companionId })) { announce(companions[companionId].name + '的声音暂时没准备好，仍然可以一起探索。'); return; }
    state.sound = true; updateSound(); speak(text);
  }
  function mountCompanion(context) {
    globalThis.NumberForestCompanion?.mount(main, { context, character: companionId, eventKey: context === 'home' ? 'home' : state.chapter.id + ':' + state.seed + ':' + state.round, mood: context === 'home' ? 'idle' : buddyState().mood, onTalk: talkToCompanion });
    updateSpeechLabels();
  }
  function familyHtml() {
    return '<section class="family-panel" aria-labelledby="family-title"><div class="family-heading"><span class="eyebrow">认识松鼠一家</span><h2 id="family-title">选一个探索小伙伴</h2><p>不同的小伙伴，一样爱发现。</p></div><div class="family-members">' + Object.entries(companions).map(([id, member]) => '<button class="family-member family-child" data-select-companion="' + id + '" aria-pressed="' + (companionId === id) + '"><span class="family-portrait"><img src="assets/companion/' + id + '-idle.webp?v=0.13.0" width="1024" height="1024" alt=""></span><span><strong>' + member.name + '</strong><small>' + member.description + '</small></span><span class="family-selection">' + (companionId === id ? '陪我探索 ✓' : '选我一起玩') + '</span></button>').join('') + '<div class="family-member family-parent family-mama"><span class="family-portrait"><img src="assets/companion/mama.webp?v=0.13.0" width="1024" height="1024" loading="lazy" alt=""></span><span><strong>松鼠妈妈</strong><small>一起找线索</small></span></div><div class="family-member family-parent family-papa"><span class="family-portrait"><img src="assets/companion/papa.webp?v=0.13.0" width="1024" height="1024" loading="lazy" alt=""></span><span><strong>松鼠爸爸</strong><small>把发现带回生活</small></span></div></div></section>';
  }
  function canReadTask(task) { return !!globalThis.NumberForestSpeech?.hasParts(questionParts(task), { character: companionId }); }
  function focusMain() { main.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }
  function stopVoice() { globalThis.NumberForestSpeech?.stop(); }
  function formatTime(ms) { const sec = Math.max(1, Math.round(ms / 1000)); return Math.floor(sec / 60) + ' 分 ' + String(sec % 60).padStart(2, '0') + ' 秒'; }
  function tickTime() { if (timerStarted !== null) { const now = performance.now(); elapsedMs += Math.max(0, now - timerStarted); timerStarted = now; } }
  function pauseTime() { tickTime(); timerStarted = null; }
  function resumeTime() {
    if (timerStarted === null && state.screen === 'game' && !currentOutcome() && !document.hidden && !document.querySelector('dialog[open]')) timerStarted = performance.now();
  }
  function seeded(seed) { let x = seed >>> 0; return () => { x += 0x6D2B79F5; let t = x; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function persistSession(strict = false) {
    if (!owner || (state.screen !== 'game' && !pendingResult)) return;
    const item = lessons.get(state.chapter.id);
    tickTime();
    try {
      if (pendingResult) {
        writeLesson(state.chapter.id, item.pendingSession, null);
        pendingResult = false;
        return;
      }
      const session = { version: 3, chapterId: state.chapter.id, round: state.round, seed: state.seed, taskSignature: JSON.stringify(state.task), selected: state.selected, hints: state.hints, attempts: state.attempts, solved: state.solved, completed: state.completed, independent: state.independent, outcomes: state.outcomes, timingMode: state.timingMode, manip: state.manip, bowls: state.bowls, changed: state.changed, feedbackSelected: state.feedbackSelected, codeDraft: state.task.codeLength ? state.codeDraft : undefined, operationStage: state.task.kind === 'negative-operation' ? state.custom.stage : undefined, remainderStep: state.custom.remainderStep, elapsedMs };
      writeLesson(state.chapter.id, session, item.pendingSession);
    } catch (error) {
      storageAvailable = false;
      if (strict) throw error;
      announce('这次记录还没存好。请保留本页并重试。');
    }
  }
  function validateSession(s) {
    try {
      if (!s || ![2, 3].includes(s.version) || !Core.getChapter(s.chapterId) || !Number.isInteger(s.round) || s.round < 0 || s.round >= ROUND_COUNT || !Number.isInteger(s.seed) || s.seed < 0 || s.seed > 4294967295 || !Number.isFinite(s.elapsedMs) || s.elapsedMs < 0) return null;
      const outcomes = Assessment.restore(s, ROUND_COUNT);
      if (!outcomes) return null;
      const task = Core.createTask(s.chapterId, { round: s.round, random: seeded(s.seed) });
      if (s.taskSignature && s.taskSignature !== JSON.stringify(task)) return null;
      if (s.selected !== null && Core.answerText(task, s.selected) === undefined) return null;
      if (task.codeLength && (typeof s.codeDraft !== 'string' || /[^0-9]/.test(s.codeDraft) || s.codeDraft.length > task.codeLength ||
          s.selected !== (s.codeDraft.length === task.codeLength ? Number(s.codeDraft) : null))) return null;
      if (task.kind === 'negative-operation' && s.operationStage !== undefined) {
        const maxStage = globalThis.NumberForestViews.get(task.kind).maxStage;
        if (!Number.isInteger(s.operationStage) || s.operationStage < 0 || s.operationStage > maxStage) return null;
      }
      if (![s.attempts, s.completed, s.independent, s.manip].every(n => Number.isInteger(n) && n >= 0) || s.completed > ROUND_COUNT || s.independent > s.completed) return null;
      if (!Array.isArray(s.bowls) || !s.bowls.every(n => Number.isInteger(n) && n >= 0 && n <= (task.kind === 'sharing' ? task.model.total : 20))) return null;
      if (task.kind === 'sharing' && (s.bowls.length !== task.model.groups || s.bowls.reduce((a, b) => a + b, 0) > task.model.total)) return null;
      if (s.solved && !Core.checkAnswer(task, s.selected)) return null;
      if (s.feedbackSelected != null && Core.answerText(task, s.feedbackSelected) === undefined) return null;
      return { ...s, task, outcomes, completed: Assessment.summarize(outcomes).answered, timingMode: s.version === 2 ? 'legacy-practice' : s.timingMode === 'first-answer' ? 'first-answer' : 'legacy-practice' };
    } catch (_) { return null; }
  }
  function mostRecent(courses) {
    for (const [id, lesson] of [...courses].sort((a, b) => b[1].updatedAt - a[1].updatedAt)) {
      const session = validateSession(lesson.session);
      if (session) return { chapterId: id, round: session.round, updatedAt: lesson.updatedAt };
    }
    return null;
  }
  function recent() {
    if (!Learners.current()) return null;
    const reset = Learners.get(RESET_KEY, null);
    const legacy = !reset?.skipLegacy && Learners.get('math.legacy', null);
    return mostRecent(Core.chapters.map(c => [c.id, readLesson(c.id, legacy, reset)]));
  }
  function resumeOrStart(id) {
    const draft = lessons.get(id)?.session;
    const s = validateSession(draft);
    if (s) { resumeSession(s); return; }
    if (draft?.version >= 2) throw new Error('这份数学进度暂时无法恢复，原来的记录已保留。');
    start(id);
  }
  function resumeSession(s) {
    stopVoice();
    pauseTime(); elapsedMs = s.elapsedMs;
    const custom = s.task.kind === 'negative-operation' && s.operationStage !== undefined ? { stage: s.operationStage } : {};
    if (Number.isInteger(s.remainderStep) && s.remainderStep >= 0 && s.remainderStep <= (s.task.model.groups || 0) + 1) custom.remainderStep = s.remainderStep;
    Object.assign(state, s, { screen: 'game', chapter: Core.getChapter(s.chapterId), custom, codeDraft: s.codeDraft || '', feedback: s.solved ? s.task.success : '' });
    // Old completed questions already contributed to records. Only an unfinished
    // old wrong question has a known outcome that was never counted before.
    if (s.version === 2 && !s.solved && currentOutcome() === 'incorrect') { const r = chapterRecord(); r.completed++; r.incorrect++; }
    if (!s.solved && s.feedbackSelected != null) state.feedback = globalThis.NumberForestFeedback.describe(s.task, s.feedbackSelected, s).message;
    persistSession();
    renderGame(); focusMain();
  }
  function home() { globalThis.NumberForestStoryInteractions?.stop(); globalThis.NumberForestEffects?.clear(); stopVoice(); pauseTime(); persistSession(true); state.screen = 'home'; renderHome(); focusMain(); }
  function chapterCardHtml(c, index) {
    return '<button class="chapter-card" data-chapter="' + esc(c.id) + '" style="--accent:' + esc(c.accent || '#63856c') + '"><span class="chapter-art-frame"><img class="chapter-picture" src="' + chapterPicture(c.id) + '" width="400" height="260" loading="lazy" decoding="async" alt=""><span class="chapter-number" aria-hidden="true">' + String(index + 1).padStart(2, '0') + '</span>' + (records[c.id]?.sessions ? '<span class="visited-mark"><span aria-hidden="true">✓</span> 来过这里</span>' : '') + '</span><span class="chapter-card-copy"><span class="chapter-card-title">' + esc(c.title) + '</span><span class="chapter-card-description">' + esc(c.subtitle) + '</span><span class="chapter-meta">' + esc(c.level || '') + '</span><span class="chapter-play" aria-hidden="true"><span>去探索</span><b>↗</b></span></span></button>';
  }
  function catalogResultsHtml() {
    const groups = Catalog.groups(Core.chapters, { categoryId: homeFilter, query: homeQuery });
    if (!groups.length) return '<div class="catalog-empty"><span aria-hidden="true">⌕</span><h3>没有找到匹配的知识点</h3><p>试试“加法”“单双数”或“时钟”，也可以换个主题。</p><div>' + (homeFilter !== 'all' ? '<button class="secondary-button" data-catalog-action="all">查看全部主题</button>' : '') + (homeQuery ? '<button class="secondary-button" data-catalog-action="clear">清空搜索</button>' : '') + '</div></div>';
    return groups.map((group, index) => '<section class="catalog-group" data-catalog-group="' + esc(group.category.id) + '" aria-labelledby="catalog-heading-' + index + '"><div class="catalog-group-heading"><span class="catalog-mark" aria-hidden="true">' + esc(group.category.mark) + '</span><div><h3 id="catalog-heading-' + index + '">' + esc(group.category.title) + '</h3><p>' + esc(group.category.description) + '</p></div><span class="catalog-group-count">' + group.chapters.length + ' 个知识点</span></div><div class="chapter-grid">' + group.chapters.map(chapterCardHtml).join('') + '</div></section>').join('');
  }
  function catalogHtml() {
    const categories = Catalog.categories(Core.chapters);
    if (homeFilter !== 'all' && !categories.some(category => category.id === homeFilter)) homeFilter = 'all';
    const filters = [{ id: 'all', title: '全部主题', count: Core.chapters.length, mark: '✦' }].concat(categories);
    return '<section class="forest-trails course-catalog" id="forest-trails" aria-labelledby="chapters-title"><div class="section-heading"><div><div class="eyebrow">跟着好奇心，慢慢学</div><h2 id="chapters-title">今天，学点什么？</h2></div><p id="trail-count" role="status" aria-live="polite"></p></div><div class="catalog-search"><label class="sr-only" for="course-search">搜索知识点</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input id="course-search" type="search" autocomplete="off" placeholder="搜索知识点，例如：加法、单双数、时钟" value="' + esc(homeQuery) + '"><button type="button" id="clear-course-search"' + (homeQuery ? '' : ' hidden') + '>清空</button></div><div class="catalog-filters" role="group" aria-label="按知识主题筛选">' + filters.map(category => '<button type="button" data-home-filter="' + esc(category.id) + '" aria-pressed="' + (homeFilter === category.id) + '"><span class="catalog-filter-mark" aria-hidden="true">' + esc(category.mark) + '</span><span>' + esc(category.title) + '</span><span class="catalog-filter-count">' + category.count + '</span></button>').join('') + '</div><div id="catalog-results">' + catalogResultsHtml() + '</div></section>';
  }
  function updateCatalog() {
    main.querySelectorAll('[data-home-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.homeFilter === homeFilter)));
    const selected = Catalog.select(Core.chapters, { categoryId: homeFilter, query: homeQuery });
    main.querySelector('#trail-count').textContent = (homeQuery ? '找到 ' : '共 ') + selected.length + ' 个知识点';
    main.querySelector('#clear-course-search').hidden = !homeQuery;
    main.querySelector('#catalog-results').innerHTML = catalogResultsHtml();
    main.querySelectorAll('#catalog-results [data-chapter]').forEach(button => button.onclick = () => resumeOrStart(button.dataset.chapter));
    main.querySelectorAll('#catalog-results .chapter-picture').forEach(image => image.addEventListener('error', () => {
      image.dataset.fallback = 'true';
      image.src = legacyChapterPicture(image.closest('[data-chapter]').dataset.chapter);
    }, { once: true }));
    main.querySelectorAll('[data-catalog-action]').forEach(button => button.onclick = () => {
      if (button.dataset.catalogAction === 'all') homeFilter = 'all';
      else { homeQuery = ''; main.querySelector('#course-search').value = ''; }
      updateCatalog();
      main.querySelector('#course-search').focus({ preventScroll: true });
    });
  }
  function renderHome() {
    globalThis.NumberForestStoryInteractions?.stop();
    main.dataset.screen = 'home'; main.dataset.motion = 'enter'; delete main.dataset.chapter;
    const saved = mostRecent(lessons);
    main.innerHTML = '<section class="hero story-hero"><div class="hero-copy"><div class="eyebrow"><span class="tiny-leaf" aria-hidden="true"></span>小松鼠的数学游乐场</div><h1>一起去森林，<br><em>发现数的秘密。</em></h1><p>数一数、摆一摆，再试一试。<br>每一条小路，都藏着一个新发现。</p><div class="hero-actions">' + (saved ? '<button class="primary-button resume-button" id="resume-button">继续刚才的' + esc(Core.getChapter(saved.chapterId).title) + ' · 第 ' + (saved.round + 1) + ' 关 <span aria-hidden="true">↗</span></button>' : '<button class="primary-button hero-start" id="hero-start"><span class="start-triangle" aria-hidden="true"></span>从分合与规律开始</button>') + '<button class="hero-browse" id="browse-trails">看看所有小路 <span aria-hidden="true">↓</span></button></div><div class="hero-note"><span aria-hidden="true">◷</span>每次 10 个小任务 · 不限时，慢慢来</div></div><div class="hero-world"><img class="hero-landscape" src="assets/storybook/forest-world.webp" width="1536" height="1024" fetchpriority="high" alt="纸艺森林里的松果小屋、花园、野餐草地和时钟树屋"><div class="hero-world-label"><span aria-hidden="true">✦</span>' + Core.chapters.length + ' 个知识点，慢慢发现</div><div class="hero-companion"><span class="hero-hello">我是' + companions[companionId].name + '，一起出发吧！</span><button class="hero-companion-talk" data-companion-talk aria-label="听' + companions[companionId].name + '打招呼">' + companionStage() + '<span class="companion-talk"><span aria-hidden="true">♫</span> <span data-talk-label>听' + companions[companionId].name + '</span></span></button></div></div></section>' +
      catalogHtml();
    main.querySelector('.story-hero').insertAdjacentHTML('afterend', familyHtml());
    main.insertAdjacentHTML('beforeend', '<section class="keepsake-shelf badge-shelf"><div class="section-heading"><div><div class="eyebrow">一点发现，慢慢长大</div><h2>我的森林徽章</h2><p>完成一趟探索，把小发现带回家</p></div><button class="text-button reset-records-button" id="reset-records" title="家长操作：清除当前用户的数学记录"><span aria-hidden="true">↺</span> 重置通关记录</button></div><div class="keepsake-items badge-collection">' + Core.chapters.map(c => '<div class="keepsake ' + (records[c.id]?.sessions ? 'earned' : '') + '" data-badge="' + c.id + '" aria-label="' + esc(badgeName(c.id)) + '：' + (records[c.id]?.sessions ? '已点亮' : '完成' + esc(c.title) + '后点亮') + '"><img class="collection-badge" src="' + badgeImage(c.id) + '" alt="' + esc(badgeName(c.id)) + '徽章"><span class="keepsake-name">' + esc(badgeName(c.id)) + '</span><span class="keepsake-status">' + (records[c.id]?.sessions ? '已点亮' : '等你来发现') + '</span></div>').join('') + '</div></section>');
    main.insertAdjacentHTML('afterbegin', '<div class="game-topbar"><button type="button" class="back-button" id="return-park">← 返回幼小衔接园</button></div>');
    document.getElementById('return-park').onclick = () => globalThis.ParkShell.openMap();
    if (saved) {
      document.getElementById('resume-button').onclick = () => resumeOrStart(saved.chapterId);
    } else {
      document.getElementById('hero-start').onclick = () => start('bonds');
    }
    main.querySelectorAll('[data-home-filter]').forEach(button => button.onclick = () => { homeFilter = button.dataset.homeFilter; updateCatalog(); });
    const search = main.querySelector('#course-search');
    function searchCourses(event) {
      if (event?.isComposing || homeQuery === search.value) return;
      homeQuery = search.value; updateCatalog();
    }
    search.addEventListener('input', searchCourses);
    search.addEventListener('compositionend', searchCourses);
    main.querySelector('#clear-course-search').onclick = () => { homeQuery = ''; search.value = ''; updateCatalog(); search.focus({ preventScroll: true }); };
    updateCatalog();
    document.getElementById('browse-trails').onclick = () => document.getElementById('forest-trails').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    main.querySelector('.hero-landscape').addEventListener('error', event => { event.target.src = 'assets/playful/hero.svg#still'; event.target.classList.add('is-fallback'); }, { once: true });
    main.querySelectorAll('.family-member img').forEach(image => image.addEventListener('error', () => { image.src = 'assets/playful/buddy.svg#still'; }, { once: true }));
    document.getElementById('reset-records').onclick = resetRecords;
    main.querySelectorAll('[data-select-companion]').forEach(button => button.onclick = () => {
      const next = button.dataset.selectCompanion;
      if (companionId === next) return;
      Learners.set('math.companion', next);
      stopVoice();
      companionId = next;
      for (const choice of main.querySelectorAll('[data-select-companion]')) {
        const selected = choice.dataset.selectCompanion === next;
        choice.setAttribute('aria-pressed', String(selected));
        choice.querySelector('.family-selection').textContent = selected ? '陪我探索 ✓' : '选我一起玩';
      }
      main.querySelector('.hero-hello').textContent = '我是' + companions[next].name + '，一起出发吧！';
      const talk = main.querySelector('[data-companion-talk]');
      talk.setAttribute('aria-label', '听' + companions[next].name + '打招呼');
      talk.querySelector('.companion-portrait').src = companionPicture('idle');
      mountCompanion('home');
      speak(characterText('welcome'));
    });
    mountCompanion('home');
  }
  function start(id) { if (pendingResult) persistSession(true); stopVoice(); pauseTime(); elapsedMs = 0; state.chapter = Core.getChapter(id); state.round = 0; state.completed = 0; state.independent = 0; state.outcomes = Assessment.create(ROUND_COUNT); state.timingMode = 'first-answer'; nextTask(); focusMain(); }
  function nextTask() {
    state.screen = 'game'; state.seed = Math.floor(Math.random() * 4294967296); state.task = Core.createTask(state.chapter.id, { round: state.round, random: seeded(state.seed) });
    Object.assign(state, { selected: null, hints: false, attempts: 0, solved: false, manip: 0, changed: false, feedback: '', feedbackSelected: null, custom: {}, codeDraft: '' });
    state.bowls = Array(state.task.model.groups || 0).fill(0);
    renderGame(true);
    if (canReadTask(state.task)) speakQuestion(state.task);
  }
  function acorns(n, cls = '') { return Array.from({ length: Math.max(0, n) }, (_, i) => '<span class="acorn ' + cls + '" aria-hidden="true" style="--i:' + i + '"></span>').join(''); }
  function basket(count, label, cls = '') { return '<div class="basket ' + cls + '"><div class="group-label">' + esc(label) + '</div><div class="basket-fruit" role="img" aria-label="' + count + ' 颗松果">' + (count ? acorns(count) : '<span class="zero-mark">空空的</span>') + '</div></div>'; }
  function sceneHtml() {
    const t = state.task, m = t.model;
    const custom = globalThis.NumberForestViews.get(t.kind);
    if (custom) return custom.render(viewContext());
    if (t.kind === 'bonds') {
      const n = state.solved ? t.answer : state.manip;
      return '<div class="scene bonds-scene"><div class="scene-note">这个篮子需要 ' + m.total + ' 颗松果</div><div class="slot-grid" role="img" aria-label="已有 ' + m.visible + ' 颗，新放了 ' + n + ' 颗">' + Array.from({ length: m.total }, (_, i) => '<span class="nut-slot ' + (i >= m.visible ? 'waiting' : '') + '">' + (i < m.visible + n ? acorns(1, i >= m.visible ? 'new' : '') : '<span class="slot-dot"></span>') + '</span>').join('') + '</div><div class="scene-legend"><span class="quantity-a">已有 ' + m.visible + ' 颗</span><span>点按钮，试着补齐空位</span></div></div>' + (!state.solved ? '<div class="control-row"><button class="small-button" data-manip="-1" ' + (state.manip === 0 ? 'disabled' : '') + '>' + playIcon('take') + '取回一颗</button><button class="secondary-button" data-manip="1" ' + (state.manip >= t.answer ? 'disabled' : '') + '>' + playIcon('add') + '放入一颗</button></div>' : '');
    }
    if (t.kind === 'add') {
      const joined = state.manip > 0 || state.solved;
      return '<div class="scene"><div class="basket-grid">' + (joined ? basket(m.a + m.b, '两篮合在一起', 'quantity-result') : basket(m.a, '原来有 ' + m.a + ' 颗', 'quantity-a') + '<span class="operator-symbol">＋</span>' + basket(m.b, '又送来 ' + m.b + ' 颗', 'quantity-b')) + '</div></div>' + (!state.solved ? '<div class="control-row"><button class="secondary-button" data-toggle="join">' + playIcon('join') + (joined ? '分开看看' : '把两篮合起来') + '</button></div>' : '');
    }
    if (t.kind === 'subtract') {
      const removed = state.manip > 0 || state.solved;
      return '<div class="scene"><div class="basket"><div class="group-label">原来有 ' + m.a + ' 颗，要送走 ' + m.b + ' 颗</div><div class="basket-fruit">' + acorns(m.a - m.b) + acorns(m.b, removed ? 'removed' : '') + '</div></div>' + (removed ? '<div class="scene-note">淡色的是送走的，数数留下了多少。</div>' : '') + '</div>' + (!state.solved ? '<div class="control-row"><button class="secondary-button" data-toggle="remove">' + playIcon('take') + (removed ? '放回来看看' : '送给朋友 ' + m.b + ' 颗') + '</button></div>' : '');
    }
    if (t.kind === 'groups') {
      const expanded = state.manip > 0 || state.solved;
      const shown = expanded ? m.groups : m.previousGroups;
      return '<div class="scene"><div class="scene-note"><span class="quantity-a">每篮始终放 ' + m.perGroup + ' 颗</span></div><div class="basket-grid grouped">' + Array.from({ length: shown }, (_, i) => basket(m.perGroup, '第 ' + (i + 1) + ' 篮', i >= m.previousGroups ? 'extra-group' : '')).join('') + (!expanded ? '<div class="basket empty-basket"><span>＋</span><p>再来一篮</p></div>' : '') + '</div><div class="known-fact">已经知道：' + m.perGroup + ' × ' + m.previousGroups + ' = ' + (m.perGroup * m.previousGroups) + '<span> · 再添一篮，就多 ' + m.perGroup + ' 颗</span></div></div>' + (!state.solved ? '<div class="control-row"><button class="secondary-button" data-toggle="group">' + playIcon('basket') + (expanded ? '拿走新的一篮' : '再添一篮，看看变化') + '</button></div>' : '');
    }
    if (t.kind === 'sharing') {
      const bowls = state.solved ? Array(m.groups).fill(m.perGroup) : state.bowls;
      const remaining = m.total - bowls.reduce((a, b) => a + b, 0);
      return '<div class="scene sharing-scene"><div class="supply-row"><span>待分的松果</span><div aria-label="还剩 ' + remaining + ' 颗">' + (remaining ? acorns(remaining) : '<span class="all-shared">分完啦</span>') + '</div></div><div class="share-animals">' + bowls.map((n, i) => '<div class="animal-place"><button class="share-animal" data-bowl="' + i + '" aria-label="给第 ' + (i + 1) + ' 个小伙伴一颗，目前 ' + n + ' 颗" ' + (state.solved || !remaining ? 'disabled' : '') + '><span class="animal-avatar" aria-hidden="true">' + animalSvg(i) + '</span><span class="group-label">小伙伴 ' + (i + 1) + '</span><span class="animal-bowl">' + (n ? acorns(n) : '<span class="slot-dot"></span>') + '</span></button>' + (!state.solved ? '<button class="small-button bowl-return" data-return="' + i + '" aria-label="从第 ' + (i + 1) + ' 个小伙伴取回一颗" ' + (!n ? 'disabled' : '') + '>取回一颗</button>' : '') + '</div>').join('') + '</div><p class="scene-note">点小伙伴分松果，让每一份一样多。</p></div>';
    }
    if (t.kind === 'compare') return '<div class="scene"><div class="compare-baskets">' + [m.a, m.b].map(n => '<button class="basket compare-basket ' + (state.selected === n ? 'selected' : '') + '" data-answer="' + n + '" aria-label="选择 ' + n + ' 颗的篮子" aria-pressed="' + (state.selected === n) + '" ' + (state.solved ? 'disabled' : '') + '><span class="basket-fruit">' + acorns(n) + '</span><strong>' + n + '</strong><span>选这篮</span></button>').join('') + '</div></div>';
    if (t.kind === 'sequence') return '<div class="scene"><div class="sequence-track">' + m.values.map((n, i) => (i ? '<span class="sequence-arrow" aria-hidden="true">→</span>' : '') + '<span class="sequence-tile ' + (n === null ? 'unknown' : '') + '">' + (n === null ? (state.solved ? t.answer : '?') : n) + '</span>').join('') + '</div>' + (state.hints || state.solved ? '<div class="scene-note">每次' + (m.step > 0 ? '增加 ' : '减少 ') + Math.abs(m.step) + '</div>' : '') + '</div>';
    if (t.kind === 'numberline') return '<div class="scene numberline-scene"><div class="jump-caption"><strong>' + m.start + '</strong><span>' + (m.step > 0 ? '往前跳 ' : '往回跳 ') + Math.abs(m.step) + ' 格</span><strong>→ ' + (state.solved ? t.answer : '?') + '</strong></div>' + numberlineSvg(m.start, m.step, state.manip > 0 || state.solved, state.solved) + '</div>' + (!state.solved ? '<div class="control-row"><button class="secondary-button" data-toggle="jump">' + playIcon('jump') + (state.manip ? '回到起点' : '跳一跳，看看落在哪里') + '</button></div>' : '');
    if (t.kind === 'group-total' || t.kind === 'group-count') return '<div class="scene"><div class="scene-note"><span class="quantity-a">每篮 ' + m.perGroup + ' 颗</span></div><div class="basket-grid grouped">' + Array.from({ length: m.groups }, () => basket(m.perGroup, '')).join('') + '</div></div>';
    if (t.kind === 'pack') return '<div class="scene"><div class="scene-note">每 ' + m.perGroup + ' 颗装成一袋</div><div class="basket-grid grouped">' + (state.manip || state.solved ? Array.from({ length: m.groups }, () => basket(m.perGroup, '一袋')).join('') : basket(m.total, '一共有 ' + m.total + ' 颗')) + '</div></div>' + (!state.solved ? '<div class="control-row"><button class="secondary-button" data-toggle="pack">' + playIcon('pack') + (state.manip ? '倒出来再看看' : '每 ' + m.perGroup + ' 颗装一袋') + '</button></div>' : '');
    if (t.kind === 'clock-forward') return '<div class="scene clock-forward-scene"><div class="clock-step"><div class="scene-note">现在</div>' + clockSvg(m.hour, m.minute, false) + '</div><div class="time-jump">＋' + (m.advance === 60 ? '1 小时' : '30 分钟') + '<span aria-hidden="true">→</span></div><div class="clock-step"><div class="scene-note">过一会儿</div>' + (state.solved ? clockSvg(m.targetHour, m.targetMinute, false) : '<div class="clock-face clock-placeholder" aria-label="需要找到过一会儿的时间">?</div>') + '</div></div>';
    if (t.kind === 'clock') return '<div class="scene clock-scene">' + clockSvg(m.hour, m.minute, state.hints) + '<div class="clock-legend"><span><i class="hand-key hour-key"></i>短的是时针</span><span><i class="hand-key minute-key"></i>长的是分针</span></div></div>';
    return '<div class="scene">请为这个章节添加操作场景。</div>';
  }
  function animalSvg(i) {
    const friend = ['fox', 'rabbit', 'bear', 'hedgehog'][i % 4];
    return '<img src="assets/playful/friend-' + friend + '.svg" width="120" height="114" alt="" decoding="async">';
  }
  function clockSvg(hour, minute, hint) {
    const ha = (hour % 12) * 30 + minute / 2, ma = minute * 6;
    const labels = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, a = n * Math.PI / 6;
      return '<text x="' + (150 + Math.sin(a) * 105).toFixed(2) + '" y="' + (150 - Math.cos(a) * 105 + 8).toFixed(2) + '" text-anchor="middle">' + n + '</text>';
    }).join('');
    const ticks = Array.from({ length: 60 }, (_, i) => '<line x1="150" y1="' + (i % 5 ? 24 : 21) + '" x2="150" y2="' + (i % 5 ? 28 : 32) + '" transform="rotate(' + i * 6 + ' 150 150)" stroke="' + (i % 5 ? '#c5cbbd' : '#6d806b') + '" stroke-width="' + (i % 5 ? 1.5 : 3) + '"/>').join('');
    return '<svg class="clock-face" viewBox="0 0 300 300" role="img" aria-label="模拟钟表，观察短时针和长分针"><circle cx="150" cy="150" r="144" fill="#e9c674"/><circle cx="150" cy="150" r="134" fill="#fffdf5"/>' + ticks + '<g fill="#365346" font-size="23" font-family="system-ui,sans-serif" font-weight="700">' + labels + '</g><line class="hour-hand" x1="150" y1="154" x2="150" y2="83" transform="rotate(' + ha + ' 150 150)" stroke="#315d49" stroke-width="11" stroke-linecap="round"/><line class="minute-hand" x1="150" y1="157" x2="150" y2="48" transform="rotate(' + ma + ' 150 150)" stroke="#cb7355" stroke-width="6" stroke-linecap="round"/><circle cx="150" cy="150" r="10" fill="#315d49"/><circle cx="150" cy="150" r="4" fill="#f8edce"/>' + (hint ? '<text x="150" y="207" text-anchor="middle" font-size="13" fill="#6b7c69">先看短针，再看长针</text>' : '') + '</svg>';
  }
  function numberlineSvg(start, step, showJumps, solved, selected = null) {
    const x = n => 30 + n * 30, end = start + step, dir = Math.sign(step);
    const ticks = Array.from({ length: 21 }, (_, n) => '<line x1="' + x(n) + '" y1="86" x2="' + x(n) + '" y2="99" stroke="#597c66" stroke-width="2"/><text x="' + x(n) + '" y="122" text-anchor="middle" fill="#355741" font-size="17">' + (n === end && !solved ? '?' : n) + '</text>').join('');
    const jumps = showJumps ? Array.from({ length: Math.abs(step) }, (_, i) => { const a = x(start + i * dir), b = x(start + (i + 1) * dir); return '<path d="M' + a + ' 82 Q' + (a + b) / 2 + ' 36 ' + b + ' 82" fill="none" stroke="#ca7655" stroke-width="3" marker-end="url(#jump-arrow)"/>'; }).join('') : '';
    return '<svg class="numberline-svg" viewBox="0 0 660 145" role="img" aria-label="数轴从 ' + start + ' 开始，' + (step > 0 ? '向右' : '向左') + '跳 ' + Math.abs(step) + ' 格"><defs><marker id="jump-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ca7655"/></marker></defs><line x1="30" y1="90" x2="630" y2="90" stroke="#597c66" stroke-width="3"/>' + ticks + jumps + (selected !== null ? '<circle cx="' + x(selected) + '" cy="90" r="11" fill="none" stroke="#ca7655" stroke-width="3"/><text x="' + x(selected) + '" y="53" text-anchor="middle" fill="#a75c3e" font-size="16">你选的 ' + selected + '</text>' : '') + '<circle cx="' + x(start) + '" cy="90" r="7" fill="#315d49"/><text x="' + x(start) + '" y="24" text-anchor="middle" fill="#315d49" font-size="17">起点</text></svg>';
  }
  function timeLabel(value) { const h = Math.floor(value / 60), m = value % 60; return h + ':' + String(m).padStart(2, '0'); }
  function displayedAnswer(task) {
    return task.kind.startsWith('clock') ? timeLabel(task.answer) : Core.answerText(task, task.answer);
  }
  function codeAnswerHtml(task) {
    const digitButtons = Array.from({ length: 10 }, (_, digit) => '<button type="button" data-code-digit="' + digit + '">' + digit + '</button>').join('');
    return '<div class="answer-panel code-answer"><label class="answer-label" for="code-input">' + esc(task.answerLabel) + '</label>' +
      '<div class="code-entry"><input id="code-input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="' + task.codeLength + '" aria-describedby="code-help" value="' + esc(state.codeDraft) + '">' +
      '<span id="code-help">按顺序填 ' + task.codeLength + ' 位，开头是 0 也要写。</span></div>' +
      '<div class="number-pad code-pad" aria-label="密码数字键盘">' + digitButtons + '<button type="button" id="code-delete" aria-label="删除最后一位">⌫</button></div>' + answerActions() + '</div>';
  }
  function answerHtml() {
    if (state.solved) return '';
    const t = state.task;
    const custom = globalThis.NumberForestViews.get(t.kind);
    if (custom?.answer) return custom.answer(viewContext()) + answerActions();
    if (t.codeLength) return codeAnswerHtml(t);
    if (t.choices) {
      const choices = t.choices.map(({ value, label }) => {
        const selected = state.selected === value;
        return '<button class="time-choice' + (selected ? ' selected' : '') + '" data-answer="' + value + '" aria-pressed="' + selected + '">' + esc(label) + '</button>';
      }).join('');
      return '<div class="answer-panel"><div class="answer-label">' + esc(t.answerLabel) + '</div><div class="choice-grid practice-choices">' + choices + '</div>' + answerActions() + '</div>';
    }
    if (t.kind === 'compare') return '<div class="answer-panel"><div class="answer-label">' + esc(t.answerLabel) + '</div>' + answerActions() + '</div>';
    if (t.kind.startsWith('clock')) {
      const m = t.kind === 'clock-forward' ? { hour: t.model.targetHour, minute: t.model.targetMinute } : t.model;
      const options = [m.hour * 60, m.hour * 60 + 30, (m.hour % 12 + 1) * 60 + m.minute, ((m.hour + 10) % 12 + 1) * 60 + m.minute].sort((a, b) => a - b);
      return '<div class="answer-panel"><div class="answer-label">' + esc(t.answerLabel || '现在是几点？') + '</div><div class="choice-grid">' + options.map(v => '<button class="time-choice ' + (state.selected === v ? 'selected' : '') + '" data-answer="' + v + '" aria-pressed="' + (state.selected === v) + '">' + timeLabel(v) + '<span>' + Math.floor(v / 60) + (v % 60 ? ' 点半' : ' 点整') + '</span></button>').join('') + '</div>' + answerActions() + '</div>';
    }
    return '<div class="answer-panel"><div class="answer-label">' + (t.answerLabel || (t.kind === 'sharing' ? '每个小伙伴分到几颗？' : t.kind === 'bonds' ? '一共要补几颗？' : t.kind === 'subtract' ? '还剩几颗？' : t.kind === 'groups' ? '再添一篮后一共有几颗？' : '现在一共有几颗？')) + '</div><div class="number-pad">' + Array.from({ length: t.maxAnswer + 1 }, (_, n) => '<button data-answer="' + n + '" class="' + (state.selected === n ? 'selected' : '') + '" aria-pressed="' + (state.selected === n) + '">' + n + '</button>').join('') + '</div>' + answerActions() + '</div>';
  }
  function nextButtonHtml(feedback = false) {
    const final = state.round === ROUND_COUNT - 1;
    const icon = final ? '<path d="m5 12 4 4 10-10"/>' : '<path d="M4 12h16M13 5l7 7-7 7"/>';
    return '<button type="button" class="primary-button advance-button" data-next id="' + (feedback ? 'feedback-next-button' : 'next-button') + '"' + (!feedback && state.feedback ? ' hidden' : '') + '><span class="advance-label">' + (final ? '完成本章' : '下一题') + '</span><span class="advance-icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + icon + '</svg></span></button>';
  }
  function answerActions() { return '<div class="answer-actions"><button class="text-button" id="hint-button">' + (state.hints ? '再看看提示' : '给我一点提示') + '</button><button class="' + (currentOutcome() === 'incorrect' ? 'secondary-button' : 'primary-button') + '" id="check-button" ' + (state.selected === null ? 'disabled' : '') + '>' + (currentOutcome() === 'incorrect' ? '检查订正' : '检查答案') + '</button>' + (currentOutcome() === 'incorrect' ? nextButtonHtml() : '') + '</div>'; }
  function assessmentNote() {
    if (currentOutcome() !== 'incorrect') return '';
    return '<div class="assessment-note" role="note"><span aria-hidden="true">×</span><p><strong>本题记为错题' + (state.solved ? ' · 已订正' : '') + '</strong><small>' + (state.solved ? '这次找对了！首次作答结果仍然保留。' : '可以先订正，也可以看完解释去下一题。订正不会改掉首次记录。') + '</small></p></div>';
  }
  function clearFeedback() {
    state.feedback = ''; state.feedbackSelected = null;
    const next = main.querySelector('.answer-actions [data-next]');
    if (next) next.hidden = false;
  }
  function revealFeedback() {
    const panel = main.querySelector('.answer-feedback');
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  function feedbackHtml() {
    if (!state.feedback) return '';
    const t = state.task;
    const listen = globalThis.NumberForestSpeech?.has(feedbackSpeech(), { character: companionId }) ? '<button class="text-button listen-feedback" id="listen-feedback" aria-label="听小松鼠的鼓励和方法提示">♫ 听小松鼠</button>' : '';
    if (state.solved) {
      const displayAnswer = displayedAnswer(t);
      const title = currentOutcome() === 'incorrect' ? '订正好啦！' : '答对啦！';
      return '<section class="feedback answer-feedback success" tabindex="-1" aria-label="' + title + '"><div class="celebration-scene" aria-hidden="true"><div class="celebration-rays"></div><div class="celebration-stars">' + Array.from({ length: 8 }, (_, i) => '<span style="--i:' + i + '">✦</span>').join('') + '</div><div class="celebration-mascot"><img class="buddy-celebrate" src="' + companionPicture('happy') + '" alt=""></div><span class="celebration-check">✓</span></div><div class="celebration-copy"><h2>' + title + '</h2><div class="answer-reveal"><strong>' + esc(displayAnswer) + '</strong><span>' + esc(t.unit ?? (t.kind.startsWith('clock') ? '' : '颗')) + '</span></div><p>' + esc(state.feedback) + '</p></div><div class="feedback-actions">' + nextButtonHtml(true) + listen + '</div></section>';
    }
    const d = globalThis.NumberForestFeedback.describe(t, state.feedbackSelected, state);
    let visual = '';
    if (d.kind === 'clock') {
      const m = d.model;
      visual = '<div class="clock-feedback-pair"><div class="clock-feedback-item"><span>你选的 ' + esc(m.selectedLabel) + '</span>' + clockSvg(m.selectedHour, m.selectedMinute, false) + '</div><span class="clock-compare-arrow" aria-hidden="true">↔</span><div class="clock-feedback-item"><span>再看这根针</span>' + clockSvg(m.targetHour, m.targetMinute, false).replace('class="clock-face"', 'class="clock-face ' + (m.hourMismatch ? 'focus-hour ' : '') + (m.minuteMismatch ? 'focus-minute' : '') + '"') + '</div></div>';
    } else if (d.kind === 'sharing' && d.direction === 'equal') {
      visual = '<div class="feedback-visual sharing-compare">' + d.model.bowls.map((n, i) => '<div class="mini-bowl ' + (n !== t.model.perGroup ? 'needs-adjustment' : '') + '"><span class="mini-animal">' + animalSvg(i) + '</span><div>' + acorns(n) + '</div><strong>' + n + '</strong><span>' + (n < t.model.perGroup ? '＋' : n > t.model.perGroup ? '−' : '✓') + '</span></div>').join('') + '</div>' + (d.model.remaining > 0 ? '<div class="remaining-hint">还没分完 ' + acorns(d.model.remaining) + '</div>' : '');
    } else if (d.kind === 'numberline') {
      visual = '<div class="feedback-visual">' + numberlineSvg(t.model.start, t.model.step, true, true, state.feedbackSelected) + '</div>';
    } else if (['quantity', 'sharing'].includes(d.kind)) {
      const chosen = state.feedbackSelected, target = t.answer, max = Math.max(chosen, target);
      const unit = d.unit ?? t.unit ?? '颗';
      const dots = (count, isChosen) => Array.from({ length: max }, (_, i) => '<i class="dot ' + (['篮', '袋'].includes(unit) ? 'container-dot ' + (unit === '袋' ? 'bag-dot ' : '') : '') + (i >= count ? 'missing' : isChosen && i >= target ? 'extra' : '') + '" aria-hidden="true"></i>').join('');
      visual = '<div class="feedback-visual quantity-compare" aria-label="刚才选了 ' + chosen + unit + '，可以数数下面这一排"><div class="compare-row"><span class="compare-label">你选的</span><div class="compare-dots">' + dots(chosen, true) + '</div><strong class="compare-number">' + chosen + '</strong></div><div class="compare-row"><span class="compare-label">' + (unit === '篮' ? '数篮子' : unit === '袋' ? '数袋子' : '数一数') + '</span><div class="compare-dots">' + dots(target, false) + '</div><strong class="compare-number">' + target + '</strong></div></div>';
    } else if (d.kind === 'sequence') {
      visual = '<div class="sequence-track">' + t.model.values.map((n, i) => (i ? '<span class="sequence-arrow">' + (t.model.step > 0 ? '+' : '−') + Math.abs(t.model.step) + ' →</span>' : '') + '<span class="sequence-tile ' + (n === null ? 'unknown' : '') + '">' + (n === null ? t.answer : n) + '</span>').join('') + '</div>';
    } else if (d.kind === 'compare') {
      visual = '<div class="feedback-visual quantity-compare"><div class="compare-row"><span class="compare-label">左边</span><div class="compare-dots">' + acorns(t.model.a) + '</div><strong class="compare-number">' + t.model.a + '</strong></div><div class="compare-row"><span class="compare-label">右边</span><div class="compare-dots">' + acorns(t.model.b) + '</div><strong class="compare-number">' + t.model.b + '</strong></div></div>';
    }
    const answer = displayedAnswer(t) + (t.unit || '');
    const explanation = d.kind === 'sharing' && d.direction === 'equal' ? '数字选对了，摆放还没完成。' : '这次没有选对。正确答案是 ' + answer + '。';
    return '<section class="feedback answer-feedback retry" tabindex="-1" aria-label="本题已记为错题，一起看看原因"><div class="feedback-heading"><span aria-hidden="true"><img src="' + companionPicture('thinking') + '" alt=""></span><h2>' + esc(d.title) + '</h2></div><p class="feedback-verdict">' + esc(explanation) + '</p>' + visual + '<p class="feedback-message">' + esc(d.message) + '</p><p class="feedback-record-note">首次结果已记录。可以继续下一题，或在下面换答案订正。</p><div class="feedback-actions">' + nextButtonHtml(true) + listen + '</div></section>';
  }
  function buddyState() {
    if (state.solved) return { mood: 'happy', message: companionId === 'songsong' ? '试出来啦！这个办法真有意思！' : '发现啦！给你一个大大的拥抱！' };
    if (state.feedback || state.hints) return { mood: 'thinking', message: companionId === 'songsong' ? '看一看，再试一试，我陪你找线索！' : '我们一起看看，秘密藏在哪里？' };
    const messages = {
      bonds: '空位在等松果呢，一起补一补！', compare: '哪一边更' + (state.task.model.ask === 'less' ? '少' : '多') + '？我也来数一数！', sequence: '数字排着队，空位里少了谁呀？',
      add: '两篮松果碰个面，会有多少呢？', subtract: '送给朋友后，还有多少留在篮里？', numberline: '准备好了吗？跟着数字跳一跳！',
      groups: '每篮一样多，再添一篮！', 'group-total': '每篮一样多，一篮一篮数！', 'group-count': '数数篮子，一共有几组呢？',
      sharing: '朋友们来野餐啦，每份要一样多哦！', pack: '松果装进小袋子，出发去野餐！',
      clock: '滴答滴答，和我一起找时针！', 'clock-forward': '过一会儿，时针会走到哪里？'
    };
    return { mood: 'idle', message: messages[state.task.kind] || '一起找找藏在森林里的小秘密！' };
  }
  function buddyHtml() {
    const buddy = buddyState();
    return '<div class="buddy-scene" data-mood="' + buddy.mood + '"><div class="companion-title"><span aria-hidden="true">✦</span> ' + companions[companionId].name + ' · 你的探索伙伴</div>' + companionStage(buddy.mood) + '<p class="buddy-speech">' + esc(buddy.message) + '</p><button class="companion-talk" data-companion-talk aria-label="听' + companions[companionId].name + '说话"><span aria-hidden="true">♫</span> <span data-talk-label>听' + companions[companionId].name + '</span></button></div>';
  }
  function buddyResponse(message, mood = 'idle') {
    const buddy = main.querySelector('.buddy-scene');
    if (!buddy) return;
    buddy.dataset.mood = mood;
    if (mood !== 'idle') globalThis.NumberForestCompanion?.react(mood);
    buddy.querySelector('.buddy-speech').textContent = message;
  }
  // Repaint quantities immediately, then animate only the changed object.
  // Focus stays on the same control so repeated keyboard/touch play is stable.
  function renderAfterPlay(controlSelector, arrivalSelector, message) {
    renderGame();
    let control = main.querySelector(controlSelector);
    if (control?.disabled) {
      control = control.closest('.animal-place, .control-row')?.querySelector('button:not(:disabled)') || main.querySelector('[data-answer]:not(:disabled)');
    }
    control?.focus({ preventScroll: true });
    main.querySelector('.scene')?.classList.add('is-playing');
    if (arrivalSelector) main.querySelector(arrivalSelector)?.classList.add('playful-arrival');
    buddyResponse(message);
    main.querySelector('.buddy-scene')?.classList.add('is-reacting');
  }
  function formulaHtml(task, solved, final = false, reference = false) {
    const formula = globalThis.NumberForestFormulas?.describe(task, { solved, selected: solved ? null : state.selected });
    if (!formula || !formula.rows.length) return '';
    const preview = !solved && formula.rows.some(row => row.tokens.some(token => token.preview));
    const retry = preview && state.feedbackSelected === state.selected && !!state.feedback;
    const status = reference ? 'reference' : solved ? 'solved' : retry ? 'retry' : preview ? 'preview' : 'empty';
    const heading = reference ? '最后一题的正确关系 · 参考' : final ? '最后一题，你发现了' : retry ? '看看哪里需要改一改' : preview ? (task.kind === 'compare' ? '这是试选，还没检查' : '这是试填，还没检查') : formula.title;
    const roles = new Set(['a', 'b', 'result', 'operator', 'neutral']);
    const shortLabels = { '已有的颗数': '已有几颗', '还要补几颗': '还补几颗', '需要的颗数': '需要几颗', '原来的颗数': '原来几颗', '添来的颗数': '添来几颗', '拿走的颗数': '拿走几颗', '跳过的格数': '跳了几格', '添完有几篮': '现在几篮', '新一篮的颗数': '新来几颗', '一篮的颗数': '一篮几颗', '分给几个人': '几个伙伴', '一共几个人': '几个伙伴', '左篮的颗数': '左篮几颗', '右篮的颗数': '右篮几颗', '队列里的数': '已知的数', '空位里的数': '空位的数' };
    const rows = formula.rows.map((row, index) => {
      const tokens = row.tokens.map(token => {
        const role = roles.has(token.role) ? token.role : 'neutral';
        const questioning = preview && token.role === 'operator' && token.text === '=';
        return '<span class="formula-token formula-' + role + (token.unknown ? ' is-unknown' : '') + (token.preview ? ' is-preview' : '') + (questioning ? ' is-questioning' : '') + '"' + (questioning ? ' aria-label="等于这个数吗？还没有确认"' : '') + '><strong>' + esc(token.text) + '</strong>' + (token.preview ? '<span class="formula-draft-tag">' + (retry ? '待订正' : '待检查') + '</span>' : '') + (questioning ? '<span class="formula-question-mark" aria-hidden="true">?</span>' : '') + (token.label ? '<span class="formula-label">' + esc(shortLabels[token.label] || token.label) + '</span>' : '') + '</span>';
      }).join('');
      return '<div class="formula-row ' + (index ? 'formula-secondary' : 'formula-primary') + '">' + (row.caption ? '<p class="formula-caption">' + esc(row.caption) + '</p>' : '') + '<div class="formula-tokens">' + tokens + '</div></div>';
    });
    const more = rows.length > 1 ? '<details class="formula-more"><summary>换个写法，看看联系</summary>' + rows.slice(1).join('') + '</details>' : '';
    return '<section class="formula-card' + (task.practice ? ' formula-practice' : '') + (solved && !reference ? ' is-solved' : '') + (final ? ' formula-finale' : '') + '" data-kind="' + esc(task.kind) + '" data-state="' + status + '" aria-label="' + esc((final ? '最后一题的数学关系' : formula.title) + (preview ? '，' + heading : '')) + '"><h2><span class="formula-mark" aria-hidden="true">' + (reference ? '▤' : solved ? '✓' : retry ? '↺' : preview ? '?' : '✦') + '</span>' + esc(heading) + '</h2>' + rows[0] + (task.kind === 'compare' ? '<p class="formula-note">选松果更' + (task.model.ask === 'less' ? '少' : '多') + '的一篮</p>' : '') + more + '</section>';
  }
  function refreshFormula() {
    const previous = main.querySelector('.mission-bridge .formula-card');
    if (!previous) return;
    const expanded = previous.querySelector('.formula-more')?.open;
    previous.outerHTML = formulaHtml(state.task, state.solved);
    const next = main.querySelector('.mission-bridge .formula-card');
    if (expanded && next?.querySelector('.formula-more')) next.querySelector('.formula-more').open = true;
  }
  function renderGame(entering = false) {
    globalThis.NumberForestStoryInteractions?.stop();
    const tipOpen = !entering && main.querySelector('.guide-tip')?.open;
    const formulaOpen = !entering && main.querySelector('.formula-more')?.open;
    main.dataset.screen = 'game'; main.dataset.chapter = state.chapter.id; main.dataset.outcome = currentOutcome() || 'empty'; main.dataset.motion = entering ? 'enter' : 'respond';
    globalThis.NumberForestEffects?.clear();
    const t = state.task, c = state.chapter;
    main.innerHTML = '<div class="game-topbar"><button class="back-button" id="back-button">← 森林地图</button><div class="chapter-label"><img src="' + chapterPicture(c.id) + '" width="48" height="40" alt=""><span>' + esc(c.title) + '</span></div><div class="round-dots" aria-label="第 ' + (state.round + 1) + ' 个任务，共 ' + ROUND_COUNT + ' 个">' + state.outcomes.map((outcome, i) => '<span class="' + (outcome === 'correct' ? 'done' : outcome === 'incorrect' ? 'incorrect' : outcome === 'legacy' ? 'legacy' : i === state.round ? 'current' : '') + '" aria-label="第 ' + (i + 1) + ' 题：' + (outcome === 'correct' ? '首答正确' : outcome === 'incorrect' ? '首答错误' : outcome === 'legacy' ? '旧版已完成，未评分' : '未作答') + '"' + (i === state.round ? ' aria-current="step"' : '') + '>' + (outcome === 'correct' ? '✓' : outcome === 'incorrect' ? '×' : i + 1) + '</span>').join('') + '</div></div>' +
      '<div class="game-layout"><section class="play-panel"><div class="mission-bridge"><div class="mission-heading"><div class="eyebrow mission-kicker">小发现 ' + String(state.round + 1).padStart(2, '0') + ' / 10' + (canReadTask(t) ? ' <button class="read-button" id="read-button" aria-label="朗读题目">♫ 听题目</button>' : '') + '</div><h1>' + esc(t.prompt) + '</h1><p>' + esc(t.instruction || '可以先摆一摆，再选出你的答案。') + '</p></div>' + formulaHtml(t, state.solved) + '</div>' + assessmentNote() + (state.solved ? feedbackHtml() : '') + sceneHtml() + (!state.solved ? feedbackHtml() : '') + (state.solved ? '<div class="relationship-card"><div class="eyebrow">原来它们是一家人</div><div class="equation-strip">' + t.relations.map(r => '<span class="equation">' + esc(r) + '</span>').join('') + '</div></div>' : answerHtml()) + '</section><aside class="guide-panel" aria-label="小松鼠陪你探索">' + buddyHtml() + (state.hints && !state.solved ? '<div class="hint-box"><strong>一起想一想</strong><p>' + esc(t.hint) + '</p></div>' : '') + '<details class="guide-tip"><summary class="guide-heading">给爸爸妈妈的小提示</summary><p class="tip-copy">' + chapterTip(c.id) + '</p></details><div class="guide-footnote">可以数，可以摆，<br>慢慢来，我陪你！</div></aside></div>';
    if (tipOpen) main.querySelector('.guide-tip').open = true;
    if (formulaOpen && main.querySelector('.formula-more')) main.querySelector('.formula-more').open = true;
    bindGame();
    main.querySelectorAll('.animal-avatar img').forEach(image => image.addEventListener('error', () => { image.src = 'assets/playful/buddy-thinking.svg#still'; }, { once: true }));
    main.querySelectorAll('.buddy-celebrate, .feedback-heading img').forEach(image => image.addEventListener('error', () => { image.src = 'assets/playful/buddy.svg#still'; }, { once: true }));
    globalThis.NumberForestStoryInteractions?.mount(main);
    mountCompanion('game');
    resumeTime(); persistSession();
    if (state.sound) {
      if (canReadTask(t)) globalThis.NumberForestSpeech?.prepareParts(questionParts(t), { character: companionId });
      globalThis.NumberForestSpeech?.prepareParts(hintParts(t, true), { character: companionId });
    }
  }
  function chapterTip(id) {
    return ({ bonds: '一个数可以分成两部分。知道全部和一部分，就能找出另一部分。', arithmetic: '加法把两部分合起来；减法看拿走后还剩多少。同一篮松果，能帮我们发现加法和减法的联系。', groups: '每一篮都一样多。再添一篮，增加的就是这一篮的数量。', sharing: '平均分，就是每个小伙伴分到的一样多。分完以后，再合起来看看。', clock: '短短的时针告诉我们几点，长长的分针告诉我们过了多少分钟。时针也会慢慢往前走。', decimal: '先把同样大的一整条分成十等份。数数涂了几份，再读成零点几。', negative: '让孩子在数轴上先找到零。往左越走越小，往右越走越大。', parity: '用两两配对解释单数和双数。做密码时，每一位都先看原来的数字。', 'negative-operations': '先分清运算符和负号。加负数是添入负卡。减负数是取走负卡，不够取时先补零对，每对一正一负代表零。' })[id] || '试试看，你能发现什么？';
  }
  function bindGame() {
    document.getElementById('back-button').onclick = home;
    const read = document.getElementById('read-button');
    if (read) read.onclick = () => { state.sound = true; updateSound(); speakQuestion(state.task); };
    bindCodeInput();
    main.querySelectorAll('[data-answer]').forEach(b => b.onclick = () => {
      state.selected = Number(b.dataset.answer); clearFeedback(); main.querySelector('.answer-feedback')?.remove();
      main.querySelectorAll('[data-answer]').forEach(el => { const on = el === b; el.classList.toggle('selected', on); el.setAttribute('aria-pressed', String(on)); });
      document.getElementById('check-button').disabled = false;
      refreshFormula();
      b.classList.remove('is-tapped');
      void b.offsetWidth;
      b.classList.add('is-tapped');
      buddyResponse('这是你选的数，检查后才知道对不对。');
      announce('这是试填，还没检查。点检查答案，一起检查。');
      persistSession();
    });
    main.querySelectorAll('[data-manip]').forEach(b => b.onclick = () => {
      const delta = Number(b.dataset.manip);
      state.manip = Math.max(0, Math.min(state.task.answer, state.manip + delta)); state.changed = true; clearFeedback();
      const filled = state.task.model.visible + state.manip;
      renderAfterPlay('[data-manip="' + delta + '"]', delta > 0 ? '.nut-slot:nth-child(' + filled + ') .acorn' : null, delta > 0 ? '又放进一颗！空位变少啦。' : '取回来啦，再摆一摆也可以！');
    });
    main.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => {
      const action = b.dataset.toggle;
      state.manip = state.manip ? 0 : 1; state.changed = true; clearFeedback();
      const targets = { join: '.scene .basket', group: '.scene .extra-group', jump: '.numberline-svg', pack: '.scene .basket' };
      renderAfterPlay('[data-toggle="' + action + '"]', state.manip ? targets[action] : null, state.manip ? '变一变，数量有什么新发现？' : '回到刚才，再看看它们的关系！');
    });
    main.querySelectorAll('[data-bowl]').forEach(b => b.onclick = () => {
      if (state.bowls.reduce((a, v) => a + v, 0) < state.task.model.total) {
        const i = Number(b.dataset.bowl);
        state.bowls[i]++; state.changed = true; clearFeedback();
        renderAfterPlay('[data-bowl="' + i + '"]', '[data-bowl="' + i + '"] .animal-avatar', '朋友收到啦！看看每份一样多了吗？');
      }
    });
    main.querySelectorAll('[data-return]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.return); state.bowls[i] = Math.max(0, state.bowls[i] - 1); clearFeedback();
      renderAfterPlay('[data-return="' + i + '"]', null, '拿回来再分分，让每个朋友都一样多。');
    });
    const hint = document.getElementById('hint-button');
    if (hint) hint.onclick = () => {
      state.hints = true;
      if (state.task.kind === 'negative-operation') delete state.custom.stage;
      renderGame(); announce(state.task.hint);
      speakParts(hintParts(state.task, true));
      const box = main.querySelector('.hint-box');
      if (window.innerWidth < 800) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const listen = document.getElementById('listen-feedback'); if (listen) listen.onclick = () => { state.sound = true; updateSound(); speakFeedback(); };
    const check = document.getElementById('check-button'); if (check) check.onclick = checkAnswer;
    main.querySelectorAll('[data-next]').forEach(button => button.onclick = advanceTask);
    globalThis.NumberForestViews.get(state.task.kind)?.bind?.(main, viewContext());
  }
  function bindCodeInput() {
    const input = document.getElementById('code-input');
    if (!input) return;
    const length = state.task.codeLength;
    const check = document.getElementById('check-button');
    function setDraft(draft) {
      const next = draft.normalize('NFKC').replace(/[^0-9]/g, '').slice(0, length);
      if (input.value !== next) input.value = next;
      if (next === state.codeDraft) return;
      state.codeDraft = next;
      state.selected = next.length === length ? Number(next) : null;
      clearFeedback();
      main.querySelector('.answer-feedback')?.remove();
      check.disabled = state.selected === null;
      refreshFormula();
      if (!check.disabled) {
        buddyResponse('密码填好啦，点检查答案一起核对。');
        announce('密码已填满，还没检查。');
      }
      persistSession();
    }
    input.addEventListener('input', event => { if (!event.isComposing) setDraft(input.value); });
    input.addEventListener('compositionend', () => setDraft(input.value));
    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat && !check.disabled) check.click();
    });
    main.querySelectorAll('[data-code-digit]').forEach(button => {
      button.onclick = () => setDraft(state.codeDraft + button.dataset.codeDigit);
    });
    document.getElementById('code-delete').onclick = () => setDraft(state.codeDraft.slice(0, -1));
  }
  function viewContext() {
    return { task: state.task, solved: state.solved, checked: !!currentOutcome(), hinted: state.hints, local: state.custom,
      escape: esc, acorns, update(patch) { Object.assign(state.custom, patch); renderGame(); },
      explain(patch) { state.hints = true; Object.assign(state.custom, patch); renderGame(); announce(state.task.kind.startsWith('remainder-') ? '一袋一袋装好，再看看剩下的松果。' : '一步一步看看，这些卡代表的数怎么变。'); },
      announce };
  }
  function advanceTask() {
    if (!currentOutcome() || state.screen !== 'game') return;
    stopVoice(); pauseTime();
    if (state.round === ROUND_COUNT - 1) finish();
    else { state.round++; nextTask(); }
    focusMain();
  }
  function checkAnswer() {
    if (state.selected === null || state.solved || state.screen !== 'game') return;
    const diagnosis = globalThis.NumberForestFeedback.describe(state.task, state.selected, state);
    if (diagnosis.kind === 'input') return;
    if (state.task.kind === 'negative-operation') {
      state.custom.stage = globalThis.NumberForestViews.get(state.task.kind).maxStage;
    }
    state.attempts++;
    state.feedbackSelected = state.selected;
    const assessment = Assessment.submit(state.outcomes, state.round, diagnosis.correct);
    state.outcomes = assessment.outcomes;
    const r = chapterRecord();
    if (assessment.first) {
      pauseTime(); state.completed++; r.completed++;
      if (diagnosis.correct) r.firstCorrect++; else r.incorrect++;
    } else r.retries++;
    if (!diagnosis.correct) {
      state.feedback = diagnosis.message;
      renderGame(); revealFeedback(); announce('本题已记为错题。' + state.feedback); speakFeedback(); return;
    }
    pauseTime(); state.solved = true;
    const independent = assessment.first && !state.hints;
    if (independent) { state.independent++; r.independent++; } else r.assisted++;
    if (assessment.outcome === 'incorrect') r.corrected++;
    state.feedback = state.task.success || '你发现了这些数之间的关系！';
    if (state.round === ROUND_COUNT - 1) {
      finish(); focusMain(); announce('完成十个任务，首次作答结果已经保留，获得' + badgeName(state.chapter.id) + '徽章。');
      speak(characterText('complete') || (state.task.practice ? feedbackSpeech() : '答对啦！这趟探索完成了。看看你的' + badgeName(state.chapter.id) + '徽章！')); return;
    }
    renderGame(); revealFeedback(); globalThis.NumberForestEffects?.celebrate(main.querySelector('.answer-feedback.success')); announce((assessment.outcome === 'incorrect' ? '订正好啦，首次错误记录保留。' : '答对啦！') + state.feedback); speakFeedback();
  }
  function finish() {
    if (state.screen === 'result' || Assessment.summarize(state.outcomes).answered !== ROUND_COUNT) return;
    globalThis.NumberForestCompanion?.stop();
    globalThis.NumberForestStoryInteractions?.stop();
    globalThis.NumberForestEffects?.clear();
    stopVoice(); pauseTime(); state.screen = 'result'; main.dataset.screen = 'result'; main.dataset.motion = 'enter';
    const r = chapterRecord();
    const score = Assessment.summarize(state.outcomes);
    const firstBadge = !r.sessions;
    r.sessions++; r.timingRounds = ROUND_COUNT; r.timingMode = 'first-answer';
    if (state.timingMode === 'first-answer') { r.lastMs = elapsedMs; r.bestMs = r.bestMs ? Math.min(r.bestMs, elapsedMs) : elapsedMs; }
    else { r.legacyTenLastMs = elapsedMs; r.legacyTenBestMs = r.legacyTenBestMs ? Math.min(r.legacyTenBestMs, elapsedMs) : elapsedMs; }
    pendingResult = true;
    persistSession();
    const id = state.chapter.id;
    main.innerHTML = '<section class="result-panel badge-result"><section class="badge-reveal is-loading" aria-label="获得' + esc(badgeName(id)) + '徽章"><p class="eyebrow">' + (firstBadge ? '探索完成 · 点亮专属徽章' : '再次完成 · 你的徽章闪闪发光') + '</p><div class="badge-stage"><div class="badge-beams" aria-hidden="true"></div><div class="badge-orbits" aria-hidden="true"><i></i><i></i></div><div class="badge-charge" aria-hidden="true"></div><div class="badge-shockwave" aria-hidden="true"></div><div class="badge-floor" aria-hidden="true"></div><div class="badge-aura" aria-hidden="true"></div><div class="badge-stars" aria-hidden="true">' + Array.from({ length: 12 }, () => '<span>✦</span>').join('') + '</div><span class="badge-fallback" aria-hidden="true">✦</span><div class="badge-coin"><div class="badge-edge" aria-hidden="true"></div><div class="badge-face badge-front"><img src="' + badgeImage(id) + '" alt="' + esc(badgeName(id)) + '徽章"></div><div class="badge-face badge-back" aria-hidden="true"><img src="' + badgeImage('reverse') + '" alt=""></div></div></div><h1 class="badge-title">' + esc(badgeName(id)) + '</h1><p class="badge-description">' + esc(state.chapter.title) + '的 10 个任务，全部完成！<br>' + (firstBadge ? '这枚徽章已经放进你的森林收藏。' : '同一枚徽章，记住又一次新的发现。') + '</p></section><div class="result-actions"><button class="primary-button" id="result-home">看看我的徽章 →</button><button class="secondary-button" id="replay">再探索一次</button></div>' + resultScoreHtml(score) + formulaHtml(state.task, true, true, !state.solved) + '<div class="stat-row"><div class="stat-item"><strong>10</strong><span>次小发现</span></div><div class="stat-item"><strong>' + Object.values(records).filter(row => row.sessions > 0).length + '</strong><span>枚森林徽章</span></div><div class="stat-item"><strong class="time-stat">' + formatTime(elapsedMs) + '</strong><span>' + (state.timingMode === 'first-answer' ? '这趟首答用时' : '含旧进度的练习用时') + '</span></div></div><details class="last-discovery"><summary>再看看最后一题的发现</summary><p>' + esc(state.feedback) + '</p><div class="equation-strip">' + state.task.relations.map(rel => '<span class="equation">' + esc(rel) + '</span>').join('') + '</div></details><div class="offline-idea"><strong>离开屏幕，也能玩</strong><p>' + offlineIdea(id) + '</p></div><p class="result-note">今天也可以到这里，明天再来。</p></section>';
    document.getElementById('result-home').onclick = home;
    document.getElementById('replay').onclick = () => start(id);
    revealBadge(main.querySelector('.badge-reveal'));
  }
  function resultScoreHtml(score) {
    return '<section class="result-score" aria-label="这趟首次作答结果"><h2>这趟首次作答</h2><div class="score-correct"><strong>' + score.correct + '</strong><span>题首答正确</span></div><div class="score-incorrect"><strong>' + score.incorrect + '</strong><span>题首答错误</span></div>' + (score.legacy ? '<p class="score-legacy">另有 ' + score.legacy + ' 题为旧版已完成，首答结果未知，不计入本次评分。</p>' : '') + '<p>按每题第一次检查的结果记录，订正不会把错题变成首答正确。</p></section>';
  }
  function revealBadge(reveal) {
    // Start the entire reveal from one clock, after the actual DOM images decode.
    // A small gold medal is visible immediately, including a failed-image case.
    const pictures = [...reveal.querySelectorAll('.badge-face img')];
    const loaded = pictures.map(image => image.decode ? image.decode() : new Promise((resolve, reject) => {
      if (image.complete) return image.naturalWidth ? resolve() : reject();
      image.onload = resolve; image.onerror = reject;
    }));
    Promise.all(loaded).then(() => {
      if (!reveal.isConnected || state.screen !== 'result') return;
      requestAnimationFrame(() => {
        if (!reveal.isConnected || state.screen !== 'result') return;
        reveal.classList.remove('is-loading');
        reveal.dataset.artReady = 'true';
        if (document.hidden || reveal.classList.contains('is-settled') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
          reveal.classList.add('is-settled');
        } else {
          reveal.classList.add('is-animating');
          globalThis.NumberForestEffects?.celebrate(reveal.querySelector('.badge-stage'), { finale: true });
        }
      });
    }).catch(() => {
      if (!reveal.isConnected) return;
      reveal.classList.add('is-fallback', 'is-settled');
      reveal.dataset.artReady = 'fallback';
    });
  }
  function offlineIdea(id) {
    return ({ remainder: '拿出一些积木，每盒放三块。装满几盒以后，还剩几块？试着再添一块，看看能不能再装满一盒。', bonds: '拿出 7 块积木，藏起一部分。看看外面的，猜猜里面有多少。', arithmetic: '用餐时摆好几只勺子，再拿走两只，一起想想还剩几只。', groups: '摆 3 排积木，每排 3 块。再添一排，多了几块？总共呢？', sharing: '把 6 块积木平均分给 3 个玩偶，再把它们合起来。', clock: '找一面家里的钟，看看现在的时针在两个数字之间的哪里。', decimal: '画一条分成 10 格的纸带，涂几格，再说说涂了零点几。', negative: '在纸上标出 0，左右各走几步，给每一个位置写上数。', parity: '摆两排纽扣，先看看能不能配成对。再给家人出一道逐位变数字的密码。', 'negative-operations': '用两种颜色的纸片写 +1 和 −1，一正一负配成零对，再试试添入或拿走负卡。' })[id] || '找一些身边的物品，把今天发现的数量关系再摆一遍。';
  }
  function parent() {
    globalThis.NumberForestStoryInteractions?.stop();
    globalThis.NumberForestCompanion?.stop();
    globalThis.NumberForestEffects?.clear();
    stopVoice(); pauseTime(); persistSession(true); state.screen = 'parent'; main.dataset.screen = 'parent'; main.dataset.motion = 'enter';
    main.innerHTML = '<section class="parent-panel"><div class="parent-head"><div><div class="eyebrow">观察，比排名更有帮助</div><h1>家长小记</h1><p>这些记录描述练习经历，不代表已经掌握。可以在生活中换个情境，再观察一次。</p></div><button class="back-button" id="parent-back">← 回到森林</button></div><div class="record-grid">' + Core.chapters.map(c => { const r = records[c.id] || { completed: 0, firstCorrect: 0, incorrect: 0, corrected: 0, sessions: 0 }; const graded = r.firstCorrect + r.incorrect; const legacy = Math.max(0, r.completed - graded); return '<article class="record-card"><div class="chapter-icon"><img src="' + chapterPicture(c.id) + '" width="64" height="52" alt=""></div><h2>' + esc(c.title) + '</h2><p>' + esc(c.subtitle) + '</p><dl><div><dt>首答正确</dt><dd data-record="correct">' + r.firstCorrect + '</dd></div><div><dt>首答错误</dt><dd data-record="incorrect">' + r.incorrect + '</dd></div><div><dt>错题中已订正</dt><dd data-record="corrected">' + r.corrected + '</dd></div><div><dt>首次正确率</dt><dd>' + (graded ? Math.round(r.firstCorrect / graded * 100) + '%' : '—') + '</dd></div>' + (legacy ? '<div><dt>旧版已完成 · 未评分</dt><dd>' + legacy + '</dd></div>' : '') + '<div><dt>完整探索</dt><dd>' + r.sessions + ' 次</dd></div></dl></article>'; }).join('') + '</div><div class="parent-explainer"><strong>怎么看这些数字？</strong><p>第一次点击“检查答案”后就保留结果，订正不会抹掉错题；点过提示但首次提交正确，仍记为首答正确。平均分时，开始摆放后尚未分完或不均分也计为未通过，画面会说明是操作还未完成。旧版记录无法推算首答对错，因此单独保留，不计入正确率。这些数字不等于脱离实物的口算能力。</p><p>所有记录只保存在当前浏览器，换设备不会同步。' + (storageAvailable ? '清除浏览器数据也会清除记录。' : '当前浏览器无法保存记录，这次浏览结束后记录可能丢失。') + '</p></div><div class="settings-row"><button class="text-button" id="reset-records">重置通关记录</button><span>不影响任何章节的使用</span></div></section>';
    document.getElementById('parent-back').onclick = home;
    main.querySelectorAll('.record-card').forEach((card, i) => {
      const r = records[Core.chapters[i].id];
      if (r?.legacyBestMs) card.querySelector('dl').insertAdjacentHTML('beforeend', '<div><dt>旧版 5 题最快记录</dt><dd>' + formatTime(r.legacyBestMs) + '</dd></div>');
      if (r?.legacyTenBestMs) card.querySelector('dl').insertAdjacentHTML('beforeend', '<div><dt>旧版 10 题练习最快</dt><dd>' + formatTime(r.legacyTenBestMs) + '</dd></div>');
      card.querySelector('dl').insertAdjacentHTML('beforeend', '<div><dt>首答最快 · 10 题</dt><dd>' + (r?.bestMs ? formatTime(r.bestMs) : '还没完成一趟') + '</dd></div><div><dt>最近一趟首答用时</dt><dd>' + (r?.lastMs ? formatTime(r.lastMs) : '—') + '</dd></div>');
    });
    main.querySelector('.parent-explainer').insertAdjacentHTML('beforeend', '<p>“首答用时”累计每题第一次检查前的前台时间，包含读题、思考、摆放和主动查看提示；检查后的讲解、订正、地图和后台时间不计。旧版直到答对的用时另行保留，不与新记录比较。随机题目难度不同，用时不能单独当作口算速度。</p>');
    document.getElementById('reset-records').onclick = resetRecords;
    focusMain();
  }
  function resetRecords() {
    if (!window.confirm('确定清除当前用户的全部数学徽章、练习进度和用时记录吗？')) return;
    const previous = Learners.get(RESET_KEY, null);
    try {
      // A single generation switch makes every old row invisible together, even
      // if storage becomes full or another tab has a stale draft open.
      Learners.set(RESET_KEY, { id: Date.now().toString(36) + Math.random().toString(36).slice(2), skipLegacy: !!(previous?.skipLegacy || Learners.get('math.legacy', null)) });
    } catch (_) { announce('没有完成清除，请检查本地存储后重试。'); return; }
    // Old rows are inaccessible after the switch. Remove them for compact backups.
    for (const c of Core.chapters) {
      try { Learners.remove(courseKey(c.id, previous?.id)); } catch (_) { /* Old generation remains hidden. */ }
    }
    const nextScreen = state.screen;
    pendingResult = false;
    state.screen = 'home';
    loadLessons();
    if (nextScreen === 'parent') parent(); else renderHome();
    announce('当前用户的数学记录已清除。');
  }
  window.addEventListener('storage', event => {
    if (!owner || Learners.current()?.id !== owner || event.key !== Learners.storageKey(RESET_KEY)) return;
    pauseTime(); stopVoice(); pendingResult = false;
    state.screen = 'home';
    loadLessons();
    renderHome(); focusMain(); announce('另一页已清除当前用户的数学记录。');
  });
  function setSound(enabled) {
    state.sound = !!enabled;
    updateSound();
    if (!state.sound && owner) stopVoice();
  }
  function updateSound() {
    const b = document.getElementById('sound-button');
    if (b) { b.textContent = state.sound ? '朗读：开' : '朗读：关'; b.setAttribute('aria-pressed', String(state.sound)); }
  }
  function updateSpeechLabels() {
    const value = lastSpeech.status;
    const isCharacter = lastSpeech.channel === 'character';
    const name = companions[companionId].name;
    main.querySelectorAll('[data-talk-label]').forEach(label => { label.textContent = isCharacter && value === 'loading' ? '准备声音…' : isCharacter && value === 'playing' ? name + '在说话' : '听' + name; });
    const read = document.getElementById('read-button');
    if (read) {
      const status = isCharacter ? 'idle' : value;
      read.textContent = status === 'loading' ? '♫ 准备声音…' : status === 'playing' ? '♫ 正在朗读' : status === 'unavailable' ? '♫ 再听一次' : '♫ 听题目';
      read.setAttribute('aria-busy', String(status === 'loading'));
    }
  }
  window.addEventListener('numberforest:speech', event => {
    if (!owner) return;
    lastSpeech = event.detail;
    updateSpeechLabels();
    if (lastSpeech.status === 'unavailable') announce('这段语音暂时无法播放，可以再点一次，或者请家长一起读题。');
  });
  function leave() {
    if (!owner) return;
    pauseTime(); stopVoice();
    try { persistSession(true); }
    catch (error) { resumeTime(); throw error; }
    discard();
  }
  function discard() {
    pauseTime(); stopVoice();
    pendingResult = false;
    globalThis.NumberForestCompanion?.stop();
    globalThis.NumberForestStoryInteractions?.stop();
    globalThis.NumberForestEffects?.clear();
    state.screen = 'inactive';
    state.chapter = state.task = null;
    elapsedMs = 0;
    owner = null;
  }
  function open(id) {
    leave();
    const user = Learners.current();
    if (!user) throw new Error('请先创建或选择用户。');
    if (id && !Core.getChapter(id)) throw new Error('找不到这节数学课。');
    loadLessons();
    owner = user.id;
    state.screen = 'home';
    storageAvailable = true;
    homeFilter = 'all'; homeQuery = '';
    if (id) resumeOrStart(id); else { renderHome(); focusMain(); }
  }
  globalThis.ForestMath = Object.freeze({
    open, leave, discard, recent,
    pause() { if (owner) { pauseTime(); stopVoice(); } },
    resume() { if (owner) resumeTime(); },
    lastLesson: () => recent()?.chapterId || null,
    record(id) {
      if (!Learners.current() || !Core.getChapter(id)) return null;
      const reset = Learners.get(RESET_KEY, null);
      return readLesson(id, !reset?.skipLegacy && Learners.get('math.legacy', null), reset).record;
    },
    parent() { if (!owner) open(); parent(); },
    setSound, soundEnabled: () => state.sound
  });
  document.addEventListener('visibilitychange', () => { if (!owner) return; if (document.hidden) { pauseTime(); persistSession(); stopVoice(); main.querySelector('.badge-reveal')?.classList.add('is-settled'); } else resumeTime(); });
  window.addEventListener('pagehide', () => { if (!owner) return; pauseTime(); persistSession(); });
  window.addEventListener('pageshow', () => { if (owner) resumeTime(); });
  setInterval(persistSession, 15000);
  document.addEventListener('keydown', e => {
    if (!owner || document.querySelector('dialog[open]') || state.screen !== 'game' || e.altKey || e.ctrlKey || e.metaKey || ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (state.solved || (currentOutcome() && state.feedback)) main.querySelector('[data-next]')?.click(); else checkAnswer(); }
  });
})();
