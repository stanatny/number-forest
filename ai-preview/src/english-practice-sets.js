/* Selection and partner tasks for the exam paper collection. */
(function (root) {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const href = (level, number, section) => 'src/english.html#papers/' + [level, number, section].filter(Boolean).join('/');
  const covers = {a2:['primary-1-lost-and-found','en-garden-shed','en-games-drawer'], b1:['en-g3-t2-notebook','en-g3-t1-path','en-g4-t2-two-books'], b2:['en-6-autumn-interview','en-6-autumn-timetable','en-5-spring-fossil']};
  const collection = level => root.EnglishExamDesk.levels[level];
  const cover = (level, number) => root.EnglishCourseCovers[covers[level][number-1]].scene;
  const recordKey = (level, number, previous=false) => (previous ? 'practice.' : 'practice.v2.') + level + '.' + number;
  function hasPrevious(level, number) {
    const old = root.EnglishMiniMock.recordStore(root,recordKey(level,number,true)).read();
    return !!(old.submitted || old.round > 1 || old.current > 0 || old.first != null ||
      Object.keys(old.answers).length || Object.keys(old.heard).length);
  }

  function get(level, number, previous=false) {
    if (previous) return root.EnglishPracticePapersV1[level][number-1];
    const reading = root.EnglishPracticeReading[level][number-1];
    return {title:reading.title, items:[...reading.items, ...root.EnglishPracticeListening[level][number-1]]};
  }

  function shelf(level) {
    const exam = collection(level);
    const nav = Object.entries(root.EnglishExamDesk.levels).map(([key, item]) =>
      '<a href="'+href(key)+'"'+(key===level?' aria-current="page"':'')+'>'+item.short+' · '+key.toUpperCase()+'</a>').join('');
    const cards = root.EnglishPracticeReading[level].map((reading, i) => {
      const number = i+1, paper = get(level, number);
      const record = root.EnglishMiniMock.recordStore(root,recordKey(level,number)).read();
      const done = paper.items.filter(item=>root.EnglishMiniMock.answered(item,record)).length;
      let past = '';
      if (hasPrevious(level,number)) {
        const old = root.EnglishMiniMock.recordStore(root,recordKey(level,number,true)).read();
        const oldPaper = get(level,number,true);
        const status = old.submitted ? 'Previous result · '+root.EnglishMiniMock.score(oldPaper,old)+' / '+oldPaper.items.length
          : 'Resume previous paper · '+oldPaper.items.filter(item=>root.EnglishMiniMock.answered(item,old)).length+' / '+oldPaper.items.length;
        past = '<a class="practice-archive" href="'+href(level,number,'previous')+'">'+status+' →</a>';
      }
      const status = record.submitted ? 'Submitted · '+root.EnglishMiniMock.score(paper,record)+' / '+paper.items.length :
        done ? 'Continue · '+done+' / '+paper.items.length : 'Start paper';
      return '<div class="practice-cover-group"><a class="practice-cover" href="'+href(level,number)+'"><img src="'+escape(cover(level,number))+'" alt=""><span>Paper '+number+'</span><strong>'+escape(reading.title)+'</strong><small>'+status+' →</small></a>'+past+'</div>';
    }).join('');
    return '<section class="wrap ll-english mock-room practice-library" lang="en"><header class="page-head english-shelf-head"><a href="src/english.html#exams/'+level+'">← Exam practice</a><h1>'+exam.short+' timed papers</h1><nav class="practice-tabs" aria-label="Choose an exam">'+nav+'</nav></header>'+
      '<section aria-labelledby="papers-heading"><h2 id="papers-heading">Choose a paper</h2><p>Each paper has '+get(level,1).items.length+' reading and listening questions, plus writing and speaking tasks. You can pause and come back to each section.</p><div class="practice-grid">'+cards+'</div></section></section>';
  }

  function sectionNav(level, number, selected) {
    return '<nav class="practice-tabs" aria-label="Choose a section">'+[['','Read and listen · '+get(level,number).items.length+' questions'],['writing','Writing'],['speaking','Speaking']].map(([section,label]) =>
      '<a href="'+href(level,number,section)+'"'+(selected===section?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
  }

  function writingNav(lesson, current) {
    const level=lesson.practiceLevel, parts=level==='a2'?[6,7]:[1,2];
    const rows=parts.map(part=>{
      const choices=lesson.steps.map((step,i)=>({step,i})).filter(({step})=>step.part===part);
      const label='Part '+part+' · '+(choices.length===1?'Required':'Choose one');
      const links=choices.map(({step,i})=>'<a href="'+href(level,lesson.practiceNumber,'writing/'+step.id)+'"'+(i===current?' aria-current="page"':'')+'>'+escape(step.taskLabel)+'</a>').join('');
      return '<div><strong>'+label+'</strong><div class="practice-tabs">'+links+'</div></div>';
    }).join('');
    return '<nav class="practice-writing-menu" aria-label="Choose a writing task">'+rows+'</nav>';
  }

  function header(level,number) {
    const title = escape(get(level,number).title);
    return '<header class="mock-header"><div><a href="'+href(level)+'">← '+collection(level).short+' papers</a><p>'+level.toUpperCase()+' for Schools · Practice paper '+number+'</p><h1>'+title+'</h1></div><img src="'+escape(cover(level,number))+'" alt=""></header>';
  }

  function partner(host,level,number) {
    const task = root.EnglishPracticeProduction[level][number-1].speaking;
    const store = root.EnglishMiniMock.recordStore(root,recordKey(level,number)+'.speaking');
    const record = store.read();
    const checks = task.criteria.map((text,i)=>'<label><input type="checkbox" value="'+i+'"'+(record.answers[i]?' checked':'')+'> '+escape(text)+'</label>').join('');
    const visuals = task.photos || task.illustrations || [];
    const gallery = visuals.length ? '<div class="partner-gallery '+(task.illustrations?'illustrated':visuals.length===1?'single':'paired')+'">'+visuals.map(item =>
      '<figure><button type="button" class="picture-zoom" data-enlarge aria-label="'+escape('Enlarge '+item.label)+'">'+
      '<img src="'+escape(item.src)+'" alt="'+escape(item.alt)+'" lang="en"></button>'+
      '<figcaption><span lang="en">'+escape(item.label)+'</span>'+(item.credit?' <small>'+escape(item.credit)+'</small>':'')+'</figcaption></figure>'
    ).join('')+'</div>' : '';
    const followUp = task.followUp?'<p class="partner-followup" lang="en">'+escape(task.followUp)+'</p>':'';
    host.innerHTML = header(level,number)+sectionNav(level,number,'speaking')+'<section class="mock-sheet"><h2>Speak with a partner</h2><p class="mock-passage" lang="en">'+escape(task.prompt)+'</p>'+gallery+followUp+'<fieldset class="partner-check"><legend>After speaking, ask your partner to tick what they heard.</legend>'+checks+'</fieldset><p data-partner-status role="status"></p><a href="'+href(level)+'">Back to the papers</a></section>';
    const clock=root.EnglishPracticeClock?.mount(root,{key:recordKey(level,number),section:'speaking',level});
    const checksPanel=host.querySelector('.partner-check');
    const slot=host.ownerDocument.createElement('div');
    checksPanel.before(slot);
    const complete=host.ownerDocument.createElement('button');
    complete.type='button';complete.className='secondary partner-complete';
    checksPanel.before(complete);
    let shownRound, shownComplete;
    function timingView(){
      const saved=store.read();
      shownRound=saved.round;
      shownComplete=saved.submitted || Object.values(saved.answers).some(Boolean);
      for(const field of checksPanel.querySelectorAll('input'))field.checked=Boolean(saved.answers[field.value]);
      clock?.attach(slot,{round:shownRound,completed:shownComplete});
      complete.textContent=shownComplete?'Try speaking again':'Finish and save time';
    }
    function finish(){
      const saved=store.read();
      const alreadyDone=saved.submitted || Object.values(saved.answers).some(Boolean);
      if(saved.round!==shownRound || alreadyDone!==shownComplete){timingView();status(true);return;}
      if(shownComplete){
        if(saved.round===1)saved.firstObservations={...saved.answers};
        saved.round++;saved.answers={};saved.submitted=false;
      }else{saved.submitted=true;}
      try{const ok=store.write(saved);timingView();status(ok);}catch{status(false);}
    }
    complete.addEventListener('click',finish);
    function status(ok) {
      const count = host.querySelectorAll('input:checked').length;
      host.querySelector('[data-partner-status]').textContent = ok ? 'Observed: '+count+' of '+task.criteria.length+'.' : 'This checklist could not be saved.';
    }
    function change(event) {
      const input = event.target;
      if(input.type!=='checkbox')return;
      const next=store.read();
      if(next.round!==shownRound){timingView();status(true);return;}
      next.answers[input.value]=input.checked;next.submitted=true;
      try{const ok=store.write(next);timingView();status(ok);}catch{status(false);}
    }
    timingView();status(true);host.addEventListener('change',change);
    return ()=>{clock?.dispose();complete.removeEventListener('click',finish);host.removeEventListener('change',change);};
  }
  root.EnglishPracticeSets = {get,shelf,header,sectionNav,writingNav,partner,href,recordKey,hasPrevious};
})(window);
