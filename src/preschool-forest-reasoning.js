/* Children inspect the clue, work on the model, then explain their decision. */
(function(root){
  'use strict';
  const escape = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function renderClues(question) {
    const clue=question.reasoning;
    if(!clue)return '';
    const face=clue.cards.map(card=>{
      const sketch=card.strip ? '<div aria-hidden="true" class="forest-evidence-strip">'+card.strip.map(part=>
        '<span class="forest-evidence-part"><small>'+escape(part[0])+'</small><b>'+escape(part[1])+'</b></span>').join('')+'</div>':'';
      return '<div class="forest-evidence-slip"><img src="'+escape(card.art)+'" alt="" draggable="false" decoding="async"><div>'+
        '<strong>'+escape(card.label)+'</strong>'+(sketch?'<span class="forest-evidence-transcript">'+escape(card.text)+'</span>'+sketch:'<p>'+escape(card.text)+'</p>')+'</div></div>';
    }).join('');
    return '<section class="forest-evidence" aria-label="这道题的线索">'+face+
      '<button type="button" class="pre-audio" data-pre-action="hear-reason">听线索与想法</button></section>';
  }
  function render(question,answer) {
    const clue=question.reasoning;
    if(!clue)return '';
    const cards=clue.choices.map((text,index)=>{
      const checked=answer.reasoningChoice===index;
      return '<button type="button" data-pre-action="reason" data-i="'+index+'" aria-pressed="'+checked+'"'+(answer.checked===true?' disabled':'')+'>'+
        '<span class="forest-reason-mark" aria-hidden="true">'+(index+1)+'</span><span>'+escape(text)+'</span></button>';
    }).join('');
    return '<fieldset class="forest-reasons"><legend>'+escape(clue.ask)+'</legend><div>'+cards+'</div></fieldset>';
  }
  root.PreschoolForestReasoning=Object.freeze({renderClues,render});
  if(typeof module==='object'&&module.exports)module.exports=root.PreschoolForestReasoning;
})(globalThis);
