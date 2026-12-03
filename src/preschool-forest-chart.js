/* The voter sees two aligned rows; the page never prints their totals before checking. */
(function(root){
  'use strict';
  const fruits=[
    {name:'苹果',key:'apple',image:'assets/languages/apple.webp'},
    {name:'梨',key:'pear',image:'assets/preschool/props/pear.webp'}
  ];
  const editableModes=['add','restore','rescale'];
  const markingModes=['row','total','surplus','lead'];
  const stampLimit=10;
  const key=(row,column)=>row+':'+column;
  const repeat=(n,paint)=>Array.from({length:n},(_,i)=>paint(i)).join('');
  function button(action,content,label,className,pressed,disabled){
    return '<button type="button" data-pre-action="forest" data-value="'+action+'" class="'+className+'" aria-label="'+label+'"'+
      (pressed===undefined?'':' aria-pressed="'+pressed+'"')+(disabled?' disabled':'')+'>'+content+'</button>';
  }
  function fruitStamp(row){
    const fruit=fruits[row];
    return '<img class="fv-fruit-art" src="'+fruit.image+'" alt="" draggable="false">';
  }
  function rowCounts(f,s){
    if(f.mode==='move')return [f.rows[0]-s.n,f.rows[1]+s.n];
    const start=f.mode==='rescale'?[0,0]:f.rows;
    return [start[0]+s.a,start[1]+s.b];
  }
  function neededMarks(f){
    const difference=['surplus','lead'].includes(f.mode), paired=Math.min(...f.rows);
    return f.rows.flatMap((count,row)=>Array.from({length:count},(_,i)=>i)
      .filter(i=>difference?i>=paired:f.mode==='total'||row===f.target)
      .map(i=>key(row,i)));
  }
  function matches(f,s){
    if(markingModes.includes(f.mode)){
      const wanted=neededMarks(f);
      if(wanted.length!==s.marks.length || !wanted.every(item=>s.marks.includes(item)))return false;
      return f.mode!=='lead' || s.n===(f.rows[1]-f.rows[0])*f.weight+1;
    }
    if(f.mode==='move')return s.n===f.shift;
    if(f.mode==='restore')return s.a===0 && (f.rows[0]+s.b)*f.weight===f.total;
    if(f.mode==='add')return s.a*f.weight===f.added[0] && s.b*f.weight===f.added[1];
    return f.mode==='rescale' && s.a*f.newWeight===f.rows[0]*f.weight && s.b*f.newWeight===f.rows[1]*f.weight;
  }
  function change(f,s,token){
    const mark=/^circle:([01]):(\d+)$/.exec(token);
    if(mark && markingModes.includes(f.mode)){
      const r=Number(mark[1]), c=Number(mark[2]);
      if(c>=f.rows[r])return;
      const item=key(r,c);
      s.marks=s.marks.includes(item)?s.marks.filter(x=>x!==item):[...s.marks,item];
      return;
    }
    const edit=/^stamp:([01]):([+-])$/.exec(token);
    if(edit && editableModes.includes(f.mode)){
      const r=Number(edit[1]);
      if(f.mode==='restore' && r!==f.target)return;
      const field=r===0?'a':'b', delta=edit[2]==='+'?1:-1;
      const current=rowCounts(f,s)[r];
      // Printed votes on the old sheet stay in place; a child can take back every added stamp.
      if(s[field]+delta>=0 && current+delta<=stampLimit)s[field]+=delta;
      return;
    }
    if(f.mode==='move' && ['move:0','move:1'].includes(token)){
      const from=Number(token.slice(-1));
      if(rowCounts(f,s)[from]>0)s.n+=from===0?1:-1;
    }else if(f.mode==='lead' && ['paper:+','paper:-'].includes(token)){
      s.n=Math.max(0,Math.min(stampLimit,s.n+(token==='paper:+'?1:-1)));
    }
  }
  function legend(weight){
    return '<span class="fv-legend"><span class="fv-legend-mark" aria-hidden="true">'+fruitStamp(0)+fruitStamp(1)+'</span>每枚水果章 <b>＝ '+weight+' 票</b></span>';
  }
  function mapRows(f,s,counts,{markable=false,editable=false,compact=false}={}){
    return '<div class="fv-rows'+(compact?' fv-mini':'')+'">'+counts.map((count,row)=>{
      const fruit=fruits[row], canEdit=editable && (f.mode!=='restore'||row===f.target);
      const stamps=repeat(count,i=>{
        const item=key(row,i), art=fruitStamp(row), css='fv-stamp fv-'+fruit.key;
        return markable?button('circle:'+item,art,fruit.name+'，第'+(i+1)+'枚图章',css,s.marks.includes(item)):
          '<span class="'+css+'" role="img" aria-label="'+fruit.name+'图章">'+art+'</span>';
      });
      const controls=canEdit?'<div class="fv-tools">'+
        button('stamp:'+row+':-','−','撤回一枚'+fruit.name+'章','fv-tool',undefined,s[row===0?'a':'b']===0)+
        button('stamp:'+row+':+','＋','盖一枚'+fruit.name+'章','fv-tool fv-add',undefined,count>=stampLimit)+'</div>':'';
      const empty=count===0?'<i class="fv-empty">'+(f.mode==='restore'?'图章脱落处':'盖章处')+'</i>':'';
      return '<div class="fv-line" role="group" aria-label="'+fruit.name+'这一行"><span class="fv-row-name fv-name-'+fruit.key+'">'+fruit.name+'</span>'+
        '<div class="fv-cells">'+stamps+empty+'</div>'+controls+'</div>';
    }).join('')+'</div>';
  }
  function transferTools(counts){
    return '<div class="fv-transfers">'+[0,1].map(from=>button('move:'+from,fruits[from].name+' <span aria-hidden="true">→</span> '+fruits[1-from].name,
      '移动一枚章，从'+fruits[from].name+'改选'+fruits[1-from].name,'fv-transfer',undefined,!counts[from])).join('')+'</div>';
  }
  function paperTray(s){
    return '<div class="fv-paper-tray"><div class="fv-paper-head"><b>给苹果添纸票</b><span>每张纸票 ＝ 1 票</span></div>'+
      '<div class="fv-paper-content"><div class="fv-paper-slots">'+(repeat(s.n,()=>'<i role="img" aria-label="一张纸票" class="fv-ticket"></i>')||'<span>放纸票处</span>')+'</div>'+
      '<div class="fv-tools">'+button('paper:-','−','撤回一张苹果纸票','fv-tool',undefined,s.n===0)+
      button('paper:+','＋','给苹果添一张纸票','fv-tool fv-add',undefined,s.n>=stampLimit)+'</div></div></div>';
  }
  function render(f,s){
    const counts=rowCounts(f,s);
    let paper='<div class="fv-bound">';
    if(f.mode==='rescale'){
      paper+='<section class="fv-old"><header><b>旧海报</b>'+legend(f.weight)+'</header>'+mapRows(f,s,f.rows,{compact:true})+'</section>'+
        '<header class="fv-chart-head"><b>新海报</b>'+legend(f.newWeight)+'</header>';
    }else{
      paper+='<header class="fv-chart-head"><b>果园计票单</b>'+legend(f.weight)+'</header>';
    }
    paper+=mapRows(f,s,counts,{markable:markingModes.includes(f.mode),editable:editableModes.includes(f.mode)});
    if(f.mode==='move')paper+=transferTools(counts);
    if(f.mode==='lead')paper+=paperTray(s);
    return '<div class="fruit-vote-book">'+paper+'</div></div>';
  }
  function teaching(rows,weight){
    const f={rows,weight};
    return '<div class="fruit-vote-book"><div class="fv-bound"><header class="fv-chart-head"><b>果园计票单</b>'+legend(weight)+'</header>'+
      mapRows(f,{marks:[]},rows)+'</div></div>';
  }
  const api=Object.freeze({render,change,matches,teaching});
  root.PreschoolForestChart=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
