/* Learner-owned glacier exploration records. Credentials never belong in this store. */
(function(root,factory){
  'use strict';
  if(typeof module==='object' && module.exports)module.exports=factory(require('./ai-lessons.js'),require('./ai-sketch.js'),()=>require('./ai-requests.js'),require('./lesson-stars.js'));
  else root.AiProgress=factory(root.AiLessons,root.AiSketch,()=>root.AiRequests,root.LessonStars);
})(globalThis,function(lessons,sketch,requests,stars){
  'use strict';
  const copy=value=>JSON.parse(JSON.stringify(value));
  const sources=['live','rehearsal','replay'];
  const statuses=['pending','received','failed','unusable','cancelled'];
  function text(value,max=2000){
    if(typeof value!=='string')return '';
    if(/data:(?:image|audio)\/|\bBearer\s+\S+|\bsk-(?:or-v1-)?[a-z\d_-]{12,}/i.test(value))return '';
    return value.slice(0,max);
  }
  function ids(value){return Array.isArray(value)?value.slice(0,80).filter(v=>typeof v==='string').map(v=>text(v,100)).filter(Boolean):[];}
  function draftOf(input){
    const out={};if(!input || typeof input!=='object')return out;
    for(const key of ['selectedIds','order','sequence','evidenceIds'])if(Array.isArray(input[key]))out[key]=ids(input[key]);
    for(const key of ['text','confirmedText','confirmedPlanStamp','transcript','requestText','choiceId','followUpChoiceId','reason','firstDecisionId','prediction','value','requestId','attemptInput','contextStamp']){
      if(typeof input[key]==='string')out[key]=text(input[key]);
    }
    if(input.planMode==='cards'||input.planMode==='words')out.planMode=input.planMode;
    if(input.assignments && typeof input.assignments==='object' && !Array.isArray(input.assignments)){
      out.assignments={};
      for(const [key,value]of Object.entries(input.assignments).slice(0,80)){
        if(/^[a-z\d_-]{1,100}$/i.test(key) && !/api.?key|authorization|secret|credential|token|config|password|base64/i.test(key) && typeof value==='string')out.assignments[key]=text(value,100);
      }
    }
    for(const key of ['checked','completed','drawingAttached','independentDecision'])if(typeof input[key]==='boolean')out[key]=input[key];
    // Store bounded strokes, never image/audio Base64 or arbitrary object fields.
    for(const key of ['drawing','drawingUndo']){
      if(input[key]===null)out[key]=null;
      else if(input[key]!==undefined){const clean=sketch?.normalize(input[key]);if(clean)out[key]=clean;}
    }
    if(typeof input.drawingHash==='string')out.drawingHash=/^[a-f0-9]{64}$/.test(input.drawingHash)?input.drawingHash:'';
    if(typeof input.outcome==='boolean' || typeof input.outcome==='string')out.outcome=typeof input.outcome==='string'?text(input.outcome,100):input.outcome;
    return out;
  }
  function create(learners,options={}){
    if(!learners?.get || !learners?.set || !learners?.current || !learners?.storageKey)throw Error('需要学习者存储接口。');
    const now=options.now || Date.now;
    const makeId=options.makeId || (()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
    let binding=null;
    const getCourse=id=>{const c=lessons.get(id);if(!c)throw Error('找不到这节冰川课。');return c;};
    const keyOf=id=>'course.'+getCourse(id).id;
    function read(id){
      const value=learners.get(keyOf(id),{version:1,active:null,history:[],archived:[]});
      if(value?.version!==1 || !Array.isArray(value.history) || (value.archived && !Array.isArray(value.archived)))throw Error('冰川学习记录无法读取，原记录已保留。');
      return {...copy(value),archived:copy(value.archived || [])};
    }
    function verify(id){
      if(!binding || binding.courseId!==id || binding.owner!==learners.current()?.id || binding.storageKey!==learners.storageKey(keyOf(id)))
        throw Error('学习者或进度已变化，请重新进入这节课。');
      if(JSON.stringify(read(id))!==binding.snapshot)throw Error('另一页已更新本课，请重新进入后继续。');
      return binding;
    }
    function persist(){
      verify(binding.courseId);
      if(binding.snapshot!==JSON.stringify(binding.record))learners.set(keyOf(binding.courseId),copy(binding.record));
      binding.snapshot=JSON.stringify(binding.record);
      return copy(binding.record);
    }
    function update(id,fn){
      const current=verify(id),before=copy(current.record);
      try{fn(current.record);if(current.record.active)current.record.active.updatedAt=now();return persist();}
      catch(error){current.record=before;throw error;}
    }
    function counts(session,course){
      const liveStages=(session?.stageSnapshots || course.stages).filter(s=>s.type==='live');
      const expected=liveStages.filter(s=>!s.optional);
      let liveCompleted=0,rehearsalCompleted=0,liveAttempts=0,optionalLiveCompleted=0;
      for(const stage of liveStages){
        const result=session?.results?.[stage.id] || {};
        const real=result.live || [];
        liveAttempts+=real.length;
        if(real.some(v=>v.status==='received' && v.reviewed===true)){if(stage.optional)optionalLiveCompleted++;else liveCompleted++;}
        if(!stage.optional&&(result.rehearsal || []).some(v=>v.status==='received' && v.reviewed===true))rehearsalCompleted++;
      }
      return {expectedLive:expected.length,liveCompleted,rehearsalCompleted,liveAttempts,optionalLiveCompleted,
        optionalLiveTotal:liveStages.length-expected.length,optionalLiveSkipped:(session?.skippedStageIds||[]).filter(id=>liveStages.some(s=>s.id===id&&s.optional)&&!session?.results?.[id]?.live?.some(r=>r.status==='received'&&r.reviewed===true)).length};
    }
    function start(id,{restart=false,requireLive=false}={}){
      const course=getCourse(id),owner=learners.current()?.id;
      if(!owner)throw Error('请先选择学习者。');
      if(binding && binding.owner!==owner)binding=null;
      if(binding && binding.courseId!==id)leave();
      const record=read(id);
      binding={courseId:id,owner,storageKey:learners.storageKey(keyOf(id)),snapshot:JSON.stringify(record),record};
      if(record.active && record.active.courseId!==id)throw Error('本课记录标识不一致，原记录已保留。');
      if(!record.active || restart){
        if(record.active)record.archived.push({...copy(record.active),archivedAt:now()});
        record.active={sessionId:makeId(),courseId:id,contentVersion:course.contentVersion,stageIndex:0,stageId:course.stages[0].id,
          stageSnapshots:copy(course.stages),drafts:{},results:{},completedStageIds:[],skippedStageIds:[],startedAt:now(),updatedAt:now()};
        if(course.learningCheck){
          record.active.learningCheck=copy(course.learningCheck);
          record.active.checkAnswers={};
          // Existing snapshots keep their original completion agreement.
          record.active.assessmentMode=requireLive?'first-submissions':'practice';
        }
        persist();
      }
      if(requireLive){
        record.active.requireLive=true;
        // Only an unsent legacy project may adopt the new requirements cards.
        // Existing requests keep the snapshot and input that produced them.
        const a=record.active,brief=course.stages.find(s=>s.brief);
        const attempted=Object.values(a.results).some(bucket=>(bucket.live||[]).length);
        // The verification experiment keeps the same objects and IDs. Only a
        // round with no real attempt may adopt its new comparison activities.
        if(id==='ai-09'&&a.contentVersion<course.contentVersion&&!attempted){
          a.stageSnapshots=copy(course.stages);a.contentVersion=course.contentVersion;
          for(const draft of Object.values(a.drafts)){delete draft.confirmedPlanStamp;draft.checked=false;}
        }
        if(brief&&!a.stageSnapshots.some(s=>s.brief)&&!attempted){
          const index=a.stageSnapshots.findIndex(s=>s.id===brief.id);
          if(index>=0){
            a.stageSnapshots[index]=copy(brief);a.contentVersion=course.contentVersion;
            a.drafts[brief.id]={...a.drafts[brief.id],selectedIds:[],checked:false,completed:false};
            if(a.stageIndex>index){a.stageIndex=index;a.stageId=brief.id;}
          }
        }
        // Upgrade an unfinished offline-era round without deleting its work.
        // An earlier skipped/case-only node is revisited before continuing.
        const gap=record.active.stageSnapshots.findIndex((s,i)=>i<record.active.stageIndex&&s.type==='live'&&!s.optional&&
          !record.active.results[s.id]?.live?.some(r=>r.status==='received'&&r.reviewed));
        if(gap>=0){record.active.stageIndex=gap;record.active.stageId=record.active.stageSnapshots[gap].id;}
        persist();
      }
      return copy(record);
    }
    function load(id){return read(id);}
    function currentStage(id){const record=read(id);return record.active?copy(record.active.stageSnapshots[record.active.stageIndex]):null;}
    function saveDraft(id,draft){return update(id,record=>{
      const a=record.active;if(!a)throw Error('这轮已经结束，请重新开始。');
      const clean=draftOf(draft),before=a.drafts[a.stageId]||{};
      if(id==='ai-12'&&['ai-12-stage-1','ai-12-stage-2'].includes(a.stageId)&&Object.values(a.results).some(bucket=>(bucket.live||[]).length)){
        if(['selectedIds','text'].some(key=>Object.hasOwn(clean,key)&&JSON.stringify(clean[key]??null)!==JSON.stringify(before[key]??null)))
          throw Error('这一轮已经向 AI 发过请求。要修改作品目标或要求，请重新探索本课，旧记录会保留。');
      }
      a.drafts[a.stageId]={...before,...clean};
    });}
    function recordResult(id,input){return update(id,record=>{
      const a=record.active;if(!a)throw Error('这轮已经结束。');
      if(input?.sessionId && input.sessionId!==a.sessionId)throw Error('这不是当前学习轮次的结果。');
      const stageId=input?.stageId || a.stageId;
      const stage=a.stageSnapshots.find(s=>s.id===stageId);
      if(!stage || stage.type!=='live')throw Error('只能把模型结果记录在实时活动节点。');
      const source=input?.source || input?.mode;
      if(!sources.includes(source))throw Error('请区分实时、案例演练与历史回看。');
      if(source==='live' && input.sessionId!==a.sessionId)throw Error('实时结果需要绑定发起请求时的学习轮次。');
      const status=input.status || 'received';if(!statuses.includes(status))throw Error('模型结果状态无效。');
      const requestId=text(input.requestId,180)||makeId();
      const bucket=a.results[stageId] || (a.results[stageId]={live:[],rehearsal:[],replay:[]});
      const prior=bucket[source].findIndex(v=>v.requestId===requestId);
      const previous=prior>=0?bucket[source][prior]:{};
      const entry={...previous,source,status,sessionId:a.sessionId,
        text:typeof input.text==='string'?text(input.text,8000):(previous.text || ''),
        provider:typeof input.provider==='string'?text(input.provider,100):(previous.provider || ''),
        model:typeof input.model==='string'?text(input.model,160):(previous.model || ''),
        requestId,reviewed:status==='received' && input.reviewed!==false,recordedAt:now()};
      if(entry.status==='received' && !entry.text.trim())entry.status='unusable';
      for(const field of ['requestedModel','errorCode','confirmedText'])if(typeof input[field]==='string')entry[field]=text(input[field],field==='confirmedText'?2000:180);
      if(source==='live'&&status==='pending'&&prior<0&&a.learningCheck?.bridge){
        const words=text(a.drafts[stageId]?.text).trim();
        if(words&&words!==stage.prompt&&entry.confirmedText?.includes(words)){
          const chars=Array.from(words);
          entry.childRequestExcerpt=chars.length>220?chars.slice(0,220).join('')+'…':words;
        }
      }
      if(typeof input.imageHash==='string'&&/^[a-f0-9]{64}$/.test(input.imageHash))entry.imageHash=input.imageHash;
      if(input.inputDrawing!==undefined){const clean=sketch?.normalize(input.inputDrawing);if(clean)entry.inputDrawing=clean;}
      if(Array.isArray(input.imageIds))entry.imageIds=ids(input.imageIds);
      if(prior>=0)bucket[source][prior]=entry;else bucket[source].push(entry);
    });}
    function advance(id,{completeDecision=false,completeTrial=false}={}){return update(id,record=>{
      const a=record.active;if(!a)throw Error('这轮已经结束。');
      if(a.requireLive&&a.stageSnapshots[a.stageIndex].type==='live'&&!(a.stageSnapshots[a.stageIndex].optional&&a.skippedStageIds?.includes(a.stageId))&&!a.results[a.stageId]?.live?.some(r=>r.status==='received'&&r.reviewed))
        throw Error('请先完成这次真实互动，并由家长核对回应。案例不代替真实结果。');
      const decision=a.stageSnapshots[a.stageIndex],following=a.stageSnapshots[a.stageIndex+1];
      if(decision.invitationCard&&!a.drafts[decision.id]?.text?.trim())throw Error('先在邀请卡上留下一句你想说的话。');
      if(completeTrial){
        const saved=a.drafts[decision.id],trial=decision.trial;
        if(!trial?.options.some(item=>item.id===saved?.choiceId)||(trial.wordsFor===saved.choiceId&&!saved.text?.trim()))
          throw Error('选一项这次真实发生的结果，再继续。');
      }
      if(completeDecision){
        const saved=a.drafts[decision.id],choice=decision.choices?.find(item=>saved?.selectedIds?.includes(item.id));
        if(!decision.decisionLoop||!choice||(choice.route!=='accept'&&!saved.independentDecision))
          throw Error('想好怎么用这份回应，再继续。');
      }
      if(!a.completedStageIds.includes(a.stageId))a.completedStageIds.push(a.stageId);
      if(completeDecision&&following?.optional&&decision.decisionLoop.revisionStageId===following.id){
        const attempts=a.results[following.id]?.live||[];
        if(attempts.some(r=>r.status==='pending'))throw Error('请先取消正在等待的请求，再决定是否跳过。');
        if(!a.completedStageIds.includes(following.id))a.completedStageIds.push(following.id);
        if(!attempts.some(r=>r.reviewed&&r.status==='received')){
          a.skippedStageIds=a.skippedStageIds||[];if(!a.skippedStageIds.includes(following.id))a.skippedStageIds.push(following.id);
        }
        a.stageIndex++;a.stageId=following.id;
      }
      if(a.stageIndex<a.stageSnapshots.length-1){a.stageIndex++;a.stageId=a.stageSnapshots[a.stageIndex].id;}
    });}
    function skipOptional(id){return update(id,record=>{
      const a=record.active,s=a?.stageSnapshots[a.stageIndex];
      if(!s||s.type!=='live'||s.optional!==true)throw Error('只有明确标出的额外帮助可以跳过。');
      if(a.results[s.id]?.live?.some(r=>r.status==='pending'))throw Error('请先取消正在等待的请求，再决定是否跳过。');
      if(a.results[s.id]?.live?.some(r=>r.status==='received'&&r.reviewed===true))throw Error('这次额外回应已经收到并核对，请直接继续；是否采用仍由你决定。');
      a.skippedStageIds=a.skippedStageIds||[];
      if(!a.skippedStageIds.includes(s.id))a.skippedStageIds.push(s.id);
      if(!a.completedStageIds.includes(s.id))a.completedStageIds.push(s.id);
      if(a.stageIndex<a.stageSnapshots.length-1){a.stageIndex++;a.stageId=a.stageSnapshots[a.stageIndex].id;}
    });}
    function revisit(id,stageId){return update(id,record=>{
      const a=record.active,index=a?.stageSnapshots.findIndex(s=>s.id===stageId);
      if(!a||index<0||index>a.stageIndex)throw Error('只能回到本轮已经到过的活动。');
      if(id==='ai-12'&&index<2&&Object.values(a.results).some(bucket=>(bucket.live||[]).length))throw Error('这一轮已经向 AI 发过请求。修改作品要求请重新探索本课，旧记录会保留。');
      a.stageIndex=index;a.stageId=stageId;
    });}
    function beginDecisionRevision(id){return update(id,record=>{
      const a=record.active,decision=a?.stageSnapshots[a.stageIndex],loop=decision?.decisionLoop;
      const choice=decision?.choices?.find(item=>a.drafts[decision.id]?.selectedIds?.includes(item.id));
      if(!loop||!['own','reflect'].includes(choice?.route)||a.decisionRevision)throw Error('请先选想重新考虑的地方。');
      const targetId=loop.revisionStageId||loop.sourceStageId,index=a.stageSnapshots.findIndex(s=>s.id===targetId&&s.type==='live');
      if(index<0)throw Error('本轮找不到这次回应的活动。');
      const sourceIds=[...new Set([targetId,loop.sourceStageId])];
      const reviewed=stageId=>(a.results[stageId]?.live||[]).filter(r=>r.reviewed&&r.status==='received');
      const previous=sourceIds.map(stageId=>({stageId,reply:reviewed(stageId).at(-1)})).find(entry=>entry.reply?.requestId);
      if(!previous)throw Error('请先和家人一起核对这次真实回应。');
      if(counts(a,getCourse(id)).liveAttempts>=getCourse(id).maxCalls)throw Error('本轮次数已用完，可以留下自己的办法，也可以选原来的回应。');
      const saved=a.drafts[targetId]||{};
      a.decisionRevision={decisionStageId:decision.id,targetId,previousStageId:previous.stageId,previousRequestId:previous.reply.requestId,previousDraft:copy(saved)};
      a.drafts[targetId]={...saved,text:a.drafts[decision.id].reason||'',checked:false,requestId:'',attemptInput:'',contextStamp:'',confirmedPlanStamp:''};
      a.stageIndex=index;a.stageId=targetId;
    });}
    function returnToDecision(id,{useReply=false}={}){return update(id,record=>{
      const a=record.active,loop=a?.decisionRevision;
      if(!loop||a.stageId!==loop.targetId)throw Error('当前没有等待比较的改法。');
      const source=a.drafts[a.stageId]||{},decision=a.drafts[loop.decisionStageId];
      const approved=source.requestId&&source.requestId!==loop.previousRequestId&&a.results[a.stageId]?.live?.some(r=>r.requestId===source.requestId&&r.status==='received'&&r.reviewed);
      if(useReply&&!approved)throw Error('请先核对新回应，再带回去比较。');
      if(approved&&!a.completedStageIds.includes(a.stageId))a.completedStageIds.push(a.stageId);
      decision.reason=source.text||'';
      if(!approved){
        const abandoned=a.results[a.stageId]?.live?.find(r=>r.requestId===source.requestId&&r.status==='pending');
        if(abandoned){abandoned.status='cancelled';abandoned.reviewed=false;abandoned.recordedAt=now();}
        a.drafts[a.stageId]=loop.previousDraft||{};
      }
      decision.independentDecision=false;
      if(approved)decision.selectedIds=[];
      a.stageIndex=a.stageSnapshots.findIndex(s=>s.id===loop.decisionStageId);a.stageId=loop.decisionStageId;
      delete a.decisionRevision;
    });}
    function bridgeMaterials(a,bridge){
      const materials=[];
      function add(kind,label,value,scene){
        const full=text(value,8000).trim();
        if(!full)return;
        const chars=Array.from(full),excerpt=chars.length>220;
        materials.push({kind,label,quote:excerpt?chars.slice(0,220).join('')+'…':full,excerpt,...(scene?{scene}:{})});
      }
      const ids=new Set(bridge.sourceStageIds);
      const decision=a.stageSnapshots.find(s=>s.decisionLoop?.revisionStageId);
      if(decision&&bridge.mode!=='identify-reply'){
        ids.add(decision.decisionLoop.revisionStageId);
        ids.add(decision.id);
        const finish=a.stageSnapshots.at(-1);
        if(finish?.type==='reflect')ids.add(finish.id);
      }
      for(const id of ids){
        const stage=a.stageSnapshots.find(s=>s.id===id);
        if(!stage||!a.completedStageIds.includes(id)||a.skippedStageIds?.includes(id))continue;
        if(stage.type==='live'){
          const replies=(a.results[id]?.live||[]).filter(r=>r.source==='live'&&r.sessionId===a.sessionId&&r.status==='received'&&r.reviewed===true);
          const latest=replies.reduce((last,r)=>!last||r.recordedAt>=last.recordedAt?r:last,null);
          if(latest){
            if(latest.childRequestExcerpt)add('words','我确认发送的文字 · '+stage.title,latest.childRequestExcerpt);
            add('reply','AI 的回应 · '+stage.title,latest.text,stage.requiresImage&&!stage.sketch?.enabled?stage.scene:null);
          }
          continue;
        }
        if(!a.drafts[id])continue;
        const saved=stage.planEntry?requests().planAnswer(stage,a.drafts[id]):a.drafts[id];
        if(stage.revisitSequenceStageId){
          const source=a.stageSnapshots.find(step=>step.id===stage.revisitSequenceStageId&&step.type==='sequence');
          const first=a.drafts[source?.id]?.order;
          if(source&&first?.length){
            const labels=new Map(source.items.map(item=>[item.id,item.label]));
            const describe=order=>order.map(key=>labels.get(key)).filter(Boolean).join(' → ');
            add('choice','我最初排的故事',describe(first));
            add('choice','我最后讲的故事',describe(saved.order||first));
          }
        }
        const choices=[...(stage.choices||[]),...(stage.responseOptions||[]),...(stage.items||[])];
        const selected=stage.type==='sequence'?saved.order:(saved.choiceId?[saved.choiceId]:saved.selectedIds);
        const labels=(selected||[]).map(key=>choices.find(item=>item.id===key)?.label).filter(Boolean);
        if(labels.length)add('choice','我选的卡片 · '+stage.title,labels.join('、'));
        if(saved.text?.trim())add('words','我留下的话 · '+stage.title,saved.text);
        if(saved.reason?.trim())add('words',(saved.independentDecision?'我自己的方案 · ':'我想改的地方 · ')+stage.title,saved.reason);
      }
      return materials;
    }
    function beginCheck(id){return update(id,record=>{
      const a=record.active;
      if(!a?.learningCheck || a.stageIndex!==a.stageSnapshots.length-1 ||
        !a.stageSnapshots.every(s=>a.completedStageIds.includes(s.id)))throw Error('请先完成这轮活动，再开始随堂小测。');
      if(a.checkIndex!==undefined)return;
      a.checkIndex=0;
      const bridge=a.learningCheck.bridge;
      // The finished card stays in the round. Go straight to the repair task.
      if(!bridge||bridge.mode==='invitation-card')return;
      const materials=bridgeMaterials(a,bridge);
      if(bridge.completedInStage===a.stageId){
        const trial=a.stageSnapshots[a.stageIndex].trial,saved=a.drafts[a.stageId];
        const result=trial?.options.find(option=>option.id===saved?.choiceId);
        if(result&&(trial.wordsFor!==result.id||saved.text?.trim())){
          a.bridgeResponse={completed:true,trialOutcome:result.label,draft:saved.text?.trim()||'',materials};
          return;
        }
      }
      if(bridge.mode==='identify-reply'){
        const reply=materials.find(m=>m.kind==='reply');
        const own=materials.find(m=>m.kind!=='reply'&&m.quote!==reply?.quote);
        if(!own||!reply)return;
        a.bridgeResponse={materials:Math.random()<0.5?[own,reply]:[reply,own],completed:false};
      }else if(materials.length||bridge.mode==='practice-product'){
        a.bridgeResponse={materials,draft:'',completed:false};
      }
    });}
    function bridgeFor(a,sessionId){
      if(!a||a.sessionId!==sessionId||a.checkIndex!==0||!a.bridgeResponse||a.bridgeResponse.completed)
        throw Error('作品回看已经变化，请重新打开当前题。');
      return a.bridgeResponse;
    }
    function saveBridgeDraft(id,sessionId,value){return update(id,record=>{
      const a=record.active,response=bridgeFor(a,sessionId);
      if(a.learningCheck.bridge.mode==='identify-reply'||typeof value!=='string'||Array.from(value).length>160||text(value)!==value)
        throw Error('请写下与作品有关的一小句，最多 160 字。连接信息请放在家长设置里。');
      response.draft=value;
    });}
    function pickBridge(id,sessionId,slot){return update(id,record=>{
      const a=record.active,response=bridgeFor(a,sessionId);
      if(a.learningCheck.bridge.mode==='practice-product')throw Error('请留下试做结果，或请家人亲自确认。');
      if(!Number.isInteger(slot)||!response.materials[slot])throw Error('请从刚才的作品里选一份材料。');
      if(a.learningCheck.bridge.mode!=='identify-reply'){
        response.spokenAbout=slot;return;
      }
      if(response.materials[response.last]?.kind==='reply')return;
      response.first??=slot;
      response.last=slot;
    });}
    function confirmPractice(id,sessionId,heard){return update(id,record=>{
      const a=record.active,response=bridgeFor(a,sessionId);
      if(a.learningCheck.bridge.mode!=='practice-product'||typeof heard!=='boolean')throw Error('请重新打开这次练习。');
      response.parentWitnessed=heard;
    });}
    function completeBridge(id,sessionId){return update(id,record=>{
      const a=record.active,response=bridgeFor(a,sessionId);
      if(a.learningCheck.bridge.mode==='identify-reply'){
        if(response.materials[response.last]?.kind!=='reply')throw Error('看一看是谁给出了这个建议，再选一次。');
      }else if(a.learningCheck.bridge.mode==='practice-product'){
        if(!response.draft.trim()&&!response.parentWitnessed)throw Error('先留下你的作品，或请家人听完、看完后确认。');
      }else if(!response.draft.trim()&&!response.materials[response.spokenAbout])throw Error('先指着一份材料说给家人听，或写下你的发现。');
      response.completed=true;
    });}
    function currentQuestion(a,questionId){
      if(a?.bridgeResponse&&!a.bridgeResponse.completed)throw Error('先用刚才的作品试一试，再换个情境。');
      const question=a?.learningCheck?.questions[a.checkIndex];
      if(!question || question.id!==questionId)throw Error('小测题目已变化，请重新打开当前题。');
      return question;
    }
    function answerCheck(id,questionId,choiceId){return update(id,record=>{
      const a=record.active,question=currentQuestion(a,questionId);
      if(!question.choices.some(choice=>choice.id===choiceId))throw Error('请选择本题的一个回答。');
      const prior=a.checkAnswers[question.id];
      if(prior?.last===question.answer)return;
      a.checkAnswers[question.id]={first:prior?.first??choiceId,last:choiceId};
    });}
    function nextCheck(id,questionId){return update(id,record=>{
      const a=record.active,question=currentQuestion(a,questionId);
      if(!a.checkAnswers[question.id])throw Error('请先试着回答这一题。');
      if(a.checkIndex<a.learningCheck.questions.length-1 || a.learningCheck.application)a.checkIndex++;
    });}
    function applicationTask(a){
      const check=a?.learningCheck;
      if(!check?.application||a.checkIndex!==check.questions.length)return null;
      return a.applicationIndex?check.extraApplications?.[a.applicationIndex-1]:check.application;
    }
    function applicationState(a,task=applicationTask(a)){
      if(!task)return null;
      return task.id===a.learningCheck.application.id?a.applicationResponse:a.extraResponses?.[task.id];
    }
    function reviewed(response){
      return typeof response?.draft==='string' && ['met','revise'].includes(response.last?.verdict) && response.last.answer===response.draft.trim();
    }
    function applicationFor(a,taskId){
      const task=applicationTask(a);
      if(!task||task.id!==taskId)throw Error('这道表达题已变化，请重新打开当前题。');
      if(!a.applicationIndex)return a.applicationResponse??={draft:''};
      a.extraResponses??={};
      return a.extraResponses[taskId]??={draft:''};
    }
    function nextApplication(id,sessionId,taskId){return update(id,record=>{
      const a=record.active,task=applicationTask(a),index=a?.applicationIndex||0;
      if(!a||a.sessionId!==sessionId||task?.id!==taskId||!a.learningCheck.extraApplications?.[index])
        throw Error('请重新打开这道练习。');
      if(!reviewed(applicationState(a)))throw Error('请先查看这一题的反馈。');
      a.applicationIndex=index+1;
    });}
    function saveApplicationDraft(id,taskId,value){return update(id,record=>{
      const response=applicationFor(record.active,taskId);
      if(typeof value!=='string'||[...value].length>400||text(value)!==value)
        throw Error('请在这里写下自己的想法，最多 400 字。连接信息请放在家长设置里。');
      response.draft=value;
    });}
    function recordApplicationReview(id,{sessionId,taskId,answer,result}){return update(id,record=>{
      const a=record.active,response=applicationFor(a,taskId);
      if(a.sessionId!==sessionId || !answer?.trim() || response.draft.trim()!==answer)
        throw Error('回答已经变化，请检查现在写下的这句话。');
      const task=applicationTask(a);
      if(task.followUps){
        // Old or stale connectors must not mark a new challenge complete without the required evidence.
        result=requests().parseActivityReview(JSON.stringify(result),'',{task,answer});
      }
      const verdict=result?.verdict,feedback=text(result?.feedback,600).trim(),nextStep=text(result?.nextStep,600).trim();
      if(!['met','revise','unclear'].includes(verdict)||!feedback||typeof result.nextStep!=='string'||(verdict!=='met'&&!nextStep))
        throw Error('这次没有收到完整反馈，可以重新请 AI 看一看。');
      const review={answer,verdict,feedback,nextStep,...(task.followUps?{evidence:result.evidence}: {})};
      if(!response.first)response.first=review;
      if(a.assessmentMode==='first-submissions' && verdict!=='unclear' && !response.firstAssessedVerdict)
        response.firstAssessedVerdict=verdict;
      response.last=review;
    });}
    function assessRound(a){
      const check=a.learningCheck,applications=[check.application,...(check.extraApplications || [])];
      const choices=check.questions.map(q=>{
        const first=a.checkAnswers?.[q.id]?.first;
        if(!q.choices.some(option=>option.id===first))throw Error('先完成每道小测题，再查看本轮星级。');
        return first===q.answer;
      });
      const expressed=applications.map(task=>{
        const response=applicationState(a,task);
        if(!reviewed(response) || !['met','revise'].includes(response.firstAssessedVerdict))
          throw Error('请把每道表达题现在的回答交给 AI，收到明确反馈后再查看星级。');
        return response.firstAssessedVerdict==='met';
      });
      const total=choices.length+expressed.length,correct=choices.concat(expressed).filter(Boolean).length;
      const rating=stars.evaluate(correct,total);
      return {correct,total,stars:rating,passed:rating>0};
    }
    function finish(id,{observation=null,note=''}={}){return update(id,record=>{
      const a=record.active;if(!a){if(record.history.length)return;throw Error('还没有开始这一轮。');}
      if(a.stageIndex!==a.stageSnapshots.length-1 || a.completedStageIds.length<a.stageSnapshots.length-1)throw Error('请先走完本轮活动，再完成探索。');
      if((a.requireLive || a.assessmentMode==='first-submissions')&&counts(a,getCourse(id)).liveCompleted!==counts(a,getCourse(id)).expectedLive)throw Error('还有真实互动没有完成，请先连接 AI 并核对回应。');
      if(a.learningCheck && (a.checkIndex!==a.learningCheck.questions.length-(a.learningCheck.application?0:1) ||
        !a.learningCheck.questions.every(q=>q.choices.some(c=>c.id===a.checkAnswers?.[q.id]?.last))))throw Error('请先完成本轮随堂小测。');
      if(a.learningCheck?.application){
        const response=a.applicationResponse;
        if(!reviewed(response))
          throw Error('请先把现在的回答交给 AI 看一看，收到本题反馈后再完成。');
      }
      if(!a.completedStageIds.includes(a.stageId))a.completedStageIds.push(a.stageId);
      const starResult=a.assessmentMode==='first-submissions'?assessRound(a):null;
      record.history.push({...copy(a),...(starResult?{starResult}:{}),...counts(a,getCourse(id)),finishedAt:now(),
        observation:typeof observation==='number' && [0,1,2].includes(observation)?observation:typeof observation==='string'?text(observation,300):null,
        note:text(note,1000),completion:'exploration-complete'});
      record.active=null;
    });}
    function checkOutcome(round){
      if(!round?.learningCheck)return 'unassessed';
      const {questions}=round.learningCheck,answers=round.checkAnswers || {};
      if(!questions.every(q=>q.choices.some(c=>c.id===answers[q.id]?.first)))return 'unassessed';
      if(!questions.every(q=>answers[q.id]?.last===q.answer))return 'practice';
      return questions.every(q=>answers[q.id].first===q.answer)?'independent':'corrected';
    }
    function summary(id){
      const course=getCourse(id),record=read(id),latest=record.history.at(-1),session=record.active || latest;
      const awardedRounds=record.history.filter(r=>r.starResult?.passed || !r.assessmentMode).length;
      const ratings=record.history.flatMap(r=>Number.isInteger(r.starResult?.stars)?[r.starResult.stars]:[]);
      return {courseId:id,awardedRounds,bestStars:ratings.length?Math.max(...ratings):null,lastStarResult:latest?.starResult || null,
        checkOutcome:checkOutcome(latest),applicationVerdict:latest?.applicationResponse?.last?.verdict??null,completedRounds:record.history.length,activeStageIndex:record.active?.stageIndex ?? null,
        activeStageId:record.active?.stageId ?? null,...counts(session,course),observation:latest?.observation ?? null,note:latest?.note || '',
        updatedAt:session?.updatedAt || latest?.finishedAt || 0};
    }
    function recent(){
      let best=null;
      for(const course of lessons.list()){
        const a=read(course.id).active;
        const mark=learners.parentMark?.('ai',course.id);
        // {roundsAtMark} is the explicit "unlearned" marker, despite being truthy.
        const learned=mark===true || mark==='learned';
        if(a && !learned && (!best || a.updatedAt>best.updatedAt))best={courseId:course.id,subject:'ai',title:course.title,round:a.stageIndex+1,stageIndex:a.stageIndex,updatedAt:a.updatedAt};
      }
      return best;
    }
    function leave(){
      if(!binding)return null;
      const result=persist();binding=null;return result;
    }
    function discard(){binding=null;}
    return Object.freeze({start,load,saveDraft,recordResult,advance,skipOptional,revisit,beginDecisionRevision,returnToDecision,beginCheck,saveBridgeDraft,pickBridge,confirmPractice,completeBridge,answerCheck,nextCheck,applicationTask,applicationState,nextApplication,saveApplicationDraft,recordApplicationReview,finish,summary,recent,leave,discard,currentStage,recordKey:keyOf});
  }
  return Object.freeze({create});
});
