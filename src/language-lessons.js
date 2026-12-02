(function (root) {
  'use strict';

  const Badges = root.ParkBadges || (typeof module === 'object' && module.exports && require('./park-badges.js')(root));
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
      keywords: ['识字', '汉字', '听音', '日', '月', '山', '水'], items: characters, cover: 'oasis', companions: [
        { id: 'shasha', name: '沙沙', greeting:'我是沙沙。来跟我一起看看图吧。', about: '爱画画的廓狐', prop: '随身带着速写本，遇见有趣的形状就画下来。' },
        { id: 'momo', name: '墨墨', greeting:'我是墨墨。来跟我一起读字吧。', about: '爱讲故事的小龟', prop: '背着一本小书，总想知道下一页发生了什么。' }
      ] },
    english: { id: 'alphabet-a-d', area: 'Letter Bay', subject: 'English', title: 'Big and little letters',
      keywords: ['字母', '大小写', '英文', '配对', 'ABCD', 'alphabet'], items: letters, cover: 'bay', companions: [
        { id: 'paopao', name: 'Piper', locale: 'en-US', about: 'Otter girl · American English', prop: 'Piper collects sounds in her seashell.',
          greeting: "Hi, I'm Piper. I'm from the United States. Let's go to the beach!" },
        { id: 'fanfan', name: 'Finn', locale: 'en-GB', about: 'Puffin boy · British English', prop: 'Finn delivers letters across the bay.',
          greeting: "Hello, I'm Finn. I'm from England. Let's post a letter!" }
      ] }
  };
  const directions = {
    'listen-char': '听一听，找到你听到的汉字。',
    'pick-picture': '哪幅图和这个字是一对？',
    'listen-upper': 'Listen. Can you find the big letter?',
    'listen-lower': 'Listen. Can you find the little letter?',
    'match-upper': 'Which big letter goes with this little one?',
    'match-lower': 'Which little letter goes with this big one?',
    'pick-sun': '天亮了。给升起的太阳找到字牌。',
    'pick-moon': '天黑了。给弯弯的月亮找到字牌。',
    'pick-mountain': '小河旁边，哪张字牌表示高高的山峰？',
    'pick-water': '山脚下，哪张字牌表示流动的河水？'
  };
  const contexts = { 日: 'word-rising', 月: 'word-moon', 山: 'valley', 水: 'valley' };
  const meaning = { 日: '日，在这里表示太阳。', 月: '月，在这里表示月亮。', 山: '山，指高高的山峰。', 水: '水，小河里流动着水。' };

  function shuffle(array, random) {
    const result = array.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const at = Math.floor(random() * (i + 1));
      [result[i], result[at]] = [result[at], result[i]];
    }
    return result;
  }
  function pilotTasks(subject, random = Math.random) {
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
    return templates.map(([kind, target],index) => {
      const format = value => kind.endsWith('-lower') ? value.toLowerCase() : value;
      const count=index < 2 ? 2 : index < 4 ? 3 : 4;
      const others=shuffle(choices.filter(v => v !== target),random).slice(0,count-1);
      return {kind,target,correct:format(target),choices:shuffle([target,...others].map(format),random)};

    });
  }
  function pilotQuestionClips(task) {
    if (task.kind === 'listen-char') return [pictures[task.target].id];
    const parts = [task.kind];
    if (task.kind.startsWith('listen-')) parts.push(pictures[task.target]?.id || task.target.toLowerCase());
    return parts;
  }
  const words = {
    '日出': { id:'rising', art:'word-rising', label:'太阳升出地平线', clue:'天刚亮，太阳从地平线上慢慢升起来。' },
    '月亮': { id:'moon', art:'word-moon', label:'夜空里的月亮', clue:'夜空中有一道弯弯的光，像一只小船。' },
    '高山': { id:'mountain', art:'word-mountain', label:'高高的山峰', clue:'从山脚仰起头，才能看见高高的山顶。' },
    '河水': { id:'river', art:'word-river', label:'小河里流动的水', clue:'小河里，什么正哗哗地流着？' }
  };
  const storyPages = {
    seed:{ title:'种下种子', line:'沙沙把一粒种子放进土里。' },
    pour:{ title:'提壶浇水', line:'她拿起蓝色水壶，给种子浇水。' },
    sprout:{ title:'小芽冒头', line:'过了一些天，土里钻出一棵小芽。' },
    flower:{ title:'花儿开放', line:'又过了好些天，花盆里开出了一朵花。' }
  };
  const storyQuestions = [
    ['story-first','seed','故事刚开始，沙沙做了什么？'], ['story-water','pour','沙沙拿起水壶时在做什么？'],
    ['story-shoot','sprout','哪一页画着「钻出一棵小芽」？'], ['story-last','flower','故事最后，花盆变成了什么样？'],
    ['story-next-seed','pour','种下种子以后，沙沙接着做了什么？'], ['story-before-flower','sprout','开花以前，先长出了什么？'],
    ['story-before-water','seed','拿水壶以前，沙沙先做了什么？'], ['story-help','pour','泥土有点干，怎样帮种子喝到水？'],
    ['story-after-shoot','flower','小芽长大了，故事的下一页是什么？'], ['story-after-pour','sprout','浇过水，等了一些天，土里有什么变化？']
  ];
  const cargo = ['apple', 'boat', 'cat', 'dog'];
  const courseRows = [
    ['chinese','hanzi-sun-moon','认识日月山水','char','识字','听字音，用图画认四个字。','日 · 月',characters],
    ['chinese','hanzi-living-words','把字读成生活词','word','词语','拼出词语，听线索给画面挂牌。','日出',Object.keys(words)],
    ['chinese','hanzi-seed-story','听故事：种子长大了','story','听故事','翻一翻图画，找出种子故事的先后。','小芽',Object.keys(storyPages)],
    ['english','alphabet-signs','Spot the big letters','sign','Letter names','Listen for A, B, C and D on the signs by the sea.','A B',letters],
    ['english','alphabet-a-d','Big and little letters','pair','Letter pairs','Help each big letter find its little partner.','Aa Bb',letters],
    ['english','harbor-first-words','Listen at the docks','cargo','First words','Listen for an apple, a boat, a cat and a dog.','apple',cargo]
  ];
  const extras = {
    word:{ keywords:['组词','生活词','听解释','补字','词义'] },
    story:{ keywords:['排序','图画故事','听故事','先后','理解','复述'] },
    sign:{ keywords:['听辨','大写','字母名','字形','ABCD'] },
    cargo:{ keywords:['单词','词汇','口语','听指令','英语听力'] }
  };
  function awardFields(subject, id) {
    const award = Badges.badge(subject, id, subject === 'english' ? 'en' : 'zh');
    return {badge: award.name, icon: award.glyph};
  }
  for (const [subject, lesson] of Object.entries(lessons)) Object.assign(lesson, awardFields(subject, lesson.id));
  const coursesById = new Map(courseRows.map(([subject,id,title,mode,category,goal,sample,items]) => {
    const base = lessons[subject], extra = extras[mode] || {};
    return [id, {...base,...extra,...awardFields(subject,id),id,title,mode,category,goal,sample,items,subjectId:subject,
      keywords:[...new Set([base.area,category,...base.keywords,...(extra.keywords || []),...(subject === 'english' ? ['英语','字母海湾'] : [])])]}];
  }));
  function courseFor(id) {
    const course = coursesById.get(id) || (Object.hasOwn(lessons,id) && coursesById.get(lessons[id].id));
    if (!course) throw new Error('找不到这节课。');
    return course;
  }
  function coursesOf(subjectId) { return [...coursesById.values()].filter(course => course.subjectId === subjectId); }
  function optionsFor(course, kind) {
    if (kind === 'word-build') return course.items.map(word => [...word][1]);
    if (kind === 'cargo-initial') return course.items.map(word => word[0].toUpperCase());
    if (kind.endsWith('-lower')) return course.items.map(value => value.toLowerCase());
    return course.items;
  }
  function correctFor(kind, target) {
    if (kind === 'word-build') return [...target][1];
    if (kind === 'cargo-initial') return target[0].toUpperCase();
    return kind.endsWith('-lower') ? target.toLowerCase() : target;
  }
  function tasksFor(id, random = Math.random) {
    const course = courseFor(id), items = course.items;
    if (course.mode === 'char' || course.mode === 'pair') return pilotTasks(course.subjectId, random);
    const replay = shuffle(items,random);
    let rows;
    switch (course.mode) {
    case 'sign':
      rows = [['same-upper','A',2],['listen-upper','B',2],['listen-upper','A',2],['same-upper','C',3],['listen-upper','B',3],
        ['same-upper','D',3],['listen-upper','C',4],['listen-upper','D',4],['same-upper',replay[0],4],['listen-upper',replay[1],4]];
      break;
    case 'word':
      rows = [['word-picture',items[0],2],['word-picture',items[1],2],['word-picture',items[2],3],['word-picture',items[3],3],
        ...replay.map(v => ['word-build',v,4]), ['word-clue',replay[0],4],['word-clue',replay[1],4]];
      break;
    case 'story':
      rows = storyQuestions.map(([kind,target],i) => [kind,target,i < 2 ? 2 : i < 4 ? 3 : 4]);
      break;
    case 'cargo':
      rows = items.map((v,i) => ['cargo-hear',v,i<2?2:3]).concat(replay.map(v => ['cargo-find',v,4]),[['cargo-initial',replay[0],4],['cargo-initial',replay[1],4]]);
      break;
    }
    return rows.map(([kind,target,n],index) => {
      const correct = correctFor(kind,target);
      let pool = optionsFor(course,kind);
      if (course.mode === 'sign' && index < 3) pool = letters.slice(0,2);
      const others = shuffle(pool.filter(v => v !== correct),random).slice(0,n-1);
      return {kind,target,correct,choices:shuffle([correct,...others],random)};
    });
  }
  function questionClips(task) {
    const {kind,target} = task;
    if (kind === 'word-picture' || kind === 'word-build') return [kind,'say-' + words[target].id];
    if (kind === 'word-clue') return ['guess-' + words[target].id];
    if (kind.startsWith('story-') || kind === 'same-upper') return [kind];
    if (kind.startsWith('cargo-')) return [kind,(kind === 'cargo-find' ? 'find-' : 'cargo-') + target];
    return pilotQuestionClips(task);
  }
  function explainClips(course,target,task) {
    switch (course.mode) {
    case 'word': return ['word-' + words[target].id];
    case 'story': return ['story-' + target];
    case 'cargo': return task?.kind === 'cargo-initial' ? ['cargo-' + target,target[0]] : ['cargo-' + target];
    case 'sign': return [target.toLowerCase()];
    case 'pair': return ['twin',target.toLowerCase()];
    default: return ['meaning-' + pictures[target].id];
    }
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
  // The two recorded voices speak the same instructions at different speeds.
  const preschoolReadingRates = { fanfan: 0.84, paopao: 0.75 };
  const listeningPauseMs = 650;

  // Older profiles keep their internal companion IDs when the displayed names change.
  function lessonClips(subject, palId, keys, character = false) {
    return keys.map((key, index) => {
      const file = subject === 'english' || character ? palId + '-' + key : key;
      const clip = { url: media + 'voice/' + file + '.mp3', channel: character ? 'character' : 'narration' };
      if (subject === 'english' && (!character || key.startsWith('hint-'))) {
        clip.playbackRate = preschoolReadingRates[palId];
        if (index + 1 < keys.length) clip.pauseAfterMs = listeningPauseMs;
      }
      return clip;
    });
  }
  const model = { lessons, coursesById, explainClips, tasksFor, questionClips, lessonClips, newRound, check, totals };
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (!root.document) return;

  const main = root.document.getElementById('main');
  const store = () => root.ForestLearners;
  const key = id => 'course.' + courseFor(id).id;
  function dataFor(id) {
    const course = courseFor(id);
    const record = store().get(key(id), { version: 1, active: null, history: [] });
    const round = record?.active;
    const items = course.items;
    const validRound = !round || (['practice', 'intro'].includes(round.phase) && Number.isInteger(round.index) &&
      round.index >= 0 && round.index < 10 && Array.isArray(round.seen) && round.seen.every(v => items.includes(v)) &&
      Array.isArray(round.tasks) && round.tasks.length === 10 && round.tasks.every(t => {
        if (!t || !items.includes(t.target) || !allowedKind(course,t)) return false;
        const options = optionsFor(course,t.kind);
        return t.correct === correctFor(t.kind,t.target) && Array.isArray(t.choices) &&
          t.choices.length >= 2 && t.choices.length <= 4 && new Set(t.choices).size === t.choices.length &&
          t.choices.includes(t.correct) && t.choices.every(v => options.includes(v));
      }) && Array.isArray(round.answers) && round.answers.length === 10 && round.answers.every((a,i) =>
        a && [null, true, false].includes(a.first) && [a.draft,a.checked].every(v => v === '' || round.tasks[i].choices.includes(v)) &&
        Number.isFinite(a.elapsedMs) && a.elapsedMs >= 0));
    if (record?.version !== 1 || !Array.isArray(record.history) || !record.history.every(h =>
      h && ['firstCorrect','hinted','corrected'].every(k => Number.isInteger(h[k]) && h[k] >= 0 && h[k] <= 10)) || !validRound) {
      throw new Error('这节课的存档格式暂时无法读取，原记录已保留。');
    }
    return record;
  }
  function allowedKind(course,task) {
    const parts = {
      char:['listen-char','pick-picture','pick-sun','pick-moon','pick-mountain','pick-water'],
      pair:['listen-upper','listen-lower','match-upper','match-lower'], sign:['same-upper','listen-upper'],
      word:['word-picture','word-build','word-clue'], cargo:['cargo-hear','cargo-find','cargo-initial']
    };
    if (course.mode === 'story') return storyQuestions.some(([kind,target]) => kind === task.kind && target === task.target);
    return parts[course.mode].includes(task.kind);
  }
  let subject = null, courseId = null, data = null, page = '', reviewing = false, switchingPal = false, filter = '';
  let startTime = null, dirty = false, paused = false, savedSnapshot = null, clueShown = false;
  function now() { return root.performance.now(); }
  function accrue() {
    if (startTime !== null && data?.active) data.active.answers[data.active.index].elapsedMs += Math.max(0, now() - startTime);
    startTime = null;
  }
  function restartTimer() {
    if (page === 'practice' && !paused && !switchingPal && !reviewing && data?.active && data.active.answers[data.active.index].first === null && !document.hidden && startTime === null) startTime = now();
  }
  function persist(force) {
    if (!courseId || !dirty && !force) return;
    const latest = JSON.stringify(dataFor(courseId));
    const pending = JSON.stringify(data);
    if (latest !== savedSnapshot && latest !== pending) {
      throw new Error('另一个页面已更新本课，刷新后可查看最新进度。');
    }
    store().set(key(courseId), data);
    savedSnapshot = pending;
    dirty = false;
  }
  function save() {
    if (data.active) data.active.updatedAt = Date.now();
    dirty = true;
    persist();
  }
  function stop() { root.NumberForestSpeech?.stop(); }
  function play(keys, character = false, palId = selectedPal().id) {
    root.NumberForestSpeech.playClips(lessonClips(subject, palId, keys, character));
  }
  function copy(zh, en) { return subject === 'english' ? en : zh; }
  function errorNotice() {
    return main.querySelector('.ll-pal-dialog[open] .ll-dialog-error') || main.querySelector('.ll > .ll-error');
  }
  root.addEventListener('numberforest:speech', event => {
    if (!subject) return;
    const {channel, status} = event.detail;
    const actor = main.querySelector('.ll-companion');
    if (actor) {
      const speaking = status === 'playing' && !switchingPal && (!greeting || greeting === actor.dataset.pal);
      actor.dataset.speaking = String(speaking && (channel === 'character' || subject === 'english'));
    }
    if (status === 'playing') { const notice = errorNotice(); if (notice?.dataset.error === 'audio') notice.hidden = true; }
    if (greeting) {
      if (channel !== 'character' || !['loading','playing'].includes(status)) {
        greeting = null;
        if (page === 'catalog') updateCompanion();
      }
      paintGreeting(status);
    }
    if (status === 'unavailable') {
      const notice = errorNotice();
      if (notice) { notice.hidden = false; notice.dataset.error = 'audio'; notice.textContent = copy('这段录音没有加载成功。请再点一次听音按钮。', 'The recording could not play. Tap Listen to try again.'); }
    }
  });
  function currentLesson() { return courseFor(courseId || subject); }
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
    return '<img class="ll-picture" src="' + media + file + '.webp" alt="' + alt + '">';
  }
  function actorArt(pal, pose) { return media + 'companions/' + pal.id + '-' + pose + '.webp'; }
  let greeting = null;
  function choiceLabel(name, selected) { return selected ? copy('✓ 正在陪我', '✓ My buddy') : copy('选' + name + '陪我', 'Choose ' + name); }
  function palCards() {
    const l = currentLesson(), active = selectedPal();
    return '<div class="ll-roster">' + l.companions.map(p => {
      const selected = p.id === active.id;
      const portrait = '<img class="ll-portrait-art ll-portrait-actor" src="' + actorArt(p, 'wave') + '" alt="">' +
        '<span class="ll-hear"><span class="ll-play-symbol" aria-hidden="true"></span><span class="ll-voice-label">' + copy('听介绍','Hear my voice') + '</span></span>';
      return '<article class="ll-character ll-' + p.id + '" data-pal="' + p.id + '" data-chosen="' + selected + '">' +
        button('pal-voice',portrait,'ll-portrait','data-value="' + p.id + '" data-name="' + p.name + '" aria-label="' + copy('听' + p.name + '自我介绍','Hear ' + p.name + ' say hello') + '" aria-pressed="false"') +
        '<div class="ll-character-info"><h3>' + p.name + '</h3><b>' + p.about + '</b><p>' + p.prop + '</p>' +
        button('pal',choiceLabel(p.name,selected),'ll-choose-pal','data-value="' + p.id + '" aria-label="' + copy('选' + p.name + '做学习伙伴','Choose ' + p.name + ' as your buddy') + '" aria-pressed="' + selected + '"') +
        '</div></article>';
    }).join('') + '</div>';
  }
  function palBar() {
    const pal = selectedPal();
    return '<div class="ll-palbar"><b class="ll-pal-name">' + pal.name + '</b>' +
      button('pals',copy('换伙伴','Change buddy'),'ll-link','aria-haspopup="dialog" aria-controls="ll-pal-dialog" aria-expanded="false"') +
      '</div><dialog id="ll-pal-dialog" class="ll-pal-dialog" aria-labelledby="ll-dialog-title"></dialog>';
  }
  function showPalDialog() {
    const dialog = main.querySelector('.ll-pal-dialog');
    stop(); accrue(); switchingPal = true;
    dialog.innerHTML = '<div class="ll-dialog-heading"><h2 id="ll-dialog-title">' + copy('选一个学习伙伴','Choose your buddy') + '</h2>' +
      button('pal-close',copy('返回练习','Back'),'ll-link') + '</div>' + palCards() +
      '<p class="ll-dialog-error ll-error" role="alert" hidden></p>';
    main.querySelector('[data-lang-action="pals"]').setAttribute('aria-expanded','true');
    dialog.oncancel = e => { e.preventDefault(); closePalDialog(); };
    dialog.showModal();
    dialog.querySelector('[data-lang-action="pal"][aria-pressed="true"]').focus({preventScroll:true});
  }
  function closePalDialog() {
    const dialog = main.querySelector('.ll-pal-dialog');
    if (!dialog?.open) return;
    stop();
    switchingPal = false;
    dialog.close();
    const trigger=main.querySelector('[data-lang-action="pals"]');
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
    restartTimer();
  }
  function paintGreeting(status) {
    main.querySelectorAll('[data-lang-action="pal-voice"]').forEach(node => {
      const active = node.dataset.value === greeting;
      node.setAttribute('aria-pressed',String(active));
      node.setAttribute('aria-label',copy((active ? '停止' : '听') + node.dataset.name + '自我介绍', (active ? 'Stop ' : 'Hear ') + node.dataset.name + '’s greeting'));
      node.querySelector('.ll-voice-label').textContent = active ? status === 'loading' ? copy('准备中','Loading…') : copy('在说话','Speaking') : copy('听介绍','Hear my voice');
    });
  }
  function hearGreeting(id) {
    const notice = errorNotice();
    if (notice) notice.hidden = true;
    play(['greeting'],true,id);
    const status = document.documentElement.dataset.voice;
    if (status === 'loading' || status === 'playing') {
      greeting = id;
      if (page === 'catalog') updateCompanion(currentLesson().companions.find(p => p.id === id));
    }
    paintGreeting(status);
  }
  function patchPals() {
    const pal = selectedPal();
    main.querySelectorAll('.ll-character').forEach(card => {
      const selected = card.dataset.pal === pal.id;
      card.dataset.chosen = String(selected);
      const button = card.querySelector('[data-lang-action="pal"]');
      button.setAttribute('aria-pressed',String(selected));
      button.textContent = choiceLabel(card.querySelector('h3').textContent,selected);
    });
    const bar=main.querySelector('.ll-palbar');
    if (bar) bar.querySelector('.ll-pal-name').textContent = pal.name;
    updateCompanion();
  }
  function listen(label = copy('听题目','Hear the question')) { return button('listen', '<span aria-hidden="true">◖))</span> ' + label, 'll-listen'); }
  function shell(content) {
    let section=main.querySelector('.ll');
    if (!section || section.dataset.subject !== subject) {
      main.innerHTML='<section class="ll ll-' + subject + '" data-subject="' + subject + '" lang="' + (subject === 'english' ? 'en' : 'zh-CN') + '"><div class="ll-tools"></div><div class="ll-content"></div><p class="ll-error" role="alert" hidden></p></section>';
      section=main.querySelector('.ll'); section.onclick=handle;
    }
    const l=currentLesson();
    section.querySelector('.ll-tools').innerHTML = (page === 'catalog' ? button('map',copy('← 学科地图','← Park map'),'ll-link') : button('catalog',copy('← 课程目录','← Lessons'),'ll-link')) +
      '<span>' + l.subject + ' · ' + l.area + '</span>';
    section.querySelector('.ll-content').innerHTML=content;
  }
  const courseArt = {char:'word-moon',word:'word-rising',story:'sprout',sign:'harbor-sign',pair:'harbor-pair',cargo:'boat'};
  function courseCards() {
    const catalogue = coursesOf(subject);
    return catalogue.filter(l => !filter || l.category === filter).map(l => {
      const record = dataFor(l.id), order = catalogue.indexOf(l) + 1;
      const letters = l.mode === 'sign' ? ['A', 'B'] : l.mode === 'pair' ? ['A', 'a'] : [];
      const sign = letters.length ? '<span class="atlas-sign atlas-sign-' + l.mode + '" aria-hidden="true"><b>' +
        letters[0] + '</b><b>' + letters[1] + '</b></span>' : '';
      return root.ParkAtlas.course({
        classes: 'll-lesson', attributes: 'data-lang-action="start" data-course-id="' + l.id + '"',
        art: '<img class="ll-picture" src="' + media + courseArt[l.mode] + '.webp" alt="" loading="lazy" decoding="async">' + sign,
        title: l.title, description: l.goal, detail: copy('第 ' + order + ' 课','Lesson ' + order) + ' · ' + l.category,
        status: record.active ? copy('继续学习','Continue') : record.history.length ? copy('✓ 来过这里','✓ Finished') : ''
      });
    }).join('');
  }
  function catalog() {
    const l = currentLesson();
    const saved = recent(subject), first = coursesOf(subject)[0];
    const entry = button('start', saved ? copy('继续学习 →','Continue →') : copy('开始第一课 →','Start lesson one →'),
      'atlas-start', 'data-course-id="' + (saved?.courseId || first.id) + '"');
    return root.ParkAtlas.hero({
      subject: l.subject, title: l.area,
      description: copy('和绿洲伙伴看图识字、组词，再听一个小故事。','Read the signs, match letters and find words by the sea.'),
      actions: entry + '<a class="atlas-browse" href="#ll-lesson-list">' + copy('选一节课 ↓','Pick a lesson ↓') + '</a>',
      scene: '<img class="atlas-landscape ll-scenery" src="' + media + l.cover + '-scene.webp" width="1024" height="768" fetchpriority="high" alt="">',
      companion: companion()
    }) + '<section class="atlas-crew" aria-labelledby="atlas-roster-title"><h2 id="atlas-roster-title" class="ll-roster-title">' +
      copy('选一个学习伙伴','Choose your buddy') + '</h2>' + palCards() + '</section><section class="ll-catalog" id="ll-lesson-list"><div class="ll-catalog-head"><h2>' + copy('选一节课','Pick a lesson') + '</h2><div class="ll-filters" aria-label="' + copy('按知识点筛选','Filter by topic') + '">' +
      ['',...coursesOf(subject).map(c => c.category)].map((v,i) => button('filter',v || copy('全部','All'),'ll-filter','data-i="' + i + '" aria-pressed="' + (filter === v) + '"')).join('') +
      '</div></div><div class="ll-shelf">' + courseCards() + '</div></section>';
  }
  function introArt(l,value) {
    switch(l.mode) {
      case 'char': return picture(pictures[value].image,pictures[value].label) + '<strong>' + value + '</strong>';
      case 'word': return picture(words[value].art,words[value].label) + '<strong>' + value + '</strong>';
      case 'story': return picture(value,storyPages[value].title) + '<b>' + storyPages[value].title + '</b>';
      case 'cargo': return picture(value,value) + '<b lang="en">' + value + '</b>';
      case 'sign': return '<strong class="ll-letter-upper" lang="en">' + value + '</strong>';
      case 'pair': return '<span class="ll-letter-upper" lang="en">' + value + '</span><strong lang="en">' + value.toLowerCase() + '</strong>';
    }
  }
  function intro() {
    const l = currentLesson(), r = data.active;
    return '<div class="ll-panel"><header class="ll-head"><div><h1>' + l.title + '</h1><p>' + (l.mode === 'story' ? '按顺序听四页故事' : copy('点图卡，听一听','Tap a card to hear it.')) + '</p></div>' + palBar() + '</header>' +
      '<div class="ll-guide-row">' + companion() + '<div class="ll-cards">' + l.items.map((value,i) => button('card', introArt(l,value) + '<small>' + (l.mode === 'story' ? '第 ' + (i+1) + ' 页　' : '') +
        (r.seen.includes(value) ? copy('↻ 再听','↻ Again') : copy('◖)) 点听','◖)) Listen')) + '</small>','ll-specimen', 'data-i="' + i + '"')).join('') + '</div></div>' +
      '<div class="ll-actions">' + (l.mode === 'story' ? button('story','◖)) 听完整故事') : '') +
      button(reviewing ? 'back-task' : 'practice',reviewing ? copy('回到这道题 →','Back to the question →') : copy('来试一试 · 10 题 →','Play 10 questions →'),'ll-primary') + '</div></div>';
  }
  function promptText(t) {
    if (directions[t.kind]) return directions[t.kind];
    if (t.kind === 'word-clue') return words[t.target].clue;
    if (t.kind.startsWith('story-')) return storyQuestions.find(row => row[0] === t.kind)[2];
    return {'same-upper':'Which sign has the same letter?','word-picture':'给这个词找一幅图。','word-build':'听词语，补上缺的字。',
      'cargo-hear':'Which picture did you hear?', 'cargo-find':'Listen. What can you find?', 'cargo-initial':'Which big letter starts this word?'}[t.kind];
  }
  function audioPrompt(t) {
    return t.kind.startsWith('listen-') || t.kind === 'word-clue' || t.kind.startsWith('story-') || t.kind === 'cargo-hear' || t.kind === 'cargo-find';
  }
  function promptArt(t) {
    if (t.kind === 'cargo-initial') return picture(t.target,t.target) + '<b class="ll-word-strip" lang="en">' + t.target + '</b>';
    if (t.kind === 'word-build') return picture(words[t.target].art,words[t.target].label) + '<b class="ll-word-strip">' + [...t.target][0] + ' □</b>';
    if (t.kind === 'word-picture' || t.kind === 'pick-picture' || t.kind === 'same-upper') return '<strong class="ll-target">' + t.target + '</strong>';
    if (t.kind.startsWith('match-')) return '<strong class="ll-target" lang="en">' + (t.kind === 'match-upper' ? t.target.toLowerCase() : t.target) + '</strong>';
    if (t.kind.startsWith('pick-')) return picture(contexts[t.target], {日:'天亮时的太阳',月:'夜晚的月亮',山:'山和河',水:'山和河'}[t.target]);
    return button('listen','<span aria-hidden="true">◖))</span><small>' + copy('听一听','Listen') + '</small>','ll-sound-tile');
  }
  function choiceArt(t,value) {
    if (t.kind === 'pick-picture') return picture(pictures[value].image,pictures[value].label);
    if (t.kind === 'word-picture') return picture(words[value].art,words[value].label);
    if (t.kind.startsWith('story-')) return picture(value,storyPages[value].title);
    if (t.kind === 'cargo-hear' || t.kind === 'cargo-find') return picture(value,value);
    return '<span lang="' + (subject === 'chinese' ? 'zh-CN':'en') + '">' + value + '</span>';
  }
  const storyReasons = {
    'story-first':'故事从把种子放进土里开始。','story-water':'水壶里的水，正好能浇到种子上。','story-shoot':'嫩绿的小芽刚刚钻出泥土。',
    'story-last':'故事的最后一页，花儿已经开了。','story-next-seed':'先种下种子，接着提壶浇水。','story-before-flower':'小芽先冒出来，长大以后才开花。',
    'story-before-water':'先把种子种进土里，接下来才需要浇水。','story-help':'提起水壶，水就能流进干干的土里。',
    'story-after-shoot':'小芽长大后，这盆花就开了。','story-after-pour':'浇了水，等了一些天，小芽从土里钻出来。'
  };
  function explanation(l,t) {
    switch(l.mode) {
      case 'char': return meaning[t.target];
      case 'pair': return 'Big ' + t.target + ' and little ' + t.target.toLowerCase() + ' are a pair.';
      case 'sign': return 'This sign shows a big ' + t.target + '.';
      case 'word': return [...t.target].join(' 和 ') + ' 组成「' + t.target + '」。' + words[t.target].clue;
      case 'story': return storyReasons[t.kind];
      case 'cargo': return t.kind === 'cargo-initial' ? 'The first letter of ' + t.target + ' is ' + t.target[0] + '. Its big letter is ' + t.correct + '.' : 'Here is ' + (t.target === 'apple' ? 'an ' : 'a ') + t.target + '.';
    }
  }
  const hints = {
    char:'看一看笔画，再想一想图里画的是什么。', word:'先听一听，再看看哪张图最合适。', story:'故事里，哪件事先发生？后来呢？',
    sign:'Look at the lines and curves. Which letter has the same shape?',
    pair:'Say the letter name. Its big and little shapes share that name.',
    cargo:'Listen to the word again. Picture it in your head.'
  };
  function companionState(pal = selectedPal()) {
    if (page === 'result') {
      return {mood:'celebrate', pose:'happy', line:copy('你拿到新徽章啦！','We did it! You earned a badge!'), key:'finish'};
    }
    if (page !== 'practice' || reviewing) return {mood:'ready', pose:'wave', line:pal.greeting, key:'greeting'};
    const r = data.active, a = r.answers[r.index], t = r.tasks[r.index];
    if (a.checked && a.draft === a.checked) {
      return a.checked === t.correct
        ? {mood:'happy', pose:'happy', line:copy('找到了！你看得真仔细！','You found it! Nice work!'), key:'correct'}
        : {mood:'gentle', pose:'thinking', line:copy('我们一起看看这道题吧。',"Let's look at this one together."), key:'retry'};
    }
    const l = currentLesson();
    const showing = a.hinted || clueShown;
    return {mood:showing ? 'thinking' : 'ready', pose:showing ? 'thinking' : 'wave',
      line:showing ? hints[l.mode] : copy('点我听提示。','Tap me for a clue.'), key:'hint-' + l.mode};
  }
  function actorLabel(pal, state) {
    if (state.key.startsWith('hint-')) return copy('听' + pal.name + '给提示', 'Hear a clue from ' + pal.name);
    return copy('听' + pal.name + '说话','Hear ' + pal.name);
  }
  function companion() {
    const pal=selectedPal(), state=companionState();
    const art='<img class="ll-companion-art" src="' + actorArt(pal,state.pose) + '" alt="">' +
      '<span class="ll-companion-name">' + pal.name + '</span>';
    return '<div class="ll-companion" data-pal="' + pal.id + '" data-mood="' + state.mood + '" lang="' + (pal.locale || 'zh-CN') + '">' +
      button('partner', art, 'll-actor', 'aria-label="' + actorLabel(pal,state) + '"') +
      '<p class="ll-bubble" aria-live="polite">' + state.line + '</p></div>';
  }
  function updateCompanion(pal = selectedPal()) {
    const node = main.querySelector('.ll-companion');
    if (!node) return;
    const state=companionState(pal);
    const image=node.querySelector('.ll-companion-art'), path=actorArt(pal,state.pose);
    if (new URL(image.src,document.baseURI).pathname !== new URL(path,document.baseURI).pathname) image.src = path;
    node.dataset.pal = pal.id;
    node.dataset.mood = state.mood;
    node.lang = pal.locale || 'zh-CN';
    node.querySelector('.ll-actor').setAttribute('aria-label', actorLabel(pal,state));
    node.querySelector('.ll-companion-name').textContent = pal.name;
    const bubble=node.querySelector('.ll-bubble');
    if (bubble.textContent !== state.line) bubble.textContent = state.line;
  }
  function practice() {
    const l=currentLesson(), r=data.active, t=r.tasks[r.index], a=r.answers[r.index];
    const checked=Boolean(a.checked), right=a.checked === t.correct, changed=a.draft !== a.checked, hasOutcome=a.first !== null;
    const feedback=checked && !changed ? '<div class="ll-feedback ' + (right ? 'is-right' : 'is-explain') + '" role="status"><span class="ll-pair">' +
      introArt(l,t.target) + '</span><strong>' + (right ? '✓ ' : '') + explanation(l,t) + '</strong>' + button('explain',copy('◖)) 听解释','◖)) Hear why'),'ll-link') + '</div>' : '';
    const outcomes = r.answers.map(entry => entry.first === null ? '' : entry.first ? 'correct' : 'incorrect');
    return '<div class="atlas-lesson-nav"><strong>' + l.title + '</strong>' +
      root.ParkAtlas.progress(outcomes, r.index, subject === 'english', 'll-track') + '</div>' +
      '<div class="atlas-practice"><section class="ll-panel atlas-workpage"><header class="ll-head"><div><small>' +
      copy('第 ' + (r.index+1) + ' / 10 题','Question ' + (r.index+1) + ' of 10') + '</small><h1>' + promptText(t) +
      '</h1></div></header><div class="ll-stage"><div class="ll-prompt">' + promptArt(t) + '</div><div class="ll-options">' + t.choices.map((v,i) => button('choose',choiceArt(t,v),
        'll-option' + (a.draft === v ? (right && !changed ? ' ll-solved' : ' ll-selected') : ''), 'data-i="' + i + '" aria-pressed="' + (a.draft === v) + '"' + (right ? ' disabled' : ''))).join('') +
      '</div></div><div class="ll-answer-status">' + (a.draft && (!checked || changed) ? '<span class="ll-pending">' + copy('已选 · 待检查','Picked · Ready to check') + '</span>' : '') + feedback + '</div>' +
      '<div class="ll-actions"><div class="ll-secondary">' + (audioPrompt(t) ? '' : listen()) +
      button('review',l.mode === 'story' ? '翻故事书' : copy('看引导卡','Look at the cards'),'ll-link') + '</div><div class="ll-advance">' +
      (!right && (!checked || changed) ? button('check',hasOutcome ? copy('检查订正','Check again') : copy('检查答案','Check'),hasOutcome ? '' : 'll-primary',!a.draft ? 'disabled' : '') : '') +
      (hasOutcome ? button('next',r.index === 9 ? copy('领徽章 →','Get my badge →') : copy('下一题 →','Next →'),'ll-primary') : '') + '</div></div></section><aside class="atlas-guide">' + companion() + palBar() + '</aside></div>';
  }
  function refreshAnswer() {
    const r=data.active, t=r.tasks[r.index], a=r.answers[r.index];
    const right=a.checked === t.correct;
    main.querySelectorAll('[data-lang-action="choose"]').forEach((node,i) => {
      const active=a.draft === t.choices[i];
      node.classList.toggle('ll-selected',active && !right);
      node.classList.toggle('ll-solved',active && right);
      node.setAttribute('aria-pressed',String(active)); node.disabled=right;
    });
    updateCompanion();
    const view=document.createElement('template');
    view.innerHTML=practice();
    for (const selector of ['.ll-answer-status','.ll-advance','.ll-track']) {
      main.querySelector(selector).replaceChildren(...view.content.querySelector(selector).childNodes);
    }
  }
  function resultPage() {
    const lesson = currentLesson(), last = data.history.at(-1);
    const locale = copy('zh', 'en');
    const award = Badges.badge(subject, lesson.id, locale);
    const stage = Badges.awardStage(award,
      data.history.length === 1 ? copy('获得课程徽章', 'You earned a new badge!') : copy('又一次完成探索', 'Another adventure complete!'),
      copy('完成「' + lesson.title + '」的 10 个任务！', 'You finished all 10 tasks in “' + lesson.title + '”!'));
    let bonus = '';
    if (summary(subject).rounds === 1) {
      const milestone = Badges.badge(subject, null, locale);
      bonus = '<figure class="ll-collectible" data-earned="true" data-badge-id="' + milestone.id +
        '"><img src="' + milestone.image + '" width="68" height="68" alt=""><figcaption><strong>' + milestone.name +
        '</strong><span>' + copy('第一次完成绿洲课程，也点亮了这枚徽章。', 'Your first lesson in Letter Bay earned this badge, too.') +
        '</span></figcaption></figure>';
    }
    return '<div class="ll-result badge-result">' + stage + bonus +
      companion() + '<p>' + copy('完成 10 题 · 首次答对 ' + last.firstCorrect + ' 题', '10 questions finished · ' + last.firstCorrect + ' right on your first try') + '</p>' +
      (last.hinted || last.corrected ? '<p>' + copy('用过提示 ' + last.hinted + ' 题 · 订正 ' + last.corrected + ' 题',
        'Hints used: ' + last.hinted + ' · Corrections: ' + last.corrected) + '</p>' : '') +
      '<div class="ll-actions"><button type="button" class="ll-primary" data-park-action="badges">' +
      copy('我的徽章册 →', 'My badge album →') + '</button>' + button('start',copy('再玩一轮','Play again')) +
      button('map',copy('回到学科地图','Back to the map')) + '</div></div>';
  }
  function render() {
    if ((page === 'intro' || page === 'practice') && data?.active && root.NumberForestCache?.supported) {
      const round = data.active;
      const keys = round.tasks.slice(round.index, round.index + 2).flatMap(questionClips);
      const clips = lessonClips(subject, selectedPal().id, keys);
      root.NumberForestCache.primeAudio(clips.map(clip => clip.url));
    }
    shell(page === 'catalog' ? catalog() : page === 'result' ? resultPage() : (page === 'intro' || reviewing) ? intro() : practice());
    if (page === 'result') Badges.reveal(main.querySelector('.badge-reveal'));
  }
  function onError(err) {
    const node=errorNotice();
    if (node) { node.hidden=false; node.dataset.error='save'; node.textContent=copy('这次记录未能保存，请留在这里重试。' + (err?.message || ''), 'Your progress could not be saved. Stay here and try again.'); }
  }
  function playTask() {
    const r=data.active;
    play(questionClips(r.tasks[r.index]));
  }
  function start(id = courseId) {
    const l=courseFor(id);
    if (l.subjectId !== subject) throw new Error('这节课属于另一个园区。');
    if (courseId !== l.id || !data) {
      const record=dataFor(l.id);
      courseId=l.id; data=record; savedSnapshot=JSON.stringify(data);
    }
    if (!data.active) { data.active=newRound(courseId); save(); }
    reviewing=false; switchingPal=false; clueShown=false;
    page=data.active.phase;
    render(); focus(); restartTimer();
    if (page === 'practice' && listenOn()) playTask();
  }
  function handle(e) {
    const node=e.target.closest('button[data-lang-action]');
    if (!node || node.disabled || !subject) return;
    const action=node.dataset.langAction, idx=Number(node.dataset.i), l=currentLesson(), r=data?.active;
    const a=r?.answers[r.index], t=r?.tasks[r.index];
    try {
      if (dirty) persist();
      if (action === 'map') { root.ParkShell.openMap(); return; }
      if (action === 'catalog') { open(subject); return; }
      if (action === 'filter') {
        filter=['',...coursesOf(subject).map(c => c.category)][idx] || '';
        main.querySelectorAll('[data-lang-action="filter"]').forEach(b => b.setAttribute('aria-pressed',String(b === node)));
        main.querySelector('.ll-shelf').innerHTML=courseCards();
        return;
      }
      if (action === 'start') { stop(); start(node.dataset.courseId || courseId); return; }
      if (action === 'pals') { showPalDialog(); return; }
      if (action === 'pal-close') { closePalDialog(); return; }
      if (action === 'pal' || action === 'pal-voice') {
        const pal = l.companions.find(p => p.id === node.dataset.value);
        if (!pal) return;
        if (action === 'pal-voice') {
          if (greeting === pal.id) stop(); else hearGreeting(pal.id);
          return;
        }
        store().set('pal.' + subject,pal.id);
        stop(); patchPals(); closePalDialog();
        if (listenOn()) hearGreeting(pal.id);
        return;
      }
      if (action === 'story' && l.mode === 'story') {
        for (const page of l.items) if (!r.seen.includes(page)) r.seen.push(page);
        save(); render(); play(l.items.map(p => 'story-' + p)); return;
      }
      if (action === 'card') {
        const v=l.items[idx];
        if (!r.seen.includes(v)) r.seen.push(v);
        save(); node.querySelector('small').textContent=(l.mode === 'story' ? '第 ' + (idx+1) + ' 页　' : '') + copy('↻ 再听','↻ Again');
        play(l.mode === 'pair' ? [v.toLowerCase()] : explainClips(l,v)); return;
      }
      if (action === 'practice' || action === 'back-task') {
        stop(); reviewing=false; page=r.phase='practice'; save(); render(); focus(); restartTimer();
        if (listenOn()) playTask();
        return;
      }
      if (action === 'listen') { playTask(); return; }
      if (action === 'partner') {
        if (page === 'catalog') {
          hearGreeting(node.closest('.ll-companion').dataset.pal);
          return;
        }
        const state = companionState();
        if (state.key.startsWith('hint-')) {
          clueShown = true;
          if (a.first === null && !a.hinted) { accrue(); a.hinted = true; save(); restartTimer(); }
          updateCompanion();
        }
        play([state.key], true);
        return;
      }
      if (action === 'review') {
        if (a.first === null) a.hinted=true;
        accrue(); save(); reviewing=true; stop(); render(); focus();
        return;
      }
      if (action === 'choose') {
        a.draft=t.choices[idx]; accrue(); save(); refreshAnswer(); restartTimer();
        main.querySelector('[data-lang-action="choose"][data-i="' + idx + '"]')?.focus({preventScroll:true});
        return;
      }
      if (action === 'check') {
        accrue(); check(t,a); save(); refreshAnswer();
        main.querySelector('[data-lang-action="next"]')?.focus({preventScroll:true});
        if (listenOn()) root.NumberForestSpeech.playClips([
          ...lessonClips(subject, selectedPal().id, [companionState().key], true),
          ...lessonClips(subject, selectedPal().id, explainClips(l,t.target,t))
        ]);
        return;
      }
      if (action === 'explain') { play(explainClips(l,t.target,t)); return; }
      if (action === 'next' && a.first !== null) {
        stop(); accrue(); clueShown=false;
        if (r.index === r.tasks.length-1) {
          data.history.push({ ...totals(r.answers), finishedAt: Date.now(), evidence: r.answers.map((answer, i) => ({
            kind: r.tasks[i].kind, target: r.tasks[i].target, first: answer.first,
            corrected: answer.corrected, hinted: answer.hinted, elapsedMs: Math.round(answer.elapsedMs)
          })) }); data.active=null; page='result';
        } else r.index++;
        save(); render(); focus(); restartTimer();
        if (listenOn()) {
          if (page === 'result') play(['finish'], true);
          else playTask();
        }
      }
    } catch (err) { onError(err); }
  }
  function open(next,id) {
    if (!Object.hasOwn(lessons,next)) throw new Error('未知学科。');
    if (id && courseFor(id).subjectId !== next) throw new Error('这节课属于另一个园区。');
    leave();
    subject=next; page='catalog'; filter=''; paused=false;
    if (id) start(id); else { render(); focus(); }
  }
  function resume(next,id) { open(next,id || recent(next)?.courseId || lessons[next].id); }
  function discard() {
    stop();
    subject=null; courseId=null; page=''; data=null; savedSnapshot=null; startTime=null;
    dirty=false; reviewing=false; switchingPal=false; paused=false; filter='';
  }
  function leave() {
    if (!subject) return;
    stop(); accrue();
    try { persist(dirty || page === 'practice' && !reviewing); }
    catch(err) { dirty=true; restartTimer(); throw err; }
    discard();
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
  function recordsFor(subjectId,id) {
    if (id) return coursesOf(subjectId).filter(l => l.id === id);
    return coursesOf(subjectId);
  }
  function summary(subjectId,id) {
    const total={rounds:0,firstCorrect:0,hinted:0,corrected:0};
    for (const l of recordsFor(subjectId,id)) for (const h of dataFor(l.id).history) {
      total.rounds++;
      for (const k of ['firstCorrect','hinted','corrected']) total[k]+=h[k];
    }
    return total;
  }
  function recent(subjectId,id) {
    let newest=null;
    for (const l of recordsFor(subjectId,id)) {
      const r=dataFor(l.id).active;
      if (r && (!newest || r.updatedAt >= newest.updatedAt)) newest={courseId:l.id,lessonId:l.id,title:l.title,
        round:r.phase === 'intro' ? 0 : r.index+1,updatedAt:r.updatedAt || 0};
    }
    return newest;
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
    return [...coursesById.values()].map(l => ({subject:l.subjectId,id:l.id,courseId:l.id,lessonId:l.id,title:l.title,
      area:l.area,category:l.category,keywords:l.keywords.slice(),order:coursesOf(l.subjectId).indexOf(l)+1}));
  }
  root.ForestLanguages=Object.freeze({open,resume,leave,discard,pause,unpause,summary,recent,courses,lastLesson: id => Boolean(recent(id))});
})(globalThis);
