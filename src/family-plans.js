/* Use the same lesson ids as the classroom. Only the current term has course
   links; later milestones are ideas for the family, not published lessons. */
(() => {
  'use strict';
  const families={
    math:{
      intro:'上册学会配对、拆数和凑十。下册用十根一捆的小棒理解退位，把百以内加减用到购物和统计中。',
      checks:[
        '把六支笔摆成一排，再摆成一圈。孩子能说出一共有几支、从指定方向数第三支是哪支吗？',
        '把十块积木分在两只手里，只露出一只手。请孩子说出另一手有几块，再把答案合起来检查。',
        '让孩子用身边的物品搭一座小城，拨出出发时间，再给家人指路。换个起点还能说清吗？',
        '车上原有九位乘客，上来五位，又下去两位。请孩子画一画，说明每一步算的是什么，再换一种方法检查。'
      ],
      springChecks:[
        '用十二枚纽扣分出一组十。拿走八枚，问孩子还能用哪道加法检查。再换成十三枚试一次。',
        '拿五捆铅笔，每捆十支，另加四支。让孩子报数，再把十位和个位互换，说说数量变大还是变小。',
        '把桌上的文具按形状分堆，再按颜色分堆。请孩子给家人看记录，解释每次总数为什么相同。',
        '画一张家庭小店价目表，选两件商品。给五十元够吗？差多少或找回多少？换一件再验算。'
      ],
      later:[
        ['二年级','从几份同样多走向乘除。分水果时，说清求的是每份多少，还是能分几份。'],
        ['三年级','估一估再测长度和周长，用图解释分数。换种分法，看看每一份是否一样大。'],
        ['四年级','用小数记录测量结果。碰到多步问题，先画图，再解释每一步求的是什么。'],
        ['五年级','用分数、方程或图表描述同一个问题，选择一种方法并检验。'],
        ['六年级','为家庭出行比较路线、时间和费用，用比、百分数和统计图说明选择。']
      ]
    },
    chinese:{
      intro:'上册听通知、认字拼读，找到一句话里的线索。下册自己查字典、读新故事，再把观察变成一句话。',
      checks:[
        '把学过的字放进新的纸条里。孩子能自己读出、照着做，还能写下想提醒别人的一个字吗？',
        '用已经学过的音节换一个声调，让孩子分别读，再说说哪个词里听过这个音。',
        '写一条没见过的简短邀请。孩子能读出谁在什么地方做什么，再换个说法传给家人吗？',
        '读一个短故事，问“你从哪里知道的？”再请孩子用自己的话讲经过，画下或写下喜欢的部分。'
      ],
      springChecks:[
        '到窗边说说季节，给看见的景物配一个动作。选一个学过的字，换个词再读给家人听。',
        '从今天读到的词里挑一个会读的字。请孩子自己查字典，说清先找哪个大写字母、再找哪个音节。',
        '读一篇新故事，挑出两处支持自己想法的线索。换成另一个角色，再讲讲发生了什么。',
        '一起观察一张照片，孩子先讲再写一句。请没看过照片的家人读一读，问他能不能听懂谁做了什么。'
      ],
      later:[
        ['二年级','按照先后讲清一件事。把两三句话连起来，读给别人听，补上漏掉的信息。'],
        ['三年级','读一篇短文，找出重要词句。写一段观察，写清看到的变化。'],
        ['四年级','概括故事经过，比较人物的想法，用文中的一处细节支持判断。'],
        ['五年级','边读边摘记，区分材料里的事实和自己的看法，围绕一个中心修改文章。'],
        ['六年级','对照两份材料做口头介绍，交代信息来源，再根据听众的问题补充和改写。']
      ]
    }
  };
  function termPlan(primary,subject){
    const world=primary.worlds[subject], family=families[subject];
    const terms=primary.terms.map(({id,label,name},i)=>{
      const courses=primary.list(subject,i+1),checks=i===0?family.checks:family.springChecks;
      const units=primary.units(subject,i+1).map((title,unit)=>({title,check:checks[unit],courses:courses.filter(c=>c.unit===unit)}));
      return {id,label,name,units,href:'src/open.html#'+id+'-'+subject};
    });
    return {...family,name:world.name,courses:primary.list(subject),href:'src/open.html#grade1-'+subject,
      check:'src/open.html?check='+subject+'#parent',terms};
  }
  function subjectFrom(hash){
    const name=hash.slice(1);
    return Object.hasOwn(families,name)?name:'english';
  }
  const noteKeys=subject=>subject==='english'?
    {guest:'number-forest-primary-english-pilot-v1',learner:'course.english-roadmap.observations'}:
    {guest:'number-forest-family-'+subject+'-v1',learner:'course.autumn-'+subject+'.observations'};
  if(typeof module==='object' && module.exports){module.exports={termPlan,subjectFrom,noteKeys};return;}
  const byId=id=>document.getElementById(id);
  const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
  const link=(text,href)=>{const anchor=el('a',text);anchor.href=href;return anchor;};
  const learners=window.ForestLearners;
  const plans={};
  let subject;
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
      if(subject==='english' && e.button===0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){e.preventDefault();history.back();}
    });
  }

  const englishReturn={text:returnLink.textContent,href:returnLink.href};
  function renderPlan(key){
    const article=byId('plan-'+key);
    if(!window.PrimaryFoundations){
      article.append(el('p','课程目录暂时没加载好，请联网刷新后再试。'));
      return;
    }
    const plan=plans[key]=termPlan(window.PrimaryFoundations,key);
    const cover=el('header'),intro=el('div'),title=el('h2',plan.name+'学习路线'),picture=el('img');
    cover.className='plan-cover';
    title.id=key+'-title';
    intro.append(el('p','一年级上下册 · '+plan.terms.flatMap(t=>t.units).length+' 个单元 · '+plan.courses.length+' 课'),title,el('p',plan.intro));
    picture.alt='';
    picture.dataset.preview=plan.courses[0].thumbnail;
    picture.onerror=()=>window.PrimaryFoundations.fallback(picture);
    picture.src=plan.courses[0].cover;
    cover.append(intro,picture);
    const links=el('nav');links.className='plan-links plan-actions';links.setAttribute('aria-label',plan.name+'起步');
    links.append(...plan.terms.map(t=>link('打开'+t.name+plan.name+'课表',t.href)),link('幼小'+plan.name+'起点检查',plan.check));
    const sections=plan.terms.map(({label,units},idx)=>{
      const section=el('section');section.className='plan-section plan-grade-one';
      section.append(el('h2',label+'怎样选课'),el('p',idx===0?'先给孩子建档，从起点检查挑一项试试。能自己完成，就换材料看能否说清理由。需要帮助时，展开对应单元，从最接近的课开始。':
        '上册学过的内容，先换个例子让孩子讲一次。能说清就直接选下册的课，没有通关限制。'));
      units.forEach(({title,check,courses},i)=>{
        const unit=el('details');
        unit.open=i===0;
        unit.append(el('summary','第 '+(i+1)+' 单元 · '+title));
        for(const course of courses){
          const row=el('div');row.className='plan-lesson';
          row.append(link('第 '+course.order+' 课 · '+course.title,'src/open.html#'+course.id),el('span',course.goal));
          unit.append(row);
        }
        const prompt=el('p');prompt.className='plan-prompt';prompt.append(el('strong','换个场景试试　'),check);
        unit.append(prompt);
        section.append(unit);
      });
      return section;
    });
    const later=el('section');later.className='plan-section';
    const milestones=el('dl');milestones.className='plan-stages';
    for(const [grade,goal] of plan.later)milestones.append(el('dt',grade),el('dd',goal));
    later.append(el('h2','二至六年级 · 规划中'),el('p','这些学期的课程还未上线。以下是家庭练习方向，可以根据孩子的表现调整。'),milestones);
    article.append(cover,links,...sections,later);
  }

  const formats={
    a2:'KET 学校版考读写、听力和口语。写一条至少 25 词的短消息，再看三幅图写至少 35 词的故事。',
    b1:'PET 学校版考阅读、写作、听力和口语。写作先回一封带四条批注的邮件，再从文章和故事中选一项，各约 100 词。口语包括独立描述照片和与搭档讨论。',
    b2:'FCE 学校版考阅读与英语运用、写作、听力、口语。写作先完成必写议论文，再在三项任务中选一项，两篇各 140–190 词。口语包括比较两张照片和与搭档协商。'
  };
  for(const stage of window.EnglishExamSequence?.stages || []){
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

  const englishCourses=(window.LESSONS || []).filter(lesson=>lesson.steps.some(step=>step.observe));
  const picker=byId('observe-course');
  const currentCourses=()=>subject==='english'?englishCourses:plans[subject]?.courses || [];
  function observationTips(){
    const selected=currentCourses().find(lesson=>lesson.id===picker.value);
    const tips=byId('course-observations');
    tips.replaceChildren();
    if(!selected)return;
    if(subject!=='english'){
      tips.append(el('li',selected.goal),el('li',selected.transfer));
      return;
    }
    selected.steps.forEach((step,index)=>{
      if(step.observe)tips.append(el('li','活动 '+(index+1)+' · '+step.observe));
    });
  }
  picker.addEventListener('change',observationTips);

  let owner;
  const status=byId('note-status'), input=byId('family-observation');
  const switched='学习者已切换。请复制这段文字并重新打开家长小记。';
  function sameOwner(){
    if(owner===undefined)owner=learners.current();
    return learners.isTabOwner(owner?.id) && learners.current()?.id===owner?.id;
  }
  function guestRecord(){
    const record=JSON.parse(localStorage.getItem(noteKeys(subject).guest) || '{}');
    if(!record || typeof record!=='object' || Array.isArray(record))throw Error('invalid guest record');
    return record;
  }
  function notesFrom(raw){
    if(raw===undefined || raw===null)return [];
    if(!Array.isArray(raw))throw Error('invalid observation history');
    return raw;
  }
  function paint(history){
    const titles=new Map(Array.from(picker.options,option=>[option.value,option.text]));
    byId('note-history').replaceChildren(...history.slice(-8).reverse().map(note=>{
      const entry=el('li','');
      entry.append(el('time',note.day));
      if(note.courseId&&titles.has(note.courseId))entry.append(el('strong',titles.get(note.courseId)),el('br',''));
      entry.append(document.createTextNode(note.text));
      return entry;
    }));
  }
  function load(){
    paint([]);
    byId('note-owner').textContent='';
    try{
      if(!sameOwner()){status.textContent=switched;return;}
      byId('note-owner').textContent=owner?'当前记录属于 '+owner.name+'。':'访客观察保存在此浏览器。';
      paint(notesFrom(owner?learners.get(noteKeys(subject).learner,[]):guestRecord().notes));
    }catch{status.textContent='当前浏览器无法读取观察记录。';}
  }
  byId('observation-form').addEventListener('submit',event=>{
    event.preventDefault();
    const text=input.value.trim();if(!text){input.focus();return;}
    try{
      if(!sameOwner()){status.textContent=switched;return;}
      const record=owner?null:guestRecord();
      const keys=noteKeys(subject);
      const note={day:new Date().toLocaleDateString('zh-CN'),text};
      if(picker.value)note.courseId=picker.value;
      const notes=notesFrom(owner?learners.get(keys.learner,[]):record.notes).concat(note);
      if(owner)learners.set(keys.learner,notes);
      else localStorage.setItem(keys.guest,JSON.stringify({...record,notes}));
      paint(notes);input.value='';status.textContent='观察已保存。';
    }catch{status.textContent='保存失败，请保留输入的文字。';}
  });
  window.addEventListener('pageshow',event=>{if(event.persisted && !learners.isTabOwner(owner?.id))location.reload();});

  // The English classroom uses history.back() for its return link. Switching
  // subjects must preserve both that history entry and any unfinished notes.
  const drafts=new Map();
  const tabs=document.querySelectorAll('.plan-subjects a');
  function selectSubject(key){
    if(key===subject)return;
    if(subject)drafts.set(subject,{text:input.value,course:picker.value});
    subject=key;
    if(key!=='english' && !plans[key])renderPlan(key);
    let label;
    for(const tab of tabs){
      const active=tab.hash==='#'+key;
      byId(tab.getAttribute('aria-controls')).hidden=!active;
      if(active){tab.setAttribute('aria-current','page');label=tab.textContent;}
      else tab.removeAttribute('aria-current');
    }
    document.title=label+'学习路线 · 家长小记';
    returnLink.href=plans[key]?.href || englishReturn.href;
    returnLink.textContent=plans[key]?'打开'+label+'课表':englishReturn.text;
    byId('observations-title').textContent=label+'家庭观察';
    picker.replaceChildren(new Option('请选择课程',''));
    for(const lesson of currentCourses()){
      const stage=key==='english'?(lesson.grade?lesson.grade+' 年级':lesson.stage || '幼儿园'):window.PrimaryFoundations.terms[lesson.term-1].label+'第 '+lesson.order+' 课';
      picker.append(new Option(stage+' · '+lesson.title,lesson.id));
    }
    picker.value=drafts.get(key)?.course || '';
    observationTips();
    input.value=drafts.get(key)?.text || '';
    status.textContent='';
    load();
  }
  for(const jump of document.querySelectorAll('.plan-subjects a, .plan-contents a')){
    jump.href=location.pathname+location.search+jump.hash;
    jump.addEventListener('click',event=>{
      if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
      event.preventDefault();
      history.replaceState(history.state,'',jump.href);
      selectSubject(subjectFrom(jump.hash));
      if(jump.closest('.plan-subjects'))return;
      const section=byId(jump.hash.slice(1));
      section.tabIndex=-1;section.focus({preventScroll:true});section.scrollIntoView();
    });
  }
  window.addEventListener('hashchange',()=>selectSubject(subjectFrom(location.hash)));
  selectSubject(subjectFrom(location.hash));
})();
