/* Post-review mini papers. The first score and draft belong to the active learner. */
(function(root, build){
  const api=build();
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.EnglishMiniMock=api;
})(globalThis,function(){
  'use strict';
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normal=value=>String(value??'').normalize('NFKC').trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').toLowerCase();
  const fresh=()=>({round:1,current:0,answers:{},heard:{},submitted:false,first:null});
  function answered(item,record){
    const value=record.answers[item.id];
    if(item.audio && !record.heard[item.id])return false;
    return item.choices?Number.isInteger(value)&&value>=0&&value<item.choices.length:!!normal(value);
  }
  function right(item,value){
    return item.choices?value===item.answer:item.answers.some(answer=>normal(answer)===normal(value));
  }
  function score(paper,record){return paper.items.filter(item=>answered(item,record)&&right(item,record.answers[item.id])).length;}
  function answerText(item,value){return item.choices?item.choices[value]:value;}
  function material(item) {
    if (!item.passage) return '';
    const paragraphs = item.passage.split(/\n\s*\n/).map(paragraph => {
      const safe = escape(paragraph);
      const withSections = safe.replace(/^([A-H] · [^.:\n]{1,44}[.:])/,'<strong class="mock-section-label">$1</strong>');
      const withGaps = withSections.replace(/\[(\d+)(?:: ([A-Z]+))?\] ___/g, (_, number, base) => {
        const current = Number(number) === item.numberInGroup;
        const label = 'Gap ' + number + (base ? ', '+base : '') + (current ? ', current question' : '');
        return '<span class="mock-gap'+(current?' current-gap':'')+'" aria-label="'+label+'">'+
          '<b>'+number+'</b> '+(base?'<strong>'+base+'</strong> ':'')+'___</span>';
      });
      return '<p>'+withGaps+'</p>';
    });
    return '<div class="mock-passage" lang="en">'+paragraphs.join('')+'</div>';
  }

  function choiceOptions(item, value) {
    return item.choices.map((choice, i) => {
      const letter = String.fromCharCode(65+i);
      const prefix = letter + ' · ';
      const label = choice.startsWith(prefix) ? choice.slice(prefix.length) : choice;
      return '<label class="option mock-choice"><input type="radio" name="answer" value="'+i+'"'+
        (value===i?' checked':'')+'><span class="mock-letter">'+letter+'</span><span lang="en">'+escape(label)+'</span></label>';
    }).join('');
  }

  function recordStore(root,key){
    const learners=root.ForestLearners,owner=learners?.current()?.id;
    const path='course.english-mini-mock.v1.'+key;
    let memory=null,temporary=false;
    function read(){
      try{
        if(!temporary){
          const raw=owner?learners.get(path):JSON.parse(root.localStorage.getItem('guest.'+path)||'null');
          if(raw && Number.isInteger(raw.round) && raw.answers && raw.heard)memory=raw;
        }
      }catch{temporary=true;}
      return memory||fresh();
    }
    function write(value){
      if((learners?.current()?.id)!==owner)throw new Error('learner changed');
      memory=value;
      try{
        if(owner)learners.set(path,value);else root.localStorage.setItem('guest.'+path,JSON.stringify(value));
        temporary=false;
      }catch{temporary=true;}
      return !temporary;
    }
    return {read,write};
  }
  function mount(host,stage,paper,edition){
    const doc=host.ownerDocument,root=doc.defaultView,key=edition?edition.key:stage.grade+'-'+stage.term;
    const store=recordStore(root,key);
    const clock=root.EnglishPracticeClock?.mount(root,{key,section:'objective',level:stage.level,minutes:paper.minutes,items:paper.items,onPause:()=>audio?.pause()});
    let record=store.read(), position=0, status='', audio=null, disposed=false;
    const termHref=edition?edition.shelf:'src/english.html#term/'+stage.grade+'/'+stage.term;
    function change(edit){
      const latest=store.read();
      if(latest.round!==record.round || latest.submitted!==record.submitted){record=latest;draw();return false;}
      edit(latest);record=latest;
      try{if(!store.write(record))status='Your browser could not save your work. Finish this attempt on this page.';}
      catch{status='The learner has changed. Reopen this page.';return false;}
      return true;
    }
    function stopAudio(){if(audio){audio.pause();audio=null;}}
    function speak(active){root.dispatchEvent(new root.CustomEvent('numberforest:voice',{detail:{active}}));}
    function placeClock(anchor){
      if(!clock)return;
      const slot=doc.createElement('div');
      host.querySelector(anchor).after(slot);
      clock.attach(slot,{round:record.round,completed:record.submitted});
    }
    function progress(){
      for(const node of host.querySelectorAll('nav [data-jump]')){
        const i=Number(node.dataset.jump),done=answered(paper.items[i],record);
        node.classList.toggle('filled',done);
        node.setAttribute('aria-label','Question '+(i+1)+', '+(done?'answered':'unanswered'));
      }
      const count=paper.items.filter(item=>answered(item,record)).length;
      host.querySelector('.mock-count').textContent=count+' / '+paper.items.length+' answered';
      host.querySelector('.mock-message').textContent=status;
    }
    function draw(){
      if(disposed)return;
      stopAudio();
      position=Math.max(0,Math.min(paper.items.length-1,record.current||0));
      const header=edition?edition.header:'<header class="mock-header"><div><a href="'+termHref+'">← This term’s lessons</a><p>'+escape(stage.heading)+' · After lesson '+stage.lessons.length+'</p><h1>'+escape(paper.title)+'</h1></div><img src="'+escape(root.EnglishCourseCovers[stage.lessons.at(-1).id].scene)+'" alt=""></header>';
      const previous = edition?.previous;
      const editionNote = previous ? '<div class="mock-edition-note"><strong>Previous paper · '+paper.items.length+' questions</strong><a href="'+escape(edition.currentHref)+'">Open the current paper →</a></div>' : '';
      if(record.submitted){
        const earned=score(paper,record);
        const rows=paper.items.map((item,i)=>{
          const value=record.answers[item.id],correct=right(item,value);
          return '<details class="mock-mark '+(correct?'correct':'revise')+'"'+(correct?'':' open')+'><summary>Question '+(i+1)+' · '+escape(item.skill)+' · '+(correct?'Correct':'Review')+'</summary><div><p lang="en">'+escape(item.prompt)+'</p><p>Your answer: <strong>'+escape(answerText(item,value))+'</strong></p>'+(!correct?'<p>Correct answer: <strong>'+escape(item.choices?item.choices[item.answer]:item.answers[0])+'</strong></p>':'')+'<p>'+escape(item.explanation)+'</p></div></details>';
        }).join('');
        host.innerHTML=header+editionNote+'<section class="mock-sheet" aria-labelledby="mock-result"><h2 id="mock-result" tabindex="-1">Paper complete · '+earned+' / '+paper.items.length+' correct</h2><p>You earn one point for each correct answer. Open a question to review it.'+(record.round>1?' First attempt: '+record.first+' / '+paper.items.length+'.':'')+'</p>'+rows+(edition&&!previous?'<p>You can now try <a href="'+edition.writing+'">writing</a> or <a href="'+edition.speaking+'">speaking with a partner</a>.</p>':'')+'<div class="actions">'+(previous?'':'<button type="button" class="secondary" data-retry>Try again</button>')+'<a href="src/english.html#exams/'+stage.level+'">Back to exam practice</a></div></section>';
        placeClock('#mock-result');
        return;
      }
      const item=paper.items[position],value=record.answers[item.id];
      const nav=paper.items.map((_,i)=>'<button type="button" data-jump="'+i+'"'+(i===position?' aria-current="step"':'')+'>'+(i+1)+'</button>').join('');
      const passage=material(item);
      const groupNote=item.groupId ? '<span class="mock-group-count">Shared text · Question '+item.numberInGroup+' of '+item.groupSize+'</span>' : '';
      const recording=item.audio?'<div class="mock-player"><label for="mock-audio">Listen to the recording. You can play it again.</label><audio id="mock-audio" controls preload="metadata" src="'+escape(item.audio)+'" aria-label="Listening passage"></audio><span role="status" data-hearing></span></div>':'';
      const inputs=item.choices?choiceOptions(item,value):'<label class="mock-text">Your answer<input type="text" name="answer" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="180" value="'+escape(value)+'"></label>';
      host.innerHTML=header+editionNote+'<section class="mock-sheet"><div class="mock-toolbar"><nav aria-label="Go to a question">'+nav+'</nav><span class="mock-count"></span></div><p class="mock-format">'+(edition?'1 point per question · Submit to see the answers':'Quick check · About '+escape(paper.minutes)+' min · Submit to see the answers')+'</p><p class="mock-part"><span lang="en">'+escape(item.part)+'</span>'+groupNote+'</p><h2 id="mock-question" lang="en" tabindex="-1">'+escape(item.prompt)+'</h2><div class="mock-work'+(item.groupId?' shared-work':'')+'">'+passage+recording+'<fieldset class="mock-answer"'+(item.audio&&!record.heard[item.id]?' disabled':'')+'><legend>'+(item.choices?'Choose one answer':'Write your answer')+'</legend>'+inputs+'</fieldset></div><p class="mock-message" role="status"></p><div class="actions">'+(position?'<button type="button" class="secondary" data-jump="'+(position-1)+'" data-previous>Previous</button>':'')+(position===paper.items.length-1?'<button type="button" class="primary" data-submit>Submit and review</button>':'<button type="button" class="primary" data-next>Next</button>')+'</div></section>';
      placeClock('.mock-format');
      progress();
      if(item.audio){
        audio=host.querySelector('audio');const player=audio,hearing=host.querySelector('[data-hearing]');
        if(!record.heard[item.id])hearing.textContent='Play the recording to answer.';
        player.addEventListener('playing',()=>{clock?.work();speak(true);});
        player.addEventListener('pause',()=>speak(false));player.addEventListener('ended',()=>speak(false));
        player.addEventListener('error',()=>{hearing.textContent='The recording could not load. ';const retry=doc.createElement('button');retry.type='button';retry.className='secondary';retry.textContent='Reload audio';retry.onclick=()=>{hearing.textContent='Play the recording to answer.';player.load();};hearing.append(retry);});
        const unlock=()=>{
          if(disposed||player!==audio||record.heard[item.id]||!player.played.length||player.played.end(0)<=player.played.start(0))return;
          if(change(r=>{for(const related of paper.items)if(related.audio===item.audio)r.heard[related.id]=true;})){host.querySelector('.mock-answer').disabled=false;hearing.textContent='You can answer now or listen again.';}
        };
        player.addEventListener('timeupdate',unlock);player.addEventListener('ended',unlock);
      }
    }
    function move(to){if(change(r=>{r.current=to;})){draw();host.querySelector('#mock-question')?.focus();}}
    function onAnswer(event){
      const field=event.target;if(field.name!=='answer' || record.submitted)return;
      const item=paper.items[position];if(item.audio&&!record.heard[item.id])return;
      clock?.work();status='';if(change(r=>{r.answers[item.id]=item.choices?Number(field.value):field.value;}))progress();
    }
    function click(event){
      const button=event.target.closest('button');if(!button)return;
      if(button.hasAttribute('data-retry') && record.submitted){status='';if(change(r=>Object.assign(r,fresh(),{round:r.round+1,first:r.first}))) {draw();host.querySelector('#mock-question')?.focus();}return;}
      if(record.submitted)return;
      if(button.hasAttribute('data-submit')){
        const latest=store.read();if(latest.round!==record.round||latest.submitted){record=latest;draw();return;}
        const missing=paper.items.findIndex(item=>!answered(item,latest));
        if(missing!==-1){status='Answer question '+(missing+1)+' before you submit.';move(missing);return;}
        if(change(r=>{r.submitted=true;r.first??=score(paper,r);})){draw();host.querySelector('#mock-result')?.focus();}return;
      }
      status='';if(button.hasAttribute('data-jump'))move(Number(button.dataset.jump));else if(button.hasAttribute('data-next'))move(position+1);
    }
    host.addEventListener('input',onAnswer);host.addEventListener('click',click);
    const onHidden=()=>{if(doc.hidden)audio?.pause();};doc.addEventListener('visibilitychange',onHidden);
    const pause=()=>audio?.pause();
    root.addEventListener('numberforest:stop-english-voice',pause);draw();
    return ()=>{disposed=true;clock?.dispose();stopAudio();host.removeEventListener('input',onAnswer);host.removeEventListener('click',click);doc.removeEventListener('visibilitychange',onHidden);root.removeEventListener('numberforest:stop-english-voice',pause);};
  }
  return {answered,right,score,recordStore,mount};
});
