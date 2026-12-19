(function (root) {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

  function length(spec) {
    return spec.kind === 'order' ? spec.cards.length : spec.steps.length;
  }
  function available(spec, position, chosen) {
    if (spec.kind === 'order') return spec.cards.filter(card => !chosen.includes(card.id));
    return spec.steps[position]?.choices || [];
  }
  function safeChoices(spec, selections) {
    const valid = [];
    for (const id of Array.isArray(selections) ? selections : []) {
      const allowed = available(spec, valid.length, valid);
      if (!allowed.some(card => card.id === id)) break;
      valid.push(id);
      if (valid.length === length(spec)) break;
    }
    return valid;
  }
  function select(q, selections, token) {
    const spec = q.interaction;
    const next = safeChoices(spec, selections);
    const match = /^(pick|back):(\d+)(?::([a-z0-9-]+))?$/.exec(String(token));
    if (!match) return next;
    const position = Number(match[2]);
    if (match[1] === 'back') return position < next.length ? next.slice(0, position) : next;
    if (position !== next.length || position === length(spec)) return next;
    if (available(spec, position, next).some(card => card.id === match[3])) next.push(match[3]);
    return next;
  }
  function complete(q, selections) {
    return safeChoices(q.interaction, selections).length === length(q.interaction);
  }
  function correct(q, selections) {
    const spec = q.interaction;
    const expected = spec.kind === 'order' ? spec.answer : spec.steps.map(step => step.answer);
    const selected = safeChoices(spec, selections);
    return expected.length === selected.length && expected.every((id, i) => id === selected[i]);
  }
  function illustration(card) {
    if (card.art && /^assets\/[a-zA-Z0-9_/-]+\.webp$/.test(card.art)) {
      return '<img class="pre-interact-art" alt="" src="'+escape(card.art)+'" decoding="async">';
    }
    return card.symbol ? '<span class="pre-interact-symbol" aria-hidden="true">'+escape(card.symbol)+'</span>' : '';
  }
  function button(token, content, label, disabled, classes) {
    return '<button type="button" class="'+classes+'" data-pre-action="interact" data-value="'+escape(token)+
      '" aria-label="'+escape(label)+'"'+(disabled ? ' disabled' : '')+'>'+content+'</button>';
  }
  function render(q, selections, disabled = false, mathChoices) {
    const spec = q.interaction;
    const selected = safeChoices(spec, selections);
    const count = length(spec);
    const position = selected.length;
    const isStory = spec.kind === 'order';
    const picture = (card, i) => {
      if (isStory) return illustration(card);
      if (card.challenge) return root.BridgeChallengeArt?.choice(card.challenge) || illustration(card);
      return mathChoices?.render(q,card.label,i) || illustration(card);
    };
    const say = (english, chinese) => spec.locale === 'zh' ? chinese : english;
    const filled = position === count;
    const slots = Array.from({length:count}, (_, i) => {
      const card = (isStory ? spec.cards : spec.steps[i].choices).find(item => item.id === selected[i]);
      const number = '<span class="pre-interact-number">'+(i + 1)+'</span>';
      if (!card) return '<li class="pre-interact-slot">'+number+'<span aria-label="'+say('Empty','空位')+'">—</span></li>';
      const label = escape(card.label);
      const display = number+picture(card,i)+'<span class="pre-interact-caption">'+label+'</span>';
      return '<li>'+button('back:'+i, display, say('Change step '+(i + 1), '调整第'+(i + 1)+'步')+' · '+card.label, disabled, 'pre-interact-slot is-filled')+'</li>';
    }).join('');
    const storyHeadings = [say('What happened first?', '先发生了什么？'),
      say('What happened next?', '接着发生了什么？'), say('What happened last?', '最后发生了什么？')];
    const storyPrompt = position === 0 ? storyHeadings[0] : position === count - 1 ? storyHeadings[2] : storyHeadings[1];
    const heading = filled ? (isStory ? say('Your story order', '排好的画面') : say('Your actions', '完成的动作')) :
      (isStory ? storyPrompt : spec.steps[position].prompt);
    const bank = filled ? '' : '<div class="pre-interact-bank">'+available(spec, position, selected).map(card =>
      button('pick:'+position+':'+card.id, picture(card,position)+'<span>'+escape(card.label)+'</span>',
        card.label, disabled, 'pre-interact-choice')).join('')+'</div>';
    return '<section class="pre-interact'+(isStory ? ' is-story' : '')+'" aria-label="'+
      (isStory ? say('Put the pictures in order', '给故事画面排序') : say('Follow the instructions', '按顺序操作'))+'">'+
      '<h3 class="pre-interact-prompt" tabindex="-1" aria-live="polite">'+escape(heading)+'</h3>'+
      '<ol class="pre-interact-slots">'+slots+'</ol>'+bank+'</section>';
  }
  root.PreschoolInteract = Object.freeze({render, select, complete, correct});
  if (typeof module === 'object' && module.exports) module.exports = root.PreschoolInteract;
})(globalThis);
