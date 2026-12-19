/* A real-world attempt is independent of a child's on-screen score.
   Each entry is saved under the same learner and lesson as its practice. */
(function(root){
  'use strict';
  const escape = value => root.Preschool.esc(value);
  const choices = [
    ['独立完成','On my own'],['提示后完成','With a hint'],['需要示范','Show me how'],
    ['尚未教','Not taught yet'],['未观察','Not observed']
  ];
  const help = [['未提供帮助','None'],['只重读要求','Read it again'],['提醒看线索','Point out a clue'],
    ['提示方法','Suggest a strategy'],['示范一遍','Show an example'],['其他（写入小记）','Other (add a note)']];
  const focus = {
    task:['本课家庭任务','Family task'],
    quantity:['点数和比较','Count and compare'], parts:['分合与加减','Parts and totals'],
    problem:['说出数量关系','Explain a problem'], pattern:['分类与规律','Sort and repeat'],
    space:['图形和位置','Shapes and position'], measure:['比较与测量','Measure'],
    votes:['记录和读图','Record and read data'], explain:['自己尝试和说明','Try and explain'],
    listen:['听懂并行动','Listening'], talk:['主动表达','Speaking on my own'],
    print:['自己认字词','Recognising words'], shared:['共读理解','Reading together'],
    read:['读懂新句或故事','Reading new text'], poem:['古诗和想象','Poems and ideas'],
    draw:['写画与控笔','Pencil control'], sound:['拼读新词','Sounding out new words'],
    spell:['独立拼写','Spelling without copying']
  };
  const bySubject = {
    math:['quantity','parts','problem','pattern','space','measure','votes','explain'],
    chinese:['listen','talk','print','shared','read','poem','draw'],
    english:['listen','talk','sound','shared','read','spell','draw']
  };
  const next = [
    ['换一套材料，看看孩子能不能再独立做一次。','Try again with different materials.'],
    ['下次少给一条提示，等孩子自己开口或动手。','Wait a little longer before giving a hint.'],
    ['先共同做一步，再把下一步交给孩子。','Do one step together. Leave the next one to your child.'],
    ['先用本课示范做一次，过几天再试。','Use the lesson example first. Try another day.'],
    ['找一次自然出现的机会，再听孩子说或看孩子做。','Watch for a chance to try it during your day.']
  ];
  function date(time) { return new Date(time).toLocaleDateString('sv-SE'); }
  function entry(values, now=Date.now()){
    const level=Number(values.level), aid=Number(values.aid);
    if(!/^[0-4]$/.test(String(values.level)) || !/^[0-5]$/.test(String(values.aid)) ||
       !Number.isInteger(level) || !choices[level] || !Number.isInteger(aid) || !help[aid] ||
       ![14,21,28].includes(Number(values.days))) throw Error('请选择观察结果和复看时间。');
    const due = new Date(now);
    due.setDate(due.getDate()+Number(values.days));
    const skill=values.skill ?? 'task';
    if(!Object.hasOwn(focus,skill)) throw Error('请选择观察内容。');
    return {level,aid,skill,at:now,due:due.getTime(),note:String(values.note||'').trim().slice(0,300)};
  }
  // A new speaking observation must not hide a reading check that is due.
  function latest(entries) {
    const selected=new Map();
    for(const item of entries||[]) if(choices[item.level] && Number.isFinite(item.due)) selected.set(item.skill||'task',item);
    return Array.from(selected.values());
  }
  function history(entries,en){
    const i=Number(en), current=latest(entries);
    return (entries||[]).slice().reverse().map(row=>{
      const status=choices[row.level]?.[i], aid=help[row.aid]?.[i];
      if(!status || !aid || !Number.isFinite(row.at) || !Number.isFinite(row.due))return '';
      const due=date(row.due), skill=focus[row.skill]?.[i]||focus.task[i];
      return '<div class="bridge-log"><b>'+date(row.at)+' · '+skill+' · '+status+'</b> · '+aid+
        (row.note ? '<p>'+escape(row.note)+'</p>':'')+
        (current.includes(row)?'<p>'+next[row.level][i]+' <strong>'+(en?'Revisit by ':'建议复看 ')+due+'</strong></p>':'')+'</div>';
    }).join('');
  }
  function form(c,data,en=false){
    const say=(zh,eng)=>en?eng:zh;
    const options=(rows,selected)=>rows.map((row,k)=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+row[Number(en)]+'</option>').join('');
    return '<div class="bridge-observe"><p>'+say('只记录这次在生活中看到的表现。重读要求可以单独记，星星只看屏幕练习。','Watch your child try the task away from the screen. This note does not change the stars.')+'</p>'+
      '<div class="bridge-history" aria-live="polite">'+history(data.observations,en)+'</div>'+
      '<form data-bridge-observe="'+escape(c.id)+'"><div class="bridge-fields">'+
      '<label>'+say('这次看什么','What to watch')+'<select name="skill">'+
      ['task',...(bySubject[c.subject] || [])].map(key=>'<option value="'+key+'">'+focus[key][Number(en)]+'</option>').join('')+'</select></label>'+
      '<label>'+say('观察结果','Observation')+'<select name="level" required><option value="" selected disabled>'+say('请选择','Choose one')+'</option>'+options(choices)+'</select></label>'+
      '<label>'+say('提供的帮助','Support')+'<select name="aid">'+options(help,0)+'</select></label>'+
      '<label>'+say('换材料再试','Try again in')+'<select name="days">'+[2,3,4].map(n=>'<option value="'+7*n+'">'+n+say(' 周后',' weeks')+'</option>').join('')+'</select></label></div>'+
      '<label>'+say('用的材料、孩子的原话或做法（选填）','Materials and what your child said or did (optional)')+
      '<textarea class="pre-note" name="note" maxlength="300"></textarea></label>'+
      '<button type="submit" class="text-button">'+say('保存这次观察','Save observation')+'</button> <span role="status"></span></form></div>';
  }
  function bind(node,save,en=false){
    node.querySelectorAll('form[data-bridge-observe]').forEach(el=>{
      el.onsubmit=event=>{
        event.preventDefault();
        const status=el.querySelector('[role=status]');
        try {
          const item=entry(Object.fromEntries(new FormData(el)));
          const saved=save(el.dataset.bridgeObserve,item);
          el.previousElementSibling.innerHTML=history(saved.observations,en);
          el.reset();
          status.textContent=en?'Saved on this device.':'已保存到本机档案。';
        } catch(e){status.textContent=en?'Could not save. Please reopen the lesson.':e.message;}
      };
    });
  }
  // Report first tries by relationship even if the same child corrected a miss later.
  // A score is evidence about these tasks only. A parent observes real-world transfer.
  const followUps = new Map([
    ['合并与增加','bridge-ma-13'], ['拿走与剩下','bridge-ma-14'], ['补齐与比较','bridge-ma-15'],
    ['缺数与倒推','bridge-ma-05'], ['换条件与检验','bridge-ma-16']
  ]);
  function checkpointReport(course,round) {
    if (!course.checkpoint || !round) return '';
    const groups=root.Preschool.evidenceGroups(course,round);
    const link=(id,label)=>'<button type="button" class="text-button" data-course-subject="math" data-course="'+
      id+'">'+escape(label)+' →</button>';
    let revisit=false;
    const rows=[];
    for (const [skill,id] of followUps) {
      const group=groups.find(g=>g.name===skill);
      if (!group || group.total!==2) return '';
      const practice=group.firstCorrect<group.total || group.hinted>0;
      if (practice) revisit=true;
      const lesson=root.Preschool.get(id);
      const detail=[group.corrected && '已订正 '+group.corrected+' 题',group.hinted && '回看教学 '+group.hinted+' 题'].filter(Boolean).join(' · ');
      rows.push('<li><span>'+skill+'<b>首答 '+group.firstCorrect+' / '+group.total+'</b>'+
        (detail?'<small>'+detail+'</small>':'')+'</span>'+(practice?link(id,'第 '+lesson.order+' 课 · '+lesson.title):'')+'</li>');
    }
    const next=course.id==='bridge-ma-17' ? '<p>隔几天，换到运动会再算一轮。两轮都听听孩子怎样解释自己的做法。</p>'+
      link('bridge-ma-18','第 18 课 · 换题复查') :
      '<p>请孩子换一套材料，自己出题、摆一摆，再说明怎样检查。能独立用两种情境解决问题后，可选做进阶练习。</p>'+
      (!revisit && root.Preschool.get('bridge-ma-21') ? link('bridge-ma-21','第 21 课 · 20 以内加减') :
       !revisit && root.Preschool.get('pre-ma-02') ? link('pre-ma-02','选学 · 20以内加减与凑十') : '');
    return '<section class="pre-paper bm-diagnosis"><h3>第 '+course.order+' 课 · 运算回顾</h3>'+
      '<p>'+(revisit?'选一项再试，点课名就能回去练。':'这次五项都答对了。')+
      '星星只记录本轮首答。是否独立完成，请结合实际帮助判断。</p><ul>'+rows.join('')+'</ul>'+next+'</section>';
  }
  const guide={
    math:['数感森林','用餐具、积木和票卡，先让孩子摆、数、移，再问“为什么”。换摆法、改一个条件，比多做几道口算更能看出理解。'],
    chinese:['汉字绿洲','分开看听懂、说清、自己读、用图文表达。读新句时先让孩子自己找证据，画记号时听听他想告诉谁、什么事。'],
    english:['Letter Bay','听懂指令、主动开口、自己认读、独立拼写分别观察。能跟读或选出答案后，再换一个人、换一件物品，留时间让孩子自己说。']
  };
  function subjectTitle(subject,due) {
    return guide[subject][0]+(due?' · '+due+' 课建议复看':'');
  }
  // Keep a separate first-answer column for each task. In-progress answers
  // override the last completed round only when the child actually replied.
  function wordResults(c,data) {
    const results=c.wordList.map(word=>({word}));
    const apply=(answer,q)=>{
      if(typeof answer?.first!=='boolean')return;
      const row=results.find(r=>r.word===q?.target);
      if(row && ['listen','read'].includes(q.wordMode))row[q.wordMode]=answer;
    };
    for(const a of data.history.at(-1)?.evidence || [])apply(a,a);
    data.active?.answers?.forEach((a,i)=>apply(a,root.Preschool.questionFor(c,data.active,i)));
    return results;
  }
  function wordTable(c,data,en=false) {
    const tr=(zh,eng)=>en?eng:zh;
    const state=a=>!a?'<span>—</span>':a.first?
      '<b>'+tr('首答对','Correct')+'</b>':'<em>'+tr(a.corrected?'已订正':'再试试',a.corrected?'Fixed':'Try again')+'</em>';
    return '<div class="bw-report"><table><caption>'+tr(c.lexical && !en?'每项最近首答':'每个词的最近首答','Your latest first tries')+
      '</caption><thead><tr><th>'+tr('字词','Word')+'</th><th>'+tr(c.lexical?(c.subject==='english'?'听句选词':'听词辨字'):'听句选图','Listen')+'</th><th>'+tr(c.lexical?(c.subject==='english'?'读句补词':'读句补字'):'看图认词','Read')+'</th></tr></thead><tbody>'+
      wordResults(c,data).map(row=>'<tr><th scope="row">'+escape(row.word)+'</th><td>'+state(row.listen)+'</td><td>'+state(row.read)+'</td></tr>').join('')+
      '</tbody></table><p>'+tr('横线表示还没答。订正保留首次错误。收起图片，换一句话试试能否自己用。','A dash means not tried yet. Hide the pictures. Can you use a word in a new sentence?')+'</p></div>';
  }
  function wordOverview(lessons) {
    return [false,true].map(lex=>wordSection(lessons.filter(c=>!!c.lexical===lex),lex)).join('');
  }
  function wordSection(lessons,lex) {
    const english=lessons[0]?.subject==='english';
    const entries=lessons.filter(c=>c.wordList).flatMap(c=>wordResults(c,root.Preschool.record(c)));
    if(!entries.length)return '';
    const status=key=>entries.filter(x=>x[key]?.first).length+' / '+entries.filter(x=>x[key]).length;
    const revisit=entries.filter(x=>x.listen?.first===false || x.read?.first===false).map(x=>x.word);
    return '<div class="bw-overview"><strong>'+(lex?(english?'句中用词':'认字与应用'):'生活词卡')+
      ' · '+entries.length+(lex && !english?' 字':' 个词条')+'</strong><p>最近首答正确 / 已答　'+
      (lex?(english?'听句选词':'听词辨字'):'听句选图')+' '+status('listen')+'　'+(lex?(english?'读句补词':'读句补字'):'看图认词')+' '+status('read')+
      '</p><p>每课展开可看逐项记录。图卡与句子有重合，数量不相加。独立表达请另记。</p>'+
      (revisit.length?'<p>再练一练　'+escape(revisit.join('、'))+'</p>':'')+'</div>';
  }
  const everyday=[
    ['身体和情绪',[
      ['走稳再跳','沿地砖线走到终点，再双脚跳过一条线。累了会停下来休息。'],
      ['小手准备好','自己拉拉链、扣扣子，沿着直线和弯线画一条回家的路。'],
      ['遇到困难','搭的塔倒了，说出自己的感受。停一下，再换一种搭法。']
    ]],
    ['生活自理',[
      ['整理书包','画出水杯、文具、书本三样物品。按图收好，拉上拉链，再自己检查。'],
      ['自己照顾自己','饭前洗手，饭后收好餐具。口渴或需要上厕所时主动说出来。'],
      ['早晨的顺序','把起床、穿衣、洗漱、早餐卡排好。早晨看图做完，出门前再查遗漏。']
    ]],
    ['交往和求助',[
      ['轮流和等待','两个人共用一盒彩笔。商量使用顺序，等对方用完再拿。'],
      ['和同伴一起做','一起拼图。先分工，意见不同时各说一个理由，再商量怎么拼。'],
      ['找谁帮忙','演一演在学校找不到教室。找到老师，说明遇到的问题和需要的帮助。']
    ]],
    ['学习习惯',[
      ['听清两步任务','只说一次“先把书放好，再把蓝笔给我”。请孩子复述再做。没听清可以问。'],
      ['开始和收尾','自己选一项小任务。一次提醒内开始，做完核对，再收好材料。'],
      ['发现错误再试','拿两种积木按规律摆一排，故意放错一块。让孩子找到、修改，再说怎么检查的。']
    ]]
  ];
  const home=everyday.flatMap(([topic,tasks],group)=>tasks.map(([title,transfer],index)=>({
    id:'bridge-home-'+group+'-'+index,subject:'home',topic,title,transfer
  })));
  function family(){
    const courses=root.Preschool.list().filter(c=>c.bridge);
    if(!courses.length)return '';
    return '<section class="bridge-family"><h2>幼小衔接 · 家庭观察册</h2><p>先示范，再让孩子试。隔 2–4 周换个场景复看，每次只选一件小事。这里的路线供家庭练习，孩子可以按自己的节奏学。</p>'+
      [...Object.entries(guide),['home',['入学准备','生活里的 12 件小事。可以分几天做，孩子累了就休息。只记观察，不计星。']]].map(([subject,[name,description]])=>{
        const lessons=subject==='home'?home:courses.filter(c=>c.subject===subject);
        let due=0;
        const groups=subject==='home'?everyday.map(([title])=>({title,lessons:home.filter(c=>c.topic===title)})):
          root.BridgeLevels?.sections(subject,lessons) || [{title:name,lessons}];
        const list=groups.map(group=>'<details><summary>'+escape(group.title)+' · '+group.lessons.length+(subject==='home'?' 项':' 课')+'</summary>'+
          group.lessons.map(c=>{
            const data=root.Preschool.record(c),recent=data.observations?.at(-1);
            const revisit=latest(data.observations).some(item=>date(item.due)<=date(Date.now()));
            if(revisit)due++;
            const label=(subject==='home'?'':'第 '+(root.ParkLearningPaths?.position(subject,c.id) ?? c.order)+' 课 · ')+c.title;
            return '<details data-due="'+revisit+'" data-task="'+c.id+'"><summary data-label="'+escape(label)+'">'+escape(label)+
              (recent?' · '+(revisit?'到期复看':escape(choices[recent.level]?.[0])):'')+'</summary></details>';
          }).join('')+'</details>').join('');
        return '<details data-area="'+subject+'"><summary data-name="'+name+'">'+name+(due?' · '+due+' 项建议复看':'')+'</summary><p>'+description+'</p>'+
          wordOverview(lessons)+list+'</details>';
      }).join('')+'</section>';
  }
  function bindFamily(node){
    const learner=root.ForestLearners.current().id;
    function task(id){return home.find(c=>c.id===id) || root.Preschool.get(id);}
    const sameUser=()=>learner===root.ForestLearners.current()?.id;
    function save(id,item){
      if(!sameUser())throw Error('用户已切换，请重新打开观察册。');
      const c=task(id), record=root.Preschool.record(c);
      (record.observations ||= []).push(item);
      root.ForestLearners.set(root.Preschool.recordKey(c),record);
      const lesson=node.querySelector('details[data-task="'+id+'"]');
      const area=lesson.closest('[data-area]');
      const revisit=latest(record.observations).some(row=>date(row.due)<=date(Date.now()));
      lesson.dataset.due=String(revisit);
      const title=area.querySelector('summary'),due=area.querySelectorAll('[data-due="true"]').length;
      title.textContent=title.dataset.name+(due?' · '+due+' 项建议复看':'');
      const summary=lesson.querySelector('summary');
      summary.textContent=summary.dataset.label+' · '+(revisit?'到期复看':choices[item.level][0]);
      return record;
    }
    // Build the observation controls only for the task being viewed.
    for(const detail of node.querySelectorAll('details[data-task]'))detail.ontoggle=()=>{
      if(!detail.open || detail.querySelector('form') || !sameUser())return;
      const c=task(detail.dataset.task),data=root.Preschool.record(c);
      const prompt=!c.lexical?c.transfer:c.subject==='english'?
        '换个人，用本课两个词对话。另选一个会拼读的词，收起卡片，听音摆字母。把口语和拼写分别记下来。':
        '收起词卡，打乱顺序单独认字。另找一个含目标字的新句子，让孩子试读，说说大意。记录是否有人报音。';
      detail.insertAdjacentHTML('beforeend','<strong>'+escape(c.goal || c.topic)+'</strong>'+(c.wordList?wordTable(c,data):'')+
        checkpointReport(c,data.history.at(-1))+'<p>'+escape(prompt)+'</p>'+form(c,data));
      bind(detail,save);
    };
  }
  root.BridgeObservation={home,wordResults,wordTable,entry,form,bind,family,bindFamily,checkpointReport};
})(globalThis);
