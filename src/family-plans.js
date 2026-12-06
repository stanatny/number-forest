/* The parent notebook reads the existing per-learner English observation history. */
(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
  const link=(text,href)=>{const anchor=el('a',text);anchor.href=href;return anchor;};
  const learners=window.ForestLearners;
  const guestKey='number-forest-primary-english-pilot-v1';
  const notesKey='course.english-roadmap.observations';
  const returnLink=byId('family-return');
  const from=new URLSearchParams(location.search).get('from');
  if(from==='preschool')returnLink.href='src/english.html#preschool';
  // The local preview suppresses referrers. Consume a same-tab receipt instead.
  let cameFromClassroom=history.state?.fromEnglish===true;
  if(from==='classroom'){
    try{
      const key='number-forest-family-return', depth=sessionStorage.getItem(key);
      if(depth!==null && Number(depth)===history.length-1)cameFromClassroom=true;
      sessionStorage.removeItem(key);
      history.replaceState({...history.state,fromEnglish:cameFromClassroom},'',location.href);
    }catch{}
  }
  if(cameFromClassroom){
    returnLink.textContent='返回英语课堂';
    returnLink.addEventListener('click',e=>{
      if(e.button===0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){e.preventDefault();history.back();}
    });
  }

  for(const jump of document.querySelectorAll('.plan-subjects a, .plan-contents a')){
    jump.href=location.pathname+location.search+jump.hash;
    jump.addEventListener('click',event=>{
      if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
      const section=document.getElementById(jump.hash.slice(1));
      if(!section)return;
      event.preventDefault();
      history.replaceState(history.state,'',jump.href);
      section.tabIndex=-1;section.focus({preventScroll:true});section.scrollIntoView();
    });
  }

  const formats={
    a2:'KET 学校版考读写、听力和口语。写一条至少 25 词的短消息，再看三幅图写至少 35 词的故事。',
    b1:'PET 学校版考阅读、写作、听力和口语。写作先回一封带四条批注的邮件，再从文章和故事中选一项，各约 100 词。口语包括独立描述照片和与搭档讨论。',
    b2:'FCE 学校版考阅读与英语运用、写作、听力、口语。写作先完成必写议论文，再在三项任务中选一项，两篇各 140–190 词。口语包括比较两张照片和与搭档协商。'
  };
  for(const stage of window.EnglishExamSequence.stages){
    const panel=document.createElement('details');
    const heading=stage.familyHeading || stage.heading;
    const checkpoint=stage.lessons.findIndex(lesson=>lesson.role==='checkpoint')+1;
    panel.append(el('summary',heading+' · 第 '+checkpoint+' 课检查'),el('p',stage.familyCriterion || stage.criterion),el('p',formats[stage.level]));
    const sequence=document.createElement('ol');
    stage.lessons.forEach((lesson,i)=>{
      if(i+1<checkpoint)return;
      const item=document.createElement('li');item.value=i+1;
      item.append(link(lesson.familyTitle || lesson.title,'src/english.html#lesson/'+lesson.id));
      sequence.append(item);
    });
    panel.append(sequence,el('p',stage.verification));
    const actions=document.createElement('nav');actions.className='plan-links';
    actions.append(link('打开本学期课表','src/english.html#term/'+stage.grade+'/'+stage.term),link('查看三套站内练习','src/english.html#papers/'+stage.level));
    panel.append(actions);byId('family-milestones').append(panel);
  }

  const courses=window.LESSONS.filter(lesson=>lesson.steps.some(step=>step.observe));
  const picker=byId('observe-course');
  for(const lesson of courses){
    const option=el('option',(lesson.grade?lesson.grade+' 年级':lesson.stage || '幼儿园')+' · '+lesson.title);
    option.value=lesson.id;picker.append(option);
  }
  picker.addEventListener('change',()=>{
    const selected=courses.find(lesson=>lesson.id===picker.value);
    byId('course-observations').replaceChildren(...(selected?.steps || []).flatMap((step,index)=>{
      if(!step.observe)return [];
      return [el('li','活动 '+(index+1)+' · '+step.observe)];
    }));
  });

  let owner;
  const status=byId('note-status'), input=byId('family-observation');
  function guestRecord(){
    const record=JSON.parse(localStorage.getItem(guestKey) || '{}');
    if(!record || typeof record!=='object' || Array.isArray(record))throw Error('invalid guest record');
    return record;
  }
  function notesFrom(raw){
    if(raw===undefined || raw===null)return [];
    if(!Array.isArray(raw))throw Error('invalid observation history');
    return raw;
  }
  function paint(history){
    byId('note-history').replaceChildren(...history.slice(-8).reverse().map(note=>{
      const entry=document.createElement('li');entry.append(el('time',note.day),document.createTextNode(note.text));return entry;
    }));
  }
  function load(){
    try{
      owner=learners.current();
      byId('note-owner').textContent=owner?'当前记录属于 '+owner.name+'。':'访客观察保存在此浏览器。';
      paint(notesFrom(owner?learners.get(notesKey,[]):guestRecord().notes));
    }catch{status.textContent='当前浏览器无法读取观察记录。';}
  }
  byId('observation-form').addEventListener('submit',event=>{
    event.preventDefault();
    const text=input.value.trim();if(!text){input.focus();return;}
    try{
      if(!learners.isTabOwner(owner?.id) || (learners.current()?.id || null)!==(owner?.id || null)){
        status.textContent='学习者已切换。请复制这段文字并重新打开家长小记。';return;
      }
      const record=owner?null:guestRecord();
      const notes=notesFrom(owner?learners.get(notesKey,[]):record.notes).concat({day:new Date().toLocaleDateString('zh-CN'),text});
      if(owner)learners.set(notesKey,notes);
      else localStorage.setItem(guestKey,JSON.stringify({...record,notes}));
      paint(notes);input.value='';status.textContent='观察已保存。';
    }catch{status.textContent='保存失败，请保留输入的文字。';}
  });
  window.addEventListener('pageshow',event=>{if(event.persisted && !learners.isTabOwner(owner?.id))location.reload();});
  load();
})();
