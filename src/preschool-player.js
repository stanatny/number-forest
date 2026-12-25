(function(root){
  'use strict';
  const library=root.Preschool, esc=library.esc;
  const main=document.getElementById('main');
  const pals={chinese:[['shasha','沙沙'],['momo','墨墨']],english:[['paopao','Piper'],['fanfan','Finn']],math:[['lili','栗栗'],['songsong','松松']]};
  let course=null, data=null, snapshot=null, owner=null, key=null, pane=null, sessionClock=null;
  const en=()=>course?.subject==='english';
  const tr=(zh,eng)=>en()?eng:zh;
  const round=()=>data.active;
  let voiceRequest=0, lastAutoStory=null, pendingAuto=null;
  const stop=()=>{voiceRequest++;root.NumberForestSpeech.stop();};
  function buddyKey(){return course.subject==='math'?'math.companion':'pal.'+course.subject;}
  function buddy(){const pairs=pals[course.subject],id=root.ForestLearners.get(buddyKey());return pairs.find(p=>p[0]===id)||pairs[0];}
  function shuffled(items){
    const out=items.slice();
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
    return out;
  }
  function fresh(){
    let questionOrder = root.PreschoolQuestionOrder?.forCourse(course) ?? course.questions.map((_,i)=>i);
    if(course.shuffle)questionOrder=shuffled(questionOrder);
    return {activityEdition:3,questionOrder,phase:'teach',page:0,leaf:0,index:0,updatedAt:Date.now(),assistedBook:false,
      ...(course.priorQuestions ? {priorQuestionIndices:[]} : {}),
      ...(course.questions.some(q=>q.mathSteps)?{numericOnlyIndices:[]}:{}),
      answers:questionOrder.map(index=>({order:shuffled(course.questions[index].options.map((_,i)=>i)),draft:null,checked:null,first:null,corrected:false,hinted:false,elapsedMs:0,selections:[]}))};
  }
  const questionAt = index => library.questionFor(course, round(), index);
  function modelAnswer(q) { return q.forest?.response === 'model'; }
  function readyToCheck(q, ans) {
    if (q.reasoning && ans.reasoningChoice == null) return false;
    if (modelAnswer(q)) return root.PreschoolForestActivities.complete(q,ans);
    if (q.mathSteps) return root.BridgeCalculation.evaluateSteps(q,ans).complete;
    if (q.numberInput) return Boolean(ans.numberDraft);
    if (q.interaction) return root.PreschoolInteract.complete(q,ans.selections);
    return ans.draft != null;
  }
  function isCorrect(q, ans) {
    if (q.reasoning && ans.reasoningChoice !== q.reasoning.answer) return false;
    if (modelAnswer(q)) return root.PreschoolForestActivities.correct(q,ans);
    if (q.mathSteps) return root.BridgeCalculation.evaluateSteps(q,ans).correct;
    if (q.numberInput) return Number(ans.numberDraft) === q.numberInput.answer;
    if (q.interaction) return root.PreschoolInteract.correct(q,ans.selections);
    return ans.draft === q.answer;
  }
  function verifyOwner(){
    if(owner!==root.ForestLearners.current()?.id || key!==library.recordKey(course) || JSON.stringify(library.record(course))!==snapshot)
      throw Error(tr('另一页已更新本课，请返回目录再继续。','This lesson changed in another tab. Open it again from Lessons.'));
  }
  function save(){
    verifyOwner();
    if(snapshot===JSON.stringify(data))return;
    if(round())round().updatedAt=Date.now();
    root.ForestLearners.set(key,data);snapshot=JSON.stringify(data);
  }
  function stopClock(){
    if(sessionClock!==null && round()){round().answers[round().index].elapsedMs+=Math.max(0,Math.round(performance.now()-sessionClock));}
    sessionClock=null;
  }
  function startClock(){
    if(course && pane==='quiz' && round()?.answers[round().index]?.first===null && !document.hidden && !document.querySelector('dialog[open]') && sessionClock===null)sessionClock=performance.now();
  }
  function notice(msg){
    const box=main.querySelector('[data-pre-notice]');
    if(box){box.hidden=false;box.textContent=msg;}
  }
  function play(texts,onComplete,autoQuestion=false){
    const speaker=en()?buddy()[0]:'teacher';
    const request=++voiceRequest, selected=course, phrases=texts.filter(Boolean);
    pendingAuto=autoQuestion?request:null;
    const unavailable=()=>{if(request===voiceRequest && course===selected)notice(tr('这段录音暂未就绪，请再点一次。','This recording is not ready. Tap Listen to try again.'));};
    function playReady(){
      if(request!==voiceRequest || course!==selected || document.hidden)return;
      const map=root.PreschoolAudio?.[speaker] || {}, parts=[];
      for(const text of phrases){
        if(!map[text]){unavailable();return;}
        for(const url of [].concat(map[text]))parts.push({url,channel:'narration',playbackRate:en()?(speaker==='fanfan'?0.84:0.75):1,pauseAfterMs:260});
        parts[parts.length-1].pauseAfterMs=en()?650:350;
      }
      if(parts.length)root.NumberForestSpeech.playClips(parts,{onComplete,autoQuestion});
    }
    // Once primed, invoke play() inside the original tap for iOS media permission.
    if(phrases.every(text=>root.PreschoolAudio?.[speaker]?.[text])){playReady();return;}
    function waitForMap(){
      if(request!==voiceRequest || course!==selected)return;
      root.NumberForestCache.loadLessonSpeech(selected.id).then(playReady,unavailable);
    }
    if(root.NumberForestCache)waitForMap();
    else root.addEventListener('numberforest:cache-ready',waitForMap,{once:true});
  }
  function playStudioClips(clips,autoQuestion=false) {
    ++voiceRequest;
    root.NumberForestSpeech.playClips(clips.map(url=>({url,channel:'narration',playbackRate:1,pauseAfterMs:350})),{autoQuestion});
  }
  function speakQuestion(automatic=false){
    if(pane!=='quiz')return;
    const q=questionAt(round().index),speaker=en()?buddy()[0]:'teacher';
    const repeat=automatic && q.listen && lastAutoStory?.text===q.listen && lastAutoStory.speaker===speaker;
    const speech=library.questionSpeech(q,repeat);
    if(!speech)return;
    if(speech.clips){playStudioClips(speech.clips,automatic);return;}
    const cue=course.bridge && course.subject==='math' && q.readSteps && operationCue(q,round().answers[round().index]);
    play(cue ? speech.lines.concat(cue) : speech.lines,()=>{
      if(q.listen)lastAutoStory={text:q.listen,speaker};
    },automatic);
  }
  function talk(){
    stop();
    const id=buddy()[0], a=round()?.answers[round().index];
    const mood=pane==='result'?'finish':pane==='quiz' && a.first!==null?(a.checked===true?'correct':'retry'):'greeting';
    if(course.subject==='math'){
      const lines=root.NumberForestCharacterLinesById?.[id];
      const line=lines?.[{greeting:'curious',finish:'complete',retry:'retry',correct:'correct'}[mood]];
      if(line)root.NumberForestSpeech.speak(line,{character:id});
    }else{
      const audioKey=mood==='correct'?'correct':mood;
      root.NumberForestSpeech.playClips([{url:'assets/languages/voice/'+id+'-'+audioKey+'.mp3',channel:'character'}]);
    }
  }
  const button=(a,label,cls='',attr='')=>'<button type="button" class="'+cls+'" data-pre-action="'+a+'" '+attr+'>'+label+'</button>';
  const readBtn=(action,label)=>button(action,'♫ '+label,'pre-audio');
  function pageNav(prev,next,label){
    return '<nav class="pre-pages">'+button(prev,tr('上一页','Previous'),'text-button',label.first?'disabled':'')+
      '<span>'+label.index+' / '+label.total+'</span>'+button(next,label.next,'ll-primary')+'</nav>';
  }
  function guide(){
    const [id,name]=buddy(), a=round()?.answers[round().index];
    const pose=pane==='result'||a?.checked===true?'happy':pane==='quiz'&&a?.checked===false?'thinking':(course.subject==='math'?'idle':'wave');
    const path=course.subject==='math'?'assets/companion/'+id+'-'+pose+'.webp':'assets/languages/companions/'+id+'-'+pose+'.webp';
    return '<aside class="pre-guide">'+button('talk','<img src="'+path+'" alt=""><span>♫ '+esc(name)+'</span>','pre-pal','aria-label="'+esc(tr('听','Hear ')+name)+'"')+
      '<details><summary>'+tr('换伙伴','Change buddy')+'</summary>'+pals[course.subject].map(([k,n])=>button('buddy',esc(n),'text-button','data-id="'+k+'" aria-pressed="'+(id===k)+'"')).join('')+'</details></aside>';
  }
  function illustrate(page){
    return '<img class="pre-illustration" src="'+esc(page?.art||library.cover(course))+'" data-fallback-src="'+library.coverThumbnail(course)+'" alt="">';
  }
  // Word spotting is a teaching aid, with no answer key or score saved in the quiz.
  function wordSpot(find) {
    if(!find)return '';
    const [target,...words]=find;
    return '<div class="bridge-spot"><b>在卡片里点出“'+esc(target)+'”</b><div>'+words.map(word=>
      '<span>'+Array.from(word,ch=>button('spot',esc(ch),'','aria-pressed="false"')).join('')+'</span>'
    ).join('')+'</div><small role="status" aria-live="polite"></small></div>';
  }
  function teaching(){
    const a=round(), p=course.pages[a.page];
    const back=a.phase==='quiz';
    const material=p.board ? root.BridgeMathBoard.render(p,{}) : course.lexical ? root.BridgeLiteracy.teach(course,p) : illustrate(p);
    return '<div class="pre-spread'+(p.board?' bridge-model':course.wordList?' bw-learn':'')+'">'+material+'<article class="pre-paper"><small>'+tr('一起学','Learn together')+' · '+(a.page+1)+' / '+course.pages.length+'</small><h2>'+esc(p.phrase || p.title)+'</h2><p>'+esc(p.text)+'</p>'+wordSpot(p.find)+readBtn('hear-page',course.lexical?tr('听字音','Hear the sentence'):tr('听示范','Hear this page'))+'</article></div>'+
      (en() && course.englishFocus && a.page===course.pages.length-1 ? root.PreschoolWordDock.render(course,a.wordDock):'')+
      (!course.bridge && course.subject==='math' && a.page>0?root.PreschoolMathTools.render(course,a.mathTool):'')+
      pageNav('prev-teach','next-teach',{first:!a.page,index:a.page+1,total:course.pages.length,next:a.page+1<course.pages.length?tr('下一页 →','Next page →'):(back?tr('回到这道题','Back to my question'):course.reading?tr('打开小书 →','Open the book →'):tr('开始练习 →','Start practice →'))})+
      '<div class="pre-quiet">'+button('quiz',back?tr('回到这道题','Back to my question'):tr('跳过教学，直接做题 →','Skip teaching · Start questions →'),'pre-link')+'</div>';
  }
  function canHearBookPage(){
    if(course.independentBook || ['pre-zh-23','pre-zh-24'].includes(course.id))return false;
    const a=round();
    return a.phase!=='quiz' || !questionAt(a.index).independentSource;
  }
  function book(){
    const a=round(), p=course.reading[a.leaf];
    return '<div class="pre-spread">'+illustrate(p)+'<article class="pre-paper pre-leaf"><small>'+tr('小读本','Storybook')+' · '+(a.leaf+1)+' / '+course.reading.length+'</small><h2>'+esc(p.title)+'</h2><p>'+esc(p.text)+'</p>'+
      (canHearBookPage()?readBtn('hear-leaf',tr('听这页','Hear this page')):'')+'</article></div>'+
      pageNav('prev-leaf','next-leaf',{first:!a.leaf,index:a.leaf+1,total:course.reading.length,next:a.leaf+1<course.reading.length?tr('下一页 →','Next page →'):tr('去答题 →','Go to questions →')})+
      '<div class="pre-quiet">'+button('quiz',a.phase==='quiz'?tr('回到这道题','Back to my question'):tr('开始答题','Start questions'),'pre-link')+'</div>';
  }
  function array(v){if(v?.kind!=='array')return '';return '<div class="pre-array" role="img" aria-label="每排'+v.per+'颗，共'+v.groups+'排" style="--cols:'+v.per+'">'+ '<i></i>'.repeat(v.per*v.groups)+'</div>';}
  function mathRelation(q,ans){
    if(course.subject!=='math' || (course.bridge && !q.relation))return '';
    const typed=q.numberInput && (ans.numberDraft || '');
    const selected=q.numberInput ? esc(typed || '？') : ans.draft===null ? '？' : esc(q.options[ans.draft]);
    if(!q.relation && ans.draft===null && !typed)return '';
    const value=ans.checked===false ? esc(q.options[q.answer]) : selected;
    const label=ans.checked!==null?'正确关系':ans.draft===null && !typed?'想一想':'试填 · 待检查';
    const relation=q.relation?esc(q.relation).replace('□','<strong>'+value.replace(/(^[0-9]+)[^0-9]*$/,'$1')+'</strong>'):'<strong>'+value+'</strong>';
    return '<div class="pm-relation" data-checked="'+(ans.checked!==null)+'"><small>'+label+'</small><span>'+relation+'</span></div>';
  }
  function numberPad(locked) {
    const disabled=locked?'disabled':'';
    return '<div class="bl-pad">'+[1,2,3,4,5,6,7,8,9,0].map(i=>button('digit',String(i),'','data-i="'+i+'" '+disabled)).join('')+
      button('erase','⌫','','aria-label="退一位" '+disabled)+'</div>';
  }
  function storyEquations(q,ans,locked){
    const {symbols}=root.BridgeCalculation;
    const two=q.mathSteps.middle!==null, labels=q.board.labels;
    const steps=two?[0,1]:[0];
    const actionNames=['加','减','乘','除'];
    return '<div class="bm-equations" data-checked="'+(ans.checked===true)+'"><p>按图卡顺序，选符号，再填数。</p>'+
      steps.map(i=>{
        const first=two && i===0, which=first?'middleDraft':'numberDraft';
        const tag=two?['第一步','第二步'][i]:'列式';
        const left=i===0?labels[0][1]:'<span class="bm-carry">'+esc(ans.middleDraft||'？')+'</span>';
        const options=symbols.map((op,j)=>button('operator',op,'','data-step="'+i+'" data-i="'+j+'" aria-label="'+tag+actionNames[j]+
          '" aria-pressed="'+(ans.operators?.[i]===op)+'" '+(locked?'disabled':''))).join('');
        return '<div class="bm-step"><small>'+tag+'</small><span>'+left+'</span><b class="bm-sign">'+(symbols.includes(ans.operators?.[i])?ans.operators[i]:'□')+'</b><div class="bm-ops" role="group" aria-label="'+tag+'选符号">'+
          options+'</div><span>'+labels[i+1][1]+' ＝</span>'+
          '<input type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="'+(first?'第一步得数':'数字答案')+
          '" data-draft="'+which+'" value="'+esc(ans[which]||'')+'" placeholder="？" '+(locked?'disabled':'')+'><span>'+esc(q.numberInput.unit)+'</span></div>';
      }).join('')+'</div>'+numberPad(locked);
  }
  function answerOptions(q, ans, locked) {
    if (modelAnswer(q)) return '';
    if (q.wordMode) {
      const picture=q.wordPicture?'<img class="bw-target" src="'+esc(q.wordPicture)+'" alt="">':'';
      return '<div class="bw-task">'+picture+'<div class="pre-card-bank">'+ans.order.map((n,i)=>{
        const label=esc(q.options[n]);
        const content=q.optionArt?'<img src="'+esc(q.optionArt[n])+'" alt="'+label+'">':'<span>'+label+'</span>';
        return '<div class="pre-option">'+button('pick',content,'pre-choice','data-i="'+n+'" aria-pressed="'+(ans.draft===n)+'" '+(locked?'disabled':''))+'</div>';
      }).join('')+'</div></div>';
    }
    if (en() && !round().legacyQuestionIndices?.includes(round().index)) {
      const activity = root.PreschoolBayActivities?.render(course,q,ans,locked);
      if (activity) return activity;
    }
    const mathChoices = course.bridge && course.subject==='math' ? root.BridgeMathChoices : null;
    if (q.interaction) {
      if (q.interaction.oasis) return root.PreschoolOasisActivities.render(q,ans.selections,locked);
      return root.PreschoolInteract.render(q,ans.selections,locked,mathChoices);
    }
    if (q.oasisReading) return root.PreschoolOasisActivities.readingChoices(q,ans,locked);
    if (q.mathSteps) return storyEquations(q,ans,locked);
    if (q.numberInput) return '<label class="pm-answer">'+(course.bridge?'点数字或填数':'写下你的答案')+' <span><input inputmode="numeric" type="text" pattern="[0-9]*" maxlength="3" autocomplete="off" value="'+esc(ans.numberDraft || '')+'" '+(locked?'disabled':'')+' aria-label="数字答案"><b>'+esc(q.numberInput.unit)+'</b></span></label>'+
      (course.calculation ? numberPad(locked) : course.bridge?'<div class="bw-numbers">'+Array.from({length:11},(_,i)=>button('number',String(i),'','data-i="'+i+'" aria-pressed="'+(ans.numberDraft===String(i))+'" '+(locked?'disabled':''))).join('')+'</div>':'');
    return '<div class="pre-card-bank">'+ans.order.map(n => {
      const art=q.optionArt?.[n], text=esc(q.options[n]);
      const picture = q.challengeChoices?.[n] ? root.BridgeChallengeArt?.choice(q.challengeChoices[n]) : mathChoices?.render(q,q.options[n]);
      return '<div class="pre-option">'+button('pick',(picture || (art?'<img alt="" src="'+esc(art)+'">':''))+'<span>'+text+'</span>',
        'pre-choice','data-i="'+n+'" aria-pressed="'+(ans.draft===n)+'" '+(locked?'disabled':''))+
        (q.silentOptions?'':button('hear-option','♫','pre-ear','data-i="'+n+'" aria-label="'+esc(tr('听选项','Hear choice ')+(ans.order.indexOf(n)+1))+'"'))+'</div>';
    }).join('')+'</div>';
  }
  function operationCue(q, ans) {
    const cues = library.operationCues(q);
    const index = Math.min(ans.selections?.length || 0, cues.length - 1);
    return cues[index];
  }
  function quiz() {
    const a=round(), i=a.index, q=questionAt(i), ans=a.answers[i];
    const locked=ans.checked===true, selected=readyToCheck(q,ans);
    const diagram=q.board ? root.BridgeMathBoard.render(q,ans) : q.forest ? root.PreschoolForestActivities.render(q,ans) :
      array(q.visual)+(course.subject==='math'?root.PreschoolMathTools.diagram(q.visual):'');
    // An empty frame can be used to model either operation. It never pre-fills the answer.
    const workspace = course.arithmetic && q.numberInput && !q.board ?
      '<details class="bm-workspace"><summary>用空白十格板摆一摆</summary>'+
      root.BridgeMathBoard.render({board:{kind:'ten',a:0,b:0}},ans)+'</details>' : '';
    const modelFeedback=ans.checked===false && modelAnswer(q) && !root.PreschoolForestActivities.correct(q,ans) ? root.PreschoolForestActivities.feedback(q,ans) : '';
    const feedback=ans.checked==null?'':'<div class="pre-explain" role="status" data-correct="'+ans.checked+'"><strong>'+
      tr(ans.checked?'答对了':'一起看一看',ans.checked?'That’s right!':'Let’s look again.')+'</strong>'+
      (modelFeedback?'<p>'+esc(modelFeedback)+'</p>':'')+
      (q.mathSteps&&!ans.checked?'<p>'+esc(root.BridgeCalculation.evaluateSteps(q,ans).message)+'</p>':'')+
      (!ans.checked && !q.interaction?'<p>'+tr('正确答案是','The answer is ')+esc(q.options[q.answer])+tr('。','.')+'</p>':'')+
      (q.reasoning && ans.reasoningChoice!==q.reasoning.answer?'<p>'+esc(q.reasoning.explain || q.reasoning.choices[q.reasoning.answer])+'</p>':'')+
      '<p>'+esc(q.studioVoice?.explain || q.explain)+'</p>'+readBtn('hear-why',q.lexical?tr('听字音','Listen again'):tr('听解释','Hear why'))+'</div>';
    return '<article class="pre-paper pre-quiz'+(course.lexical?' bl-lexical':'')+'"><div class="pre-question-head"><div class="pre-question-copy"><small>'+
      esc(course.bridge ? (q.listen?tr('仔细听','Listen'):q.independentSource||q.passage?tr('自己读','Read'):q.interaction?tr('动手试一试','Try it'):tr('想一想','Think')) : course.title)+' · '+tr('第 '+(i+1)+' / 10 题','Question '+(i+1)+' of 10')+'</small><h1>'+esc(q.displayPrompt || q.studioVoice?.prompt || q.prompt)+'</h1>'+
      '<div class="pre-actions pre-listening">'+(library.questionSpeech(q)?readBtn('hear-question',q.listen?tr('听线索','Listen to the clue'):tr('听题目','Hear the question')):'')+
      (q.priceCue?readBtn('hear-prices','听价签'):'')+(operationCue(q,ans)?readBtn('hear-operation',q.readSteps?'听这一步':'听玩法'):'')+(course.reading?button('book',tr('翻原文','Open the book'),'text-button'):'')+button('review',tr('回看教学','Review the lesson'),'pre-link')+'</div></div>'+guide()+'</div>'+
      '<div class="pre-question-body">'+(root.PreschoolOasisActivities?.readingDesk?.(course,q,ans.first!==null) || (q.passage?'<blockquote>'+esc(q.passage)+'</blockquote>':''))+
      (q.reasoning?root.PreschoolForestReasoning.renderClues(q):'')+diagram+(q.reasoning?root.PreschoolForestReasoning.render(q,ans):'')+mathRelation(q,ans)+workspace+'<div class="pre-options">'+answerOptions(q,ans,locked)+'</div>'+feedback+'</div>'+
      '<footer class="pre-question-footer">'+root.ParkAtlas.progress(a.answers.map(v=>v.first===null?'':v.first?'correct':'incorrect'),i,en(),'pre-track')+
      '<div class="pre-actions pre-submit">'+
      (ans.checked===null?button('check',ans.first===null?tr('检查答案','Check answer'):tr('检查订正','Check again'),ans.first===null?'ll-primary':'text-button',selected?'':'disabled'):'')+
      (ans.first!==null?button('next',i===9?tr('完成课程 →','Finish lesson →'):tr('下一题 →','Next question →'),'ll-primary'):'')+'</div></footer></article>';
  }
  function result(){
    const h=data.history.at(-1),score=library.roundScore(course,h);
    const passed=h.passed!==false;
    const badge=passed ? root.ParkBadges.awardStage(root.ParkBadges.badge(course.subject,course.id,en()?'en':'zh'),
      tr('本轮通过','Lesson passed'),tr('获得课程徽章','You earned the lesson badge.')) : '';
    const title=score.stars===null?tr('首答记录不全，本轮未评星','Some first answers are missing. This round has no star score.'):
      score.stars===0?tr('本轮 0 颗星，尚未通过','0 stars this round. Try again.'):tr('本轮 '+score.stars+' 颗星',score.stars+(score.stars===1?' star':' stars')+' this round');
    const marks=score.stars===null?'':'<span class="pre-star-marks" aria-hidden="true">'+root.LessonStars.marks(score.stars)+'</span>';
    const summary=score.stars===null ? tr('留有首答记录 '+score.known+' / '+score.total+' 题','First answers recorded for '+score.known+' of '+score.total+' questions.') :
      tr('首次答对 '+score.correct+' / '+score.total+' 题',score.correct+' of '+score.total+' right on your first try.');
    return '<section class="pre-paper pre-result" data-pre-stars="'+(score.stars??'ungraded')+'"><h2>'+marks+esc(title)+'</h2><p>'+esc(summary)+'</p>'+
      '<p>'+tr('首答全对得三星，答对 8 题得两星，答对 6 题得一星并通过。','Get all 10 right on your first try for three stars, 8 for two, or 6 for one star and a pass.')+'</p>'+
      button('retry',tr('再练一轮','Try a new round'),passed?'text-button':'ll-primary')+'</section>'+
      (course.checkpoint ? root.BridgeObservation.checkpointReport(course,h) : '')+
      (course.subject==='math' ? root.BridgeObservation.mathFollowUp(course,h) : '')+(course.wordList?root.BridgeObservation.wordTable(course,data,en()):'')+badge+
      '<article class="pre-paper pre-transfer"><h2>'+tr('带回家试一试','Try it at home')+'</h2><p>'+esc(course.transfer)+'</p>'+readBtn('hear-transfer',tr('听一听','Listen'))+
      (course.bridge ? root.BridgeObservation.form(course,data,en()) : '<fieldset><legend>'+tr('家长观察','Family observation')+'</legend>'+[tr('独立完成','Independently'),tr('在帮助下完成','With help'),tr('下次再试','Try another day')].map((label,i)=>button('observe',label,'text-button','data-i="'+i+'" aria-pressed="'+(h.observation===i)+'"')).join('')+'</fieldset>'+
      '<label>'+tr('记下孩子的说法（选填）','A note in your child’s words (optional)')+'<textarea class="pre-note" maxlength="300">'+esc(h.note || '')+'</textarea></label>'+
      button('note',tr('保存小记','Save note'),'text-button'))+'</article>'+
      '<div class="pre-actions">'+button('directory',tr('回到课程目录 →','Back to lessons →'),'ll-primary')+'<button class="text-button" data-park-action="badges">'+tr('我的徽章','My badges')+'</button></div>';
  }
  function paint(){
    const displayOrder=root.ParkLearningPaths?.position(course.subject,course.id) ?? course.order;
    main.innerHTML='<section class="pre-lesson pre-'+course.subject+(pane==='quiz'?' pre-workshop':'')+'"><div class="pre-toolbar">'+button('directory',tr('← 课程目录','← Lessons'),'pre-link')+
      '<span>'+esc(course.area)+'</span></div>'+(pane==='quiz'?'':'<header class="pre-header"><div><small>'+esc(course.topic)+' · '+tr('第 '+displayOrder+' 课','Lesson '+displayOrder)+'</small><h1>'+esc(course.title)+'</h1></div>'+guide()+'</header>')+
      (pane==='teach'?teaching():pane==='book'?book():pane==='quiz'?quiz():result())+'<p data-pre-notice role="status" hidden></p></section>';
    const badgeStage=pane==='result' && main.querySelector('.badge-reveal');
    if(badgeStage)root.ParkBadges.reveal(badgeStage);
    main.querySelector('.pre-lesson').onclick=handle;
    if(course.bridge && pane==='result')root.BridgeObservation.bind(main, (id,entry)=>{
      verifyOwner();
      (data.observations ||= []).push(entry);
      try{save();}catch(error){data=JSON.parse(snapshot);throw error;}
      return data;
    },en());
    const fields=main.querySelectorAll('.pm-answer input, .bm-step input');
    for(const field of fields) {
      if(field.disabled)continue;
      const name=field.dataset.draft || 'numberDraft';
      if(field.dataset.draft){
        const target=()=>{
          for(const item of fields)item.classList.toggle('bm-active',item===field);
        };
        field.onfocus=target;
        if(name===(round().answers[round().index].entryField || fields[0].dataset.draft))target();
      }
      field.oninput=()=>{
        const a=round(),ans=a.answers[a.index],q=questionAt(a.index);
        const value=field.value.normalize('NFKC').replace(/[^0-9]/g,'').slice(0,3);
        if(field.value!==value)field.value=value;
        if(ans[name]===value)return;
        for(const key of main.querySelectorAll('[data-pre-action=number]'))key.setAttribute('aria-pressed',String(key.dataset.i===value));
        const wasChecked=ans.checked!==null;
        try{
          ans[name]=value;
          if(q.mathSteps)ans.entryField=name;
          ans.checked=null;stopClock();save();startClock();
          if(wasChecked){
            paint();
            const current=main.querySelector('.pm-answer input, .bm-active');
            current.focus({preventScroll:true});
          }else{
            main.querySelector('[data-pre-action="check"]').disabled=!readyToCheck(q,ans);
            if(name==='middleDraft')main.querySelector('.bm-carry').textContent=value||'？';
            const old=main.querySelector('.pm-relation');
            const updated=mathRelation(q,ans);
            if(old)old.outerHTML=updated;
            else if(updated)main.querySelector('.pre-options').insertAdjacentHTML('beforebegin',updated);
          }
        }catch(error){
          data=JSON.parse(snapshot);
          field.value=round().answers[round().index][name] || '';
          notice(error.message);
        }
      };
    }
    root.NumberForestCache?.primeLesson?.(course,en()?buddy()[0]:'teacher',pane,round());
  }
  function auto(){
    if(pane!=='quiz' || !root.EnglishNarration.autoReadEnabled() || document.hidden || document.querySelector('dialog[open]'))return;
    speakQuestion(true);
  }
  function move(next){stop();stopClock();pane=next;save();paint();main.focus({preventScroll:true});startClock();}
  function handle(event){
    const b=event.target.closest('button[data-pre-action]');if(!b||b.disabled||!course)return;
    const action=b.dataset.preAction,n=Number(b.dataset.i),a=round(),ans=a?.answers[a.index],q=a&&questionAt(a.index);
    const oldPane=pane;
    try{
      if(action==='directory'){root.ParkShell.openCourse(course.subject);return;}
      if(action==='retry' && pane==='result'){
        data.active=fresh();lastAutoStory=null;move('teach');return;
      }
      if(action==='buddy'){stop();lastAutoStory=null;if(pals[course.subject].some(([id])=>id===b.dataset.id))root.ForestLearners.set(buddyKey(),b.dataset.id);paint();return;}
      if(action==='talk'){talk();return;}
      if(action==='hear-z'){play(['z']);return;}
      if(action==='word-dock'){
        a.wordDock=root.PreschoolWordDock.update(course,a.wordDock,b.dataset.value);save();paint();
        const dock=main.querySelector('.pre-dock');
        const next=a.wordDock?.solved?'[data-value="next"]':a.wordDock?.open?'.pre-dock-pick:not(:disabled)':'.pre-dock-toggle';
        (dock.querySelector(next)||dock.querySelector('.pre-dock-toggle')).focus({preventScroll:true});return;
      }
      if(action==='math-tool'){a.mathTool=root.PreschoolMathTools.update(course,a.mathTool,b.dataset.value);save();paint();main.querySelector('[data-pre-action="math-tool"][data-value="'+b.dataset.value+'"]')?.focus({preventScroll:true});return;}
      if(action==='hear-transfer'){play(course.transferLines?library.spoken(course.transferLines):[course.transfer]);return;}
      if(action==='note'){data.history.at(-1).note=main.querySelector('.pre-note').value.trim().slice(0,300);save();notice(tr('小记已保存。','Note saved.'));return;}
      if(action==='observe'){data.history.at(-1).observation=n;save();main.querySelectorAll('[data-pre-action="observe"]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));return;}
      if(action==='spot' && pane==='teach'){
        const [target,...words]=course.pages[a.page].find;
        const box=b.closest('.bridge-spot'), message=box.querySelector('[role=status]');
        if(b.textContent!==target){
          message.textContent='这是“'+b.textContent+'”。和“'+target+'”比一比，再找找。';
        }else{
          b.setAttribute('aria-pressed','true');
          const found=box.querySelectorAll('[aria-pressed=true]').length;
          const total=Array.from(words.join('')).filter(ch=>ch===target).length;
          message.textContent=found===total?'都找到了！把卡片读一读。':'找到了 '+found+' 个，再看看别的字。';
        }
        return;
      }
      if(action==='hear-page' && pane==='teach'){const page=course.pages[a.page];play(page.voiceLines?library.spoken(page.voiceLines):[page.text]);return;}
      if(action==='hear-leaf' && pane==='book' && canHearBookPage()){a.assistedBook=true;save();play([course.reading[a.leaf].text]);return;}
      if(action==='hear-source' && pane==='quiz'){
        const text=root.PreschoolOasisActivities?.sourceVoice?.(course,q,Number(b.dataset.leaf),ans.first!==null);
        if(text){if(course.reading && !a.assistedBook){a.assistedBook=true;save();}play([text]);}
        return;
      }
      if(action==='hear-question'){speakQuestion();return;}
      if(action==='bay-help' && pane==='quiz' && q.bay?.example && ans.checked!==true){
        ans.bayHelp=!ans.bayHelp;
        if(ans.bayHelp && ans.first===null)ans.hinted=true;
        stop();save();paint();
        main.querySelector('[data-pre-action="bay-help"]')?.focus({preventScroll:true});
        if(ans.bayHelp){const line=root.PreschoolBayActivities.help(q,ans)?.line;if(line)play([line]);}
        return;
      }
      if(action==='hear-reason'){if(q.reasoning)play([q.reasoning.spoken]);return;}
      if(action==='reason' && q.reasoning && ans.checked!==true && Number.isInteger(n) && n>=0 && n<q.reasoning.choices.length){
        ans.reasoningChoice=n;ans.checked=null;stopClock();save();paint();startClock();
        main.querySelector('[data-pre-action=reason][data-i="'+n+'"]')?.focus({preventScroll:true});return;
      }
      if(action==='hear-prices' && q.priceCue){play([q.priceCue]);return;}
      if(action==='operator' && q.mathSteps && ans.checked!==true){
        const step=Number(b.dataset.step),op=root.BridgeCalculation.symbols[n];
        if(!op || !q.mathSteps.operators[step])return;
        (ans.operators ||= [])[step]=op;
        ans.entryField=q.mathSteps.middle!==null&&step===0?'middleDraft':'numberDraft';
        ans.checked=null;stopClock();save();paint();startClock();
        main.querySelector('[data-pre-action="operator"][data-step="'+step+'"][data-i="'+n+'"]')?.focus({preventScroll:true});
        return;
      }
      if((action==='digit'||action==='erase') && course.calculation && q.numberInput && ans.checked!==true){
        const field=main.querySelector('.pm-answer input, .bm-active');
        const value=ans.checked===false && action==='digit' ? '' : field.value;
        field.value=action==='erase'?value.slice(0,-1):((value==='0'?'':value)+String(n)).slice(0,3);
        field.oninput();
        if(!b.isConnected)main.querySelector('[data-pre-action="'+action+'"]')?.focus({preventScroll:true});
        return;
      }
      if(action==='number' && q.numberInput && course.bridge && ans.checked!==true && Number.isInteger(n) && n>=0 && n<=10){
        ans.numberDraft=String(n);ans.checked=null;stopClock();save();paint();startClock();
        main.querySelector('[data-pre-action=number][data-i="'+n+'"]')?.focus({preventScroll:true});return;
      }
      if(action==='hear-operation'){const cue=operationCue(q,ans);if(cue)play([cue]);return;}
      if(action==='hear-option' && pane==='quiz' && !q.silentOptions && Number.isInteger(n) && n>=0 && n<q.options.length){play([q.options[n]]);return;}
      if(action==='hear-why' && pane==='quiz' && ans.checked!==null){if(q.studioVoice?.explainClips)playStudioClips(q.studioVoice.explainClips);else play(q.explainLines?library.spoken(q.explainLines):[q.explain]);return;}
      if(action==='prev-leaf'||action==='next-leaf'){
        if(action==='next-leaf'&&a.leaf===course.reading.length-1){a.phase='quiz';move('quiz');auto();return;}
        a.leaf+=action==='prev-leaf'?-1:1;move('book');return;
      }
      if(action==='prev-teach'||action==='next-teach'){
        if(action==='next-teach' && a.page===course.pages.length-1){
          if(a.phase==='quiz'||!course.reading){a.phase='quiz';move('quiz');auto();}else{a.phase='book';move('book');}return;
        }
        a.page+=action==='prev-teach'?-1:1;move('teach');return;
      }
      if(action==='quiz'){a.phase='quiz';move('quiz');auto();return;}
      if(action==='review'){if(ans.first===null)ans.hinted=true;move('teach');return;}
      if(action==='book'){move('book');return;}
      if(action==='forest'){
        if(ans.checked===true || !q.forest)return;
        root.PreschoolForestActivities.update(q,ans,b.dataset.value);
        stopClock();save();paint();startClock();
        [...main.querySelectorAll('[data-pre-action="forest"]:not(:disabled)')].find(node=>node.dataset.value===b.dataset.value)?.focus({preventScroll:true});
        return;
      }
      if(action==='pick'||action==='interact'){
        if(ans.checked===true)return;
        if(action==='pick')ans.draft=n;
        else ans.selections=root.PreschoolInteract.select(q,ans.selections,b.dataset.value);
        ans.checked=null;stopClock();save();paint();startClock();
        const nextFocus=action==='pick' ? main.querySelector('[data-pre-action="pick"][data-i="'+n+'"]') :
          (root.PreschoolInteract.complete(q,ans.selections)? main.querySelector('[data-pre-action="check"]') : main.querySelector('[data-pre-action="interact"][data-value^="pick:"]:not(:disabled)'));
        nextFocus?.focus({preventScroll:true});
        if(action==='interact' && course.bridge && course.subject==='math' && q.readSteps &&
           !root.PreschoolInteract.complete(q,ans.selections) && document.getElementById('sound-button')?.getAttribute('aria-pressed')==='true'){
          const cue=operationCue(q,ans);
          if(cue)play([cue]);
        }
        return;
      }
      if(action==='check'){
        if(ans.checked!==null || !readyToCheck(q,ans))return;
        stopClock();ans.checked=isCorrect(q,ans);
        if(ans.first===null){ans.first=ans.checked;if(q.recall)ans.firstAt=Date.now();}else if(ans.checked&&!ans.first)ans.corrected=true;
        save();paint();main.querySelector('[data-pre-action="next"]').focus({preventScroll:true});return;
      }
      if(action==='next' && ans.first!==null){
        stop();stopClock();
        if(a.index===course.questions.length-1){
          const evidence=a.answers.map((v,i)=>({skill:library.skill(course,questionAt(i)),
            ...(questionAt(i).recall ? {fact:questionAt(i).fact,firstAt:v.firstAt} : {}),
            ...(course.wordList ? {target:questionAt(i).target,wordMode:questionAt(i).wordMode} : {}),first:v.first,corrected:v.corrected,hinted:v.hinted,elapsedMs:v.elapsedMs}));
          const score=library.roundScore(course,{evidence});
          data.history.push({finishedAt:Date.now(),firstCorrect:score.correct,stars:score.stars,passed:score.stars>0,assistedBook:a.assistedBook,
            wordCards:a.wordDock?.first?.slice(),evidence,observation:null});
          data.active=null;move('result');
        }else{a.index++;move('quiz');auto();}
      }
    }catch(err){
      if(course && snapshot){data=JSON.parse(snapshot);pane=oldPane;sessionClock=null;startClock();}
      notice(err.message);
    }
  }
  function discard(){if(course){root.ParkDownloads?.leave();stop();}course=data=snapshot=owner=key=pane=lastAutoStory=null;sessionClock=null;}
  function leave(){if(!course)return;stopClock();if(round())save();discard();}
  function open(c){
    leave();
    try{
      course=c;
      root.ParkDownloads?.focus(c.subject,c.id,c.subject==='english');
      owner=root.ForestLearners.current().id;
      key=library.recordKey(c);
      data=library.record(c);
      snapshot=JSON.stringify(data);
      if(!data.active){data.active=fresh();save();}
      else if (data.active.activityEdition !== 3 || (course.priorQuestions && !data.active.priorQuestionIndices)) {
        library.upgradeRound(course, data.active, shuffled); save();
      }
      pane=round().phase;paint();main.focus({preventScroll:true});startClock();auto();
    }catch(error){
      discard();
      throw error;
    }
  }
  function pause(){if(course){stopClock();stop();if(round())save();}}
  function backgroundPause(){try{pause();}catch(error){notice(error.message);}}
  document.addEventListener('visibilitychange',()=>{if(!course)return;if(document.hidden)backgroundPause();else startClock();});
  root.addEventListener('pagehide',backgroundPause);
  root.addEventListener('numberforest:readaloud',()=>{
    if(!course)return;
    if(!root.ForestMath.soundEnabled())stop();
  });
  root.addEventListener('numberforest:autoread',()=>{
    // Invalidate a pending speech-map download, even if auto-read is re-enabled before it finishes.
    if(pendingAuto===voiceRequest && !root.EnglishNarration.autoReadEnabled())voiceRequest++;
  });
  root.addEventListener('numberforest:speech',e=>{if(course && e.detail?.status==='unavailable')notice(tr('这段声音未能播放，请点听音再试。','The recording could not play. Tap Listen to try again.'));});
  root.PreschoolPlayer={open,leave,discard,pause,unpause:startClock,active:()=>course};
})(globalThis);
