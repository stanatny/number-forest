(function (root) {
  'use strict';
  const learners = root.ForestLearners;
  const math = root.ForestMath;
  const languages = root.ForestLanguages;
  const views = root.ParkViews;
  const main = document.getElementById('main');
  const dialog = document.getElementById('park-dialog');
  const toolsMenu = document.getElementById('park-tools');
  const notice = document.getElementById('park-notice');
  const subjects = { math: '数学', chinese: '语文', english: '英语', ai: 'AI 通识' };
  let screen = 'overview';
  let resumeTarget = null;
  let previousFocus;
  let badgeFilter = 'all';
  let lastBadgeId = null;
  let badgeScrollTop = 0;
  const persistentPages = new Map();
  const shellLabels = Array.from(document.querySelectorAll('[data-en]'), node => [node, node.textContent]);
  const parkTitle = document.title;
  const homeButton = document.getElementById('home-button');
  const homeLabel = homeButton.getAttribute('aria-label');
  const soundButton = document.getElementById('sound-button');
  const soundTitle = soundButton.title;
  const autoReadButton = document.getElementById('auto-read-button');
  let classroomTool=root.EnglishParkTools?.incoming() || null;
  let searchInEnglish = false;
  const english = () => screen === 'english' || screen === 'letter-bay-entry' || (screen==='search' && searchInEnglish) ||
    (classroomTool?.route && ['badges','profiles','search'].includes(classroomTool.name));
  function clearClassroomTool() {
    if (!classroomTool) return;
    classroomTool=null;
    root.EnglishParkTools.forget();
    history.replaceState(null, '', location.href.split('#')[0]);
  }
  function returnToClassroom() {
    if (classroomTool) root.EnglishParkTools.finish(classroomTool);
  }
  function classroomReturnLink() {
    if (!classroomTool) return '';
    const label=classroomTool.route ? (english()?'Back to English':'返回英语课') : '返回小学园';
    return '<button class="back-button" type="button" data-park-action="back-classroom">← '+label+'</button>';
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  }
  function errorMessage(error) {
    if (english()) {
      if (error?.name === 'QuotaExceededError') return 'This device is out of storage. Your activity is still open.';
      if (error?.name === 'SecurityError') return 'Please allow this browser to save your learning progress.';
      return 'We couldn’t finish that. Please try again.';
    }
    return error?.name === 'QuotaExceededError' ? '本机存储空间不足，练习仍在此页。请释放空间后再试。' :
      error?.name === 'SecurityError' ? '浏览器暂未允许本地存储。请允许本站存储后再试。' : error.message || '操作未完成，请重试。';
  }
  function notify(message) {
    if (dialog.open) {
      let p = dialog.querySelector('.park-dialog-error');
      if (!p) {
        p = document.createElement('p');
        p.className = 'park-dialog-error';
        p.setAttribute('role','alert');
        dialog.append(p);
      }
      p.textContent = message;
    } else {
      notice.textContent = message;
      notice.hidden = false;
    }
  }
  function clearNotice() { notice.hidden = true; dialog.querySelector('.park-dialog-error')?.remove(); }
  function updateHeader() {
    const profile = learners.current();
    const b = document.getElementById('profile-button');
    const en = english();
    const lang = en ? 'en' : 'zh-CN';
    if (document.documentElement.lang !== lang) {
      document.documentElement.lang = lang;
      document.title = en ? 'Letter Bay · Learning Park' : parkTitle;
      homeButton.setAttribute('aria-label', en ? 'Back to park overview' : homeLabel);
      soundButton.title = en ? 'Read stories, feedback and activity cues aloud.' : soundTitle;
      for (const [node, chinese] of shellLabels) node.textContent = en ? node.dataset.en : chinese;
    }
    const label = profile ? profile.avatar + ' ' + profile.name + (en ? ' · Switch learner' : ' · 切换用户') :
      (en ? 'Create learner' : '创建用户');
    if (b.textContent !== label) b.textContent = label;
    document.getElementById('park-map-button').hidden = ['overview','map','chinese','english','ai','workshop'].includes(screen);
    document.body.dataset.parkScreen = screen;
    updateMusicButton();
    updateReadAloud();
    root.NumberForestAudio.setTheme(english() ? 'english' : subjects[screen] ? screen : 'park');
  }
  function courseList() {
    const mathCourses = root.NumberForestCore.chapters.map(c => ({...c, subject:'math', area:'数感森林'}));
    const all = mathCourses.concat(languages.courses(), root.Preschool?.list() || [],root.AiLessons?.list() || []);
    return ['math','chinese','english','ai'].flatMap(subject => root.ParkLearningPaths.sort(subject,all.filter(c => c.subject === subject)));
  }
  function roadmapRecords() {
    return (root.EnglishCourseDirectory || []).map(course => ({
      course, record:learners.get('course.english-roadmap.'+course.id.replace(/^partner-/,''))
    })).filter(item => item.record?.steps?.length);
  }
  function latest() {
    const recent = math.recent();
    const runs = recent ? [{...recent, round:recent.round + 1, subject:'math', title:root.NumberForestCore.getChapter(recent.chapterId)?.title}] : [];
    for (const subject of ['chinese', 'english']) {
      const info = languages.recent(subject);
      if (info) runs.push({...info, subject});
    }
    const school=root.PrimaryWorkshop?.recent();
    if(school)runs.push(school);
    const newer = root.Preschool?.recent();
    if (newer) runs.push(newer);
    const ai=root.AiGlacier?.recent();
    if(ai)runs.push(ai);
    for (const {course,record} of roadmapRecords()) {
      if (!record.completed) runs.push({subject:'english', courseId:course.id, title:course.title,
        round:(record.last||0)+1, updatedAt:record.updatedAt||0});
    }
    return runs.sort((a,b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
  }
  function leave() {
    if(screen==='workshop')root.PrimaryWorkshop.leave();
    if(root.AiGlacier?.isOpen()) { root.AiGlacier.leave(); return; }
    if (root.PreschoolPlayer?.active()) { root.PreschoolPlayer.leave(); return; }
    if (screen === 'math') math.leave();
    else if (screen === 'chinese' || screen === 'english') languages.leave();
    root.NumberForestSpeech.stop();
  }
  function showPage(name, html) {
    screen = name;
    main.dataset.screen = name;
    delete main.dataset.chapter;
    delete main.dataset.motion;
    delete main.dataset.outcome;
    updateHeader();
    if (typeof html === 'function') {
      let node = persistentPages.get(name);
      if (!node) {
        const template = document.createElement('template');
        template.innerHTML = html();
        node = template.content.firstElementChild;
        persistentPages.set(name, node);
      }
      if (main.firstElementChild === node) return;
      main.replaceChildren(node);
    } else main.innerHTML = html;
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function updateResume() {
    resumeTarget = learners.current() ? latest() : null;
    const label = resumeTarget ? subjects[resumeTarget.subject] + ' · ' + resumeTarget.title + (resumeTarget.round ? ' · 第 ' + resumeTarget.round + ' 题' : ' · 认识卡片') : '';
    const resume = main.querySelector('.park-resume');
    resume.hidden = !label;
    resume.querySelector('small').textContent = label;
  }
  function overview() {
    const returning = screen !== 'overview';
    leave();
    showPage('overview', views.overview);
    updateResume();
    root.NumberForestCache?.checkRelease?.(returning);
  }
  function showDialog(html) {
    if (!dialog.open) {
      previousFocus = document.activeElement;
      if(screen==='workshop')root.PrimaryWorkshop.pause();
      else if (root.AiGlacier?.isOpen()) root.AiGlacier.pause();
      else if (root.PreschoolPlayer?.active()) root.PreschoolPlayer.pause();
      else if (screen === 'math') math.pause();
      else if (screen === 'english' || screen === 'chinese') languages.pause();
    }
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    if (dialog.querySelector('#park-nickname')) dialog.querySelector('#park-nickname').select();
    else dialog.querySelector('[data-profile-id], button')?.focus();
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
  }
  dialog.addEventListener('error', event => {
    if (event.target.matches?.('.book-medal-art img')) event.target.remove();
  }, true);
  dialog.addEventListener('close', () => {
    if (classroomTool && ['badges','profiles'].includes(classroomTool.name)) {
      returnToClassroom();
      return;
    }
    if(screen==='workshop')root.PrimaryWorkshop.resume();
    else if (root.AiGlacier?.isOpen()) root.AiGlacier.unpause();
    else if (root.PreschoolPlayer?.active()) root.PreschoolPlayer.unpause();
    else if (screen === 'math') math.resume();
    else if (screen === 'english' || screen === 'chinese') languages.unpause();
    if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
    previousFocus = null;
    root.NumberForestCache?.checkRelease?.(true);
  });
  const importButton = (en = false) => '<button class="text-button park-import" type="button" data-park-action="import">' + (en ? 'Import a learner backup' : '从备份导入用户') + '</button>';
  function showBadgeBook(filter = 'all', restoreCard = false) {
    const profile = learners.current();
    const badges = root.ParkBadges.collection(english() ? 'en' : 'zh');
    badgeFilter = filter;
    showDialog(views.badgeBook(badges, profile, filter, english()));
    if (restoreCard) {
      dialog.scrollTop = badgeScrollTop;
      dialog.querySelector('[data-badge-id="' + CSS.escape(lastBadgeId) + '"]')?.focus({preventScroll:true});
    } else {
      dialog.scrollTop = 0;
      dialog.querySelector('[data-badge-filter="' + filter + '"]')?.focus({preventScroll:true});
    }
  }
  function showBadgeDetail(id) {
    const badge = root.ParkBadges.collection(english() ? 'en' : 'zh').find(item => item.id === id);
    if (!badge) return;
    lastBadgeId = id;
    badgeScrollTop = dialog.scrollTop;
    showDialog(views.badgeDetail(badge, english()));
    dialog.scrollTop = 0;
  }
  function profiles(create = false) {
    const all = learners.list();
    const html = create || !all.length ? views.creator(Boolean(all.length),english()) : views.picker(all,learners.current()?.id,learners.hasLegacy(),english());
    showDialog(html.replace('</section>', importButton(english()) + '</section>'));
  }
  function requireProfile() {
    if (learners.current()) return true;
    profiles();
    return false;
  }
  function openMap() {
    if (!requireProfile()) return;
    leave();
    const firstVisit = !persistentPages.has('map');
    showPage('map', views.map);
    if (firstVisit && !navigator.connection?.saveData) {
      for (const name of ['oasis', 'bay']) {
        const image = new Image();
        image.fetchPriority = 'low';
        image.src = 'assets/languages/' + name + '.webp';
        image.decode().catch(() => {});
      }
    }
  }
  function enterEnglish(route='') {
    if (!requireProfile()) return;
    leave();
    window.location.href='src/english.html'+route;
  }
  function workshopEntry() {
    const id=root.location.hash.slice(1);
    return /^(?:autumn|spring|grade1)-(math|chinese)$/.test(id) || root.PrimaryFoundations?.get(id) ? id : null;
  }
  function openWorkshop(id){
    if(!learners.current()){
      showPage('workshop-entry','<section class="park-library"><h1>小学园 · 一年级</h1><button class="ll-primary" data-park-action="profiles">选择学习者</button></section>');
      profiles();
      return;
    }
    leave();
    showPage('workshop','<section class="pw"></section>');
    root.PrimaryWorkshop.open(main.querySelector('.pw'),id,notify);
  }
  function openCourse(subject, chapterId, resume = false) {
    clearClassroomTool();
    if(root.PrimaryFoundations?.get(chapterId))return openWorkshop(chapterId);
    if (subject==='english' && /^(?:en-|primary-[1-6]-|partner-pre-en-)/.test(chapterId || '')) return enterEnglish('#lesson/'+chapterId.replace(/^partner-/,''));
    if (!requireProfile()) return;
    leave();
    screen = subject;
    if(subject==='ai') {
      root.NumberForestCache?.visitSubject('ai');
      main.dataset.screen='ai';delete main.dataset.chapter;delete main.dataset.motion;delete main.dataset.outcome;
      root.AiGlacier.open(chapterId);updateHeader();window.scrollTo(0,0);return;
    }
    if (root.NumberForestCache) root.NumberForestCache.visitSubject(subject);
    else root.addEventListener('numberforest:cache-ready', () => {
      if (screen === subject) root.NumberForestCache.visitSubject(subject);
    }, {once:true});
    if (subject !== 'math') {
      main.dataset.screen = subject;
      delete main.dataset.chapter;
      delete main.dataset.motion;
      delete main.dataset.outcome;
    }
    const advanced = root.Preschool?.get(chapterId);
    if (advanced && advanced.subject === subject) { main.dataset.screen=subject; delete main.dataset.chapter; root.PreschoolPlayer.open(advanced); }
    else if (subject === 'math') math.open(chapterId);
    else if (resume) languages.resume(subject,chapterId);
    else languages.open(subject,chapterId);
    updateHeader();
    window.scrollTo(0,0);
  }
  function bridgeEntry() {
    const ids=new Map([['#math-check','bridge-ma-17'],['#math-practice','bridge-ma-13'],
      ['#market','bridge-ma-11'],['#windows','bridge-ma-19'],['#lanterns','bridge-ma-20'],
      ['#times','bridge-ma-39'],['#mixed','bridge-ma-55'],['#divide','bridge-ma-46'],
      ['#hanzi','bridge-zh-37'],['#bay-words','bridge-en-37'],['#words-zh','bridge-zh-13'],['#words-en','bridge-en-13']]);
    // A separate document URL lets a second course link open even when
    // the first course is still active in the same browser tab.
    const order=new URLSearchParams(root.location?.search).get('forest');
    const id=ids.get(root.location?.hash) || (!root.location?.hash && ['53','54'].includes(order)?'bridge-ma-'+order:null);
    return id && root.Preschool?.get(id);
  }
  function enterLetterBay() {
    openCourse('english');
    const bookId = new URLSearchParams(root.location.search).get('book');
    if (bookId) languages.openLibrary(bookId);
  }
  function switchTo(select) {
    const original = learners.current();
    const originalScreen = screen;
    leave();
    try { select(); }
    catch (error) {
      if (original && learners.current()?.id === original.id) {
        if (originalScreen === 'math') math.open(math.lastLesson() || undefined);
        if (originalScreen === 'chinese' || originalScreen === 'english') {
          if (languages.lastLesson(originalScreen)) languages.resume(originalScreen);
          else languages.open(originalScreen);
        }
      }
      throw error;
    }
    clearClassroomTool();
    closeDialog();
    if (!original && originalScreen==='parent' && new URLSearchParams(root.location.search).has('check'))return parent();
    if (!original && originalScreen==='workshop-entry' && workshopEntry())return openWorkshop(workshopEntry());
    if (!original && originalScreen==='math-entry' && bridgeEntry()) {
      const lesson=bridgeEntry();
      openCourse(lesson.subject,lesson.id);
      return;
    }
    if (!original && originalScreen==='letter-bay-entry') {
      enterLetterBay();
      return;
    }
    screen = 'overview';
    overview();
  }
  function search() {
    const en=Boolean(english());
    searchInEnglish=en;
    leave();
    const say=(zh,englishText)=>en?englishText:zh;
    const subjectNames=en?{math:'Maths',chinese:'Chinese',english:'English',ai:'AI'}:subjects;
    const subjectOptions=Object.entries(subjectNames).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('');
    showPage('search','<section class="park-library">'+classroomReturnLink()+'<h1>'+say('全站找课','Find a lesson')+'</h1><label for="library-query">'+say('课程或知识点','Lesson or topic')+'</label><input id="library-query" type="search" placeholder="'+say('试试「加法」或「字母」','Try letters or stories')+'" autocomplete="off">' +
      '<label for="library-subject">'+say('学科','Subject')+'</label><div class="sd-tools"><select id="library-subject"><option value="">'+say('全部学科','All subjects')+'</option>'+subjectOptions+'</select>' +
      root.ParkDirectory.progressControl(en) + '</div><div id="library-results" class="park-results" aria-live="polite"></div></section>');
    let courses=courseList().concat(root.EnglishCourseDirectory || [],root.PrimaryFoundations?.courses.map(c=>({...c,area:c.area+' · '+root.PrimaryFoundations.terms[c.term-1].name})) || []);
    if(en) {
      const areas={math:'Number Forest',chinese:'Hanzi Oasis',ai:'AI Glacier'};
      courses=courses.map(course=>{
        if(course.subject==='english')return course;
        const translated=root.ParkBadges.badge(course.subject,course.id,'en')?.lessonTitle || course.id.split('-').join(' ');
        return {...course,title:translated,area:areas[course.subject],keywords:[...(course.keywords || []),course.title,subjectNames[course.subject]]};
      });
    }
    const catalog = root.ParkCatalog.create(courses);
    const query = main.querySelector('#library-query');
    const subject = main.querySelector('#library-subject');
    if(en)subject.value='english';
    const results = main.querySelector('#library-results');
    const progress = main.querySelector('[data-unfinished-only]');
    const include = root.ParkDirectory.bindProgressFilter(main, update);
    function update() {
      const matches = catalog.list({query:query.value, subject:subject.value || undefined});
      const visible = matches.filter(c => include(c.subject, c.id));
      if (visible.length) {
        results.innerHTML = visible.map(c => {
          const status = root.ParkDirectory.parentMarkStatus(c.subject, c.id);
          // Track manually reopened lessons even while the visibility filter is off.
          if (status === 'unlearned') include.finished(c.subject, c.id);
          const mark = status === 'learned' ? say(' · 家长标记已学',' · Marked as learned') : status === 'unlearned' ? say(' · 家长标记未学',' · Marked to practise') : '';
          return '<button type="button" data-course="'+esc(c.id)+'" data-course-subject="'+esc(c.subject)+'"><strong>'+esc(c.title)+'</strong><small>'+esc(subjectNames[c.subject]+' · '+c.area+mark)+'</small></button>';
        }).join('');
      } else {
        results.innerHTML = '<div class="sd-empty"><p>' + (matches.length ? say('这里的课都学过啦！','You have finished these lessons.') : say('没有找到课程，试试「字母」「时钟」或「识字」。','No lessons found. Try a different word.')) + '</p>' +
          (progress.checked ? '<button type="button" data-directory-action="include-finished">'+say('也看已学课程','Show learned lessons')+'</button>' : '') + '</div>';
      }
    }
    results.addEventListener('click', event => {
      if (event.target.closest('[data-directory-action="include-finished"]')) {
        progress.click();
        progress.focus({preventScroll:true});
      }
    });
    query.addEventListener('input', update);
    subject.addEventListener('change', update);
    update();
    query.focus();
  }
  function starNote(stars, best) {
    if (!Number.isInteger(stars) && !Number.isInteger(best)) return '';
    return (Number.isInteger(stars)?' · 本轮 '+stars+' 星':' · 本轮未评星')+
      (Number.isInteger(best) && best!==stars?' · 最高 '+best+' 星':'');
  }
  function englishRoundNotes(round, family=false) {
    const title = '第 '+round.number+' 轮';
    const outcome = round.stars == null ? '首答记录不全，未评星' : round.passed ? '通过 · '+round.stars+' 颗星' : '未通过';
    const missed = round.missed.map(item => '<li>第 '+esc(String(item.number))+' 题 · '+esc(item.title)+' · '+
      (family ? '可再练习' : item.corrected ? '已订正' : '待订正')+'</li>').join('');
    return '<details><summary>'+esc(title+' · '+outcome+(family?' · 首次独立完成 ':' · 首答正确 ')+round.correct+' / '+round.known)+'</summary>'+
      (round.known<round.total ? '<p>本轮 '+esc(String(round.total))+' 道题中，有 '+esc(String(round.known))+' 道保留了首答记录。</p>' : '')+
      (missed ? '<ul>'+missed+'</ul>' : round.known ? (family?'<p>观察到的活动均独立完成。</p>':'<p>有记录的首答全部正确。</p>') : '')+'</details>';
  }
  function parent() {
    const planLink='<section class="family-plan-entry"><h2>家庭学习计划</h2><p>从幼儿园到小学六年级的学习路线、考试节点与家庭观察。</p><a class="text-button" href="src/family-plans.html#english">查看英语学习计划</a><a class="text-button" href="src/family-plans.html#math">小学数学计划</a><a class="text-button" href="src/family-plans.html#chinese">小学语文计划</a></section>';
    if (!learners.current()) {
      showPage('parent','<section class="park-family">'+classroomReturnLink()+'<h1>家长小记</h1>'+planLink+'<button class="text-button" data-park-action="profiles">选择或创建用户，查看学习记录</button></section>');
      return;
    }
    if (!requireProfile()) return;
    leave();
    const p = learners.current();
    const reviews = languages.courses().map(c => {
      const s = languages.summary(c.subject,c.id);
      return '<section><h2>'+esc(c.title)+'</h2><div>已完成 '+s.rounds+' 轮 · 首答正确 '+s.firstCorrect+' 题 · 用过提示 '+s.hinted+' 题 · 已订正 '+s.corrected+' 题'+starNote(s.lastStars,s.bestStars)+'</div></section>';
    }).join('');
    const advancedReviews = (root.Preschool?.list() || []).flatMap(c => {
      const rec = root.Preschool.record(c), last = rec.history.at(-1);
      if (!last && !rec.active) return [];
      const score=root.Preschool.scoreSummary(c,rec);
      const note = last && ['独立完成','在帮助下完成','下次再试'][last.observation];
      const details=last ? root.Preschool.evidenceGroups(c,last).map(g=>'<li>'+esc(g.name)+' · 首答正确 '+g.firstCorrect+'/'+g.total+
        (g.hinted?' · 回看示范 '+g.hinted+' 题':'')+(g.corrected?' · 订正 '+g.corrected+' 题':'')+'</li>').join('') : '';
      const practice=['大小写配对','看图读词'].flatMap((label,i)=>{
        const attempts=(last?.wordCards || []).filter((v,j)=>typeof v==='boolean' && j%2===i);
        return attempts.length?['<li>'+label+' · 教学小卡首次答对 '+attempts.filter(Boolean).length+'/'+attempts.length+'</li>']:[];
      }).join('');
      return '<section><h2>'+esc(c.title)+'</h2><div>'+ (rec.active ? '学习中 · ' : '')+'已完成 '+rec.history.length+' 轮'+
        (last ? (Number.isInteger(last.firstCorrect) ? ' · 最近首答正确 '+last.firstCorrect+' / 10' : '')+
          (Number.isInteger(score.latestStars) || Number.isInteger(score.bestStars) ? starNote(score.latestStars,score.bestStars) : ' · 首答记录不足，未评星') : '')+(Array.isArray(last?.evidence) ? ' · 已订正 '+last.evidence.filter(q=>q.corrected).length+' 题' : '')+
        (note ? ' · 家庭观察：'+note : '')+'</div>'+(details||practice?'<details><summary>分项表现</summary><ul>'+details+practice+'</ul></details>':'')+(last?.note?'<blockquote>'+esc(last.note)+'</blockquote>':'')+'</section>';
    }).join('');
    const englishReviews=roadmapRecords().map(({course,record}) => {
      const steps=record.steps.filter(Boolean);
      const rounds=Array.isArray(record.rounds) ? record.rounds.filter(round=>Number.isSafeInteger(round?.number) && Array.isArray(round.missed)) : [];
      const finished=rounds.at(-1)?.number===(record.roundNumber || 1);
      const checked=steps.filter(step=>typeof step.firstCorrect==='boolean');
      const wrong=checked.filter(step=>!step.firstCorrect);
      const current=finished ? '' : (record.completed?'已完成':'进行中')+' · 完成活动 '+steps.filter(step=>step.done).length+
        (checked.length?' · 首答正确 '+(checked.length-wrong.length)+' / '+checked.length:'')+
        (wrong.length?' · 首答需订正 '+wrong.length+' 题，已订正 '+wrong.filter(step=>step.done).length+' 题':'');
      const drafts=steps.some(step=>step.firstDraft);
      return '<section><h2>'+esc(course.area+' · '+course.title)+'</h2>'+
        (current?'<p>'+current+'</p>':'')+(drafts?'<p>已留存表达草稿</p>':'')+
        rounds.slice().reverse().map(round=>englishRoundNotes(round,course.parkIds.includes('preschool'))).join('')+'</section>';
    }).join('');
    const aiReviews=(root.AiLessons?.all?.() || root.AiLessons?.list() || []).map(c=>({course:c,
      summary:root.AiGlacier.summary(c.id),mark:root.ParkDirectory.parentMarkStatus('ai',c.id)}))
      .filter(v=>v.summary.completedRounds||v.summary.activeStageIndex!==null||v.mark)
      .map(({course:c,summary:s,mark})=>'<section><h2>冰川 AI · '+(c.legacy?'旧版 · ':'')+esc(c.title)+'</h2>'+
        (mark?'<p>家长标记：'+(mark==='learned'?'已学':'未学')+'</p>':'')+
        '<p>'+(s.activeStageIndex!==null?'探索中 · ':'')+'已完成探索 '+s.completedRounds+' 轮 · 当前或最近一轮真实实验 '+s.liveCompleted+' / '+s.expectedLive+' · 案例演练 '+s.rehearsalCompleted+starNote(s.lastStarResult?.stars,s.bestStars)+'</p>'+
        '<small>'+(c.legacy?'旧版课程记录已保留，不计入新版课程进度。':'')+(s.lastStarResult?'本轮四道练习首次达标 '+s.lastStarResult.correct+' / '+s.lastStarResult.total+'。订正另行保留。':'探索与观察记录仅供家庭回顾。')+'</small>'+
        (s.note?'<blockquote>'+esc(s.note)+'</blockquote>':'')+'</section>').join('');
    const rounds = root.NumberForestCore.chapters.reduce((n,c) => n + (math.record(c.id)?.sessions || 0),0) + (root.Preschool?.list('math') || []).reduce((n,c)=>n+root.Preschool.record(c).history.length,0);
    showPage('parent','<section class="park-family">'+classroomReturnLink()+'<h1>'+esc(p.name)+'的学习记录</h1>'+(root.BridgeObservation?.family() || '')+planLink+(root.PrimaryWorkshop?.reviews()||'')+'<section><h2>数感森林</h2><p>已完成 '+rounds+' 轮数学练习</p><button class="text-button" data-park-action="math-records">查看数学记录</button></section>'+advancedReviews+englishReviews+reviews+aiReviews+
      '<section><h2>本地档案</h2><small>备份只包含当前用户。换设备时可以导入文件。</small><button class="text-button" data-park-action="export">导出当前用户</button>'+importButton()+(learners.hasLegacy()?'<button class="text-button" data-park-action="claim">认领旧数学记录</button>':'')+ '<button class="text-button park-reset" type="button" data-park-action="reset">重置学习进度</button></section></section>');
    root.BridgeObservation?.bindFamily(main);
  }
  function backup() {
    const payload = learners.exportBackup();
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));
    const a = document.createElement('a');
    a.href=url; a.download='学习乐园-'+payload.learner.name.replace(/[\\/:*?"<>|]/g,'_')+'.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url),30000);
  }
  async function action(id) {
    switch (id) {
    case 'back-classroom': returnToClassroom(); break;
    case 'overview': clearClassroomTool(); overview(); break;
    case 'enter': openMap(); break;
    case 'map':
      if (classroomTool?.route==='') returnToClassroom();
      else openMap();
      break;
    case 'primary': enterEnglish(); break;
    case 'math': case 'chinese': case 'english': case 'ai': openCourse(id); break;
    case 'badges': showBadgeBook(); break;
    case 'badge-back': showBadgeBook(badgeFilter, true); break;
    case 'profiles': profiles(); break;
    case 'create': profiles(true); break;
    case 'avatar': if (requireProfile()) showDialog(views.avatarEditor(learners.current(),english())); break;
    case 'reset':
      if (requireProfile()) showDialog(views.resetConfirmation(learners.current()));
      break;
    case 'reset-confirm': {
      const p = learners.current();
      if (!p || dialog.querySelector('[data-reset-owner]')?.dataset.resetOwner !== p.id) return;
      learners.resetProgress();
      closeDialog();
      parent();
      notify(p.name + '的学习进度已重置。');
      break;
    }
    case 'close': closeDialog(); break;
    case 'resume':
      if (resumeTarget) openCourse(resumeTarget.subject,resumeTarget.courseId || resumeTarget.chapterId,true);
      break;
    case 'search': search(); break;
    case 'parent': parent(); break;
    case 'claim':
      if (!learners.current()) return profiles();
      if (!confirm(english() ? 'Add this device’s earlier maths records to '+learners.current().name+'?' : '将本机旧版数学记录认领给「'+learners.current().name+'」？')) return;
      if (!learners.claimLegacy()) return notify(english() ? 'There are no earlier records on this device.' : '当前没有可认领的旧记录。');
      closeDialog(); parent(); break;
    case 'export': backup(); break;
    case 'import': document.getElementById('park-import-file').click(); break;
    case 'math-records':
      leave(); screen='math'; math.parent(); updateHeader(); break;
    case 'auto-read':
      root.EnglishNarration.setAutoRead(!root.EnglishNarration.autoReadEnabled());
      break;
    case 'sound':
      math.setSound(!math.soundEnabled());
      if (!math.soundEnabled()) root.NumberForestSpeech.stop();
      break;
    case 'music': {
      const b=document.getElementById('music-button');
      b.disabled=true;
      try { await root.NumberForestAudio.setEnabled(!root.NumberForestAudio.isEnabled()); }
      finally { b.disabled=false; }
      break;
    }
    }
  }
  document.addEventListener('click', async e => {
    const button=e.target.closest('[data-park-action], [data-profile-id], [data-course-subject]');
    if (!toolsMenu.contains(e.target)) toolsMenu.open=false;
    if (!button) return;
    clearNotice();
    try {
      if (button.hasAttribute('data-profile-id')) {
        if (learners.current()?.id === button.dataset.profileId) closeDialog();
        else switchTo(() => learners.select(button.dataset.profileId));
      } else if (button.dataset.courseSubject) {
        openCourse(button.dataset.courseSubject,button.dataset.course);
      } else {
        if (!['sound','auto-read','music'].includes(button.dataset.parkAction)) toolsMenu.open=false;
        await action(button.dataset.parkAction);
      }
    } catch(error) { notify(errorMessage(error)); }
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('[data-badge-id], [data-badge-filter]');
    if (!button) return;
    try {
      if (button.dataset.badgeId) showBadgeDetail(button.dataset.badgeId);
      else showBadgeBook(button.dataset.badgeFilter);
    } catch (error) { notify(errorMessage(error)); }
  });
  dialog.addEventListener('submit', e => {
    if (e.target.id === 'avatar-form') {
      e.preventDefault();
      try {
        learners.setAvatar(new FormData(e.target).get('avatar'));
        updateHeader();
        closeDialog();
      } catch (error) { notify(errorMessage(error)); }
      return;
    }
    if (e.target.id !== 'profile-form') return;
    e.preventDefault();
    const form = new FormData(e.target);
    const name = String(form.get('nickname') || '').trim();
    if (!name) return notify(english() ? 'Give your learner a nickname.' : '给新用户取一个昵称吧。');
    try { switchTo(() => learners.create(name,form.get('avatar'))); }
    catch(error) { notify(errorMessage(error)); }
  });
  const importInput = document.createElement('input');
  importInput.id='park-import-file'; importInput.type='file'; importInput.accept='.json,application/json'; importInput.hidden=true;
  document.body.append(importInput);
  importInput.addEventListener('change',async () => {
    const file=importInput.files[0]; importInput.value='';
    if (!file) return;
    try {
      const backup=JSON.parse(await file.text());
      switchTo(() => learners.importBackup(backup));
    } catch(error) { notify(errorMessage(error)); }
  });
  root.addEventListener('storage', event => {
    const profile = learners.current();
    if (!profile) return;
    if(screen==='workshop' && root.PrimaryWorkshop.changed(event.key)) {
      closeDialog();
      openWorkshop(root.PrimaryWorkshop.current());
      notify('另一页已更新这节课，已读取新进度。');return;
    }
    const ai=root.AiGlacier?.active();
    if(ai && event.key===learners.storageKey('course.'+ai.id)){
      root.AiGlacier.discard();closeDialog();openCourse('ai');
      notify('另一页已更新这门冰川课，已读取最新进度。');return;
    }
    const advanced=root.PreschoolPlayer?.active();
    if(advanced && event.key!==learners.resetKey(profile.id) &&
       (event.key===learners.storageKey(root.Preschool.recordKey(advanced)) ||
        (advanced.subject==='math' && event.key===learners.storageKey('math.reset')))){
      root.PreschoolPlayer.discard();
      closeDialog();
      openCourse(advanced.subject);
      notify(advanced.subject==='english' ? 'This lesson changed in another tab. Your latest progress is ready.' : '另一页已更新这门课，已读取最新进度。');
      return;
    }
    if (event.key !== learners.resetKey(profile.id)) {
      root.ParkDirectory.refreshProgress(event.key);
      if (screen === 'overview' && event.key?.startsWith(learners.storageKey('parent-mark.'))) updateResume();
      return;
    }
    if(screen==='workshop')root.PrimaryWorkshop.discard();
    root.AiGlacier?.discard();
    root.PreschoolPlayer?.discard();
    if (screen === 'math') math.discard();
    if (screen === 'english' || screen === 'chinese') languages.discard();
    root.NumberForestSpeech.stop();
    learners.acceptReset();
    screen = 'overview';
    closeDialog();
    overview();
    notify(profile.name + '的学习进度已在另一页重置。');
  });
  function updateMusicButton() {
    const enabled = root.NumberForestAudio.isEnabled();
    const b = document.getElementById('music-button');
    b.textContent = english() ? (enabled ? 'Music on' : 'Music off') : '音乐：'+(enabled?'开':'关'); b.setAttribute('aria-pressed',String(enabled));
  }
  function updateReadAloud() {
    const enabled = math.soundEnabled();
    soundButton.textContent = english() ? (enabled ? 'Read aloud on' : 'Read aloud off') : '朗读：'+(enabled?'开':'关');
    soundButton.setAttribute('aria-pressed', String(enabled));
    const auto = root.EnglishNarration?.autoReadEnabled() === true;
    autoReadButton.textContent = english() ? (auto ? 'Auto-read on' : 'Auto-read off') : '自动读题：'+(auto?'开':'关');
    autoReadButton.title = english() ? 'Read each new question aloud.' : '进入练习和切换新题时自动读题，随时可以单独点听。';
    autoReadButton.setAttribute('aria-pressed', String(auto));
  }
  root.addEventListener('numberforest:music', updateMusicButton);
  root.addEventListener('numberforest:readaloud', updateReadAloud);
  root.addEventListener('numberforest:autoread', updateReadAloud);
  root.ParkShell=Object.freeze({openMap,openCourse});
  try {
    if (classroomTool && ['badges','profiles'].includes(classroomTool.name)) {
      showPage('classroom-tools','<section class="park-library">'+classroomReturnLink()+'</section>');
    } else if (workshopEntry()) {
      openWorkshop(workshopEntry());
    } else if (bridgeEntry()) {
      const lesson=bridgeEntry();
      if (learners.current()) openCourse(lesson.subject,lesson.id);
      else {
        showPage('math-entry','<section class="park-library"><h1>'+esc(lesson.area)+' · '+esc(lesson.title)+'</h1><p>选一个昵称，保存自己的练习记录。</p><button class="ll-primary" data-park-action="profiles">选择学习伙伴</button></section>');
        profiles();
      }
    } else if (root.location?.hash === '#letter-bay') {
      if (learners.current()) enterLetterBay();
      else {
        showPage('letter-bay-entry','<section class="park-library"><a href="src/english.html#preschool">← Letter Bay lessons</a><h1>Letter Bay activities &amp; library</h1><button class="text-button" data-park-action="profiles">Choose a learner</button></section>');
        profiles();
      }
    } else if(!classroomTool)overview();
    if (root.location?.hash === '#learners') profiles();
    if (root.location?.hash === '#parent') parent();
    if (classroomTool) {
      if (classroomTool.name==='badges') showBadgeBook();
      if (classroomTool.name==='profiles') profiles();
      if (classroomTool.name==='parent') parent();
      if (classroomTool.name==='search') search();
    }
  }
  catch(error) {
    main.innerHTML=views.overview();
    notify(errorMessage(error));
  }
  root.dispatchEvent(new Event('numberforest:park-ready'));
})(window);
