/* Hands-on models on the teaching pages. Values belong to the current learner's round. */
(function(root){
  'use strict';
  const btn=(name,txt,disabled=false)=>'<button type="button" data-pre-action="math-tool" data-value="'+name+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
  function counter(label,key,value,min,max){
    return '<div class="pm-counter"><span>'+label+'</span>'+btn(key+'-', '−',value<=min)+'<output aria-label="'+label+'">'+value+'</output>'+btn(key+'+', '＋',value>=max)+'</div>';
  }
  function kind(n){
    if(n<=4)return 'tens';if(n===5)return 'blocks';if(n===6)return 'balance';if(n===7)return 'clock';if(n===8)return 'graph';
    if(n<=16)return 'array';
    if(n<=18)return 'share';
    return ({19:'boxes',20:'reverse',21:'pattern',22:'logic',23:'pairs',24:'pairs'})[n];
  }
  const defs={tens:[['整捆数',4,0,9],['单根',3,0,9]],blocks:[['前排',2,1,5],['后排',3,1,5]],balance:[['左盘',8,0,16],['右盘',5,0,16]],clock:[['起点（五分钟一格）',8,0,11],['走几格',4,0,12]],graph:[['苹果章',3,0,9],['梨章',2,0,9]],array:[['每排颗数',3,1,9],['有几排',4,1,9]],share:[['总数',14,0,32],['每袋颗数',4,1,9]],boxes:[['每盒枚数',4,1,8],['盒数',3,1,6]],reverse:[['最后有几枚',8,3,20],['先添几枚',3,0,5]],pattern:[['红片',1,1,3],['蓝片',2,1,3]],pairs:[['进路',3,1,5],['出路',2,1,5]]};
  function initial(k,order){
    if(k==='logic')return {marks:[0,0,0]};
    const d=defs[k];return {a:d[0][1],b:k==='array'&&order>=10?[0,0,0,0,0,0,0,0,0,0,3,5,6,7,8,9,8][order]:d[1][1],revealed:false};
  }
  const dots=n=>'<i aria-hidden="true"></i>'.repeat(n);
  const eq=(text,show)=>'<output aria-live="polite">'+(show?text:'？')+'</output>';
  // The exercise and its demonstration share the same tangible quantities and clock face.
  function material(kind,a,b){
    const forest=root.PreschoolForestActivities || (typeof require==='function' && require('./preschool-forest-activities.js'));
    return forest.teachingBoard(kind,a,b);
  }
  function clock(minutes){return material('clock',minutes);}
  function fruitGraph(a,b,weight){
    const chart=root.PreschoolForestChart || (typeof module==='object' && require('./preschool-forest-chart.js'));
    return chart.teaching([a,b],weight);
  }
  function panel(k,s){
    const {a,b,revealed}=s;
    if(k==='tens')return material(k,a,b)+eq(a+' × 10 ＋ '+b+' ＝ '+(10*a+b),revealed);
    if(k==='array')return material(k,a,b)+eq(a+' × '+b+' ＝ '+a*b,revealed);
    if(k==='blocks')return material(k,a,b)+eq('两摞对齐，从正面看有 '+Math.max(a,b)+' 块高。',revealed);
    if(k==='balance')return material(k,a,b)+eq(a===b?'两盘一样重。':a>b?'左盘更重。':'右盘更重。',revealed);
    if(k==='clock'){const start=8*60+a*5,end=start+b*5;return clock(end)+'<p>从 8:'+String(a*5).padStart(2,'0')+' 往前走 '+b+' 格。</p>'+eq('经过 '+(b*5)+' 分钟，现在是 '+Math.floor(end/60)+':'+String(end%60).padStart(2,'0')+'。',revealed);}
    if(k==='graph')return fruitGraph(a,b,2)+eq('苹果 '+(2*a)+' 票，梨 '+(2*b)+' 票，相差 '+(Math.abs(a-b)*2)+' 票。',revealed);
    if(k==='boxes'){
      return material(k,a,b)+eq(a+' × '+b+' − 1 ＝ '+(a*b-1)+' 枚',revealed);
    }
    if(k==='reverse')return material(k,a,b)+eq('倒着走：'+a+' ＋ 2 − '+b+' ＝ '+(a+2-b)+' 枚',revealed);
    if(k==='pattern'){
      return material(k,a,b)+eq('接下来从红片开始。每一组有 '+(a+b)+' 片。',revealed);
    }
    if(k==='pairs')return material(k,a,b)+eq('每一条进路有 '+b+' 种出路，共 '+a*b+' 种走法。',revealed);
    return material(k,a,b)+eq('装满 '+Math.floor(a/b)+' 袋，余 '+a%b+' 颗。',revealed);
  }
  function render(c,state){
    const k=kind(c.order);const s=state||initial(k,c.order);
    if(k==='logic')return '<section class="pm-tool"><h3>排除板</h3><p>宝物只在一盒里。按一下标记可能，再按一下划掉，再按还原。</p><div class="pm-marks">'+s.marks.map((m,i)=>btn('mark'+i,material('logic',i)+'<span>'+['红盒','绿盒','蓝盒'][i]+' '+['未标记','可能','排除'][m]+'</span>')).join('')+'</div></section>';
    const d=defs[k];
    const instructions={tens:'动一捆或一根，先猜现在有多少。',array:'改变每排的颗数或排数，先推一推总数。',blocks:'把这两摞移到同一列，想象正面看有几块高。',balance:'两盘的筹码一样重。改变筹码数，比较两盘。',clock:'调起点，再走几格，观察两根指针。',graph:'给苹果和梨盖章或撤章，看图例算一算，谁多了几票？',share:'改动总数和每袋数，观察整袋与余数。',boxes:'把每盒都放满，再送走一枚。先说要算哪一步。',reverse:'盒里先添了一些，又拿走两枚。改变条件，试着倒着找回原数。',pattern:'改变一个重复单元。先猜下一个颜色，再说每组有几片。',pairs:'固定一条进路，数清它能搭配的每条出路，再换另一条进路。'};
    return '<section class="pm-tool"><h3>动手试一试</h3><p>'+instructions[k]+'</p>'+
      '<div class="pm-controls">'+counter(d[0][0],'a',s.a,d[0][2],d[0][3])+counter(d[1][0],'b',s.b,d[1][2],d[1][3])+'</div>'+
      '<div class="pm-model">'+panel(k,s)+'</div><div class="pre-actions">'+btn('show',s.revealed?'再猜一次':'看结果')+
      (k==='array'?btn('swap','换个方向')+(c.order===16?btn('draw','抽下一张口诀卡'):''):'')+'</div></section>';
  }
  function update(c,state,action){
    const k=kind(c.order);const s=state||initial(k,c.order);
    if(k==='logic'){const i=Number(action.slice(-1));if(/^mark[012]$/.test(action))s.marks[i]=(s.marks[i]+1)%3;return s;}
    if(action==='show')s.revealed=!s.revealed;
    else if(action==='swap'&&k==='array'){[s.a,s.b]=[s.b,s.a];s.revealed=false;}
    else if(action==='draw'&&k==='array'){
      if(!s.deck?.length){
        s.deck=[];for(let a=1;a<=9;a++)for(let b=a;b<=9;b++)s.deck.push([a,b]);
        for(let i=s.deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s.deck[i],s.deck[j]]=[s.deck[j],s.deck[i]];}
      }
      [s.a,s.b]=s.deck.pop();if(Math.random()<.5)[s.a,s.b]=[s.b,s.a];s.revealed=false;
    }else if(/^[ab][+-]$/.test(action)){
      const v=action[0],d=defs[k][v==='a'?0:1];
      s[v]=Math.max(d[2],Math.min(d[3],s[v]+(action[1]==='+'?1:-1)));s.revealed=false;
    }
    return s;
  }
  function diagram(v){
    if(!v)return '';
    if(v.kind==='clocks')return '<div class="pm-clockpair"><figure>'+clock(v.start)+'<figcaption>出发</figcaption></figure><span>→</span><figure>'+clock(v.end)+'<figcaption>到达</figcaption></figure></div>';
    if(v.kind==='bars')return fruitGraph(v.a,v.b,v.v);
    if(v.kind==='stacks')return '<div class="pm-stacks">'+v.heights.map((h,i)=>'<div>'+dots(h)+'<small>'+['第一摞','第二摞','第三摞'][i]+'</small></div>').join('')+'</div>';
    return '';
  }
  root.PreschoolMathTools={render,update,diagram};
})(globalThis);
