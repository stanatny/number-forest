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
        { id: 'shasha', name: '沙沙', about: '爱画画的廓狐', prop: '随身带着速写本，遇见有趣的形状就画下来。', hint: '看看笔画，再看看图。' },
        { id: 'momo', name: '墨墨', about: '爱讲故事的小龟', prop: '背着一本小书，总想知道下一页发生了什么。', hint: '想一想，这个字在故事里指什么？' }
      ] },
    english: { id: 'alphabet-a-d', area: '字母海湾', subject: '英语', title: '认识 A–D 大小写',
      keywords: ['字母', '大小写', '英文', '配对', 'ABCD', 'alphabet'], items: letters, cover: 'bay', badge: '海湾字母章', icon: '★', companions: [
        { id: 'paopao', name: '泡泡', about: '爱收集声音的海獭', prop: '把贝壳贴在耳边，听听今天海湾里有什么声音。', hint: '听清字母的名字，再看看形状。' },
        { id: 'fanfan', name: '帆帆', about: '爱送信的海鹦', prop: '围着条纹围巾，带着一封封信找字母朋友。', hint: '试着给字母找它的大小写伙伴。' }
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
  const cargo = { apple:'苹果', boat:'小船', cat:'小猫', dog:'小狗' };
  const courseRows = [
    ['chinese','hanzi-sun-moon','认识日月山水','char','识字','听字音，用图画认四个字。','日 · 月',characters],
    ['chinese','hanzi-living-words','把字读成生活词','word','词语','拼出词语，听线索给画面挂牌。','日出',Object.keys(words)],
    ['chinese','hanzi-seed-story','听故事：种子长大了','story','听故事','翻一翻图画，找出种子故事的先后。','小芽',Object.keys(storyPages)],
    ['english','alphabet-signs','听辨大写 A–D','sign','认字母','从两扇门开始，听名字、找门牌。','A B',letters],
    ['english','alphabet-a-d','认识 A–D 大小写','pair','大小写','帮字母把信送到大小写伙伴手中。','Aa Bb',letters],
    ['english','harbor-first-words','听懂海湾里的英语词','cargo','听指令','听英语找苹果、小船、小猫和小狗。','apple',Object.keys(cargo)]
  ];
  const extras = {
    word:{ badge:'绿洲词语章', icon:'✤', hint:'hint-word', keywords:['组词','生活词','听解释','补字','词义'] },
    story:{ badge:'种子故事章', icon:'✿', hint:'hint-story', keywords:['排序','图画故事','听故事','先后','理解','复述'] },
    sign:{ badge:'海湾门牌章', icon:'A', hint:'hint-en', keywords:['听辨','大写','字母名','字形','ABCD'] },
    cargo:{ badge:'海湾听力章', icon:'⚓', hint:'hint-cargo', keywords:['单词','词汇','口语','听指令','英语听力'] }
  };
  const coursesById = new Map(courseRows.map(([subject,id,title,mode,category,goal,sample,items]) => {
    const base = lessons[subject], extra = extras[mode] || {};
    return [id, {...base,...extra,id,title,mode,category,goal,sample,items,subjectId:subject,
      keywords:[...new Set([base.area,category,...(extra.keywords || base.keywords)])]}];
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
  const model = { lessons, coursesById, explainClips, tasksFor, questionClips, newRound, check, totals };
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
  let startTime = null, dirty = false, paused = false, savedSnapshot = null;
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
  function play(ids, character = false) {
    const clips = ids.map(id => ({ url: media + 'voice/' + id + '.mp3', channel: character ? 'character' : 'narration' }));
    root.NumberForestSpeech.playClips(clips);
  }
  function errorNotice() {
    return main.querySelector('.ll-pal-dialog[open] .ll-dialog-error') || main.querySelector('.ll > .ll-error');
  }
  root.addEventListener('numberforest:speech', event => {
    if (!subject) return;
    const {channel, status} = event.detail;
    if (greeting) {
      if (channel !== 'character' || !['loading','playing'].includes(status)) greeting = null;
      paintGreeting(status);
    }
    if (status === 'unavailable') {
      const notice = errorNotice();
      if (notice) { notice.hidden = false; notice.textContent = '这段录音没有加载成功。请再点一次听音按钮，或回到学科地图。'; }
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
  const paintings = new Set([...Object.keys(storyPages),...Object.keys(cargo),...Object.values(words).map(w => w.art)]);
  function picture(file, alt = '') {
    return '<img class="ll-picture" src="' + media + file + (paintings.has(file) ? '.webp' : '.svg') + '" alt="' + alt + '">';
  }
  function palFace(pal) { return '<img class="ll-face" src="' + media + pal.id + '.webp" alt="">'; }
  let greeting = null;
  function choiceLabel(name, selected) { return selected ? '✓ 正在陪我' : '选' + name + '陪我'; }
  function palCards() {
    const l = currentLesson(), active = selectedPal();
    return '<div class="ll-roster">' + l.companions.map(p => {
      const selected = p.id === active.id;
      const portrait = '<img class="ll-portrait-art" src="' + media + l.cover + '.webp" alt="">' +
        '<span class="ll-hear"><span class="ll-play-symbol" aria-hidden="true"></span><span class="ll-voice-label">听介绍</span></span>';
      return '<article class="ll-character ll-' + p.id + '" data-pal="' + p.id + '" data-chosen="' + selected + '">' +
        button('pal-voice',portrait,'ll-portrait','data-value="' + p.id + '" data-name="' + p.name + '" aria-label="听' + p.name + '自我介绍" aria-pressed="false"') +
        '<div class="ll-character-info"><h3>' + p.name + '</h3><b>' + p.about + '</b><p>' + p.prop + '</p>' +
        button('pal',choiceLabel(p.name,selected),'ll-choose-pal','data-value="' + p.id + '" aria-label="选' + p.name + '做学习伙伴" aria-pressed="' + selected + '"') +
        '</div></article>';
    }).join('') + '</div>';
  }
  function palBar() {
    const pal = selectedPal();
    return '<div class="ll-palbar">' + palFace(pal) + '<b class="ll-pal-name">' + pal.name + '</b>' +
      button('pals','换伙伴','ll-link','aria-haspopup="dialog" aria-controls="ll-pal-dialog" aria-expanded="false"') +
      '</div><dialog id="ll-pal-dialog" class="ll-pal-dialog" aria-labelledby="ll-dialog-title"></dialog>';
  }
  function showPalDialog() {
    const dialog = main.querySelector('.ll-pal-dialog');
    stop(); accrue(); switchingPal = true;
    dialog.innerHTML = '<div class="ll-dialog-heading"><h2 id="ll-dialog-title">选一个学习伙伴</h2>' +
      button('pal-close','返回练习','ll-link') + '</div>' + palCards() +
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
      node.setAttribute('aria-label',(active ? '停止' : '听') + node.dataset.name + '自我介绍');
      node.querySelector('.ll-voice-label').textContent = active ? status === 'loading' ? '准备中' : '在说话' : '听介绍';
    });
  }
  function hearGreeting(id) {
    const notice = errorNotice();
    if (notice) notice.hidden = true;
    play([id],true);
    const status = document.documentElement.dataset.voice;
    if (status === 'loading' || status === 'playing') greeting = id;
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
    if (bar) {
      bar.querySelector('img').src = media + pal.id + '.webp';
      bar.querySelector('.ll-pal-name').textContent = pal.name;
    }
    const hint=main.querySelector('.ll-hint');
    if (hint) hint.textContent = pal.name + '：' + hintText();
  }
  function listen(label = '听题目') { return button('listen', '<span aria-hidden="true">◖))</span> ' + label, 'll-listen'); }
  function shell(content) {
    let section=main.querySelector('.ll');
    if (!section || section.dataset.subject !== subject) {
      main.innerHTML='<section class="ll ll-' + subject + '" data-subject="' + subject + '"><div class="ll-tools"></div><div class="ll-content"></div><p class="ll-error" role="alert" hidden></p></section>';
      section=main.querySelector('.ll'); section.onclick=handle;
    }
    const l=currentLesson();
    section.querySelector('.ll-tools').innerHTML = (page === 'catalog' ? button('map','← 学科地图','ll-link') : button('catalog','← 课程目录','ll-link')) +
      '<span>' + l.subject + ' · ' + l.area + '</span>';
    section.querySelector('.ll-content').innerHTML=content;
  }
  const tileLabel = {sign:'A B',pair:'Aa'};
  function courseCards() {
    return coursesOf(subject).filter(l => !filter || l.category === filter).map(l => {
      const hasRound=Boolean(dataFor(l.id).active), order=coursesOf(subject).indexOf(l)+1;
      const artImages={char:'word-moon',word:'word-rising',story:'sprout',cargo:'boat'};
      const art=artImages[l.mode] ? picture(artImages[l.mode]) : '<span aria-hidden="true">' + tileLabel[l.mode] + '</span>';
      return '<article class="ll-lesson"><div class="ll-ticket ll-ticket-' + l.mode + '">' + art + '</div>' +
        '<div class="ll-lesson-copy"><small>第 ' + order + ' 课 · ' + l.category + '</small><h3>' + l.title + '</h3><p>' + l.goal + '</p></div>' +
        button('start',hasRound ? '继续学习 →' : '开始学习 →','ll-enter','data-course-id="' + l.id + '" aria-label="' + (hasRound ? '继续' : '开始') + l.title + '"') + '</article>';
    }).join('');
  }
  function catalog() {
    const l = currentLesson();
    return '<header class="ll-region"><div class="ll-region-heading"><div><h1>' + l.area + '</h1><p>' +
      (subject === 'chinese' ? '跟着伙伴读字、组词、听故事。' : '跟着伙伴认门牌、送字母信、听英语。') +
      '</p></div><h2>选一个学习伙伴</h2></div>' + palCards() + '</header><section class="ll-catalog"><div class="ll-catalog-head"><h2>选一节课</h2><div class="ll-filters" aria-label="按知识点筛选">' +
      ['',...coursesOf(subject).map(c => c.category)].map((v,i) => button('filter',v || '全部','ll-filter','data-i="' + i + '" aria-pressed="' + (filter === v) + '"')).join('') +
      '</div></div><div class="ll-shelf">' + courseCards() + '</div></section>';
  }
  function introArt(l,value) {
    switch(l.mode) {
      case 'char': return picture(pictures[value].image,pictures[value].label) + '<strong>' + value + '</strong>';
      case 'word': return picture(words[value].art,words[value].label) + '<strong>' + value + '</strong>';
      case 'story': return picture(value,storyPages[value].title) + '<b>' + storyPages[value].title + '</b>';
      case 'cargo': return picture(value,cargo[value]) + '<b lang="en">' + value + '</b>';
      case 'sign': return '<strong class="ll-letter-upper" lang="en">' + value + '</strong>';
      case 'pair': return '<span class="ll-letter-upper" lang="en">' + value + '</span><strong lang="en">' + value.toLowerCase() + '</strong>';
    }
  }
  function intro() {
    const l = currentLesson(), r = data.active;
    return '<div class="ll-panel"><header class="ll-head"><div><h1>' + l.title + '</h1><p>' + (l.mode === 'story' ? '按顺序听四页故事' : '点图卡，听一听') + '</p></div>' + palBar() + '</header>' +
      '<div class="ll-cards">' + l.items.map((value,i) => button('card', introArt(l,value) + '<small>' + (l.mode === 'story' ? '第 ' + (i+1) + ' 页　' : '') +
        (r.seen.includes(value) ? '↻ 再听' : '◖)) 点听') + '</small>','ll-specimen', 'data-i="' + i + '"')).join('') + '</div>' +
      '<div class="ll-actions">' + (l.mode === 'story' ? button('story','◖)) 听完整故事') : '') +
      button(reviewing ? 'back-task' : 'practice',reviewing ? '回到这道题 →' : '来试一试 · 10 题 →','ll-primary') + '</div></div>';
  }
  function promptText(t) {
    if (directions[t.kind]) return directions[t.kind];
    if (t.kind === 'word-clue') return words[t.target].clue;
    if (t.kind.startsWith('story-')) return storyQuestions.find(row => row[0] === t.kind)[2];
    return {'same-upper':'哪扇门上是一样的字母？','word-picture':'给这个词找一幅图。','word-build':'听词语，补上缺的字。',
      'cargo-hear':'你听到的是哪一个？','cargo-find':'听英语，帮帆帆找一找。','cargo-initial':'看英语词卡，第一个字母的大写是什么？'}[t.kind];
  }
  function audioPrompt(t) {
    return t.kind.startsWith('listen-') || t.kind === 'word-clue' || t.kind.startsWith('story-') || t.kind === 'cargo-hear' || t.kind === 'cargo-find';
  }
  function promptArt(t) {
    if (t.kind === 'cargo-initial') return picture(t.target,cargo[t.target]) + '<b class="ll-word-strip" lang="en">' + t.target + '</b>';
    if (t.kind === 'word-build') return picture(words[t.target].art,words[t.target].label) + '<b class="ll-word-strip">' + [...t.target][0] + ' □</b>';
    if (t.kind === 'word-picture' || t.kind === 'pick-picture' || t.kind === 'same-upper') return '<strong class="ll-target">' + t.target + '</strong>';
    if (t.kind.startsWith('match-')) return '<strong class="ll-target" lang="en">' + (t.kind === 'match-upper' ? t.target.toLowerCase() : t.target) + '</strong>';
    if (t.kind.startsWith('pick-')) return picture(contexts[t.target], {日:'天亮时的太阳',月:'夜晚的月亮',山:'山和河',水:'山和河'}[t.target]);
    return button('listen','<span aria-hidden="true">◖))</span><small>听一听</small>','ll-sound-tile');
  }
  function choiceArt(t,value) {
    if (t.kind === 'pick-picture') return picture(pictures[value].image,pictures[value].label);
    if (t.kind === 'word-picture') return picture(words[value].art,words[value].label);
    if (t.kind.startsWith('story-')) return picture(value,storyPages[value].title);
    if (t.kind === 'cargo-hear' || t.kind === 'cargo-find') return picture(value,cargo[value]);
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
      case 'pair': return t.target + ' 的小写是 ' + t.target.toLowerCase() + '。';
      case 'sign': return '这扇门上写着大写 ' + t.target + '。';
      case 'word': return [...t.target].join(' 和 ') + ' 组成「' + t.target + '」。' + words[t.target].clue;
      case 'story': return storyReasons[t.kind];
      case 'cargo': return t.kind === 'cargo-initial' ? t.target + ' 开头是 ' + t.target[0] + '，大写是 ' + t.correct + '。' : t.target + ' 是「' + cargo[t.target] + '」。';
    }
  }
  function hintText() {
    const l=currentLesson();
    return {word:'听完整个词，再看看图里发生了什么。', story:'想一想，哪件事先发生，后来又发生了什么。',
      cargo:'再听一次英语。遇到词卡时，可以看看开头的字母。'}[l.mode] || selectedPal().hint;
  }
  function practice() {
    const l=currentLesson(), r=data.active, t=r.tasks[r.index], a=r.answers[r.index];
    const checked=Boolean(a.checked), right=a.checked === t.correct, changed=a.draft !== a.checked, hasOutcome=a.first !== null;
    const feedback=checked && !changed ? '<div class="ll-feedback ' + (right ? 'is-right' : 'is-explain') + '" role="status"><span class="ll-pair">' +
      introArt(l,t.target) + '</span><strong>' + (right ? '✓ ' : '') + explanation(l,t) + '</strong>' + button('explain','◖)) 听解释','ll-link') + '</div>' : '';
    return '<div class="ll-panel"><header class="ll-head"><div><small>第 ' + (r.index+1) + ' / 10 题</small><h1>' + promptText(t) + '</h1></div>' + palBar() + '</header>' +
      '<div class="ll-track" aria-hidden="true">' + r.answers.map((entry,i) => '<i class="' + (entry.first !== null ? 'done' : i === r.index ? 'here' : '') + '"></i>').join('') + '</div>' +
      '<div class="ll-stage"><div class="ll-prompt">' + promptArt(t) + '</div><div class="ll-options">' + t.choices.map((v,i) => button('choose',choiceArt(t,v),
        'll-option' + (a.draft === v ? (right && !changed ? ' ll-solved' : ' ll-selected') : ''), 'data-i="' + i + '" aria-pressed="' + (a.draft === v) + '"' + (right ? ' disabled' : ''))).join('') +
      '</div></div><div class="ll-answer-status">' + (a.draft && (!checked || changed) ? '<span class="ll-pending">已选 · 待检查</span>' : '') + feedback + '</div>' +
      '<div class="ll-actions"><div class="ll-secondary">' + (audioPrompt(t) ? '' : listen()) + button('hint','给我一点提示','ll-link') +
      button('review',l.mode === 'story' ? '翻故事书' : '看引导卡','ll-link') + '</div><div class="ll-advance">' +
      (!right && (!checked || changed) ? button('check',hasOutcome ? '检查订正' : '检查答案',hasOutcome ? '' : 'll-primary',!a.draft ? 'disabled' : '') : '') +
      (hasOutcome ? button('next',r.index === 9 ? '领徽章 →' : '下一题 →','ll-primary') : '') + '</div></div>' +
      (a.hinted ? '<p class="ll-hint">' + selectedPal().name + '：' + hintText() + '</p>' : '') + '</div>';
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
    const view=document.createElement('template');
    view.innerHTML=practice();
    for (const selector of ['.ll-answer-status','.ll-advance','.ll-track']) {
      main.querySelector(selector).replaceChildren(...view.content.querySelector(selector).childNodes);
    }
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
    const node=errorNotice();
    if (node) { node.hidden=false; node.textContent='这次记录未能保存，请留在这里重试。' + (err?.message || ''); }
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
    reviewing=false; switchingPal=false;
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
      if (action === 'start') { start(node.dataset.courseId || courseId); return; }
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
        save(); node.querySelector('small').textContent=(l.mode === 'story' ? '第 ' + (idx+1) + ' 页　' : '') + '↻ 再听';
        play(l.mode === 'pair' ? [v.toLowerCase()] : explainClips(l,v)); return;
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
          if (listenOn()) play([l.hint || (subject === 'english' ? 'hint-en' : 'hint-cn')]);
        }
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
        if (listenOn()) play(explainClips(l,t.target,t));
        return;
      }
      if (action === 'explain') { play(explainClips(l,t.target,t)); return; }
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
