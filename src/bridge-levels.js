/* The route follows the existing curriculum order. Each section stays available
 * for a child who needs to go back, or already knows an earlier skill. */
(function(root) {
  'use strict';
  const esc = s=>root.Preschool.esc(s);
  const stages={
    math:[
      [4,'数清楚，分一分','数、比、拆，找出藏起来的一部分'],
      [8,'加起来，拿走几个','摆实物，再独立做十以内加减'],
      [16,'动手解决问题','找规律、量一量、读图和购物'],
      [20,'换个场景试一试','两轮自测，再挑战图形推理'],
      [28,'从十到一百','凑十、拆十，再练进位和退位'],
      [32,'一份有几个','从相同的几份学乘法，动手分一分'],
      [41,'学会九九表','看点阵推算，换个顺序再想一想'],
      [50,'用乘法想除法','知道总数，找份数或每份的个数'],
      [54,'自己选算法','看清条件，选择加、减、乘、除'],
      [72,'打乱顺序，独立算','拿掉点阵和口诀提示，隔天再练']
    ],
    chinese:[[4,'听懂，再说清楚','听要求、学追问、按顺序讲出来'],[8,'认字词，读短句','找一找文字里的线索'],[12,'读故事，画心意','听诗、讲故事，尝试自己写画'],
      [24,'家里的字词','先听句子选图，再看图认词'],[36,'身边的字词','换个地方找相同的字']],
    english:[[4,'Listen and speak','Follow directions and ask for help.'],[8,'Make a word','Listen for sounds and blend them.'],[12,'Read and tell','Read a little story and talk about it.'],
      [24,'Picture words at home','Listen and find the picture.'],[36,'Out and about','Match each picture to a word.']]
  };
  const rank=c=>root.ParkLearningPaths.position(c.subject,c.id);
  function sections(subject,courses) {
    const rows=stages[subject].map(([last,title,note])=>({last,title,note,lessons:[]}));
    for(const c of courses.slice().sort((a,b)=>rank(a)-rank(b))){
      let row=rows.at(-1);
      if(c.lexical){
        // Balance long themes across neighbouring groups, so the final
        // lesson is never stranded in a stage of its own.
        const size=courses.filter(v=>v.stage===c.stage && v.lexical).length;
        const limit=Math.ceil(size/Math.ceil(size/12));
        if(row.title!==c.stage || row.lessons.length===limit){
          const title=c.stage, count=rows.filter(r=>r.title===title).length+1;
          row={title,count,note:subject==='english'?'Listen for each word. Then fill a gap in a new sentence.':'听词认字，再把字放进句子里。',lessons:[]};
          rows.push(row);
        }
      } else row=rows.find(r=>r.last>=rank(c));
      row.lessons.push(c);
    }
    return rows.map((r,i)=>({...r,number:i+1,title:r.title+(r.count>1?' · '+r.count:'')})).filter(r=>r.lessons.length);
  }
  function directory(subject,groups,render,finished) {
    const english=subject==='english';
    const all=root.Preschool.list(subject).filter(c=>c.bridge);
    const available=new Set(groups.flatMap(g=>g.chapters.map(c=>c.id)));
    const rows=sections(subject,all);
    const next=rows.find(r=>r.lessons.some(c=>available.has(c.id)&&!finished(subject,c.id))) || rows[0];
    const jump='<label class="bl-jump">'+(english?'Go to a stage':'选一个阶段')+
      '<select data-bl-stage>'+rows.filter(r=>r.lessons.some(c=>available.has(c.id))).map(r=>
        '<option value="'+r.number+'" '+(r===next?'selected':'')+'>'+r.number+' · '+esc(r.title)+'</option>').join('')+'</select></label>';
    return jump+rows.map(row=>{
      const lessons=row.lessons.filter(c=>available.has(c.id));
      if(!lessons.length)return '';
      const count=row.lessons.filter(c=>finished(subject,c.id)).length;
      const start=rank(row.lessons[0]),end=rank(row.lessons.at(-1));
      const group=lessons[0].lexical ? [{category:{title:english?'Five words at a time':'每次学五个字',mark:'✦',id:lessons[0].categoryId+'-'+start},chapters:lessons}] :
        groups.map(g=>({...g,category:{...g.category,mark:"✦"},chapters:g.chapters.filter(c=>lessons.includes(c))})).filter(g=>g.chapters.length);
      return '<details class="bl-level" data-level="'+row.number+'" '+(row===next?'open':'')+'><summary><b>'+String(row.number).padStart(2,'0')+
        '</b><span><strong>'+esc(row.title)+'</strong><small>'+(english?'Lessons ':'第 ')+start+'–'+end+(english?'':' 课')+' · '+esc(row.note)+
        '</small></span><span class="bl-count">'+count+' / '+row.lessons.length+'</span></summary>'+render(group)+'</details>';
    }).join('');
  }
  const factKey=f=>f.a+f.op+f.b;
  function facts(courses,read=root.Preschool.record) {
    const cells=new Map();
    for(const c of courses.filter(c=>c.shuffle)){
      const saved=read(c);
      for(const q of c.questions)if(q.recall)cells.set(factKey(q.fact),{id:c.id,days:new Set(),miss:false});
      const update=(entry,fact,time)=>{
        if(typeof entry?.first!=='boolean' || !fact)return;
        const cell=cells.get(factKey(fact));
        if(!cell)return;
        cell.miss=!entry.first || Boolean(entry.hinted);
        if(cell.miss)cell.days.clear();
        else cell.days.add(new Date(time).toLocaleDateString('sv-SE'));
      };
      for(const h of saved.history)for(const a of h.evidence || [])update(a,a.fact,a.firstAt || h.finishedAt);
      saved.active?.answers.forEach((a,i)=>{
        const q=root.Preschool.questionFor(c,saved.active,i);
        if(q.recall)update(a,q.fact,a.firstAt || saved.active.updatedAt);
      });
    }
    return cells;
  }
  function grid(courses) {
    const cells=facts(courses);
    if(!cells.size)return '';
    const nine=Array.from({length:9},(_,i)=>i+1);
    return '<details class="bl-matrix"><summary>九九练习记录 · 查看乘法和除法</summary>'+
      '<p>每格是一道算式。点格子进入对应的混练课。两天都独立答对才点亮绿格。首答错了或先回看教学，重新累计。</p>'+
      '<p>— 还没练　↻ 再试　● 一天答对　✓ 两天答对</p>'+
      ['×','÷'].map(op=>{
        let total=0;
        const body=nine.map(a=>'<tr><th scope="row">'+a+'</th>'+nine.map(b=>{
          const cell=cells.get(factKey({a,op,b}));
          if(!cell)return '<td></td>';
          const n=cell.miss?0:Math.min(2,cell.days.size);
          if(n===2)total++;
          const text=op==='×'?a+' × '+b:a*b+' ÷ '+a;
          const state=cell.miss?'再试':['还没练','一天答对','两天答对'][n];
          return '<td><button type="button" data-bl="'+(cell.miss?'retry':n)+'" title="'+text+' · '+state+'" aria-label="'+text+'，'+state+
            '" data-course-subject="math" data-course="'+cell.id+'">'+(cell.miss?'↻':['–','●','✓'][n])+'</button></td>';
        }).join('')+'</tr>').join('');
        return '<div><table><caption>'+(op==='×'?'乘法 · 行数乘列数':'除法 · 用乘积除以行数，商是列数')+'　'+total+' / 81</caption>'+
          '<thead><tr><th>'+op+'</th>'+nine.map(b=>'<th scope="col">'+b+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
      }).join('')+'</details>';
  }
  function intro(subject) {
    const all=root.Preschool.list(subject).filter(c=>c.bridge);
    const number=all.filter(c=>c.lexical).flatMap(c=>c.wordList).length;
    const [title,description,id,label]={
      math:['从数一数到独立算','先练十以内加减，再学进退位、乘除和九九表。','ma-17','十以内自测'],
      chinese:['听说、认字和阅读','从生活词卡起步，分组练习 '+number+' 个字。','zh-37','开始认字'],
      english:['From sounds to sentences','Explore '+number+' words and phrases, five at a time.','en-37','Explore words']
    }[subject];
    return '<div class="bridge-path bridge-compute"><div><strong>'+title+'</strong><span>'+description+'</span></div>'+
      '<button class="ll-primary" type="button" data-course-subject="'+subject+'" data-course="bridge-'+id+'">'+label+' →</button></div>'+
      (subject==='math'?grid(all):'');
  }
  root.BridgeLevels={directory,intro,grid,facts,sections};
})(globalThis);
