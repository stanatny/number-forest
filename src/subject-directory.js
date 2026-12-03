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
      (english ? 'Show unfinished lessons' : '只看未学') + '</span></label>';
  }
  function courseFinished(subject,id) {
    if (!root.ForestLearners.current()) return false;
    if (subject==='english' && id==='alphabet-a-d' && root.ForestLanguages?.letterGroupProgress) {
      const {completed,total}=root.ForestLanguages.letterGroupProgress();
      return completed===total;
    }
    return root.ParkBadges.courseCompleted(subject,id);
  }
  function bindProgressFilter(host, onChange) {
    const control = host.querySelector('[data-unfinished-only]');
    const learnerId = root.ForestLearners.current()?.id ?? null;
    control.checked = unfinishedByLearner.has(learnerId);
    // Keep repeated searches on an open catalogue from re-reading each saved round.
    const completed = new Map();
    activeProgressFilter = {control, learnerId, completed, onChange};
    control.addEventListener('change', () => {
      if (control.checked) unfinishedByLearner.add(learnerId);
      else unfinishedByLearner.delete(learnerId);
      completed.clear();
      onChange();
    });
    return (subject, id) => {
      if (!control.checked) return true;
      const key = subject + ':' + id;
      if (!completed.has(key)) completed.set(key, {subject, id, done:courseFinished(subject, id)});
      return !completed.get(key).done;
    };
  }

  function refreshProgress(storageKey) {
    const filter = activeProgressFilter;
    if (!filter) return;
    if (!filter.control.isConnected) { activeProgressFilter = null; return; }
    const learners = root.ForestLearners;
    if (!storageKey || !filter.control.checked || learners.current()?.id !== filter.learnerId) return;
    const coursePrefix = learners.storageKey('course.');
    const mathPrefix = learners.storageKey('math.lesson.');
    const mathChanged = storageKey.startsWith(mathPrefix);
    const allMath = storageKey === learners.storageKey('math.reset') || storageKey === learners.storageKey('math.legacy');
    if (!mathChanged && !allMath && !storageKey.startsWith(coursePrefix)) return;
    for (const {subject, id, done} of filter.completed.values()) {
      // Both original and generation-scoped mathematics records end in the course ID.
      const relevant = subject === 'math' ? allMath || (mathChanged && storageKey.endsWith('.' + id))
        : storageKey === coursePrefix + id;
      if (relevant && done !== courseFinished(subject, id)) {
        filter.completed.clear();
        filter.onChange();
        return;
      }
    }
  }

  function mount(host, {groups, state, subject, renderCard, english = false, placeholder}) {
    const say = (zh, en) => english ? en : zh;
    const countLabel = n => english ? n + (n === 1 ? ' lesson' : ' lessons') : n + ' 节课';
    const full = groups({categoryId:'all', query:''});
    const path = root.ParkLearningPaths;
    const topics = full.map(group => ({...group.category, count:group.chapters.length,
      rank:Math.min(...group.chapters.map(c => path.position(subject,c.id) ?? Infinity))})).sort((a,b) => a.rank-b.rank);
    if (!topics.some(topic => topic.id === state.categoryId)) state.categoryId = 'all';
    const total = countLessons(full);
    const all = {id:'all', title:say('全部主题', 'All topics'), mark:'✦', count:total};
    const quick = [all, ...topics.slice(0, quickLimit)];
    const extra = topics.slice(quickLimit);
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
      '<div class="sd-tools"><div class="sd-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>' +
      '<label class="sr-only" for="course-search">' + say('搜索课程和知识点','Search lessons and skills') +
      '</label><input id="course-search" type="search" autocomplete="off" placeholder="' + escape(placeholder) +
      '" value="' + escape(state.query) + '"><button type="button" data-directory-action="clear">' + say('清空','Clear') +
      '</button></div>' + progressControl(english) + '</div><div class="sd-filters" role="group" aria-label="' + say('按知识主题筛选','Filter by topic') + '">' +
      buttons(quick) + overflow + '</div><div class="sd-results"></div>';

    const input = host.querySelector('#course-search');
    const results = host.querySelector('.sd-results');
    const more = host.querySelector('.sd-more');
    const topicSearch = more?.querySelector('input');
    const progress = host.querySelector('[data-unfinished-only]');
    const include = bindProgressFilter(host, update);

    function renderGroup(category, chapters) {
      return '<section class="sd-group" data-catalog-group="' + escape(category.id) + '"><div class="sd-group-heading">' +
        '<span class="sd-symbol" aria-hidden="true">' + escape(category.mark || '✦') + '</span><div><h3>' +
        escape(category.title) + '</h3>' + (category.description ? '<p>' + escape(category.description) + '</p>' : '') +
        '</div><span class="sd-group-count">' + countLabel(chapters.length) + '</span></div>' +
        '<div class="sd-grid">' + chapters.map(renderCard).join('') + '</div></section>';
    }
    function update() {
      const matches = groups(state);
      const selected = progress.checked
        ? matches.map(group => ({...group, chapters:group.chapters.filter(c => include(subject, c.id))})).filter(group => group.chapters.length)
        : matches;
      const count = countLessons(selected);
      host.querySelector('.sd-count').textContent = (state.query.trim() ? say('找到 ', 'Found ') : say('共 ', '')) + countLabel(count);
      host.querySelector('.sd-search button').hidden = !state.query;
      const counts = new Map(full.map(group => [group.category.id,
        progress.checked ? group.chapters.filter(c => include(subject, c.id)).length : group.chapters.length]));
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
        const finished = progress.checked && matches.length > 0;
        results.innerHTML = '<div class="sd-empty"><h3>' + (finished ? say('这里的课都学过啦！','You’ve finished these lessons!') :
          say('没有找到匹配的课程','No matching lessons')) + '</h3>' +
          (progress.checked ? '<button type="button" data-directory-action="include-finished">' +
            say('也看已学课程','Show finished lessons too') + '</button>' : '') +
          (state.categoryId === 'all' ? '' : '<button type="button" data-directory-action="all">' +
            say('查看全部主题','Show all topics') + '</button>') +
          (state.query ? '<button type="button" data-directory-action="clear">' + say('清空搜索','Clear search') + '</button>' : '') + '</div>';
      } else {
        const lessons = state.categoryId === 'all' ? path.stages(subject,selected) :
          selected.map(group => ({category:group.category, chapters:path.sort(subject,group.chapters)}));
        results.innerHTML = lessons.map(group => renderGroup(group.category, group.chapters)).join('');
      }
    }
    function search(event) {
      if (event.isComposing || state.query === input.value) return;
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
    host.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-home-filter')) {
        state.categoryId = button.dataset.homeFilter;
        if (more?.open) {
          more.open = false;
          if (more.contains(button)) more.querySelector('summary').focus({preventScroll:true});
        }
      } else if (button.dataset.directoryAction) {
        if (button.dataset.directoryAction === 'include-finished') {
          progress.click();
          progress.focus({preventScroll:true});
          return;
        }
        if (button.dataset.directoryAction === 'all') state.categoryId = 'all';
        else state.query = input.value = '';
        input.focus({preventScroll:true});
      } else return;
      update();
    });
    update();
  }
  root.ParkDirectory = Object.freeze({mount, progressControl, bindProgressFilter, refreshProgress});
})(globalThis);
