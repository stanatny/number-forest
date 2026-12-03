/* Hands-on answers and working models for the forest's preschool questions. */
(function(root){
  'use strict';
  const esc = text => String(text ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const times = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const limit = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
  const button = (token,content,opts={}) => '<button type="button" data-pre-action="forest" data-value="'+esc(token)+'"'+
    (opts.css?' class="'+opts.css+'"':'')+(opts.name?' aria-label="'+esc(opts.name)+'"':'')+
    (opts.on!==undefined?' aria-pressed="'+Boolean(opts.on)+'"':'')+(opts.disabled?' disabled':'')+'>'+content+'</button>';
  const dots = n => '<i class="fw-acorn" aria-hidden="true"></i>'.repeat(Math.max(0,n));
  const sticks = n => '<span class="fw-stick" aria-hidden="true"></span>'.repeat(n);
  const piles = (groups,per,removed=0) => times(groups,i=>'<span class="fw-pouch fw-crate">'+
    times(per,j=>i*per+j<groups*per-removed?dots(1):'<i aria-hidden="true" class="fw-acorn fw-sent"></i>')+'</span>');
  const output = (label,value) => '<span class="fw-measure"><small>'+label+'</small><strong>'+value+'</strong></span>';
  const row = content => '<div class="fw-row">'+content+'</div>';
  const stage = (label,body) => '<div class="fw-stage"><span class="fw-caption">'+label+'</span>'+body+'</div>';
  const input = (key,title,n,lo,hi) => '<div class="fw-counter"><span>'+title+'</span>'+
    button(key+'-', '−',{name:title+'减少',disabled:n<=lo})+'<b>'+n+'</b>'+
    button(key+'+', '＋',{name:title+'增加',disabled:n>=hi})+'</div>';
  const selected = (s,i) => s.marks.includes(i);
  const marker = (s,i,label,html) => button('mark:'+i,html,{css:'fw-mark',on:selected(s,i),name:label});
  const count = (s,token,key,lo,hi) => {
    if(token===key+'+' || token===key+'-')s[key]=limit(s[key]+(token.endsWith('+')?1:-1),lo,hi);
  };
  function mark(s,token,size){
    if(!/^mark:\d+$/.test(token))return;
    const i=Number(token.slice(5));
    if(i>=size)return;
    s.marks=selected(s,i)?s.marks.filter(x=>x!==i):[...s.marks,i];
  }
  const pick = (q,s,token) => {
    if(!/^option:\d+$/.test(token))return;
    const n=Number(token.slice(7));
    if(n<q.options.length)s.pick=n;
  };
  const choices = (q,s,ans,paint) => row((ans.order || q.options.map((_,i)=>i)).map(i=>
    button('option:'+i,paint(q.options[i],i),{name:q.options[i],on:s.pick===i,css:'fw-object-option'})).join(''));
  const digitOf = v => ((v||0)%10+10)%10;
  const fresh = () => ({n:0,a:0,b:0,marks:[],steps:[],shares:[],truth:[],pick:null,touched:false});
  function state(ans){return Object.assign(fresh(),ans.forestWork);}
  function blocks(n,style=''){
    return '<span class="fw-blocks '+style+'">'+times(n,i=>'<i aria-hidden="true" style="--layer:'+i+'"></i>')+'</span>';
  }
  function clock(minutes){
    const face = times(12,i=>{
      const angle=i*Math.PI/6;
      return '<b style="left:'+(50+28*Math.sin(angle))+'%;top:'+(50-28*Math.cos(angle))+'%">'+(i||12)+'</b>';
    });
    const hour=Math.floor(minutes/60)%12, minute=minutes%60;
    return '<div class="fw-clock" role="img" aria-label="指针钟，短针在'+(hour||12)+'时位置'+(minute?'之后':'')+'，长针指向'+(minute/5||12)+'">'+
      face+'<i class="fw-hour" style="--angle:'+minutes*.5+'deg"></i><i class="fw-minute" style="--angle:'+minutes*6+'deg"></i></div>';
  }
  function scale(left,right,difference){
    const tilt=Math.sign(difference);
    return '<div class="fw-scale fw-balance-beam" data-heavy="'+(['left','level','right'][tilt+1])+
      '" style="--tilt:'+tilt+'">'+left+right+'<span class="fw-balance-metal" aria-hidden="true"><i></i></span></div>';
  }
  function countTray(total, draw=dots) {
    if(!total)return '<span class="fw-empty-tray" aria-label="空"></span>';
    return '<div class="fw-count-tray">'+times(Math.ceil(total/5),i=>
      '<span class="fw-count-strip">'+draw(Math.min(5,total-5*i))+'</span>')+'</div>';
  }
  const chips = n => '<i class="fw-wood-chip" aria-hidden="true"></i>'.repeat(n);
  function markedAcorns(n){
    return n?dots(n):'<span class="fw-empty-tray" aria-label="空"></span>';
  }
  const fruitChart=()=>root.PreschoolForestChart || (typeof module==='object' && require('./preschool-forest-chart.js'));
  const hands = {
    'fruit-chart':{
      title:'水果投票簿',
      render:(f,s)=>fruitChart().render(f,s),
      change:(f,s,t)=>fruitChart().change(f,s,t),
      matches:(f,s)=>fruitChart().matches(f,s),
      value:()=>null
    },
    place:{
      title:'十位和个位', help:'把小棒摆到桌上，每捆十根。让你的摆法和题目一样。',
      render(f,s){return row(stage('十位 · 整捆','<div class="fw-sticks">'+times(s.a,()=>'<span class="fw-bundle">'+sticks(10)+'</span>')+'</div>')+
        stage('个位 · 单根','<div class="fw-sticks">'+sticks(s.b)+'</div>'))+row(input('a','整捆',s.a,0,9)+input('b','单根',s.b,0,9));},
      change(f,s,t){count(s,t,'a',0,9);count(s,t,'b',0,9);}, value:(f,s)=>s.a*10+s.b
    },
    trail:{
      title:'沿数轴走',help:'从旗子出发，选大步或小步。落脚的位置就是你的答案。',
      render(f,s){const at=f.start+s.n,min=limit(at-4,0,92);return '<div class="fw-numberline">'+times(9,i=>{
          const value=min+i;
          return '<span class="'+(value===at?'here':'')+'" '+(value===f.start?'data-origin':'')+'><b>'+value+'</b></span>';
        })+'</div>'+
        row(output('出发',f.start)+[-10,-1,1,10].map(d=>button('jump:'+d,(d>0?'＋':'−')+Math.abs(d),{disabled:at+d<0||at+d>100})).join('')+output('落脚',at));},
      change(f,s,t){if(/^jump:(-10|-1|1|10)$/.test(t))s.n=limit(f.start+s.n+Number(t.slice(5)),0,100)-f.start;},value:(f,s)=>f.start+s.n
    },
    tenframe:{
      title:'凑十小桥',help:'点豆子拿走或移到十格板上，观察凑成的十，再自己填数。',
      render(f,s){
        if(f.sub)return '<div class="fw-frames">'+times(f.a,i=>marker(s,i,'第'+(i+1)+'颗',dots(1)))+'</div>';
        const moved=s.marks.length;
        return stage('桥这端','<div class="fw-frames">'+times(Math.ceil((f.a+moved)/10)*10,i=>'<span class="fw-seat">'+(i<f.a+moved?dots(1):'')+'</span>')+'</div>')+
          stage('桥那端 · 点一颗搬过桥',row(times(f.b,i=>marker(s,i,'移动第'+(i+1)+'颗',dots(1)))));
      },change(f,s,t){mark(s,t,f.sub?f.a:f.b);}
    },
    balance:{
      title:'天平砝码台',help:'给右盘加筹码，每次按题目说的数量添加。可以撤回再试。',
      render(f,s){const right=f.right+s.n*f.step;
        return scale(stage('左盘',countTray(f.left,chips)),stage('右盘',countTray(right,chips)),right-f.left)+
        row(output('每次添加',f.step)+input('n','添加次数',s.n,0,Math.ceil(f.left/f.step)+1));},
      change(f,s,t){count(s,t,'n',0,Math.ceil(f.left/f.step)+1);},value:(f,s)=>s.n
    },
    shape:{
      title:'拼纸和剪纸',help:'先看纸片怎么拼、怎么剪，再点你想到的形状。',
      render(f,s,ans,q){
        const names={'两个三角形':'triangle double','两个圆':'circle double','两个正方形':'square double','长方形':'rectangle','三角形':'triangle','圆形':'circle'};
        return stage(f.cut?'沿虚线剪开':'让两条边贴合','<div class="fw-paper '+(f.cut?'cut':'joined')+'"><i></i>'+(f.cut?'':'<i></i>')+'</div>')+
          choices(q,s,ans,label=>'<span class="fw-shapes '+names[label]+'"><i></i><i></i></span>'+esc(label));},
      change(f,s,t,q){pick(q,s,t);},value:(f,s,q)=>q.options[s.pick]
    },
    stacks:{
      title:'积木观察台',help:'点一摞做上记号，逐摞数积木，再填写总数。',
      render(f,s){return row(f.heights.map((h,i)=>marker(s,i,'第'+(i+1)+'摞',blocks(h)+'<small>第'+(i+1)+'摞</small>')).join(''));}, change(f,s,t){mark(s,t,f.heights.length);}
    },
    skyline:{
      title:'搭出正面轮廓',help:'两摞积木前后对齐。先按题目想变化，再搭出正面能看到的高度。',
      render(f,s){return row(stage('前摞'+(f.change?' · '+(f.change>0?'再加':'拿走')+Math.abs(f.change)+'块':''),blocks(f.front))+stage('后摞',blocks(f.back,'back'))+stage('你搭的正面',blocks(s.n,'shadow')))+row(input('n','轮廓高度',s.n,0,9));},
      change(f,s,t){count(s,t,'n',0,9);},value:(f,s)=>s.n
    },
    ruler:{
      title:'量一量',help:'尺上相邻两条线之间是一格。把木条盖住的每个小间隔都点亮。',
      render(f,s){
        const n=f.b+1;
        return '<div class="fw-ruler-scroll" tabindex="0" aria-label="可以左右滑动的尺子"><div class="fw-ruler" style="--ticks:'+n+'"><span class="fw-branch" style="--start:'+f.a+';--span:'+(f.b-f.a)+'"></span><div class="fw-ticks">'+times(n+1,i=>'<b>'+i+'</b>')+'</div><div class="fw-intervals">'+times(n,i=>marker(s,i,'从'+i+'到'+(i+1),'<span class="fw-interval-mark" aria-hidden="true"></span>'))+'</div></div></div>';},
      change(f,s,t){mark(s,t,f.b+1);},value:(f,s)=>s.marks.length,
      matches:(f,s)=>s.marks.length===f.b-f.a && s.marks.every(x=>x>=f.a&&x<f.b)
    },
    weights:{
      title:'称一称果篮',help:'点一下数过的砝码，记住每只砝码的重量，自己算总重量。',
      render(f,s){return scale(stage('果篮','<img class="fw-painted-prop" src="assets/preschool/props/basket.webp" alt="待称的果篮">'),
          stage('相同的砝码',row(times(f.n,i=>marker(s,i,'第'+(i+1)+'个砝码','<span class="fw-weight">'+f.w+'克</span>')))),0);},
      change(f,s,t){mark(s,t,f.n);}
    },
    clock:{
      title:'拨钟走一走',help:'从出发时刻开始拨。让分针走到到达时刻，留意经过了多少分钟。',
      render(f,s){return row(stage('你拨的钟',clock(f.start+5*s.n))+stage('到达',clock(f.end)))+row(input('n','走过的五分钟格',s.n,0,24));},
      change(f,s,t){count(s,t,'n',0,24);},value:(f,s)=>5*s.n
    },
    graph:{
      title:'水果投票墙',help:'按题目圈出要算的票格。如果比多少，两排先对齐，再圈出多的部分。',
      render(f,s){
        const fruit=f.fruit||'苹果';
        return '<div class="fw-chart"><span>'+fruit+'</span><div>'+times(f.a,i=>marker(s,i,fruit+'第'+(i+1)+'格','<i></i>'))+
          '</div><span>梨</span><div>'+times(f.b,i=>marker(s,f.a+i,'梨第'+(i+1)+'格','<i></i>'))+'</div></div>'+row(output('一格代表',f.v+'票'));},
      change(f,s,t){mark(s,t,f.a+f.b);},value:(f,s)=>s.marks.length*f.v,
      matches:(f,s)=>Array.from({length:f.a+f.b},(_,i)=>selected(s,i)===(f.ask===1||i<f.a&&(f.ask===0||i>=f.b))).every(Boolean)
    },
    array:{
      title:'点阵观察台',help:'点一排做记号，再算一算。题目里另加或移开的物品，要单独算。',
      render(f,s){return '<div class="fw-array">'+times(f.groups,i=>marker(s,i,'第'+(i+1)+'排',dots(f.per)))+'</div>'+
        (f.extra?stage('另外添上',dots(f.extra)):'');},change(f,s,t){mark(s,t,f.groups);}
    },
    'array-build':{
      title:'摆一幅点阵',help:'调出每排的颗数，再增减排数，搭出题目里的点阵。',
      render(f,s){return '<div class="fw-array fw-seed-frame">'+(s.b?times(s.b,()=>'<span class="fw-acorn-row">'+markedAcorns(s.a)+'</span>'):'<span class="fw-empty-tray">点下方按钮，摆出第一排</span>')+'</div>'+row(input('a','每排颗数',s.a,0,9)+input('b','排数',s.b,0,9));},
      change(f,s,t){count(s,t,'a',0,9);count(s,t,'b',0,9);},value:(f,s)=>s.a*s.b,matches:(f,s)=>s.a===f.per&&s.b===f.groups,
      ready:s=>s.a>0&&s.b>0
    },
    equation:{
      title:'给点阵配算式',help:'看每排有几颗，再数有几排，把两个数放进乘式。',
      render(f,s){return stage('点阵','<div class="fw-array">'+times(f.groups,()=>'<span class="fw-acorn-row">'+dots(f.per)+'</span>')+'</div>')+
        row(input('a','每排几颗',s.a,0,9)+'<b>×</b>'+input('b','有几排',s.b,0,9));},
      change(f,s,t){count(s,t,'a',0,9);count(s,t,'b',0,9);},value:(f,s)=>s.a+' × '+s.b,
      matches:(f,s)=>s.a===f.per&&s.b===f.groups,ready:s=>s.a>0&&s.b>0
    },
    recall:{
      title:'翻转口诀卡',help:'先想口诀。可以把卡转个方向，再自己输入积。',
      render(f,s){return row('<div class="fw-fact"><b>'+(s.n?f.b:f.a)+'</b><span>×</span><b>'+(s.n?f.a:f.b)+'</b></div>'+button('swap','交换两个因数'));},
      change(f,s,t){if(t==='swap')s.n=1-s.n;}
    },
    pack:{
      title:'森林分装站',help:'试着装整份，看看还剩多少。每辆车可以有空位，每个整袋都要装满。',
      render(f,s,ans,q){
        const rows=f.groupName==='排'||q.numberInput?.unit==='排', cars=f.ask==='cars', group=cars?'车':rows?'排':f.material?'捆':'袋',used=s.n*f.size,left=Math.max(0,f.total-used);
        const label=f.ask==='remainingBags'?'先分装，再送走指定的整袋':'每'+group+f.size+(cars?'人':f.material?'根':'颗');
        return stage(label,'<div class="fw-parcels">'+times(s.n,i=>'<span class="fw-pouch '+(cars?'fw-wagon ':rows?'fw-arranged ':f.material?'fw-tied ':'')+(i<s.a?'fw-sent':'')+'">'+
          (f.material?sticks(f.size):cars?passengers(limit(f.total-i*f.size,0,f.size)):dots(f.size))+'</span>')+
          (!s.n?'<span class="fw-empty-tray">等待'+(cars?'派车':rows?'排队':f.material?'捆扎':'装袋')+'</span>':'')+'</div>')+
          stage(cars?'正在候车':f.material?'未成捆的小棒':'还在桌上',f.material?'<div class="fw-sticks">'+sticks(left)+'</div>':countTray(left,cars?passengers:dots))+
          row(input('n',cars?'派车':rows?'摆一排':f.material?'捆成':'装袋',s.n,0,cars?Math.ceil(f.total/f.size)+2:Math.floor(f.total/f.size))+
            (f.ask==='remainingBags'?input('a','送走整袋',s.a,0,s.n):''));},
      change(f,s,t){count(s,t,'n',0,f.ask==='cars'?Math.ceil(f.total/f.size)+2:Math.floor(f.total/f.size));s.a=Math.min(s.a,s.n);if(f.ask==='remainingBags')count(s,t,'a',0,s.n);},
      value:(f,s)=>f.ask==='left'?f.total-s.n*f.size:f.ask==='remainingBags'?s.n-s.a:s.n,
      matches(f,s,q){return f.ask==='remainingBags'?s.n===Math.floor(f.total/f.size)&&s.a===f.sent:this.value(f,s)===q.numberInput.answer;}
    },
    share:{
      title:'分给每个伙伴',help:'点一只盘子放一颗，也可以每人都分一颗。分完后看每份是不是一样多。',
      render(f,s){const left=f.total-s.shares.reduce((a,b)=>a+b,0);return stage('桌上还剩',countTray(left))+
        '<div class="fw-plates">'+times(f.groups,i=>button('give:'+i,'<small>'+queueFriend(i)+'第'+(i+1)+'份</small><span class="fw-servings">'+dots(s.shares[i]||0)+'</span>',{name:'给第'+(i+1)+'份加一颗',disabled:!left,css:'fw-plate'}))+'</div>'+
        row(button('round','每人一颗',{disabled:left<f.groups})+button('undo','撤回上次分配',{disabled:!s.steps.length}));},
      change(f,s,t){
        if(!s.shares.length)s.shares=Array(f.groups).fill(0);else s.shares=s.shares.slice();
        const left=f.total-s.shares.reduce((a,b)=>a+b,0);
        if(t==='undo'&&s.steps.length){const target=s.steps.at(-1);s.steps=s.steps.slice(0,-1);s.shares=s.shares.map((n,i)=>n-(target==='round'||target===i?1:0));}
        else if(t==='round'&&left>=f.groups){s.shares=s.shares.map(n=>n+1);s.steps=[...s.steps,t];}
        else if(/^give:\d+$/.test(t)&&left&&Number(t.slice(5))<f.groups){const i=Number(t.slice(5));s.shares[i]++;s.steps=[...s.steps,i];}
      },
      value:(f,s)=>s.shares[0]||0,matches:(f,s)=>s.shares.length===f.groups&&s.shares.every(n=>n===f.total/f.groups)
    },
    parcel:{
      title:'整盒和散枚',help:'先看改变的是一整盒还是单独的几枚，用相应的按钮把变化摆出来。',
      render(f,s){const countBoxes=f.groups+s.a;
        return stage('每盒 '+f.per+' 枚','<div class="fw-parcels">'+piles(countBoxes,f.per,Math.max(0,-s.b))+'</div>')+
          (s.b?stage(s.b<0?'从盒里取出的散枚':'另外添上的散枚',dots(Math.abs(s.b))):'')+
          row(input('a','整盒变化',s.a,-f.groups,3)+input('b','散枚变化',s.b,-Math.min(9,countBoxes*f.per),9));},
      change(f,s,t){count(s,t,'a',-f.groups,3);s.b=Math.max(s.b,-(f.groups+s.a)*f.per);count(s,t,'b',-Math.min(9,(f.groups+s.a)*f.per),9);},
      value:(f,s)=>(f.groups+s.a)*f.per+s.b,matches:(f,s)=>s.a===f.boxChange&&s.b===f.looseChange
    },
    reverse:{
      title:'倒走两步',help:'从最后的数出发，先还原最后一步，再还原最早一步。点已放的卡可以退回。',
      render(f,s){const ops=reverseOps(f);return row(output('最后有',f.end)+
        times(2,i=>s.steps[i]?button('undo:'+i,ops[s.steps[i]].label,{css:'fw-played',name:'撤回第'+(i+1)+'步'}):'<span class="fw-slot">第'+(i+1)+'步</span>'))+
        row(Object.entries(ops).map(([id,op])=>button('op:'+id,op.label,{disabled:s.steps.length>=2})).join(''));},
      change(f,s,t){if(/^undo:[01]$/.test(t))s.steps=s.steps.slice(0,Number(t.slice(5)));
        if(t.startsWith('op:')&&Object.hasOwn(reverseOps(f),t.slice(3))&&s.steps.length<2)s.steps=[...s.steps,t.slice(3)];},
      value:(f,s)=>s.steps.reduce((n,key)=>reverseOps(f)[key].apply(n),f.end),
      matches:(f,s)=>s.steps.join(',')===(f.times?'add-p,divide-g':f.g===f.p?'add-p,sub-p':'add-g,sub-p'),ready:s=>s.steps.length===2
    },
    pattern:{
      title:'规律项链',help:'先点珠子分清一组，再为题目中的位置挑一块。',
      render(f,s,ans,q){return stage('重复的一组接一组','<div class="fw-necklace">'+times(f.target-1,i=>marker(s,i,'第'+(i+1)+'个：'+f.cycle[i%f.cycle.length],shapeToken(f.cycle[i%f.cycle.length])))+'<span class="fw-slot">？</span></div>')+
        choices(q,s,ans,label=>shapeToken(label)+'<small>'+label+'</small>');},
      change(f,s,t,q){mark(s,t,f.target-1);pick(q,s,t);},value:(f,s,q)=>q.options[s.pick]
    },
    sequence:{
      title:'找数列的脚印',help:'按相邻两个数，观察这一步的变化；最后一块由你来填。',
      render(f,s){return row(f.values.map((v,i)=>marker(s,i,'标记'+v,'<b>'+v+'</b>')).join('')+'<span class="fw-slot">？</span>');},
      change(f,s,t){mark(s,t,f.values.length);}
    },
    parity:{
      title:'把松果两两配对',help:'点两颗松果做记号，再找下一对。注意每堆最后有没有落单的。',
      render(f,s){let n=0;return '<div class="fw-parity">'+f.values.map(v=>stage('一堆松果',row(times(v,()=>marker(s,n++,'标记第'+n+'颗松果',dots(1)))))).join('')+'</div>';},
      change(f,s,t){mark(s,t,f.values.reduce((a,b)=>a+b,0));}
    },
    flip:{
      title:'每次翻两面',help:'点两枚圆片，它们会一起翻面。试几次，看看红面的数量有什么规律。',
      render(f,s){return row(times(f.count,i=>button('flip:'+i,'<i class="fw-disc '+(selected(s,i)?'blue':'red')+'"></i>',
        {css:'fw-token-btn',name:'翻第'+(i+1)+'枚，当前'+(selected(s,i)?'蓝':'红')+'面',on:s.steps[0]===i})));},
      change(f,s,t){if(!/^flip:[0-4]$/.test(t))return;
        const i=Number(t.slice(5));if(!s.steps.length){s.steps=[i];return;}
        const first=s.steps[0];s.steps=[];if(first===i)return;mark(s,'mark:'+first,f.count);mark(s,'mark:'+i,f.count);}
    },
    lock:{
      title:'双轮密码锁',help:'分别转动两只数字轮。经过 9 之后会回到 0。',
      render(f,s){return row(f.digits.map((v,i)=>'<div class="fw-dial"><small>第'+(i+1)+'位</small>'+
        button('dial:'+i+':1','▲',{name:'第'+(i+1)+'位向前转'})+'<b>'+digitOf(v+(i?s.b:s.a))+'</b>'+
        button('dial:'+i+':-1','▼',{name:'第'+(i+1)+'位向后转'})+'</div>').join(''));},
      change(f,s,t){const m=/^dial:([01]):(-?1)$/.exec(t);if(m){const k=m[1]==='1'?'b':'a';s[k]=digitOf(s[k]+Number(m[2]));}},
      value:(f,s)=>digitOf(f.digits[0]+s.a)+'·'+digitOf(f.digits[1]+s.b)
    },
    chest:{
      title:'宝箱推理桌',help:'点宝箱作出猜测。有真假线索时，再逐条标出你的判断。',
      render(f,s,ans,q){return choices(q,s,ans,name=>'<span class="fw-chest '+({'红':'red','绿':'green','蓝':'blue'}[name[0]]||'both')+'"><img src="assets/preschool/props/box.webp" alt="">'+(name==='两个都开'?'<img src="assets/preschool/props/box.webp" alt="">':'')+'<i></i></span>'+esc(name))+
        (f.clues.length?'<div class="fw-clues">'+f.clues.map(([color,yes],i)=>button('truth:'+i,'<span class="fw-evidence-no">线索 '+(i+1)+'</span><span>'+esc((yes?'在':'不在')+color+'盒')+'</span><b data-verdict="'+(s.truth[i]||0)+'">'+['待判断','真','假'][s.truth[i]||0]+'</b>',
          {name:'判断「'+(yes?'在':'不在')+color+'盒」，当前'+['未选','真','假'][s.truth[i]||0]})).join('')+'</div>':'');},
      change(f,s,t,q){pick(q,s,t);
        if(/^truth:[0-2]$/.test(t)&&f.clues.length){const i=Number(t.slice(6));s.truth=s.truth.slice();s.truth[i]=(s.truth[i]||0)%2+1;}},
      value:(f,s,q)=>q.options[s.pick],ready:(s,f)=>s.pick!==null&&f.clues.every((_,i)=>Boolean(s.truth[i])),
      matches:(f,s,q)=>s.pick===q.answer&&f.clues.every(([color,present],i)=>(s.truth[i]===1)===((q.options[s.pick][0]===color)===present))
    },
    pairs:{
      title:'不重复的搭配',help:'先选左边的一项，再点右边的一项，把这对搭配记下来。点已记的搭配可以撤回。',
      render(f,s){
        const [a,b]=f.theme==='clothes'?['帽子','围巾']:['进路','出路'];
        const tags=s.marks.map(id=>button('erase:'+id,(Math.floor(id/f.b)+1)+' ↔ '+(id%f.b+1),{name:'撤回这对搭配',css:'fw-ticket'})).join('');
        return '<div class="fw-pairbanks">'+stage(a,row(times(f.a,i=>button('from:'+i,pairLabel(a,i,f.theme),{on:s.pick===i}))))+
          stage(b,row(times(f.b,i=>button('to:'+i,pairLabel(b,i,f.theme),{disabled:s.pick===null}))))+'</div>'+
          (f.closed?'<p class="fw-note">维修：进路 '+(f.closed[0]+1)+' 连到出路 '+(f.closed[1]+1)+' 暂停通行。</p>':'')+
          stage('已经列出的搭配',tags||'—');},
      change(f,s,t){
        const m=/^(from|to|erase):(\d+)$/.exec(t);if(!m)return;
        const n=Number(m[2]);
        if(m[1]==='from'&&n<f.a)s.pick=n;
        if(m[1]==='erase')s.marks=s.marks.filter(x=>x!==n);
        if(m[1]==='to'&&s.pick!==null&&n<f.b){const id=s.pick*f.b+n;if(!selected(s,id))s.marks=[...s.marks,id];}
      },value:(f,s)=>s.marks.length,ready:s=>s.marks.length>0,
      matches:(f,s)=>s.marks.length===f.a*f.b-(f.closed?1:0)&&(!f.closed||!s.marks.includes(f.closed[0]*f.b+f.closed[1]))
    },
    queue:{
      title:'松松的队伍',help:'从队首往队尾看，记得松松自己也占一个位置。',
      render(f,s){const left=f.front+s.n,right=f.back-s.n;
        return '<div class="fw-queue"><small>队首</small>'+times(left,i=>marker(s,i,'前面的第'+(i+1)+'位',queueFriend(i)))+
          '<span class="fw-friend"><img src="assets/companion/songsong-idle.webp" alt="松松"></span>'+
          times(right,i=>marker(s,left+1+i,'后面的第'+(i+1)+'位',queueFriend(f.front+s.n+1+i)))+'<small>队尾</small></div>'+
          (f.move?row(input('n','从队尾移到前面',s.n,0,f.back)):'');},
      change(f,s,t){if(f.move)count(s,t,'n',0,f.back);mark(s,t,f.front+1+f.back);},
      value:(f,s)=>['第一','第二','第三','第四','第五','第六','第七','第八','第九','第十'][f.front+s.n],matches:(f,s)=>s.n===f.move
    }
  };

  function passengers(n){
    return times(n,i=>queueFriend(i));
  }
  function pairLabel(label,i,theme){
    if(theme!=='clothes')return '<span class="fw-route-sign" style="--route:'+i+'">'+label+(i+1)+'</span>';
    const file=label==='帽子'?'hat':'scarf';
    return '<img src="assets/preschool/props/'+file+'.webp" alt="" style="filter:hue-rotate('+(i*73)+'deg)"><span>'+label+(i+1)+'</span>';
  }
  function queueFriend(i){
    const animal=['bear','fox','rabbit','hedgehog'][i%4];
    return '<img class="fw-small-friend" src="assets/storybook/friend-'+animal+'.webp" alt="">';
  }
  function instruction(q){
    const f=q.forest;
    if(f.kind==='fruit-chart')return f.instruction;
    let hint=hands[f.kind].help;
    if(f.kind==='pack'){
      if(f.ask==='cars')hint='一辆一辆派车，让每个人都有座位。想想最后一辆要不要坐满。';
      else if(f.ask==='remainingBags')hint='先把所有松果装成整袋，再送走题目指定的几袋。';
      else if(f.material)hint='每十根捆成一捆。看看还能捆几捆，桌上还剩几根。';
      else if(f.groupName==='排'||q.numberInput?.unit==='排')hint='每排摆同样多。按加号摆出一排，再数一数。';
      else hint='每袋都装够题目指定的颗数。按加号装一袋，按减号退回。';
    }
    if(f.kind==='array'&&f.change===-1)hint='点出移走的那一排，再数仍然留下的松果。';
    if(f.kind==='queue'&&f.move)hint='把队尾的小伙伴移到松松前面，再从队首数一数松松排第几。';
    if(f.kind==='pairs'&&f.closed)hint='先看哪两条路之间在维修，再列出仍然通行的每一种搭配。';
    if(f.kind==='tenframe'&&f.sub)hint='点一下松果，把离开的数量划掉。再数十格板上还剩多少。';
    if(f.enterResult)hint+='摆好以后，自己填答案。';
    return hint;
  }
  function reverseOps(f){
    const add=n=>({label:'＋ '+n,apply:x=>x+n}), sub=n=>({label:'− '+n,apply:x=>x-n});
    const ops={'add-p':add(f.p),'sub-p':sub(f.p)};
    if(f.times){ops['times-g']={label:'× '+f.g,apply:x=>x*f.g};ops['divide-g']={label:'÷ '+f.g,apply:x=>x/f.g};}
    else if(f.p!==f.g){ops['add-g']=add(f.g);ops['sub-g']=sub(f.g);}
    return ops;
  }
  function shapeToken(word){
    const color={红:'red',蓝:'blue',绿:'green',三角:'triangle',圆:'circle',方:'square'}[word];
    return '<i class="fw-disc '+color+'"></i>';
  }
  function complete(q,ans){
    const f=q.forest,s=state(ans),h=hands[f.kind];
    if(!s.touched || (f.enterResult && !/^\d{1,3}$/.test(ans.numberDraft || '')))return false;
    if(h.ready)return h.ready(s,f);
    if(['pattern','shape'].includes(f.kind))return s.pick!==null;
    return true;
  }
  function correct(q,ans){
    if(!complete(q,ans))return false;
    const f=q.forest,s=state(ans),h=hands[f.kind];
    if(f.enterResult && Number(ans.numberDraft)!==q.numberInput.answer)return false;
    if(h.matches)return h.matches(f,s,q);
    return h.value(f,s,q)===(q.numberInput?q.numberInput.answer:q.options[q.answer]);
  }
  function update(q,ans,token){
    if(ans.checked===true)return;
    const f=q.forest,s=state(ans),h=hands[f.kind],before=JSON.stringify(s);
    h.change(f,s,String(token),q);
    if(before===JSON.stringify(s))return;
    s.touched=true;ans.forestWork=s;
    if(f.response==='model'){
      const value=h.value(f,s,q);
      if(!f.enterResult){
        ans.numberDraft=q.numberInput&&Number.isInteger(value)&&value>=0?String(value):'';
        const index=q.options.indexOf(String(value));
        ans.draft=index>=0?index:null;
      }
      ans.checked=null;
    }
  }
  function feedback(q,ans){
    const f=q.forest;
    if(!f.enterResult || ans.checked!==false)return '';
    if(Number(ans.numberDraft)===q.numberInput.answer)return '你填的数对了，再检查桌上摆的每一步。';
    const s=state(ans),h=hands[f.kind];
    if(h.matches?h.matches(f,s,q):h.value(f,s,q)===q.numberInput.answer)return '你已经摆对了，再数一次，检查填下的数字。';
    return '';
  }
  function render(q,ans){
    const f=q.forest,s=state(ans),h=hands[f.kind];
    const field=f.enterResult?'<label class="pm-answer fw-result">我的答案 <span><input inputmode="numeric" type="text" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="数字答案" value="'+esc(ans.numberDraft||'')+'" '+(ans.checked===true?'disabled':'')+'><b>'+esc(q.numberInput.unit)+'</b></span></label>':'';
    return '<fieldset class="forest-workshop" data-forest-kind="'+f.kind+'" '+(f.change===-1?'data-remove-row ':'')+(ans.checked===true?'disabled':'')+'><legend>'+h.title+'</legend><p>'+instruction(q)+'</p>'+
      '<div class="fw-board">'+h.render(f,s,ans,q)+'</div>'+field+'</fieldset>';
  }
  function teachingBoard(kind,a,b) {
    switch(kind){
      case 'tens': return row(stage('整捆','<div class="fw-sticks">'+times(a,()=>'<span class="fw-bundle">'+sticks(10)+'</span>')+'</div>')+stage('单根','<div class="fw-sticks">'+sticks(b)+'</div>'));
      case 'array': return '<div class="fw-array">'+times(b,()=>'<div class="fw-acorn-row">'+dots(a)+'</div>')+'</div>';
      case 'blocks': return row(stage('前排',blocks(a))+stage('后排',blocks(b,'back')));
      case 'balance': return scale(stage('左盘',countTray(a,chips)),stage('右盘',countTray(b,chips)),b-a);
      case 'clock': return clock(a);
      case 'boxes': return '<div class="fw-parcels">'+piles(b,a)+'</div>';
      case 'share': return row(stage('装好的整份','<div class="fw-parcels">'+piles(Math.floor(a/b),b)+'</div>')+stage('未成整份',markedAcorns(a%b)));
      case 'reverse': return '<div class="pm-steps">'+stage('开始',output('盒里','？'))+stage('添进',dots(b))+stage('取走',dots(2))+stage('最后',countTray(a))+'</div>';
      case 'pairs': return '<div class="pm-pairs">'+times(a,i=>'<div>'+pairLabel('入口',i)+'<span aria-hidden="true"> → </span>'+times(b,j=>pairLabel('出口',j))+'</div>')+'</div>';
      case 'logic': return '<span class="fw-chest '+['red','green','blue'][a]+'"><img src="assets/preschool/props/box.webp" alt=""><i></i></span>';
      case 'pattern': return '<div class="fw-necklace">'+(times(a,()=>shapeToken('红'))+times(b,()=>shapeToken('蓝'))).repeat(2)+'<span class="fw-slot">？</span></div>';
    }
    return '';
  }
  root.PreschoolForestActivities=Object.freeze({render,update,complete,correct,instruction,feedback,teachingBoard});
  if(typeof module==='object'&&module.exports)module.exports=root.PreschoolForestActivities;
})(globalThis);
