(function (root) {
  'use strict';

  const Badges = root.ParkBadges || (typeof module === 'object' && module.exports && require('./park-badges.js')(root));
  const media = 'assets/languages/';
  const letters = ['A', 'B', 'C', 'D'];
  const letterGroups = ['ABCD','EFGH','IJKL','MNOP','QRSTU','VWXYZ'];
  const firstLetterGroup = letterGroups[0];
  function groupOf(round) { return round?.letterGroup || firstLetterGroup; }
  function groupItems(course,round) { return course.mode==='pair' ? [...groupOf(round)] : course.items; }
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
    'word-picture': '自己读一读这个词，再选一幅意思相同的图。'
  };
  const signs = {
    日:{art:'word-rising', description:'天边升起一个明亮的圆盘。'},
    月:{art:'word-moon', description:'夜空中一道弯弯的亮光。'},
    山:{art:'word-mountain', description:'远处一座座高耸的尖峰。'},
    水:{art:'word-river', description:'溪流顺着两岸向前流淌。'}
  };
  const signInstruction = '看图，选一张意思相同的字牌。';
  const meaning = { 日: '日，在这里表示太阳。', 月: '月，在这里表示月亮。', 山: '山，指高高的山峰。', 水: '水，小河里流动着水。' };

  function shuffle(array, random) {
    const result = array.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const at = Math.floor(random() * (i + 1));
      [result[i], result[at]] = [result[at], result[i]];
    }
    return result;
  }
  function pilotTasks(subject, random = Math.random, group = firstLetterGroup) {
    const en = subject === 'english';
    const choices = en ? [...group] : lessons[subject].items;
    let templates;
    if (en) {
      const kinds = ['listen-upper','match-lower','listen-lower','match-upper'];
      const partners = ['match-lower','listen-upper','match-upper','listen-lower'];
      templates = choices.map((target,i)=>[kinds[i % 4],target]);
      templates.push(...choices.map((target,i)=>[partners[i%4],target]));
      if(choices.length === 4){
        const review = shuffle(choices,random);
        templates.push(['match-upper',review[0]],['listen-lower',review[1]]);
      }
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
    ['chinese','hanzi-sun-moon','认识日月山水','char','characters','听字音，用图画认四个字。','日 · 月',characters],
    ['chinese','hanzi-living-words','把字读成生活词','word','words','拼出词语，听线索给画面挂牌。','日出',Object.keys(words)],
    ['chinese','hanzi-seed-story','听故事：种子长大了','story','stories','翻一翻图画，找出种子故事的先后。','小芽',Object.keys(storyPages)],
    ['english','alphabet-signs','Spot the big letters','sign','letter-names','Listen for A, B, C and D on the signs by the sea.','A B',letters],
    ['english','alphabet-a-d','Big and little letters','pair','letter-pairs','Match A–Z in six letter groups. Tap each card to hear its name.','Aa Bb',letters],
    ['english','harbor-first-words','Listen at the docks','cargo','first-words','Listen for an apple, a boat, a cat and a dog.','apple',cargo]
  ];
  const languageTopics = {
    characters:{title:'识字', mark:'字'}, words:{title:'词语', mark:'词'}, stories:{title:'听故事', mark:'♫'},
    'letter-names':{title:'Letter names', mark:'A'}, 'letter-pairs':{title:'Letter pairs', mark:'Aa'},
    'first-words':{title:'First words', mark:'♫'}
  };
  const keywordsByMode = {
    char:['听音','日','月','山','水','看图','认字','字形'],
    word:['组词','生活词','听解释','补字','词义','日出','月亮','高山','河水'],
    story:['排序','图画故事','先后','理解','复述','种子','浇水'],
    sign:['字母','听辨','大写','字母名','字形','ABCD','alphabet','uppercase','capital letters','A–D'],
    pair:['字母','英文','大小写','配对','ABCD','alphabet','match','matching','uppercase','lowercase','A–Z',...letterGroups],
    cargo:['单词','词汇','口语','听指令','英语听力','sounds','listening','vocabulary',...cargo]
  };
  function awardFields(subject, id) {
    const award = Badges.badge(subject, id, subject === 'english' ? 'en' : 'zh');
    return {badge: award.name, icon: award.glyph};
  }
  for (const [subject, lesson] of Object.entries(lessons)) Object.assign(lesson, awardFields(subject, lesson.id));
  const coursesById = new Map(courseRows.map(([subject,id,title,mode,categoryId,goal,sample,items], index) => {
    const base = lessons[subject], category = languageTopics[categoryId].title;
    return [id, {...base,...awardFields(subject,id),id,title,mode,categoryId,category,goal,sample,items,subjectId:subject,
      curriculumOrder:index, description:goal, keywords:[base.area,category,...keywordsByMode[mode],
        ...(subject === 'english' ? ['英语','字母海湾'] : ['语文','汉字'])]}];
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
  function tasksFor(id, random = Math.random, group = firstLetterGroup) {
    const course = courseFor(id), items = course.items;
    if (course.mode === 'char' || course.mode === 'pair') return pilotTasks(course.subjectId, random, letterGroups.includes(group) ? group : firstLetterGroup);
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
    if (kind === 'word-picture') return ['word-read-picture'];
    if (kind.startsWith('pick-') && kind !== 'pick-picture') return ['pick-sign'];
    if (kind === 'word-build') return [kind,'say-' + words[target].id];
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
  function newRound(subject, letterGroup = firstLetterGroup) {
    const group=letterGroups.includes(letterGroup)?letterGroup:firstLetterGroup;
    return { ...(courseFor(subject).mode==='pair'?{letterGroup:group}:{}), phase: 'intro', updatedAt: Date.now(), index: 0, seen: [], tasks: tasksFor(subject,Math.random,group),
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
  const model = { letterGroups, lessons, coursesById, explainClips, tasksFor, questionClips, lessonClips, newRound, check, totals };
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (!root.document) return;

  const main = root.document.getElementById('main');
  const store = () => root.ForestLearners;
  const key = id => 'course.' + courseFor(id).id;
  function dataFor(id) {
    const course = courseFor(id);
    const record = store().get(key(id), { version: 1, active: null, history: [] });
    const validRound = round => {
      if(course.mode==='pair' && !letterGroups.includes(groupOf(round))) return false;
      const items = groupItems(course,round);
      return !round || (['practice', 'intro'].includes(round.phase) && Number.isInteger(round.index) &&
      round.index >= 0 && round.index < 10 && Array.isArray(round.seen) && round.seen.every(v => items.includes(v)) &&
      Array.isArray(round.tasks) && round.tasks.length === 10 && round.tasks.every(t => {
        if (!t || !items.includes(t.target) || !allowedKind(course,t)) return false;
        const options = course.mode==='pair'?items.map(v=>correctFor(t.kind,v)):optionsFor(course,t.kind);
        return t.correct === correctFor(t.kind,t.target) && Array.isArray(t.choices) &&
          t.choices.length >= 2 && t.choices.length <= 4 && new Set(t.choices).size === t.choices.length &&
          t.choices.includes(t.correct) && t.choices.every(v => options.includes(v));
      }) && Array.isArray(round.answers) && round.answers.length === 10 && round.answers.every((a,i) =>
        a && [null, true, false].includes(a.first) && [a.draft,a.checked].every(v => v === '' || round.tasks[i].choices.includes(v)) &&
        Number.isFinite(a.elapsedMs) && a.elapsedMs >= 0));
    };
    if (record?.version !== 1 || !Array.isArray(record.history) || !record.history.every(h =>
      h && ['firstCorrect','hinted','corrected'].every(k => Number.isInteger(h[k]) && h[k] >= 0 && h[k] <= 10)) || !validRound(record.active) || (record.groupRounds &&
        !Object.entries(record.groupRounds).every(([group,round])=>round && letterGroups.includes(group) && groupOf(round)===group && validRound(round)))) {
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
  let subject = null, courseId = null, data = null, page = '', reviewing = false, switchingPal = false;
  const directoryState = {categoryId:'all', query:''};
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
  function palCards() {
    const buddies = currentLesson().companions.map(pal => ({...pal, fallback:actorArt(pal, 'wave')}));
    return root.ParkAtlas.buddyCards(buddies, selectedPal().id, subject === 'english');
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
    dialog.querySelector('[data-buddy-action="pick"][aria-pressed="true"]').focus({preventScroll:true});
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
    root.ParkAtlas.showBuddyVoice(main, greeting, status, subject === 'english');
  }
  function hearGreeting(id) {
    const notice = errorNotice();
    if (notice) notice.hidden = true;
    play(['greeting'],true,id);
    const status = document.documentElement.dataset.voice;
    if (status === 'loading' || status === 'playing') {
      greeting = id;
    }
    paintGreeting(status);
  }
  function patchPals() {
    const pal = selectedPal();
    root.ParkAtlas.selectBuddy(main, pal.id, subject === 'english');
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
  function languageGroups({categoryId, query}) {
    const rows = coursesOf(subject).filter(course => categoryId === 'all' || course.categoryId === categoryId);
    const grouped = new Map();
    for (const course of root.NumberForestCatalog.select(rows, {query})) {
      if (!grouped.has(course.categoryId)) {
        grouped.set(course.categoryId, {category:{id:course.categoryId, ...languageTopics[course.categoryId]}, chapters:[]});
      }
      grouped.get(course.categoryId).chapters.push(course);
    }
    return [...grouped.values()];
  }
  // Original rounds awarded their badge at completion. Keep that award even when their archived score is low.
  function passedRound(round) { return !Object.hasOwn(round,'stars') || roundStars(round) > 0; }
  function completedGroups(record) { return new Set(record.history.filter(passedRound).map(groupOf)); }
  function roundStars(round) {
    if (Array.isArray(round.evidence) && (round.evidence.length!==10 ||
        round.evidence.some(answer=>typeof answer?.first!=='boolean'))) return null;
    return root.LessonStars.evaluate(round.firstCorrect,10);
  }
  function courseCard(l, order, parentStatus) {
    const record = dataFor(l.id);
    const progress = summary(subject,l.id);
    const status = [];
    if (record.active) status.push(copy('继续学习','Continue'));
    if (l.mode==='pair' && record.history.length) status.push(completedGroups(record).size+' / '+letterGroups.length+' groups');
    if (progress.bestStars !== null && parentStatus !== 'unlearned') {
      status.push(progress.bestStars===0 && !progress.passedRounds ? copy('再练一轮','Try again') : copy('最高 ','Best ')+root.LessonStars.marks(progress.bestStars));
    }
    order = root.ParkLearningPaths.position(subject,l.id) ?? order;
    return root.ParkAtlas.course({
      classes: 'll-lesson', attributes: 'data-lang-action="start" data-course-id="' + l.id + '"',
      art: '<img class="ll-picture" src="' + media + 'covers/' + l.id + '.webp" data-fallback-src="' +
        media + courseArt[l.mode] + '.webp" alt="" loading="lazy" decoding="async">',
      title: l.title, description: l.goal, detail: copy('第 ' + order + ' 课','Lesson ' + order) + ' · ' + l.category,
      status: status.join(' · ')
    });
  }
  function catalog() {
    const l = currentLesson();
    const entry = button('start', '', 'atlas-start', 'hidden');
    return root.ParkAtlas.hero({
      subject: l.subject, title: l.area,
      description: copy('和沙沙、墨墨读小书，自己从字里找出故事线索。','Listen to harbour stories, follow clues and tell your buddy what happened.'),
      actions: entry + (subject==='english'?'<a class="atlas-browse" href="src/english.html#preschool">Preschool English by stage →</a>':'') + button('library',copy('诗词书架','Letter Bay Library'),'library-entry') + '<a class="atlas-browse" href="#ll-lesson-list">' + copy('选一节课 ↓','Pick a lesson ↓') + '</a>',
      scene: '<img class="atlas-landscape ll-scenery" src="' + media + l.cover + '-scene.webp" width="1024" height="768" fetchpriority="high" alt="">',
      companion: companion()
    }) + root.ParkAtlas.buddyShelf(palCards(), subject === 'english') + '<section id="ll-lesson-list"></section>';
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
  function groupPicker(record,selected) {
    const finished=completedGroups(record);
    return '<fieldset class="ll-letter-groups"><legend>Letter groups · '+finished.size+' / '+letterGroups.length+'</legend>'+
      letterGroups.map(group=>{
        const label=group[0]+'–'+group.at(-1), ready=finished.has(group), saved=record.groupRounds?.[group];
        return button('letter-group',label+(ready?' <span aria-label="completed">✓</span>':saved?' <span aria-label="in progress">•</span>':''),
          '', 'data-group="'+group+'" aria-pressed="'+(selected===group)+'"');
      }).join('')+'</fieldset>';
  }
  function intro() {
    const l = currentLesson(), r = data.active;
    return '<div class="ll-panel"><header class="ll-head"><div><h1>' + l.title + '</h1><p>' + (l.mode === 'story' ? '按顺序听四页故事' : copy('点图卡，听一听','Tap a card to hear it.')) + '</p></div>' + palBar() + '</header>' +
      (l.mode==='pair'?groupPicker(data,groupOf(r)):'')+'<div class="ll-guide-row">' + companion() + '<div class="ll-cards">' + groupItems(l,r).map((value,i) => button('card', introArt(l,value) + '<small>' + (l.mode === 'story' ? '第 ' + (i+1) + ' 页　' : '') +
        (r.seen.includes(value) ? copy('↻ 再听','↻ Again') : copy('◖)) 点听','◖)) Listen')) + '</small>','ll-specimen', 'data-i="' + i + '"')).join('') + '</div></div>' +
      '<div class="ll-actions">' + (l.mode === 'story' ? button('story','◖)) 听完整故事') : '') +
      button(reviewing ? 'back-task' : 'practice',reviewing ? copy('回到这道题 →','Back to the question →') : copy('来试一试 · 10 题 →','Play 10 questions →'),'ll-primary') + '</div></div>';
  }
  function promptText(t) {
    if (directions[t.kind]) return directions[t.kind];
    if (t.kind.startsWith('pick-')) return signInstruction;
    if (t.kind === 'word-clue') return words[t.target].clue;
    if (t.kind.startsWith('story-')) return storyQuestions.find(row => row[0] === t.kind)[2];
    return {'same-upper':'Which sign has the same letter?','word-build':'听词语，补上缺的字。',
      'cargo-hear':'Which picture did you hear?', 'cargo-find':'Listen. What can you find?', 'cargo-initial':'Which big letter starts this word?'}[t.kind];
  }
  function audioPrompt(t) {
    return t.kind.startsWith('listen-') || t.kind === 'word-clue' || t.kind.startsWith('story-') || t.kind === 'cargo-hear' || t.kind === 'cargo-find';
  }
  function promptArt(t) {
    if (t.kind === 'cargo-initial') return picture(t.target,t.target);
    if (t.kind === 'word-build') return picture(words[t.target].art,words[t.target].label) + '<b class="ll-word-strip">' + [...t.target][0] + ' □</b>';
    if (t.kind === 'word-picture' || t.kind === 'pick-picture' || t.kind === 'same-upper') return '<strong class="ll-target">' + t.target + '</strong>';
    if (t.kind.startsWith('match-')) return '<strong class="ll-target" lang="en">' + (t.kind === 'match-upper' ? t.target.toLowerCase() : t.target) + '</strong>';
    if (t.kind.startsWith('pick-')) return picture(signs[t.target].art,signs[t.target].description);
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
      if (!passedRound(data.history.at(-1))) return {mood:'gentle',pose:'thinking',
        line:copy('我们一起再练一轮吧。',"Let's practise together again."),key:'retry'};
      return {mood:'celebrate', pose:'happy', line:copy('你拿到新徽章啦！','We did it! You earned a badge!'), key:'finish'};
    }
    if (page !== 'practice' || reviewing) return {mood:'ready', pose:'wave', line:pal.greeting, key:'greeting'};
    const r = data.active, a = r.answers[r.index], t = r.tasks[r.index];
    if (a.checked && a.draft === a.checked) {
      return a.checked === t.correct
        ? {mood:'happy', pose:'happy', line:copy('找到了！你看得真仔细！','You found it! Nice work!'), key:'correct'}
        : {mood:'gentle', pose:'thinking', line:copy('我们一起看看这道题吧。',"Let's look at this one together."), key:'retry'};
    }
    const hintMode = t.kind === 'word-picture' ? 'char' : currentLesson().mode;
    const showing = a.hinted || clueShown;
    return {mood:showing ? 'thinking' : 'ready', pose:showing ? 'thinking' : 'wave',
      line:showing ? hints[hintMode] : copy('点我听提示。','Tap me for a clue.'), key:'hint-' + hintMode};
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
      (hasOutcome ? button('next',r.index === 9 ? copy('看本轮结果 →','See my result →') : copy('下一题 →','Next →'),'ll-primary') : '') + '</div></div></section><aside class="atlas-guide">' + companion() + palBar() + '</aside></div>';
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
    const stars=roundStars(last);
    const passed=passedRound(last);
    const stage = passed ? Badges.awardStage(award,
      data.history.filter(passedRound).length === 1 ? copy('获得课程徽章', 'You earned a new badge!') : copy('又一次完成探索', 'Another adventure complete!'),
      copy('完成「' + lesson.title + '」的 10 个任务！', 'You finished all 10 tasks in “' + lesson.title + '”!')) :
      '<h1>'+copy('再练一轮','Try another round')+'</h1>';
    let bonus = '';
    if (passed && summary(subject).passedRounds === 1) {
      const milestone = Badges.badge(subject, null, locale);
      bonus = '<figure class="ll-collectible" data-earned="true" data-badge-id="' + milestone.id +
        '"><img src="' + milestone.image + '" width="68" height="68" alt=""><figcaption><strong>' + milestone.name +
        '</strong><span>' + copy('第一次完成绿洲课程，也点亮了这枚徽章。', 'Your first lesson in Letter Bay earned this badge, too.') +
        '</span></figcaption></figure>';
    }
    const album='<button type="button" class="'+(passed?'ll-primary':'ll-btn')+'" data-park-action="badges">'+copy('我的徽章册 →','My badge album →')+'</button>';
    const replay=button('start',copy('再玩一轮','Play again'),passed?'':'ll-primary');
    return '<div class="ll-result badge-result">' + stage + bonus + (lesson.mode==='pair'?groupPicker(data,null):'')+
      companion() + '<p class="round-star-result" data-round-stars="'+(stars ?? 'ungraded')+'">'+(stars===null ? copy('首答记录不全，未评星','First answers missing · Not rated') :
        '<strong aria-label="'+copy(stars+' 星',stars+' stars')+'">'+root.LessonStars.marks(stars)+'</strong> · '+(passed ? copy('已通过','Passed') : copy('待练习','Keep practising'))) + '</p><p>' + copy('完成 10 题 · 首次答对 ' + last.firstCorrect + ' 题', '10 questions finished · ' + last.firstCorrect + ' right on your first try') + '</p><p>'+copy('按首答评星，答对 6 题得一星，8 题得两星，10 题得三星。','First answers earn stars: 6 right for one, 8 for two, and all 10 for three.')+'</p>' +
      (last.hinted || last.corrected ? '<p>' + copy('用过提示 ' + last.hinted + ' 题 · 订正 ' + last.corrected + ' 题',
        'Hints used: ' + last.hinted + ' · Corrections: ' + last.corrected) + '</p>' : '') +
      '<div class="ll-actions">' + (passed ? album+replay : replay+album) +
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
    if (page === 'catalog') {
      const order = new Map(coursesOf(subject).map((course, index) => [course.id, index + 1]));
      const startButton = main.querySelector('.atlas-actions .atlas-start');
      const refreshStart = () => root.ParkAtlas.updateStart(startButton, subject,
        [recent(subject), root.Preschool?.recent(subject)]);
      refreshStart();
      root.ParkDirectory.mount(main.querySelector('#ll-lesson-list'), {
        onProgressChange:refreshStart,
        groups: options => [...(root.Preschool?.groups(subject,options) || []),...languageGroups(options)], state:directoryState, subject, renderCard:(course, parentStatus) => root.Preschool?.get(course.id) ? root.Preschool.card(course, parentStatus) : courseCard(course, order.get(course.id), parentStatus),
        english:subject === 'english',
        placeholder:copy('搜课程或主题，如纸船、组词、古诗','Try snack, ticket or picnic')
      });
    }
    if (page === 'result' && passedRound(data.history.at(-1))) Badges.reveal(main.querySelector('.badge-reveal'));
  }
  function onError(err) {
    const node=errorNotice();
    if (node) { node.hidden=false; node.dataset.error='save'; node.textContent=copy('这次记录未能保存，请留在这里重试。' + (err?.message || ''), 'Your progress could not be saved. Stay here and try again.'); }
  }
  function playTask(automatic = false) {
    if (automatic && !root.EnglishNarration.autoReadEnabled()) return;
    const r=data.active;
    const keys=questionClips(r.tasks[r.index]);
    root.NumberForestSpeech.playClips(lessonClips(subject, selectedPal().id, keys, false), {autoQuestion:automatic});
  }
  function start(id = courseId) {
    const l=courseFor(id);
    if (l.subjectId !== subject) throw new Error('这节课属于另一个园区。');
    root.ParkDownloads?.focus(subject,l.id,subject==='english');
    if (courseId !== l.id || !data) {
      const record=dataFor(l.id);
      courseId=l.id; data=record; savedSnapshot=JSON.stringify(data);
    }
    if (!data.active) {
      const finished=completedGroups(data);
      const last=page==='result' ? data.history.at(-1) : null;
      const retryGroup=last && !passedRound(last) ? groupOf(last) : null;
      const group=l.mode==='pair' ? (retryGroup || Object.keys(data.groupRounds||{})[0] || letterGroups.find(key=>!finished.has(key)) || firstLetterGroup) : firstLetterGroup;
      data.active=data.groupRounds?.[group] || newRound(courseId,group);
      if(data.groupRounds) delete data.groupRounds[group];
      save();
    }
    reviewing=false; switchingPal=false; clueShown=false;
    page=data.active.phase;
    render(); focus(); restartTimer();
    if (page === 'practice') playTask(true);
  }
  function openLibrary(bookId) {
    stop();
    page = 'library';
    shell('<div class="reading-library"></div>');
    root.ParkReadingLibrary.mount(main.querySelector('.reading-library'), subject, bookId);
  }
  function handle(e) {
    const node=e.target.closest('button[data-lang-action], button[data-buddy-action]');
    if (!node || node.disabled || !subject) return;
    const action=node.dataset.langAction, idx=Number(node.dataset.i), l=currentLesson(), r=data?.active;
    const a=r?.answers[r.index], t=r?.tasks[r.index];
    try {
      if (dirty) persist();
      if (action === 'map') { root.ParkShell.openMap(); return; }
      if (action === 'catalog') { open(subject, null, {...directoryState}); return; }
      if (action === 'library') { openLibrary(); return; }
      if (action === 'start') { const id=node.dataset.courseId || courseId; if(root.Preschool?.get(id)) root.ParkShell.openCourse(subject,id); else { stop(); start(id); } return; }
      if (action === 'pals') { showPalDialog(); return; }
      if(action==='letter-group' && l.mode==='pair'){
        const group=node.dataset.group;
        if(!letterGroups.includes(group)||(r&&groupOf(r)===group))return;
        stop();accrue();data.groupRounds ||= {};
        if(r)data.groupRounds[groupOf(r)]=r;
        data.active=data.groupRounds[group] || newRound(courseId,group);
        delete data.groupRounds[group];
        reviewing=false;clueShown=false;page=data.active.phase;save();render();focus();restartTimer();
        if(page==='practice')playTask(true);
        return;
      }
      if (action === 'pal-close') { closePalDialog(); return; }
      if (node.dataset.buddyAction) {
        const pal = l.companions.find(p => p.id === node.closest('[data-buddy]').dataset.buddy);
        if (!pal) return;
        if (node.dataset.buddyAction === 'voice') {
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
        const v=groupItems(l,r)[idx];
        if(!v) return;
        if (!r.seen.includes(v)) r.seen.push(v);
        save(); node.querySelector('small').textContent=(l.mode === 'story' ? '第 ' + (idx+1) + ' 页　' : '') + copy('↻ 再听','↻ Again');
        play(l.mode === 'pair' ? [v.toLowerCase()] : explainClips(l,v)); return;
      }
      if (action === 'practice' || action === 'back-task') {
        stop(); reviewing=false; page=r.phase='practice'; save(); render(); focus(); restartTimer();
        playTask(true);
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
          const results=totals(r.answers);
          data.history.push({ ...results, stars:roundStars({...results,evidence:r.answers}), ...(l.mode==='pair'?{letterGroup:groupOf(r)}:{}), finishedAt: Date.now(), evidence: r.answers.map((answer, i) => ({
            kind: r.tasks[i].kind, target: r.tasks[i].target, first: answer.first,
            corrected: answer.corrected, hinted: answer.hinted, elapsedMs: Math.round(answer.elapsedMs)
          })) }); data.active=null; page='result';
        } else r.index++;
        save(); render(); focus(); restartTimer();
        if (page !== 'result') playTask(true);
        else if (listenOn() && passedRound(data.history.at(-1))) play(['finish'], true);
      }
    } catch (err) { onError(err); }
  }
  function open(next,id,returnDirectory) {
    if (!Object.hasOwn(lessons,next)) throw new Error('未知学科。');
    if (id && courseFor(id).subjectId !== next) throw new Error('这节课属于另一个园区。');
    leave();
    subject=next; page='catalog'; paused=false;
    if (returnDirectory) Object.assign(directoryState, returnDirectory);
    if (id) start(id); else { render(); focus(); }
  }
  function resume(next,id) { open(next,id || recent(next)?.courseId || lessons[next].id); }
  function discard() {
    root.ParkDownloads?.leave();
    root.ParkReadingLibrary?.close();
    stop();
    subject=null; courseId=null; page=''; data=null; savedSnapshot=null; startTime=null;
    dirty=false; reviewing=false; switchingPal=false; paused=false;
    directoryState.categoryId='all'; directoryState.query='';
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
    const total={rounds:0,passedRounds:0,firstCorrect:0,hinted:0,corrected:0,lastStars:null,bestStars:null};
    let lastTime=-1;
    for (const l of recordsFor(subjectId,id)) for (const h of dataFor(l.id).history) {
      const stars=roundStars(h);
      if ((h.finishedAt || 0) >= lastTime) { lastTime=h.finishedAt || 0; total.lastStars=stars; }
      if (stars!==null) total.bestStars=Math.max(total.bestStars ?? 0, stars);
      if (passedRound(h)) total.passedRounds++;
      total.rounds++;
      for (const k of ['firstCorrect','hinted','corrected']) total[k]+=h[k];
    }
    return total;
  }
  function recent(subjectId,id) {
    let newest=null;
    for (const l of recordsFor(subjectId,id)) {
      const r=dataFor(l.id).active;
      if (r && !root.ParkDirectory?.parentMarked?.(subjectId, l.id) && (!newest || r.updatedAt >= newest.updatedAt)) newest={courseId:l.id,lessonId:l.id,title:l.title,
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
  function letterGroupProgress(){
    const record=dataFor('alphabet-a-d');
    return {completed:completedGroups(record).size,total:letterGroups.length};
  }
  function courses() {
    return [...coursesById.values()].map(l => ({subject:l.subjectId,id:l.id,courseId:l.id,lessonId:l.id,title:l.title,
      area:l.area,category:l.category,keywords:l.keywords.slice(),order:coursesOf(l.subjectId).indexOf(l)+1}));
  }
  root.ForestLanguages=Object.freeze({open,openLibrary,resume,leave,discard,pause,unpause,summary,recent,courses,letterGroupProgress,lastLesson: id => Boolean(recent(id))});
})(globalThis);
