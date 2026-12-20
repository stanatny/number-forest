/* Glacier explorations and their end-of-lesson checks. */
(function (root) {
  'use strict';
  const main=document.getElementById('main');
  const lessons=root.AiLessons, learners=root.ForestLearners, connection=root.AiConnection;
  const progress=root.AiProgress.create(learners);
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid=()=>crypto.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const scenes={gloves:'clothes','gloves-covered':'clothes',cards:'evidence',shelter:'shelter',story:'red-hat-story',count:'fish-box','count-new':'fish-box',training:'example-learning',evidence:'evidence'};
  const directScenes={'closed-box':'assets/preschool/props/box.webp','gloves-new':'assets/preschool/props/mittens.webp',
    'ai-tool':'assets/ai/foundations/tool.webp',roles:'assets/ai/foundations/roles.webp',cooperate:'assets/ai/foundations/cooperate.webp',workshop:'assets/ai/foundations/workshop.webp'};
  const canvases=new Map();
  let pane='',course=null,record=null,draft={},teachingIndex=0,generation=0,speechEpoch=0,job=null,recorder=null,startingVoice=false,voiceMap=null;
  let voiceInputOwner=null;
  let sketchController=null,sketchEditorOpen=false;
  const sketchImages=new Map();
  let info='',error='',pendingReview=null,transcription=null,selectedCard=null,finishSummary=null,renderedPane='',activeAttempt=null;
  let directoryState={categoryId:'all',query:''},parentReturn='home',pendingLessonId=null,entryPending=false,connectionCheck=0;
  let parent={provider:'',models:[],model:'',draftId:null,tested:false,query:'',filter:'all',voiceEnabled:false};
  const action=(name,label,classes='',attrs='')=>'<button type="button" class="'+classes+'" data-ai-action="'+name+'" '+attrs+'>'+label+'</button>';
  const artPath=src=>root.AiArtwork?.[src] || src;
  const scenePath=key=>{if(directScenes[key])return artPath(directScenes[key]);if(!scenes[key])throw Error('这项活动的图片尚未登记。');return artPath('assets/ai/materials-'+scenes[key]+'.webp');};
  const stage=()=>record?.active?.stageSnapshots[record.active.stageIndex];
  const sketchEnabled=s=>s?.sketch?.enabled===true&&!!root.AiSketch;
  const hasSketch=s=>sketchEnabled(s)&&draft.drawingAttached===true&&root.AiSketch.hasInk(draft.drawing);
  const needsStageImage=s=>s?.requiresImage||hasSketch(s);
  const sketchKey=(drawing,id)=>[learners.current()?.id,course?.id,record?.active?.sessionId,id,root.AiSketch.fingerprint(drawing)].join('|');
  function cachedSketch(s){return hasSketch(s)?sketchImages.get(sketchKey(draft.drawing,s.id))?.image:null;}
  function exportSketch(drawing,id){
    const key=sketchKey(drawing,id);let item=sketchImages.get(key);
    if(!item){
      item={};sketchImages.set(key,item);
      item.promise=root.AiSketch.exportPNG(drawing).then(image=>{item.image=image;return image;}).catch(error=>{sketchImages.delete(key);throw error;});
      while(sketchImages.size>12)sketchImages.delete(sketchImages.keys().next().value);
    }
    return item.promise;
  }
  const buddy=()=>lessons.companions.find(b=>b.id===learners.get('ai.companion','xiaobei')) || lessons.companions[0];
  function announce(message){info=message;error='';}
  function fail(problem){error=problem?.message || String(problem);info='';render();}
  function save(){if(course && record?.active && pane!=='parent' && pane!=='learning-check')record=progress.saveDraft(course.id,draft);}
  function stopSpeech(){speechEpoch++;root.NumberForestSpeech.stop();}
  // A late permission or encoding result cannot release a newer recording's gate.
  function releaseVoiceInput(owner=voiceInputOwner){
    if(!owner||owner!==voiceInputOwner)return;
    voiceInputOwner=null;root.NumberForestAudio?.setInputActive?.(false);
  }
  function cancelWork(){
    if(activeAttempt && course && record?.active?.sessionId===activeAttempt.sessionId){
      try{record=progress.recordResult(course.id,{...activeAttempt,status:'cancelled',text:'',reviewed:false});}catch(_){/* A changed owner must not receive a late write. */}
    }
    activeAttempt=null;generation++;connectionCheck++;entryPending=false;speechEpoch++;startingVoice=false;job?.abort();job=null;recorder?.cancel();recorder=null;releaseVoiceInput();pendingReview=null;transcription=null;sketchController?.destroy();sketchController=null;sketchImages.clear();root.NumberForestSpeech.stop();
  }
  function clear(){info='';error='';}
  function refresh(){
    if(course)record=progress.load(course.id);
    const s=stage();draft=s?{...(record.active.drafts[s.id]||{})}:{};sketchEditorOpen=false;
    if(s?.invitationCard&&!draft.choiceId){
      const {reply,decision}=invitationMaterials(s);
      draft.choiceId=decision?.route==='accept'&&canCopyInvitation(reply)?'reply':'cards';
      draft.text=draft.choiceId==='reply'?reply.text:'';
    }
  }
  function art(key,alt='',classes=''){
    if(key==='count'||key==='count-new')return '<div class="ai-illustration '+classes+'"><canvas class="ai-count-canvas" data-ai-count-scene="'+key+'" width="900" height="430" role="img" aria-label="'+esc(key==='count'?'可以逐条点数的鱼':'换一组可以逐只点数的杯子')+'"></canvas></div>';
    const covered=key==='gloves-covered';
    return '<div class="ai-illustration '+classes+(covered?' ai-covered':'')+(key==='closed-box'?' ai-closed-box':'')+'"><img src="'+scenePath(key)+'" alt="'+esc(alt)+'"'+(covered?' data-ai-coverable="true"':'')+'>'+
      (covered?'<span class="ai-paper-cover" aria-label="图的一部分被纸片遮住"></span>':'')+'</div>';
  }
  function messages(){return (error?'<p class="ai-error" role="alert">'+esc(error)+'</p>':'')+(info?'<p class="ai-notice" role="status">'+esc(info)+'</p>':'');}
  function top(title,eyebrow='冰川 AI 探索',{showParent=true}={}){
    const active=record?.active,check=active?.learningCheck;
    let added='';
    if(active&&course?.learningCheck){
      if(!check)added='随堂小测';
      else if(!check.application&&course.learningCheck.application)added='AI 表达题';
      else if(!check.bridge&&course.learningCheck.bridge)added='用本轮作品做的小测';
      else if(!check.method&&course.learningCheck.method)added='方法示范和动手练习';
      else if(course.learningCheck.extraApplications&&!check.extraApplications)added='活动和课末加练';
      else if(course.learningCheck.guide&&!check.guide)added='动手任务和新挑战';
      else if(course.learningCheck.bridge?.mode==='invitation-card'&&check.bridge?.mode!=='invitation-card')added='邀请卡和补邀请练习';
    }
    const message=added?'本轮保留原来的活动。想试试新加的'+added+'，可以':
      course?.contentVersion>active?.contentVersion&&course.stages.some(s=>s.expressionInput)?
        '正在继续原来的轮次，原题和记录会保留。想使用新画板和表达练习，可以':'';
    return '<div class="ai-top"><div><p class="ai-eyebrow">'+esc(eyebrow)+'</p><h1>'+esc(title)+'</h1></div><div class="ai-top-actions">'+
      action('home','选一节课','ai-secondary')+(showParent?action('parent','家长连接 AI','ai-secondary'):'')+'</div></div>'+
      (message?'<aside class="ai-notice">'+message+action('restart','保留原轮次，重新探索','ai-secondary')+'</aside>':'');
  }
  function companionMarkup(){
    const b=buddy();
    return '<aside class="ai-companion"><button type="button" data-ai-action="listen" aria-label="听'+b.name+'读说明"><img src="'+artPath('assets/ai/'+b.id+'.webp')+'" alt="'+b.name+'，'+(b.id==='xiaobei'?'北极熊男孩':'北极狐女孩')+'"><span>听'+b.name+'说</span></button><p>'+esc(b.name)+'陪你观察。想法由你决定。</p><details class="ai-companion-switch"><summary>换伙伴</summary><div>'+lessons.companions.map(b=>action('buddy',esc(b.name),'ai-buddy-mini','data-ai-buddy="'+b.id+'" aria-pressed="'+(b.id===buddy().id)+'"')).join('')+'</div></details></aside>';
  }
  async function voiceIndex(){
    if(!voiceMap){
      const url='assets/ai/voice-index.json?v='+(root.NumberForestCache?.version || '0.14.0-preview.51');
      voiceMap=fetch(url,{cache:'no-cache'}).then(response=>response.json()).catch(error=>{voiceMap=null;throw error;});
    }
    return voiceMap;
  }
  async function listen(key,speakerId){
    if(startingVoice||recorder||voiceInputOwner)return;
    const epoch=++speechEpoch,b=lessons.companions.find(b=>b.id===speakerId)||buddy(),s=stage();
    const name=(key&&key===course?.id?course.voiceIntroKey||key:key) || (pane==='finished'?'finish':pane==='teaching'?course.teaching[teachingIndex].voiceKey || course.id+':teach:'+teachingIndex:s?.voiceKey || s?.evidence?.voiceKey || s?.brief?.voiceKey || s?.id || course?.id || 'welcome');
    let voices;
    try{voices=await voiceIndex();}catch(_){if(epoch===speechEpoch&&pane){announce('暂时没能准备好声音，可以重听，或请家长读一读。');render();}return;}
    if(epoch!==speechEpoch||!pane)return;
    const clips=voices[b.id] || {};
    const path=clips[name] || (!key&&name===s?.id?clips[course.id+':'+s.id]:undefined);
    if(!path){announce('这段说明暂时没有声音，请家长陪着读一读。');render();return;}
    let played;
    // Like the other worlds, instructions and tapped picture labels are separate.
    // Reading every choice makes a short instruction into an unsolicited list.
    try{played=await root.NumberForestSpeech.playClips([{url:path,playbackRate:0.9,channel:'ai:'+b.id}]);}
    catch(_){played=false;}
    if(epoch===speechEpoch&&pane&&!played){announce('这次声音没有播放，保留了重听入口。');render();}
  }
  async function playLearningClip(url,channel){
    if(!url)return;
    stopSpeech();const stamp=speechEpoch;
    const played=await root.NumberForestSpeech.playClips([{url,channel}]).catch(()=>false);
    if(!played&&stamp===speechEpoch){announce('这次声音没有播放。可以点一下重听，或请家人读一读。');render();}
  }
  function groups({categoryId='all',query=''}={}){
    const words=query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
    return lessons.categories.filter(c=>categoryId==='all'||c.id===categoryId).map((c,index)=>({category:{...c,mark:String(index+1)},
      chapters:lessons.list().filter(l=>l.categoryId===c.id&&words.every(w=>[l.title,l.subtitle,...l.keywords].join(' ').toLowerCase().includes(w)))})).filter(g=>g.chapters.length);
  }
  function home(){
    if(course)save();cancelWork();progress.leave();course=null;record=null;draft={};pendingLessonId=null;entryPending=false;pane='home';clear();render();
    connection.status().then(()=>{if(pane==='home')updateConnectionLabel();});
  }
  const connected=status=>!!(status.available&&status.config?.provider&&status.config?.model&&status.config?.capabilities?.text);
  const needsVision=()=>!!lessons.get(pendingLessonId||course?.id)?.stages.some(s=>s.requiresImage)||((!pendingLessonId||pendingLessonId===course?.id)&&hasSketch(stage()));
  const officialPages=()=>root.location?.protocol==='https:'&&root.location?.hostname==='stanatny.github.io'&&/^\/number-forest(?:\/|$)/.test(root.location?.pathname||'');
  const experienceEntry=()=>'<a class="ai-primary" href="https://ai-preview.stanatbj.cn/" target="_blank" rel="noopener noreferrer">打开可连接的 AI 体验站</a>';
  function unavailableHelp(){
    if(officialPages())return '<h2>请到 AI 体验站继续</h2><p>这个 GitHub Pages 地址提供课程目录，暂时没有可连接的家庭 AI 服务。</p>'+experienceEntry()+
      '<p>体验站目前是一个独立站点，请先选择或创建学习者，再在体验站填写自己的 API Key。</p><p class="ai-small">两个网址的学习记录分别保存，不会自动转移；这个链接不会携带 Key 或课程草稿。</p>';
    return '<h2>家庭 AI 服务暂不可用</h2><p>当前地址暂时无法连接 AI。请家长联系管理员确认家庭 AI 服务已启动，或稍后重新检查；当前网址的学习记录会保留。</p>';
  }
  function homeEntryActions(status){
    if(!status.available)return officialPages()?experienceEntry():action('parent','查看连接说明','ai-secondary');
    return action('start-first',connected(status)?'开始探索 →':'连接 AI 后开始 →','ai-primary')+action('parent','家长设置','ai-secondary');
  }
  function connectionGate(){
    const status=connection.snapshot();if(connected(status))return '';
    if(!status.available)return '<section class="ai-connection-gate" aria-label="选择可用的 AI 入口"><div class="ai-connection-art"><img src="'+artPath('assets/ai/xiaobei.webp')+'" alt="小北陪家长选择可用入口"></div><div class="ai-connection-copy">'+unavailableHelp()+'</div></section>';
    return '<section class="ai-connection-gate" aria-label="开始课程前的家长准备"><div class="ai-connection-art"><img src="'+artPath('assets/ai/xiaobei.webp')+'" alt="小北邀请家长一起准备 AI 连接"></div><div class="ai-connection-copy"><p class="ai-eyebrow">开始前 · 家长准备</p><h2>先连接 AI，再一起探索</h2><p>这些课程会实际请 AI 看图、接话和一起创作。'+(status.invitationAvailable?'家长可以输入邀请码，连接免费的体验模型；也可以使用自己的 API Key。':'请家长先填写自己的 API Key，选好模型并测试，之后就能开始上课。')+'</p>'+(status.invitationAvailable?'':'<ol class="ai-connection-steps"><li>选择服务</li><li>填写 Key</li><li>选模型并测试</li></ol>')+action('parent','家长连接 AI →','ai-primary')+'</div></section>';
  }
  function updateConnectionLabel(){
    const node=main.querySelector('[data-ai-connection-label]'),status=connection.snapshot();
    if(node)node.textContent=entryPending?'正在检查 AI 连接…':connected(status)?'已连接 '+(status.config.provider==='deepseek'?'DeepSeek':'OpenRouter')+' · '+status.config.model:
      status.available?'开始课程前，需要家长完成 AI 连接。':'此地址暂时无法连接家庭 AI 服务，请查看下方入口。';
    const entries=main.querySelector('[data-ai-entry-actions]');if(entries)entries.innerHTML=homeEntryActions(status);
    const start=main.querySelector('[data-ai-action="start-first"]');if(start){start.textContent=entryPending?'正在检查连接…':connected(status)?'开始探索 →':'连接 AI 后开始 →';start.disabled=entryPending;}
    const gate=main.querySelector('[data-ai-connection-region]');if(gate)gate.innerHTML=connectionGate();
  }
  function renderHome(){
    const b=buddy();
    const materials=root.ParkDownloads?.supported
      ? '点「下载素材」可以提前保存插画和录音。上课仍需联网，请家长先连接 AI。'
      : '开课前请家长连接 AI。';
    const cards=lessons.companions.map(v=>({...v,portrait:artPath('assets/ai/'+v.id+'.webp'),fallback:artPath('assets/ai/'+v.id+'.webp')}));
    main.innerHTML='<section class="ai-world">'+root.ParkAtlas.hero({subject:'AI 通识 · 幼小衔接',title:'冰川 AI 探索',description:'先自己试一试，再请工具帮忙。看见结果后，一起找依据、改想法。',
      actions:'<div data-ai-entry-actions>'+homeEntryActions(connection.snapshot())+'</div><p data-ai-connection-label></p>',
      scene:'<img class="ai-world-scene" src="'+artPath('assets/ai/scene.webp')+'" alt="冰川上的学习营地和图卡工作站。">',
      companion:'<img class="ai-hero-buddy" src="'+artPath('assets/ai/'+b.id+'.webp')+'" alt="">'})+
      '<div data-ai-connection-region>'+connectionGate()+'</div>'+root.ParkAtlas.buddyShelf(root.ParkAtlas.buddyCards(cards,b.id,false),false)+'<section class="ai-course-section"><h2>选一节课</h2><p>认识 AI、人来做主、学会协作，再创造自己的作品。每节约 15–20 分钟，教学可以跳过。'+materials+'</p><div id="ai-directory"></div></section>'+legacyRecords()+'</section>';
    root.ParkDirectory.mount(main.querySelector('#ai-directory'),{subject:'ai',groups,state:directoryState,placeholder:'试试「看图」「分类」或「故事」',
      renderCard:l=>{const summary=progress.summary(l.id);return root.ParkAtlas.course({classes:'ai-course',attributes:'data-ai-course="'+l.id+'"',
        art:'<img src="'+artPath(l.coverArt||'assets/ai/covers/'+l.id+'.webp')+'" alt="" loading="lazy">',title:l.order+'. '+l.title,description:l.subtitle,
        detail:l.duration+' · '+l.stages.filter(s=>s.type==='live'&&!s.optional).length+' 次必要互动',status:summary.completedRounds?(summary.lastStarResult?(summary.lastStarResult.passed?'本轮通过':'本轮待练')+' · 最佳 '+summary.bestStars+' 星':'已完成探索 · '+checkLabels[summary.checkOutcome])+(summary.applicationVerdict==='revise'?' · 表达题可再补充':'')+(summary.liveCompleted<summary.expectedLive?' · 可再做真实实验':''):''});}});
    updateConnectionLabel();
  }
  function legacyRecords(){
    if(lessons.list().every(c=>c.legacy))return '';
    const rows=(lessons.legacy?.()||[]).map(c=>({course:c,summary:progress.summary(c.id)})).filter(r=>r.summary.completedRounds||r.summary.activeStageIndex!==null);
    if(!rows.length)return '';
    return '<details class="ai-legacy-records"><summary>旧版探索记录与续课（'+rows.length+' 门）</summary><p>原来的进度与徽章仍保留。新版有新的学习目标，已学状态分别记录。</p><div>'+rows.map(({course:c,summary:s})=>action('legacy-open','旧版 · '+esc(c.title)+' · '+(s.activeStageIndex!==null?'继续原来的探索':'已完成 '+s.completedRounds+' 轮'),'ai-secondary','data-ai-legacy-course="'+c.id+'"')).join('')+'</div></details>';
  }
  async function requireConnection(){
    if(entryPending)return false;
    const token=generation,check=++connectionCheck,owner=learners.current()?.id;entryPending=true;
    if(pane==='home')updateConnectionLabel();
    try{
      const status=await connection.status();
      if(token!==generation||owner!==learners.current()?.id)return false;
      const mandatoryVision=!!lessons.get(pendingLessonId||course?.id)?.stages.some(s=>s.requiresImage);
      // Optional drawing must not trap a text-only family in setup: they can
      // return to the task and explicitly remove the attachment instead.
      if(connected(status)&&(!mandatoryVision||status.config.capabilities.image))return true;
      const vision=connected(status)&&mandatoryVision;
      openParent();if(status.available)announce(vision?'这节课需要请 AI 看图。请选择并测试支持图片的模型，再开始课程。':status.invitationAvailable?'请家长输入邀请码，或连接自己的 API Key，再开始这节课。':'请家长完成 Key、模型选择和连接测试，再开始这节课。');render();return false;
    }finally{if(check===connectionCheck){entryPending=false;if(pane==='home')updateConnectionLabel();}}
  }
  async function openLesson(id){
    try{
      if(!lessons.get(id))throw Error('找不到这节冰川课。');
      if(course)save();cancelWork();entryPending=false;clear();pendingLessonId=id;
      if(!pane){pane='home';render();}
      if(!await requireConnection())return;
      const resumePane=course?.id===id&&pane==='parent'?parentReturn:null;
      course=lessons.get(id);record=progress.start(id,{requireLive:true});refresh();pendingLessonId=null;
      if(record.active.learningCheck && Number.isInteger(record.active.checkIndex))pane='learning-check';
      else pane=['intro','teaching','activity'].includes(resumePane)?resumePane:record.active.stageIndex || Object.keys(record.active.drafts).length?'activity':'intro';
      render();
    }catch(problem){fail(problem);}
  }
  function goalVoice(round){
    const current=course?.learningCheck;
    const saved=round?.learningCheck;
    if(current?.goal===saved?.goal)return current?.goalVoicePath;
    const earlier=lessons.assessmentFor?.(course?.id,'application');
    return earlier&&earlier.goal===saved?.goal?'assets/ai/learning-checks/'+course.id+'-goal.mp3':null;
  }
  function goalReader(round,label){
    return goalVoice(round)?action('read-goal',label,'ai-secondary','data-ai-round="'+esc(round.sessionId)+'"'):'';
  }
  function practiceGuide(check){
    const guide=check?.guide;
    if(!guide)return '';
    return '<section class="ai-practice-guide"><h2>这节课怎么做？</h2><ol>'+
      [guide.method,guide.tryIt,guide.check].map(line=>'<li>'+esc(line)+'</li>').join('')+
      '</ol>'+(guide.voicePath?action('read-practice-guide','听一听做法','ai-secondary'):'')+'</section>';
  }
  function renderIntro(){
    const check=record.active.learningCheck;
    const previous=record.history.at(-1);
    const review=previous?'<details class="ai-parent-goal"><summary>上次探索的回顾</summary>'+roundStars(previous.starResult)+checkReview(previous,progress.summary(course.id).checkOutcome)+'</details>':'';
    const goal=check?'<section class="ai-learning-goal"><h2>这节课学什么？</h2><p>'+esc(check.goal)+'</p>'+goalReader(record.active,'听今天的目标')+'<small>动手以后，换个例子自己试一试。</small></section>':'';
    main.innerHTML='<section class="ai-world">'+top(course.title,'第 '+course.order+' 课 · '+course.duration)+
      '<div class="ai-spread">'+art(course.stages[0].scene,course.subtitle)+'<div class="ai-story-panel">'+goal+(course.mission?'<h2>这次的小任务</h2><div class="ai-mission-intro"><p>'+esc(typeof course.mission==='string'?course.mission:course.mission.title)+'</p>'+(course.artifact?'<small>完成后：'+esc(course.artifact)+'</small>':'')+'</div><details class="ai-parent-goal"><summary>给家长的学习目标</summary><p>'+esc(course.goal)+'</p></details>':'<h2>这次要发现什么？</h2><p>'+esc(course.goal)+'</p><p>先看一小段教学，再用图卡和手边物品试一试。模型的回答需要一起核对。</p>')+practiceGuide(check)+(record.active.assessmentMode==='first-submissions'?'<p class="ai-small">课末有 1 道选择题和 3 道表达题。首答达标 2 题得一星、3 题得两星、4 题得三星。表达题以 AI 第一次明确的反馈为准。</p>':'')+action('teach','看看教学','ai-primary')+
      action('begin','跳过教学，直接动手','ai-secondary')+review+'</div></div>'+historyTrail()+messages()+'</section>';
  }
  function pageMethod(){
    const round=record?.active;
    const saved=round?.learningCheck?.method;
    if(!saved)return;
    // A scene-bound demonstration accompanies the displayed course art.
    // Saved questions, answers and attempts still belong to their original round.
    const current=course.learningCheck?.method;
    const m=current?.scene?current:saved;
    if(pane==='teaching' && teachingIndex===course.teaching.length-1){
      const page=course.teaching[teachingIndex];
      if(!m.scene || m.scene===(page.visual || course.stages[0].scene))return m;
    }
    if(pane==='activity'){
      const first=m.scene?round.stageSnapshots.findIndex(s=>s.scene===m.scene):0;
      if(round.stageIndex===first)return m;
    }
  }
  function methodExample(expanded){
    const m=pageMethod();
    if(!m)return '';
    const listen=m.voicePath?action('read-method','听这个例子','ai-secondary'):'';
    return '<details class="ai-method-example"'+(expanded?' open':'')+'><summary>看一个做法</summary>'+
      '<div class="ai-worked-example"><p>'+esc(m.example)+'</p><blockquote>'+esc(m.action)+'</blockquote>'+
      '<p>'+esc(m.effect)+'</p><p class="ai-takeaway">'+esc(m.takeaway)+'</p>'+listen+'</div></details>';
  }
  function renderTeaching(){
    const t=course.teaching[teachingIndex];
    main.innerHTML='<section class="ai-world">'+top(course.title,'教学 '+(teachingIndex+1)+' / '+course.teaching.length)+
      '<div class="ai-spread">'+art(t.visual || course.stages[0].scene,t.imageAlt || t.title)+'<div class="ai-story-panel"><h2>'+esc(t.title)+'</h2><p>'+esc(t.text)+'</p>'+conceptDiagram(t)+action('listen','听说明','ai-secondary')+
      methodExample(true)+action('teach-next',teachingIndex===course.teaching.length-1?'开始动手 →':'下一幅 →','ai-primary')+action('begin','跳过教学','ai-secondary')+'</div></div>'+messages()+'</section>';
  }
  function conceptDiagram(t){
    if(!Array.isArray(t.conceptDiagram)||!t.conceptDiagram.length)return '';
    if(t.conceptDiagramType==='training-use')return '<div class="ai-training-use"><section><h3>制作工具时</h3><p>'+esc(t.conceptDiagram[0])+' → '+esc(t.conceptDiagram[1])+'</p></section><section><h3>今天使用时</h3><p>发出任务 → 本次回应 → 人来核对</p><small>'+esc(t.conceptDiagram[2])+'，不是重新训练工具。</small></section></div>';
    const kind=['flow','family'].includes(t.conceptDiagramType)?t.conceptDiagramType:'parallel';
    if(kind==='family')return '<div class="ai-tool-family" aria-label="人工智能与大模型的关系"><div><strong>'+esc(t.conceptDiagram[0])+'</strong><p>'+esc(t.conceptDiagram[1])+'</p></div><p class="ai-input-response">'+esc(t.conceptDiagram[2])+'</p></div>';
    return '<ol class="ai-concept-diagram ai-concept-'+kind+'" aria-label="'+esc(t.title)+'的图解">'+t.conceptDiagram.map((point,index)=>'<li><span aria-hidden="true">'+(kind==='flow'?index+1:'•')+'</span><strong>'+esc(typeof point==='string'?point:point.label||point.text)+'</strong></li>').join('')+'</ol>';
  }
  function historyTrail(){
    if(!course.historyTrail)return '';
    return '<section class="ai-history-trail" aria-label="人工智能本领的小小发展故事"><h2>本领是怎样慢慢丰富的？</h2><div>'+course.historyTrail.map(point=>'<figure><img src="'+artPath(point.image)+'" alt=""><figcaption>'+esc(point.label)+'</figcaption></figure>').join('')+'</div><p>这是几种办法的小故事。它们今天仍可以一起使用，并不是新办法把旧办法全换掉。</p></section>';
  }
  function currentResult(){
    const result=record?.active?.results?.[stage()?.id];if(!result)return null;
    return [...(result.live||[]),...(result.rehearsal||[]),...(result.replay||[])].filter(r=>r.status==='received'&&r.reviewed).sort((a,b)=>b.recordedAt-a.recordedAt)[0] || null;
  }
  function pictureFor(item,s,courseId=course?.id){
    if(item.image)return artPath(item.image);
    const key=item.id || '';
    if(s.id==='ai-12-stage-1')return key==='story'?scenePath('story'):key==='invite'?'assets/preschool/reading/zh08-envelope.webp':scenePath('training');
    if(courseId==='ai-11'&&['a','b','c'].includes(key))return artPath('assets/ai/materials-friend-'+key+'.webp');
    const precise={paper:'paper',blocks:'blocks','ice-house':'ice-house',where:'ice-house',seal:'seal',who:'seal',what:'red-hat'};
    if(precise[key])return key==='what'?'assets/preschool/bay-actions/red-hat.webp':artPath('assets/ai/'+precise[key]+'.webp');
    if(key.includes('glove'))return 'assets/preschool/bay-cards/glove.webp';
    if(/boot|shoe/.test(key))return 'assets/preschool/props/boots.webp';
    if(/hat/.test(key))return 'assets/preschool/bay-actions/red-hat.webp';
    if(/box/.test(key))return 'assets/preschool/props/box.webp';
    if(/fish/.test(key))return 'assets/preschool/oasis-cards/fish.webp';
    if(/look|find|check/.test(key))return scenePath('evidence');
    if(/story|seal/.test(key))return scenePath('story');
    return scenePath(s.scene);
  }
  function tile(item,s,selected=false,attribute='data-ai-item'){
    const picture=item.focus?'<span class="ai-part-image" data-focus="'+esc(item.focus)+'" style="background-image:url(\''+esc(artPath(item.image))+'\')" role="img" aria-label="'+esc(item.label)+'的标注图"></span>':'<img src="'+esc(pictureFor(item,s))+'" alt="" loading="eager">';
    return '<button type="button" class="ai-tile" '+attribute+'="'+esc(item.id)+'" aria-pressed="'+selected+'">'+picture+'<span>'+esc(item.label)+'</span>'+(selected?'<b class="ai-tile-check" aria-hidden="true">✓</b>':'')+'</button>';
  }
  const needsCount=s=>s.id==='ai-08-stage-6'||s.id==='ai-09-stage-1';
  function countLayout(key){
    const n=key==='count'?3:4,size=key==='count'?260:205;
    return Array.from({length:n},(_,i)=>({x:(900-n*size)/(n+1)*(i+1)+i*size,y:(430-size)/2,size}));
  }
  function reviewedReply(stageId){
    return [...(record.active.results[stageId]?.live||[])].filter(r=>r.status==='received'&&r.reviewed).sort((a,b)=>b.recordedAt-a.recordedAt)[0];
  }
  function evidenceControls(s){
    const kind=s.evidence.kind,selected=draft.selectedIds||[],reply=reviewedReply(s.evidence.sourceStage),mine=record.active.drafts['ai-09-stage-1']?.value;
    const route=['先看图','问 AI','再核对'];
    const scene=kind==='hidden'?art('closed-box','课程图片：盒子关着，看不到里面'):
      '<div class="ai-evidence-board"><canvas class="ai-count-canvas" data-ai-count-scene="count" width="900" height="430" role="img" aria-label="用于自己观察和请 AI 核对的同一张鱼图"></canvas>'+s.items.map((item,i)=>{
        const p=countLayout('count')[i];
        return '<button type="button" class="ai-evidence-fish" data-ai-item="'+item.id+'" aria-label="'+(selected.includes(item.id)?'取消这条鱼的观察标记':'标记这条鱼')+'" aria-pressed="'+selected.includes(item.id)+'" style="left:'+p.x/9+'%;top:'+p.y/4.3+'%;width:'+p.size/9+'%;height:'+p.size/4.3+'%"><span aria-hidden="true">已指过</span></button>';
      }).join('')+'</div>';
    const observations=kind==='observe'?'<h3>我的观察记录</h3><p>点鱼可做标记，再点可取消。</p><div class="ai-evidence-quantities" aria-label="我数到的数量">'+Array.from({length:6},(_,i)=>'<button type="button" data-ai-quantity="'+(i+1)+'" aria-pressed="'+(draft.value===String(i+1))+'">'+(i+1)+'</button>').join('')+'</div><p class="ai-evidence-summary">'+(draft.value?'我先记下：'+esc(draft.value)+' 条鱼。':'选一个数量，留下你的观察。')+'</p><details class="ai-small"><summary>给家长的说明</summary><p>这份记录不会发给 AI，先保留孩子自己的想法，稍后一起核对。数量材料只是便于孩子亲自验证，本课不按数数成绩评价。</p></details>':
      '<div class="ai-evidence-replies">'+(kind==='compare'?'<section><h3>我刚才的观察</h3><p>'+(/^[1-6]$/.test(mine)?esc(mine)+' 条鱼':'还没有数量记录')+'</p></section>':'<section><h3>图片提供的线索</h3><p>盒子是关着的，图里看不到里面。</p></section>')+'<section><h3>AI 这次的回答</h3><blockquote>'+esc(reply?.text||'先完成前一步，和家长一起核对这次真实回应。')+'</blockquote></section></div>'+
      '<p class="ai-step-help">'+(kind==='compare'?'可以点鱼留下核对标记，再选你的发现。':'回答里有图上看不到的数量吗？请指着图说一说。')+'</p><div class="ai-evidence-comparisons">'+(kind==='compare'?s.evidence.comparisons:s.choices).map(item=>'<button type="button" '+(kind==='compare'?'data-ai-comparison':'data-ai-item')+'="'+item.id+'" aria-pressed="'+(kind==='compare'?draft.choiceId===item.id:selected.includes(item.id))+'">'+esc(item.label)+'</button>').join('')+'</div><p class="ai-small">'+(kind==='compare'?'一样也要找依据；不一样，可以重新数或请家人一起查。这里不由 AI 给你判对错。':'没有线索时可以说“还不能确定”，先想办法看见里面，再判断。')+'</p>';
    return '<section class="ai-evidence-task" aria-label="用图片核对 AI 的小实验"><p class="ai-experiment-purpose">小小核对员：回到图里检查 AI。</p><ol class="ai-evidence-route">'+route.map((label,i)=>'<li '+(i===(kind==='observe'?0:2)?'aria-current="step"':'')+'><span>'+(i+1)+'</span>'+label+'</li>').join('')+'</ol><div class="ai-evidence-workspace"><div class="ai-evidence-scene"><p class="ai-evidence-caption">'+(kind==='hidden'?'换个实验：关着的盒子':'同一张图：先观察，再请 AI 看')+'</p>'+scene+'</div><aside class="ai-evidence-record">'+observations+'</aside></div></section>';
  }
  function materialSummary(id){
    const source=record.active.stageSnapshots.find(s=>s.id===id),saved=root.AiRequests.planAnswer(source,record.active.drafts[id]);
    if(!source)return '';
    const items=[...(source.choices||[]),...(source.items||[]),...(source.responseOptions||[])];
    const ids=source.type==='reflect'&&saved.choiceId?[saved.choiceId]:saved.selectedIds||[];
    const labels=source.requireOwnWords?[]:ids.map(key=>items.find(v=>v.id===key)).filter(Boolean).map(v=>v.requestText||v.label);
    return [...labels,saved.text?.trim()].filter(Boolean).join('；');
  }
  function decisionChoice(s){
    return s.decisionLoop&&s.choices.find(item=>(draft.selectedIds||[]).includes(item.id));
  }
  function decisionMaterials(s){
    const loop=s.decisionLoop;
    if(!loop)return '';
    const approved=id=>(record.active.results[id]?.live||[]).filter(r=>r.reviewed&&r.status==='received');
    const original=approved(loop.sourceStageId)[0];
    const latest=(loop.revisionStageId&&approved(loop.revisionStageId).at(-1))||approved(loop.sourceStageId).at(-1);
    function replyCard(reply,heading){
      return '<section class="ai-reviewed-material"><h3>'+heading+'</h3>'+drawingResult(reply)+'<blockquote>'+esc(reply.text)+'</blockquote>'+
        (reply.confirmedText?'<details><summary>回看当时发给 AI 的话</summary><p>'+esc(reply.confirmedText)+'</p></details>':'')+'</section>';
    }
    if(!original)return '<p>先和家人一起核对本轮回应，再回来比较。</p>';
    return '<div class="ai-decision-materials" tabindex="-1" aria-label="回看我和 AI 的对话">'+replyCard(original,latest===original?'AI 刚才怎么说':'AI 最初怎么说')+
      (latest!==original?replyCard(latest,'改过以后，AI 怎么说'):'')+'</div>';
  }
  function decisionControls(s){
    const route=decisionChoice(s)?.route;
    if(!route||route==='accept')return '';
    const attempts=Object.values(record.active.results).reduce((n,bucket)=>n+(bucket.live||[]).length,0);
    return '<section class="ai-own-material" data-ai-decision="'+route+'" tabindex="-1"><h3>'+(route==='reflect'?'再看一眼，哪一点让你拿不准？':'你想保留什么，改哪里？')+'</h3><p>'+
      (route==='reflect'?'和家人再读上面的原话。想好后可以重新选，也可以留下自己的办法。':'把你的办法讲给家人听。也可以写下来，或用输入法说出来。')+'</p>'+
      (route==='reflect'?action('decision-reread','再看刚才的回应','ai-secondary'):'')+
      '<label for="ai-decision-note">我的想法</label><textarea id="ai-decision-note" maxlength="700" rows="2">'+esc(draft.reason||'')+'</textarea>'+
      '<div class="ai-live-actions">'+action('decision-own',draft.reason?.trim()?'就用我写的办法，继续 →':'我已讲给家人听，就用我的办法 →','ai-primary')+
      (attempts<course.maxCalls?action('decision-revise','换个说法，再请 AI 试试','ai-secondary'):'<p class="ai-small">本轮提问次数已用完。你还可以用自己的办法，或重新选上面的回应。</p>')+'</div></section>';
  }
  function planInput(s,previous){
    const answer=root.AiRequests.planAnswer(s,draft),words=answer.planMode==='words';
    const onlyWords=s.planEntry==='own-words';
    const context=previous.length?'<section class="ai-own-material"><h3>我原来想做的事</h3>'+
      previous.map(value=>'<p>'+esc(value)+'</p>').join('')+'</section>':'';
    const choices=words?'':'<div class="ai-plan-choices">'+s.choices.map(item=>tile(item,s,answer.selectedIds.includes(item.id))).join('')+'</div>';
    const entry=words?'<label for="ai-reflection">'+esc(s.reflectionPrompt||'我自己的想法')+'</label>'+
      '<textarea id="ai-reflection" maxlength="700" rows="2">'+esc(answer.text)+'</textarea><small>可以口述，请家人照原话记。</small>':'';
    const change=onlyWords?'':action(words?'plan-cards':'plan-words',words?'改用图卡':s.customPrompt||'我想自己说一个','ai-secondary');
    const hints=onlyWords?'<details class="ai-input-help"><summary>想不出来时看个提示</summary><ul>'+
      s.choices.map(item=>'<li>'+esc(item.label)+'</li>').join('')+'</ul></details>':'';
    const selected=words?'':planSummary(s);
    return '<section class="ai-plan">'+context+choices+entry+hints+change+
      (selected?'<p class="ai-plan-summary" aria-live="polite">'+esc(selected)+'</p>':'')+'</section>';
  }
  function planControls(s){
    const chosen=draft.selectedIds||[],items=s.choices||[];
    const previous=(s.contextPlanIds||[]).map(id=>materialSummary(id)).filter(Boolean);
    if(s.planEntry)return planInput(s,previous);
    return '<section class="ai-plan">'+decisionMaterials(s)+(previous.length?'<div class="ai-own-material"><h3>我原来想做的事</h3>'+previous.map(value=>'<p>'+esc(value)+'</p>').join('')+'</div>':'')+'<p class="ai-step-help">'+esc(s.decisionLoop?'看过这个建议了，你想怎么做？':s.selectionHelp||(s.maxSelections>1?'点一两张卡，也可以提出自己的想法。':'选一张作为起点，也可以说自己的想法。'))+'</p><div class="ai-plan-choices">'+items.map(item=>tile(item,s,chosen.includes(item.id))).join('')+'</div>'+
      (s.allowCustom&&!s.decisionLoop?'<details class="ai-plan-note" '+(s.requireOwnWords||draft.text?.trim()?'open':'')+'><summary>'+esc(s.customPrompt||'我有自己的想法')+'</summary><label for="ai-reflection">'+esc(s.reflectionPrompt||'请家人帮忙记下你的原意，也可以用语音输入法')+'</label><textarea id="ai-reflection" maxlength="700" rows="2">'+esc(draft.text||'')+'</textarea>'+(s.requireOwnWords?'<p class="ai-small">图卡帮你想，接下来要留下你自己的说法；可以分几句说，请家人原样记录。</p>':'')+'</details>':'')+
      decisionControls(s)+(s.decisionLoop?'':'<p class="ai-plan-summary" data-ai-plan-summary aria-live="polite">'+esc(planSummary(s))+'</p>')+'</section>';
  }
  function planSummary(s){
    if(s.planEntry){
      const answer=root.AiRequests.planAnswer(s,draft);
      if(answer.planMode==='words')return answer.text;
      const labels=s.choices.filter(item=>answer.selectedIds.includes(item.id)).map(item=>item.label);
      return labels.length?(s.localOnly?'我的观察：':'我选好了：')+labels.join('、'):'';
    }
    if(s.requireOwnWords)return draft.text?.trim()||'先留下自己的说法，图卡只帮你想。';return [...(s.choices||[]).filter(item=>(draft.selectedIds||[]).includes(item.id)).map(item=>item.requestText||item.label),draft.text?.trim()].filter(Boolean).join('；')||'想好后，留下你的选择。';}
  function followUpChoice(s){
    if(s.type==='review')return s.choices?.find(item=>item.followUpPrompt&&draft.selectedIds?.includes(item.id));
    if(s.type==='reflect')return s.responseOptions?.find(item=>item.followUpPrompt&&draft.choiceId===item.id);
  }
  function followUpControls(s){
    const item=followUpChoice(s);if(!item)return '';
    const trial=s.type==='reflect';
    return '<section class="ai-own-material" tabindex="-1" data-ai-follow-up><h3>'+ (trial?'想现在试一次吗？':'和家人一起看看')+'</h3><p>'+esc(item.followUpPrompt)+'</p><div class="ai-live-actions">'+
      (trial?action('try-activity','我现在试试','ai-primary'):'')+
      action('confirm-follow-up',trial?'记录还没试，继续 →':'我们看过了，继续 →',trial?'ai-secondary':'ai-primary')+'</div></section>';
  }
  function roundMessages(s){
    const result=reviewedReply(s.sourceStageIds[0]);
    if(result?.sessionId!==record.active.sessionId||!result?.text)return null;
    const words=result.childRequestExcerpt||materialSummary(s.compareDraftStageIds[0])||result.confirmedText;
    return words?{words,reply:result.text}:null;
  }
  function matchReplyControls(s){
    const pair=roundMessages(s);
    if(!pair)return '<p>先请家人和你核对这一轮发出的请求和收到的回应。</p>';
    const correct=draft.choiceId==='reply',picked=correct||draft.choiceId==='words';
    const id=record.active.sessionId,order=id.charCodeAt(id.length-1)%2?['words','reply']:['reply','words'];
    const buttons=order.map(key=>{
      const label=key==='reply'?'AI 回给我的':'我给 AI 的';
      const hint=pair.words===pair.reply?(key==='words'?'（发送时）':'（收到时）'):'';
      return action('match-reply',(correct?'<b>'+label+'</b>':'')+esc(pair[key])+hint,'ai-check-choice',
        'data-speaker="'+key+'" aria-pressed="'+(draft.choiceId===key)+'"'+(correct?' disabled':''));
    }).join('');
    return '<section class="ai-learning-check ai-source-match"><h3>点一点，AI 给你想的名字在哪一张？</h3>'+
      '<div class="ai-check-choices">'+buttons+'</div>'+(picked?'<p class="ai-check-feedback" role="status" data-correct="'+correct+'">'+
        (correct?'找到了。你提出了要做的事，AI 回了一个名字。下一步由你决定用哪个名字。':'这句是在告诉 AI 你想做什么。再找一找，哪句给出了名字？')+'</p>':'')+'</section>';
  }
  function reviewControls(s){
    if(s.matchReply)return matchReplyControls(s);
    const replies=(s.sourceStageIds||[]).filter(id=>id!==s.decisionLoop?.sourceStageId).map(id=>({id,result:reviewedReply(id)}));
    const materials=(s.compareDraftStageIds||[]).map(id=>materialSummary(id)).filter(Boolean);
    return '<section class="ai-review-task">'+(materials.length?'<section class="ai-own-material"><h3>我先前的想法</h3><p>'+esc(materials.join('；'))+'</p></section>':'')+
      replies.map(({result})=>'<section class="ai-reviewed-material"><h3>这次 AI 提供的材料</h3>'+drawingResult(result)+'<blockquote tabindex="0" aria-label="本轮已审核的 AI 回应，可滚动阅读">'+esc(result?.text||'请先完成前一步，由家长核对本轮真实回应。')+'</blockquote><small>请家长读给孩子听，再由孩子作选择。</small>'+(result?.confirmedText?'<details><summary>回看这次送出的完整文字</summary><p>'+esc(result.confirmedText)+'</p></details>':'')+'</section>').join('')+decisionMaterials(s)+
      '<p class="ai-step-help">'+esc(s.reviewPrompt||(s.decisionLoop?'看过建议了，你想怎么做？':'回到任务和材料里，说说你的发现。'))+'</p><div class="ai-review-choices">'+(s.choices||[]).map(item=>tile(item,s,(draft.selectedIds||[]).includes(item.id))).join('')+'</div>'+
      decisionControls(s)+followUpControls(s)+(s.reflectionPrompt&&!s.decisionLoop?'<details class="ai-plan-note" '+(draft.text?.trim()?'open':'')+'><summary>'+esc(s.reflectionPrompt)+'</summary><label for="ai-reflection">我的理由（选填）</label><textarea id="ai-reflection" maxlength="700" rows="2">'+esc(draft.text||'')+'</textarea></details>':'')+'</section>';
  }
  function storyRevision(s){
    if(!s?.revisitSequenceStageId)return null;
    const active=record.active;
    const source=active.stageSnapshots.find(step=>step.id===s.revisitSequenceStageId&&step.type==='sequence');
    const original=active.drafts[source?.id]?.order;
    if(!source||!Array.isArray(original)||!source.items.every(item=>original.includes(item.id))||original.length!==source.items.length)return null;
    const saved=draft.order;
    const order=Array.isArray(saved)&&saved.length===original.length&&original.every(id=>saved.includes(id))?saved:original;
    return {source,original,order};
  }
  function storyWorkbench(s){
    const story=storyRevision(s);
    if(!story)return '';
    const {source,original,order}=story;
    const cards=new Map(source.items.map(item=>[item.id,item]));
    const tip=record.active.stageSnapshots.filter(step=>step.type==='live'&&record.active.completedStageIds.includes(step.id))
      .map(step=>reviewedReply(step.id)).filter(Boolean).at(-1);
    return '<section class="ai-story-workbench"><h3>我的故事，再摆一次</h3><p>起先我这样排：'+original.map(id=>esc(cards.get(id).label)).join(' → ')+'</p>'+
      (tip?'<div class="ai-reviewed-material"><h3>刚才的提示</h3><blockquote>'+esc(tip.text)+'</blockquote></div>':'')+
      '<p>边看边讲。想换顺序，就把一张卡移到前面；现在的顺序也可以留下。</p>'+
      '<ol class="ai-story-strip">'+order.map((id,index)=>{const item=cards.get(id);
        return '<li><img src="'+esc(pictureFor(item,source))+'" alt=""><b>'+(index+1)+' · '+esc(item.label)+'</b>'+
          action('move-story-card','往前移','ai-secondary','data-card="'+esc(id)+'" aria-label="把'+esc(item.label)+'往前移"'+(index===0?' disabled':''))+'</li>';
      }).join('')+'</ol></section>';
  }
  function invitationMaterials(s){
    const card=s.invitationCard,a=record.active;
    const step=id=>a.stageSnapshots.find(item=>item.id===id);
    const guest=step(card.guestStageId),activity=step(card.activityStageId),review=step(card.decisionStageId);
    const decisionDraft=a.drafts[card.decisionStageId];
    const decision=review?.choices.find(item=>decisionDraft?.selectedIds?.includes(item.id));
    return {guest,activity,decision,decisionDraft,reply:reviewedReply(card.replyStageId)};
  }
  const canCopyInvitation=reply=>!!reply?.text.trim()&&reply.text.length<=2000;
  function assembledInvitation(s){
    const {guest,activity}=invitationMaterials(s),parts=draft.assignments||{};
    const who=guest?.choices.find(item=>item.id===parts.guest),what=activity?.choices.find(item=>item.id===parts.activity);
    return who&&what?who.label+'，来和我'+what.label+'吧！':'';
  }
  function invitationWorkbench(s){
    const {guest,activity,reply,decision,decisionDraft}=invitationMaterials(s);
    const plans=[guest,activity].filter(Boolean).map(step=>materialSummary(step.id)).filter(Boolean);
    const modeButton=(mode,label)=>action('invitation-mode',label,'ai-secondary','data-mode="'+mode+'" aria-pressed="'+(draft.choiceId===mode)+'"');
    const pictureGroup=(slot,step,heading)=>'<fieldset><legend>'+heading+'</legend><div class="ai-invitation-pieces">'+
      (step?.choices||[]).map(item=>'<button type="button" data-ai-invitation-piece="'+slot+':'+esc(item.id)+'" aria-pressed="'+(draft.assignments?.[slot]===item.id)+'"><img src="'+esc(pictureFor(item,step))+'" alt=""><span>'+esc(item.label)+'</span></button>').join('')+'</div></fieldset>';
    return '<section class="ai-invitation-workbench"><section class="ai-invitation-source"><h3>我想请谁做什么</h3>'+
      plans.map(words=>'<p>'+esc(words)+'</p>').join('')+
      (reply?'<h3>AI 帮我写的话</h3><blockquote>'+esc(reply.text)+'</blockquote>':'')+
      (decision?.route==='own'&&decisionDraft?.reason?.trim()?'<h3>我刚才想改的地方</h3><p>'+esc(decisionDraft.reason)+'</p>':'')+
      '</section><section class="ai-invitation-editor"><div class="ai-invitation-paper"><img src="assets/preschool/reading/zh08-envelope.webp" alt=""><h3>我的邀请卡</h3>'+
      '<p data-ai-invitation-preview>'+esc(draft.text||'把你想说的邀请放在这里。')+'</p></div>'+
      '<div class="ai-invitation-modes">'+(canCopyInvitation(reply)?modeButton('reply','用 AI 这句'):'')+modeButton('cards','选图拼一句')+modeButton('write','自己写或改一句')+'</div>'+
      (draft.choiceId==='cards'?pictureGroup('guest',guest,'邀请谁？')+pictureGroup('activity',activity,'一起做什么？'):'')+
      (draft.choiceId==='write'?'<label for="ai-invitation-text">你会怎么邀请这个伙伴？</label><textarea id="ai-invitation-text" maxlength="2000" rows="3" placeholder="也可以说给家人听，请家人记下原话。">'+esc(draft.text)+'</textarea>':'')+
      '<p class="ai-small">'+esc(s.homeActivity)+'</p></section></section>';
  }
  function trialSource(ref){
    const a=record.active,step=a.stageSnapshots.find(item=>item.id===ref.id);
    if(!step||!a.completedStageIds.includes(ref.id)||a.skippedStageIds?.includes(ref.id))return '';
    const saved=a.drafts[ref.id]||{};
    let content;
    if(step.type==='live'){
      const reply=reviewedReply(ref.id);
      if(reply?.sessionId===a.sessionId)content=reply.text;
    }else if(step.trial||step.responseOptions){
      const options=step.trial?.options||step.responseOptions;
      const choice=options.find(item=>item.id===saved.choiceId);
      content=[choice?.label,saved.text?.trim()].filter(Boolean).join(' · ');
    }else{
      content=[materialSummary(ref.id),saved.independentDecision&&saved.reason].filter(Boolean).join(' · ');
    }
    return content?'<section class="ai-trial-source"><h3>'+esc(ref.label)+'</h3><p>'+esc(content)+'</p></section>':'';
  }
  function trialWorkbench(s){
    const trial=s.trial,choice=trial.options.find(item=>item.id===draft.choiceId);
    let sources;
    if(trial.planSelection){
      const plan=trial.planSelection,decision=record.active.drafts[plan.decision];
      const own=decision?.independentDecision;
      const selected=decision?.selectedIds?.includes(plan.keepOriginal)?plan.original:plan.revised;
      sources=trial.sources.filter(ref=>![plan.original,plan.revised,plan.decision].includes(ref.id)).map(trialSource).join('')+
        (own?'<section class="ai-trial-source"><h3>我这次要试的玩法</h3><p>'+esc(decision.reason?.trim()||'用刚才讲给家人的办法，先做第一步。')+'</p></section>':
          trialSource({id:selected,label:'我这次要试的玩法'}));
      const other=trial.sources.filter(ref=>[plan.original,plan.revised].includes(ref.id)&&(own||ref.id!==selected)).map(trialSource).join('');
      if(other)sources+='<details class="ai-trial-alternatives"><summary>再看看之前的玩法</summary>'+other+'</details>';
    }else sources=trial.sources.map(trialSource).join('');
    const photo=trial.scene?art(trial.scene,'这轮交给 AI 核对的原图','ai-trial-picture'):'';
    const options=trial.options.map(item=>action('trial-result',esc(item.label),'ai-secondary','data-outcome="'+esc(item.id)+'" aria-pressed="'+(choice===item)+'"')).join('');
    const noteRequired=trial.wordsFor&&trial.wordsFor===choice?.id;
    return storyWorkbench(s)+'<section class="ai-trial-workbench">'+(sources||photo?'<div class="ai-trial-sources">'+photo+sources+'</div>':'')+
      '<div class="ai-trial-observation"><h3>这次发生了什么？</h3><div class="ai-trial-options">'+options+'</div>'+
      (choice?'<p class="ai-trial-effect" role="status">'+esc(choice.feedback)+'</p>':'')+
      (noteRequired?'<label for="ai-reflection"><strong>我给故事写的最后一句</strong></label>':'<details class="ai-plan-note"'+(draft.text?.trim()?' open':'')+'><summary>记下我自己的话（选填）</summary><label for="ai-reflection">可以请家人照原话记。</label>')+
      '<textarea id="ai-reflection" maxlength="700" rows="2">'+esc(draft.text||'')+'</textarea>'+(noteRequired?'':'</details>')+'</div></section>';
  }
  function modernReflection(s){
    if(s.invitationCard)return invitationWorkbench(s);
    if(s.trial)return trialWorkbench(s);
    return storyWorkbench(s)+'<section class="ai-do-task"><h3>'+esc(s.activityTitle||'现在由你来试一试')+'</h3><p>'+esc(s.homeActivity||s.instruction)+'</p>'+
      (s.responseOptions?'<div class="ai-reflect-choices">'+s.responseOptions.map(item=>'<button type="button" data-ai-reflect-choice="'+item.id+'" aria-pressed="'+(draft.choiceId===item.id)+'"><img src="'+esc(pictureFor(item,s))+'" alt=""><span>'+esc(item.label)+'</span></button>').join('')+'</div>':action('spoken-reflection',esc(s.completionLabel||'我已经做过，也讲给家人听了'),'ai-secondary','aria-pressed="'+!!draft.completed+'"'))+
      followUpControls(s)+'<details class="ai-plan-note" '+(draft.text?.trim()?'open':'')+'><summary>'+esc(s.reflectionPrompt||'留下我的发现（选填）')+'</summary><label for="ai-reflection">可以用语音输入法，或请家长代写</label><textarea id="ai-reflection" maxlength="700" rows="2">'+esc(draft.text||'')+'</textarea></details><p class="ai-small">记录这次的体验，不由 AI 给你的想法打分。</p></section>';
  }
  const projectSent=()=>course?.id==='ai-12'&&Object.values(record.active.results).some(bucket=>(bucket.live||[]).length);
  function briefState(s){
    const goalId=record.active.drafts['ai-12-stage-1']?.selectedIds?.[0],goal=s.brief.goals[goalId];
    const items=(s.items||[]).filter(item=>item.goalId===goalId),ids=draft.selectedIds||[];
    return {goalId,goal,items,selected:items.filter(item=>ids.includes(item.id)),valid:ids.length<=s.brief.maxSelections&&new Set(ids).size===ids.length&&ids.every(id=>items.some(item=>item.id===id))};
  }
  function briefSummary(s){
    const b=briefState(s);if(!b.goal)return '先回到上一项，选一种作品。';
    return '我想'+b.goal.title+(b.selected.length?'；'+b.selected.map(item=>item.requestText).join('；'):'')+(draft.text?.trim()?'；我还希望：'+draft.text.trim():'')+'。';
  }
  function briefControls(s){
    const b=briefState(s),pictures={story:'assets/ai/covers/ai-07.webp',invite:'assets/ai/covers/ai-05.webp',helper:'assets/ai/covers/ai-10.webp'};
    if(projectSent())return '<section class="ai-brief"><p>这轮已经把要求交给 AI，原来的目标和要求会保留。</p><p class="ai-brief-summary">'+esc(briefSummary(s))+'</p>'+action('restart','保留旧记录，重新探索本课','ai-primary')+'</section>';
    if(!b.goal)return '<div class="ai-brief"><p>先选一种你想做的作品，再挑要求。</p>'+action('choose-project','回到作品选择','ai-primary')+'</div>';
    return '<section class="ai-brief" aria-label="准备我的作品要求"><div class="ai-brief-goal"><img src="'+artPath(pictures[b.goalId])+'" alt=""><div><p>我想做的作品</p><strong>'+esc(b.goal.title)+'</strong></div>'+action('choose-project','换一种','ai-secondary')+'</div>'+
      '<p class="ai-step-help">点一两张卡，选你想要的内容。再点一下可以取消。</p><div class="ai-brief-choices">'+b.items.map(item=>'<button type="button" class="ai-brief-choice" data-ai-brief-item="'+item.id+'" aria-pressed="'+b.selected.some(v=>v.id===item.id)+'"><img src="'+artPath(item.image)+'" alt=""><span>'+esc(item.displayLabel||item.label)+'</span></button>').join('')+'</div>'+
      '<div class="ai-brief-extras"><details class="ai-brief-example"><summary>想不出来？看一个例子</summary><p>'+esc(b.goal.example)+'</p></details><details class="ai-brief-note" '+(draft.text?.trim()?'open':'')+'><summary>有自己的要求？写一句（选填）</summary><label for="ai-reflection">我的补充要求</label><textarea id="ai-reflection" maxlength="800" rows="2" placeholder="可以用语音输入法，或请家长代写">'+esc(draft.text||'')+'</textarea></details></div>'+
      '<p class="ai-brief-summary" data-ai-brief-summary>'+esc(briefSummary(s))+'</p><p class="ai-small">这一步先准备要求，还没有发送。下一步核对后，只把文字要求交给 AI，不上传这里的插画。</p></section>';
  }
  function controls(s){
    const selected=draft.selectedIds || [];
    if(s.type==='plan')return planControls(s);
    if(s.type==='review')return reviewControls(s);
    if(s.type==='reflect'&&!course.legacy)return modernReflection(s);
    if(s.evidence)return evidenceControls(s);
    if(s.brief)return briefControls(s);
    if(s.type==='sort'){
      const assigned=draft.assignments || {};
      return '<div class="ai-manipulation"><p class="ai-step-help">先点一张图卡，再点它要去的组。还能点图卡重新放。</p><div class="ai-object-tray">'+s.items.map(i=>tile(i,s,selectedCard===i.id)).join('')+'</div><div class="ai-sort-groups">'+
        s.groups.map(group=>'<button type="button" class="ai-sort-group" data-ai-group="'+esc(group.id)+'"><strong>'+esc(group.label)+'</strong><span class="ai-sort-items">'+s.items.filter(i=>assigned[i.id]===group.id).map(i=>'<span><img src="'+esc(pictureFor(i,s))+'" alt=""><b>'+esc(i.label)+'</b></span>').join('')+'</span></button>').join('')+'</div></div>';
    }
    if(s.type==='sequence'){
      const order=draft.order || [];
      return '<div class="ai-sequence-slots" aria-label="你排出的顺序">'+Array.from({length:s.items.length},(_,index)=>'<span><b>'+(index+1)+'</b>'+esc(s.items.find(i=>i.id===order[index])?.label || '点图卡放这里')+'</span>').join('')+'</div><div class="ai-object-tray">'+s.items.map(i=>tile(i,s,order.includes(i.id))).join('')+'</div>'+action('undo-order','撤回最后一张','ai-secondary');
    }
    if(s.type==='reflect')return '<div class="ai-reflect"><p>'+esc(s.homeActivity || '可以先说给家人听，再由自己或家人留下一句记录。')+'</p><label for="ai-reflection">我的想法（也可以用语音输入法）</label><textarea id="ai-reflection" maxlength="800" rows="3" placeholder="可以说、指图，也可以请家长代写">'+esc(draft.text || '')+'</textarea>'+action('spoken-reflection','我已经说给家人听了','ai-secondary','aria-pressed="'+!!draft.completed+'"')+'</div>';
    if(s.type==='live')return liveControls(s);
    const items=s.items || s.choices || [];
    return '<div class="ai-object-tray">'+items.map(i=>tile(i,s,selected.includes(i.id))).join('')+'</div>'+(needsCount(s)?'<div class="ai-count-choice"><p>一件一件指过，再留下你数到的数量。</p>'+Array.from({length:6},(_,i)=>'<button type="button" data-ai-quantity="'+(i+1)+'" aria-pressed="'+(draft.value===String(i+1))+'">'+(i+1)+'</button>').join('')+'</div>':'');
  }
  function earlierDrawing(s){
    if(!sketchEnabled(s)||!s.sketch.fromStageId)return null;
    return [...(record.active.results[s.sketch.fromStageId]?.live||[])].reverse().find(r=>r.status==='received'&&r.reviewed&&root.AiSketch.hasInk(r.inputDrawing))||null;
  }
  function drawingResult(result){
    if(!result?.imageHash||!root.AiSketch?.hasInk(result.inputDrawing))return '';
    return '<figure class="ai-sketch-preview" data-ai-result-drawing="'+esc(result.requestId)+'"><figcaption>这次交给 AI 的草图</figcaption><p>正在准备当时的草图…</p></figure>';
  }
  function sketchControls(s){
    if(!sketchEnabled(s))return '';
    const ink=root.AiSketch.hasInk(draft.drawing),locked=!!(job||pendingReview||recorder||startingVoice),image=cachedSketch(s);
    return '<section class="ai-sketch" aria-label="画一画，表达自己的意思"><div class="ai-sketch-heading"><h3>也可以画给工具看</h3>'+action('sketch-help','听画板说明','ai-secondary')+'</div><p class="ai-sketch-help">画简单线条，再说说这是什么、希望工具帮哪一步。画得像不像不计分。</p>'+
      (sketchEditorOpen?'<div class="ai-sketch-paper"><canvas class="ai-sketch-canvas" data-ai-sketch width="800" height="500" aria-label="白底黑线画板，可以用手指或鼠标画，也可以直接用文字说明"></canvas></div><div class="ai-sketch-tools">'+action('sketch-undo',root.AiSketch.hasInk(draft.drawingUndo)?'撤销清空':'撤销一笔','ai-secondary',locked||!ink&&!root.AiSketch.hasInk(draft.drawingUndo)?'disabled':'')+action('sketch-clear','清空画板','ai-secondary',locked||!ink?'disabled':'')+action('sketch-attach','把这张草图加入请求','ai-primary',locked||!ink?'disabled':'')+'</div><p class="ai-small">笔画自动保存在本机；画的时候不会发送，也不消耗 AI 次数。</p>':action('sketch-open',ink?'继续画我的草图':'打开黑白画板','ai-secondary',locked?'disabled':''))+
      (earlierDrawing(s)?action('sketch-reuse','沿用刚才已看过的草图','ai-secondary',locked?'disabled':''):'')+
      (hasSketch(s)?'<figure class="ai-sketch-preview">'+(image?'<img src="data:image/png;base64,'+image.data+'" alt="即将发送的本人黑白草图">':'<p>正在准备草图预览…</p>')+'<figcaption>这张草图会和核对过的话一起发送；页面的装饰插画不发送。</figcaption></figure>'+action('sketch-remove','这次不附草图，只发文字','ai-secondary',locked?'disabled':''):'<p class="ai-small">当前没有附上自己的画；也可以直接用自己的话说明。</p>')+'</section>';
  }
  function changeDrawing(value,{undo=null}={}){
    const normalized=root.AiSketch.normalize(value);if(!normalized)throw Error('这份草图无法保存，请保留原画后重试。');
    draft={...draft,drawing:normalized,drawingUndo:undo,drawingAttached:false,drawingHash:'',checked:false,confirmedPlanStamp:''};
    save();render();
  }
  async function attachDrawing(){
    const s=stage(),value=root.AiSketch.normalize(draft.drawing);if(!sketchEnabled(s)||!root.AiSketch.hasInk(value))throw Error('先画一点，再把草图加入请求。');
    const owner=learners.current()?.id,session=record.active.sessionId,id=s.id,token=generation,key=root.AiSketch.fingerprint(value);
    const image=await exportSketch(value,id);
    if(token!==generation||owner!==learners.current()?.id||session!==record?.active?.sessionId||id!==stage()?.id||key!==root.AiSketch.fingerprint(draft.drawing)||pane!=='activity')return;
    draft={...draft,drawingAttached:true,drawingHash:image.sha256,checked:false,confirmedPlanStamp:''};sketchEditorOpen=false;save();render();
  }
  function mountDrawings(){
    const s=stage(),target=main.querySelector('[data-ai-sketch]');
    if(target&&sketchEnabled(s)){
      const owner=learners.current()?.id,session=record.active.sessionId,id=s.id;
      sketchController=root.AiSketch.mount(target,{drawing:draft.drawing||root.AiSketch.empty(),disabled:()=>!!(job||pendingReview||recorder||startingVoice),
        onChange:value=>{if(owner===learners.current()?.id&&session===record?.active?.sessionId&&id===stage()?.id&&pane==='activity'){try{changeDrawing(value);}catch(problem){fail(problem);}}},onError:problem=>fail(problem)});
    }
    if(hasSketch(s)&&!cachedSketch(s)){
      const owner=learners.current()?.id,session=record.active.sessionId,id=s.id,key=root.AiSketch.fingerprint(draft.drawing),token=generation;
      exportSketch(draft.drawing,id).then(image=>{
        if(token!==generation||owner!==learners.current()?.id||session!==record?.active?.sessionId||id!==stage()?.id||!hasSketch(stage())||key!==root.AiSketch.fingerprint(draft.drawing)||pane!=='activity')return;
        if(draft.drawingHash!==image.sha256){draft.drawingHash=image.sha256;draft.checked=false;draft.confirmedPlanStamp='';save();}render();
      }).catch(problem=>{
        if(token!==generation||owner!==learners.current()?.id||session!==record?.active?.sessionId||id!==stage()?.id||!hasSketch(stage())||key!==root.AiSketch.fingerprint(draft.drawing)||pane!=='activity')return;
        draft.drawingAttached=false;draft.drawingHash='';draft.checked=false;try{save();}catch(_){}fail(problem);
      });
    }
    for(const node of main.querySelectorAll('[data-ai-result-drawing]')){
      const id=node.dataset.aiResultDrawing,result=Object.values(record?.active?.results||{}).flatMap(b=>b.live||[]).find(r=>r.requestId===id&&r.reviewed&&r.status==='received');
      if(!result?.inputDrawing)continue;
      const owner=learners.current()?.id,session=record.active.sessionId;
      exportSketch(result.inputDrawing,'result:'+id).then(image=>{
        if(!node.isConnected||owner!==learners.current()?.id||session!==record?.active?.sessionId)return;
        node.innerHTML=image.sha256===result.imageHash?'<img src="data:image/png;base64,'+image.data+'" alt="当时确认并发送给 AI 的草图"><figcaption>当时确认并发送的草图</figcaption>':'<p>这台浏览器重新绘制的图片编码不同，请以当时的笔画记录和回应一起核对。</p>';
      }).catch(()=>{if(node.isConnected)node.innerHTML='<p>草图暂时无法重现，原来的笔画记录仍保留。</p>';});
    }
  }
  function liveControls(s){
    const status=connection.snapshot(),result=currentResult();
    const receivedReal=!!record.active.results[s.id]?.live?.some(r=>r.status==='received'&&r.reviewed===true);
    const enabled=!!status.config;
    const plan=requestPlan(s,status.config);
    const confirmed=!!draft.checked&&draft.confirmedPlanStamp===confirmationStamp(s,plan);
    const carriedPlan=(s.conditionStageIds||[]).some(id=>record.active.stageSnapshots.find(step=>step.id===id)?.planEntry);
    const revising=record.active.decisionRevision?.targetId===s.id;
    return '<div class="ai-live-controls">'+(revising?'<section class="ai-optional-help"><h3>再试一次，然后回去比较</h3><p>说清你想改哪里，核对后再发送。你也可以随时回去用自己的办法。</p>'+action('decision-return','回到刚才的选择','ai-secondary',job||pendingReview||recorder||startingVoice?'disabled':'')+'</section>':s.optional&&!receivedReal?'<section class="ai-optional-help"><strong>这是额外帮助，可以不选</strong><p>已经有自己的办法，就直接继续；不会因此少完成一项必要互动。</p>'+action('skip-optional','这次不需要更多帮助，继续 →','ai-secondary',job||pendingReview||recorder?'disabled':'')+'</section>':s.optional?'<p class="ai-small">这次额外回应已收到，可以直接继续。是否采用，仍由你决定。</p>':'')+(course.id==='ai-09'?'<p class="ai-experiment-purpose">'+(s.id==='ai-09-stage-2'?'现在请 AI 数同一张图。你的数量记录不会告诉它，收到回答后再一起回图检查。':'这次图片看不到盒子里面。请听听 AI 怎么回答，再检查它有没有足够线索。')+'</p>':'')+'<div class="ai-source-label">'+(enabled?'真实 AI · '+esc(status.config.provider)+' · '+esc(status.config.model):'真实实验尚未启用')+'</div>'+
      ((s.expressionInput||carriedPlan)?'<section class="ai-own-material"><h3>'+(carriedPlan?'这次带给 AI 的材料':'我刚才说的话')+'</h3>'+(s.conditionStageIds||[]).map(id=>materialSummary(id)).filter(Boolean).map(value=>'<p>'+esc(value)+'</p>').join('')+'</section>':'')+
      sketchControls(s)+(s.expressionInput?'<details class="ai-input-help"><summary>给家长的课程说明</summary><p>'+esc(s.prompt)+'</p></details>':'')+
      (carriedPlan&&!revising&&!s.requestOwnWords?'<details class="ai-input-help"'+(s.expressionInput&&draft.text?.trim()?' open':'')+'><summary>'+(s.expressionInput?'还想补充一句':'查看或调整课程准备好的请求')+'（选填）</summary>':'')+
      '<label for="ai-request-text">'+(revising||s.requestOwnWords?'这次想改什么？用自己的话说清楚':s.expressionInput?'我想再补充一句（选填）':'准备给工具的话')+'</label><textarea id="ai-request-text" maxlength="1200" rows="3" '+(job||pendingReview?'disabled':'')+' placeholder="'+esc(s.expressionInput?'可以用语音输入法，或请家人原样代输入':'')+'">'+esc(draft.text ?? (s.expressionInput?'':s.prompt))+'</textarea>'+
      (hasSketch(s)?'':s.requiresImage?'<figure class="ai-payload-preview">'+art(s.scene,'即将自动附上的课程图片','ai-payload-image')+'<figcaption><strong>这张课程图会自动附上</strong><p>不用另找上传按钮。点击“发送课程图和文字”，就会一起发送这张图和下面核对的文字。</p></figcaption></figure>':'<p class="ai-payload-text-note">本次只发文字。左侧插画帮助理解，不会作为图片发送，也不需要上传照片。</p>')+
      (carriedPlan&&!revising&&!s.requestOwnWords?'</details>':'')+
      '<details class="ai-send-preview" '+(s.expressionInput?'':'open')+'><summary>核对本次要发送的完整文字</summary><p class="ai-complete-request" data-ai-complete-request>'+esc(plan?.input||'先准备好要求，再回来核对。')+'</p>'+
      (plan?.context?.length?'<details><summary>还会带上刚才已核对的 '+plan.context.length+' 轮对话</summary>'+plan.context.map(pair=>'<p>'+esc(pair.input)+'</p><blockquote>'+esc(pair.output)+'</blockquote>').join('')+'</details>':'')+'</details>'+
      '<p class="ai-small">只发送这里核对过的材料，不附带学习档案。不要说真实姓名、学校或地址。</p>'+
      (course.id==='ai-12'&&s.id==='ai-12-stage-3'?(projectSent()?'<p class="ai-small">本轮已发送过要求。想换作品或要求，可以用下方“重新探索本课”，旧记录会保留。</p>':action('edit-brief','回去修改作品要求','ai-secondary',job||pendingReview?'disabled':'')):'')+
      '<div class="ai-live-actions">'+action('record',recorder?'停止录音，准备文字':startingVoice?'正在准备麦克风':'说一句，转成文字','ai-secondary',(enabled&&status.config.voiceEnabled&&!job&&!startingVoice&&!pendingReview?'':'disabled'))+
      action('confirm-input',needsStageImage(s)?'我已核对图片和完整文字':'我已核对完整文字','ai-secondary','aria-pressed="'+confirmed+'" '+(!plan?.canSend||job?'disabled':''))+
      action('send',plan?.reuse?'恢复上次请求的结果':hasSketch(s)?'发送我的草图和说明':s.requiresImage?'发送课程图和文字':'发送这段完整文字','ai-primary',(!enabled||!confirmed||!!job||recorder||startingVoice||pendingReview||!plan?.canSend?'disabled':''))+'</div>'+
      (plan?.reason?'<p class="ai-small">'+esc(plan.reason)+'</p>':'')+
      (plan?.newAttemptRequired&&!(s.expressionInput&&result)?action('new-attempt','明确开始一次新尝试（另计用量）','ai-secondary',plan.remaining<=0?'disabled':''):'')+
      '<details class="ai-input-help"><summary>不能录音时怎么办？</summary><p>用系统听写、豆包输入法或微信输入法填入同一个框，再核对原意；也可以请家长代输。</p><a href="https://shurufa.doubao.com/" target="_blank" rel="noopener">豆包输入法</a> · <a href="https://wetype.weixin.qq.com/" target="_blank" rel="noopener">微信输入法</a></details>'+
      '<div class="ai-case-actions">'+action('rehearsal','看个示例，帮我理解','ai-secondary')+'<p class="ai-small">示例帮助理解操作。需要完成这次真实互动、由家长核对后，才能继续下一项。</p></div>'+
      (job?'<div class="ai-wait" role="status"><img src="'+artPath('assets/ai/'+buddy().id+'.webp')+'" alt=""><p>正在等待这次回应。先想一想：你想从图里核对什么？</p>'+action('cancel','取消等待','ai-secondary')+'</div>':'')+
      (transcription?'<section class="ai-transcription"><h3>只是转写，还没有提交 AI</h3><p>'+esc(transcription)+'</p>'+action('use-transcription','放回文字框，再核对','ai-primary')+action('drop-transcription','这句不对，重新说','ai-secondary')+'</section>':'')+
      (pendingReview?'<section class="ai-parent-review" aria-label="家长核对模型回应"><h3>请家长先读一读</h3><p>这份回应来自真实接口，尚未给孩子展示。确认适合本次活动后再一起看。</p><blockquote>'+esc(pendingReview.text)+'</blockquote>'+action('approve-response','已核对，和孩子一起看','ai-primary')+action('reject-response','这份回应不适合，先不用','ai-secondary')+'</section>':'')+
      (result?'<section class="ai-response" data-source="'+result.source+'"><h3>'+(result.source==='live'?'本次真实回应':'案例演练 · 不是本次实时结果')+'</h3>'+drawingResult(result)+'<blockquote>'+esc(result.text)+'</blockquote>'+
        '<p class="ai-small">'+(result.source==='live'?esc(result.provider+' · '+result.model):'预先准备的教学材料')+'</p><p>'+esc(s.reviewQuestion)+'</p>'+(s.expressionInput&&result.source==='live'?action('clarify-response','补充我的说明，再问一次（另计一次）','ai-secondary',plan?.remaining>0&&!job&&!pendingReview?'':'disabled'):'')+'</section>':'')+
      previousReplies(s,result)+'<div>'+action('restart','重新探索本课（保留旧记录）','ai-secondary')+'</div></div>';
  }
  function requestPlan(s,config,generate=false){
    if(!root.AiRequests)return null;
    if(needsStageImage(s)&&config&&config.capabilities?.image!==true)return {canSend:false,reason:'这一步需要看图。请家长选择并测试支持图片的型号；当前没有发送请求，也不占用本课次数。'};
    if(hasSketch(s)&&(!cachedSketch(s)||cachedSketch(s).sha256!==draft.drawingHash))return {canSend:false,reason:'正在准备这张草图的预览，准备好后再核对。'};
    const attemptDraft={...draft};
    const connectionId=config?.connectionId || String(config?.revision || '');
    if(config&&attemptDraft.requestId&&!attemptDraft.requestId.startsWith('r'+connectionId+'-'))attemptDraft.requestId='';
    return root.AiRequests.prepare({course,active:record.active,stage:s,draft:attemptDraft,config,
      ...(generate?{makeId:()=> 'r'+connectionId+'-'+uid()}: {})});
  }
  const confirmationStamp=(s,plan)=>plan?.contextStamp?(plan.contextStamp+(hasSketch(s)?'|'+draft.drawingHash:s.requiresImage?'|'+scenePath(s.scene):'')):'';
  function previousReplies(s,current){
    const older=Object.entries(record.active.results).filter(([id])=>id!==s.id).flatMap(([,bucket])=>[...(bucket.live||[]),...(bucket.rehearsal||[])]).filter(r=>r.status==='received'&&r.reviewed).sort((a,b)=>a.recordedAt-b.recordedAt).slice(-2);
    if(!older.length)return '';
    return '<details class="ai-input-help"><summary>回看刚才一起看过的回应</summary>'+older.map(r=>'<p><strong>'+esc(r.source==='live'?'真实回应 · '+r.model:'案例演练（非实时）')+'</strong></p><blockquote>'+esc(r.text)+'</blockquote>').join('')+
      (current?.source==='live'&&older.some(r=>r.source==='live'&&r.model!==current.model)?'<p>这次和上次的实际型号也不一样，不能只把变化归因于提问。</p>':'')+'</details>';
  }
  function completeEnough(s){
    if(record.active.decisionRevision?.targetId===s.id){
      const revision=record.active.decisionRevision;
      return !job&&!pendingReview&&!recorder&&!startingVoice&&!!draft.requestId&&draft.requestId!==revision.previousRequestId&&
        (record.active.results[s.id]?.live||[]).some(r=>r.requestId===draft.requestId&&r.reviewed&&r.status==='received');
    }
    if(s.decisionLoop){
      const choice=decisionChoice(s);
      if(!reviewedReply(s.decisionLoop.sourceStageId)||!choice||
        (choice.route!=='accept'&&!draft.independentDecision))return false;
    }
    if(s.type==='plan'){
      const answer=root.AiRequests.planAnswer(s,draft),ids=answer.selectedIds||[];
      return new Set(ids).size===ids.length&&ids.length<=(s.maxSelections||1)&&ids.every(id=>(s.choices||[]).some(item=>item.id===id))&&(!s.requireOwnWords||!!answer.text?.trim())&&(ids.length>0||!!(s.allowCustom&&answer.text?.trim()));
    }
    const followUp=followUpChoice(s);
    if(followUp && draft.followUpChoiceId!==followUp.id)return false;
    if(s.matchReply)return !!roundMessages(s)&&draft.choiceId==='reply';
    if(s.type==='review')return (s.sourceStageIds||[]).every(id=>!!reviewedReply(id))&&(s.choices||[]).some(item=>(draft.selectedIds||[]).includes(item.id));
    if(s.evidence){
      if(s.evidence.kind==='observe')return /^[1-6]$/.test(draft.value);
      if(!reviewedReply(s.evidence.sourceStage))return false;
      if(s.evidence.kind==='compare')return s.evidence.comparisons.some(c=>c.id===draft.choiceId);
    }
    if(s.brief){const b=briefState(s);return !!b.goal&&b.valid&&(b.selected.length>0||!!draft.text?.trim());}
    if(s.type==='live')return !job&&!pendingReview&&!recorder&&!startingVoice&&(s.optional&&record.active.skippedStageIds?.includes(s.id)||!!record.active.results[s.id]?.live?.some(r=>r.status==='received'&&r.reviewed));
    if(s.invitationCard)return !!draft.text?.trim();
    if(s.trial)return s.trial.options.some(item=>item.id===draft.choiceId)&&(s.trial.wordsFor!==draft.choiceId||!!draft.text?.trim());
    if(s.type==='reflect')return !!draft.completed || !!draft.text?.trim();
    if(s.type==='sort')return s.items.every(i=>draft.assignments?.[i.id]);
    if(s.type==='sequence')return (draft.order||[]).length===s.items.length;
    if(needsCount(s))return s.items.every(i=>(draft.selectedIds||[]).includes(i.id))&&!!draft.value;
    return (draft.selectedIds || []).length>0;
  }
  function renderActivity(){
    const s=stage();if(!s){pane='home';render();return;}
    const total=record.active.stageSnapshots.length,index=record.active.stageIndex;
    const purpose=index===0 ? record.active.learningCheck?.activityPurpose : '';
    const nextLabel=s.invitationCard?'收好邀请卡，去试一题 →':record.active.learningCheck?'做随堂小测 →':'完成这次探索 →';
    main.innerHTML='<section class="ai-world ai-activity">'+top(course.title,'活动 '+(index+1)+' / '+total)+'<div class="ai-activity-paper">'+
      '<div class="ai-activity-heading"><div><h2>'+esc(s.evidence?.title||s.brief?.title||s.title)+'</h2><p>'+esc(s.evidence?.instruction||(s.brief?(briefState(s).goal?.heading||s.brief.heading):s.instruction))+'</p>'+(purpose?'<p class="ai-learning-goal">'+esc(purpose)+'</p>':'')+'<div class="ai-heading-actions">'+action('listen','听题目','ai-secondary')+'</div></div>'+companionMarkup()+'</div>'+
      methodExample(false)+'<div class="ai-activity-layout"><div class="ai-task '+(!course.legacy?'ai-task-modern':'')+'">'+(s.trial||s.invitationCard||s.revisitSequenceStageId||s.sketch?.enabled||s.evidence||s.brief||s.type==='sort'||s.type==='observe'&&(['count','count-new'].includes(s.scene)||course.id==='ai-11')?'':art(s.scene,'用于观察和动手的本课图物'))+controls(s)+
      (draft.checked && s.type!=='live'?'<div class="ai-method-feedback" role="status">'+methodFeedback(s)+'</div>':'')+
      messages()+'<nav class="ai-stage-progress" aria-label="探索进度">'+record.active.stageSnapshots.map((v,i)=>'<span '+(i===index?'aria-current="step"':'')+' data-completed="'+record.active.completedStageIds.includes(v.id)+'">'+(i+1)+'</span>').join('')+'</nav>'+
      '<div class="ai-continuation">'+(s.evidence&&s.evidence.kind!=='hidden'||['live','reflect','plan','review'].includes(s.type)?'':action('check',s.evidence?'看看有没有依据':'看看我的摆法','ai-secondary',!completeEnough(s)?'disabled':''))+
      action('next',record.active.decisionRevision?'带回新回应，重新比较 →':index===total-1?nextLabel:s.evidence?.kind==='observe'?'把同一张图交给 AI →':s.brief?'下一步：请 AI 试一试 →':'下一项 →','ai-primary',!completeEnough(s)?'disabled':'')+'</div></div></div></div></section>';
  }
  function check(){
    const s=stage();if(!completeEnough(s))return;
    let correct=true;
    if(s.answer!==undefined){
      if(s.type==='sort')correct=Object.entries(s.answer).every(([key,value])=>draft.assignments?.[key]===value);
      else if(s.type==='sequence')correct=JSON.stringify(draft.order)===JSON.stringify(s.answer);
      else if(Array.isArray(s.answer))correct=JSON.stringify([...(draft.selectedIds||[])].sort())===JSON.stringify([...s.answer].sort());
      else correct=(draft.selectedIds||[]).length===1 && draft.selectedIds[0]===s.answer;
    }
    draft.checked=true;draft.outcome=correct;save();render();
  }
  function methodFeedback(s){
    if(draft.outcome!==false)return '你已经留下了自己的观察。可以把依据说给伙伴听。';
    let explanation='';
    if(s.type==='sort')explanation=s.groups.map(g=>esc(g.label)+'：'+s.items.filter(i=>s.answer?.[i.id]===g.id).map(i=>esc(i.label)).join('、')).join('；');
    else if(s.type==='sequence')explanation=(s.answer||[]).map(id=>esc(s.items.find(i=>i.id===id)?.label||id)).join(' → ');
    else{const ids=Array.isArray(s.answer)?s.answer:[s.answer];explanation=ids.map(id=>esc([...(s.items||[]),...(s.choices||[])].find(i=>i.id===id)?.label||'')).filter(Boolean).join('、');}
    return '这次和任务有一点不同。再看一看：'+explanation+'。可以调整，也可以把发现带到下一项。';
  }
  async function paintedScene(key){
    if(!canvases.has(key))canvases.set(key,(async()=>{
      const canvas=document.createElement('canvas');canvas.width=900;canvas.height=430;const ctx=canvas.getContext('2d');
      ctx.fillStyle='#e7f2eb';ctx.fillRect(0,0,900,430);
      ctx.strokeStyle='#bad5cb';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,365);ctx.bezierCurveTo(260,330,630,410,900,355);ctx.stroke();
      const image=new Image();image.src=key==='count'?'assets/preschool/oasis-cards/fish.webp':'assets/preschool/props/cup.webp';await image.decode();
      for(const p of countLayout(key))ctx.drawImage(image,p.x,p.y,p.size,p.size);
      return canvas;
    })());
    return canvases.get(key);
  }
  function fillCanvases(){for(const target of main.querySelectorAll('[data-ai-count-scene]'))paintedScene(target.dataset.aiCountScene).then(canvas=>{if(target.isConnected)target.getContext('2d').drawImage(canvas,0,0);}).catch(()=>{if(target.isConnected){error='点数图物还没准备好，请重新进入这项活动。';target.setAttribute('aria-label','图片暂不可用');}});}
  async function imageForStage(s){
    if(hasSketch(s)){
      const image=cachedSketch(s);if(!image||image.sha256!==draft.drawingHash)throw Error('这张草图还没核对好，请重新加入预览。');
      return {data:image.data,mime:image.mime};
    }
    if(s.scene==='count'||s.scene==='count-new')return {data:(await paintedScene(s.scene)).toDataURL('image/png').split(',')[1],mime:'image/png'};
    const source=root.NumberForestCache?.resolveImageURL?.(scenePath(s.scene)) || scenePath(s.scene);
    const response=await fetch(source,{cache:'force-cache'});if(!response.ok)throw Error('本课图片还没准备好，请稍后再试。');
    const bytes=await response.arrayBuffer();if(bytes.byteLength>1024*1024)throw Error('本课图片超过实验大小限制。');
    if(s.scene==='gloves-covered'){
      const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/webp'}));
      const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);ctx.fillStyle='#e8cfaa';ctx.fillRect(canvas.width*.08,canvas.height*.22,canvas.width*.84,canvas.height*.66);bitmap.close();
      return {data:canvas.toDataURL('image/png').split(',')[1],mime:'image/png'};
    }
    let binary='';const array=new Uint8Array(bytes);for(let i=0;i<array.length;i+=8192)binary+=String.fromCharCode(...array.subarray(i,i+8192));
    return {data:btoa(binary),mime:'image/webp'};
  }
  async function send(){
    if(job || recorder || startingVoice || pendingReview || !draft.checked)return;
    const s=stage(),owner=learners.current().id,sessionId=record.active.sessionId,token=++generation;
    const config=connection.snapshot().config;if(!config)throw Error('先请家长开启真实 AI。');
    job=new AbortController();const signal=job.signal;clear();render();
    try{
      const plan=requestPlan(s,config,true);
      if(!plan.canSend)throw Error(plan.reason);
      if(draft.confirmedPlanStamp!==confirmationStamp(s,plan))throw Error('要发送的材料已经改变，请重新核对完整文字和图片。');
      const input=plan.input;
      const drawing=hasSketch(s)?root.AiSketch.normalize(draft.drawing):null,imageHash=hasSketch(s)?draft.drawingHash:'';
      const image=needsStageImage(s)?await imageForStage(s):undefined;
      if(token!==generation)return;
      draft={...draft,requestId:plan.requestId,attemptInput:plan.input,contextStamp:plan.contextStamp};save();
      activeAttempt={stageId:s.id,sessionId,source:'live',status:'pending',requestId:plan.requestId,provider:config.provider,requestedModel:config.model,confirmedText:input,reviewed:false,...(drawing?{imageHash,inputDrawing:drawing}:{})};
      record=progress.recordResult(course.id,activeAttempt);
      const response=await connection.chat({lessonId:course.id,roundId:sessionId,requestId:plan.requestId,input,context:plan.context,...(image?{image}:{})},signal);
      if(token!==generation || owner!==learners.current()?.id || record?.active?.sessionId!==sessionId)return;
      activeAttempt=null;pendingReview={...response,stageId:s.id,sessionId,source:'live',reviewed:true,confirmedText:input,requestedModel:config.model};
      announce('已收到真实回应，等待家长核对。');
    }catch(problem){if(problem.name!=='AbortError'&&token===generation){error=problem.message;if(activeAttempt){record=progress.recordResult(course.id,{...activeAttempt,status:'failed',errorCode:problem.code,text:'',reviewed:false});activeAttempt=null;}}}
    finally{if(token===generation){job=null;render();}}
  }
  async function recording(){
    if(recorder){
      const recording=recorder,inputOwner=voiceInputOwner;recorder=null;job=new AbortController();const controller=job,token=++generation;render();
      try{const audio=await recording.stop();releaseVoiceInput(inputOwner);if(token!==generation)return;const result=await connection.transcribe(audio.audio,controller.signal);if(token===generation){transcription=result.text;announce('先核对转写，再放回文字框。');}}
      catch(problem){if(problem.name!=='AbortError'&&token===generation)error=problem.message;}
      finally{releaseVoiceInput(inputOwner);if(token===generation){job=null;render();}}
    }else{
      if(job||startingVoice||pendingReview)return;
      const token=++generation,owner=learners.current()?.id,sessionId=record?.active?.sessionId;
      const inputOwner={};voiceInputOwner=inputOwner;stopSpeech();root.NumberForestAudio?.setInputActive?.(true);
      startingVoice=true;render();
      let candidate;
      try{candidate=await root.AiVoiceInput.start({onStop:()=>{if(inputOwner===voiceInputOwner&&recorder?.active()===false)recording().catch(fail);}});}
      catch(problem){releaseVoiceInput(inputOwner);if(token===generation)throw problem;return;}
      finally{if(token===generation)startingVoice=false;}
      if(token!==generation||owner!==learners.current()?.id||sessionId!==record?.active?.sessionId||pane!=='activity'||document.hidden){candidate.cancel();releaseVoiceInput(inputOwner);return;}
      recorder=candidate;
      announce('正在录音，最多十五秒。说完点停止。');render();
    }
  }
  function next(){
    const s=stage();if(!completeEnough(s))return;save();cancelWork();
    if(record.active.decisionRevision){
      record=progress.returnToDecision(course.id,{useReply:true});refresh();clear();render();return;
    }
    if(record.active.stageIndex===record.active.stageSnapshots.length-1){
      if(record.active.learningCheck){
        progress.advance(course.id,{completeTrial:!!s.trial});
        record=progress.beginCheck(course.id);pane='learning-check';clear();render();
      }else finishRound();
      return;
    }
    record=progress.advance(course.id,{completeDecision:!!s.decisionLoop,completeTrial:!!s.trial});
    refresh();selectedCard=null;clear();render();
  }
  function finishRound(){
    record=progress.finish(course.id,{note:draft.text || ''});
    finishSummary=progress.summary(course.id);pane='finished';clear();render();
  }
  function currentCheckQuestion(){
    const a=record?.active;
    return a?.learningCheck?.questions[a.checkIndex];
  }
  function pendingBridge(){
    const a=record?.active;
    return a?.checkIndex===0&&a.bridgeResponse&&!a.bridgeResponse.completed?a.bridgeResponse:null;
  }
  function renderPracticeProduct(a,response){
    const check=a.learningCheck,bridge=check.bridge,round='data-ai-round="'+esc(a.sessionId)+'"';
    const sceneReply=a.learningCheck.method?.scene&&response.materials.find(m=>m.kind==='reply'&&m.scene===a.learningCheck.method.scene);
    const source=sceneReply?'<section class="ai-practice-source">'+art(sceneReply.scene,'本轮交给 AI 核对的原图','ai-bridge-picture')+
      '<div><h3>AI 对这张图的描述</h3><blockquote>'+esc(sceneReply.quote)+'</blockquote></div></section>':'';
    const notes=response.materials.filter(m=>m!==sceneReply).map(m=>'<section><h3>'+esc(m.label)+'</h3>'+
      (m.scene?art(m.scene,'本轮活动中的图片','ai-bridge-picture'):'')+'<blockquote>'+esc(m.quote)+'</blockquote></section>').join('');
    main.innerHTML='<section class="ai-world">'+top(bridge.title||'把学的办法用一次',course.title+' · 动手练习')+
      '<article class="ai-activity-paper ai-learning-check ai-work-bridge"><h2 tabindex="-1">'+esc(bridge.prompt)+'</h2>'+
      action('read-bridge','听任务','ai-secondary')+source+(notes?'<details class="ai-check-details ai-practice-notes"><summary>翻看我刚才用过的材料</summary>'+notes+'</details>':'')+
      '<label for="ai-bridge-answer"><strong>我的作品或做法</strong></label><textarea id="ai-bridge-answer" maxlength="160" rows="2" aria-describedby="ai-bridge-help">'+
      esc(response.draft)+'</textarea><small id="ai-bridge-help">可以自己写、请家人照原话记，也可以当面做给家人看。</small>'+
      '<label class="ai-practice-witness"><input type="checkbox" data-ai-practice-witness '+round+(response.parentWitnessed?' checked':'')+'><span><strong>家长看过或听过孩子试做</strong><br>'+esc(bridge.witness||check.guide.check)+'</span></label>'+
      messages()+'<div class="ai-continuation">'+action('complete-bridge','去试一个新任务 →','ai-primary',round+
      (response.draft.trim()||response.parentWitnessed?'':' disabled'))+'</div></article></section>';
  }
  function renderWorkBridge(a,response){
    if(a.learningCheck.bridge.mode==='practice-product')return renderPracticeProduct(a,response);
    const bridge=a.learningCheck.bridge,identify=bridge.mode==='identify-reply',materials=response.materials;
    const selected=identify?materials[response.last]:null,correct=selected?.kind==='reply';
    const roundAttr='data-ai-round="'+esc(a.sessionId)+'"';
    const choiceOptions=identify?'<div class="ai-check-choices" role="group" aria-label="选出 AI 的回应">'+
      materials.map((m,i)=>action('pick-bridge','<span aria-hidden="true">'+String.fromCharCode(65+i)+'</span> '+esc(m.quote),
        'ai-check-choice',roundAttr+' data-bridge-slot="'+i+'" aria-pressed="'+(response.last===i)+'"'+(correct?' disabled':''))).join('')+'</div>':'';
    const feedback=selected?'<section class="ai-check-feedback" data-correct="'+correct+'" role="status"><strong>'+
      (correct?'找到了！':'再看一眼')+'</strong><p>'+esc(correct?'这是 AI 回给你的起名建议。最后用什么名字，你来定。':
      '你点的是活动中自己准备的材料。再找一找，哪一句是 AI 后来回给你的？')+'</p></section>':'';
    const examples=identify?'':'<div class="ai-bridge-materials">'+materials.map((m,i)=>
      '<section class="ai-own-material"><h3>'+esc(m.label)+(m.excerpt?' · 节选':'')+'</h3>'+
      (m.scene?art(m.scene,'本轮活动中给 AI 看的课程图片','ai-bridge-picture'):'')+'<blockquote>'+esc(m.quote)+'</blockquote>'+
      action('bridge-oral',response.spokenAbout===i?'选了这份，说给家人听':'指着这份说','ai-secondary',roundAttr+' data-bridge-slot="'+i+'" aria-pressed="'+(response.spokenAbout===i)+'"')+'</section>').join('')+'</div>';
    main.innerHTML='<section class="ai-world">'+top('回看我的作品',course.title+' · 随堂小测')+
      '<article class="ai-activity-paper ai-learning-check ai-work-bridge"><h2 tabindex="-1">'+esc(bridge.prompt)+'</h2>'+
      (bridge.voicePath?action('read-bridge','听题目','ai-secondary'):'')+examples+choiceOptions+feedback+
      (identify?'':'<label for="ai-bridge-answer"><strong>也可以写下发现</strong></label><textarea id="ai-bridge-answer" maxlength="160" rows="2" aria-describedby="ai-bridge-help">'+
      esc(response.draft)+'</textarea><small id="ai-bridge-help">口答时，家长听完再点确认。作品回看只留在本机，不评分。</small>')+
      messages()+'<div class="ai-continuation">'+action('complete-bridge',response.spokenAbout!=null?'家长已听到回答，继续 →':'换个情境试试 →','ai-primary',roundAttr+
      ((identify?correct:response.draft?.trim()||response.spokenAbout!=null)?'':' disabled'))+'</div></article></section>';
  }
  function invitationRecap(round){
    const bridge=round?.learningCheck?.bridge;
    if(bridge?.mode!=='invitation-card')return '';
    const card=round.drafts[bridge.sourceStageIds[0]]?.text;
    if(!card?.trim())return '';
    return '<details class="ai-check-details ai-bridge-review ai-invitation-recap"><summary>读读我做的邀请卡</summary>'+
      '<blockquote>'+esc(card)+'</blockquote><p>'+esc(bridge.prompt)+'</p>'+
      action('read-artifact','听试读方法','ai-secondary','data-ai-round="'+esc(round.sessionId)+'"')+'</details>';
  }
  function bridgeReview(round){
    if(round?.learningCheck?.bridge?.mode==='invitation-card')return invitationRecap(round);
    const response=round?.bridgeResponse;
    if(!response?.completed)return '';
    if(response.trialOutcome)return '<details class="ai-check-details ai-bridge-review"><summary>我的动手记录</summary><p>'+esc(response.trialOutcome)+'</p>'+
      (response.draft?'<blockquote>'+esc(response.draft)+'</blockquote>':'')+'</details>';
    if(round.learningCheck.bridge.mode==='practice-product')return '<details class="ai-check-details ai-bridge-review"><summary>我的动手作品</summary><p>'+esc(round.learningCheck.bridge.prompt)+'</p>'+
      (response.draft?'<blockquote>'+esc(response.draft)+'</blockquote>':'<p>家人看过或听过我试做。</p>')+'</details>';
    const identify=round.learningCheck.bridge.mode==='identify-reply';
    return '<details class="ai-check-details ai-bridge-review"><summary>回看我刚才的作品</summary>'+
      (identify?'<p>我找出的 AI 回应：「'+esc(response.materials[response.last].quote)+'」</p>':
      '<p>'+esc(round.learningCheck.bridge.prompt)+'</p>'+(response.draft?.trim()?'<p>我的发现：「'+esc(response.draft)+'」</p>':
      '<p>家人听过我的口答。我选的材料是「'+esc(response.materials[response.spokenAbout]?.quote)+'」。</p>'))+'</details>';
  }
  function currentApplication(){
    return progress.applicationTask(record?.active);
  }
  const checkLabels={independent:'选择题首答全对',corrected:'选择题已订正',practice:'有选择题可以再练',unassessed:'本轮未做随堂小测'};
  const applicationLabels={met:'你说清楚了',revise:'再补一点',unclear:'AI 还没听明白'};
  function applicationActions(response){
    if(job)return '<span role="status">AI 正在读你写的话…</span>'+action('cancel','取消等待','ai-secondary');
    const answer=(response.draft||'').trim(),verdict=response.last?.answer===answer?response.last.verdict:null;
    const a=record.active,more=a.learningCheck.extraApplications?.[a.applicationIndex||0];
    const another=more?action('next-application','再练一道：'+esc(more.title),'ai-secondary','data-ai-round="'+esc(a.sessionId)+'" data-ai-task="'+esc(currentApplication().id)+'"'):'';
    if(a.assessmentMode==='first-submissions' && more){
      const next=action('next-application','下一道表达题 →','ai-primary','data-ai-round="'+esc(a.sessionId)+'" data-ai-task="'+esc(currentApplication().id)+'"');
      if(verdict==='met')return next;
      if(verdict==='revise')return action('revise-application','补充后再试','ai-secondary')+next;
    }
    if(verdict==='met')return action('finish-application','看本课回顾 →','ai-primary')+another;
    if(verdict==='revise')return action('revise-application','补充后再试','ai-primary')+another+
      action('finish-application','带着这条建议完成','ai-secondary');
    return action('submit-application',verdict==='unclear'?'再请 AI 看看':'请 AI 看看我的回答','ai-primary',answer?'':'disabled')+
      (a.applicationIndex&&a.assessmentMode!=='first-submissions'?action('finish-application','结束加练，看本课回顾','ai-secondary'):'');
  }
  function applicationEvidence(review){
    const quotes=[...new Set(review.evidence?.filter(Boolean))];
    return quotes?.length?'<details class="ai-application-evidence"><summary>看看我说到的地方</summary><ul>'+
      quotes.map(quote=>'<li>「'+esc(quote)+'」</li>').join('')+'</ul></details>':'';
  }
  function applicationFeedback(last,matches){
    if(!last)return '';
    const result='<strong>'+esc(applicationLabels[last.verdict])+'</strong><p>'+esc(last.feedback)+'</p>'+
      (last.nextStep?'<p>'+esc(last.nextStep)+'</p>':'')+applicationEvidence(last);
    if(!matches)return '<p>改好的这版还没有评语。</p><details class="ai-application-feedback"><summary>查看上一版回答和反馈</summary>'+
      '<p>上次你说：「'+esc(last.answer)+'」</p>'+result+'</details>';
    return '<section class="ai-application-feedback" data-verdict="'+esc(last.verdict)+'" role="status">'+
      '<small data-application-feedback-label>AI 看过这版回答了</small>'+result+'</section>';
  }
  function renderApplication(task){
    const a=record.active,response=progress.applicationState(a,task)||{},last=response.last,value=response.draft||'';
    const matches=!!last&&last.answer===value.trim(),done=matches&&last.verdict==='met';
    const materials=(task.materials||[]).map(item=>'<div class="ai-application-stimulus"><strong>'+esc(item.label)+
      '</strong><p>'+esc(item.text)+'</p></div>').join('');
    main.innerHTML='<section class="ai-world">'+top('用自己的话试一试',course.title+' · '+(a.learningCheck.extraApplications?.length?'开放练习 '+((a.applicationIndex||0)+1)+' / '+(1+a.learningCheck.extraApplications.length):'随堂小测最后一题'))+
      '<article class="ai-activity-paper ai-learning-check ai-application-check"><h2 tabindex="-1">'+esc(task.title)+'</h2>'+
      (task.stimulus?'<div class="ai-application-stimulus"><strong>小故事</strong><p>'+esc(task.stimulus)+'</p></div>':'')+
      materials+bridgeReview(a)+'<label for="ai-application-answer"><strong>'+esc(task.prompt)+'</strong></label>'+
      (task.voicePath?action('read-check','听这道题','ai-secondary'):'')+
      '<textarea id="ai-application-answer" maxlength="400" rows="3" aria-describedby="ai-application-help"'+(job||done?' readonly':'')+'>'+esc(value)+'</textarea>'+
      '<small id="ai-application-help">可以自己写，也可以说给家长听，请家长照原话写。</small>'+
      '<div data-application-review data-current="'+matches+'">'+applicationFeedback(last,matches)+'</div>'+messages()+'<div class="ai-continuation" data-application-actions>'+applicationActions(response)+'</div></article></section>';
  }
  async function submitApplication(){
    const task=currentApplication(),a=record?.active;
    if(pane!=='learning-check'||!task||job)return;
    const response=progress.applicationState(a,task);
    const answer=response?.draft?.trim(),last=response?.last;
    if(!answer||(last?.answer===answer&&last.verdict!=='unclear'))return;
    stopSpeech();const token=++generation,owner=learners.current()?.id,sessionId=a.sessionId;
    const courseId=course.id,taskId=task.id;
    const current=()=>token===generation&&owner===learners.current()?.id&&pane==='learning-check'&&
      record?.active?.sessionId===sessionId&&currentApplication()?.id===taskId;
    job=new AbortController();const signal=job.signal;clear();render();
    try{
      let result;
      try{result=await connection.assessActivity({courseId,taskId,answer},signal);}
      catch(problem){
        if(current()&&problem?.name!=='AbortError')error='这次还没有收到评语。写好的话已经保留，可以重试，或请家长检查 AI 连接。';
        return;
      }
      if(current())record=progress.recordApplicationReview(courseId,{sessionId,taskId,answer,result});
    }catch(problem){if(current())error=problem.message;}
    finally{if(current()){job=null;render();}}
  }
  function renderLearningCheck(){
    const a=record.active,application=currentApplication();
    if(pendingBridge()){renderWorkBridge(a,a.bridgeResponse);return;}
    if(application){renderApplication(application);return;}
    const question=currentCheckQuestion(),index=a.checkIndex,total=a.learningCheck.questions.length+(a.learningCheck.application?1:0);
    const response=a.checkAnswers[question.id],correct=response?.last===question.answer;
    const options=question.choices.map((choice,i)=>action('answer-check',
      '<span aria-hidden="true">'+String.fromCharCode(65+i)+'</span> '+esc(choice.label),'ai-check-choice',
      'data-ai-question="'+esc(question.id)+'" data-ai-choice="'+esc(choice.id)+'" aria-pressed="'+(response?.last===choice.id)+'"'+(correct?' disabled':''))).join('');
    const feedback=response?'<section class="ai-check-feedback" data-correct="'+correct+'" role="status"><strong>'+
      (correct?(response.first===question.answer?'答对了':'这次答对了'):'再想一想')+'</strong><p>'+
      esc(correct?question.explanation:(question.choices.find(choice=>choice.id===response.last)?.retryHint||question.retryHint))+'</p>'+(correct?'':'<small>可以改选，也可以留到课后再练。</small>')+'</section>':'';
    main.innerHTML='<section class="ai-world">'+top('随堂小测',course.title+' · 第 '+(index+1)+' / '+total+' 题')+
      '<article class="ai-activity-paper ai-learning-check"><h2 tabindex="-1">'+esc(question.prompt)+'</h2>'+
      (index===0?invitationRecap(a):'')+
      (index===0&&a.bridgeResponse?.completed?'<p class="ai-bridge-transfer">'+esc(a.bridgeResponse.trialOutcome?'刚才我的记录：'+a.bridgeResponse.trialOutcome:a.learningCheck.bridge.transfer)+'</p>':'')+
      (question.voicePath?action('read-check','听题目和选项','ai-secondary'):'')+
      '<div class="ai-check-choices" role="group" aria-label="选一个回答">'+options+'</div>'+feedback+messages()+
      '<div class="ai-continuation">'+action('next-check',index===total-1?(a.learningCheck.application?'自己动手试试 →':'看本课回顾 →'):'下一题 →','ai-primary',
      'data-ai-question="'+esc(question.id)+'"'+(!response?' disabled':''))+'</div></article></section>';
  }
  function checkReview(round,outcome){
    const check=round?.learningCheck;
    if(!check)return '<p class="ai-check-review">本轮记录了动手活动，未做随堂小测。</p>';
    return '<section class="ai-check-review"><h3>这次练了什么？</h3><p>'+esc(check.goal)+'</p>'+
      goalReader(round,'听本课目标')+(check.method?'<p class="ai-takeaway"><strong>下次我可以这样做</strong><br>'+esc(check.method.takeaway)+'</p>':'')+bridgeReview(round)+applicationReview(round)+
      '<details class="ai-check-details"><summary>查看选择题 · '+checkLabels[outcome]+'</summary><ol>'+
      check.questions.map(q=>{
        const answer=round.checkAnswers?.[q.id],label=id=>esc(q.choices.find(c=>c.id===id)?.label || '');
        if(!label(answer?.first))return '<li><strong>'+esc(q.prompt)+'</strong><p>首答未记录。</p><p>'+esc(q.explanation)+'</p></li>';
        const firstRight=answer.first===q.answer,correct=answer.last===q.answer;
        return '<li><strong>'+esc(q.prompt)+'</strong><p>'+(firstRight?'首答正确':correct?'已订正':'可再练')+' · 第一次选了「'+label(answer.first)+'」'+
          (!firstRight&&answer.first!==answer.last?'，后来选了「'+label(answer.last)+'」':'')+'。</p><p>'+esc(q.explanation)+'</p></li>';
      }).join('')+'</ol></details></section>';
  }
  function applicationReview(round){
    const check=round.learningCheck;
    if(!check?.application)return '';
    return [check.application,...(check.extraApplications||[])].map(task=>reviewedApplication(task,progress.applicationState(round,task))).join('');
  }
  function reviewedApplication(task,response){
    if(response?.draft&&response.last?.answer!==response.draft.trim())
      return '<section class="ai-application-summary"><h3>'+esc(task.title)+' · 待评草稿</h3><p>'+esc(response.draft)+'</p>'+
        (response.last?applicationFeedback(response.last,false):'')+'</section>';
    if(!task||!response?.last)return '';
    const {first,last,firstAssessedVerdict}=response;
    return '<section class="ai-application-summary"><h3>'+esc(task.title)+' · '+(last.verdict==='met'?'表达题已说清楚':'表达题还可以补充')+'</h3><p>'+esc(task.prompt)+'</p>'+
      (firstAssessedVerdict?'<p>首次明确反馈：'+(firstAssessedVerdict==='met'?'达标':'需要补充')+'。</p>':'')+
      (first&&first.answer!==last.answer?'<p>你最先说：「'+esc(first.answer)+'」</p>':'')+
      '<p>你说：「'+esc(last.answer)+'」</p><p>AI 的反馈：'+esc(last.feedback)+'</p>'+(last.nextStep?'<p>'+esc(last.nextStep)+'</p>':'')+applicationEvidence(last)+'</section>';
  }
  function roundStars(result){
    if(!result)return '';
    return '<div class="ai-star-result" data-stars="'+result.stars+'"><strong role="img" aria-label="'+result.stars+' 颗星，满分三颗">'+
      '★'.repeat(result.stars)+'☆'.repeat(3-result.stars)+'</strong><p>本轮首答达标 '+result.correct+' / '+result.total+' 题 · '+(result.passed?'已通过':'再练一轮')+'</p></div>';
  }
  function renderFinished(){
    const sum=finishSummary;
    const award=root.ParkBadges.badge('ai',course.id);
    const modern=!course.legacy;
    const result=sum.lastStarResult;
    const showBadge=result?result.passed:record.history.at(-1)?.assessmentMode!=='practice';
    const awardView=showBadge?root.ParkBadges.awardStage(award,result?'本轮通过':'本轮探索留念',result?'完成了真实互动和随堂练习。':'完成了这轮动手与观察。'):'';
    main.innerHTML='<section class="ai-world">'+top('把发现带回家',result&&!result.passed?'本轮回顾':'本次基础探索已完成')+'<div class="ai-finish">'+awardView+
      '<div><h2>'+esc(course.title)+'</h2>'+roundStars(result)+checkReview(record.history.at(-1),sum.checkOutcome)+(modern&&course.artifact?'<p class="ai-mission-intro">这次完成的小作品：'+esc(course.artifact)+'</p>':'')+'<div class="ai-counts"><p>'+(modern?'必要真实互动':'本次真实实验')+' <strong>'+sum.liveCompleted+' / '+sum.expectedLive+'</strong></p>'+(modern?(sum.optionalLiveTotal?'<p>额外求助 <strong>'+sum.optionalLiveCompleted+' 次</strong> · 选择跳过 <strong>'+sum.optionalLiveSkipped+' 次</strong></p>':''):'<p>案例演练 <strong>'+sum.rehearsalCompleted+'</strong></p>')+'</div>'+
      '<p>'+(sum.liveCompleted<sum.expectedLive?'还有真实实验没有进行，可以以后连接后再来探索。':'真实回应已经一起核对过，仍可以换材料试一试。')+'</p>'+companionMarkup()+(result?action('restart','再练一轮','ai-primary'):'')+action('home','回到课程',result?'ai-secondary':'ai-primary')+'</div></div>'+messages()+'</section>';
    if(showBadge)root.ParkBadges.reveal(main.querySelector('.badge-reveal'));
  }
  function openParent(){if(pane!=='parent')parentReturn=pane;if(course)save();cancelWork();entryPending=false;clear();pane='parent';parent={provider:'',models:[],model:'',draftId:null,tested:false,query:'',filter:'all',voiceEnabled:false};render();connection.status().then(()=>{if(pane==='parent')render();});}
  function modelRows(){
    const terms=parent.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return parent.models.filter(m=>terms.every(q=>(m.id+' '+m.name).toLowerCase().includes(q))).filter(m=>{
      if(parent.filter==='image')return m.inputModalities?.includes('image');
      if(parent.filter==='free')return m.id==='openrouter/free'||m.id.endsWith(':free');
      if(parent.filter==='text')return !m.inputModalities?.includes('image');return true;
    });
  }
  function renderModelList(){
    const area=main.querySelector('#ai-model-list');if(!area)return;
    const matches=modelRows();
    area.innerHTML=matches.slice(0,35).map(m=>'<button type="button" class="ai-model" '+(job?'disabled':'')+' data-ai-model="'+esc(m.id)+'" aria-pressed="'+(m.id===parent.model)+'"><span><strong>'+esc(m.name||m.id)+'</strong><code>'+esc(m.id)+'</code></span><span>'+((m.inputModalities||[]).includes('image')?'文字＋看图':'仅文字 / 图片待核对')+'</span>'+
      (parent.provider==='deepseek'&&m.id==='deepseek-flash'?'<b>课程推荐候选</b>':'')+'<small>'+(m.id==='openrouter/free'?'免费路由，会变化底层型号':m.id.endsWith(':free')?'免费型号，仍有额度限制':'按平台价格与用量计费')+'</small></button>').join('')+
      (matches.length>35?'<p>还有 '+(matches.length-35)+' 项，请缩小关键词或筛选范围。</p>':'')+(!matches.length?'<p>没有匹配的型号，请换个关键词。</p>':'');
  }
  function renderParent(){
    const status=connection.snapshot(),config=status.config,visionRequired=!!lessons.get(pendingLessonId||course?.id)?.stages.some(s=>s.requiresImage),optionalDrawing=needsVision()&&!visionRequired;
    if(!status.available){
      main.innerHTML='<section class="ai-world ai-parent">'+top(officialPages()?'打开可连接的 AI 课堂':'检查家庭 AI 服务','家长准备 · 选择可用入口',{showParent:false})+
        '<section class="ai-setup-unavailable">'+unavailableHelp()+action('refresh-status','重新检查连接','ai-secondary')+'</section>'+messages()+'</section>';return;
    }
    const invitation=status.invitationAvailable,manual=status.manualAvailable!==false;
    const invitationForm=invitation?'<section class="ai-invitation"><div class="ai-invitation-heading"><img src="'+artPath('assets/ai/xueya.webp')+'" alt="雪芽陪家长连接 AI"><div><p class="ai-eyebrow">朋友体验</p><h2>使用邀请码</h2><p>不用创建 Key，连接后就能和孩子一起开始。</p></div></div><form data-ai-form="invite"><label for="ai-invite-code">邀请码</label><input id="ai-invite-code" type="password" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="填写朋友给你的邀请码" '+(job?'disabled':'')+'><label class="ai-remember-invite"><input id="ai-remember-invite" type="checkbox" checked '+(job?'disabled':'')+'>在这个浏览器记住邀请码</label><button class="ai-primary" type="submit" '+(job?'disabled':'')+'>'+(job?'正在验证与测试…':'验证邀请码并连接 →')+'</button></form><p class="ai-small">固定使用 OpenRouter Free，不切换到付费模型。免费额度由大家共用，平台繁忙或额度用完时请稍后再试。</p><p class="ai-small">记住后下次进入会自动尝试连接；可在这里断开并忘记邀请码。设置只保存在当前网址的浏览器中，不写入孩子档案或备份。</p></section>':'';
    main.innerHTML='<section class="ai-world ai-parent">'+top(invitation?'选择一种方式连接 AI':'由家长选择 AI 服务',invitation?'家长配置 · 邀请码或自己的 Key':'家长配置 · 两家均可选',{showParent:false})+
      (config?'<p class="ai-current-config">当前生效：'+(config.mode==='invite'?'邀请码体验 · ':'')+esc(config.provider+' · '+config.model)+action('disconnect',config.mode==='invite'||status.remembered?'断开并忘记邀请码':'断开并清除 Key','ai-secondary',job?'disabled':'')+'</p>':status.remembered?'<p class="ai-current-config">这个浏览器记住了邀请码。'+action('retry-invitation','用记住的邀请码重试','ai-secondary',job?'disabled':'')+action('forget-invitation','忘记邀请码','ai-secondary',job?'disabled':'')+'</p>':'')+
      (invitation&&status.message?'<p class="ai-notice" role="status">'+esc(status.message)+'</p>':'')+
      invitationForm+(invitation?'<details class="ai-own-key" '+(parent.provider?'open':'')+'><summary>使用自己的 OpenRouter / DeepSeek Key</summary>':'')+
      (manual?(
      '<ol class="ai-parent-steps" aria-label="连接步骤"><li data-current="'+!parent.draftId+'" data-completed="'+!!parent.draftId+'">1 · 连接 Key</li><li data-current="'+(!!parent.draftId&&!parent.tested)+'" data-completed="'+parent.tested+'">2 · 选模型并测试</li><li data-current="'+parent.tested+'">3 · 开始探索</li></ol>'+
      '<p><strong>AI 连接是本课程的必要准备。</strong>小北和雪芽会带孩子看真实回应。'+(pendingLessonId?'连接后将继续「'+esc(lessons.get(pendingLessonId).title)+'」。':'完成连接后再选择课程。')+'</p>'+
      '<p>服务商与型号都不会预选。先连接对应 Key、读取列表，再选择和测试。Key 只在家庭连接器的本次会话中保留，重启或断开后需要重新连接。</p>'+
      (visionRequired?'<p class="ai-notice">这节课包含看图实验，请选择支持图片并通过看图测试的模型。</p>':'')+
      (optionalDrawing?'<p class="ai-notice">刚才附了自己的草图，发送它需要看图能力。也可以回到课堂，选择这次不附草图，只用文字继续。</p>':'')+
      (
      '<form data-ai-form="connect"><fieldset class="ai-provider-options" '+(job?'disabled':'')+'><legend>1. 选择服务商</legend>'+['openrouter','deepseek'].map(id=>'<label><input type="radio" name="ai-provider" value="'+id+'" '+(parent.provider===id?'checked':'')+'><span>'+({openrouter:'OpenRouter',deepseek:'DeepSeek'}[id])+'</span></label>').join('')+'</fieldset>'+
      '<label for="ai-api-key">2. 填写该服务的 Key</label><input id="ai-api-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="在所选官方平台创建自己的 Key">'+
      '<p class="ai-small">两家的 Key 不通用。Key 由家庭连接器在本次会话中保管，不写入学习档案、浏览器存储或备份。</p><button class="ai-primary" type="submit" '+(!parent.provider||job?'disabled':'')+'>连接并读取模型列表</button></form>'+
      (parent.draftId?'<section class="ai-model-picker"><h2>3. 搜索并选择模型</h2><p>已连接 '+esc(parent.provider)+'，仍需明确选择型号。推荐不等于选中。</p><div class="ai-model-tools"><input id="ai-model-search" type="search" placeholder="搜索名称或模型 ID" value="'+esc(parent.query)+'"><select id="ai-model-filter"><option value="all">全部型号</option><option value="image">支持看图</option><option value="text">仅文字 / 待核对</option><option value="free">免费选项</option></select>'+action('refresh-models','刷新列表','ai-secondary')+'</div><div id="ai-model-list"></div>'+
      '<p>当前选择：<strong>'+esc(parent.model||'尚未选择')+'</strong></p>'+action('test-model','4. 测试文字与看图能力','ai-secondary',(!parent.model||job?'disabled':''))+
      '<p class="ai-small">测试会产生少量调用。接口声明能力与测试通过是两件事，按当前课程需要分项检查。</p>'+
      '<label class="ai-voice-toggle"><input id="ai-enable-voice" type="checkbox" '+(parent.voiceEnabled?'checked':'')+'>启用短句语音转写（独立用量，先确认文字再提交）</label>'+
      '<p class="ai-small">'+(parent.provider==='openrouter'?'转写使用 fish-audio/transcribe-2-pro:free；不可用时不改用付费型号。':'转写使用 DeepSeek 官方 ASR，按音频时长计费。')+'</p>'+action('apply-model','连接完成，开始探索 →','ai-primary',(!parent.tested||job||visionRequired&&!parent.capabilities?.image?'disabled':''))+'</section>':'') )+
      '<details class="ai-platform-help"><summary>怎样创建 Key、查看用量？</summary><p>Key 是调用凭证；付费路线需要准备账户余额，不购买他人提供的 Key。由家长在所选官方平台管理。</p><p><a href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener">OpenRouter Key 管理</a> · <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">DeepSeek Key 管理</a> · <a href="https://platform.deepseek.com/usage" target="_blank" rel="noopener">DeepSeek 用量</a></p></details>'):'<p>这个静态网址支持邀请码直连。若想填写自己的 OpenRouter 或 DeepSeek Key，请使用已连接家庭服务的 AI 体验站；两个网址的学习记录分别保存。</p>'+(officialPages()?experienceEntry():''))+
      (invitation?'</details>':'')+messages()+
      (config?.mode==='invite'&&!course&&!pendingLessonId?action('home','连接完成，选择课程 →','ai-primary',job?'disabled':''):'')+
      (course||pendingLessonId?action('return-activity','连接后继续刚才的课程 →','ai-primary',(!connected(status)||job||visionRequired&&!config?.capabilities?.image?'disabled':'')):'')+'</section>';
    if(parent.draftId){main.querySelector('#ai-model-filter').value=parent.filter;renderModelList();}
  }
  async function parentJob(fn){
    if(job)return;const token=++generation;job=new AbortController();clear();render();
    try{await fn(job.signal,()=>token===generation&&pane==='parent');}
    catch(problem){if(problem.name!=='AbortError'&&token===generation)error=problem.message;}
    finally{if(token===generation){job=null;render();}}
  }
  async function parentAction(name){
    if(name==='retry-invitation')return parentJob(async(signal,current)=>{const result=await connection.retryInvitation(signal);if(current())announce(result.storageWarning||'免费模型已重新连接，可以继续探索。');});
    if(name==='refresh-status'){
      const token=generation,owner=learners.current()?.id;
      await connection.status();
      if(token===generation&&owner===learners.current()?.id&&pane==='parent')render();return;
    }
    if(name==='refresh-models')return parentJob(async (signal,current)=>{const data=await connection.models(parent.draftId,signal);if(!current())return;parent.models=data.models;parent.tested=false;if(!parent.models.some(m=>m.id===parent.model))parent.model='';announce('列表已刷新，应用前需要重新测试所选型号。');});
    if(name==='test-model')return parentJob(async (signal,current)=>{const data=await connection.test(parent.draftId,parent.model,signal);if(!current())return;parent.tested=data.tested;parent.capabilities=data.capabilities;announce(data.capabilities.image?'文字与本次看图测试通过。':'文字测试通过；看图活动仍需要支持图片的型号。');});
    if(name==='apply-model'){
      let applied=false;
      await parentJob(async (signal,current)=>{await connection.apply(parent.draftId,parent.model,parent.voiceEnabled,signal);if(!current())return;parent.draftId=null;parent.models=[];parent.model='';parent.tested=false;applied=true;announce('连接已完成，可以开始探索。');});
      if(applied){if(pendingLessonId||course)await openLesson(pendingLessonId||course.id);else home();}return;
    }
    if(name==='forget-invitation')return parentJob(async(signal,current)=>{await connection.forgetInvitation();if(current())announce('已忘记邀请码。课程草稿和档案仍保留。');});
    if(name==='disconnect')return parentJob(async (signal,current)=>{await connection.clear(signal);if(!current())return;parent={provider:'',models:[],model:'',draftId:null,tested:false,query:'',filter:'all',voiceEnabled:false};announce('连接已断开，保存的邀请码和本次密钥已清除。课程草稿已保留。');});
  }
  let downloadId=null;
  function syncDownload(id=null){
    if(id===downloadId)return;
    if(downloadId)root.ParkDownloads?.leave();
    downloadId=id;
    if(id)root.ParkDownloads?.focus('ai',id);
  }
  function render(){
    sketchController?.destroy();sketchController=null;
    const focused=document.activeElement,attributes=['data-ai-choice','data-ai-brief-item','data-ai-item','data-ai-group','data-ai-model','data-ai-action'];
    const focus=focused && attributes.map(k=>focused.hasAttribute(k)?'['+k+'="'+CSS.escape(focused.getAttribute(k))+'"]':null).find(Boolean);
    const oldPane=renderedPane,scrollY=window.scrollY;
    main.classList.toggle('ai-root',!!pane);main.dataset.screen='ai';
    if(pane==='home')renderHome();else if(pane==='intro')renderIntro();else if(pane==='teaching')renderTeaching();
    else if(pane==='activity')renderActivity();else if(pane==='learning-check')renderLearningCheck();else if(pane==='parent')renderParent();else if(pane==='finished')renderFinished();
    main.querySelector('.ai-world')?.style.setProperty('--ai-scene-image','url("'+artPath('assets/ai/scene.webp')+'")');
    fillCanvases();if(pane==='activity')mountDrawings();renderedPane=pane;
    // Only a lesson that passed requireConnection() and started a round can auto-prepare.
    syncDownload(!pendingLessonId && record?.active && ['intro','teaching','activity','learning-check'].includes(pane) ? course.id : null);
    if(oldPane===pane){if(focus)main.querySelector(focus)?.focus({preventScroll:true});window.scrollTo(0,scrollY);}
    else{main.focus({preventScroll:true});window.scrollTo(0,0);}
  }
  async function onAction(name,button){
    clear();
    if(name?.startsWith('sketch-')&&name!=='sketch-help'&&(!sketchEnabled(stage())||job||pendingReview||recorder||startingVoice))return;
    if(['refresh-status','refresh-models','test-model','apply-model','disconnect','forget-invitation','retry-invitation'].includes(name))return parentAction(name);
    if((['return-activity','teach','teach-next','begin','next','restart','send','edit-brief','choose-project','skip-optional','decision-own','decision-revise','submit-application'].includes(name)||name==='record'&&!recorder)&&!await requireConnection())return;
    switch(name){
      case 'home':home();break;
      case 'start-first':openLesson(lessons.list().find(l=>!root.ParkDirectory.courseFinished('ai',l.id))?.id || lessons.list()[0]?.id);break;
      case 'parent':openParent();break;
      case 'return-activity':if(pendingLessonId)return openLesson(pendingLessonId);stopSpeech();pane=parentReturn||'activity';if(pane==='activity')refresh();render();break;
      case 'teach':stopSpeech();teachingIndex=0;pane='teaching';render();break;
      case 'teach-next':stopSpeech();if(teachingIndex<course.teaching.length-1)teachingIndex++;else pane='activity';render();break;
      case 'begin':stopSpeech();pane='activity';render();break;
      case 'listen':await listen();break;
      case 'sketch-help':await listen('sketch-help');break;
      case 'sketch-open':sketchEditorOpen=true;draft.drawingAttached=false;draft.drawingHash='';draft.checked=false;draft.confirmedPlanStamp='';save();render();break;
      case 'sketch-attach':await attachDrawing();break;
      case 'sketch-remove':draft.drawingAttached=false;draft.drawingHash='';draft.checked=false;draft.confirmedPlanStamp='';save();render();break;
      case 'sketch-clear':{const old=root.AiSketch.normalize(draft.drawing);changeDrawing(root.AiSketch.empty(),{undo:old});break;}
      case 'sketch-undo':{
        if(!root.AiSketch.hasInk(draft.drawing)&&root.AiSketch.hasInk(draft.drawingUndo))changeDrawing(draft.drawingUndo);
        else{const value=root.AiSketch.normalize(draft.drawing)||root.AiSketch.empty();value.strokes.pop();changeDrawing(value);}break;
      }
      case 'sketch-reuse':{const previous=earlierDrawing(stage());if(previous){draft={...draft,drawing:root.AiSketch.normalize(previous.inputDrawing),drawingUndo:null,drawingAttached:false,drawingHash:'',checked:false,confirmedPlanStamp:''};save();await attachDrawing();}break;}
      case 'buddy':stopSpeech();learners.set('ai.companion',button.dataset.aiBuddy);render();break;
      case 'decision-reread':{
        if(pane==='activity'&&decisionChoice(stage())?.route==='reflect')main.querySelector('.ai-decision-materials')?.focus();
        break;
      }
      case 'decision-own':{
        if(pane!=='activity'||!['own','reflect'].includes(decisionChoice(stage())?.route))return;
        if(decisionChoice(stage()).route==='reflect'){
          const own=stage().choices.find(item=>item.route==='own');
          if(own)draft.selectedIds=[own.id];
        }
        draft.independentDecision=true;next();break;
      }
      case 'decision-revise':{
        if(pane!=='activity')return;
        save();cancelWork();record=progress.beginDecisionRevision(course.id);refresh();render();main.querySelector('#ai-request-text')?.focus();break;
      }
      case 'decision-return':{
        if(!record.active.decisionRevision||job||pendingReview||recorder||startingVoice)return;
        save();cancelWork();record=progress.returnToDecision(course.id);refresh();render();break;
      }
      case 'check':check();break;
      case 'next':next();break;
      case 'confirm-follow-up':{
        const item=followUpChoice(stage());if(!item)return;
        draft.followUpChoiceId=item.id;next();break;
      }
      case 'try-activity':{
        const s=stage(),item=followUpChoice(s);if(s.type!=='reflect'||!item)return;
        draft.choiceId='';draft.followUpChoiceId='';draft.completed=false;
        save();announce(item.followUpPrompt);render();main.querySelector('[data-ai-reflect-choice]')?.focus();break;
      }
      case 'plan-words':case 'plan-cards':{
        if(pane!=='activity'||stage()?.planEntry!=='card-or-words')return;
        draft.planMode=name==='plan-words'?'words':'cards';draft.checked=false;
        save();render();main.querySelector(draft.planMode==='words'?'#ai-reflection':'[data-ai-item]')?.focus();break;
      }
      case 'read-goal':{
        if(pane!=='intro'&&pane!=='finished')return;
        const round=[pane==='intro'?record.active:null,record.history.at(-1)].find(r=>r&&r.sessionId===button.dataset.aiRound);
        await playLearningClip(goalVoice(round),'ai:learning-goal');break;
      }
      case 'read-practice-guide':{
        if(pane==='intro')await playLearningClip(record.active.learningCheck?.guide?.voicePath,'ai:practice-guide');
        break;
      }
      case 'read-method':{
        await playLearningClip(pageMethod()?.voicePath,'ai:method-example');
        break;
      }
      case 'read-artifact':{
        const round=pane==='learning-check'?record.active:pane==='finished'?record.history.at(-1):null;
        if(round?.sessionId===button.dataset.aiRound&&round.learningCheck?.bridge?.mode==='invitation-card')
          await playLearningClip(round.learningCheck.bridge.voicePath,'ai:invitation-card');
        break;
      }
      case 'read-bridge':{
        if(pane==='learning-check'&&pendingBridge())await playLearningClip(record.active.learningCheck.bridge.voicePath,'ai:work-bridge');
        break;
      }
      case 'bridge-oral':case 'pick-bridge':{
        if(pane!=='learning-check'||!pendingBridge())return;
        stopSpeech();record=progress.pickBridge(course.id,button.dataset.aiRound,Number(button.dataset.bridgeSlot));clear();render();break;
      }
      case 'complete-bridge':{
        if(pane!=='learning-check'||!pendingBridge())return;
        stopSpeech();record=progress.completeBridge(course.id,button.dataset.aiRound);clear();render();main.querySelector('.ai-learning-check h2')?.focus();break;
      }
      case 'read-check':{
        if(pane==='learning-check')await playLearningClip((currentCheckQuestion()||currentApplication())?.voicePath,'ai:learning-check');
        break;
      }
      case 'answer-check':{
        if(pane!=='learning-check')return;
        stopSpeech();record=progress.answerCheck(course.id,button.dataset.aiQuestion,button.dataset.aiChoice);render();break;
      }
      case 'next-check':{
        if(pane!=='learning-check'||button.dataset.aiQuestion!==currentCheckQuestion()?.id)return;
        stopSpeech();const a=record.active;
        if(a.checkIndex===a.learningCheck.questions.length-1&&!a.learningCheck.application)finishRound();
        else{record=progress.nextCheck(course.id,button.dataset.aiQuestion);render();main.querySelector('.ai-learning-check h2')?.focus();}
        break;
      }
      case 'next-application':
        if(pane==='learning-check'&&!job){
          stopSpeech();record=progress.nextApplication(course.id,button.dataset.aiRound,button.dataset.aiTask);
          clear();render();main.querySelector('.ai-application-check h2')?.focus();
        }
        break;
      case 'submit-application':await submitApplication();break;
      case 'revise-application':if(pane==='learning-check'&&currentApplication()&&!job)main.querySelector('#ai-application-answer')?.focus();break;
      case 'finish-application':if(pane==='learning-check'&&currentApplication()&&!job){stopSpeech();finishRound();}break;
      case 'skip-optional':save();cancelWork();record=progress.skipOptional(course.id);refresh();pane='activity';announce('这次没有请求额外帮助，自己的选择已保留。');render();break;
      case 'move-story-card':{
        const story=storyRevision(stage());
        const i=story?.order.indexOf(button.dataset.card);
        if(!(i>0))return;
        const order=story.order.slice();
        [order[i-1],order[i]]=[order[i],order[i-1]];
        draft.order=order;draft.completed=false;save();render();
        main.querySelector('[data-ai-action="move-story-card"][data-card="'+(i===1?order[1]:button.dataset.card)+'"]')?.focus();
        break;
      }
      case 'undo-order':draft.order=(draft.order||[]).slice(0,-1);draft.checked=false;save();render();break;
      case 'invitation-mode':{
        const s=stage(),mode=button.dataset.mode;
        if(pane!=='activity'||!s.invitationCard||!['reply','cards','write'].includes(mode)||draft.choiceId===mode)return;
        const {reply}=invitationMaterials(s);
        if(mode==='reply'&&!canCopyInvitation(reply))return;
        if(mode==='write')draft.text=draft.value??draft.text??'';
        else draft.text=mode==='reply'?reply.text:assembledInvitation(s);
        draft.choiceId=mode;save();render();
        if(mode==='write')main.querySelector('#ai-invitation-text')?.focus();
        break;
      }
      case 'match-reply':{
        const s=stage(),key=button.dataset.speaker;
        if(pane!=='activity'||!s?.matchReply||!roundMessages(s)||draft.choiceId==='reply'||!['words','reply'].includes(key))return;
        draft.choiceId=key;save();render();
        main.querySelector(key==='reply'?'[data-ai-action="next"]':'[data-ai-action="match-reply"][data-speaker="words"]')?.focus({preventScroll:true});
        break;
      }
      case 'trial-result':{
        const s=stage(),choice=s?.trial?.options.find(item=>item.id===button.dataset.outcome);
        if(pane!=='activity'||!choice)return;
        draft.choiceId=choice.id;save();render();
        main.querySelector('[data-ai-action="trial-result"][data-outcome="'+choice.id+'"]')?.focus({preventScroll:true});
        await listen('label:'+choice.label);break;
      }
      case 'spoken-reflection':draft.completed=!draft.completed;save();render();break;
      case 'confirm-input':draft.text=main.querySelector('#ai-request-text').value;draft.confirmedPlanStamp=confirmationStamp(stage(),requestPlan(stage(),connection.snapshot().config));draft.checked=!!draft.confirmedPlanStamp;save();render();break;
      case 'edit-brief':case 'choose-project':{
        const id=name==='choose-project'?'ai-12-stage-1':'ai-12-stage-2';
        save();cancelWork();record=progress.revisit(course.id,id);refresh();pane='activity';clear();render();break;
      }
      case 'send':await send();break;
      case 'new-attempt':draft.requestId='';draft.attemptInput='';draft.contextStamp='';draft.checked=false;save();announce('已准备新尝试，确认文字后再点击提交。');render();break;
      case 'clarify-response':{
        if(job||pendingReview||!stage()?.expressionInput||requestPlan(stage(),connection.snapshot().config)?.remaining<=0)return;
        draft.requestId='';draft.attemptInput='';draft.contextStamp='';draft.checked=false;draft.confirmedPlanStamp='';save();announce('请补充自己的说明，核对图片和文字后再发；还没有发送新请求。');render();main.querySelector('#ai-request-text')?.focus();main.querySelector('#ai-request-text')?.scrollIntoView({block:'center'});break;
      }
      case 'restart':save();cancelWork();record=progress.start(course.id,{restart:true,requireLive:true});refresh();pane='intro';clear();render();break;
      case 'cancel':cancelWork();announce('这次等待已取消，没有自动重发。');render();break;
      case 'record':await recording();break;
      case 'use-transcription':draft.text=transcription;draft.checked=false;transcription=null;save();render();break;
      case 'drop-transcription':transcription=null;render();break;
      case 'approve-response':if(pendingReview){record=progress.recordResult(course.id,pendingReview);pendingReview=null;refresh();render();}break;
      case 'reject-response':if(pendingReview)record=progress.recordResult(course.id,{...pendingReview,status:'unusable',text:'',reviewed:false});pendingReview=null;announce('已保留任务，没有展示这份回应。可以先动手或看看案例。');render();break;
      case 'rehearsal':record=progress.recordResult(course.id,{stageId:stage().id,sessionId:record.active.sessionId,source:'rehearsal',text:stage().rehearsal,reviewed:true});refresh();render();break;
    }
  }
  main.addEventListener('click',event=>{
    if(!pane)return;
    const button=event.target.closest('[data-ai-action],[data-ai-course],[data-ai-legacy-course],[data-ai-brief-item],[data-ai-reflect-choice],[data-ai-invitation-piece],[data-ai-item],[data-ai-comparison],[data-ai-group],[data-ai-model],[data-buddy-action],[data-ai-quantity]');
    if(!button || button.disabled)return;
    try{
      if(button.dataset.aiCourse)return openLesson(button.dataset.aiCourse);
      if(button.dataset.aiLegacyCourse)return openLesson(button.dataset.aiLegacyCourse);
      if(button.dataset.buddyAction){const card=button.closest('[data-buddy]');if(!card)return;if(button.dataset.buddyAction==='pick'){stopSpeech();learners.set('ai.companion',card.dataset.buddy);render();}else listen('welcome',card.dataset.buddy).catch(fail);return;}
      if(button.dataset.aiModel){if(job)return;parent.model=button.dataset.aiModel;parent.tested=false;render();return;}
      if(button.dataset.aiQuantity){if(!/^[1-6]$/.test(button.dataset.aiQuantity))return;draft.value=button.dataset.aiQuantity;draft.checked=false;save();render();return;}
      if(button.dataset.aiComparison){if(!stage().evidence?.comparisons?.some(c=>c.id===button.dataset.aiComparison))return;draft.choiceId=button.dataset.aiComparison;save();render();return;}
      if(button.dataset.aiInvitationPiece){
        const s=stage();if(pane!=='activity'||!s.invitationCard||draft.choiceId!=='cards')return;
        const [slot,id]=button.dataset.aiInvitationPiece.split(':');
        if(!['guest','activity'].includes(slot))return;
        const item=invitationMaterials(s)[slot]?.choices.find(choice=>choice.id===id);if(!item)return;
        draft.assignments={...draft.assignments,[slot]:draft.assignments?.[slot]===id?'':id};
        draft.text=assembledInvitation(s);save();render();
        main.querySelector('[data-ai-invitation-piece="'+slot+':'+id+'"]')?.focus({preventScroll:true});
        listen('label:'+item.label).catch(fail);return;
      }
      if(button.dataset.aiReflectChoice){const item=stage().responseOptions?.find(item=>item.id===button.dataset.aiReflectChoice);if(!item)return;draft.choiceId=item.id;draft.followUpChoiceId='';draft.completed=true;save();render();if(item.followUpPrompt)main.querySelector('[data-ai-follow-up]')?.focus();listen('label:'+item.label).catch(fail);return;}
      if(button.dataset.aiBriefItem){
        const s=stage();if(!s?.brief)return;
        const b=briefState(s),item=b.items.find(item=>item.id===button.dataset.aiBriefItem);if(!item)return;
        const selected=b.selected.map(item=>item.id);
        if(!selected.includes(item.id)&&selected.length>=s.brief.maxSelections){announce('最多选两张。想换一张，可以先点掉已选的卡。');render();return;}
        draft.selectedIds=selected.includes(item.id)?selected.filter(id=>id!==item.id):selected.concat(item.id);draft.checked=false;draft.completed=false;
        save();render();listen('label:'+item.label).catch(fail);return;
      }
      if(button.dataset.aiItem){
        const s=stage(),id=button.dataset.aiItem;draft.checked=false;
        const item=[...(s.items||[]),...(s.choices||[])].find(item=>item.id===id);
        if(!item)return;
        if(item)listen('label:'+item.label).catch(fail);
        if(s.decisionLoop){draft.independentDecision=false;if(!draft.firstDecisionId)draft.firstDecisionId=id;}
        if(s.type==='plan'){
          if(s.planEntry==='own-words')return;
          if(s.planEntry==='card-or-words')draft.planMode='cards';
          const ids=draft.selectedIds||[];
          if(ids.includes(id))draft.selectedIds=ids.filter(v=>v!==id);
          else if((s.maxSelections||1)===1)draft.selectedIds=[id];
          else if(ids.length<(s.maxSelections||1))draft.selectedIds=ids.concat(id);
          else{announce('先取消一张已选的卡，再换自己的选择。');render();return;}
        }
        else if(s.type==='sort')selectedCard=id;
        else if(s.type==='sequence'){const order=draft.order||[];draft.order=order.includes(id)?order.filter(v=>v!==id):order.concat(id);}
        else if(s.type==='choose'||s.type==='review'){draft.selectedIds=[id];draft.followUpChoiceId='';}
        else{const ids=draft.selectedIds||[];draft.selectedIds=ids.includes(id)?ids.filter(v=>v!==id):ids.concat(id);}
        save();render();
        if(item.followUpPrompt)main.querySelector('[data-ai-follow-up]')?.focus();
        if(s.decisionLoop&&['own','reflect'].includes(decisionChoice(s)?.route))main.querySelector('[data-ai-decision]')?.focus();
        return;
      }
      if(button.dataset.aiGroup){const group=stage().groups?.find(group=>group.id===button.dataset.aiGroup);if(group)listen('label:'+group.label).catch(fail);if(selectedCard){draft.assignments={...draft.assignments,[selectedCard]:button.dataset.aiGroup};draft.checked=false;selectedCard=null;save();render();}return;}
      onAction(button.dataset.aiAction,button).catch(fail);
    }catch(problem){fail(problem);}
  });
  main.addEventListener('input',event=>{
    if(event.target.id==='ai-invitation-text'&&pane==='activity'&&stage()?.invitationCard&&draft.choiceId==='write'){
      draft.text=event.target.value;draft.value=draft.text;
      try{
        save();
        const preview=main.querySelector('[data-ai-invitation-preview]'),next=main.querySelector('[data-ai-action="next"]');
        if(preview)preview.textContent=draft.text||'把你想说的邀请放在这里。';
        if(next)next.disabled=!completeEnough(stage());
      }catch(problem){fail(problem);}
      return;
    }
    if(event.target.id==='ai-decision-note'&&pane==='activity'&&stage()?.decisionLoop){
      draft.reason=event.target.value;draft.independentDecision=false;
      try{save();const own=main.querySelector('[data-ai-action="decision-own"]');if(own)own.textContent=draft.reason.trim()?'就用我写的办法，继续 →':'我已讲给家人听，就用我的办法 →';}
      catch(problem){fail(problem);}return;
    }
    if(event.target.id==='ai-model-search'){parent.query=event.target.value;renderModelList();return;}
    if(event.target.matches('[data-ai-practice-witness]')){
      if(pane!=='learning-check'||!pendingBridge())return;
      try{
        record=progress.confirmPractice(course.id,event.target.dataset.aiRound,event.target.checked);
        const response=record.active.bridgeResponse;
        main.querySelector('[data-ai-action="complete-bridge"]').disabled=!response.draft.trim()&&!response.parentWitnessed;
      }catch(problem){fail(problem);}
      return;
    }
    if(event.target.id==='ai-bridge-answer'){
      if(pane!=='learning-check'||!pendingBridge())return;
      try{
        record=progress.saveBridgeDraft(course.id,record.active.sessionId,event.target.value);
        const response=record.active.bridgeResponse,next=main.querySelector('[data-ai-action="complete-bridge"]');
        if(next)next.disabled=!response.draft.trim()&&!response.parentWitnessed&&response.spokenAbout==null;
      }catch(problem){fail(problem);}
      return;
    }
    if(event.target.id==='ai-application-answer'){
      const task=currentApplication();if(pane!=='learning-check'||!task||job)return;
      try{
        record=progress.saveApplicationDraft(course.id,task.id,event.target.value);
        const response=progress.applicationState(record.active,task),{draft:value,last}=response,matches=last?.answer===value.trim();
        const actions=main.querySelector('[data-application-actions]');
        if(actions)actions.innerHTML=applicationActions(response);
        const review=main.querySelector('[data-application-review]');
        if(last&&review&&review.dataset.current!==String(matches)){
          review.dataset.current=String(matches);
          review.innerHTML=applicationFeedback(last,matches);
        }
      }catch(problem){fail(problem);}
      return;
    }
    if(event.target.id==='ai-reflection'||event.target.id==='ai-request-text'){
      draft.text=event.target.value;draft.checked=false;
      try{save();const next=main.querySelector('[data-ai-action="next"]');if(next)next.disabled=!completeEnough(stage());const send=main.querySelector('[data-ai-action="send"]');if(send)send.disabled=true;
        const plan=requestPlan(stage(),connection.snapshot().config),confirm=main.querySelector('[data-ai-action="confirm-input"]');if(confirm){confirm.setAttribute('aria-pressed','false');confirm.disabled=!plan?.canSend||!!job;}
        const preview=main.querySelector('[data-ai-complete-request]');if(preview)preview.textContent=plan?.input||'先准备好要求，再回来核对。';
        const summary=main.querySelector('[data-ai-brief-summary]');if(summary)summary.textContent=briefSummary(stage());
        const planSummaryNode=main.querySelector('[data-ai-plan-summary]');if(planSummaryNode)planSummaryNode.textContent=planSummary(stage());
      }catch(problem){fail(problem);}
    }
  });
  main.addEventListener('change',event=>{
    if(event.target.name==='ai-provider'){parent={provider:event.target.value,models:[],model:'',draftId:null,tested:false,query:'',filter:'all',voiceEnabled:false};clear();render();}
    if(event.target.id==='ai-model-filter'){parent.filter=event.target.value;renderModelList();}
    if(event.target.id==='ai-enable-voice')parent.voiceEnabled=event.target.checked;
  });
  main.addEventListener('submit',event=>{
    if(event.target.dataset.aiForm==='invite'){
      event.preventDefault();if(job)return;
      const input=event.target.querySelector('#ai-invite-code'),code=input.value,remember=!!event.target.querySelector('#ai-remember-invite')?.checked;input.value='';
      if(!code.trim()){error='请填写朋友给你的邀请码。';render();return;}
      parentJob(async(signal,current)=>{const result=await connection.unlockInvitation(code,remember,signal);if(current())announce(result.storageWarning||'邀请码已验证，免费模型连接完成。可以开始探索了。');}).catch(fail);return;
    }
    if(event.target.dataset.aiForm!=='connect')return;event.preventDefault();
    const input=event.target.querySelector('#ai-api-key'),key=input.value;input.value='';
    if(!key.trim()){error='请填写所选服务的 Key。';render();return;}
    parentJob(async (signal,current)=>{const data=await connection.connect(parent.provider,key.trim(),signal);if(!current())return;parent.draftId=data.draftId;parent.models=data.models;parent.model='';parent.tested=false;announce('已读取列表。型号仍未选择，请搜索并点选。');}).catch(fail);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(recorder||startingVoice)){cancelWork();announce('录音已暂停，可以回来后重新说一句。');if(pane==='activity')render();}});
  root.AiGlacier=Object.freeze({open(id){if(id)return openLesson(id);else home();},leave(){if(course)save();syncDownload();cancelWork();progress.leave();pane='';course=null;pendingLessonId=null;entryPending=false;main.classList.remove('ai-root');},
    discard(){syncDownload();cancelWork();progress.discard();pane='';course=null;record=null;pendingLessonId=null;entryPending=false;},pause(){stopSpeech();if(job||recorder||startingVoice){cancelWork();announce('活动已暂停，没有自动重发请求。');render();}},unpause(){},
    active:()=>course?{...course,subject:'ai'}:null,summary:id=>progress.summary(id),recent:()=>progress.recent(),openParent,
    lessonMedia:Object.freeze({voiceIndex,scenePath,pictureFor}),isOpen:()=>!!pane});
})(globalThis);
