/* The same keyboard- and touch-friendly course directory in all three worlds. */
(function (root) {
  'use strict';

  const quickLimit = 4;
  const escape = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const normalized = text => text.normalize('NFKC').toLowerCase().trim();
  const countLessons = groups => groups.reduce((sum, group) => sum + group.chapters.length, 0);
  const topicButton = (topic, count, active) => '<button type="button" data-home-filter="' + escape(topic.id) +
    '" aria-pressed="' + (topic.id === active) + '"><span class="sd-mark" aria-hidden="true">' + escape(topic.mark || '✦') +
    '</span><span>' + escape(topic.title) + '</span><small>' + count + '</small></button>';

  const unfinishedByLearner = new Set();
  let activeProgressFilter = null;
  function progressControl(english = false) {
    return '<label class="sd-progress"><input type="checkbox" data-unfinished-only><span>' +
      (english ? 'Hide learned lessons' : '隐藏已学课程') + '</span></label>';
  }
  function practiceFinished(subject,id) {
    if (subject==='english' && /^(?:en-|primary-[1-6]-|partner-pre-en-)/.test(id)) {
      const record=root.ForestLearners.get('course.english-roadmap.'+id.replace(/^partner-/,''));
      return Boolean(record?.completed || record?.previouslyCompleted || record?.completionCount);
    }
    if (subject==='english' && id==='alphabet-a-d' && root.ForestLanguages?.letterGroupProgress) {
      const {completed,total}=root.ForestLanguages.letterGroupProgress();
      return completed===total;
    }
    return root.ParkBadges.courseCompleted(subject,id);
  }
  function parentMarkStatus(subject, id) {
    const learners = root.ForestLearners;
    if (!learners.current()) return null;
    const mark = learners.parentMark(subject, id);
    if (mark === true || mark === 'learned') return 'learned';
    if (!Number.isSafeInteger(mark?.roundsAtMark)) return null;
    if (root.ParkBadges.courseRounds(subject, id) <= mark.roundsAtMark) return 'unlearned';
    // For the alphabet matching course, a new round must also meet the normal all-groups rule.
    return practiceFinished(subject, id) ? null : 'unlearned';
  }
  function parentMarked(subject, id) {
    const learners = root.ForestLearners;
    if (!learners.current()) return false;
    const mark = learners.parentMark(subject, id);
    return mark === true || mark === 'learned';
  }
  function setParentStatuses(subject, ids, status) {
    if (!['learned', 'unlearned', null].includes(status)) throw new Error('请选择有效的学习状态。');
    const lessons = [...new Set(ids)];
    if (!lessons.length) return;
    if (lessons.some(id => typeof id !== 'string' || !id)) throw new Error('课程标识无效。');
    const key = root.ForestLearners.saveParentMarks(subject, () => Object.fromEntries(lessons.map(id =>
      [id, status === 'unlearned' ? {roundsAtMark:root.ParkBadges.courseRounds(subject, id)} : status])));
    // Storage events reach other windows; the current directory updates here.
    refreshProgress(key);
  }
  function setParentMarked(subject, id, marked) {
    setParentStatuses(subject, [id], marked ? 'learned' : null);
  }
  function courseFinished(subject, id) {
    if (!root.ForestLearners.current()) return false;
    const status = parentMarkStatus(subject, id);
    return status ? status === 'learned' : practiceFinished(subject, id);
  }
  function bindProgressFilter(host, onChange, {subject, courses, onProgressChange, readProgress = courseFinished} = {}) {
    const control = host.querySelector('[data-unfinished-only]');
    const learnerId = root.ForestLearners.current()?.id ?? null;
    control.checked = unfinishedByLearner.has(learnerId);
    // Keep repeated searches on an open catalogue from re-reading each saved round.
    const completed = new Map();
    const courseIds = courses && new Set(courses.flatMap(group => group.chapters.map(course => course.id)));
    activeProgressFilter = {control, learnerId, completed, subject, courseIds, onChange, onProgressChange};
    control.addEventListener('change', () => {
      if (control.checked) unfinishedByLearner.add(learnerId);
      else unfinishedByLearner.delete(learnerId);
      completed.clear();
      onChange();
    });
    const include = (subject, id) => !control.checked || !include.finished(subject, id);
    include.finished = (subject, id) => {
      const key = subject + ':' + id;
      if (!completed.has(key)) completed.set(key, {subject, id, done:readProgress(subject, id)});
      return completed.get(key).done;
    };
    return include;
  }

  function refreshProgress(storageKey) {
    const learners = root.ForestLearners;
    learners.invalidateParentMarks(storageKey);
    const filter = activeProgressFilter;
    if (!filter) return;
    if (filter.control.isConnected === false) { activeProgressFilter = null; return; }
    const learner = learners.current();
    if (!storageKey || !learner || learner.id !== filter.learnerId) return;
    const scope = filter.subject;
    const markPrefix = learners.storageKey('parent-mark.' + (scope ? scope + '.' : ''));
    const allMath = storageKey === learners.storageKey('math.reset') || storageKey === learners.storageKey('math.legacy');
    if (storageKey.startsWith(markPrefix) || (allMath && (!scope || scope === 'math'))) {
      filter.completed.clear();
      filter.onChange();
      filter.onProgressChange?.();
      return;
    }
    let prefix = learners.storageKey('course.');
    const math = storageKey.startsWith(learners.storageKey('math.lesson.'));
    if (scope && (scope === 'math') !== math) return;
    if (math) {
      const generation = learners.get('math.reset')?.id;
      prefix = learners.storageKey('math.lesson.' + (generation ? generation + '.' : ''));
    }
    if (!storageKey.startsWith(prefix)) return;
    let id = storageKey.slice(prefix.length);
    if (id.startsWith('english-roadmap.')) {
      id = id.slice('english-roadmap.'.length);
      if (id.startsWith('pre-en-')) id = 'partner-'+id;
    }
    if (filter.courseIds && !filter.courseIds.has(id)) return;

    // A draft can change the suggested lesson without changing any listing.
    // On global search, only cached courses can affect the unfinished filter.
    const subject = scope || [...filter.completed.values()].find(row => row.id === id && (row.subject === 'math') === math)?.subject;
    if (subject) {
      const key = subject + ':' + id;
      const previous = filter.completed.get(key)?.done ?? false;
      const done = courseFinished(subject, id);
      filter.completed.set(key, {subject, id, done});
      if (done !== previous) filter.onChange();
    }
    filter.onProgressChange?.();
  }

  function mount(host, {groups, state, subject, renderCard, english = false, placeholder, onProgressChange, externalGroups = false, allowParentMarks = true, readProgress, afterGroup}) {
    const say = (zh, en) => english ? en : zh;
    const countLabel = n => english ? n + (n === 1 ? ' lesson' : ' lessons') : n + ' 节课';
    const full = groups({categoryId:'all', query:''});
    const path = root.ParkLearningPaths;
    const topics = full.map(group => ({...group.category, count:group.chapters.length,
      rank:Math.min(...group.chapters.map(c => path.position(subject,c.id) ?? Infinity))})).sort((a,b) => a.rank-b.rank);
    if (!topics.some(topic => topic.id === state.categoryId)) state.categoryId = 'all';
    const total = countLessons(full);
    const all = {id:'all', title:say('全部主题', 'All topics'), mark:'✦', count:total};
    const core = topics.filter(topic => topic.id.startsWith('bridge-'));
    const limit = core.length ? Math.min(4,core.length) : quickLimit;
    const quick = [all, ...topics.slice(0, limit)];
    const extra = topics.slice(limit);
    const buttons = list => list.map(topic => topicButton(topic, topic.count, state.categoryId)).join('');
    const overflow = extra.length ? '<details class="sd-more"><summary><span></span> <b aria-hidden="true">▾</b></summary>' +
      '<div class="sd-picker"><label><span class="sr-only">' + say('查找更多主题','Search more topics') +
      '</span><input type="search" class="sd-topic-search" placeholder="' + say('查找更多主题','Search more topics') +
      '"></label><div class="sd-extra-topics">' + buttons(extra) + '</div><p class="sd-no-topics" hidden>' +
      say('没有匹配的主题。','No matching topics.') + '</p></div></details>' : '';
    host.classList.add('subject-directory');
    host.setAttribute('aria-labelledby', 'directory-title');
    host.innerHTML = '<div class="sd-heading"><h2 id="directory-title">' + say('选一节课','Pick a lesson') +
      '</h2><span class="sd-count" role="status" aria-live="polite"></span></div>' +
      (core.length ? root.BridgeLevels.intro(subject) : '') +
      '<div class="sd-tools"><div class="sd-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>' +
      '<label class="sr-only" for="course-search">' + say('搜索课程和知识点','Search lessons and skills') +
      '</label><input id="course-search" type="search" autocomplete="off" placeholder="' + escape(placeholder) +
      '" value="' + escape(state.query) + '"><button type="button" data-directory-action="clear">' + say('清空','Clear') +
      '</button></div>' + progressControl(english) +
      '<button type="button" class="sd-parent-toggle" data-directory-action="parent-marks" aria-expanded="false" aria-controls="directory-parent-help directory-batch directory-results">' +
      say('家长标记','Parent marks') + '</button></div>' +
      '<p id="directory-parent-help" class="sd-parent-help" hidden></p><div class="sr-only" role="status" data-mark-status></div>' +
      '<div class="sd-filters" '+(externalGroups?'hidden ':'')+'role="group" aria-label="' + say('按知识主题筛选','Filter by topic') + '">' +
      buttons(quick) + overflow + '</div><div class="sd-batch" id="directory-batch" role="group" aria-label="' +
      say('批量标记', 'Mark selected lessons') + '" hidden><strong data-selection-count role="status" tabindex="-1"></strong>' +
      '<button type="button" data-batch-state="learned">' + say('设为已学','Mark as learned') + '</button>' +
      '<button type="button" data-batch-state="unlearned">' + say('设为未学','Mark as not learned') + '</button></div>' +
      '<div class="sd-results" id="directory-results"></div>';

    const input = host.querySelector('#course-search');
    const results = host.querySelector('.sd-results');
    const more = host.querySelector('.sd-more');
    const topicSearch = more?.querySelector('input');
    const progress = host.querySelector('[data-unfinished-only]');
    const parentToggle = host.querySelector('[data-directory-action="parent-marks"]');
    parentToggle.hidden = !allowParentMarks;
    const parentHelp = host.querySelector('#directory-parent-help');
    const markStatus = host.querySelector('[data-mark-status]');
    const include = bindProgressFilter(host, progressChanged, {subject, courses:full, onProgressChange, readProgress});
    const batch = host.querySelector('.sd-batch');
    const picked = new Set();
    const learnerId = root.ForestLearners.current()?.id;
    const stateLabel = value => value === 'learned' ? say('已学','Learned') : say('未学','Not learned');
    let managing = false;

    function updateBatch(message) {
      batch.querySelector('[data-selection-count]').textContent = message || say('已选 ' + picked.size + ' 节', picked.size + ' selected');
      for (const button of batch.querySelectorAll('[data-batch-state]')) button.disabled = !picked.size;
    }
    function clearSelection() {
      picked.clear();
      batch.querySelector('.sd-mark-error')?.remove();
    }

    function lessonCard(lesson) {
      const manual = parentMarkStatus(subject, lesson.id);
      const id = escape(lesson.id);
      const title = escape(lesson.title);
      const source = manual ? say('家长标记', 'Parent mark') : say('按练习记录', 'Practice record');
      const wrapper = '<div class="sd-lesson" data-directory-lesson="' + id + '"';
      if (!managing) {
        const status = manual ? '<span class="sd-marked-label">' + source + ' · ' + stateLabel(manual) + '</span>' : '';
        const download = !externalGroups ? root.ParkDownloads?.control(subject,lesson.id,english) : '';
        return wrapper + '>' + renderCard(lesson, manual) + status + (download || '') + '</div>';
      }
      const effective = include.finished(subject, lesson.id) ? 'learned' : 'unlearned';
      const choice = value => '<button type="button" data-parent-state="' + value + '" aria-pressed="' + (effective === value) +
        '" aria-label="' + stateLabel(value) + ' · ' + title + '">' + stateLabel(value) + '</button>';
      return wrapper + ' role="group" aria-label="' + title + '"><label class="sd-select-lesson">' +
        '<input type="checkbox" data-select-lesson="' + id + '" aria-label="' + say('选择《' + title + '》','Select ' + title) + '"' +
        (picked.has(lesson.id) ? ' checked' : '') + '><span><strong>' + title + '</strong><small>' + source + '</small></span></label>' +
        '<div class="sd-state-options">' + choice('learned') + choice('unlearned') + '</div>' +
        (manual ? '<button type="button" class="sd-use-record" data-parent-state="auto" aria-label="' +
          say('恢复按练习记录 · ', 'Use practice record · ') + title + '">' + say('恢复按练习记录','Use practice record') + '</button>' : '') + '</div>';
    }

    function renderGroup(category, chapters) {
      return '<section class="sd-group" data-catalog-group="' + escape(category.id) + '"><div class="sd-group-heading">' +
        '<span class="sd-symbol" aria-hidden="true">' + escape(category.mark || '✦') + '</span><div><h3>' +
        escape(category.title) + '</h3>' + (category.description ? '<p>' + escape(category.description) + '</p>' : '') +
        '</div><span class="sd-group-count">' + countLabel(chapters.length) + '</span></div>' +
        '<div class="sd-grid">' + chapters.map(lessonCard).join('') + '</div>' + (afterGroup && !managing ? afterGroup(category) : '') + '</section>';
    }
    function update() {
      parentToggle.setAttribute('aria-expanded', String(managing));
      parentToggle.textContent = managing ? say('完成管理','Done managing') : say('家长标记','Parent marks');
      parentHelp.hidden = batch.hidden = !managing;
      progress.disabled = managing;
      results.classList.toggle('sd-managing', managing);
      if (managing) {
        parentHelp.textContent = say('管理时显示已学和未学课程。可以逐课设置，也可以勾选多节课一起标记。',
          'This list includes learned lessons. Set each lesson’s status, or use the checkboxes to mark several at once.');
        updateBatch();
      }
      const matches = groups(state);
      const hideLearned = progress.checked && !managing;
      const selected = hideLearned
        ? matches.map(group => ({...group, chapters:group.chapters.filter(c => include(subject, c.id))})).filter(group => group.chapters.length)
        : matches;
      const count = countLessons(selected);
      host.querySelector('.sd-count').textContent = (state.query.trim() ? say('找到 ', 'Found ') : say('共 ', '')) + countLabel(count);
      host.querySelector('.sd-search button').hidden = !state.query;
      const counts = new Map(full.map(group => [group.category.id,
        hideLearned ? group.chapters.filter(c => include(subject, c.id)).length : group.chapters.length]));
      counts.set('all', [...counts.values()].reduce((sum, n) => sum + n, 0));
      for (const button of host.querySelectorAll('[data-home-filter]')) {
        button.setAttribute('aria-pressed', String(button.dataset.homeFilter === state.categoryId));
        button.querySelector('small').textContent = counts.get(button.dataset.homeFilter);
      }
      if (more) {
        const current = extra.find(topic => topic.id === state.categoryId);
        more.querySelector('summary span').textContent = current ? current.title : say('更多主题','More topics');
        more.dataset.selected = String(Boolean(current));
      }
      if (!count) {
        const finished = hideLearned && matches.length > 0;
        results.innerHTML = '<div class="sd-empty"><h3>' + (finished ? say('这里的课程都已学过。','All matching lessons are learned.') :
          say('没有找到匹配的课程','No matching lessons')) + '</h3>' +
          (hideLearned ? '<button type="button" data-directory-action="include-finished">' +
            say('显示已学课程','Show learned lessons') + '</button>' : '') +
          (state.categoryId === 'all' ? '' : '<button type="button" data-directory-action="all">' +
            say('查看全部主题','Show all topics') + '</button>') +
          (state.query ? '<button type="button" data-directory-action="clear">' + say('清空搜索','Clear search') + '</button>' : '') + '</div>';
      } else {
        const lessons = externalGroups ? selected : state.categoryId === 'all' ? path.stages(subject,selected) :
          selected.map(group => ({category:group.category, chapters:path.sort(subject,group.chapters)}));
        const render = rows => rows.map(group => renderGroup(group.category, group.chapters)).join('');
        if (core.length && state.categoryId === 'all' && !state.query.trim() && !managing) {
          const main = lessons.filter(group => group.chapters[0].bridge);
          const extra = lessons.filter(group => !group.chapters[0].bridge);
          results.innerHTML = root.BridgeLevels.directory(subject,main,render,include.finished) + (extra.length ? '<details class="bridge-more"><summary>' +
            say('拓展练习 · 按兴趣选学', 'More practice · Optional') + ' (' + countLessons(extra) + ')</summary>' + render(extra) + '</details>' : '');
          const stage=results.querySelector('[data-bl-stage]');
          if(stage){
            const levels=results.querySelectorAll('.bl-level');
            for(const level of levels)level.ontoggle=()=>{if(level.open)stage.value=level.dataset.level;};
            stage.onchange=()=>{
              for(const level of levels){
                level.open=level.dataset.level===stage.value;
                if(level.open)level.scrollIntoView({block:'start'});
              }
            };
          }
          host.querySelector('.sd-count').textContent = say('主线 ', 'Core · ') + countLabel(countLessons(main));
        } else results.innerHTML = render(lessons);
      }
    }
    function search(event) {
      if (event.isComposing || state.query === input.value) return;
      clearSelection();
      state.query = input.value;
      update();
    }
    input.addEventListener('input', search);
    input.addEventListener('compositionend', search);
    if (more) {
      const searchTopics = () => {
        const query = normalized(topicSearch.value);
        const choices = [...more.querySelectorAll('[data-home-filter]')];
        choices.forEach((button, i) => { button.hidden = !normalized(extra[i].title).includes(query); });
        more.querySelector('.sd-no-topics').hidden = choices.some(button => !button.hidden);
      };
      topicSearch.addEventListener('input', searchTopics);
      more.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          event.preventDefault(); more.open = false; more.querySelector('summary').focus();
        }
      });
      more.addEventListener('toggle', () => {
        if (!more.open) { topicSearch.value = ''; searchTopics(); }
      });
    }
    function progressChanged() {
      const active = document.activeElement;
      const lesson = results.contains(active) && active.closest('[data-directory-lesson]');
      const selector = active?.dataset.parentState ? '[data-parent-state="' + active.dataset.parentState + '"]' :
        active?.matches('[data-select-lesson]') ? '[data-select-lesson]' : '.atlas-course';
      const index = lesson ? [...results.querySelectorAll(selector)].indexOf(active) : -1;
      update();
      if (index < 0) return;
      const row = results.querySelector('[data-directory-lesson="' + CSS.escape(lesson.dataset.directoryLesson) + '"]');
      const same = row?.querySelector(selector) || row?.querySelector('input, button');
      const remaining = results.querySelectorAll(selector);
      const focus = same || remaining[Math.min(index, remaining.length - 1)] || results.querySelector('button') || progress;
      focus.focus({preventScroll:Boolean(same)});
    }
    function changeParentStatus(button) {
      if (!managing || !host.isConnected || learnerId !== root.ForestLearners.current()?.id) return;
      const row = button.closest('[data-directory-lesson]');
      const ids = row ? [row.dataset.directoryLesson] : [...picked];
      if (!ids.length) return;
      const value = button.dataset.parentState || button.dataset.batchState;
      const container = row || batch;
      container.querySelector('.sd-mark-error')?.remove();
      button.focus({preventScroll:true});
      try {
        setParentStatuses(subject, ids, value === 'auto' ? null : value);
      } catch (_) {
        const error = document.createElement('span');
        error.className = 'sd-mark-error';
        error.setAttribute('role', 'alert');
        error.textContent = say('标记未能保存，请重试。','Your change could not be saved. Please try again.');
        container.append(error);
        return;
      }
      if (row) {
        const title = row.getAttribute('aria-label');
        markStatus.textContent = value === 'auto' ? say('《' + title + '》已恢复按练习记录。', '“' + title + '” now uses the practice record.') :
          say('《' + title + '》已设为' + stateLabel(value) + '。','“' + title + '” marked as ' + stateLabel(value).toLowerCase() + '.');
      } else {
        picked.clear();
        for (const box of results.querySelectorAll('[data-select-lesson]:checked')) box.checked = false;
        updateBatch(say(countLabel(ids.length) + '已设为' + stateLabel(value), countLabel(ids.length) + ' marked as ' + stateLabel(value).toLowerCase()));
        batch.querySelector('[data-selection-count]').focus({preventScroll:true});
      }
    }
    results.addEventListener('change', event => {
      const box = event.target.closest('[data-select-lesson]');
      if (!box || !managing) return;
      if (box.checked) picked.add(box.dataset.selectLesson);
      else picked.delete(box.dataset.selectLesson);
      batch.querySelector('.sd-mark-error')?.remove();
      updateBatch();
    });
    host.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.parentState || button.dataset.batchState) {
        changeParentStatus(button);
        return;
      }
      if (button.hasAttribute('data-home-filter')) {
        state.categoryId = button.dataset.homeFilter;
        if (more?.open) {
          more.open = false;
          if (more.contains(button)) more.querySelector('summary').focus({preventScroll:true});
        }
      } else if (button.dataset.directoryAction) {
        if (button === parentToggle) {
          clearSelection();
          managing = !managing;
          update();
          return;
        }
        if (button.dataset.directoryAction === 'include-finished') {
          progress.click();
          progress.focus({preventScroll:true});
          return;
        }
        if (button.dataset.directoryAction === 'all') state.categoryId = 'all';
        else state.query = input.value = '';
        input.focus({preventScroll:true});
      } else return;
      clearSelection();
      update();
    });
    update();
  }
  root.ParkDirectory = Object.freeze({mount, progressControl, bindProgressFilter, refreshProgress,
    parentMarked, setParentMarked, parentMarkStatus, setParentStatuses, courseFinished});
})(globalThis);
