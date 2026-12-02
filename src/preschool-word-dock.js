(function (root) {
  'use strict';
  const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function cards(course) {
    const focus = course.englishFocus;
    const printed = focus.cards.map(item => ({kind:'word', ...item, answer:item.word}));
    const letters = [...focus.letters].map((letter,index) => {
      const pos = alphabet.indexOf(letter);
      const upperPrompt = (Number(course.id.slice(-2)) + index) % 2 === 1;
      const display = ch => upperPrompt ? ch.toLowerCase() : ch;
      return {kind:'letter', face:upperPrompt ? letter : letter.toLowerCase(), answer:display(letter),
        distractors:[display(alphabet[(pos+1)%26]),display(alphabet[(pos+3)%26])]};
    });
    return [letters[0],printed[0],letters[1],printed[1]];
  }
  function choices(course, card, index) {
    const result=card.distractors.slice();
    result.splice((index+Number(course.id.slice(-2)))%3,0,card.answer);
    return result;
  }
  function update(course, saved, value) {
    if(value==='close') return {...saved,open:false};
    if(value==='open') return {...saved,open:true,index:saved?.index || 0};
    if(!saved?.open) return saved;
    const deck=cards(course);
    const card=deck[saved.index];
    if(value==='again' && !card)return {...saved,index:0,solved:false,tried:null};
    if(!card) return saved;
    if(value==='next') return saved.solved ? {...saved,index:saved.index+1,solved:false,tried:null} : saved;
    const n=/^choose-([0-2])$/.exec(value);
    if(!n||saved.solved)return saved;
    const word=choices(course,card,saved.index)[Number(n[1])];
    const first=(saved.first || []).slice();
    const solved=word===card.answer;
    if(first[saved.index]==null) first[saved.index]=solved;
    return {...saved,first,solved,tried:word};
  }
  const button=(token,body,cls,attrs='')=>'<button type="button" class="'+cls+'" data-pre-action="word-dock" data-value="'+token+'" '+attrs+'>'+body+'</button>';
  function render(course,saved) {
    const open=Boolean(saved?.open);
    const deck=cards(course);
    const id='pre-word-dock';
    const toggle=button(open?'close':'open','Letter &amp; word cards <span aria-hidden="true">'+(open?'▴':'▾')+'</span>','pre-dock-toggle','aria-expanded="'+open+'" aria-controls="'+id+'"');
    if(!open) return '<section class="pre-dock">'+toggle+'<div id="'+id+'" hidden></div></section>';
    const i=saved.index, card=deck[i];
    let content;
    if(!card) {
      content='<p role="status">All four cards matched.</p><p>Say it your way: <strong>'+esc(course.englishFocus.spokenFrame)+'</strong></p>'+button('again','Try the cards again','text-button');
    } else {
      const face=card.kind==='letter' ? '<strong aria-label="'+esc(card.face)+'">'+esc(card.face)+'</strong>' :
        root.PreschoolBayActivities?.wordFace(card.word,card.art,card.description) || (card.art ? '<img src="'+esc(card.art)+'" alt="'+esc(card.description)+'">' :
        '<span role="img" aria-label="'+esc(card.description)+'">'+esc(card.symbol)+'</span>');
      const options=choices(course,card,i).map((label,j)=>button('choose-'+j,esc(label),'pre-dock-pick',
        (saved.solved?'disabled ':'')+'aria-pressed="'+(saved.tried===label)+'"')).join('');
      const message=saved.solved ? (card.kind==='letter'?'A match: '+[card.face,card.answer].join(' · ')+'.':'You read '+card.word+'!') :
        saved.tried!=null ? (card.kind==='letter'?'Look at the shapes and try again.':'Look at the picture and try another word.') : '';
      const hear=course.id==='pre-en-17'&&card.kind==='letter'&&card.face.toLowerCase()==='z'&&saved.solved ?
        ' <button type="button" data-pre-action="hear-z" class="text-button">♫ Hear the letter</button>':'';
      content='<div class="pre-dock-face">'+face+'</div><div><strong>'+ (card.kind==='letter'?'Match the other case.':'Read the word for this picture.')+
        '</strong><div class="pre-dock-options">'+options+'</div><div aria-live="polite">'+esc(message)+hear+'</div>'+
        (saved.solved?button('next',i===3?'Finish cards →':'Next card →','text-button'):'')+'</div><small>'+(i+1)+' / 4</small>';
    }
    return '<section class="pre-dock">'+toggle+'<div class="pre-dock-body" id="'+id+'">'+content+'</div></section>';
  }
  root.PreschoolWordDock=Object.freeze({cards,choices,render,update});
})(globalThis);
