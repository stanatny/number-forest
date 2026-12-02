/* Hands-on literacy in Hanzi Oasis. Selection and grading use PreschoolInteract. */
(function (root) {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const title = {word:'拼字台', sentence:'句子拼板', picture:'图字配对', locate:'画中寻线索', evidence:'圈出原文', document:'读生活小卡',sort:'整理线索',gallery:'给图挂牌',fill:'听词补字',hear:'听音辨形',label:'看图认字'};
  function control(token, body, label, css, locked, extra = '') {
    return '<button type="button" class="' + css + '" data-pre-action="interact" data-value="' + token +
      '" aria-label="' + escape(label) + '"' + (locked ? ' disabled' : '') + extra + '>' + body + '</button>';
  }
  function token(position, card) { return 'pick:' + position + ':' + card.id; }
  function enterCard(card, position, locked) {
    return control(token(position,card), escape(card.label),card.label,'oz-tile',locked);
  }
  function clearCard(index, label, locked) {
    return control('back:'+index,escape(label),'重新选择第'+(index+1)+'步，当前是'+label,'oz-set',locked);
  }
  function scene(board, step, position, selected, locked) {
    if (!board.art) return '';
    const hotspots = board.mode === 'locate' ? board.spots.map((spot, i) => {
      const style = ' style="--x:'+spot.x+'%;--y:'+spot.y+'%"';
      const card = step.choices[i];
      if (position === 0) return control(token(0,card), String(i+1),spot.label,'oz-spot',locked,style);
      return '<span aria-hidden="true" class="oz-spot oz-marker'+(selected[0] === card.id?' chosen':'')+'"'+style+'>'+ (i+1) +'</span>';
    }).join('') : '';
    return '<figure class="oz-scene"><img src="'+escape(board.art)+'" alt="'+escape(board.alt)+'" decoding="async">'+hotspots+'</figure>';
  }
  function manuscript(leaf, step, position, chosen, locked) {
    const content = step.choices.map(card => chosen === undefined ?
      control(token(position,card),escape(card.label),card.label,'oz-excerpt',locked) :
      '<span class="oz-excerpt'+(chosen === card.id ? ' circled':'')+'">'+escape(card.label)+'</span>').join('');
    return '<div class="oz-manuscript"><small>原文 · 第'+ leaf +'页</small><div>'+content+'</div></div>';
  }
  function documentCard(board, step, chosen, locked) {
    const rows = board.fields.map(({field,value},i) => {
      const card = step.choices[i];
      const row = '<span>'+escape(field)+'</span><strong>'+escape(value)+'</strong>';
      if (chosen === undefined) return control(token(0,card),row,field+'，'+value,'oz-field',locked);
      return '<div class="oz-field'+(chosen === card.id ? ' chosen':'')+'">'+row+'</div>';
    }).join('');
    return '<div class="oz-document"><h4>'+escape(board.title)+'</h4>'+rows+'</div>';
  }
  function render(q, selections, locked = false) {
    const spec = q.interaction, board = spec.oasis;
    const selected = root.PreschoolInteract.select(q,selections,'');
    const position = selected.length, complete = position === spec.steps.length;
    const words = board.mode === 'word' || board.mode === 'sentence';
    const paper = board.mode === 'evidence';
    const document = board.mode === 'document';
    const filled = selected.map((id,i) => spec.steps[i].choices.find(card => card.id === id).label);
    const cue = complete ? '可以检查答案了。' : spec.steps[position].prompt;
    const art = scene(board,spec.steps[0],position,selected,locked);
    const evidenceStep = Math.min(position,spec.steps.length - 1);
    const workspace = paper ? manuscript(board.leaves?.[evidenceStep] || board.leaf,spec.steps[evidenceStep],evidenceStep,selected[evidenceStep],locked) :
      document ? documentCard(board,spec.steps[0],selected[0],locked) : '';
    const showBank = !complete && !paper && (position > 0 || !(document || board.mode === 'locate'));
    let tiles = showBank ? '<div class="oz-bank">'+spec.steps[position].choices.map(card => enterCard(card,position,locked)).join('')+'</div>' : '';
    if (board.mode === 'gallery') {
      tiles = '<div class="oz-gallery">' + spec.steps[0].choices.map((card, i) => {
        const picture = '<img src="'+escape(board.images[i])+'" alt="">';
        if (!complete) return control(token(0,card), picture,card.label,'oz-photo',locked);
        return '<div class="oz-photo'+(card.id === selected[0] ? ' chosen' : '')+'">'+picture+'</div>';
      }).join('') + '</div>';
    }
    if (board.mode === 'sort') {
      const notes = selected.map((id,i) => '<div class="oz-filed"><span>'+escape(board.slips[i])+
        '</span>'+clearCard(i,filled[i],locked)+'</div>').join('');
      tiles = notes + (complete ? '' : '<blockquote class="oz-slip">'+escape(board.slips[position])+'</blockquote>'+
        '<div class="oz-folders">'+spec.steps[position].choices.map(card =>
        control(token(position,card),escape(card.label), '放入：'+card.label,'oz-folder',locked)).join('')+'</div>');
    }
    const face = board.face ? '<p class="oz-word-face">'+escape(board.mode === 'fill' && complete ? board.face.replace('□',filled[0]) : board.face)+'</p>' : '';
    const tray = (words || selected.length) && board.mode !== 'sort' ? '<div class="oz-tray" aria-label="我的答案">'+spec.steps.map((_,i) =>
      i < position ? clearCard(i,filled[i],locked) : '<span class="oz-space" aria-label="第'+(i+1)+'格"></span>').join('')+'</div>' : '';
    return '<section class="pre-interact oz-work oz-'+board.mode+(art?' oz-with-art':'')+'" aria-label="'+title[board.mode]+'">'+
      art+'<div class="oz-desk"><div class="oz-mast"><span>'+title[board.mode]+'</span>'+
      (words || spec.steps.length === 1?'':'<small>'+ Math.min(position+1,spec.steps.length)+' / '+spec.steps.length+'</small>')+'</div>'+
      '<h3 class="pre-interact-prompt" tabindex="-1" aria-live="polite">'+escape(cue)+'</h3>'+
      workspace+face+tray+tiles+'</div></section>';
  }
  root.PreschoolOasisActivities = Object.freeze({render});
  if (typeof module === 'object' && module.exports) module.exports = root.PreschoolOasisActivities;
})(globalThis);
