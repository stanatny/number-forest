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

  window.ParkAtlas = {hero, course, progress};
})();
