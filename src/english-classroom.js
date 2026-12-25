(() => {
  "use strict";
  const lessons = window.LESSONS;
  const transfer = window.EnglishTransfer;
  const transferLessons = transfer?.lessons || [];
  const paperWriting = window.EnglishPracticeWriting || [];
  const paperDesk = window.EnglishPracticeSets;
  const scores = window.EnglishLessonScore;
  const gradedClass = () => !writingOnly && !examTask && Boolean(getLesson()?.classOrder);
  let reviewingMiss = false;
  let paperNumber=1, paperSection='';
  const main = document.getElementById('main');
  const audio = document.getElementById('voice');
  const {art, recording} = window.EnglishLessonAssets;
  const learners = window.ForestLearners;
  let profile;
  try { profile = learners.current(); } catch {}
  const guestKey = 'number-forest-primary-english-pilot-v1';
  let state = {records:{}};
  try {
    if (profile) {
      state.buddy = learners.get('buddy.english-roadmap');
      for (const lesson of [...lessons,...paperWriting,...transferLessons]) {
        const record = learners.get('course.english-roadmap.' + lesson.id);
        if (record) state.records[lesson.id] = record;
      }
    } else state = JSON.parse(localStorage.getItem(guestKey) || '{}') || {};
  } catch {}
  if (!state || typeof state !== 'object' || Array.isArray(state)) state = {};
  if (!state.records || typeof state.records !== 'object') state.records = {};
  if (!['finn','piper'].includes(state.buddy)) state.buddy = 'finn';
  const paceKey = 'audio-pace.english-roadmap';
  const guestPaceKey = guestKey + '-audio-pace';
  let paceStorageKey = guestPaceKey;
  if (profile) {
    try { paceStorageKey=learners.storageKey(paceKey); } catch { paceStorageKey=null; }
  }
  let slowerAudio = false;
  function loadAudioPace() {
    try {
      slowerAudio = (profile ? learners.get(paceKey) : localStorage.getItem(guestPaceKey)) === 'slower';
    } catch { /* Keep the current in-memory preference when storage is unavailable. */ }
  }
  loadAudioPace();
  const stageNames = {'小班':'Early years', '中班':'Middle years', '大班':'Before Grade 1'};
  let view = 'campus', grade = 'all', term = 'all', stage = 'all', id = '', index = 0, school = 'primary', notice = '';
  let writingOnly = false, examTask = false, examLevel = 'a2';
  let saveFailed = false, activeAudio = null, audioIssue = null, sourceIndex = null;
  let reviewJob = null;
  let reviewNotice = '';
  let writingConnection = 'checking', inspection = 0, visionAvailable = false;
  let writingMethod = 'type', writingPhoto = null, photoGeneration = 0, photoPreparing = false;
  let parentPanel = null, parentOverride = false;
  const verdictLabels = {correct:'Correct',incorrect:'Try again'};
  const criterionLabels = {met:'Done',partial:'Partly done',missing:'Still needed',incorrect:'Needs a change'};
  const safe = input => String(input ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const buddyName = () => state.buddy === 'piper' ? 'Piper' : 'Finn';
  const loc = () => state.buddy === 'piper' ? 'American English' : 'British English';
  const titleGrade = n => n ? 'Grade '+n : 'Preschool';
  function editionFor(lesson) {
    return lesson?.previousEdition && scores.classroomEdition(state.records[lesson.id])===1 ? lesson.previousEdition : lesson;
  }
  const getLesson = () => editionFor(lessons.find(l => l.id === id)) || window.EnglishWritingReview.findLesson(id);
  const directoryId = key => key.startsWith('pre-en-') ? 'partner-' + key : key;
  let activeDownload = null;
  function syncLessonDownload(active) {
    const key = active && !getLesson().practiceLevel && !getLesson().transfer ? directoryId(id) : null;
    if (key === activeDownload) return;
    if (activeDownload) window.ParkDownloads?.leave();
    activeDownload = key;
    if (key) window.ParkDownloads?.focus('english', key, true);
  }
  function save(recordId=id, changedStep=index, replacingRound=false){
    try {
      let guest=null;
      if (!profile) {
        const snapshot=localStorage.getItem(guestKey);
        if(snapshot) { try { guest=JSON.parse(snapshot); } catch {} }
      }
      const record=state.records[recordId];
      const latest=recordId && (profile ? learners.get('course.english-roadmap.'+recordId) : guest?.records?.[recordId]);
      if (record && latest && (replacingRound
        ? scores.roundNumber(latest)+1!==scores.roundNumber(record)
        : scores.roundNumber(latest)>scores.roundNumber(record) ||
          (scores.roundNumber(latest)===scores.roundNumber(record) && scores.classroomEdition(latest)!==scores.classroomEdition(record)))) {
        state.records[recordId]=latest;
        if (recordId===id) location.reload();
        return false;
      }
      if (record && view==='lesson' && recordId===id && !replacingRound) {
        record.updatedAt=Date.now();
        if(Array.isArray(latest?.steps)) {
          // An independent writing task shares its draft, but cannot replace the classroom round.
          const steps=latest.steps.slice();
          const current=record.steps[changedStep], stored=latest.steps[changedStep];
          if(changedStep!==null && current) {
            if (stored && stored.revision===current.revision && getLesson()?.classOrder) {
              if (Number.isInteger(stored.firstChoice)) {
                current.firstChoice=stored.firstChoice;current.firstCorrect=stored.firstCorrect;
                if (stored.done) {current.done=true;current.choice=stored.choice;}
                const submitted=stored.choiceAttempts || [stored.firstChoice], incoming=current.choiceAttempts || [];
                let shared=0;
                while(shared<submitted.length && shared<incoming.length && submitted[shared]===incoming[shared])shared++;
                current.choiceAttempts=submitted.concat(incoming.slice(shared));
              }
              if (typeof stored.observedFirst==='boolean') {
                current.observedFirst=stored.observedFirst; current.firstCorrect=stored.observedFirst; current.done=true;
              }
              if(stored.firstVerdict){current.firstVerdict=stored.firstVerdict;current.firstCorrect=stored.firstVerdict.correct;}
            }
            steps[changedStep]=current;
          }
          if(scores.latest(latest)){
            record.rounds=latest.rounds;record.completed=latest.completed;
            record.completionCount=latest.completionCount;record.previouslyCompleted=latest.previouslyCompleted;
          }
          state.records[recordId]={...(writingOnly?latest:record),steps,updatedAt:record.updatedAt};
        }
      }
      const storedRound=state.records[recordId], result=scores.latest(storedRound);
      if(result && changedStep!==null && !writingOnly && !examTask && view==='lesson'){
        scores.updateAnsweredItem(result,changedStep,storedRound.steps[changedStep]);
      }
      if (profile) {
        if (recordId && state.records[recordId]) learners.set('course.english-roadmap.'+recordId,state.records[recordId]);
        if (learners.get('buddy.english-roadmap') !== state.buddy) learners.set('buddy.english-roadmap',state.buddy);
      } else {
        const records={...guest?.records};
        if(recordId && state.records[recordId]) records[recordId]=state.records[recordId];
        localStorage.setItem(guestKey,JSON.stringify({...guest,buddy:state.buddy,records}));
      }
      saveFailed=false;
    }
    catch {saveFailed=true;}
    document.getElementById('save-warn').hidden=!saveFailed;
    return !saveFailed;
  }
  function lessonRecord(){
    const rec = state.records[id];
    if (!rec || typeof rec!=='object' || !Array.isArray(rec.steps)) state.records[id]={steps:[],last:0,completed:false};
    const current=state.records[id];
    if (!current.classroomEdition) current.classroomEdition=scores.classroomEdition(current);
    return current;
  }
  function getStep(){
    const rec=lessonRecord(), step=getLesson().steps[index];
    return rec.steps[index] ||= {revision:step.revision || 1};
  }
  function updateRevisedQuestions(){
    for(const current of lessons){
      const lesson=editionFor(current);
      const record=state.records[lesson.id];
      if(!Array.isArray(record?.steps))continue;
      // Families who finished the shorter edition keep their badge and start at the new practice.
      if (lesson.classOrder && record.completed) {
        const missing=lesson.classOrder.find(i=>i>=lesson.exerciseStart && !record.steps[i]?.done);
        if (missing!==undefined) {
          record.previouslyCompleted=true;
          record.completed=false;
          record.last=missing;
          save(lesson.id,null);
        }
      }
      for(const [i,step] of lesson.steps.entries()){
        const old=record.steps[i];
        if(!old || !step.revision || old.revision===step.revision)continue;
        if (step.response) {
          // Keep the learner's writing and earlier assessment together when a brief changes.
          const {previousAttempts=[], ...attempt}=old;
          const hasWork=Boolean(old.draft || old.firstDraft || old.familyReview || old.aiReview || old.done || old.offscreen);
          record.steps[i]={revision:step.revision, draft:old.draft || '', previousAttempts:hasWork ? [...previousAttempts,attempt] : previousAttempts};
          save(lesson.id, i);
          continue;
        }
        const {revision=1, choice, firstChoice, done, previousAttempts=[], ...work}=old;
        const history=previousAttempts.concat({revision, choice, firstChoice, done:!!done});
        record.steps[i]={...work, revision:step.revision, previousAttempts:history};
        if(record.completed)record.previouslyCompleted=true;
        record.completed=false;
        record.last=Math.min(Number(record.last)||0,i);
        save(lesson.id);
      }
    }
  }
  // Records and audio files use the original step indices, including the separate writing workshop.
  function classSteps(lesson) {
    if (lesson.classOrder) return lesson.classOrder;
    return lesson.steps.map((step, i) => step.writingPractice ? -1 : i).filter(i => i !== -1);
  }
  function finalClassStep(lesson) { return index === classSteps(lesson).at(-1); }
  function hasAudio(step){return Boolean(step.audio || Number.isInteger(step.listenFrom));}
  function isListeningChoice(step){return Boolean(hasAudio(step) && step.options);}
  function usesListeningStimulus(step) {
    return Boolean(hasAudio(step) && (step.options || step.kind==='listening' || (!step.material && !step.response)));
  }
  function needsListening(step,record){return usesListeningStimulus(step) && !record.heard && !record.done;}
  let voiceActive = false;
  function updateVoiceActivity(active) {
    if (voiceActive === active) return;
    voiceActive = active;
    window.dispatchEvent(new CustomEvent('numberforest:voice',{detail:{active}}));
  }
  function pauseAudio(){
    recordListening();
    activeAudio=null;
    audioIssue=null;
    audio.pause();
    updateVoiceActivity(false);
    if(audio.hasAttribute('src')){audio.removeAttribute('src');audio.load();}
  }
  function updatePlay(){
    for (const btn of main.querySelectorAll('[data-act="hear-word"]')) {
      const playing=activeAudio?.kind==='word' && activeAudio.wordIndex===Number(btn.dataset.word) && !audio.paused && !audio.ended;
      btn.classList.toggle('is-playing',playing);
    }
    for (const btn of main.querySelectorAll('[data-act="listen"]')){
      const current=activeAudio?.kind==='material' && activeAudio.id===id && activeAudio.i===Number(btn.dataset.index);
      const isPlaying=!!(current && !audio.paused && !audio.ended);
      const part=getLesson()?.steps[Number(btn.dataset.index)];
      const heard=part && usesListeningStimulus(part) && lessonRecord().steps[Number(btn.dataset.index)]?.heard;
      let label='Listen in English';
      if(isPlaying)label='Pause audio';
      else if(current && audio.currentTime>0 && !audio.ended)label='Continue listening';
      else if((current && audio.ended) || heard)label='Listen again';
      if(btn.textContent!==label)btn.textContent=label;
      if(btn.getAttribute('aria-pressed')!==String(isPlaying))btn.setAttribute('aria-pressed',String(isPlaying));
      const rewind=btn.parentElement.querySelector('[data-act="rewind"]');
      rewind.hidden=!(current && audio.currentTime>0 && !audio.ended);
    }
  }
  function updateReadQuestion() {
    for(const trigger of main.querySelectorAll('[data-exam-read]')) {
      const playing=activeAudio?.kind==='exam' && activeAudio.part===trigger.dataset.examRead && !audio.paused && !audio.ended;
      trigger.setAttribute('aria-pressed',String(playing));
      const label=playing?'Stop reading':'Read instructions';
      if(trigger.textContent!==label)trigger.textContent=label;
    }
    const button=main.querySelector('[data-act="read-question"]');
    if (!button) return;
    const playing=activeAudio?.kind==='question' && !audio.paused && !audio.ended;
    const label=playing?'Stop reading':button.dataset.promptLabel;
    if (button.querySelector('span').textContent !== label) button.querySelector('span').textContent=label;
    button.setAttribute('aria-pressed',String(playing));
    const message=main.querySelector('[data-question-audio-status]');
    const problem=audioIssue?.kind==='question' ? audioIssue.message : '';
    if (message && message.textContent !== problem) message.textContent=problem;
  }
  function audioUnavailable(request, error) {
    if (activeAudio !== request || error?.name==='AbortError') return;
    pauseAudio();
    if(request.kind==='exam') {
      if(request.trigger.isConnected) {
        request.trigger.textContent='Audio unavailable · retry';
        request.trigger.setAttribute('aria-pressed','false');
      }
    } else if (request.kind==='word') {
      const message=main.querySelector('[data-word-status]');
      if (message) message.textContent='The word could not play. Tap its picture to try again.';
    } else if (request.kind==='question') {
      const blocked=error?.name==='NotAllowedError';
      audioIssue={i:request.i, kind:'question',message:blocked?'Tap Read question to start.':'Question audio could not play. Tap Read question to try again.'};
      updateReadQuestion();
    } else {
      audioIssue={i:request.i,kind:'material',message:'Audio could not play. Tap Listen to try again.'};
      render();
    }
  }
  function usesGradePace(lesson) {
    return Boolean(lesson?.grade && !examTask && !lesson.practiceLevel);
  }
  function prepareVoice(rate) {
    audio.defaultPlaybackRate=rate;
    if ('preservesPitch' in audio) audio.preservesPitch=true;
    if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch=true;
  }
  function initialCourseRate(lesson) {
    if (!lesson.grade) return state.buddy === 'piper' ? .75 : .84;
    return usesGradePace(lesson) ? window.EnglishNarration.courseRate(lesson.grade, 0, 0, slowerAudio) : 1;
  }
  function applyAudioPace() {
    const lesson=getLesson();
    if (!activeAudio || activeAudio.kind==='exam' || !usesGradePace(lesson) || activeAudio.id!==lesson.id) return;
    const step=lesson.steps[activeAudio.i];
    const spoken=activeAudio.kind==='question' ? (step.readQuestion || step.instruction)
      : activeAudio.kind==='material' ? lesson.steps[step.listenFrom ?? activeAudio.i].audio : activeAudio.word;
    audio.playbackRate=window.EnglishNarration.courseRate(lesson.grade, countWords(spoken), audio.duration, slowerAudio);
  }
  function paceControl(lesson) {
    if (!usesGradePace(lesson)) return '';
    return '<label class="course-audio-pace">Audio speed <select data-course-audio-pace>'+
      '<option value="grade"'+(slowerAudio?'':' selected')+'>Grade pace</option>'+
      '<option value="slower"'+(slowerAudio?' selected':'')+'>Slower</option></select></label>';
  }
  function play(i,fromStart=false,kind='material'){
    const sameClip=activeAudio?.id===id && activeAudio.i===i && activeAudio.buddy===state.buddy && activeAudio.kind===kind;
    if(sameClip && !fromStart && !audio.paused && !audio.ended){
      if (kind==='question') pauseAudio(); else audio.pause();
      updatePlay(); updateReadQuestion(); return;
    }
    if(!sameClip){
      pauseAudio();
      activeAudio={id,i,buddy:state.buddy,kind};
      const lesson=getLesson();
      prepareVoice(initialCourseRate(lesson));
      audio.src=recording(lesson,i,kind,state.buddy);
      audio.playbackRate=audio.defaultPlaybackRate;
    }
    activeAudio.autoQuestion=kind==='question' && fromStart;
    if(fromStart || audio.ended)audio.currentTime=0;
    const request=activeAudio;
    for(const error of main.querySelectorAll('.audio-issue'))error.remove();
    audio.play().catch(error=>audioUnavailable(request,error));
    updatePlay(); updateReadQuestion();
  }
  function playWord(wordIndex) {
    const card=getLesson()?.steps[index]?.wordCards?.[wordIndex];
    if (!card || view!=='lesson') return;
    pauseAudio();
    const request={id,i:index,buddy:state.buddy,kind:'word',word:card.label,wordIndex};
    activeAudio=request;
    prepareVoice(initialCourseRate(getLesson()));
    audio.src=card[state.buddy];
    audio.playbackRate=audio.defaultPlaybackRate;
    main.querySelector('[data-word-status]').textContent='';
    audio.play().catch(error=>audioUnavailable(request,error));
    updatePlay();updateReadQuestion();
  }
  function readExamPrompt(part,trigger){
    const wasPlaying=activeAudio?.kind==='exam' && activeAudio.part===part && !audio.paused && !audio.ended;
    pauseAudio();
    if(wasPlaying){updateReadQuestion();return;}
    activeAudio={kind:'exam',part,trigger};
    const request=activeAudio;
    prepareVoice(1);
    audio.src='assets/english-roadmap/exam-directions/'+part+'-'+state.buddy+'.mp3';
    audio.playbackRate=1;
    audio.play().catch(error=>audioUnavailable(request,error));
  }
  function autoReadQuestion(){
    if (view==='lesson' && window.EnglishNarration.autoReadEnabled() && !document.hidden && !document.querySelector('dialog[open]')) {
      play(index,true,'question');
    }
  }
  window.addEventListener('numberforest:autoread',()=>{
    if(!window.EnglishNarration.autoReadEnabled() && activeAudio?.autoQuestion){pauseAudio();updateReadQuestion();}
  });
  window.addEventListener('numberforest:stop-english-voice',()=>{pauseAudio();updatePlay();updateReadQuestion();});
  window.addEventListener('pagehide',pauseAudio);
  function recordListening(){
    if(view!=='lesson' || activeAudio?.kind!=='material' || activeAudio.id!==id || activeAudio.i!==index || !audio.played.length)return;
    const step=getLesson().steps[index], record=getStep();
    if(!needsListening(step,record) || audio.played.end(0)<=audio.played.start(0) || audio.currentSrc!==audio.src)return;
    record.heard=true;save();
    const answers=main.querySelector('.answers');
    if (answers) {
      answers.disabled=false;
      answers.querySelector('legend').textContent='Choose your answer';
    }
    for (const control of main.querySelectorAll('[data-act="check"], .family-observation button')) control.disabled=false;
  }
  for(const event of ['playing','timeupdate','pause','ended']){
    audio.addEventListener(event,()=>{
      recordListening();updatePlay();updateReadQuestion();
      if(event!=='timeupdate') updateVoiceActivity(!!activeAudio && !audio.paused && !audio.ended);
    });
  }
  audio.addEventListener('loadedmetadata',applyAudioPace);
  audio.addEventListener('error',()=>{if(activeAudio && audio.error)audioUnavailable(activeAudio,audio.error);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});
  const action=(act,label,style='secondary',data='')=>'<button class="'+style+'" data-act="'+act+'" '+data+'>'+safe(label)+'</button>';
  const note = (noticeText,el='p') => noticeText?'<'+el+' class="notice" role="status">'+safe(noticeText)+'</'+el+'>':'';
  function campus(){
    // The campus and preschool maps share sign symbols.
    const symbols={
      compass:'<circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2.4 5-5 2.4 2.4-5z"/>',
      forest:'<path d="m9 3-5 7h3l-4 6h12l-4-6h3zM9 16v5m7-14 4 6h-2l3 5h-4"/>',
      book:'<path d="M12 6c-2-1.5-5-2-9-1v13c3.5-.9 6.5-.4 9 1.5 2.5-1.9 5.5-2.4 9-1.5V5c-4-1-7-.5-9 1Zm0 0v13"/>',
      sail:'<path d="M12.5 3v12H4L12.5 3Zm3 4 4.2 8h-4.2zM2 18h20l-3 3H5z"/>',
      arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
      back:'<path d="M19 12H5m5-5-5 5 5 5"/>'
    };
    const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
    const emblem=name=>'<span class="campus-sign-icon">'+icon(name)+'</span>';
    const places=[
      ['math','forest','数学','橡树工坊'],
      ['chinese','book','语文','校园图书馆'],
      ['ai','compass','人工智能','冰川观测站']
    ];
    const signs=places.map(([id,symbol,subject,place])=>id!=='ai'?
      '<a class="campus-sign campus-'+id+'" href="src/open.html#grade1-'+id+'">'+emblem(symbol)+
      '<span><span class="campus-sign-meta">'+subject+' · 一年级</span><strong class="campus-sign-title">'+place+'</strong></span>'+
      '<span class="campus-sign-arrow">'+icon('arrow')+'</span></a>':
      '<article class="campus-sign closed-door campus-'+id+'">'+emblem(symbol)+
      '<div><div class="campus-sign-meta"><h3>'+subject+'</h3><span class="status">建设中</span></div>'+
      '<strong class="campus-sign-title">'+place+'</strong></div></article>').join('');
    return '<section class="wrap campus-map" lang="zh-CN" aria-labelledby="campus-title">'+
      '<header class="campus-map-head"><div><p class="campus-map-crumb">'+icon('compass')+'学科地图 · 一年级至六年级</p>'+
      '<h1 id="campus-title" class="campus-title">小学园</h1></div>'+
      '<a class="campus-bridge" href="index.html">'+icon('back')+'换个乐园</a></header>'+
      '<div class="campus-atlas" role="group" aria-label="小学园学科地图">'+signs+
      '<button type="button" class="campus-sign campus-english" data-act="catalogue" aria-label="进入英语港湾">'+emblem('sail')+
      '<span><span class="campus-sign-meta">英语 · 已开放</span><strong class="campus-sign-title">英语港湾</strong></span>'+
      '<span class="campus-sign-arrow">'+icon('arrow')+'</span></button>'+
      '</div></section>';
  }
  const gradeFocus={
    all: 'Choose a grade to find listening, speaking, reading and writing activities.',
    1: 'Listen for familiar words, read short messages and leave a note for a friend.',
    2: 'Follow a short conversation, ask a question and turn three pictures into a story.',
    3: 'Listen for different opinions, reply to an email and tell the story behind a photo.',
    4: 'Compare two accounts, explain a clue and support an idea in a paragraph.',
    5: 'Hear how a speaker feels, compare sources and develop an argument.',
    6: 'Compare ideas, build a case for your own view and revise a longer piece for a reader.'
  };
  const examSequence=window.EnglishExamSequence;
  let closeMock=null, writingClock=null, writingClockKey='';
  function mountWritingClock(){
    const lesson=view==='lesson'?getLesson():null;
    const step=lesson?.steps[index];
    const key=lesson?.practiceLevel && step?.response ? paperDesk.recordKey(lesson.practiceLevel,lesson.practiceNumber)+'.task.'+(step.id || index) : '';
    if(key!==writingClockKey){
      writingClock?.dispose();writingClock=null;writingClockKey=key;
      if(key)writingClock=window.EnglishPracticeClock?.mount(window,{key,section:'writing',level:lesson.practiceLevel,onPause:pauseAudio});
    }
    if(writingClock){
      const slot=document.createElement('div');
      main.querySelector('.workbook-heading').after(slot);
      writingClock.attach(slot,{completed:Boolean(getStep().done),reviewing:Boolean(parentPanel || reviewJob)});
      if(parentPanel || reviewJob)writingClock.review();
    }
  }
  const mockLink=stage=>'<a class="mock-entry practice-entry" href="'+paperDesk.href(stage.level)+'">'+safe(stage.exam)+' timed papers →</a><a class="mock-entry" href="src/english.html#mock/'+stage.grade+'/'+stage.term+'">Quick check →</a>';
  const sequenceTitle=entry=>'Lesson '+entry.number+' · '+entry.title;
  const termUrl=stage=>'src/english.html#term/'+stage.grade+'/'+stage.term;
  function milestoneSummary(stages) {
    if(!stages.length)return '';
    const cards=stages.map(stage=>{
      const entries=stage.lessons.filter(entry=>entry.role!=='prepare').map(entry=>examSequence.forLesson(entry.id));
      const [target,...reviews]=entries;
      const links=reviews.map(entry=>'<a href="src/english.html#lesson/'+safe(entry.id)+'">'+safe(sequenceTitle(entry))+'</a>').join('');
      return '<article class="term-milestone"><div class="milestone-term"><a href="'+termUrl(stage)+'">'+safe(stage.heading)+'</a></div>'+
        '<a class="milestone-target" href="src/english.html#lesson/'+safe(target.id)+'">'+safe(sequenceTitle(target))+'</a>'+
        '<div class="milestone-reviews">'+links+'</div>'+mockLink(stage)+'</article>';
    }).join('');
    const grid='<div class="term-milestone-grid">'+cards+'</div>';
    const target=stages.length===1 ? stages[0].lessons.findIndex(entry=>entry.role==='checkpoint')+1 : 0;
    const label=target ? stages[0].exam+' check · Lesson '+target+' · Review and practice' : 'Review and practice';
    return '<details class="term-milestones milestone-overview"><summary><strong>'+safe(label)+'</strong></summary>'+grid+'</details>';
  }
  function lessonMilestone(entry,finished=false){
    if(!entry || entry.role==='prepare')return '';
    const stage=entry.stage, next=stage.lessons[entry.number];
    const onward=finished&&next?'<p>Next lesson · <a href="src/english.html#lesson/'+safe(next.id)+'">'+safe(sequenceTitle(examSequence.forLesson(next.id)))+'</a></p>':finished&&entry.role==='review'?'<p>'+mockLink(stage)+'</p>':'';
    return '<aside class="lesson-milestone"><p><strong>'+(entry.role==='checkpoint'?'Skills check':'Review')+'</strong> · '+safe(entry.task)+'</p>'+onward+'</aside>';
  }
  function courseLabel(l){
    const entry=examSequence.forLesson(l.id);
    if(entry)return entry.stage.heading+' · Lesson '+entry.number;
    const group = l.grade ? titleGrade(l.grade) : stageNames[l.stage];
    if (l.extra) return group+(l.grade?' · Extra practice':' · Short partner activity');
    return group+' · Term '+l.term+' · Unit '+l.unit;
  }
  const countWords=text=>(String(text || '').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;
  function filter(group,label,choices,current){
    return '<nav class="grade-tags" aria-label="'+label+'">'+choices.map(([value,text])=>{
      const compact = group==='grade' && value!=='all';
      return '<button type="button" class="tag" data-act="'+group+'" data-value="'+safe(value)+'" aria-pressed="'+(value===current)+'"'+
        (compact?' aria-label="'+safe(text)+'"':'')+'>'+(compact
          ? '<span class="full-grade">'+safe(text)+'</span><span class="short-grade" aria-hidden="true">'+safe(value)+'</span>' : safe(text))+'</button>';
    }).join('')+'</nav>';
  }
  function classroomRows(){
    const isPrimary=school==='primary';
    return lessons.filter(l=> (isPrimary ? l.grade>0 && (grade==='all'||String(l.grade)===grade)
      : l.grade===0 && (stage==='all'||stage===l.stage)) && (term==='all'||String(l.term)===term)).sort((a,b)=>
        a.grade-b.grade || Object.keys(stageNames).indexOf(a.stage)-Object.keys(stageNames).indexOf(b.stage) || a.term-b.term || (examSequence.forLesson(a.id)?.number||0)-(examSequence.forLesson(b.id)?.number||0) || Number(!!a.extra)-Number(!!b.extra) || (a.unit||0)-(b.unit||0));
  }
  function courseCard(lesson, parentStatus, practiceIndex = -1) {
    const cover = window.EnglishCourseCovers[lesson.id];
    const sizes = '(max-width: 600px) calc(100vw - 44px), (max-width: 900px) 46vw, 350px';
    const sources = cover.thumbnail ? ' srcset="'+safe(cover.thumbnail)+' 384w, '+safe(cover.scene)+' 768w" sizes="'+sizes+'"'+
      ' data-fallback-src="'+safe(cover.thumbnail)+'"' : '';
    const scene = '<img class="course-scene" loading="lazy" decoding="async" src="'+safe(cover.scene)+'"'+sources+' alt="">';
    const illustration = scene + (cover.clipping ? '<span class="course-clipping" aria-hidden="true">'+
      '<img class="course-object" loading="lazy" decoding="async" src="'+safe(cover.clipping)+'" alt=""></span>' : '');
    const record = state.records[lesson.id];
    const practice = lesson.steps[practiceIndex];
    const entry=practice?null:examSequence.forLesson(lesson.id);
    const work = record?.steps?.[practiceIndex];
    const practiceStatus = work?.done ? 'Reviewed' : work?.draft ? 'Continue writing' : '';
    const result = lesson.classOrder && scores.latest(record);
    const best = Math.max(0,...(record?.rounds || []).map(round=>round.stars || 0));
    const status = practice ? practiceStatus : result ? (result.stars==null?'Unrated':result.passed?'Passed':'Try again')+(result.stars==null?'':' · '+window.LessonStars.marks(result.stars))+(best>result.stars?' · '+best+'★ best':'') : best ? 'Continue · '+best+'★ best' : record?.completed ? 'Revisit' : record ? 'Continue' : parentStatus === 'learned' ? 'Review' : '';
    return window.ParkAtlas.course({
      classes: 'course-row english-course-card',
      attributes: 'data-act="'+(practice?'open-writing':'open')+'" data-id="'+safe(lesson.id)+'" data-course-id="'+safe(lesson.id)+'"',
      title: entry?sequenceTitle(entry):practice?.title || lesson.title,
      description: entry ? (entry.title===lesson.title ? entry.task : lesson.title+' · '+entry.task) : practice?.instruction || lesson.summary,
      detail: entry?entry.stage.heading:practice?titleGrade(lesson.grade)+' · Term '+lesson.term:courseLabel(lesson), art: illustration, status
    });
  }
  main.addEventListener('error', event => {
    const image = event.target;
    if (!image.matches?.('.course-scene[data-fallback-src]')) return;
    const thumbnail = image.dataset.fallbackSrc;
    const retry = image.currentSrc === new URL(thumbnail,document.baseURI).href ? image.getAttribute('src') : thumbnail;
    delete image.dataset.fallbackSrc;
    image.removeAttribute('srcset');
    image.src = retry;
  }, true);
  function catalogue(){
    const isPrimary=school==='primary';
    const workshop=view==='writing';
    const speakAndWrite=isPrimary && transfer ? '<a href="src/english.html'+transfer.route(transfer.find(grade==='all'?1:grade,term==='all'?1:term))+'">Speak &amp; write</a>' : '';
    const workshopCards=workshop ? classroomRows().map(lesson=>{
      const taskIndex=lesson.steps.findIndex(step=>step.writingPractice);
      return taskIndex<0 ? '' : courseCard(lesson,null,taskIndex);
    }).join('') : '';
    return '<div class="wrap ll-english english-shelf '+(isPrimary?'primary-shelf':'')+'"><header class="page-head english-shelf-head"><h1>'+(workshop?'Writing practice':isPrimary?'English Harbour':'Letter Bay')+'</h1>'+
      '<nav class="crumb" aria-label="Park navigation">'+(workshop?action('back','← All lessons','link'):action('campus','← Primary Park','link'))+
      (isPrimary&&!workshop?action('bridge','Preschool English','link')+action('writing','Writing practice','link'):'')+speakAndWrite+(isPrimary?'<a href="src/english.html#exams">Exam practice</a>':'')+(!isPrimary?'<a href="index.html#letter-bay">Letter Bay activities &amp; library</a>':'')+'<a href="src/family-plans.html#english">Family learning plan</a></nav></header>'+
      '<div class="shelf-controls">'+(isPrimary?filter('grade','Grade filter',[['all','All grades'],...Array.from({length:6},(_,i)=>[String(i+1),'Grade '+(i+1)])],grade)
      :filter('stage','Preschool groups',[['all','All groups'],...Object.entries(stageNames)],stage))+
      '<div class="shelf-term-line">'+filter('term','Term filter',[['all','Both terms'],['1','Term 1'],['2','Term 2']],term)+
      (isPrimary?'<details class="shelf-focus"><summary aria-label="Learning focus">Focus</summary><p>'+safe(gradeFocus[grade])+'</p></details>':'')+'</div></div>'+
    (isPrimary&&!workshop?milestoneSummary(examSequence.stages.filter(s=>(grade==='all'||s.grade===Number(grade))&&(term==='all'||s.term===Number(term)))):'')+
    (workshop?'<section class="subject-directory" aria-label="Writing tasks"><div class="sd-grid">'+workshopCards+'</div></section>':
      '<section id="english-course-directory" class="subject-directory" aria-labelledby="directory-title"></section>')+'</div>';
  }
  function listenButton(i){
    const data='data-index="'+i+'"';
    const issue=audioIssue?.kind==='material' && audioIssue.i===i?'<p class="notice audio-issue" role="status">'+safe(audioIssue.message)+'</p>':'';
    return '<div class="audio-player">'+action('listen','Listen in English','play-audio',data+' aria-pressed="false"')
      +action('rewind','From the start','secondary replay-audio',data+' hidden')+issue+'</div>';
  }
  function switchBuddy(){return action('buddy','Switch to '+(state.buddy==='finn'?'Piper':'Finn'),'link');}
  function sidebar(l,step,r,hasSourceTabs){
    const route=classSteps(l), previous=route.slice(0,Math.max(0,route.indexOf(index)));
    const prior=previous.map(i=>{const part=l.steps[i]; return '<section>'+(part.material?'<small>'+safe(part.materialLabel||'Reading')+'</small><p class="excerpt">'+safe(part.material)+'</p>':'')+
      (hasAudio(part)?'<p>'+safe(part.title)+'</p>'+listenButton(i):'')+'</section>';}).join('');
    const notes=(previous.length>0&&!l.checkpoint&&!step.writingPractice&&!hasSourceTabs&&(!isListeningChoice(step)||r.done)?'<details class="sources"><summary>Earlier materials</summary>'+prior+'</details>':'');
    if(l.grade)return notes?'<aside class="paper-notes">'+notes+'</aside>':'';
    return '<aside class="side"><div class="companion"><img class="portrait" src="'+art['pre-'+state.buddy]+'" alt=""><strong>'+buddyName()+'</strong><small>'+loc()+'</small>'+switchBuddy()+'</div>'+notes+'</aside>';
  }
  function zoomableImage(src, alt, style='') {
    return '<button type="button" class="picture-zoom '+style+'" data-enlarge aria-label="'+
      safe('Enlarge picture: '+alt)+'"><img src="'+safe(src)+'" alt="'+safe(alt)+'"></button>';
  }
  function pictures(step) {
    if (step.wordCards) {
      return '<div class="word-warmup">'+step.wordCards.map((card,i)=>
        '<button type="button" class="word-card" data-act="hear-word" data-word="'+i+'" aria-label="'+safe('Hear '+card.label.toLowerCase())+'">'+
        '<img src="'+safe(card.image)+'" alt=""><span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a5 5 0 010 8m3-11a9 9 0 010 14"/></svg>'+safe(card.label)+'</span></button>'
      ).join('')+'</div><span class="question-audio-status" role="status" data-word-status></span>';
    }
    if (step.image) return zoomableImage(step.image,step.imageAlt,'task-illustration');
    if (!step.pictures) return '';
    return '<ol class="picture-sequence">'+step.pictures.map(frame=>'<li>'+(frame.src?zoomableImage(frame.src,frame.alt):
      '<span role="img" aria-label="'+safe(frame.alt)+'">'+safe(frame.symbol)+'</span>')+'</li>').join('')+'</ol>';
  }
  document.addEventListener('click',event=>{
    const opener=event.target.closest('[data-enlarge]');
    if (!opener) return;
    pauseAudio();updatePlay();updateReadQuestion();
    const image=opener.querySelector('img'), panel=document.createElement('dialog');
    panel.className='picture-viewer';
    if(opener.matches('.writing-photo-preview'))panel.dataset.writingPreview='';
    panel.setAttribute('aria-label','Picture in detail');
    const close=document.createElement('button');
    close.type='button';close.textContent='Close picture';
    close.addEventListener('click',()=>panel.close());
    panel.append(image.cloneNode(false),close);
    panel.addEventListener('close',()=>{panel.remove();if(opener.isConnected)opener.focus();},{once:true});
    document.body.append(panel);panel.showModal();close.focus();
  });
  function sourceStack(l) {
    const ordered=[index, ...l.steps.slice(0,index).map((_,i)=>i).reverse()];
    const sources=ordered.filter(i=>l.steps[i].material || l.steps[i].audio);
    const selected=sources.includes(sourceIndex)?sourceIndex:index;
    const part=l.steps[selected];
    const label=i=>l.steps[i].materialLabel || l.steps[i].audioLabel || l.steps[i].title;
    return '<section class="source-stack" aria-label="Reference materials"><div class="source-picks" role="group" aria-label="Choose a source">'+
      sources.map(i=>action('source',label(i),'tag','data-source="'+i+'" aria-pressed="'+(i===selected)+'" aria-controls="reference-card"')).join('')+'</div>'+
      '<article id="reference-card" class="material source-content">'+pictures(part)+(part.material?'<p class="excerpt">'+safe(part.material)+'</p>':'')+
      (part.audio?listenButton(selected):'')+'</article></section>';
  }
  function cancelReview() {
    if(reviewJob)reviewJob.abort();
    reviewJob=null;
    reviewNotice='';
  }
  function savedReview(record) {
    const review=record.aiReview;
    if(review?.version===2 && review.source==='model' && Object.hasOwn(verdictLabels,review.verdict) && Array.isArray(review.criteria))return review;
    return null;
  }
  function releasePhoto() {
    document.querySelector('dialog[data-writing-preview][open]')?.close();
    photoGeneration++;photoPreparing=false;
    if (writingPhoto?.url) URL.revokeObjectURL(writingPhoto.url);
    writingPhoto=null;
  }
  function resetWritingDesk() {
    cancelReview();releasePhoto();writingMethod='type';parentPanel=null;parentOverride=false;visionAvailable=false;
  }
  function changingWork(record) {
    writingClock?.work(true);
    cancelReview();
    parentPanel=null;
    record.done=false;
    delete record.aiReview;delete record.completedByAI;delete record.familyReview;delete record.showSelfCheck;
  }
  function writingRoute() {
    if(parentOverride || writingConnection==='unconfigured')return 'family';
    if(writingConnection==='connected')return writingMethod==='paper' && !visionAvailable ? 'family' : 'ai';
    return writingConnection;
  }
  function reviewed(record) {
    if(!record.done || photoPreparing)return false;
    // Standalone writing may already have a final review but has no first review for this classroom round.
    if(gradedClass() && !record.firstVerdict && !lessonRecord().completed && !scores.latest(lessonRecord()))return false;
    if(record.aiReview)return writingMethod==='type' && savedReview(record)?.verdict==='correct';
    if(record.familyReview)return record.familyReview.verdict==='approved' && familyMethod(record)===writingMethod;
    return true; // Previously completed exercises keep their historical, ungraded completion.
  }
  function familyMethod(record) {
    return ['photo','paper'].includes(record.familyReview?.medium)?'paper':'type';
  }
  function evidence(record) {
    if(photoPreparing)return false;
    return writingMethod==='paper' ? !!(writingPhoto || record.offscreen) : !!record.draft?.trim();
  }
  function writingActions(lesson,record) {
    const back=index&&!writingOnly?action('prev','Back','secondary'):'';
    if(reviewed(record) && !parentPanel)return back+action('next',lesson.transfer?'Back to Speak & write':lesson.practiceLevel?'Back to this paper':examTask?'Back to exam practice':writingOnly?'Back to writing practice':finalClassStep(lesson)?'Finish lesson':'Next step','primary');
    if(parentPanel)return back;
    if(photoPreparing)return back+action('read-photo','Preparing photo…','primary','disabled');
    switch(writingRoute()) {
      case 'ai':
        if(writingMethod==='paper') {
          if(writingPhoto?.transcript!==undefined)return back;
          return back+action('read-photo',reviewJob?'Reading photo…':'Read photo with AI','primary',!writingPhoto || reviewJob?'disabled':'');
        }
        return back+action('ai-review',reviewJob?'Checking…':'Check with AI','primary',!record.draft?.trim()||reviewJob?'disabled':'');
      case 'family':
        return back+action('parent-open','Ask a parent to check','primary',evidence(record)?'':'disabled');
      case 'unavailable':
        return back+action('inspect','Retry connection','secondary')+action('use-family','Use parent review','primary');
      default:
        return back+action('inspect','Checking connection…','primary','disabled');
    }
  }
  function methodPicker() {
    return '<div class="writing-methods" role="group" aria-label="How to write">'+
      action('write-type','Type my answer','writing-method','aria-pressed="'+(writingMethod==='type')+'"')+
      action('write-paper','Paper or photo','writing-method','aria-pressed="'+(writingMethod==='paper')+'"')+'</div>';
  }
  function photoDesk(record) {
    const controls='<div class="writing-photo-controls">'+action('choose-photo',writingPhoto?'Change photo':'Choose photo')+
      action('take-photo','Take photo','secondary photo-camera')+(writingPhoto?action('remove-photo','Remove','link'):'')+'</div>'+
      '<input type="file" id="writing-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif" hidden>'+
      '<input type="file" id="writing-camera" accept="image/*" capture="environment" hidden>';
    let transcript='';
    if(writingPhoto && writingPhoto.transcript!==undefined) {
      transcript='<div class="writing-transcript"><label for="writing-transcript" class="field-label">Check the words from your photo</label>'+
        '<p>'+(writingPhoto.unclear?'Some words were hard to read. Compare with your paper and fill in any missing words.':'Compare each word with your paper. Fix anything that was read differently.')+'</p>'+
        '<textarea id="writing-transcript" rows="4" maxlength="4000">'+safe(writingPhoto.transcript)+'</textarea>'+
        (record.draft?.trim()?'<p>Using these words will replace the typed draft for this question.</p>':'')+
        action('confirm-transcript','Use these words','secondary',transcriptReady()?'':'disabled')+'</div>';
    }
    return '<section class="writing-photo" aria-label="Handwritten answer">'+
      (writingPhoto?'<button type="button" data-enlarge class="picture-zoom writing-photo-preview" aria-label="Enlarge your handwriting"><img src="'+safe(writingPhoto.url)+'" alt="Your handwritten answer"></button>':
        '<p>Take a clear photo of just your writing, or choose one from this device.</p>')+
      controls+(writingPhoto?'<p class="photo-retention">You can enlarge the photo. Leaving this question removes it from the page.</p>':'')+transcript+
      (!writingPhoto?'<label class="option tool"><input type="checkbox" id="offscreen" '+(record.offscreen?'checked':'')+'> My parent can check my paper in person.</label>':'')+
      '</section>';
  }
  function transcriptReady() {
    return Boolean(writingPhoto?.transcript?.trim() && !writingPhoto.transcript.includes('[?]'));
  }
  function parentCheck(lesson) {
    const points=window.EnglishWritingReview.checklist(lesson,index);
    const examWriting=window.EnglishWritingReview.examLevel(lesson,index);
    return '<section class="writing-parent" aria-labelledby="writing-parent-heading"><h3 id="writing-parent-heading" tabindex="-1">Parent review</h3>'+
      (examWriting?'<p>Tick each area after you discuss it. You can approve a draft with small mistakes if it works for its reader, or ask for one change.</p>':'<p>Read the work with your child. Tick each part you can find.</p>')+
      points.map((point,i)=>'<label class="option"><input type="checkbox" data-parent-point="'+i+'" '+(parentPanel.has(i)?'checked':'')+'><span>'+safe(point)+'</span></label>').join('')+
      '<div class="parent-verdict-actions">'+action('parent-approve','Approve this work','primary',parentPanel.size===points.length && points.length?'':'disabled')+
      action('parent-revise','Ask for a change')+action('parent-cancel','Cancel','link')+'</div></section>';
  }
  function writingTools(record) {
    const route=writingRoute();
    const review=writingMethod==='type' && savedReview(record);
    let details='';
    if(review) {
      const examReview=review.criteria.some(item=>item.id==='content') && window.EnglishWritingReview.examLevel(getLesson(),index);
      const heading=examReview?(review.verdict==='correct'?'Draft ready':'Revise your draft'):verdictLabels[review.verdict];
      details='<div class="ai-verdict" data-verdict="'+review.verdict+'"><strong>'+heading+'</strong>'+
        (examReview?'<p>'+safe(examReview)+' writing practice · classroom feedback</p>':'')+
        '<p>'+safe(review.feedback)+'</p><ul>'+review.criteria.map(item=>'<li>'+safe(item.label)+' · '+safe(criterionLabels[item.status])+'</li>').join('')+'</ul>'+
        (review.nextStep?'<p>'+safe(review.nextStep)+'</p>':'')+'</div>';
    } else if(record.familyReview && familyMethod(record)===writingMethod) {
      const approved=record.familyReview.verdict==='approved';
      const medium={text:'typed answer',photo:'handwriting in the photo',paper:'work on paper'}[record.familyReview.medium] || 'work';
      const checklist=window.EnglishWritingReview.checklist(getLesson(),index);
      // Older family reviews saved the wording of each rubric point.
      const revisit=(record.familyReview.revisit || []).map(point=>{
        if(!/\p{Script=Han}/u.test(point))return point;
        const label=point.split(' — ')[0];
        return checklist.find(item=>item.startsWith(label+' — ')) || 'Review the task checklist with a parent.';
      });
      details='<div class="feedback family-verdict" data-family-verdict="'+(approved?'approved':'revise')+'"><strong>'+
        (approved?'Your parent approved your '+medium:'Your parent asked for a change')+'</strong>'+
        (!approved && revisit.length?'<ul>'+revisit.map(item=>'<li>'+safe(item)+'</li>').join('')+'</ul>':'')+'</div>';
    } else if(record.done && !record.familyReview && !record.aiReview) {
      details='<div class="feedback">Previously completed · no parent or AI verdict recorded.</div>';
    }
    const hint=reviewed(record) || parentPanel || writingMethod==='paper' && writingPhoto?.transcript!==undefined ? '':route==='ai'?
      (writingMethod==='paper'?'Your photo stays on this page until you tap Read photo with AI. You check the words before grading.':'Check with AI sends this task and the words you typed to the connected model.'):
      route==='unavailable'?'Your AI connection is unavailable. A parent can check the work here.':
      route==='family'?(writingMethod==='paper' && writingConnection==='connected' && !visionAvailable?'This model accepts text. Type your work for AI feedback, or ask a parent to check the paper.':
      'A parent can check your work here using the task checklist.'):'';
    const task=getLesson().steps[index];
    if ((record.done || review) && task.review) {
      details+='<details class="sources"><summary>Review your draft</summary><ul>'+
        task.review.criteria.map(point=>'<li>'+safe(point)+'</li>').join('')+'</ul>'+
        (task.review.example?'<details><summary>One possible answer</summary><p class="excerpt">'+safe(task.review.example)+'</p></details>':'')+'</details>';
    }
    return (hint?'<p class="review-hint">'+hint+'</p>':'')+
      (parentPanel?parentCheck(getLesson()):'')+
      (route==='ai' && !reviewed(record) && !parentPanel && (writingMethod==='paper' || reviewNotice.startsWith('No result'))?
        action('use-family',writingMethod==='paper'?'Have a parent check the paper':'Use parent review','link'):'')+
      '<div class="writing-ai-buttons">'+action('ai-settings','Family AI settings','link')+'</div>'+
      '<div id="writing-ai-result" role="status" aria-live="polite">'+details+
      (reviewNotice?'<p class="notice">'+safe(reviewNotice)+'</p>':'')+'</div>';
  }
  function updateWritingTools() {
    const region=main.querySelector('#writing-ai');
    if(!region)return;
    const record=getStep();
    region.innerHTML=writingTools(record);
    main.querySelector('#writing-actions').innerHTML=writingActions(getLesson(),record);
  }
  async function inspectConnection(focusSettings=false) {
    if(!main.querySelector('#writing-ai'))return;
    const sequence=++inspection;
    writingConnection='checking';
    updateWritingTools();
    try {
      const status=await window.EnglishAISettings.inspectDetails();
      if(sequence!==inspection)return;
      writingConnection=status.mode;visionAvailable=status.image;
    } catch {
      if(sequence!==inspection)return;
      writingConnection='unavailable';visionAvailable=false;
    }
    updateWritingTools();
    if(focusSettings)main.querySelector('[data-act="ai-settings"]')?.focus({preventScroll:true});
  }
  function openConnection() {
    pauseAudio();updatePlay();updateReadQuestion();
    cancelReview();
    updateWritingTools();
    window.EnglishAISettings.open(()=>{
      parentOverride=false;parentPanel=null;inspectConnection(true);
    });
  }
  async function selectPhoto(file) {
    if(!file || writingMethod!=='paper' || view!=='lesson')return;
    cancelReview();parentPanel=null;
    const selection=++photoGeneration;
    photoPreparing=true;updateWritingTools();
    const sameDesk=()=>selection===photoGeneration && view==='lesson' && writingMethod==='paper' && learners.isTabOwner(profile?.id);
    try {
      const blob=await window.EnglishWritingPhoto.prepare(file);
      if(!sameDesk())return;
      releasePhoto();changingWork(getStep());
      writingPhoto={blob,url:URL.createObjectURL(blob)};parentOverride=false;
      delete getStep().offscreen;
      save();render();
    } catch (err) {
      if(!sameDesk())return;
      photoPreparing=false;
      reviewNotice=err.message || 'Choose another photo, or type your answer.';
      updateWritingTools();
    }
  }
  async function transcribePhoto() {
    if(reviewJob || photoPreparing || writingRoute()!=='ai' || !visionAvailable || !writingPhoto || writingMethod!=='paper')return;
    const photo=writingPhoto, course=id, stepIndex=index;
    const controller=new AbortController();
    writingClock?.review();reviewJob=controller;reviewNotice='Reading the handwriting…';updateWritingTools();
    const current=()=>reviewJob===controller && !controller.signal.aborted && writingPhoto===photo &&
      view==='lesson' && id===course && index===stepIndex && learners.isTabOwner(profile?.id);
    try {
      const image=await window.EnglishWritingPhoto.payload(photo.blob);
      if(!current())return;
      const result=await window.EnglishAISettings.photo(course,stepIndex,image,controller.signal);
      if(!current())return;
      photo.unclear=result.status==='unclear';
      photo.transcript=result.text;reviewNotice='';
    } catch {
      if(current())reviewNotice='Your photo could not be read. Try again, type your answer, or ask a parent to check.';
    } finally {
      if(reviewJob===controller){
        reviewJob=null;render();
        main.querySelector('#writing-transcript')?.focus({preventScroll:true});
      }
    }
  }
  function confirmTranscript() {
    if(photoPreparing || !transcriptReady() || writingMethod!=='paper')return;
    const record=getStep(), words=writingPhoto.transcript;
    changingWork(record);record.draft=words;delete record.offscreen;
    writingMethod='type';parentOverride=false;releasePhoto();save();render();
    main.querySelector('#response')?.focus({preventScroll:true});
  }
  function assessDraft(record,correct,source) {
    if(gradedClass())scores.assessWriting(record,correct,source);
    else if(getLesson().transfer && !record.firstVerdict) {
      scores.assessWriting(record,correct,source);
      record.firstVerdict.at=Date.now();
      record.firstVerdict.support=record.support;
    }
  }
  function recordFamilyDecision(approved) {
    const record=getStep(), points=window.EnglishWritingReview.checklist(getLesson(),index);
    if(!parentPanel || writingRoute()!=='family' || !evidence(record) || !points.length || approved && parentPanel.size!==points.length)return;
    record.familyReview={verdict:approved?'approved':'revise',medium:writingMethod==='type'?'text':writingPhoto?'photo':'paper',
      revisit:approved?[]:points.filter((_,i)=>!parentPanel.has(i))};
    delete record.aiReview;delete record.completedByAI;delete record.showSelfCheck;
    if(writingMethod==='type' && !record.firstDraft)record.firstDraft=record.draft;
    assessDraft(record,approved,'family');
    record.done=approved;
    parentPanel=null;save();render();
    const result=main.querySelector('#writing-ai-result');
    result?.setAttribute('tabindex','-1');result?.focus({preventScroll:true});
  }
  async function checkWriting() {
    const lesson=getLesson(), stepIndex=index, record=getStep();
    if(reviewJob || photoPreparing || writingMethod!=='type' || writingRoute()!=='ai' || !window.EnglishWritingReview.supports(lesson,stepIndex) || !record.draft?.trim())return;
    const draft=record.draft;
    if(draft.length>window.EnglishWritingReview.maxDraftLength) {
      reviewNotice='Please shorten your answer to 4,000 characters and try again.';
      updateWritingTools();
      return;
    }
    if(record.aiReview){delete record.aiReview;save();}
    const controller=new AbortController();
    reviewJob=controller;
    writingClock?.review();
    reviewNotice='Connecting to the model…';
    updateWritingTools();
    try {
      const messages=window.EnglishWritingReview.messages(lesson,stepIndex,draft);
      const connected=await window.EnglishAISettings.ready();
      if(controller.signal.aborted || !learners.isTabOwner(profile?.id) || id!==lesson.id || index!==stepIndex || record.draft!==draft)return;
      if(!connected)throw new Error('Connection unavailable');
      reviewNotice='Reading your answer…';
      updateWritingTools();
      const text=await window.EnglishAISettings.request(messages,{signal:controller.signal,lessonId:lesson.id,stepIndex,draft});
      if(controller.signal.aborted || !learners.isTabOwner(profile?.id) || id!==lesson.id || index!==stepIndex || record.draft!==draft)return;
      const result=window.EnglishWritingReview.parse(text,lesson,stepIndex,'stop',draft);
      record.aiReview={...result,version:2};delete record.familyReview;
      delete record.showSelfCheck;
      if(!record.firstDraft)record.firstDraft=draft;
      record.done=result.verdict==='correct';
      assessDraft(record,record.done,'ai');
      record.completedByAI=record.done;
      reviewNotice='';
      notice='';
      save();
    } catch {
      if(!controller.signal.aborted)reviewNotice='No result this time. Your answer is still here. Tap Check with AI to retry.';
    } finally {
      if(reviewJob===controller) {
        reviewJob=null;
        render();
        const result=main.querySelector('#writing-ai-result');
        result?.setAttribute('tabindex','-1');
        result?.focus({preventScroll:true});
      }
    }
  }
  function lesson(){
    const l=getLesson(),step=l.steps[index],r=getStep();
    const gradeText=l.grade?titleGrade(l.grade):stageNames[l.stage],isWriting=Boolean(step.response);
    const eligible=window.EnglishWritingReview.supports(l,index);
    const gated=needsListening(step,r);
    const options=step.options?'<fieldset class="answers" '+(gated?'disabled':'')+'><legend>'+(gated?'Listen, then choose':'Choose your answer')+'</legend>'+step.options.map((ch,i)=>'<label class="option"><input type="radio" name="choice" value="'+i+'" '+(r.choice===i?'checked ':'')+(r.done?'disabled':'')+'><span>'+safe(ch)+'</span></label>').join('')+'</fieldset>':'';
    const typedAnswer='<label for="response" class="field-label">Your own words</label><textarea id="response" rows="'+(l.grade>=3?7:3)+'" placeholder="'+safe(step.response)+'">'+safe(r.draft)+'</textarea>'+
      (l.grade>=2?'<p class="draft-count" id="draft-count">'+countWords(r.draft)+' words</p>':'')+
      (!eligible?'<label class="option tool"><input type="checkbox" id="offscreen" '+(r.offscreen?'checked':'')+'> '+(l.checkpoint?'I wrote my answer independently on paper.':'I did this on paper or with a partner.')+'</label>':'');
    const helpCheck=l.transfer ? transfer.independence(r) : '';
    const response=!isWriting?'':eligible?methodPicker()+(writingMethod==='paper'?photoDesk(r):typedAnswer)+helpCheck:typedAnswer;
    const primary=gradedClass(), wrong=primary && r.firstCorrect===false;
    const selfCheck=primary && !step.options && !step.response && ['speaking','reflection'].includes(step.kind);
    const reflection=step.kind==='reflection';
    const choiceFeedback=wrong && step.options ? '<div class="feedback first-miss" role="status"><strong>'+
      (r.done?'Corrected':'Missed on the first try')+'</strong><p>First answer: '+safe(step.options[r.firstChoice])+'</p><p>'+safe(step.feedback)+'</p></div>' : '';
    const feedback=choiceFeedback || (step.warmup ? '' : !eligible && r.done?'<div class="feedback" role="status"><strong>'+(options?'That’s right.':eligible?'Self-check':l.checkpoint?'Review your draft':'Reflect')+'</strong><p>'+safe(step.feedback)+'</p></div>':note(notice));
    const nextText=examTask?'Back to exam practice':finalClassStep(l)?'Finish lesson':'Next step';
    const picture=l.grade===1 && index===0
      ? (l.id==='primary-1-book-club'?' sheet-book':l.id==='primary-1-lost-and-found'?' sheet-pencil':'') : '';
    const material=pictures(step)+(step.material?'<article class="material'+picture+'"><small>'+safe(step.materialLabel||'Read')+'</small><p class="excerpt">'+safe(step.material)+'</p></article>':'');
    const hasSourceTabs=Boolean(!examTask && !l.checkpoint && l.grade>=3 && isWriting && !step.writingPractice && l.steps.slice(index+1,l.exerciseStart).every(s=>s.writingPractice) && step.material);
    const recording=hasAudio(step) && l.grade?'<div class="recording"><span class="recording-mark" aria-hidden="true"></span><div><strong>'+safe(step.audioLabel||'Voice message')+'</strong>'+listenButton(index)+'</div></div>':'';
    const activity=hasSourceTabs ? '<div class="writing-spread">'+sourceStack(l)+'<div class="writing-desk">'+response+'</div></div>'
      : (examTask || l.checkpoint || step.writingPractice) && isWriting && material ? '<div class="writing-spread"><div class="writing-stimulus">'+material+'</div><div class="writing-desk">'+response+'</div></div>'
      : material+(hasAudio(step)?listenButton(index):'')+options+response;
    const skill=step.kind==='speaking'?'Speaking':usesListeningStimulus(step)?'Listening':step.material&&!isWriting?'Reading':isWriting?'Writing':'';
    const observe=Boolean(l.familyChecks && index>0);
    const observationTools=observe && !r.done ? '<fieldset class="family-observation"><legend>Grown-up check</legend><p>Did your child do this task independently on the first try?</p>'+
      action('observe-independent','Yes, independently','secondary',gated?'disabled':'')+
      action('observe-help','With help or still practising','secondary',gated?'disabled':'')+'</fieldset>' : '';
    const observed=observe && typeof r.observedFirst==='boolean' ? '<p class="feedback">'+(r.observedFirst?'First try: independently.':'First try: with help or still practising.')+'</p>' : '';
    const actions=observationTools+observed+(eligible?'<div class="actions" id="writing-actions">'+writingActions(l,r):'<div class="actions">'+(index && !examTask?action('prev','Back','secondary'):'')+action(r.done?'next':'check',r.done?nextText:options?'Check answer':isWriting?'Review my work':observe?'Continue without a rating':'I tried it','primary',gated?'disabled':''))+'</div>';
    const correctionActions=wrong && !r.done && !reviewingMiss && !parentPanel && !reviewJob ? action('next',nextText,'secondary') : '';
    const returnResult=reviewingMiss?action('round-result','Back to my result','secondary'):'';
    const firstWriting=wrong && eligible?'<p class="first-miss">First review: revision needed.'+(r.done?' Corrected.':'')+'</p>':'';
    const previousDraft=isWriting && r.previousAttempts?.at(-1);
    const previousWriting=previousDraft ? '<details><summary>Work from the earlier task</summary><p class="excerpt">'+
      safe(previousDraft.draft || previousDraft.firstDraft || 'Your previous attempt was recorded.')+'</p></details>' : '';
    const review=previousWriting+(eligible?'<section id="writing-ai" lang="en" aria-label="Writing feedback">'+writingTools(r)+'</section>':'')+feedback+
      (r.done&&r.firstDraft&&r.firstDraft!==r.draft?'<details><summary>First draft</summary><p class="excerpt">'+safe(r.firstDraft)+'</p></details>':'')+
      firstWriting+actions+correctionActions+returnResult;
    const example=step.warmup && !step.wordCards
      ? '<details class="warmup-example"><summary>Show a hint</summary><p>'+safe(step.feedback)+'</p></details>' : '';
    const work=step.warmup ? material+example+'<div class="actions">'+action('start-questions','Start questions','primary')+'</div>' : l.grade && options?'<div class="question-spread">'+material+recording+'<div class="answer-sheet">'+options+review+'</div></div>':activity+review;
    const practice=selfCheck ? activity+
      '<section class="class-self-check"><h3>'+(reflection?'Check your thinking':'After you speak')+'</h3><p>'+safe(step.feedback)+'</p></section>'+
      '<div class="actions">'+action('prev','Back','secondary')+action('next',r.done?nextText:reflection?'Finish reflection':'I finished speaking','primary','data-finish-practice')+'</div>' : work;
    const band=l.grade<=2?'junior':l.grade<=4?'middle':'senior';
    const entry=writingOnly?null:examSequence.forLesson(l.id);
    const head='<div class="crumb">'+(l.transfer?'<a href="src/english.html'+transfer.route(l)+'">← Speak &amp; write</a>':l.practiceLevel?'<a href="'+paperDesk.href(l.practiceLevel,l.practiceNumber)+'">← Back to this paper</a>':examTask?'<a href="src/english.html#exams/'+examLevel+'">← Exam practice</a>':action(writingOnly?'writing':'back',writingOnly?'← Writing practice':'← Lessons','link'))+'</div><section class="lesson-head"><div class="kicker">'+(entry?safe(entry.stage.heading)+(entry.title===l.title?'':' · '+safe(l.title)):gradeText+' · '+(l.checkpoint?safe(l.checkpoint):l.grade?'English Harbour':'Letter Bay'))+'</div><h1>'+safe(entry?sequenceTitle(entry):l.title)+'</h1>'+(l.grade && !writingOnly && index===0 ? '<p class="lesson-goal">'+safe(l.goal)+'</p>' : '')+'</section>';
    const questionOrder=l.classOrder?.filter(i=>l.steps[i].options || l.steps[i].response);
    const position=questionOrder ? questionOrder.indexOf(index) : -1;
    const positionText=questionOrder ? (position>=0 ? 'Question '+(position+1)+' of '+questionOrder.length : 'Guided activity') :
      'Step '+(classSteps(l).indexOf(index)+1)+' of '+classSteps(l).length;
    const stepNumber=l.practiceLevel?'Writing · Paper '+l.practiceNumber:examTask?examLevel.toUpperCase()+' · '+(skill || 'Speaking'):writingOnly?'Writing · Term '+l.term:
      l.familyChecks ? (index===0?'Warm-up · Ungraded':'Family task '+index+' of '+(l.steps.length-1)) : selfCheck ? (reflection?'Reflection':'Speaking practice')+' · Ungraded' : step.warmup ? 'Optional warm-up' : (skill?skill+' · ':'')+positionText;
    const promptLabel=step.warmup || selfCheck || l.transfer ? 'Read instructions' : 'Read question';
    const readQuestion='<button class="question-reader secondary" type="button" data-act="read-question" data-prompt-label="'+promptLabel+'" aria-pressed="false">'+
      '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6m3-9a8 8 0 010 12"/></svg><span>'+promptLabel+'</span></button>';
    const directQuestion=primary && step.options && lessonRecord().classroomEdition===2 ? step.readQuestion || step.instruction : '';
    const instruction='<div class="question-prompt">'+(directQuestion?'':'<p class="instruction">'+safe(step.instruction)+'</p>')+readQuestion+paceControl(l)+
      '<span class="question-audio-status" role="status" data-question-audio-status></span></div>';
    if(!l.grade)return '<div class="wrap ll-english preschool">'+head+'<div class="lesson-grid"><section class="paper"><div class="step-no">'+stepNumber+'</div><h2>'+safe(step.title)+'</h2>'+instruction+work+'</section>'+sidebar(l,step,r,hasSourceTabs)+'</div></div>';
    const switchText='Switch to '+(state.buddy==='finn'?'Piper':'Finn');
    const paperSections=l.practiceLevel?paperDesk.sectionNav(l.practiceLevel,l.practiceNumber,'writing')+paperDesk.writingNav(l,index):'';
    const guide='<button class="guide-switch" data-act="buddy" aria-label="'+buddyName()+', '+loc()+'. '+switchText+'"><img class="guide-portrait" src="'+art[state.buddy]+'" alt=""><span class="guide-label"><strong>'+buddyName()+'</strong><small>'+loc()+'</small><span>'+switchText+'</span></span></button>';
    return '<div class="wrap ll-english workbook workbook-' +band+'">'+head+paperSections+
      '<div class="lesson-grid"><section class="paper"><header class="workbook-heading"><div class="task-title"><div class="step-no">'+stepNumber+'</div><h2>'+safe(directQuestion || step.title)+'</h2></div>'+guide+instruction+'</header>'+
      '<div class="workbook-body">'+(index===0?lessonMilestone(entry):'')+practice+sidebar(l,step,r,hasSourceTabs)+'</div></section></div></div>';
  }
  function resultCard(result, family=false) {
    const stars=result.stars;
    const marks=stars===null?'':'<span class="result-stars" aria-label="'+stars+' of 3 stars">'+('★'.repeat(stars)+'☆'.repeat(3-stars))+'</span>';
    const misses=result.missed.map(answer=>'<li><button class="link" type="button" data-act="review-miss" data-index="'+answer.index+'">Question '+answer.number+' · '+safe(answer.title)+'</button>'+
      (family?' · Practise again':answer.corrected?' · Corrected':' · Review')+(answer.firstAnswer?'<p>First answer: '+safe(answer.firstAnswer)+'</p>':'')+'</li>').join('');
    const count=stars===null
      ? (family ? 'Grown-up observations saved for '+result.known+' of '+result.total+' tasks' : result.correct+' correct among '+result.known+' recorded first answers')
      : result.correct+' / '+result.total+(family?' tasks done independently on the first try':' correct on the first try');
    const earlier=(lessonRecord().rounds || []).filter(round=>round.number<result.number);
    const history=earlier.length?'<details><summary>Earlier rounds</summary><ul>'+earlier.map(round=>'<li>Round '+round.number+' · '+
      (round.stars===null?'No star score':round.correct+' / '+round.total+' · '+round.stars+' / 3 stars')+'</li>').join('')+'</ul></details>':'';
    return '<section class="lesson-result" data-lesson-result data-stars="'+(stars??'ungraded')+'">'+marks+
      '<p><strong>'+count+'</strong></p>'+
      (stars===null?(family?'<p>To earn stars, start a new round and record each task with a grown-up.</p>':'<p>First answers were saved for '+result.known+' of these questions. Start a new round to earn stars.</p>'):
      (family ? '<p>Grown-up observations. '+(result.total===2?'One independent task earns one star. Both earn three.':'Two independent tasks earn two stars. All three earn three.')+'</p>' : '<p>6 out of 10 earns one star, 8 earns two, and all 10 earns three.</p>'))+
      (misses?'<details open class="lesson-misses"><summary>Review missed questions ('+result.missed.length+')</summary><ul>'+misses+'</ul></details>':'')+history+'</section>';
  }
  function complete() {
    const lesson = getLesson();
    const record=lessonRecord();
    const result=lesson.classOrder ? scores.latest(record) || (record.completed ? {...scores.summary(lesson,record),legacy:true} : null) : null;
    const status = result && !result.passed ? result.legacy ? 'Earlier practice' : result.stars===null ? 'Practice recorded without a star rating' : 'More practice needed' :
      lesson.checkpoint ? 'Practice complete' : 'Lesson complete';
    let badge;
    if (profile && !saveFailed && (!result || result.passed)) {
      try {
        const courseId=directoryId(lesson.id);
        const award = window.ParkBadges.badge('english', courseId, 'en');
        if (award && window.ParkBadges.courseCompleted('english', courseId)) badge = award;
      } catch { saveFailed = true; }
    }
    const heading = badge ? window.ParkBadges.awardStage(badge, status+' · Course badge collected', lesson.goal)
      : '<div class="kicker">'+safe(courseLabel(lesson))+'</div><h1>'+status+'</h1><h2>'+safe(lesson.title)+'</h2><p>'+safe(lesson.goal)+'</p>';
    const entry=examSequence.forLesson(lesson.id);
    const following=entry ? entry.stage.lessons[entry.number] : lesson.grade && !lesson.extra
      ? lessons.find(item=>item.grade===lesson.grade && item.term===lesson.term && item.unit===lesson.unit+1) : null;
    const next=entry && entry.role!=='prepare' ? lessonMilestone(entry,true) : following
      ? '<p>Next lesson · <a href="src/english.html#lesson/'+safe(following.id)+'">'+safe(following.title)+'</a></p>'
      : lesson.checkpoint ? '<p>Ask a reader to review your writing for content, organisation and language.</p>' : '';
    return '<div class="wrap ll-english"><section class="end-card'+(badge?' badge-result':'')+'">'+heading+(result?resultCard(result,lesson.familyChecks):'')+(!result || result.passed?next:'')+
      '<div class="actions">'+action('back','Back to lessons','primary')+action('review','Look at my work','secondary')+(result?action('retry-lesson','Start a new round','primary'):'')+'</div></section></div>';
  }
  const shelfState = {categoryId:'all', query:''};
  function mountEnglishDirectory() {
    const host = document.getElementById('english-course-directory');
    if (!host) return;
    const rows = classroomRows();
    const lookup = new Map();
    const terms = new Map();
    for (const lesson of rows) {
      const key = directoryId(lesson.id);
      const stage = lesson.grade ? 'Grade '+lesson.grade : stageNames[lesson.stage];
      const heading = stage+' · Term '+lesson.term;
      if (!terms.has(heading)) terms.set(heading, {category:{id:heading, title:heading,examStage:examSequence.forTerm(lesson.grade,lesson.term)}, chapters:[]});
      const entry=examSequence.forLesson(lesson.id);
      terms.get(heading).chapters.push({id:key,title:entry?sequenceTitle(entry):lesson.title});
      const searchable = [entry&&sequenceTitle(entry),entry?.stage.heading,entry?.task,lesson.title, lesson.goal, lesson.summary, lesson.id.replace(/-/g,' '), lesson.checkpoint, stage, lesson.stage, heading,
        ...(lesson.steps || []).map(step => step.title)].filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
      lookup.set(key,{lesson,searchable});
    }
    function groups({query}) {
      const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/);
      return [...terms.values()].map(group => ({category:group.category,
        chapters:group.chapters.filter(item => words.every(word => lookup.get(item.id).searchable.includes(word)))
      })).filter(group => group.chapters.length);
    }
    window.ParkDirectory.mount(host, {subject:'english',state:shelfState,english:true,externalGroups:true,
      allowParentMarks:Boolean(profile), groups, placeholder:'Search lessons and skills',
      readProgress:profile ? window.ParkDirectory.courseFinished : (_,key) => Boolean(state.records[lookup.get(key)?.lesson.id]?.completed || state.records[lookup.get(key)?.lesson.id]?.previouslyCompleted),
      renderCard:(item,mark) => courseCard(lookup.get(item.id).lesson,mark) +
        (window.ParkDownloads?.control('english',item.id,true) || ''),
      afterGroup:category=>category.examStage&&!shelfState.query.trim()?mockLink(category.examStage):''});
  }
  function render(focus=false){
    if(closeMock){closeMock();closeMock=null;}
    const mock=()=>'<div class="wrap ll-english mock-room" id="mock-room" lang="en"></div>';
    const exams=()=>window.EnglishExamDesk.html(examLevel,window.EnglishCourseCovers,milestoneSummary(examSequence.stages.filter(s=>s.level===examLevel)));
    const paperlist=()=>paperDesk.shelf(examLevel);
    const practicePair=()=>'<div class="wrap ll-english mock-room transfer-room" id="transfer-room" lang="en"></div>';
    const home=view==='campus';
    document.documentElement.lang=home?'zh-CN':'en';
    const el=main;el.innerHTML=({campus,catalogue,writing:catalogue,transfer:practicePair,exams,mock,paper:mock,paperlist,lesson,complete}[view])();
    main.dataset.screen='primary-'+view;
    if (view==='catalogue') mountEnglishDirectory();
    if (view==='transfer') closeMock=transfer.mount(main.querySelector('#transfer-room'),getLesson(),state.records);
    if (view==='exams') window.EnglishExamQuestions.mount(el.querySelector('#exam-question-desk'),examLevel,{readPrompt:readExamPrompt});
    if(view==='mock'){
      const route=examSequence.forTerm(grade,term);
      closeMock=window.EnglishMiniMock.mount(el.querySelector('#mock-room'),route,window.EnglishMiniMockPapers[grade+'-'+term]);
    }
    if(view==='paper'){
      const host=el.querySelector('#mock-room');
      if(paperSection==='speaking')closeMock=paperDesk.partner(host,examLevel,paperNumber);
      else {
        const legacy=paperSection==='previous';
        const paper=paperDesk.get(examLevel,paperNumber,legacy);
        closeMock=window.EnglishMiniMock.mount(host,{level:examLevel},paper,{
          previous:legacy,currentHref:paperDesk.href(examLevel,paperNumber),
          key:paperDesk.recordKey(examLevel,paperNumber,legacy),shelf:paperDesk.href(examLevel),
          header:paperDesk.header(examLevel,paperNumber)+(legacy?'':paperDesk.sectionNav(examLevel,paperNumber,'')),
          writing:paperDesk.href(examLevel,paperNumber,'writing'),speaking:paperDesk.href(examLevel,paperNumber,'speaking')
        });
      }
    }
    mountWritingClock();
    const award = view==='complete' && main.querySelector('.badge-reveal');
    if (award) window.ParkBadges.reveal(award);
    const subjectName=school==='primary'?'English Harbour':'Letter Bay';
    document.title=home?'小学园 · 学习乐园':subjectName+' · Learning Park';
    document.querySelector('.brand-name').textContent=home?'学习乐园':'Learning Park';
    document.querySelector('.brand-subtitle').textContent=home?'学科地图':school==='primary'?'Primary Park':'Preschool';
    document.querySelector('.brand').setAttribute('aria-label',home?'返回乐园总览':'Return to Primary Park');
    document.querySelector('.park-wayfinding').hidden=home;
    document.getElementById('toolbar-location').textContent=home?'一年级至六年级':subjectName;
    const warning=document.getElementById('save-warn');
    warning.textContent=home?'进度暂时无法保存，离开前请先备份。':'Your progress could not be saved. Keep a copy of your work before leaving.';
    warning.hidden=!saveFailed;
    window.EnglishParkTools?.refresh();
    updatePlay();updateReadQuestion();if(focus){window.scrollTo(0,0);main.focus({preventScroll:true});}
  }
  function shelfHash(){
    return school==='primary' && grade!=='all' && term!=='all'?'#term/'+grade+'/'+term:'#'+school;
  }
  function go(v){
    if(v!=='lesson')reviewingMiss=false;
    if (view==='complete') window.NumberForestEffects.clear();
    resetWritingDesk();inspection++;writingConnection='checking';pauseAudio();notice='';sourceIndex=null;view=v;
    if (v==='lesson' && (familyMethod(getStep())==='paper' || (getStep().offscreen && !getStep().draft?.trim()))) writingMethod='paper';
    if(v!=='lesson') {writingOnly=false;examTask=false;}
    const paperHash=(number,part,task)=>'#papers/'+[examLevel,number,part,task].filter(Boolean).join('/');
    const hash = v==='transfer' || (v==='lesson' && getLesson()?.transfer) ? transfer.route(getLesson(),v==='lesson') :
      v==='paperlist'?paperHash():v==='paper'?paperHash(paperNumber,paperSection):v==='lesson'&&getLesson()?.practiceLevel?paperHash(paperNumber,'writing',getLesson().steps[index].id):v==='mock'?'#mock/'+grade+'/'+term:v==='exams'?(location.hash==='#exams' && examLevel==='a2'?'#exams':'#exams/'+examLevel):v==='lesson'&&examTask?'#exam-task/'+examLevel+'/'+id+'/'+index:v==='writing'?'#writing':v==='lesson'&&writingOnly?'#writing/'+id:v==='lesson' || v==='complete' ? '#'+v+'/'+id : v==='catalogue' ? shelfHash() : '';
    if (hash !== location.hash) {
      try { history.pushState({grade,term,stage},'',location.href.split('#')[0]+hash); } catch {}
    }
    render(true);
    if(view==='lesson'){autoReadQuestion();inspectConnection();}
    syncLessonDownload(view==='lesson');
  }
  function openLesson(lesson, returnStep, practice=false, fromExam=false){
    if(!lesson)return;
    const taskIndex=fromExam || (lesson.practiceLevel && Number.isInteger(returnStep)) ? returnStep : practice ? lesson.steps.findIndex(step=>step.writingPractice) : -1;
    if(practice && taskIndex<0)return;
    writingOnly=practice;examTask=fromExam;reviewingMiss=false;
    id=lesson.id;
    school=lesson.grade?'primary':'preschool';
    const rec=lessonRecord();
    if (!practice && lesson.classOrder && (scores.latest(rec) || rec.completed) && !Number.isInteger(returnStep)) {go('complete');return;}
    index=rec.completed?0:Math.max(0,Math.min(lesson.steps.length-1,Math.trunc(Number(rec.last))||0));
    if (Number.isInteger(returnStep)) index=Math.max(0,Math.min(lesson.steps.length-1,returnStep));
    if(practice) index=taskIndex;
    else if(lesson.steps[index].writingPractice) index=classSteps(lesson).filter(i=>i<index).at(-1) ?? 0;
    go('lesson');
  }
  function visitLink(){
    const [route,param,course,step,task]=location.hash.slice(1).split('/');
    const target=lessons.find(l=>l.id===param);
    const desk=takeToolDesk();
    const level=Object.hasOwn(window.EnglishExamDesk.levels,param) ? window.EnglishExamDesk.levels[param] : null;
    if (transfer && /^#transfer\/[1-6]\/[12](?:\/[ab](?:\/write)?)?$/.test(location.hash)) {
      school='primary';grade=param;term=course;
      const selected=transfer.find(grade,term,step);
      if(task==='write')openLesson(selected,0,true);
      else { id=selected.id; index=0; go('transfer'); }
    } else if(route==='papers' && level && location.hash.split('/').length<=5 && (!task || step==='writing') && (!course||/^[1-3]$/.test(course)) && (!step||course&&['writing','speaking','previous'].includes(step))){
      examLevel=param;school='primary';paperNumber=Number(course)||1;paperSection=step||'';
      if(step==='writing'){
        const book=paperWriting.find(l=>l.practiceLevel===param && l.practiceNumber===paperNumber);
        const compulsory=book.steps.findIndex(s=>s.part===(param==='a2'?6:1));
        const chosen=task?book.steps.findIndex(s=>s.id===task):compulsory;
        const nextIndex=chosen>=0?chosen:compulsory;
        if(task!==book.steps[nextIndex].id)history.replaceState(history.state,'',location.href.split('#')[0]+'#papers/'+param+'/'+paperNumber+'/writing/'+book.steps[nextIndex].id);
        openLesson(book,nextIndex,true);
      }else{
        if(step==='previous' && !paperDesk.hasPrevious(param,paperNumber))paperSection='';
        go(course?'paper':'paperlist');
      }
    } else if(route==='mock' && /^[1-6]$/.test(param) && /^[12]$/.test(course) && !step && examSequence.forTerm(param,course)){
      grade=param;term=course;school='primary';go('mock');
    } else if(route==='term' && /^[1-6]$/.test(param) && /^[12]$/.test(course) && !step){
      school='primary';grade=param;term=course;shelfState.query='';go('catalogue');
    } else if(route==='exams' && (!param || level)) {
      examLevel=param || 'a2';school='primary';go('exams');
    } else if(route==='exam-task' && level && [...level.tasks,...level.oral].some(([,key,i])=>key===course && String(i)===step)) {
      examLevel=param;openLesson(lessons.find(l=>l.id===course),Number(step),true,true);
    } else if (route==='writing' && target?.grade && target.steps.some(step=>step.writingPractice)) {
      school='primary';grade=String(target.grade);openLesson(target,undefined,true);
    } else if(route==='writing' && !param) {
      school='primary';({grade='all',term='all'}=history.state || {});go('writing');
    } else if (route==='lesson' && target) {
      grade=String(target.grade);stage=target.stage||'all';if(examSequence.forLesson(target.id))term=String(target.term);openLesson(target,state.records[target.id] ? desk?.step : undefined);
    } else if (route==='complete' && target?.classOrder && scores.latest(state.records[target.id])) {
      id=target.id;school='primary';go('complete');
    } else if (route==='complete' && target?.classOrder && state.records[target.id]?.previouslyCompleted && !state.records[target.id].completed) {
      openLesson(target);
    } else if (route==='complete' && target && state.records[target.id]?.completed) {
      id=target.id; school=target.grade?'primary':'preschool';go('complete');
    } else if (route==='guide' && ['primary','preschool'].includes(param)) {
      location.replace(new URL('src/family-plans.html?from='+param+'#english',document.baseURI));return;
    } else if (['preschool','primary'].includes(route)) {
      school=route;
      ({grade='all',term='all',stage='all'}=history.state || {});
      go('catalogue');
    } else {grade=term=stage='all';go('campus');}
    restoreToolFocus(desk);
  }
  function takeToolDesk() {
    const {englishToolDesk:desk,...rest}=history.state || {};
    if (desk) history.replaceState(rest,'',location.href);
    return desk && desk.hash===location.hash && desk.owner===(profile?.id || '') ? desk : null;
  }
  function restoreToolFocus(desk) {
    if (!desk) return;
    const trigger=['badges','profiles'].includes(desk.tool) ? '[data-english-tool="'+desk.tool+'"]' : '#english-tools summary';
    requestAnimationFrame(()=>{
      document.querySelector(trigger)?.focus({preventScroll:true});
      window.scrollTo(0,desk.scrollY);
    });
  }
  window.addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    if (!learners.isTabOwner(profile?.id) || history.state?.englishToolDesk?.tool==='parent') {
      location.reload();
      return;
    }
    render();inspectConnection();
    syncLessonDownload(view==='lesson');
    restoreToolFocus(takeToolDesk());
  });
  window.addEventListener('pagehide',()=>{
    syncLessonDownload(false);
    if(closeMock){closeMock();closeMock=null;}
    resetWritingDesk();inspection++;
  });
  window.addEventListener('english:before-park-tool',event=>{
    if (view==='lesson') save();
    if (saveFailed) { event.preventDefault(); return; }
    cancelReview();
    pauseAudio();
    const englishToolDesk={hash:location.hash, owner:profile?.id || '', step:index, scrollY:window.scrollY, tool:event.detail.tool};
    try { history.replaceState({...history.state,grade,term,stage,englishToolDesk},'',location.href); } catch {}
  });
  function saveFilters() {
    const url=view==='catalogue'?location.href.split('#')[0]+shelfHash():location.href;
    try {history.replaceState({grade,term,stage},'',url);} catch {}
    render();
  }
  // Keep the current exercise and filters when a parent visits the separate notebook.
  main.addEventListener('click',event=>{
    const link=event.target.closest('a[href*="family-plans.html"]');
    if(!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    try{
      sessionStorage.setItem('number-forest-family-return',String(history.length));
      link.search='?from=classroom';
    }catch{}
  });
  window.addEventListener('hashchange',visitLink);
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-act]');if(!btn)return;
    if (btn.hasAttribute('data-finish-practice') && view==='lesson' && gradedClass()) {
      const step=getLesson().steps[index];
      if (step.options || step.response || !['speaking','reflection'].includes(step.kind)) return;
      getStep().done=true;
      save();
      if (saveFailed) return;
    }
    switch(btn.dataset.act){
      case 'ai-settings':openConnection();break;
      case 'ai-review':checkWriting();break;
      case 'inspect':inspectConnection();break;
      case 'use-family':
        cancelReview();parentOverride=true;updateWritingTools();break;
      case 'write-paper':case 'write-type':{
        const method=btn.dataset.act==='write-type'?'type':'paper';
        if(method===writingMethod)break;
        cancelReview();photoGeneration++;photoPreparing=false;writingMethod=method;parentPanel=null;parentOverride=false;render();break;
      }
      case 'choose-photo':case 'take-photo':main.querySelector(btn.dataset.act==='take-photo'?'#writing-camera':'#writing-file')?.click();break;
      case 'remove-photo':
        releasePhoto();changingWork(getStep());save();render();break;
      case 'read-photo':transcribePhoto();break;
      case 'confirm-transcript':confirmTranscript();break;
      case 'parent-open':
        if(writingRoute()==='family' && evidence(getStep())){
          cancelReview();writingClock?.review();parentOverride=true;parentPanel=new Set();updateWritingTools();
          main.querySelector('#writing-parent-heading')?.focus();
        }break;
      case 'parent-cancel':parentPanel=null;writingClock?.work();updateWritingTools();break;
      case 'parent-approve':case 'parent-revise':recordFamilyDecision(btn.dataset.act==='parent-approve');break;
      case 'campus':
        if(view==='campus'){location.assign(new URL('index.html',document.baseURI));break;}
        grade='all';go('campus');break;
      case 'catalogue':case 'bridge':shelfState.query='';school=btn.dataset.act==='bridge'?'preschool':'primary';grade=term=stage='all';go('catalogue');break;
      case 'grade':grade=btn.dataset.value || 'all';saveFilters();break;
      case 'term':term=btn.dataset.value;saveFilters();break;
      case 'stage':stage=btn.dataset.value;saveFilters();break;
      case 'back':go('catalogue');break;
      case 'writing':school='primary';go('writing');break;
      case 'open-writing':openLesson(lessons.find(l=>l.id===btn.dataset.id),undefined,true);break;
      case 'open':openLesson(lessons.find(l=>l.id===btn.dataset.id));break;
      case 'source':{
        pauseAudio();sourceIndex=Number(btn.dataset.source);render();
        main.querySelector('[data-source="'+sourceIndex+'"]')?.focus({preventScroll:true});
        break;
      }
      case 'hear-word':playWord(Number(btn.dataset.word));break;
      case 'start-questions':{
        const lesson=getLesson(),opening=index;
        if (view!=='lesson' || !lesson.steps[opening].warmup) break;
        getStep().done=true;
        index=classSteps(lesson).find(i=>lesson.steps[i].options || lesson.steps[i].response);
        lessonRecord().last=index;save(id,opening);go('lesson');break;
      }
      case 'read-question':play(index,false,'question');break;
      case 'listen':case 'rewind':play(Number(btn.dataset.index),btn.dataset.act==='rewind');break;
      case 'buddy':pauseAudio();state.buddy=state.buddy==='finn'?'piper':'finn';save();render();autoReadQuestion();break;
      case 'review':reviewingMiss=false;index=0;go('lesson');break;
      case 'review-miss':{
        const l=getLesson(), pos=Number(btn.dataset.index);
        if(view!=='complete'||!l?.classOrder?.includes(pos))break;
        reviewingMiss=true;index=pos;go('lesson');break;
      }
      case 'round-result':reviewingMiss=false;go('complete');break;
      case 'retry-lesson':{
        if(view!=='complete' || !getLesson()?.classOrder)break;
        const fresh=scores.nextRound(getLesson(),lessonRecord());
        if(!fresh)break;
        state.records[id]=fresh;
        if(!save(id,null,true))break;
        reviewingMiss=false;index=fresh.last;go('lesson');break;
      }
      case 'prev':case 'next':{
        const l=getLesson();
        if(btn.dataset.act==='next' && window.EnglishWritingReview.supports(l,index) && !reviewed(getStep()) && !(gradedClass() && getStep().firstVerdict?.correct===false))break;
        if(writingOnly){if(l.transfer)go('transfer');else if(l.practiceLevel){paperSection='';go('paper');}else go(examTask?'exams':'writing');break;}
        if(reviewingMiss && btn.dataset.act==='next'){reviewingMiss=false;go('complete');break;}
        if(btn.dataset.act==='next'&&finalClassStep(l)){
          if(!save(id,null))break;
          const rec=lessonRecord();
          const continuing=l.classOrder && !rec.completed && !scores.latest(rec);
          const unfinished=l.classOrder?.find(i=>{
            const step=l.steps[i], work=rec.steps[i];
            if(continuing && step.response && !work?.firstVerdict)return true;
            return !work?.done && !(step.options && Number.isInteger(work?.firstChoice)) && !work?.firstVerdict;
          });
          if(unfinished!==undefined) {
            index=unfinished;rec.last=index;save(id,null);go('lesson');return;
          }
          if(l.classOrder){
            if(!rec.completed || scores.latest(rec))scores.finish(l,rec);
            if(save(id,null))go('complete');
            return;
          }
          rec.completionCount=(rec.completionCount || (rec.completed || rec.previouslyCompleted ? 1 : 0))+1;
          rec.completed=true;save();go('complete');return;}
        const path=classSteps(l);
        index=path[Math.max(0,Math.min(path.length-1,path.indexOf(index)+(btn.dataset.act==='prev'?-1:1)))];
        lessonRecord().last=index;save(id,null);go('lesson');break;
      }
      case 'observe-independent':case 'observe-help':{
        const lesson=getLesson(), work=getStep();
        if(!lesson.familyChecks || index===0 || work.done || scores.latest(lessonRecord()) || needsListening(lesson.steps[index],work))break;
        work.observedFirst=btn.dataset.act==='observe-independent';
        work.firstCorrect=work.observedFirst;work.done=true;
        save();render();break;
      }
      case 'check':{
        cancelReview();
        const step=getLesson().steps[index],r=getStep();
        if(needsListening(step,r) || window.EnglishWritingReview.supports(getLesson(),index))break;
        if(gradedClass() && step.options)scores.submitChoice(step,r);
        else if(step.options && r.choice!==undefined && r.firstChoice===undefined){
          r.firstChoice=r.choice;r.firstCorrect=r.choice===step.answer;
        }
        if(step.options && r.choice!==step.answer) notice=r.choice===undefined?'Choose an answer first.':isListeningChoice(step)?'Try again. Listen for the details.':'Try again. Read the details once more.';
        else if(step.response&&!r.draft?.trim()&&!r.offscreen)notice=getLesson().checkpoint?'Add your words, or mark that you wrote your answer on paper.':'Add your words, or mark that you worked on paper or with a partner.';
        else {r.done=true;if(step.response)r.showSelfCheck=true;if(step.response&&r.draft&&!r.firstDraft)r.firstDraft=r.draft;notice='';}
        save();render();break;
      }
    }
  });
  main.addEventListener('input',e=>{if(view!=='lesson')return;
    const r=getStep();
    if(e.target.id==='response'){
      if(r.draft!==e.target.value){
        if(window.EnglishWritingReview.supports(getLesson(),index))changingWork(r);
        else cancelReview();
        notice='';
      }
      r.draft=e.target.value;
      updateWritingTools();
      const count=document.getElementById('draft-count');
      if(count)count.textContent=countWords(r.draft)+' words';
    }
    else if(e.target.name==='writing-support' && getLesson().transfer && !r.firstVerdict){
      r.support=e.target.value;
    }
    else if(e.target.id==='offscreen'){
      if(window.EnglishWritingReview.supports(getLesson(),index))changingWork(r);
      r.offscreen=e.target.checked;
      if(r.offscreen && writingMethod==='paper')parentOverride=true;
      updateWritingTools();
    }
    else if(e.target.id==='writing-transcript' && writingPhoto){
      writingPhoto.transcript=e.target.value;
      const confirm=main.querySelector('[data-act="confirm-transcript"]');
      if(confirm)confirm.disabled=!transcriptReady();
      return;
    }
    else if(e.target.matches('[data-parent-point]') && parentPanel){
      const point=Number(e.target.dataset.parentPoint);
      if(e.target.checked)parentPanel.add(point);else parentPanel.delete(point);
      const approve=main.querySelector('[data-act="parent-approve"]');
      if(approve)approve.disabled=parentPanel.size!==window.EnglishWritingReview.checklist(getLesson(),index).length;
      return;
    }
    else if(e.target.name==='choice' && !r.done && !needsListening(getLesson().steps[index],r))r.choice=Number(e.target.value);
    else return;save();
  });
  main.addEventListener('change',event=>{
    if (event.target.matches('[data-course-audio-pace]')) {
      slowerAudio=event.target.value==='slower';
      const value=slowerAudio?'slower':'grade';
      try {
        if (profile) learners.set(paceKey,value);
        else localStorage.setItem(guestPaceKey,value);
      } catch { /* The selection still applies for the current session. */ }
      applyAudioPace();
      return;
    }
    if(!['writing-file','writing-camera'].includes(event.target.id))return;
    const file=event.target.files?.[0];
    event.target.value='';
    if(file)selectPhoto(file);
  });
  window.addEventListener('storage',event=>{
    if (event.key===null || event.key===paceStorageKey) {
      loadAudioPace();
      const control=main.querySelector('[data-course-audio-pace]');
      if (control) control.value=slowerAudio?'slower':'grade';
      applyAudioPace();
    }
    if ((view==='catalogue'||view==='writing') && profile && event.key) {
      const prefix=learners.storageKey('course.english-roadmap.');
      if (event.key.startsWith(prefix)) {
        const courseId=event.key.slice(prefix.length);
        if (lessons.some(lesson => lesson.id===courseId)) {
          const record=learners.get('course.english-roadmap.'+courseId);
          if (record) state.records[courseId]=record;
          else delete state.records[courseId];
        }
      }
      if(view==='writing' && event.key.startsWith(prefix)) render();
      else window.ParkDirectory.refreshProgress(event.key);
    }
    if(event.key===null || event.key==='number-forest-ai-invite-v1'){
      cancelReview();inspectConnection();
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible' && !reviewJob && !document.querySelector('#english-ai-settings[open]'))inspectConnection();
  });
  updateRevisedQuestions();
  if(location.hash)visitLink();else render();
})();
