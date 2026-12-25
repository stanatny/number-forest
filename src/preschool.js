/* Approved preschool curriculum. The old chapter and pilot record formats remain readable. */
(function (root) {
  'use strict';
  const byId = new Map();
  const topics = new Map();
  const areas = {math:'数感森林',chinese:'汉字绿洲',english:'Letter Bay'};
  const subjectSearch = {math:['数学','数感森林'],chinese:['语文','汉字绿洲','识字'],english:['英语','字母海湾','听力','English']};
  const badges = {
    math:['森林数学章','Forest Maths','assets/badges/forest/groups.webp','✦'],
    chinese:['绘本阅读章','Story Reader','assets/languages/badge-oasis.webp','✿'],
    english:['港湾探索章','Harbour Explorer','assets/languages/badge-bay.webp','★']
  };
  for (const raw of [...(root.BridgeCourses || []), ...(root.PreschoolCourses || [])]) {
    const bridge = raw.id.startsWith('bridge-');
    if (byId.has(raw.id)) throw Error('Duplicate course ' + raw.id);
    const order = (bridge && raw.order) || Number(raw.id.slice(-2));
    const unit = raw.boardUnit || Math.ceil(order/4);
    const topicId = (bridge ? 'bridge-' : 'preschool-') + raw.subject + '-' + unit;
    const course = {...raw, bridge, area:areas[raw.subject], curriculumOrder:order, order, categoryId:topicId,
      category:raw.topic, description:raw.goal, keywords:[...subjectSearch[raw.subject],raw.topic,...raw.keywords || []]};
    if (bridge) course.questions=raw.questions.map(q=>{
      if (q.interaction && (raw.subject==='math' || (raw.subject==='chinese' && (q.listen || q.readSteps) && !q.independentSource))) q={...q,readSteps:true};
      if (q.board?.kind==='market') {
        const price=q.board.prices.find(([item])=>item==='梨')[1];
        return {...q,priceCue:'一枚贝壳两片叶，一个梨'+(price===2?'两':'三')+'片叶，一本书五片叶。'};
      }
      return q;
    });
    topics.set(topicId, {id:topicId,title:raw.topic,order:unit,mark:['✦','◇','❀','◈','✧','★'][(unit-1)%6]});
    byId.set(raw.id,course);
  }
  const list = subject => [...byId.values()].filter(c=>!subject || c.subject===subject).sort((a,b)=>Number(b.bridge)-Number(a.bridge)||a.order-b.order);
  const esc = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function recordKey(c) {
    if(c.subject!=='math') return 'course.'+c.id;
    const gen=root.ForestLearners.get('math.reset')?.id;
    return 'math.lesson.'+(gen?gen+'.':'')+c.id;
  }
  function record(c) {
    const data=root.ForestLearners.get(recordKey(c),{version:1,active:null,history:[]});
    if(data?.version!==1 || !Array.isArray(data.history)) throw Error('无法读取本地课程记录。');
    return data;
  }
  const touched = answer => answer.first != null || answer.checked != null || answer.draft != null ||
    Boolean(answer.numberDraft || answer.selections?.length || answer.hinted || answer.forestWork?.touched);
  // An in-flight answer belongs to the exact task the child saw before the upgrade.
  function upgradeRound(course, active, shuffle) {
    if (!active) return;
    // Save display slots only once. The shuffled order maps slots to the
    // original questions, even if the learner later corrects a response.
    if (course.priorQuestions && !active.priorQuestionIndices) {
      active.priorQuestionIndices=active.answers.flatMap((answer,index) =>
        touched(answer) && course.priorQuestions[active.questionOrder?.[index] ?? index] ? [index] : []);
    }
    // A saved story from the number-only edition may already have a draft.
    if (!active.numericOnlyIndices && course.questions.some(q=>q.mathSteps)) {
      active.numericOnlyIndices=active.answers.flatMap((answer,i)=>touched(answer)?[i]:[]);
    }
    if (active.activityEdition === 3) return;
    const fromWorkshop = active.activityEdition === 2;
    const previous = new Set(active.legacyQuestionIndices || []);
    const workshop = [];
    active.answers.forEach((answer, index) => {
      if (previous.has(index) || active.priorQuestionIndices?.includes(index)) return;
      if (fromWorkshop) {
        if (!course.workshopQuestions?.[index]) return;
        if (touched(answer)) { workshop.push(index); return; }
      } else if (touched(answer) && course.previousQuestions?.[index]) {
        previous.add(index);
        return;
      }
      answer.order = shuffle(course.questions[index].options.map((_, i) => i));
    });
    active.legacyQuestionIndices = [...previous];
    active.workshopQuestionIndices = workshop;
    active.activityEdition = 3;
  }
  function questionFor(course, active, index) {
    if (active?.legacyQuestionIndices?.includes(index) && course.previousQuestions?.[index]) return course.previousQuestions[index];
    if (active?.workshopQuestionIndices?.includes(index) && course.workshopQuestions?.[index]) return course.workshopQuestions[index];
    const ordinal=active?.questionOrder?.[index] ?? index;
    if (active?.priorQuestionIndices?.includes(index) && course.priorQuestions?.[ordinal]) return course.priorQuestions[ordinal];
    const q=course.questions[ordinal];
    if(q?.mathSteps && active?.numericOnlyIndices?.includes(index)){
      const {mathSteps,...numeric}=q;
      return numeric;
    }
    return q;
  }
  // Auto-read, replay and offline warming must use the same assessment instructions.
  function spoken(lines) {
    // Standalone digits in the old recordings are named as symbols. In a
    // calculation use the number itself so children can follow the equation.
    return lines.map(part=>/^\d+$/.test(String(part))?part+'。':part);
  }
  function questionSpeech(q, omitListeningPassage=false) {
    if(q.spokenLines) return {lines:spoken(q.spokenLines)};
    if (q.silentPrompt && !q.spokenPrompt) return null;
    if (!q.spokenPrompt && q.studioVoice?.promptClips) return {clips:q.studioVoice.promptClips};
    const lines=[q.spokenPrompt || q.prompt];
    if (q.listen && !omitListeningPassage) lines.push(q.listen);
    return {lines};
  }
  function operationCues(q) {
    if (q.forest) return [root.PreschoolForestActivities?.instruction?.(q)].filter(Boolean);
    // For oral tasks, read the visible bank in display order, never the answer key.
    if (q.readSteps) {
      if (q.interaction.kind==='order') return [q.interaction.cards.map(card=>card.label).join('，')+'。'];
      return q.interaction.steps.map((step,i)=>(q.interaction.oasis?.slips?.[i] ? q.interaction.oasis.slips[i]+'。' : '')+step.prompt+' '+step.choices.map(card=>card.label).join('，')+'。');
    }
    if (q.interaction?.oasis) return q.interaction.steps.map(step=>step.prompt);
    return [];
  }
  function voiceLines(c) {
    const lines = new Set([...(c.transferLines?spoken(c.transferLines):[c.transfer]), ...c.pages.flatMap(p=>p.voiceLines?spoken(p.voiceLines):[p.text]), ...((!c.independentBook && c.reading) || []).map(p=>p.text)]);
    for (const q of [...c.questions,...Object.values(c.priorQuestions || {})]) {
      for(const text of [...questionSpeech(q)?.lines || [],...(q.explainLines?spoken(q.explainLines):[q.explain]),q.priceCue,q.bay?.example?.line,...operationCues(q)]) if(text) lines.add(text);
      if(!q.interaction && !q.silentOptions && !q.numberInput) for(const option of q.options)lines.add(option);
    }
    return lines;
  }
  function recent(subject) {
    let best=null;
    for(const c of list(subject)){
      const a=record(c).active;
      if(a && !root.ParkDirectory?.parentMarked?.(c.subject, c.id) && (!best || a.updatedAt>best.updatedAt)) best={courseId:c.id,subject:c.subject,title:c.title,round:a.phase==='quiz'?a.index+1:0,updatedAt:a.updatedAt};
    }
    return best;
  }
  function groups(subject,state) {
    const grouped=new Map();
    const filtered=list(subject).filter(c=>state.categoryId==='all'||state.categoryId===c.categoryId);
    for(const c of root.NumberForestCatalog.select(filtered,{query:state.query})){
      if(!grouped.has(c.categoryId)) grouped.set(c.categoryId,{category:topics.get(c.categoryId),chapters:[]});
      grouped.get(c.categoryId).chapters.push(c);
    }
    return [...grouped.values()];
  }
  function cover(c) {return c.cover || 'assets/preschool/covers/'+c.id+'.webp';}
  function coverThumbnail(c){return c.cover ? c.cover.replace('/covers/','/covers/thumbnails/') : 'assets/preschool/covers/thumbnails/'+c.id+'.webp';}
  const scenery={math:'assets/storybook/forest-world.webp',chinese:'assets/languages/oasis-scene.webp',english:'assets/languages/bay-scene.webp'};
  function roundScore(c, historyEntry) {
    const total=c.questions.length;
    const evidence=Array.isArray(historyEntry?.evidence)?historyEntry.evidence:[];
    const known=evidence.filter(answer=>typeof answer?.first==='boolean').length;
    const correct=evidence.filter(answer=>answer?.first===true).length;
    const stars=known===total && evidence.length===total ? root.LessonStars.evaluate(correct,total) : null;
    return {correct,known,total,stars};
  }
  function scoreSummary(c, saved=record(c)) {
    let bestStars=null, latestStars=null, passedRounds=0;
    for(const entry of saved.history) {
      latestStars=roundScore(c,entry).stars;
      if(latestStars!==null)bestStars=Math.max(bestStars ?? 0,latestStars);
      // Earlier editions awarded a badge for completing the round.
      if(entry.passed!==false)passedRounds++;
    }
    return {bestStars,latestStars,passedRounds};
  }
  function card(c, parentStatus) {
    const en=c.subject==='english',s=record(c),scores=scoreSummary(c,s);
    const status=s.active?(en?'Continue':'继续学习'):scores.passedRounds && parentStatus !== 'unlearned' ? (en?'✓ Finished':'✓ 学过') :
      scores.latestStars===0?(en?'Try again':'再试一轮'):'';
    const marks=scores.bestStars===null?'':root.LessonStars.marks(scores.bestStars);

    return root.ParkAtlas.course({classes:'pre-card',attributes:'data-course-subject="'+c.subject+'" data-course="'+c.id+'"',
      art:c.lexical ? root.BridgeLiteracy.cover(c) : c.bridge && c.subject==='math' && root.BridgeMathBoard ? root.BridgeMathBoard.cover(c.coverIndex ?? c.order) : '<img loading="lazy" decoding="async" alt="" src="'+cover(c)+'" srcset="'+coverThumbnail(c)+' 320w, '+cover(c)+' 560w" sizes="(max-width: 600px) 44vw, 240px" data-fallback-src="'+coverThumbnail(c)+'">',
      title:c.title,description:c.goal,detail:(en?'Lesson ':'第 ')+(root.ParkLearningPaths?.position(c.subject,c.id) ?? c.order)+(en?'':' 课')+' · '+c.topic,
      status:[status,marks].filter(Boolean).join(' · ')});
  }
  function skill(c,q) {
    if(q.skill)return q.skill;
    if(c.subject==='english')return q.listen?'Listening':'Word reading';
    if(c.subject==='chinese')return q.interaction?'梳理顺序':q.passage?'读句找依据':'阅读理解';
    if(c.order>=21)return '逻辑与推理';
    if(c.order>=17)return '乘除应用';
    if(c.order===16)return '打乱提取与逆推';
    if(c.order>=9)return q.visual?'借图推导':'口诀与应用';
    return ['数与运算','空间与生活量'][Math.floor((c.order-1)/4)];
  }
  function evidenceGroups(c,h) {
    const groups=new Map();
    (h?.evidence || []).forEach((answer,index)=>{
      if(typeof answer.first!=='boolean' || !c.questions[index])return;
      const key=answer.skill || skill(c,c.questions[index]);
      const g=groups.get(key) || {name:key,total:0,firstCorrect:0,hinted:0,corrected:0};
      g.total++;
      if(answer.first)g.firstCorrect++;
      if(answer.hinted)g.hinted++;
      if(answer.corrected)g.corrected++;
      groups.set(key,g);
    });
    return [...groups.values()];
  }
  function award(c) {
    const [zh,en,image,glyph]=badges[c.subject];
    const position = root.ParkLearningPaths?.position(c.subject,c.id) ?? c.order;
    const lessonEn = c.subject==='english' ? c.title : (c.subject==='math'?'Forest Maths':'Hanzi Oasis Reading')+' '+position;
    return {subject:c.subject,courseId:c.id,lessonZh:c.title,lessonEn,zh:zh+' · '+position,en:en+' '+position,image,glyph};
  }
  root.Preschool = {spoken,get:id=>byId.get(id),list,record,recordKey,upgradeRound,questionFor,questionSpeech,operationCues,voiceLines,recent,roundScore,scoreSummary,groups,card,cover,coverThumbnail,scenery,award,skill,evidenceGroups,esc};
})(globalThis);
