(function (root) {
  'use strict';

  const media = 'assets/languages/';
  const letters = ['A', 'B', 'C', 'D'];
  const characters = ['日', '月', '山', '水'];
  const pictures = {
    日: { id: 'ri', image: 'sun', label: '太阳' },
    月: { id: 'yue', image: 'moon', label: '月亮' },
    山: { id: 'shan', image: 'mountain', label: '山峰' },
    水: { id: 'shui', image: 'water', label: '水滴' }
  };
  const lessons = {
    chinese: { id: 'hanzi-sun-moon', area: '汉字绿洲', subject: '语文', title: '认识日月山水',
      keywords: ['识字', '汉字', '听音', '日', '月', '山', '水'], items: characters, cover: 'oasis', badge: '绿洲识字章', icon: '☀', companions: [
        { id: 'shasha', name: '沙沙', about: '爱画画的廓狐', hint: '看看笔画，再看看图。' },
        { id: 'momo', name: '墨墨', about: '爱讲故事的小龟', hint: '想一想，这个字在故事里指什么？' }
      ] },
    english: { id: 'alphabet-a-d', area: '字母海湾', subject: '英语', title: '认识 A–D 大小写',
      keywords: ['字母', '大小写', '英文', '配对', 'ABCD', 'alphabet'], items: letters, cover: 'bay', badge: '海湾字母章', icon: '★', companions: [
        { id: 'paopao', name: '泡泡', about: '爱收集声音的海獭', hint: '听清字母的名字，再看看形状。' },
        { id: 'fanfan', name: '帆帆', about: '爱送信的海鹦', hint: '试着给字母找它的大小写伙伴。' }
      ] }
  };
  const directions = {
    'listen-char': '听一听，找到你听到的汉字。',
    'pick-picture': '哪幅图和这个字是一对？',
    'listen-upper': '听字母的名字，找到它的大写。',
    'listen-lower': '听字母的名字，找到它的小写。',
    'match-upper': '给这个小写字母找大写伙伴。',
    'match-lower': '给这个大写字母找小写伙伴。',
    'pick-sun': '天亮了。给升起的太阳找到字牌。',
    'pick-moon': '天黑了。给弯弯的月亮找到字牌。',
    'pick-mountain': '小河旁边，哪张字牌表示高高的山峰？',
    'pick-water': '山脚下，哪张字牌表示流动的河水？'
  };
  const contexts = { 日: 'daybreak', 月: 'nightfall', 山: 'valley', 水: 'valley' };
  const meaning = { 日: '日，在这里表示太阳。', 月: '月，在这里表示月亮。', 山: '山，指高高的山峰。', 水: '水，小河里流动着水。' };

  function shuffle(array, random) {
    const result = array.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const at = Math.floor(random() * (i + 1));
      [result[i], result[at]] = [result[at], result[i]];
    }
    return result;
  }
  function tasksFor(subject, random = Math.random) {
    const en = subject === 'english';
    const choices = lessons[subject].items;
    let templates;
    if (en) {
      const mixed = shuffle(letters, random);
      templates = [['listen-upper','A'], ['match-lower','B'], ['listen-lower','C'], ['match-upper','D'],
        ['match-upper','A'], ['listen-lower','B'], ['match-lower','C'], ['listen-upper','D'],
        [random() < .5 ? 'match-upper' : 'match-lower', mixed[0]], [random() < .5 ? 'listen-upper' : 'listen-lower', mixed[1]]];
    } else {
      const sky = random() < .5 ? '日' : '月', land = random() < .5 ? '山' : '水';
      templates = [['listen-char','日'], ['pick-picture','月'], ['listen-char','山'], ['pick-picture','水'],
        ['pick-picture','日'], ['listen-char','月'], ['pick-picture','山'], ['listen-char','水'],
        [sky === '日' ? 'pick-sun' : 'pick-moon', sky], [land === '山' ? 'pick-mountain' : 'pick-water', land]];
    }
    return templates.map(([kind, target]) => {
      const format = value => kind.endsWith('-lower') ? value.toLowerCase() : value;
      return { kind, target, correct: format(target), choices: shuffle(choices.map(format), random) };
    });
  }
  function questionClips(task) {
    if (task.kind === 'listen-char') return [pictures[task.target].id];
    const parts = [task.kind];
    if (task.kind.startsWith('listen-')) parts.push(pictures[task.target]?.id || task.target.toLowerCase());
    return parts;
  }
  function newRound(subject) {
    return { phase: 'intro', updatedAt: Date.now(), index: 0, seen: [], tasks: tasksFor(subject),
      answers: Array.from({length: 10}, () => ({ draft: '', first: null, checked: '', corrected: false, hinted: false, elapsedMs: 0 })) };
  }
  function check(task, answer) {
    if (!task.choices.includes(answer.draft)) return;
    const matched = answer.draft === task.correct;
    if (answer.first === null) answer.first = matched;
    else if (answer.first === false && matched) answer.corrected = true;
    answer.checked = answer.draft;
  }
  function totals(answers) {
    return {
      firstCorrect: answers.filter(a => a.first === true).length,
      hinted: answers.filter(a => a.hinted).length,
      corrected: answers.filter(a => a.corrected).length
    };
  }
  const model = { lessons, tasksFor, questionClips, newRound, check, totals };
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (!root.document) return;

  const main = root.document.getElementById('main');
  const store = () => root.ForestLearners;
  const key = subject => 'course.' + lessons[subject].id;
  function dataFor(subject) {
    const record = store().get(key(subject), { version: 1, active: null, history: [] });
    const round = record?.active;
    const items = lessons[subject].items;
    const validRound = !round || (['practice', 'intro'].includes(round.phase) && Number.isInteger(round.index) &&
      round.index >= 0 && round.index < 10 && Array.isArray(round.seen) && round.seen.every(v => items.includes(v)) &&
      Array.isArray(round.tasks) && round.tasks.length === 10 && round.tasks.every(t => {
        if (!t || !Object.hasOwn(directions, t.kind) || !items.includes(t.target)) return false;
        const choices = t.kind.endsWith('-lower') ? items.map(v => v.toLowerCase()) : items;
        return t.correct === (t.kind.endsWith('-lower') ? t.target.toLowerCase() : t.target) &&
          Array.isArray(t.choices) && t.choices.length === 4 && choices.every(v => t.choices.includes(v));
      }) && Array.isArray(round.answers) && round.answers.length === 10 && round.answers.every(a =>
        a && [null, true, false].includes(a.first) && typeof a.draft === 'string' &&
        typeof a.checked === 'string' && Number.isFinite(a.elapsedMs)));
    if (record?.version !== 1 || !Array.isArray(record.history) || !record.history.every(h =>
      h && ['firstCorrect','hinted','corrected'].every(k => Number.isInteger(h[k]) && h[k] >= 0 && h[k] <= 10)) || !validRound) {
      throw new Error('这节课的存档格式暂时无法读取，原记录已保留。');
    }
    return record;
  }
  let subject = null, data = null, page = '', reviewing = false, switchingPal = false;
  let startTime = null, dirty = false, paused = false, savedSnapshot = null;
  function now() { return root.performance.now(); }
  function accrue() {
    if (startTime !== null && data?.active) data.active.answers[data.active.index].elapsedMs += Math.max(0, now() - startTime);
    startTime = null;
  }
  function restartTimer() {
    if (page === 'practice' && !paused && !reviewing && data?.active && data.active.answers[data.active.index].first === null && !document.hidden && startTime === null) startTime = now();
  }
  function persist(force) {
    if (!subject || !dirty && !force) return;
    const latest = JSON.stringify(dataFor(subject));
    const pending = JSON.stringify(data);
    if (latest !== savedSnapshot && latest !== pending) {
      throw new Error('另一个页面已更新本课，刷新后可查看最新进度。');
    }
    store().set(key(subject), data);
    savedSnapshot = pending;
    dirty = false;
  }
  function save() {
    if (data.active) data.active.updatedAt = Date.now();
    dirty = true;
    persist();
  }
  function stop() { root.NumberForestSpeech?.stop(); }
  function play(ids, character = false) {
    const clips = ids.map(id => ({ url: media + 'voice/' + id + '.mp3', channel: character ? 'character' : 'narration' }));
    root.NumberForestSpeech.playClips(clips);
  }
  root.addEventListener('numberforest:speech', event => {
    if (subject && event.detail?.status === 'unavailable') {
      const notice = main.querySelector('.ll-error');
      if (notice) { notice.hidden = false; notice.textContent = '这段录音没有加载成功。请再点一次听音按钮，或回到学科地图。'; }
    }
  });
  function currentLesson() { return lessons[subject]; }
  function selectedPal() {
    const pals = currentLesson().companions;
    const id = store().get('pal.' + subject, pals[0].id);
    return pals.find(p => p.id === id) || pals[0];
  }
  function listenOn() { return document.getElementById('sound-button')?.getAttribute('aria-pressed') === 'true'; }
  function focus() { main.focus({preventScroll:true}); }
  function button(action, label, css = '', attrs = '') {
    return '<button type="button" data-lang-action="' + action + '" class="ll-btn ' + css + '" ' + attrs + '>' + label + '</button>';
  }
  function picture(file, alt = '') {
    return '<img class="ll-picture" src="' + media + file + '.svg" alt="' + alt + '">';
  }
  function palFace(pal) { return '<img class="ll-face" src="' + media + pal.id + '.webp" alt="">'; }
  function palBar() {
    const pal = selectedPal(), lesson = currentLesson();
    let html = '<div class="ll-palbar">' + palFace(pal) + '<b>' + pal.name + '</b>' + button('pals', '换伙伴', 'll-link', 'aria-expanded="' + switchingPal + '"') + '</div>';
    if (switchingPal) html += '<div class="ll-pals">' + lesson.companions.map(p =>
      button('pal', palFace(p) + '<span><b>' + p.name + '</b><small>' + p.about + '</small></span>', p.id === pal.id ? 'is-current' : '', 'data-value="' + p.id + '" aria-pressed="' + (p.id === pal.id) + '"')
    ).join('') + '</div>';
    return html;
  }
  function listen(label = '听题目') { return button('listen', '<span aria-hidden="true">◖))</span> ' + label, 'll-listen'); }
  function shell(content) {
    const l = currentLesson();
    main.innerHTML = '<section class="ll ll-' + subject + '"><div class="ll-tools">' + button('map', '← 学科地图', 'll-link') +
      '<span>' + l.subject + ' · ' + l.area + '</span></div>' + content + '<p class="ll-error" role="alert" hidden></p></section>';
    main.querySelector('.ll').onclick = handle;
  }
  function catalog() {
    const l = currentLesson();
    return '<div class="ll-hero"><img class="ll-cover" src="' + media + l.cover + '.webp" alt="' + l.companions.map(c => c.name).join('和') + '">' +
      '<div class="ll-hero-copy"><h1>' + l.area + '</h1>' + palBar() + '<div class="ll-course-card"><h2>' + l.title + '</h2>' +
      '<div class="ll-specimens" aria-hidden="true">' + (subject === 'chinese' ? characters.join('  ') : 'Aa　Bb　Cc　Dd') + '</div>' +
      button('start', data.active ? '继续这节课 →' : '开始这节课 →', 'll-primary') + '</div></div></div>';
  }
  function intro() {
    const l = currentLesson(), cn = subject === 'chinese', r = data.active;
    return '<div class="ll-panel"><header class="ll-head"><div><h1>' + l.title + '</h1><p>点卡片听一听</p></div>' + palBar() + '</header>' +
      '<div class="ll-cards">' + l.items.map((value, i) => button('card',
        (cn ? picture(pictures[value].image, pictures[value].label) : '<span class="ll-letter-upper" lang="en">' + value + '</span>') +
        '<strong lang="' + (cn ? 'zh-CN' : 'en') + '">' + (cn ? value : value.toLowerCase()) + '</strong><small>' + (r.seen.includes(value) ? '↻ 再听' : '◖)) 点听') + '</small>',
        'll-specimen', 'data-i="' + i + '"')).join('') + '</div>' +
      '<div class="ll-actions">' + button(reviewing ? 'back-task' : 'practice', reviewing ? '回到这道题 →' : '来试一试 · 10 题 →', 'll-primary') + '</div></div>';
  }
  function promptArt(t) {
    if (t.kind.startsWith('listen-')) return button('listen', '<span aria-hidden="true">◖))</span><small>点这里听声音</small>', 'll-sound-tile');
    if (t.kind.startsWith('match-')) return '<strong class="ll-target" lang="en">' + (t.kind === 'match-upper' ? t.target.toLowerCase() : t.target) + '</strong>';
    if (t.kind === 'pick-picture') return '<strong class="ll-target">' + t.target + '</strong>';
    return picture(contexts[t.target], {日:'天亮时的太阳', 月:'夜晚的月亮', 山:'一座山，山脚有河', 水:'一座山，山脚有河'}[t.target]);
  }
  function practice() {
    const r = data.active, t = r.tasks[r.index], a = r.answers[r.index], cn = subject === 'chinese';
    const checked = Boolean(a.checked), right = a.checked === t.correct, changed = a.draft !== a.checked;
    const explanation = cn ? meaning[t.target] : t.target + ' 的小写是 ' + t.target.toLowerCase() + '。';
    const pair = cn ? '<b>' + t.target + '</b>' + picture(pictures[t.target].image, pictures[t.target].label)
      : '<b lang="en">' + t.target + '</b><b lang="en">' + t.target.toLowerCase() + '</b>';
    const feedback = checked && !changed ? '<div class="ll-feedback ' + (right ? 'is-right' : 'is-explain') + '" role="status">' +
      '<span class="ll-pair">' + pair + '</span><strong>' + (right ? '✓ ' : '看这一对　') + explanation + '</strong>' +
      button('explain','◖)) 听解释','ll-link') + '</div>' : '';
    const hasOutcome = a.first !== null;
    return '<div class="ll-panel"><header class="ll-head"><div><small>第 ' + (r.index + 1) + ' / 10 题</small><h1>' + directions[t.kind] + '</h1></div>' + palBar() + '</header>' +
      '<div class="ll-track" aria-hidden="true">' + r.answers.map((entry,i) => '<i class="' + (entry.first !== null ? 'done' : i === r.index ? 'here' : '') + '"></i>').join('') + '</div>' +
      '<div class="ll-stage"><div class="ll-prompt">' + promptArt(t) + '</div><div class="ll-options">' + t.choices.map((v,i) =>
        button('choose', t.kind === 'pick-picture' ? picture(pictures[v].image, pictures[v].label) : '<span lang="' + (cn ? 'zh-CN':'en') + '">' + v + '</span>',
          'll-option' + (a.draft === v ? (checked && !changed && right ? ' ll-solved' : ' ll-selected') : ''), 'data-i="' + i + '" aria-pressed="' + (a.draft === v) + '"' + (right ? ' disabled':''))
      ).join('') + '</div></div>' +
      (a.draft && (!checked || changed) ? '<span class="ll-pending">已选 · 待检查</span>' : '') + feedback +
      '<div class="ll-actions"><div class="ll-secondary">' + (t.kind.startsWith('listen-') ? '' : listen()) + button('hint','给我一点提示','ll-link') +
      button('review','看引导卡','ll-link') + '</div><div class="ll-advance">' +
      (!right && (!checked || changed) ? button('check',hasOutcome ? '检查订正' : '检查答案',hasOutcome ? '' : 'll-primary',!a.draft ? 'disabled':'') : '') +
      (hasOutcome ? button('next',r.index === 9 ? '领徽章 →' : '下一题 →','ll-primary') : '') + '</div></div>' +
      (a.hinted ? '<p class="ll-hint">' + selectedPal().name + '：' + selectedPal().hint + '</p>' : '') + '</div>';
  }
  function resultPage() {
    const l=currentLesson(), last=data.history.at(-1);
    return '<div class="ll-result"><div class="ll-medal" role="img" aria-label="' + l.badge + '"><div><span>' + l.icon + '</span><span>' + (subject === 'english' ? 'Aa' : '山') +
      '</span></div></div><h1>获得' + l.badge + '！</h1><p>完成 10 题　·　首次答对 ' + last.firstCorrect + ' 题</p>' +
      (last.hinted || last.corrected ? '<p>用过提示 ' + last.hinted + ' 题　·　订正 ' + last.corrected + ' 题</p>' : '') +
      '<div class="ll-actions">' + button('start','再玩一轮') + button('map','回到学科地图 →','ll-primary') + '</div></div>';
  }
  function render() {
    shell(page === 'catalog' ? catalog() : page === 'result' ? resultPage() : (page === 'intro' || reviewing) ? intro() : practice());
  }
  function onError(err) {
    const node=main.querySelector('.ll-error');
    if (node) { node.hidden=false; node.textContent='这次记录未能保存，请留在这里重试。' + (err?.message || ''); }
  }
  function playTask() {
    const r=data.active;
    play(questionClips(r.tasks[r.index]));
  }
  function start() {
    if (!data.active) { data.active=newRound(subject); save(); }
    reviewing=false; switchingPal=false;
    page=data.active.phase;
    render(); focus(); restartTimer();
    if (page === 'practice' && listenOn()) playTask();
  }
  function handle(e) {
    const node=e.target.closest('button[data-lang-action]');
    if (!node || node.disabled || !subject) return;
    const action=node.dataset.langAction, idx=Number(node.dataset.i), l=currentLesson(), r=data.active;
    const a=r?.answers[r.index], t=r?.tasks[r.index];
    try {
      if (dirty) persist();
      if (action === 'map') { root.ParkShell.openMap(); return; }
      if (action === 'start') { start(); return; }
      if (action === 'pals') { switchingPal=!switchingPal; render(); return; }
      if (action === 'pal') {
        if (!l.companions.some(p => p.id === node.dataset.value)) return;
        stop(); store().set('pal.' + subject,node.dataset.value); switchingPal=false; render();
        if (listenOn()) play([node.dataset.value],true);
        return;
      }
      if (action === 'card') {
        const v=l.items[idx];
        if (!r.seen.includes(v)) r.seen.push(v);
        save(); render(); play([subject === 'english' ? v.toLowerCase() : 'meaning-' + pictures[v].id]); return;
      }
      if (action === 'practice' || action === 'back-task') {
        stop(); reviewing=false; page=r.phase='practice'; save(); render(); focus(); restartTimer();
        if (listenOn()) playTask();
        return;
      }
      if (action === 'listen') { playTask(); return; }
      if (action === 'review' || action === 'hint') {
        if (a.first === null) a.hinted=true;
        accrue(); save(); reviewing=action === 'review'; stop(); render(); focus();
        if (!reviewing) {
          restartTimer();
          if (listenOn()) play([t.kind === 'listen-char' ? 'listen-char' : subject === 'english' ? 'hint-en' : 'hint-cn']);
        }
        return;
      }
      if (action === 'choose') {
        a.draft=t.choices[idx]; accrue(); save(); render(); restartTimer();
        main.querySelector('[data-lang-action="choose"][data-i="' + idx + '"]')?.focus({preventScroll:true});
        return;
      }
      if (action === 'check') {
        accrue(); check(t,a); save(); render();
        main.querySelector('[data-lang-action="next"]')?.focus({preventScroll:true});
        if (listenOn()) play(subject === 'english' ? ['twin', t.target.toLowerCase()] : ['meaning-' + pictures[t.target].id]);
        return;
      }
      if (action === 'explain') { play(subject === 'english' ? ['twin',t.target.toLowerCase()] : ['meaning-' + pictures[t.target].id]); return; }
      if (action === 'next' && a.first !== null) {
        stop(); accrue();
        if (r.index === r.tasks.length-1) {
          data.history.push({ ...totals(r.answers), finishedAt: Date.now(), evidence: r.answers.map((answer, i) => ({
            kind: r.tasks[i].kind, target: r.tasks[i].target, first: answer.first,
            corrected: answer.corrected, hinted: answer.hinted, elapsedMs: Math.round(answer.elapsedMs)
          })) }); data.active=null; page='result';
        } else r.index++;
        save(); render(); focus(); restartTimer();
        if (page === 'practice' && listenOn()) playTask();
      }
    } catch (err) { render(); onError(err); }
  }
  function open(next) {
    if (!lessons[next]) throw new Error('未知课程');
    leave();
    data=dataFor(next); savedSnapshot=JSON.stringify(data); subject=next; page='catalog'; switchingPal=false; reviewing=false; dirty=false;
    paused=false; render(); focus();
  }
  function resume(next) { open(next); start(); }
  function leave() {
    if (!subject) return;
    stop(); accrue();
    try { persist(dirty || page === 'practice' && !reviewing); }
    catch(err) { dirty=true; restartTimer(); throw err; }
    subject=null; page=''; data=null; dirty=false;
  }
  function onHide() {
    if (!subject || page !== 'practice') return;
    accrue();
    try { persist(true); } catch(err) { dirty=true; onError(err); }
    stop();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) onHide(); else if (!reviewing) restartTimer();
  });
  root.addEventListener('pagehide',onHide);
  function summary(id) {
    const h=dataFor(id).history;
    return h.reduce((all,row) => ({rounds:all.rounds+1,firstCorrect:all.firstCorrect+row.firstCorrect,
      hinted:all.hinted+row.hinted,corrected:all.corrected+row.corrected}),{rounds:0,firstCorrect:0,hinted:0,corrected:0});
  }
  function recent(id) {
    const active=dataFor(id).active;
    return active ? { round: active.phase === 'intro' ? 0 : active.index + 1, updatedAt: active.updatedAt } : null;
  }
  function pause() {
    if (!subject) return;
    paused=true; stop(); accrue();
  }
  function unpause() {
    paused=false;
    restartTimer();
  }
  function courses() {
    return Object.entries(lessons).map(([id, l]) => ({subject:id,id:l.id,title:l.title,area:l.area,keywords:l.keywords.slice()}));
  }
  root.ForestLanguages=Object.freeze({open,resume,leave,pause,unpause,summary,recent,courses,lastLesson: id => Boolean(dataFor(id).active)});
})(globalThis);
