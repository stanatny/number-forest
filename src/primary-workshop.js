/* Grade one uses the shared learner, audio queue, lesson pack and badge book.
 * The check card is opened by an adult only after the child has tried the task. */
(function(root){
  'use strict';
  const book=root.PrimaryFoundations, users=root.ForestLearners, stars=root.LessonStars;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const record=c=>users.get(book.recordKey(c),{history:[],active:null});
  const observed=q=>q.kind==='show'||q.kind==='write';
  const btn=(k,text,more='',cls='')=>'<button type="button" data-pw="'+k+'" class="'+cls+'" '+more+'>'+text+'</button>';
  const go=(k,label)=>btn(k,label+' →','','pw-go');
  const speakButton=(kind='hear',name='听题目')=>btn(kind,'♫ '+name,'','pw-sound');
  let term=1;
  const period=()=>book.terms[term-1];
  const mainId=key=>period().id+'-'+key;
  let host,course,data,subject,profile,notify,pane,grade,filter,started=0;
  const world=()=>book.worlds[subject];
  const palKey=()=> 'pal.autumn.'+subject;
  const pal=()=>world().pals.find(p=>p[0]===users.get(palKey()))||world().pals[0];
  const round=()=>data?.active;
  const task=()=>course?.questions[round()?.index];
  const current=()=>course?.id||mainId(subject);
  function recent(){
    return book.courses.flatMap(c=>{
      const a=record(c).active;
      return a?[{subject:c.subject,courseId:c.id,title:c.title,round:a.index+1,updatedAt:a.updatedAt}]:[];
    }).sort((a,b)=>b.updatedAt-a.updatedAt)[0];
  }
  function reviews(){
    const lines=book.courses.flatMap(c=>{
      const info=record(c),h=info.history.at(-1);
      if(!h&&!info.active)return [];
      const missed=h?.answers.flatMap((a,i)=>a.first?[]:[(i+1)+(a.corrected?'（已订正）':'')]);
      return ['<li>'+book.terms[c.term-1].name+' · '+esc(c.title)+(info.active?' · 练到第 '+(info.active.index+1)+' 题':'')+
        (h?' · 最近首答 '+h.correct+'/10 '+stars.marks(h.stars)+(missed.length?' · 再练第 '+missed.join('、')+' 题':''):'')+'</li>'];
    });
    return lines.length?'<section><h2>小学园 · 一年级</h2><ul>'+lines.join('')+'</ul></section>':'';
  }
  function art(id){
    return '<img src="'+book.portrait(id)+'" alt="" width="384" height="512">';
  }
  function guide(){
    const [id,name]=pal();
    const active=btn('voice','<span class="pw-face">'+art(id)+'</span>♫ '+name,'data-id="'+id+'" aria-label="听'+name+'说话"');
    const picker=world().pals.map(([key,title])=>'<div class="pw-pupil">'+
      btn('voice',art(key)+'<span>♫ 试听'+title+'</span>','data-id="'+key+'"')+
      btn('pal',key===id?'已选择':'选'+title,'data-id="'+key+'" aria-label="选'+title+'" aria-pressed="'+(id===key)+'"')+'</div>').join('');
    return '<div class="pw-guide">'+active+'<details><summary>换伙伴</summary><div class="pw-pupils">'+picker+'</div></details></div>';
  }
  function classmates(){
    return '<div class="pw-classmates">'+world().pals.map(([id,name])=>'<button type="button" data-pw="voice" data-id="'+id+'" aria-label="听'+name+'打招呼">'+
      art(id)+'<span>♫ '+name+'</span></button>').join('')+'</div>';
  }
  function speak(lines,autoQuestion=false){
    const clips=lines.filter(Boolean).flatMap(line=>root.PrimaryVoice?.[line]||[]);
    if(!clips.length){notify('录音还没准备好，请稍后再试。');return;}
    root.NumberForestSpeech.playClips(clips.map(url=>({url,channel:'narration',pauseAfterMs:340})),{autoQuestion});
  }
  function voice(id){
    const state=pane==='done'?'finish':round()?.checked===true?'correct':round()?.checked===false?'retry':'greeting';
    if(subject==='math'){
      const line=root.NumberForestCharacterLinesById[id][{finish:'complete',correct:'correct',retry:'retry',greeting:'welcome'}[state]];
      root.NumberForestSpeech.speak(line,{character:id});
    }else root.NumberForestSpeech.playClips([{url:'assets/languages/voice/'+id+'-'+state+'.mp3',channel:'character'}]);
  }
  function list(){return root.ParkLearningPaths.primary(subject,term);}
  function termSwitch(){
    return '<div class="pw-terms" role="group" aria-label="选择学期">'+book.terms.map((p,i)=>{
      const items=book.list(subject,i+1);
      const completed=items.filter(c=>record(c).history.some(h=>h.stars)).length;
      const selected=term===i+1;
      return btn('term','<strong>'+p.label.slice(-2)+'</strong><span>通过 '+completed+' / '+items.length+' 课</span>',
        'data-id="'+p.id+'-'+subject+'" aria-pressed="'+selected+'"');
    }).join('')+'</div>';
  }
  function cards(){
    const items=root.ParkCatalog.create(list()).list({parkId:'primary',subject,grade,query:filter});
    const out=host.querySelector('.pw-cards');
    out.innerHTML=book.units(subject,term).map((name,index)=>{
      const cell=items.filter(c=>c.unit===index);
      if(!cell.length)return '';
      return '<section><h2><b>0'+(index+1)+'</b>'+name+'</h2><div class="pw-grid">'+cell.map(c=>{
        const r=record(c),best=r.history.length?Math.max(...r.history.map(h=>h.stars)):null;
        const tag=r.active?'续做第 '+(r.active.index+1)+' 题':best===0?'再练一次':best?stars.marks(best):'10 个任务';
        return '<article>'+btn('start','<img loading="lazy" src="'+c.thumbnail+'" alt=""><small>第 '+c.order+' 课 · '+tag+'</small><strong>'+esc(c.title)+'</strong><span>'+esc(c.goal)+'</span>','data-id="'+c.id+'"','pw-card')+(root.ParkDownloads?.control(subject,c.id)||'')+'</article>';
      }).join('')+'</div></section>';
    }).join('')||'<p>这里暂时没有匹配的课程。可切换学期或重新搜索。</p>'+btn('reset','清除筛选');
  }
  function directory(){
    const lessons=list();
    const focus=lessons.filter(c=>record(c).active).sort((a,b)=>record(b).active.updatedAt-record(a).active.updatedAt)[0]||
      lessons.find(c=>!record(c).history.some(h=>h.stars))||lessons[0];
    const choices=['全部年级','一年级','二年级','三年级','四年级','五年级','六年级'];
    host.innerHTML='<div class="pw-tools"><a href="src/english.html">← 小学园</a>'+guide()+'</div>'+
      '<section class="pw-banner"><div><small>'+period().label+' · '+world().name+'　/　4 单元</small><h1>'+world().title+'</h1><p>'+
      ((subject==='math'
        ?['先摆一摆，算一算，再讲出你的办法。','拆开一捆十，读懂百数表，再去小店算算钱。']
        :['听清楚，读明白，把故事说给伙伴听。','自己查字典，读懂故事，再把观察写下来。'])[term-1])+'</p>'+
      btn('start',(record(focus).active?'继续':'去学')+'第 '+focus.order+' 课 →','data-id="'+focus.id+'"','pw-go')+
      '</div>'+classmates()+'</section>'+
      termSwitch()+'<div class="pw-filters"><label>年级<select aria-label="年级">'+choices.map((n,i)=>'<option value="'+(i||'all')+'" '+(grade===String(i||'all')?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
      '<input type="search" aria-label="搜索课程" placeholder="搜索课名或知识点" value="'+esc(filter)+'">'+
      '<a href="src/open.html?check='+subject+'#parent">起点检查</a><a href="src/family-plans.html#'+subject+'">家长路线</a></div><div class="pw-cards"></div>';
    host.querySelector('select').onchange=e=>{grade=e.target.value;cards();};
    host.querySelector('input').oninput=e=>{filter=e.target.value;cards();};
    cards();
  }
  const isChecked=()=>typeof round().checked==='boolean';
  const answers=()=>round().answers;
  function evidence(q){
    const card=typeof q.card==='object'?root.PrimaryIllustrations.render(q.card):esc(q.card);
    if(q.board){
      const {first,marks,hidden}=q.board;
      const rows=Array.from({length:3},(_,r)=>'<tr>'+Array.from({length:10},(_,col)=>{
        const n=first+r*10+col;
        return '<td'+(marks.includes(n)?' class="pw-mark"':'')+'>'+(hidden.includes(n)?'？':n)+'</td>';
      }).join('')+'</tr>');
      return '<div class="pw-material"><table class="pw-map pw-hundred"><caption>'+card+'</caption><tbody>'+rows.join('')+'</tbody></table></div>';
    }
    if(course.id==='autumn-math-09'&&q.card.includes('\n')){
      const rows=q.card.split('\n').map(row=>row.split('　'));
      return '<div class="pw-material"><table class="pw-map"><tbody>'+rows.map(row=>'<tr>'+row.map(s=>'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    }
    if(!card&&!q.listen)return '';
    return '<div class="pw-material'+(q.card?.length>24?' pw-passage':'')+'">'+(q.listen?
      (isChecked()?esc(q.listen):speakButton('hear','听广播')):card)+'</div>';
  }
  function input(q,r){
    const locked=isChecked()||r.review, off=locked?' disabled':'';
    const draft=r.draft;
    if(q.kind==='number')return '<div class="pw-pad"><output aria-live="polite">'+(draft||'？')+'</output>'+
      [1,2,3,4,5,6,7,8,9,0].map(n=>btn('digit',n,'data-n="'+n+'"'+off)).join('')+btn('clear','重填',off)+'</div>';
    if(q.kind==='write')return '<canvas width="360" height="360" aria-label="在这里写，或写在纸上"></canvas>'+
      (locked?'':'<div>'+btn('clear','重写')+' 也可以写在纸上</div>');
    if(q.kind==='order')return '<div class="pw-slots">'+q.options.map((_,i)=>'<span>'+esc(q.options[draft[i]]||'…')+'</span>').join('')+'</div>'+
      (locked?'':q.options.map((opt,i)=>btn('tile',esc(opt),'data-n="'+i+'"'+(draft.includes(i)?' disabled':''))).join('')+btn('undo','撤回'));
    if(q.kind==='pick')return q.options.map((s,i)=>btn('pick',esc(s),'data-n="'+i+'" aria-pressed="'+(s===draft)+'"'+off,
      isChecked()&&s===q.answer?'pw-answer':'')).join('');
    return '';
  }
  function footer(q,r){
    if(isChecked()){
      const first=answers()[r.index].first, ok=r.checked;
      const title=first?'独立完成':ok?'已订正 · 首答保留':'再想一想';
      return '<section class="pw-feedback" data-ok="'+ok+'" role="status"><b>'+title+'</b> '+esc(q.why)+' '+speakButton('explain','听讲解')+'</section><div class="pw-bottom">'+
        (!ok?btn('retry','再试一次'):'')+go('next',r.index===9?'完成本课':'下一题')+'</div>';
    }
    if(observed(q)){
      if(!r.review)return '<div class="pw-bottom"><small>说给家人听，或动手做给家人看。</small>'+go('review','试过了，请家人核对')+'</div>';
      return '<section class="pw-feedback"><strong>家长核对</strong>　'+esc(q.why)+
        '<p>孩子按题意自己完成（包括看样字书写），选“独立完成”。家人带读、示范或提醒后才完成，选“有提示”。</p>'+
        btn('assess','独立完成','data-mark="solo"')+btn('assess','有提示','data-mark="help"')+btn('assess','还需练习','data-mark="again"')+'</section>';
    }
    const ready=q.kind==='order'?r.draft.length===q.options.length:r.draft!=='';
    return '<div class="pw-bottom">'+btn('check','确认答案',ready?'':'disabled','pw-go')+'</div>';
  }
  function draw(){
    const canvas=host.querySelector('canvas');if(!canvas)return;
    const ctx=canvas.getContext('2d');ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#283e36';
    const trace=(from,to)=>{ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();};
    const r=round();
    for(const line of r.ink)line.forEach((p,i)=>trace(line[i-1]||p,p));
    if(r.review||isChecked())return;
    function point(e){
      const b=canvas.getBoundingClientRect();
      return [Math.round((e.clientX-b.left)*360/b.width),Math.round((e.clientY-b.top)*360/b.height)];
    }
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||r.ink.length>=45)return;
      canvas.setPointerCapture(e.pointerId);
      const p=point(e);r.ink.push([p]);trace(p,p);
    };
    canvas.onpointermove=e=>{
      if(!e.isPrimary||!canvas.hasPointerCapture(e.pointerId))return;
      const line=r.ink.at(-1),p=point(e);
      if(line.length<500&&Math.hypot(p[0]-line.at(-1)[0],p[1]-line.at(-1)[1])>=2){trace(line.at(-1),p);line.push(p);}
    };
    canvas.onlostpointercapture=()=>{if(canvas.isConnected)save();};
  }
  function exercise(){
    const q=task(),r=round();
    return root.ParkAtlas.progress(r.answers.map(a=>!a?'empty':a.first?'correct':'incorrect'),r.index,false,'pw-progress')+
      '<div class="pw-question"><div class="pw-row"><small>'+period().name+' · 第 '+(r.index+1)+' 题 / 10 · '+course.title+'</small>'+
      (!q.listen?speakButton():'')+'</div><h2 tabindex="-1">'+esc(q.prompt)+'</h2>'+evidence(q)+
      '<div class="pw-input">'+input(q,r)+'</div>'+footer(q,r)+'</div>';
  }
  function result(){
    const h=data.history.at(-1),next=list()[course.order]||book.list(subject,term+1)[0];
    const revisit=h.answers.flatMap((a,i)=>a.first?[]:['<li>第 '+(i+1)+' 题 · '+esc(course.questions[i].prompt)+(a.corrected?'（已订正）':'')+'</li>']);
    return '<div class="pw-end">'+(h.stars?'<img alt="" src="'+root.ParkBadges.badge(subject,course.id).image+'">':'')+
      '<h2>'+stars.marks(h.stars)+'　'+(h.stars?'获得'+world().title+'徽章':'换个办法再练')+'</h2><p>首答独立完成 '+h.correct+' / 10</p>'+
      (revisit.length?'<details><summary>再练清单 · '+revisit.length+' 题</summary><ul>'+revisit.join('')+'</ul></details>':'')+
      '<h3>回家换个场景</h3><p>'+esc(course.transfer)+'</p>'+speakButton('home','听任务')+
      '<div class="pw-bottom">'+btn('start','重练本课','data-id="'+course.id+'"')+
      (next&&h.stars?btn('start',next.term===term?'去下一课 →':'进入下册 →','data-id="'+next.id+'"','pw-go'):go('back','回到目录'))+'</div></div>';
  }
  function render(scroll=false){
    if(!course){directory();return;}
    const header='<div class="pw-tools">'+btn('back','← '+world().title)+guide()+'</div>';
    const learn='<div class="pw-demo"><img src="'+course.cover+'" data-preview="'+course.thumbnail+'" alt=""><div><small>'+period().name+' · '+course.category+' · 第 '+course.order+' 课</small><h1>'+course.title+'</h1><p>'+course.goal+'</p><div class="pw-model"><b>先试个例子</b><p>'+esc(course.model)+'</p>'+speakButton('model','听一听')+'</div>'+go('begin','开始练习')+'</div></div>';
    host.innerHTML=header+(pane==='learn'?learn:pane==='done'?result():exercise());
    draw();
    if(scroll){
      root.scrollTo(0,0);
      host.querySelector('[tabindex]')?.focus({preventScroll:true});
    }
  }
  function save(touch=true){
    if(!course||profile!==users.current()?.id)return false;
    if(touch&&round())round().updatedAt=Date.now();
    try {users.set(book.recordKey(course),data);return true;}
    catch(err){notify('进度未保存，请保留本页，检查存储空间或其他窗口。');return false;}
  }
  function pause(){
    root.NumberForestSpeech.stop();
    if(started&&round()){
      round().ms+=Math.max(0,performance.now()-started);
    }
    started=0;
  }
  function resume(){
    if(!started&&course&&round()&&!round().review&&pane==='quiz'&&!document.hidden&&!document.querySelector('dialog[open]')&&!answers()[round().index])started=performance.now();
  }
  function read(auto=false){const q=task();speak([q.prompt,q.listen],auto);}
  function enter(){
    render(true);resume();
    if(pane==='quiz'&&!isChecked()&&!round().review&&root.EnglishNarration.autoReadEnabled()&&!document.hidden)read(true);
  }
  function empty(q){return {draft:q.kind==='order'?[]:'',ink:[],ms:0,review:false,checked:null};}
  function start(id){
    course=book.get(id);
    const [route,area]=id.split('-');
    subject=course?.subject||area;
    if(route==='grade1'){
      const lessons=book.list(subject);
      const resume=lessons.filter(c=>record(c).active).sort((a,b)=>record(b).active.updatedAt-record(a).active.updatedAt)[0];
      term=resume?.term||(book.list(subject,1).every(c=>record(c).history.some(h=>h.stars))?2:1);
      id=mainId(subject);
    }else term=course?.term||(route==='spring'?2:1);
    if(root.location.hash!=='#'+id)root.history.replaceState(null,'',root.location.pathname+root.location.search+'#'+id);
    host.dataset.subject=subject;
    root.NumberForestAudio.setTheme(subject);
    if(course){
      data=record(course);
      pane=round()?'quiz':'learn';
      root.ParkDownloads?.focus(subject,id,false);
    }else{data=null;pane='catalogue';root.ParkDownloads?.leave();}
    enter();
  }
  function check(){
    const q=task(),r=round();
    if(isChecked())return;
    pause();
    const correct=book.judge(q,r.draft);
    if(!r.answers[r.index])r.answers[r.index]={first:correct,answer:r.draft,ms:Math.round(r.ms),corrected:false};
    else if(correct)r.answers[r.index].corrected=true;
    r.review=false;r.checked=correct;
    save();render();
    host.querySelector('.pw-feedback')?.scrollIntoView({block:'nearest'});
  }
  function next(){
    const r=round();
    if(!isChecked())return;
    const prior={...r};
    if(r.index<9){
      r.index++;Object.assign(r,empty(task()));
    }else{
      const correct=r.answers.filter(a=>a.first).length;
      data.history.push({at:Date.now(),answers:r.answers,correct,stars:stars.evaluate(correct,r.answers.length)});
      data.active=null;pane='done';
    }
    if(!save()){
      if(pane==='done'){data.history.pop();data.active=r;pane='quiz';}
      else Object.assign(r,prior);
      return;
    }
    enter();
  }
  function act(e){
    const b=e.target.closest('[data-pw]');
    if(!b||!host?.contains(b)||profile!==users.current()?.id)return;
    const {pw,id,n,mark}=b.dataset;
    const r=round(),q=task();
    root.NumberForestSpeech.stop();
    switch(pw){
      case 'term':
        grade='all';filter='';start(id);
        host.querySelector('[data-pw=term][aria-pressed=true]')?.focus({preventScroll:true});return;
      case 'start':pause();start(id);return;
      case 'back':pause();if(r&&!save()){resume();return;}start(mainId(subject));root.scrollTo(0,0);return;
      case 'reset':grade='all';filter='';directory();return;
      case 'voice':voice(id);return;
      case 'pal':
        users.set(palKey(),id);
        host.querySelector('.pw-guide').outerHTML=guide();
        host.querySelector('.pw-guide summary').focus({preventScroll:true});
        return;
      case 'model':speak([course.model]);return;
      case 'hear':read();return;
      case 'explain':speak([q.why]);return;
      case 'home':speak([course.transfer]);return;
      case 'begin':
        data.active={index:0,answers:Array(10).fill(null),...empty(course.questions[0])};
        pane='quiz';save();enter();return;
      case 'digit':r.draft=(r.draft==='0'?n:r.draft+n).slice(0,term===2?3:2);break;
      case 'clear':r.ink=[];r.draft='';break;
      case 'tile':r.draft.push(Number(n));break;
      case 'undo':r.draft.pop();break;
      case 'pick':r.draft=q.options[Number(n)];break;
      case 'review':pause();r.review=true;break;
      case 'assess':if(r.review){r.draft=mark;check();}return;
      case 'check':check();return;
      case 'retry':Object.assign(r,empty(q));break;
      case 'next':next();return;
      default:return;
    }
    save();render();
    if(r.review)host.querySelector('.pw-feedback')?.scrollIntoView({block:'nearest'});
  }
  function coverFailed(e){
    if(e.target.matches?.('img[data-preview]'))book.fallback(e.target);
  }
  function open(node,id,report){
    host=node;notify=report;profile=users.current().id;grade='all';filter='';
    node.addEventListener('error',coverFailed,true);
    node.onclick=e=>{try{act(e);}catch(error){report(error.message);}};
    start(id);
  }
  function leave(){
    if(!host)return;
    pause();
    if(round()&&!save(false)){resume();throw Error('请先保存当前任务。');}
    discard();
  }
  function discard(){
    pause();root.ParkDownloads?.leave();
    if(host){host.removeEventListener('error',coverFailed,true);host.onclick=null;}
    if(/^#(?:autumn|spring|grade1)-/.test(root.location.hash))root.history.replaceState(null,'',root.location.pathname+root.location.search);
    host=course=data=profile=null;
  }
  function changed(key){
    if(!course||key!==users.storageKey(book.recordKey(course)))return false;
    if(JSON.stringify(data)===root.localStorage.getItem(key))return false;
    data=null;return true;
  }
  root.addEventListener('pagehide',()=>{pause();if(round())save(false);});
  document.addEventListener('visibilitychange',()=>{if(!host)return;if(document.hidden){pause();if(round())save(false);}else resume();});
  root.PrimaryWorkshop={open,leave,discard,changed,recent,current,pause,resume,reviews};
})(window);
