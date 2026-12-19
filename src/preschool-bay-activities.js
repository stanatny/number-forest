/* The bay's working surfaces use the same pick and reversible step events as the player. */
(function(root){
  'use strict';
  const esc = v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function image(art,alt='') {
    return '<img src="'+esc(art)+'" alt="'+esc(alt)+'" draggable="false" decoding="async">';
  }
  const counts={one:1,two:2,three:3,four:4};
  const directions={left:'←',right:'→',up:'↑',down:'↓'};
  const colours=new Set(['red','blue','yellow','green']);
  function wordFace(key, art, alt='') {
    if(art) return image(art,alt);
    if(colours.has(key)) return '<span role="img" aria-label="'+esc(alt||key)+'" class="bay-sail bay-'+key+'"><i></i></span>';
    if(counts[key]) return '<span role="img" aria-label="'+esc(alt||key+' tickets')+'" class="bay-counter">'+Array.from({length:counts[key]},()=>image('assets/preschool/bay-cards/ticket.webp')).join('')+'</span>';
    if(directions[key]) return '<span role="img" aria-label="'+esc(alt||key)+'" class="bay-arrow">'+directions[key]+'</span>';
    return '';
  }
  const attr=(locked,selected)=>' '+(locked?'disabled ':'')+'aria-pressed="'+selected+'"';
  function pick(ans,locked,n,body,label,cls='') {
    return '<button type="button" class="bay-pick '+cls+'" data-pre-action="pick" data-i="'+n+'" aria-label="'+esc(label)+'"'+attr(locked,ans.draft===n)+'>'+body+'</button>';
  }
  function stage(mode,html){return '<section class="bay-studio bay-'+mode+'">'+html+'</section>';}
  function pageFace(key,art) {
    return '<figure class="bay-object">'+wordFace(key,art,'Picture to read: '+(descriptions[key]||key))+'</figure>';
  }
  // Spoken descriptions explain pictures for a nonvisual reader without spelling a target word.
  const descriptions={tin:'a small metal container',cap:'a head covering with a brim',bay:'boats moored by buildings beside the water',wave:'a raised hand moving from side to side',boat:'a small sailing vessel',nose:'the part of the face used to smell',feet:'two bare body parts used for walking',dad:'a father standing beside his child',grandma:'an older woman with glasses and grey hair',book:'bound paper pages',key:'a small metal tool for opening a lock',red:'the colour of a ripe strawberry',blue:'the colour of a clear sky',chair:'a single seat with a back',apple:'a round fruit on a stalk',teddy:'a soft toy bear',bed:'furniture for sleeping',milk:'a glass of white drink',pear:'a green fruit narrow at the top',boots:'a pair of sturdy high shoes',coat:'an outdoor garment with sleeves',spoon:'cutlery with a rounded scoop',cup:'a drinking container with a handle',bag:'a container with handles',hat:'a covering for the head',tree:'a leafy crown on a trunk',bridge:'a crossing above water',wind:'leaves blowing sideways',hook:'curved metal for hanging clothes',seat:'a place for one person to sit',raft:'logs tied together on the water',bell:'metal that rings when shaken',leaf:'one green blade from a branch',hole:'a dark opening in sand',crab:'a sea animal with two claws',map:'a drawing of places and routes',cat:'an animal that meows',dog:'an animal that barks',shop:'a place where things are sold',ticket:'a paper admission pass',park:'an outdoor place with grass and a slide',pen:'a tool for writing with ink',box:'a cardboard container',one:'a single paper pass',two:'a pair of paper passes',left:'arrow towards the side where English print begins',right:'arrow towards the side where English print ends',glove:'clothing with a space for each finger',net:'a handle with a mesh for catching things',puppy:'a very young dog',bowl:'a deep round dish'};
  function picks(q,ans,locked,style,content) {
    return '<div class="bay-bank">'+ans.order.map((n,i)=>{
      const choice=pick(ans,locked,n,content(n),q.bay.printed?.[n] || q.options[n],style);
      if (q.silentOptions) return choice;
      return '<div class="bay-listen-choice">'+choice+'<button type="button" class="bay-hear" data-pre-action="hear-option" data-i="'+n+
        '" aria-label="Hear choice '+(i+1)+'"><span aria-hidden="true">♫</span></button></div>';
    }).join('')+'</div>';
  }
  function sequence(q,ans,locked) {
    const {bay,interaction}=q, selections=ans.selections||[], pos=selections.length, steps=interaction.steps;
    const sentence=bay.kind==='reply', pair=bay.kind==='pairs';
    const complete=pos>=steps.length, step=steps[pos];
    const ticket=bay.kind==='write-ticket';
    const prompts={spelling:'Build the word',pairs:'Find the matching word',reply:'Speak for your friend'};
    const context=pair?bay.faces[Math.min(pos,steps.length-1)]:bay;
    const picture=ticket?'<div class="bay-stub"><div><small>Destination</small><strong>'+esc(selections[0]?.toUpperCase()||'—')+'</strong></div><div><small>Seat</small><strong>'+esc(selections[1]?.replace('seat-','')||'—')+'</strong></div></div>':sentence?'':pageFace(context.label||context.word,context.art);
    const slots=steps.map((s,i)=>{
      const filled=s.choices.find(c=>c.id===selections[i]);
      const token=filled ? '<button class="bay-slot is-filled" type="button" data-pre-action="interact" data-value="back:'+i+'" aria-label="Change '+esc(filled.label)+'" '+(locked?'disabled':'')+'>'+esc(filled.label)+'</button>' :
        '<span class="bay-slot" aria-label="Empty slot '+(i+1)+'"><span aria-hidden="true">·</span></span>';
      return '<li>'+token+'</li>';
    }).join('');
    const choices=complete?'':step.choices.map(c=>'<button type="button" class="bay-token pre-interact-choice" data-pre-action="interact" data-value="pick:'+pos+':'+esc(c.id)+'" '+(locked?'disabled':'')+'>'+esc(c.label)+'</button>').join('');
    const expected=ticket ? q.options[q.answer] : pair ? bay.faces.map(f=>f.label).join(' · ') : sentence ? q.options[q.answer] : bay.word;
    const correction=ans.checked===false?'<p class="bay-correction">'+esc(expected)+'</p>':'';
    return stage(bay.kind,picture+'<div class="bay-work"><h3>'+(ticket?(step?.prompt||'Your ticket'):prompts[bay.kind])+(pair?' · '+Math.min(pos+1,2)+' / 2':'')+'</h3>'+
      '<ol class="bay-slots" aria-label="Your answer">'+slots+'</ol><div class="bay-bank">'+choices+'</div>'+correction+'</div>');
  }
  function place(q,ans,locked) {
    const {props,points}=q.bay;
    const exhibits=props.map(o=>'<span class="bay-set-item" style="left:'+o.x+'%;top:'+o.y+'%;width:'+o.width+'%">'+image(o.art)+'</span>').join('');
    const places=ans.order.map(n=>{
      const [x,y]=points[n];
      return '<span class="bay-set-pin" style="left:'+x+'%;top:'+y+'%">'+pick(ans,locked,n,'<span aria-hidden="true">'+(ans.draft===n?'●':'＋')+'</span>',q.options[n],'bay-pin')+'</span>';
    }).join('');
    return stage('places','<div class="bay-surface">'+exhibits+places+'</div><p class="bay-caption" aria-live="polite">'+esc(ans.draft===null?'Touch a place in the picture.':q.options[ans.draft])+
      (ans.draft==null || q.silentOptions?'':' <button type="button" class="bay-hear" data-pre-action="hear-option" data-i="'+ans.draft+'" aria-label="Hear the selected place">♫</button>')+'</p>');
  }
  function help(q) {
    return q.bay?.example || null;
  }
  function modelButton(q,ans){
    const example=help(q);
    if(!example)return '';
    const visible=Boolean(ans.bayHelp);
    const content=(example.art?image(example.art,'An animal that meows'):'')+
      (example.context?'<small>'+esc(example.context)+'</small>':'')+'<strong>'+esc(example.model)+'</strong>';
    return '<div class="bay-learning-help"><button type="button" data-pre-action="bay-help" aria-expanded="'+visible+'">'+
      (visible?'Hide example':'Show an example')+'</button>'+(visible?'<output>'+content+'</output>':'')+'</div>';
  }
  function setting(bay){
    if(!bay.scene)return '';
    return '<figure class="bay-listening-table" aria-label="Objects from the story">'+
      '<img class="bay-setting" src="'+esc(bay.scene.backdrop)+'" alt="" draggable="false">'+
      '<div class="bay-table-props">'+bay.scene.props.map(src=>'<span>'+image(src)+'</span>').join('')+'</div></figure>';
  }
  function letters(q,ans,locked){
    const b=q.bay;
    const illustration=b.face?'<div class="bay-flag-dock">'+image('assets/languages/harbor-sign.webp')+
      '<strong aria-label="Target letter">'+esc(b.face)+'</strong></div>':setting(b);
    return stage('flags',illustration+picks(q,ans,locked,'bay-flag',n=>esc(q.options[n]).replace(' and ','<span class="bay-conjunction">and</span>')));
  }
  function position(t) {
    if(t.art)return '<span class="bay-position"><img class="bay-position-scene" src="'+esc(t.art)+'" alt="" draggable="false" decoding="async"></span>';
    return '<span class="bay-position bay-position-'+esc(t.where)+'"><img class="bay-base" src="'+esc(t.base)+'" alt=""><img class="bay-located" src="'+esc(t.object)+'" alt=""></span>';
  }
  function renderBoard(course,q,ans,locked) {
    const bay=q.bay;
    if(!bay || course.subject!=='english')return '';
    switch(bay.kind) {
      case 'word-to-pictures':return stage('listening-cards',(bay.face?'<div class="bay-flag-dock">'+image('assets/languages/harbor-sign.webp')+
        '<strong>'+esc(bay.face)+'</strong></div>':'')+picks(q,ans,locked,'bay-art-choice',n=>image(bay.targets[n].art)));
      case 'printed-options':return stage('signs',setting(bay)+picks(q,ans,locked,'bay-tag',n=>esc(q.options[n])));
      case 'read-label':return stage('picture',pageFace(bay.word,bay.art)+'<div class="bay-work">'+picks(q,ans,locked,'bay-tag',n=>esc(q.options[n]))+'</div>');
      case 'read-position':return stage('positions','<figure class="bay-sample-position" aria-label="A cup inside a cardboard box">'+position(bay.sample)+'</figure>'+
        picks(q,ans,locked,'bay-tag',n=>esc(q.options[n])));
      case 'picture':return stage('picture',pageFace(bay.word,bay.art)+'<div class="bay-work">'+picks(q,ans,locked,'bay-tag',n=>esc(bay.printed[n]))+'</div>');
      case 'spelling':case 'pairs':case 'reply':case 'write-ticket':return (['reply','write-ticket'].includes(bay.kind)?setting(bay):'')+sequence(q,ans,locked);
      case 'turns':case 'handling':case 'evidence':case 'story-work':{
        const work=root.PreschoolInteract.render(q,ans.selections,locked);
        return stage(bay.kind,(work.includes('<img')?'':setting(bay))+work);
      }
      case 'set':return place(q,ans,locked);
      case 'flags':return letters(q,ans,locked);
      case 'positions':return stage('positions',picks(q,ans,locked,'bay-art-choice',n=>{
        const t=bay.targets[n];
        return position(t)+(q.silentOptions && !ans.checked?'':'<span>'+esc(t.label)+'</span>');
      }));
      case 'turn-arrows':return stage('turn-arrows',setting(bay)+picks(q,ans,locked,'bay-speech',n=>'<b class="bay-turn-arrow" aria-hidden="true">'+bay.signs[n]+'</b>'+esc(q.options[n])));
      case 'servings':return stage('servings',picks(q,ans,locked,'bay-art-choice',n=>'<span class="bay-serving">'+image(bay.dish)+'<span>'+Array(bay.counts[n]).fill(image(bay.food)).join('')+'</span></span>'+esc(q.options[n])));
      case 'listening-cards':
        return stage('listening-cards',picks(q,ans,locked,'bay-art-choice',n=>image(bay.targets[n].art)+'<span>'+esc(q.options[n])+'</span>'));
      case 'listen-pictures':case 'labelled-props':case 'map':return stage(bay.kind,picks(q,ans,locked,'bay-illustrated',n=>{
        const t=bay.targets[n];
        const face=t.parts?'<span class="bay-kit">'+t.parts.map(a=>image(a)).join('')+'</span>':wordFace(t.key,t.art);
        return face+(bay.kind==='labelled-props'||ans.draft===n?'<span>'+esc(t.label)+'</span>':'');
      }));
      case 'tickets':return stage('tickets',setting(bay)+picks(q,ans,locked,'bay-ticket',n=>'<span>'+esc(q.options[n])+'</span>'));
      case 'signs':return stage('signs',setting(bay)+picks(q,ans,locked,'bay-sign',n=>esc(q.options[n])));
      case 'dialogue':case 'story-choices':return stage(bay.kind,setting(bay)+picks(q,ans,locked,'bay-speech',n=>esc(q.options[n])));
      default:return '';
    }
  }
  function render(course,q,ans,locked){
    const content=renderBoard(course,q,ans,locked);
    return content+(content&&q.bay.supported&&!locked?modelButton(q,ans):'');
  }
  root.PreschoolBayActivities={render,wordFace,help};
})(globalThis);
