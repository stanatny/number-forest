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
  const paperTitles = {
    slip:'小字条', loan:'还书卡', note:'留言条', sign:'路口木牌', doors:'门上的牌子', letter:'信封',
    dialogue:'两人的对话',diary:'观察簿',notice:'寻猫启事',index:'目录',quote:'换一句读',
    observations:'观察记录',utterances:'故事里的三句话',revisions:'改写纸条',headings:'手册目录'
  };
  function sourceVoice(course,q,leaf,submitted=false) {
    if (!q.oasisReading || (q.independentSource && !submitted)) return '';
    if (leaf===0) return q.passage || '';
    if (q.oasisReading.leaves?.includes(leaf)) return course.reading[leaf-1]?.text || '';
    return '';
  }
  function hearSource(course,q,leaf,submitted) {
    const text=sourceVoice(course,q,leaf,submitted);
    return text ? '<button type="button" class="oz-read-source" data-pre-action="hear-source" data-leaf="'+leaf+
      '" aria-label="'+(leaf?'听原文第'+leaf+'页':'听这张纸上的话')+'"><span aria-hidden="true">♫</span> '+(leaf?'听这页':'听纸条')+'</button>' : '';
  }
  function readingDesk(course,q,submitted=false) {
    const info=q.oasisReading;
    if (!info) return '';
    if(info.leaves) {
      const independent=['pre-zh-23','pre-zh-24'].includes(course.id);
      return '<section class="oz-reading-book" aria-label="回到原作"><header><strong>'+escape(course.title)+'</strong><span>翻原文</span></header>'+
        info.leaves.map((leaf,i)=>{
          const p=course.reading[leaf-1];
          return '<details name="oasis-source-leaf" class="oz-page-turn"'+(!i&&!independent?' open':'')+'><summary>第 '+leaf+' 页</summary>'+
            '<div class="oz-source-leaf'+(p.art?' oz-illustrated':'')+'">'+(p.art?'<img src="'+escape(p.art)+'" alt="" decoding="async">':'')+
            '<div><p>'+escape(p.text)+'</p>'+hearSource(course,q,leaf,submitted)+'</div></div></details>';
        }).join('')+'</section>';
    }
    const style=info.form;
    if(!q.passage && style!=='quote' && style!=='revisions')return '';
    const quoted=style==='revisions'?'已关灯':q.prompt.match(/「([^」]+)」/)?.[1];
    const paper=q.passage || quoted;
    if(!paper) return '';
    let body='<p>'+escape(paper)+'</p>';
    if(['loan','doors','sign','index','letter','dialogue'].includes(style)) {
      const fragments = style==='dialogue' ? paper.match(/[^」]+」/g) : paper.match(/[^。；;]+[。；;]?/g);
      if(fragments?.length>1) body='<div class="oz-paper-lines">'+fragments.map(line=>'<p>'+escape(line)+'</p>').join('')+'</div>';
    }
    return '<section class="oz-source-paper oz-paper-'+style+'" aria-label="'+paperTitles[style]+'"><div><h3>'+paperTitles[style]+
      '</h3>'+body+hearSource(course,q,0,submitted)+'</div></section>';
  }
  function choicePicture(q,i) {
    const info=q.oasisReading,art=q.optionArt?.[i], [type,...values]=info.diagram||[], val=values[i];
    if(art) return '<div class="oz-choice-art"><img alt="" decoding="async" src="'+escape(art)+'" style="--scale:'+(info.scales?.[i]||1)+'"></div>';
    if(type==='leaves')return '<div class="oz-choice-art oz-leaf-count" aria-hidden="true">'+
      '<img alt="" src="assets/preschool/props/leaf.webp">'.repeat(val)+'</div>';
    if(type==='direction'||type==='route'||type==='speaker'){
      const arrow=({in:'←',out:'→',still:'•',left:'←',right:'→',back:'↶'})[val];
      const anchor=type==='speaker'?'<figure><img src="assets/languages/companions/shasha-wave.webp" alt=""><figcaption>说话人</figcaption></figure>':
        type==='route'?'<figure><i class="oz-drawn-door"></i><figcaption>屋里</figcaption></figure>':'';
      return '<div class="oz-choice-art oz-directions" aria-hidden="true">'+anchor+'<span>'+arrow+'</span></div>';
    }
    if(type==='doors')return '<div class="oz-choice-art oz-door-sign" aria-hidden="true"><i class="oz-drawn-door oz-hue-'+val+'"><b>'+
      escape(q.options[i].match(/「([^」]+)」/)?.[1])+'</b></i></div>';
    if(type==='colours')return '<div class="oz-choice-art oz-sample" aria-hidden="true"><i class="oz-hue-'+val+'"></i></div>';
    if(type==='pages')return '<div class="oz-choice-art oz-page-num" aria-hidden="true"><b>'+val+'</b></div>';
    return '';
  }
  function readingChoices(q,ans,locked=false) {
    const info=q.oasisReading;
    const pictured=Boolean(q.optionArt || info.diagram && info.diagram[0]!=='titles');
    const title=paperTitles[info.form];
    return '<section aria-label="选出答案" class="oz-reading-choices'+(pictured?' oz-image-picks':'')+(info.diagram?.[0]==='titles'?' oz-titles':'')+'">'+
      (!q.passage&&['observations','utterances','headings'].includes(info.form)?'<h3>'+title+'</h3>':'')+
      ans.order.map(i=>{
        const label=escape(q.options[i]);
        return '<div class="oz-reading-option"><button type="button" class="oz-pick" data-pre-action="pick" data-i="'+i+'" aria-pressed="'+(ans.draft===i)+'"'+
        (locked?' disabled':'')+'>'+choicePicture(q,i)+'<span class="oz-pick-word">'+label+'</span></button>'+
        (q.silentOptions?'':'<button type="button" class="oz-read-choice" data-pre-action="hear-option" data-i="'+i+'" aria-label="听选项'+(ans.order.indexOf(i)+1)+'">♫</button>')+'</div>';
      }).join('')+'</section>';
  }

  root.PreschoolOasisActivities = Object.freeze({render,readingDesk,sourceVoice,readingChoices});
  if (typeof module === 'object' && module.exports) module.exports = root.PreschoolOasisActivities;
})(globalThis);
