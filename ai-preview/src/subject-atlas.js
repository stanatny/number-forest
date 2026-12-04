/* Common picture-book spreads for the three subject worlds. */
(() => {
  'use strict';
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function hero({subject, title, description, actions, scene, companion}) {
    return '<section class="atlas-hero story-hero">' +
      '<div class="atlas-intro"><p class="atlas-subject">' + escape(subject) + '</p><h1>' + escape(title) + '</h1>' +
      '<p class="atlas-description">' + escape(description) + '</p><div class="atlas-actions">' + actions + '</div></div>' +
      '<div class="atlas-scenery">' + scene + companion + '</div></section>';
  }

  function updateStart(button, subject, candidates) {
    const saved = candidates.filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt)[0];
    const paths = window.ParkLearningPaths;
    const id = saved?.courseId || saved?.chapterId ||
      paths.first(subject, courseId => !window.ParkDirectory.courseFinished(subject, courseId));
    button.hidden = !id;
    if (!id) { delete button.dataset.courseId; return; }
    button.dataset.courseId = id;
    const english = subject === 'english';
    if (saved) {
      const title = saved.title || window.NumberForestCore.getChapter(id).title;
      button.textContent = (english ? 'Continue: ' : '继续') + title + ' →';
    } else if (id === paths.first(subject)) {
      button.textContent = english ? 'Start lesson one →' : '开始第一课 →';
    } else {
      button.textContent = english ? 'Start next lesson →' : '开始下一节未学课程 →';
    }
  }

  function pickLabel(name, selected, english) {
    if (selected) return english ? '✓ My buddy' : '✓ 正在陪我';
    return english ? 'Choose ' + name : '选' + name + '陪我';
  }

  function buddyCards(buddies, selectedId, english) {
    const cards = buddies.map(buddy => {
      const {id, name, about, prop, fallback} = buddy;
      const selected = id === selectedId;
      const hearLabel = english ? 'Hear ' + name + ' say hello' : '听' + name + '自我介绍';
      const chooseLabel = english ? 'Choose ' + name + ' as your buddy' : '选' + name + '做学习伙伴';
      return '<article class="atlas-buddy" data-buddy="' + escape(id) + '" data-chosen="' + selected + '">' +
        '<button type="button" class="atlas-buddy-portrait" data-buddy-action="voice" aria-label="' + escape(hearLabel) + '" aria-pressed="false">' +
        '<img src="' + escape(buddy.portrait || 'assets/companions-gallery/' + id + '.webp') + '" data-fallback-src="' + escape(fallback) + '" alt="">' +
        '<span class="atlas-hear-label"><i aria-hidden="true"></i><span>' + (english ? 'Hear my voice' : '听介绍') + '</span></span></button>' +
        '<div class="atlas-buddy-copy"><h3>' + escape(name) + '</h3><b>' + escape(about) + '</b><p>' + escape(prop) + '</p>' +
        '<button type="button" class="atlas-buddy-pick" data-buddy-action="pick" aria-pressed="' + selected + '" aria-label="' +
        escape(chooseLabel) + '">' + escape(pickLabel(name, selected, english)) + '</button></div></article>';
    }).join('');
    return '<div class="atlas-roster">' + cards + '</div>';
  }

  function buddyShelf(cards, english) {
    return '<section class="atlas-crew" aria-labelledby="atlas-roster-title"><h2 id="atlas-roster-title">' +
      (english ? 'Choose your buddy' : '选一个学习伙伴') + '</h2>' + cards + '</section>';
  }

  function selectBuddy(scope, id, english) {
    for (const card of scope.querySelectorAll('.atlas-buddy')) {
      const chosen = card.dataset.buddy === id;
      card.dataset.chosen = String(chosen);
      const pick = card.querySelector('[data-buddy-action="pick"]');
      pick.setAttribute('aria-pressed', String(chosen));
      pick.textContent = pickLabel(card.querySelector('h3').textContent, chosen, english);
    }
  }

  function showBuddyVoice(scope, id, status, english) {
    for (const card of scope.querySelectorAll('.atlas-buddy')) {
      const button = card.querySelector('[data-buddy-action="voice"]');
      const active = card.dataset.buddy === id && (status === 'loading' || status === 'playing');
      const name = card.querySelector('h3').textContent;
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', english
        ? (active ? 'Stop ' : 'Hear ') + name + '’s greeting'
        : (active ? '停止' : '听') + name + '自我介绍');
      let label = english ? 'Hear my voice' : '听介绍';
      if (active && status === 'loading') label = english ? 'Loading…' : '准备中';
      if (active && status === 'playing') label = english ? 'Speaking' : '在说话';
      button.querySelector('.atlas-hear-label span').textContent = label;
    }
  }

  function course({classes, attributes, art, title, description, detail, status = ''}) {
    return '<button type="button" class="atlas-course ' + classes + '" ' + attributes + '>' +
      '<span class="atlas-course-art">' + art + (status ? '<span class="atlas-course-status">' + escape(status) + '</span>' : '') + '</span>' +
      '<span class="atlas-course-copy"><small>' + escape(detail) + '</small><strong>' + escape(title) + '</strong>' +
      '<span class="atlas-course-description">' + escape(description) + '</span><span aria-hidden="true" class="atlas-course-arrow">→</span></span></button>';
  }

  function progress(outcomes, current, english, hook) {
    const stateNames = english ? {correct:'Right on first try',incorrect:'Missed on first try',legacy:'Completed',empty:'Unanswered'} :
      {correct:'首答正确',incorrect:'首答错误',legacy:'旧版已完成，未评分',empty:'未作答'};
    return '<div class="atlas-progress ' + hook + '" role="list" aria-label="' + (english ? 'Your questions' : '答题进度') + '">' +
      outcomes.map((outcome, i) => '<span role="listitem" data-outcome="' + (outcome || 'empty') + '"' +
        (i === current ? ' aria-current="step"' : '') + ' aria-label="' + (english ? 'Question ' + (i+1) + ', ' : '第 ' + (i+1) + ' 题，') +
        stateNames[outcome || 'empty'] + '">' + (outcome === 'correct' ? '✓' : outcome === 'incorrect' ? '×' : i + 1) + '</span>').join('') + '</div>';
  }

  window.ParkAtlas = {hero, updateStart, course, progress, buddyCards, buddyShelf, selectBuddy, showBuddyVoice};
})();
