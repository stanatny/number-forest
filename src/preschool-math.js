/* Each activity keeps its units and explanation with the problem. */
(function (root) {
  'use strict';
  const courses = root.PreschoolCourses ||= [];
  const topics = ['数与等量','空间与生活量','建立乘法表','补全九九表','从乘到除','陌生推理题'];
  const page = (title,text) => ({title,text});
  function task(prompt,correct,other,explain,visual,relation,forest) {
    const options = [correct,...other].map(String);
    if (new Set(options).size !== 3) throw Error('重复选项：' + prompt);
    return {prompt, options, answer:0, explain, visual,relation,forest};
  }
  function numeric(prompt,n,unit,why,visual,relation,forest) {
    const variant=Array.from(prompt).reduce((sum,ch)=>sum+ch.codePointAt(0),0)%3;
    const offsets=[[-1,1],[-2,-1],[1,2]][variant];
    const wrong=[];
    for(const x of [...offsets,1,2,3]){
      if(n+x>=0 && !wrong.includes(n+x))wrong.push(n+x);
      if(wrong.length===2)break;
    }
    return task(prompt,n+unit,wrong.map(x=>x+unit),why,visual,relation,forest);
  }
  function ten(factory) { return Array.from({length:10},(_,i)=>factory(i)); }
  function lesson(num,title,goal,example,tryIt,questions,transfer) {
    const topic = topics[Math.floor((num-1)/4)];
    // The shuffled table checks recall without displaying candidate products.
    for(const [i,q] of questions.entries()){
      if(num===16 || (num===18 && i>=6)){
        const value=q.options[q.answer].match(/^([0-9]+)(.*)$/);
        if(value)q.numberInput={answer:Number(value[1]),unit:value[2]};
      }
    }
    const previousQuestions=questions.map(({forest,...old})=>{
      // Earlier tasks without a formula omitted the optional relation and empty diagram.
      if(old.relation===null){
        old.relation=undefined;
        if(old.visual===null)old.visual=undefined;
      }
      return old;
    });
    for(const [i,q] of questions.entries()){
      q.forest ||= num === 21 ? patterns[i] : num === 24 ? fair[i] : null;
      if(!q.forest)throw Error('缺少数学教具：'+num+' / '+(i+1));
      // Keep the historic options and voice indexes; a child now supplies the number freely.
      const number=/^(\d+)([^0-9· ×＋]*)$/.exec(q.options[q.answer]);
      if(number)q.numberInput={answer:Number(number[1]),unit:number[2]};
      if(number && (['place','array-build','clock','share','graph','parcel','reverse'].includes(q.forest.kind) ||
          q.forest.kind==='pack' && ['left','remainingBags'].includes(q.forest.ask)))q.forest.enterResult=true;
    }
    courses.push({previousQuestions,id:'pre-ma-'+String(num).padStart(2,'0'),subject:'math',title,topic,goal,
      pages:[page('想一想',goal),page('和栗栗试一次',example),page('换个条件',tryIt)],
      questions,transfer});
  }
  function list(rows) { return rows.map(([p,a,b,c,e])=>task(p,a,[b,c],e)); }

  lesson(1,'百以内数位与比较','十根小棒捆成一捆。你能看出哪堆多吗？','四捆加三根是四十三。把十位和个位交换，就成了三十四。','把四十三的一捆拆开。现在有三捆和十三根，合起来还是四十三。',ten(i=>{
    const n=[14,32,47,60,53,29,71,48,36,82][i], t=Math.floor(n/10),u=n%10;
    if(i%3===0)return numeric(t+'捆十根的小棒，另有'+u+'根，共多少根？',n,'根',t+'个十和'+u+'个一合起来是'+n+'。',null,t+' × 10 ＋ '+u+' ＝ □',{kind:'place',response:'model',t,u});
    if(i%3===1)return numeric(n+'根小棒每十根捆一捆，最多捆几捆？',t,'捆','先找整十，剩下'+u+'根不足一捆。',null,n+' ＝ □ × 10 ＋ '+u,{kind:'pack',response:'model',total:n,size:10,ask:'bags',material:'小棒'});
    return numeric('森林里的门牌号是'+n+'。再走十个号码，到几号？',n+10,'号','多一个十，个位仍是'+u+'。',null,n+' ＋ 10 ＝ □',{kind:'trail',response:'model',start:n});
  }),'把家中的积木按十归堆，换一种摆法，请对方说总数。');

  lesson(2,'20以内加减与凑十','能先凑成十，再把剩下的算进去。','八加七，把七拆成二和五。八加二正好十，再加五是十五。','十四减六，可以先拿走四到十，再拿走二。十减二是八。',ten(i=>{
    const [a,b]=[[8,5],[9,7],[14,6],[7,6],[13,5],[8,8],[16,9],[9,4],[15,7],[7,5]][i];
    const sub=a>10,n=sub?a-b:a+b;
    return numeric(sub?'船上有'+a+'人，靠岸下了'+b+'人，还有几人？':'桥这边有'+a+'人，那边有'+b+'人，一共有几人？',n,'人',
      sub?'先减'+(a-10)+'到十，再减'+(b-a+10)+'，剩'+n+'。':'给'+a+'补'+(10-a)+'到十，再加'+(b+a-10)+'，共'+n+'。',null,a+(sub?' − ':' ＋ ')+b+' ＝ □',{kind:'tenframe',a,b,sub});
  }),'把 8＋5 和 13－5 摆在同一张十格板上，看看哪里互相对应。');

  lesson(3,'拆整十算百以内加减','整十像一捆小棒。先挪整捆，再动零散的几根。','二十七加十六，可以先加十，再加六，得到四十三。','四十三减十六可以先减十，再减六。最后用加法倒回来验算。',ten(i=>{
    const [a,b,add]=[[23,10,1],[45,20,0],[32,14,1],[57,13,0],[28,15,1],[42,17,0],[36,26,1],[61,24,0],[48,27,1],[73,38,0]][i];
    const tens=Math.floor(b/10)*10, n=add?a+b:a-b;
    return numeric('书架上有'+a+'本，'+(add?'新放了':'借走了')+b+'本，现在有几本？',n,'本','先'+(add?'加':'减')+tens+'，得到'+(add?a+tens:a-tens)+'，再'+(add?'加':'减')+b%10+'，结果是'+n+'。',null,a+(add?' ＋ ':' − ')+b+' ＝ □',{kind:'trail',response:'model',start:a});
  }),'编一道会跨整十的买卖题，请孩子先估，再拆数计算。');

  lesson(4,'缺数与等量','等号两边要一样多。看清已知的两堆，就能找到被遮住的一堆。','一边有十八颗和一个袋子，另一边有二十五颗。两边都拿走十八颗，袋里就是七颗。','想好答案后放回袋中。十八加七能回到二十五。',ten(i=>{
    const a=[4,8,7,13,16,18,21,25,19,34][i],n=[3,5,8,4,7,9,12,8,14,17][i],total=a+n;
    const ask=i%2?'篮里原有几颗？放进'+a+'颗后，正好有'+total+'颗。':'天平两边等重。一边有'+total+'枚相同筹码，另一边有'+a+'枚，加上袋里几枚？';
    return numeric(ask,n,i%2?'颗':'枚','从'+total+'里去掉已知的'+a+'，剩下'+n+'。把它放回去能恢复相等。',null,a+' ＋ □ ＝ '+total,{kind:'balance',response:'model',left:total,right:a,step:1});
  }),'用纸盖住算式中不同的数，请孩子反推，再揭开验证。');

  lesson(5,'拼图、搭块与正视图','从正面看同宽的积木架，一列看到的高度取决于最高的那摞。','前排两摞高一、二块，后排在同一位置高三、一块。从正面看到的两列就是三、二。','转到侧面看，原来前后重叠的两摞会分开。可以用积木验证。',ten(i=>{
    const a=[1,2,1,3,2,2,4,1,3,5][i],b=1+(i+1)%3,c=[3,1,3,1,4,4,2,3,5,2][i];
    if(i<2) return task(i?'一张正方形纸沿对角线剪一刀，会得到什么？':'两个完全一样的正方形边靠边排好，新外框像什么？',i?'两个三角形':'长方形',i?['两个圆','两个正方形']:['三角形','圆形'],i?'对角线连接两个相对的角，每块都有三条边。':'贴合的边在里面，只沿四周看外框。',null,null,{kind:'shape',response:'model',cut:Boolean(i)});
    if(i%3===2) return numeric('从上面数，三摞积木的高度依次为'+a+'、'+b+'、'+c+'块。共有几块？',a+b+c,'块','每摞只数一次，'+a+'加'+b+'再加'+c+'。',{kind:'stacks',heights:[a,b,c]},a+' ＋ '+b+' ＋ '+c+' ＝ □',{kind:'stacks',heights:[a,b,c]});
    const front=a,back=c,extra=i>6?1:0,highest=Math.max(front+extra,back);
    return numeric('同一列前摞高'+front+'块，后摞高'+back+'块。'+(extra?'给前摞再加一块。':'')+'从正前方看，这一列有几块高？',highest,'块','前后重叠，只看最高处。前摞现在'+(front+extra)+'块，后摞'+back+'块。',{kind:'stacks',heights:[front,back]},'从正面看的一列有 □ 块高',{kind:'skyline',response:'model',front,back,change:extra});
  }),'搭两摞积木，请孩子先猜正面轮廓，再蹲下验证。');

  lesson(6,'长度和天平','量长度时用相同单位，比较重量时看砝码是否一样重。','一端对齐，笔从刻度二到刻度九，长度是七格。','左盘十四枚，右盘五枚。每次添两枚，右盘会依次到七、九、十一、十三、十五。',ten(i=>{
    if(i<4){const a=[0,2,3,5][i],b=[6,9,11,15][i];return numeric('树枝从尺子第'+a+'格到第'+b+'格，长多少格？',b-a,'格','两个端点之间共有'+(b-a)+'个小间隔。',null,b+' − '+a+' ＝ □',{kind:'ruler',response:'model',a,b});}
    if(i<7){const n=i-1,w=i-2;return numeric('一个果篮和'+n+'个每个重'+w+'克的砝码平衡。果篮重多少克？',n*w,'克','平衡时两盘同重。'+n+'个'+w+'克共'+n*w+'克。',null,w+' × '+n+' ＝ □',{kind:'weights',n,w});}
    const left=[14,18,19][i-7],right=[5,6,7][i-7],step=[2,3,4][i-7],n=Math.floor((left-right-1)/step);
    return numeric('左盘有'+left+'枚相同筹码，右盘'+right+'枚。每次向右加'+step+'枚，最多加几次，左盘仍更重？',n,'次','加'+n+'次后右盘有'+(right+n*step)+'枚。再加一次是'+(right+(n+1)*step)+'枚，左盘就不再更重。',null,right+' ＋ '+step+' × □ ＜ '+left,{kind:'balance',response:'model',left,right,step});
  }),'两支铅笔从不同刻度开始测，请孩子用相同单位比较。');

  lesson(7,'时钟与经过时间','先找到起点，再让分针向前走。','从八点四十分到九点，先走二十分钟。再到九点十分，又走十分钟，一共三十分钟。','用纸钟拨一遍。经过一个整点，分针仍然是一直向前走。',ten(i=>{
    const start=[0,10,15,30,40,45,50,55,35,25][i],delta=[15,20,15,30,30,35,25,20,45,55][i],end=start+delta;
    function time(h,m){return h+'点'+(m?m+'分':'整');}
    return numeric('从'+time(8,start)+'到'+time(8+Math.floor(end/60),end%60)+'，经过多少分钟？',delta,'分钟',end<60?'都在八点这一小时，结束的分钟数减去开始的分钟数。':'先走'+(60-start)+'分钟到九点，再走'+end%60+'分钟。',{kind:'clocks',start:480+start,end:480+end},'经过 □ 分钟',{kind:'clock',response:'model',start:480+start,end:480+end});
  }),'在出门前拨出起点和约定的到达时刻，数一数中间多少分钟。');

  lesson(8,'分类、图表与比较','同一批物品换一种分法，总数相同；图表里每个符号值多少，要先看图例。','苹果有三格，梨有两格。如果一格是两人，苹果有六票，梨有四票。','把图例改成每格一人，重新画图：格子数量会变，投票人数不变。',ten(i=>{
    const a=3+i%4,b=2+i%2,v=i<3?1:2;
    const q=i%3,n=q===0?a*v:q===1?(a+b)*v:(a-b)*v;
    return numeric('苹果'+a+'格，梨'+b+'格，每格'+v+'人。'+['选苹果的有几人？','一共有几人投票？','选苹果的人比选梨的多几人？'][q],n,'人',q===0?'每格代表'+v+'人，数出'+a+'格。':q===1?'先把两栏的格数相加，再按每格人数换算。':'先求两栏相差几格，再按图例换成人数。',{kind:'bars',a,b,v},['苹果有 □ 票','两栏共 □ 票','相差 □ 票'][q],{kind:'graph',response:'model',a,b,v,ask:q});
  }),'请家人给水果投票，设计一张图表，再让另一个人读出来。');

  lesson(9,'等量分组、加法和点阵','只有每组一样多，才能把连加写成“每组数乘组数”。','每盘三颗、四盘，可以写成三加三加三加三，也就是三乘四。','把其中一盘改成两颗，要先算同样多的部分，再处理少的一颗。',ten(i=>{
    const per=[2,3,4,5,2,3,4,3,5,4][i],groups=[3,2,3,2,5,4,2,5,3,4][i];
    const visual={kind:'array',per,groups};
    if(i%3===1)return task(['第一幅点阵。','看新的点阵。','再看这幅点阵。'][Math.floor(i/3)]+'按“每排几个 × 有几排”的顺序，怎样列式？',per+' × '+groups,[groups+' × '+per,per+' ＋ '+groups],'每横排有'+per+'颗，一共有'+groups+'排。',visual,null,{kind:'equation',response:'model',per,groups});
    if(i%3===2)return numeric('每袋'+per+'颗，装好'+groups+'袋，又捡到一颗，一共有几颗？',per*groups+1,'颗','先数整袋，再添上单独的一颗。',visual,null,{kind:'array',per,groups,extra:1});
    return numeric('每排'+per+'颗，摆成'+groups+'排。共有几颗？',per*groups,'颗','把每排的数量重复加'+groups+'次。',visual,null,{kind:'array-build',response:'model',per,groups});
  }),'用纽扣排一个长方阵，转过纸，请孩子说说每排的含义怎样变化。');

  const names = '零一二三四五六七八九';
  function rhyme(a,b) {
    const n=a*b, tens=Math.floor(n/10), ones=n%10;
    const product=n<10?'得'+names[n]:n===10?'一十':(tens===1?'':names[tens])+'十'+(ones?names[ones]:'');
    return names[a]+names[b]+product;
  }
  function productLesson(num,title,rows,idea,demo,extra) {
    const pairs=rows.flatMap(b=>Array.from({length:b},(_,i)=>[i+1,b]));
    const facts=rows.map(b=>page('和'+names[b]+'相乘',Array.from({length:b},(_,i)=>(i+1)+'×'+b+'＝'+(i+1)*b).join('，')+'。选两条，摆成点阵，再闭眼回想。'));
    const questions=ten(i=>{
      const [a,b]=pairs[i%pairs.length],n=a*b;
      const v={kind:'array',per:a,groups:b};
      switch(i%5){
      case 0:return numeric('每排'+a+'枚，摆好'+b+'排，共多少枚？',n,'枚','每排'+a+'枚，有'+b+'排，一共有'+n+'枚。',v,a+' × '+b+' ＝ □',{kind:'array-build',response:'model',per:a,groups:b});
      case 1:return numeric(a+'乘'+b+'等于几？',n,'','用'+(b-1)+'组的积'+(a*(b-1))+'，再加一组'+a+'。',null,a+' × '+b+' ＝ □',{kind:'array',per:a,groups:b});
      case 2:return numeric('已经摆了'+(b-1)+'篮，每篮'+a+'个。增加一篮，总数变成多少个？',n,'个','原有'+(n-a)+'个，加上'+a+'个就是'+n+'个。',null,(n-a)+' ＋ '+a+' ＝ □',{kind:'array',per:a,groups:b-1,extra:a});
      case 3:return numeric(n+'枚果子，每排放'+b+'枚，正好放几排？',a,'排',b+'乘'+a+'等于'+n+'，每一排都一样多。',null,b+' × □ ＝ '+n,{kind:'pack',response:'model',total:n,size:b,ask:'bags'});
      default:return numeric('每袋'+b+'枚，装'+a+'袋，要送走一枚，留下多少枚？',n-1,'枚','整袋共有'+n+'枚，送走一枚还剩'+(n-1)+'枚。',null,b+' × '+a+' − 1 ＝ □',{kind:'parcel',response:'model',per:b,groups:a,boxChange:0,looseChange:-1});
      }
    });
    lesson(num,title,idea,demo,extra,questions,'抽一张学过的口诀卡，换一下两个因数，再用家里的小物品验证。');
    rows.forEach((b,index)=>{
      const lines=Array.from({length:b},(_,i)=>rhyme(i+1,b));
      courses.at(-1).pages.push(facts[index],page('念一念'+names[b]+'的口诀',lines.join('。')+'。'));
    });
  }
  productLesson(10,'一至三的口诀',[1,2,3],'从一排、两排到三排，写出每个点阵的总数。','两颗一排，三排是六颗。把一排盖住可以看到二乘二等于四。','每组乘一得到它本身。三组三个是九，试着用两组三个再添三个。');
  productLesson(11,'四和五的口诀',[4,5],'能用两组的双倍推四组，用五个手指为一组数数。','四盘，每盘三颗。先算两盘六颗，然后把六再加一次，得到十二。','五盘每盘四颗是二十。撤去一盘就是四乘四。');
  productLesson(12,'从五盘推到六盘',[6],'熟悉五盘以后，再添一盘就能求六盘。','每盘七颗。五盘有三十五颗，多一盘再加七，就是四十二。','马上取走一盘，回到三十五；只取走一颗，则是四十一。说说差别。');
  productLesson(13,'从五和二推出七',[7],'七排可分成五排和两排，用熟悉的两张表拼出答案。','每排六颗，五排三十颗，两排十二颗，合起来四十二。','想想七乘七；先算七个五，再算七个二，解释为何两部分刚好。');
  productLesson(14,'从双倍推出八',[8],'八排可以看成四排的两倍。','每排七颗，四排有二十八。再摆相同的四排，合起来五十六。','也可以先算七排四十九，再添一排七；两种摆法的总数相同。');
  productLesson(15,'用十减一推出九',[9],'九组等于十组少一组。','每盘八颗，十盘有八十颗，去掉一盘八颗，九盘是七十二颗。','如果每盘六颗，十盘去掉一盘该减六。先说每组数，再动手。');
  lesson(16,'整表打乱、换序和缺因数','把学过的点阵混在一起：有时问总数，有时只给总数让你找一边。','七乘八是五十六。把七列八行转个方向，总数还是五十六。','问“每袋八枚，五十六枚要几袋？”时，原来的一个因数变成要找的数。',ten(i=>{
    const [a,b]=[[6,7],[8,4],[3,9],[5,8],[7,7],[6,9],[8,8],[7,9],[8,9],[9,9]][i],n=a*b;
    if(i%3===1)return numeric('每包'+a+'张贴纸，正好装完'+n+'张，要几个包？',b,'个',a+'乘'+b+'等于'+n+'。',null,null,{kind:'pack',total:n,size:a,ask:'bags'});
    if(i%3===2)return numeric('每排'+a+'个，排'+b+'排，移走一整排后还有几个？',n-a,'个','原来'+n+'个；移走一整排，要减'+a+'。',null,null,{kind:'array',per:a,groups:b,change:-1});
    return numeric('交换两边后，'+b+'乘'+a+'等于几？',n,'','换位置等于转动原来的点阵，'+a+'乘'+b+'和它的积一样。',null,null,{kind:'recall',a:b,b:a});
  }),'把一张乘法卡反过来，只报积，让家人猜两条可能的口诀。');

  lesson(17,'平均分与按份装','留意问的是每份多少，还是一共几份。','十二颗平均分给三个人，每人四颗；每三颗装一袋，则装四袋。数字相同，单位不同。','先给答案添上单位，再把画面里的东西还原，看总数是否正确。',ten(i=>{
    const per=[2,3,4,5,6,3,5,7,8,6][i],groups=[3,4,3,2,4,5,4,3,4,6][i],n=per*groups;
    return i%2?numeric('有'+n+'颗，每袋'+per+'颗，装完要几袋？',groups,'袋','每装一袋用掉'+per+'颗；'+per+'乘'+groups+'正好是'+n+'。',null,null,{kind:'pack',response:'model',total:n,size:per,ask:'bags'}):numeric('把'+n+'颗平均分给'+groups+'人，每个人有几颗？',per,'颗','每个人都分'+per+'颗，'+groups+'人合起来是'+n+'颗。',null,null,{kind:'share',response:'model',total:n,groups});
  }),'把十二颗豆子实际分两次。先固定人数，再固定每袋豆子的颗数。');

  lesson(18,'余数为什么要比每份数小','如果剩下的还能装满一袋，就要再装一袋。','十四颗每四颗一袋，能装三整袋，剩两颗。余数二小于四。','如果有人说两袋剩六颗，试试从六颗里再装一袋，看看有何变化。',ten(i=>{
    const per=[3,4,3,5,4,6,5,7,8,6][i],g=2+i%4,r=i%per,n=per*g+r;
    if(i%3===1)return numeric(n+'颗，每袋'+per+'颗，最多装几整袋？',g,'袋','装'+g+'袋用'+per*g+'颗，剩'+r+'颗不足一袋。',null,null,{kind:'pack',response:'model',total:n,size:per,ask:'bags'});
    if(i%3===2)return numeric(n+'人乘车，每车能坐'+per+'人，人人都要有座，至少几辆车？',g+(r?1:0),'辆','满车有'+g+'辆，'+(r?'剩下'+r+'人还要一辆车。':'所有人刚好都有座位。'),null,null,{kind:'pack',response:'model',total:n,size:per,ask:'cars'});
    return numeric(n+'颗，每'+per+'颗装一袋，最后剩几颗？',r,'颗','整袋拿走'+g*per+'颗，剩'+r+'颗，比'+per+'少。',null,null,{kind:'pack',response:'model',total:n,size:per,ask:'left'});
  }),'把一堆纽扣每四枚装一份，添一枚，看看什么时候会多出一整份。');

  lesson(19,'两步应用题','先确定中间要算的量，再用这个量回答最后的问题。','六盒每盒七枚，先求总数四十二。送走四枚，余三十八。','送走四盒与送走四枚不同。圈出物品或盒子的单位，再决定先算什么。',ten(i=>{
    const p=[3,4,5,6,7,8,5,6,7,8][i],g=[4,3,4,5,6,4,5,6,7,8][i],a=1+i%3;
    const removed=i%3===0?a*p:a,add=i%3===2,n=p*g+(add?a:-removed);
    return numeric(g+'盒，每盒'+p+'枚。'+(add?'又收到散装'+a+'枚。':'送走'+a+(i%3===0?'整盒。':'枚。'))+'现在共几枚？',n,'枚','原来有'+p*g+'枚，'+(add?'另加'+a+'枚。':'送走的是'+removed+'枚。'),null,null,{kind:'parcel',response:'model',per:p,groups:g,boxChange:i%3===0?-a:0,looseChange:i%3===0?0:add?a:-a});
  }),'把家里一个两步问题画成两幅图，指出第一幅图里要先知道什么。');

  lesson(20,'倒着想，正着验','从最后倒着走，遇到“拿走”就添回，遇到“添进”就拿出。','盒里先放进三枚，又拿走两枚，最后有八枚。倒回去：八加二，再减三，原来七枚。','把七枚代回：加三到十，拿两枚变八。回到题目的最终数量才算验过。',ten(i=>{
    const x=4+i,p=2+i%3,g=2+i%2;
    if(i%2){const end=x*g-p;return numeric('原来小旗的数量变成'+g+'倍，又送走'+p+'面，现在有'+end+'面。原来有多少面？',x,'面','先添回'+p+'面，再把'+(end+p)+'平均分成'+g+'份。',null,null,{kind:'reverse',response:'model',end,p,g,times:true});}
    return numeric('盒里先添'+p+'颗，又拿走'+g+'颗，最后剩'+(x+p-g)+'颗。原来有多少颗？',x,'颗','最后的数量先加回'+g+'，再减去最早添的'+p+'。',null,null,{kind:'reverse',response:'model',end:x+p-g,p,g,times:false});
  }),'请家人连续做两个步骤，让孩子从最后数量往回还原。');

  const patterns=[
    {kind:'pattern',response:'model',cycle:['红','蓝','蓝'],target:7},
    {kind:'sequence',values:[2,5,8,11]},
    {kind:'parity',values:[9,6,12]},
    {kind:'parity',values:[5,2]},
    {kind:'pattern',response:'model',cycle:['三角','圆','方','圆'],target:10},
    {kind:'lock',response:'model',digits:[0,9],shift:1},
    {kind:'parity',values:[3,5]},
    {kind:'sequence',values:[1,2,4,8]},
    {kind:'flip',count:5},
    {kind:'lock',response:'model',digits:[0,9],shift:2}
  ];
  lesson(21,'规律、奇偶与密码','先说出重复的一组或变化的规则，再检验它能否解释每一步。','红、蓝、蓝重复出现。第九枚是第三组的最后一枚，第十枚又回到红。','每次增加两颗不会改变单双，把纽扣排成两列就能看出来。',list([
    ['红、蓝、蓝不断重复，第七枚是什么颜色？','红','蓝','绿','每三枚一组，第七枚是第三组的第一枚。'],
    ['按二、五、八、十一的规则接着走，下一个是几？','14','12','15','每次都加三，十一再加三是十四。'],
    ['哪堆松果两颗一对会剩一颗？','9颗','6颗','12颗','九有四对，还剩一颗。'],
    ['一堆奇数颗松果，再添两颗，变成什么？','奇数颗','偶数颗','一定是三颗','添的两颗正好配成一对，原来多出的那颗仍在。'],
    ['三角、圆、方、圆反复。第十个是哪一个？','圆','三角','方','每四个一组，第九个回到三角，第十个是圆。'],
    ['密码规则是每位加一，09 中的 9 加一回到 0。新密码是什么？','1·0','1·1','1·9','首位零变一，第二位九回到零，每个位置各做一次。'],
    ['一堆奇数和另一堆奇数合起来，会怎样？','能全部配对','总会剩一颗','数量不变','两堆各多出的一颗也能组成一对。'],
    ['照一、二、四、八每次翻倍，下一个是几？','16','12','10','八再加一个八，得到十六。'],
    ['五枚圆片红面朝上，每次翻两枚，红色枚数能变成零吗？','不能','一定能','只能第一步能','每次红片数增加二、减少二或不变，奇数一直是奇数。'],
    ['密码的每一位都加二，超过九从零继续，09 变成什么？','2·1','1·1','2·0','零加二是二，九再走两步经过零到一。']
  ]),'编一个有重复单元的手势序列，交换角色找出第十个动作。');

  lesson(22,'真假线索找宝箱','把每个可能的位置试一次，数一数有几句话成立。','两个盒子，线索是“在红盒”和“不在红盒”。无论宝物放在哪里，这两句总有且只有一句真。','若第三句是“不在蓝盒”，且三句话恰好一句真，那么第三句只能是假，宝物一定在蓝盒。',ten(i=>{
    const colors=['红','蓝','绿'], a=colors[i%3],b=colors[(i+1)%3],c=colors[(i+2)%3];
    if(i<3)return task('宝物在'+a+'盒或'+b+'盒。线索“在'+a+'盒”是假。打开哪盒？',b+'盒',[a+'盒','两个都开'],'只可能放在两盒之一；排除'+a+'盒，就剩'+b+'盒。',null,null,{kind:'chest',response:'model',clues:[]});
    if(i<6)return task('宝物只在红、蓝、绿其中一盒。“不在'+a+'盒”和“不在'+b+'盒”都是真的。在哪里？',c+'盒',[a+'盒',b+'盒'],'把两个确定不在的地方划掉，余下'+c+'盒。',null,null,{kind:'chest',response:'model',clues:[]});
    const truth=i%2===0;
    return task('三句话：“在'+a+'盒”“不在'+a+'盒”“不在'+b+'盒”。已知恰好'+(truth?'两句真。如果已知不在'+c+'盒，':'一句真，')+'宝物在哪盒？', (truth?a:b)+'盒',[(truth?b:a)+'盒',c+'盒'],truth?'前两句必有一句真，因此第三句也真。又排除'+c+'盒，只剩'+a+'盒。':'前两句恰好一真，第三句必须是假，所以在'+b+'盒。',null,null,{kind:'chest',response:'model',clues:[[a,true],[a,false],[b,false]]});
  }),'藏一枚硬币，陪孩子换一句标牌的话，看看还能否得到唯一答案。');

  lesson(23,'搭配、路线和排队','固定第一个选择，把能搭配的每一种都列出，再换第一项。','三顶帽子和两条围巾，每顶帽子配两条围巾，共六套。把第一项固定下来就不容易漏。','排队时松松前面四人、后面三人，别忘记把松松自己也算上，全队八人。',ten(i=>{
    const a=[2,2,2,3,3,3,4,4,4,5][i],b=[2,3,2,2,4,3,3,5,2,3][i];
    if(i%3===0)return numeric(a+'顶不同的帽子和'+b+'条不同的围巾，各选一件有几种搭配？',a*b,'种','每顶帽子都轮流配'+b+'条围巾，一共'+a+'组。',null,null,{kind:'pairs',response:'model',a,b,theme:'clothes'});
    if(i%3===1)return numeric('松松前面'+(a+1)+'人，后面'+b+'人，加上松松自己，全队几人？',a+b+2,'人','前面、松松自己、后面三部分加起来。',null,null,{kind:'queue',front:a+1,back:b});
    return numeric('从家到桥有'+a+'条路，从桥到学校有'+b+'条路。都经过桥，共有几种走法？',a*b,'种','先选一条到桥的路，它能配每一条从桥到学校的路。',null,null,{kind:'pairs',response:'model',a,b,theme:'paths'});
  }),'画两顶帽子和三件外套，用连线列全搭配，再说说怎么检查。');

  const fair=[
    {kind:'parcel',response:'model',per:4,groups:5,boxChange:0,looseChange:3},
    {kind:'graph',response:'model',a:8,b:5,v:2,ask:2,fruit:'草莓'},
    {kind:'ruler',response:'model',a:2,b:11},
    {kind:'clock',response:'model',start:585,end:610},
    {kind:'pack',response:'model',total:48,size:6,ask:'remainingBags',sent:3},
    {kind:'queue',response:'model',front:4,back:3,move:2},
    {kind:'balance',response:'model',left:14,right:5,step:2},
    {kind:'pairs',response:'model',a:3,b:2,theme:'paths',closed:[1,0]},
    {kind:'skyline',response:'model',front:3,back:2,change:-2},
    {kind:'chest',response:'model',clues:[['红',true],['红',false],['绿',true]]}
  ];
  lesson(24,'森林推理游园会','拿到陌生题，决定要画图、列表还是倒着走。说出一个能检验答案的方法。','公园里有三条进门路线和两条出门路线。按每条进路列两种出路，一共六种。','如果其中一对组合要维修，只能扣掉这一种，不能整行删除。',list([
    ['每盘四枚，五盘又添三枚，共多少枚？','23枚','20枚','35枚','四乘五是二十，再加三枚。'],
    ['草莓有八格，梨有五格。每格两票，草莓多几票？','6票','3票','13票','多三格，每格两票，共六票。'],
    ['小桥从第二格伸到第十一格，长几格？','9格','11格','13格','十一减二等于九，数的是间隔。'],
    ['从九点四十五分走到十点十分，共多少分钟？','25分钟','35分钟','65分钟','到十点十五分钟，再走十分钟。'],
    ['四十八枚每袋六枚，送走三整袋，还剩几袋？','5袋','8袋','3袋','先算八袋，送三袋还剩五袋。'],
    ['松松前面四人，后面三人。队尾两人走到他前面，他变成第几？','第七','第六','第八','前面从四人变六人，他排第七。'],
    ['左盘十四枚，右盘五枚；每次向右加两枚，最多几次左盘仍更重？','4次','5次','3次','加四次右盘十三枚。第五次变十五，超过左盘。'],
    ['三条进路、两条出路，一种指定的组合封闭，还能选几种？','5种','6种','4种','原来三乘二有六种，只删去封闭的一种。'],
    ['积木同一列前高三块、后高两块。前面拿掉两块后，正面看有几块高？','2块','1块','3块','前摞只剩一块，后摞两块是现在的最高点。'],
    ['三盒中只一盒有礼物。“在红盒”“不在红盒”“在绿盒”恰好两句真。礼物在哪？','绿盒','红盒','蓝盒','前两句永远只有一句真。必须再加上第三句真，所以是绿盒。']
  ]),'挑一道题换一个条件，先猜结果怎样变，再用实物或图表检查。');
  // Keep in-progress attempts on their original pictograph, including its original guide and recording.
  function replaceWorkshopQuestion(course,index,question) {
    (course.workshopQuestions ||= {})[index]=course.questions[index];
    course.questions[index]=question;
  }
  const fruitGuides={
    row:'点一点，把题目问到的那一行水果章逐个圈起来。看图例，填出票数。',
    surplus:'从左往右给两行水果章配对。圈出没有伙伴的图章，再填两边相差的票数。',
    total:'把两行投过的水果章都圈起来。看一枚章值几票，再填总票数。',
    add:'用水果行旁的加号记录新来的票。盖多了可以按减号，再填苹果的新票数。',
    move:'看清每枚章代表几票。点箭头，把改选的图章移到另一行，再填两边相差的票数。',
    restore:'用总票数减去能看见的票。用加号给梨补上掉落的图章，再填梨的票数。',
    rescale:'先读旧海报，再按新图例给两行盖章。检查两种水果的票数，再填新海报的图章总数。',
    lead:'先圈出多出来的水果章，再给苹果加纸票。每张纸票只有一票，试到苹果刚好领先，再填加了几票。'
  };
  function fruitQuestion(mode,rows,weight,detail,prompt,answer,unit,explain,relation) {
    const forest={kind:'fruit-chart',response:'model',enterResult:true,mode,rows,weight,instruction:fruitGuides[mode],...detail};
    const q=numeric(prompt,answer,unit,explain,null,relation,forest);
    q.numberInput={answer,unit};
    return q;
  }
  const fruitCourse=courses.find(c=>c.id==='pre-ma-08');
  fruitCourse.pages=[
    page('先认水果，再看图例','同一个水果排成一行。图例告诉你一枚图章代表几票。假如一枚代表两票，就边点边念：两票、四票、六票。'),
    page('怎样看出谁领先','从左往右让上下两枚章结成一对。对齐的部分一样多。把剩下的章换成票数，就是两种水果的差。'),
    page('换一张海报','原来一枚章代表四票，现在一枚代表两票。同样的四票，新图要盖两枚章。先替一种水果换，再替另一种换。')
  ];
  const fruitQuestions=[
    fruitQuestion('row',[3,2],1,{target:0},'水果摊今天开张了！有几位小朋友把票投给了苹果？',3,'票','苹果一行有三枚章，每枚一票，选择苹果的一共有三票。','苹果得了 □ 票'),
    fruitQuestion('surplus',[2,4],1,{},'把两行配成对。领先的水果比另一种多几票？',2,'票','两枚苹果章都能找到梨章做伙伴。梨还剩两枚，每枚一票，所以梨多两票。','领先 □ 票'),
    fruitQuestion('row',[4,3],2,{target:1},'图例换啦！梨收到了几票？',6,'票','梨有三枚章，每枚代表两票。两票、四票、六票，梨收到了六票。','梨得了 □ 票'),
    fruitQuestion('total',[3,2],2,{},'今天投票结束了。两个水果摊合起来一共收到几票？',10,'票','两行共有五枚图章。每枚代表两票，合起来就是十票。','两行合计 □ 票'),
    fruitQuestion('surplus',[4,2],3,{},'这一次每枚图章的票值变了。苹果比梨多几票？',6,'票','配对后苹果多两枚章。每枚代表三票，两枚就代表六票。','苹果多 □ 票'),
    fruitQuestion('add',[2,3],2,{added:[4,0]},'又来了四位小朋友，每人都给苹果投一票。登记后，苹果一共有几票？',8,'票','原来两枚苹果章是四票。再来的四票要添两枚章，苹果现在共八票。','苹果现在有 □ 票'),
    fruitQuestion('move',[4,2],2,{shift:1},'有两位选苹果的小朋友改选了梨。换票后，两种水果相差几票？',0,'票','两票是一枚图章。从苹果移一枚到梨，两行各有三枚章，一样多，所以相差零票。','换票后相差 □ 票'),
    fruitQuestion('restore',[3,0],2,{total:14,target:1},'登记册上共有十四票，梨这一行的图章却掉光了。梨原来有几票？',8,'票','三枚苹果章代表六票。十四票减六票，梨占八票，要补上四枚梨章。','梨原有 □ 票'),
    fruitQuestion('rescale',[2,1],4,{newWeight:2},'两种水果的票数都要保持原样。换成新图例，新海报上一共要盖几枚章？',6,'枚','旧图的苹果有八票，梨有四票。在新图上要盖四枚苹果章、两枚梨章，合计六枚。','新海报共 □ 枚章'),
    fruitQuestion('lead',[3,4],2,{},'每位新朋友只投一票。要让苹果刚好超过梨，最少还要给苹果加几票？',3,'票','梨领先一枚章，也就是两票。再给苹果两票只是追平，还要多一票，最少加三票。','苹果最少再添 □ 票')
  ];
  fruitQuestions.forEach((q,i)=>replaceWorkshopQuestion(fruitCourse,i,q));
  replaceWorkshopQuestion(courses.find(c=>c.id==='pre-ma-24'),1,
    fruitQuestion('move',[4,1],3,{shift:1},'游园会上，有三位选苹果的小朋友改选了梨。现在两种水果相差几票？',3,'票','三票要移动一枚章。换票后苹果有三枚，梨有两枚，相差一枚章，也就是三票。','现在相差 □ 票'));

  // Each investigation pairs a specific piece of evidence with the child's model.
  // Retain the previous question as a distinct object for children resuming a draft.
  function investigation(lessonNumber, questionNumber, story, material, note, facts, ask, choices, correct, explanation) {
    const course=courses.find(c=>c.id==='pre-ma-'+String(lessonNumber).padStart(2,'0'));
    const i=questionNumber-1, prior=course.questions[i];
    course.workshopQuestions ||= {};
    course.workshopQuestions[i]=prior;
    const cards=[{label:note,text:facts,art:'assets/preschool/'+(material==='ticket'?'bay-cards/':'props/')+material+'.webp'}];
    const spoken=facts+'。'+ask+choices.map((choice,index)=>'第'+['一','二','三'][index]+'种，'+choice+'。').join('');
    course.questions[i]={...prior,prompt:story||prior.prompt,relation:undefined,explain:explanation,
      reasoning:{cards,ask,choices,answer:correct,spoken}};
  }

  investigation(1,7,'把这盒小棒重新捆好，一共有多少根？','box','小棒盒','6捆，每捆10根；另有11根散棒',
    '哪种整理方法能把十位和个位摆清楚？',['把11根全放个位','把10根散棒换成1捆','把1捆拆成1根'],1,
    '十根散棒换成一捆，盒中变成七捆和一根。换了摆法，根数仍是七十一。');
  investigation(1,10,'门牌的两位数字交换了。摆出交换后的号码。','key','门牌线索','原门牌是28号',
    '交换后，原来个位的8表示多少？',['8个一','2个十','8个十'],2,
    '八从个位换到十位，就要摆八捆。二到个位，只摆两根，门牌是八十二号。');
  investigation(2,6,'两队进桥头小站。怎样让第一列先站满十人？一共有几人？','bench','站台记录','两边各有8人',
    '从另一边调几人过桥，第一列就够十人？',['调2人','调8人','调10人'],0,
    '从另一边调两人，八加二先凑成十。另一边剩六人，所以总共有十六人。');
  investigation(2,9,'轮船靠岸两次。两次都停过以后，船上还剩几人？','ticket','靠岸记录','起航15人。第一站下5人，第二站下2人',
    '只到第一站时，哪幅人数图正确？',['一组十人，还有两人','一组十人，没有散人','两组十人'],1,
    '先下五人，十五正好变十。再下两人，船上剩八人。');
  investigation(3,6,'请修正借书记录，从书架上的本数倒着走。还剩几本？','book','借书单','原有42本，借出17本。栗栗先退了20本',
    '要修正这一步，该怎么走？',['再退3本','前进17本','前进3本'],2,
    '二十比十七多三。四十二先退二十到二十二，再前进三，剩二十五本。');
  investigation(3,10,'还书箱旁有两张记录。数轴该往哪里跳，还剩几本？','book','书架记录','原有73本，先借30本，又借8本',
    '哪条路线和两次借书都相符？',['先退30，再退8','先退30，再进8','先退8，再进30'],0,
    '两次都是借走。从七十三退三十到四十三，再退八到三十五。');
  investigation(4,7,'两个筹码袋一样重。用右盘上的筹码推算，袋里藏了几枚？','bag','称重单','左盘有33枚，右盘有21枚和一个袋子，两边平衡',
    '怎样留下袋子，又让天平保持平衡？',['只拿走右盘21枚','两盘各拿走21枚','两盘各放一个空袋'],1,
    '两盘各拿走二十一枚，右边只剩袋子，左边还剩十二枚。袋子里有十二枚。');
  investigation(4,10,'栗栗想起篮里后来多了什么。原来有几颗？','basket','添果记录','先添30颗，再添4颗，最后有51颗',
    '倒查原来的数量，需要做什么？',['从51里减去34','用51加上34','用34减去4'],0,
    '后来两次共添三十四颗，从五十一里拿掉这三十四颗，原来有十七颗。');
  investigation(5,8,'木工给前摞添一块。从正面搭一座一样高的影子。','box','木工图','前后两摞在同一列；只给前摞添1块',
    '添完后，哪一摞决定影子高度？',['前摞','前后相加','后摞'],2,
    '前摞从一块变成两块，仍比三块的后摞矮。从正面看，影子是三块高。');
  investigation(5,9,'清点这三摞积木。选一种检查方法，再填总块数。','box','积木清单','每一小格表示一块，三摞都要入库',
    '怎样检查自己没有漏数中间那摞？',['只数最高的一摞','逐摞做记号再合起来','只数有几摞'],1,
    '三摞分别是三块、一块和五块。中间的一块也要算进去，共九块。');
  investigation(6,4,'尺子的零刻线磨花了。木条仍然能量，长多少格？','pencil','量尺记录','木条两端都落在完整的刻线上',
    '应该数什么？',['右端写的数字','两端之间的刻线条数','两端之间的小间隔'],2,
    '木条从五到十五，长度是十个间隔。把尺子的起点挪到五，木条本身没有变长。');
  investigation(6,9,'右盘一次只能加一组。最多加几次，左盘还能更重？','basket','称重记录','左盘18枚，右盘6枚，每组3枚',
    '到了两盘一样重，还算符合条件吗？',['不算，要退回一组','算，再加一组','算，刚刚好'],0,
    '加三次，右盘十五枚，小于十八。加第四次两边相等，已经不符合左盘更重。');
  investigation(7,5,'从出发的钟面拨到到达的钟面。一共走了多少分钟？','boots','半路停靠','途中经过9点整',
    '跨过整点时，怎样把时间分成两段？',['两段都从8点算','先走到9点，再接着往后走','只看结束时的分针'],1,
    '八点四十分到九点还有二十分钟，再走十分钟，到九点十分，一共三十分钟。');
  investigation(7,10,'铃响后小船出发，到码头时走了多少分钟？','bell','时刻表','先到9点整，再到第二只钟显示的时刻',
    '哪一段是跨整点之前走的？',['25分钟','20分钟','35分钟'],2,
    '八点二十五分出发，再走三十五分钟到九点。九点整到九点二十分又走二十分钟，共五十五分钟。');
  investigation(9,5,'给这幅点阵写乘式。第一个数和第二个数各表示什么？','plate','摆盘规则','从左向右读一排，再从上往下数排',
    '把每一横排当作一组，乘式前面填什么？',['一排有几颗','共有几排','整盘总数'],0,
    '每排两颗，一共有五排。按每排颗数乘排数的顺序，写作二乘五。');
  investigation(9,9,'这些果子都要装车。看整排和散果，共有几颗？','basket','装车单','整排每排一样多，另外添的散果没有装进排里',
    '最后那颗该怎样算？',['每一排都加一颗','把它算成一整排','数完整排再添一颗'],2,
    '三排，每排五颗，整排共十五颗。散放的只有一颗，合起来十六颗。');
  investigation(10,6,'三层架子每层放三枚。还差一层才放满，怎样补齐？共几枚？','box','货架记录','两层已放好，第三层要和前两层一样多',
    '从两层的数量推出三层，应该怎样做？',['再加1枚','再加3枚','再加6枚'],1,
    '两层共有六枚，再添完整一层的三枚。三层一共九枚。');
  investigation(10,9,'把桌上的四枚果子两枚一排，应该装成几排？','bag','分装单','共有4枚，每排2枚',
    '哪种方法可以验算排数？',['排数乘每排的2枚','排数加上2','排数减去2'],0,
    '四枚能装两排，每排两枚。每排两枚乘两排，能回到原来的四枚。');
  investigation(11,6,'用两个一样多的五作线索，摆出每排两枚的点阵，一共有几枚？','basket','收果记录','五排，每排两枚',
    '哪两堆拼起来正好是这个点阵？',['5枚和2枚','2枚和2枚','5枚和5枚'],2,
    '每一排取一枚，就是五枚。另一个五枚补齐每排第二枚，合计十枚。');
  investigation(11,8,'每篮四枚。把四篮再添成五篮，五篮共几枚？','basket','已知记录','4篮，每篮4枚，共16枚',
    '多出的那一篮，应该接上多少？',['接上1枚','接上4枚','接上5枚'],1,
    '多一篮就是多四枚。十六加四等于二十。');
  investigation(12,6,'六盘每盘六枚。先摆点阵，再用知道的五盘推算结果。','plate','五盘的记录','每盘6枚，5盘已经有30枚',
    '从五盘变六盘，要在30上怎样改？',['加6','加1','加30'],0,
    '添的是一整盘六枚，三十加六等于三十六。');
  investigation(12,9,'把十八枚装成每排六枚。哪种试摆能证明排数正好？','box','装排单','18枚，每排6枚，全部装完',
    '怎样才说明找对了排数？',['只要有一排够六枚','只要桌上没有剩','每排六枚，桌上也没有剩'],2,
    '每排六枚装三排，三排都满，桌上没有剩。六乘三等于十八。');
  investigation(13,6,'七排每排六枚。五排和两排分开算，合起来是多少？','basket','点阵折线','前5排有30枚，后2排每排6枚',
    '后两排应怎样接在30后面？',['加2枚','加两个6枚','再加7排'],1,
    '七排分成五排和两排。前五排有三十枚，后两排有十二枚，合起来四十二枚。');
  investigation(13,7,'七乘七的口诀忘了。试着借两条熟悉的口诀算出来。','plate','已知记录','7枚一排，共7排；先看5排，再看剩下的排',
    '剩下的部分对应哪张卡？',['每排7枚，2排','每排2枚，2排','每排7枚，5排'],0,
    '七排拆成五排和两排。三十五加十四等于四十九。');
  investigation(14,6,'把两块一样的四排点阵上下拼起来。每排六枚，共几枚？','box','两块底板','每块4排，每排6枚',
    '拼成八排时，哪样东西变成两倍？',['每排的颗数','每一枚的大小','排数和总颗数'],2,
    '每一排仍是六枚。四排有二十四枚，两块合并是四十八枚。');
  investigation(14,7,'八排每排七枚。先算四排，再推出八排的总数。','plate','四排记录','4排有28枚，每一排都一样多',
    '八排的总数应该怎样算？',['28加4','28加28','28加8'],1,
    '八排正好是两份四排，把两个二十八合起来是五十六。');
  investigation(15,6,'每排六枚，要摆九排。十排的账本能帮上忙吗？','book','十排账本','10排，每排6枚，一共有60枚',
    '从十排得到九排，应该去掉什么？',['一排6枚','一枚','九枚'],0,
    '十排少一整排，应该从六十里减六，九排共五十四枚。');
  investigation(15,7,'九盘每盘七枚。栗栗把十盘的数量减一，方法该怎样改？','plate','栗栗的草稿','10盘有70枚；少一盘，她只减了1枚',
    '她少减的原因是什么？',['每盘要多放1枚','一共有9盘','一盘里有7枚'],2,
    '少的是一盘七枚，应该用七十减七，剩六十三枚。');
  investigation(16,8,'包数那一格被遮住了。每包七张，六十三张要装几包？','bag','包装印记','每包装一样多，装完没有剩下的贴纸',
    '哪条算式找的是包数？',['63加7','63除以7','63减7'],1,
    '让六十三张每七张一组，可以装九包。九包乘每包七张，正好六十三张。');
  investigation(16,9,'把贴纸阵列移走一整排。还剩几个？','box','移走记录','9排，每排8个，移走一排',
    '两种数剩余贴纸的方法，哪一对都会算对？',['总数减8，或直接数8排','总数减1，或直接数8排','总数减9，或直接数7排'],0,
    '一整排有八个。七十二减八，和直接算八排八个，都是六十四。');
  investigation(17,7,'四位朋友分二十颗果子，每人应有几颗？用盘子检验一下。','plate','第一次分果子','四个盘里分别有8、4、4、4颗',
    '虽然已经分完，这次为什么还要调整？',['少了一个盘','果子还没用完','各盘颗数不同'],2,
    '四盘的总数确实是二十，但平均分还要求每盘一样多。把多的分给少的，每盘五颗。');
  investigation(17,10,'小摊把三十六颗果子每六颗装一袋。要用几袋？','bag','两张装袋单','甲单：每袋6颗。乙单：平均分给6人',
    '哪张单上的6表示每份的大小？',['乙单','甲单','两张都是'],1,
    '甲单上的六是每袋六颗。三十六颗能装六袋；乙单上的六才是份数。');
  investigation(18,6,null,'bench','停车牌','每辆有6个座位。一组人坐满车后，还有人在站台上',
    '站台上还有人，最后一辆怎样安排？',['再派一辆，不用坐满','只能让整组上车','把空座也算成人'],0,
    '二十三人先坐满三辆车，余下五人还要一辆。四辆车能让每个人都有座。');
  investigation(18,10,null,'bag','小摊草稿','栗栗装了2个满袋，说剩9颗就可以停',
    '怎样判断她该不该再装一袋？',['看袋子数是不是偶数','看余下的够不够装满一袋','只看袋数是否比剩下的少'],1,
    '九颗还够装一袋六颗，所以原来的余数太大。最后装三袋，余三颗。');
  investigation(19,7,'库存的果子被领走一整盒，现在还剩几枚？','box','领用单','原有5盒，每盒5枚；领走1盒',
    '清点时应该扣掉什么？',['1枚果子','1盒再加1枚','1整盒的5枚'],2,
    '一盒有五枚，领走整盒就扣掉五枚。剩下四盒，共二十枚。');
  investigation(19,8,'两张领用单看起来很像。照今天这张执行，果子还剩几枚？','box','今天领用','原有6盒，每盒6枚；只领2枚散果',
    '哪一次登记符合今天的单？',['盒数不变，取2枚','整盒拿走2盒','每盒各取2枚'],0,
    '六盒一共三十六枚。今天只取走两枚，剩三十四枚。');
  investigation(20,8,'还原小旗店开门时的数量，再顺着试一次。原来有多少面？','book','当天记录','数量先变成3倍，再送走3面，收摊时有30面',
    '要从收摊往回推，先还原哪一步？',['先把30除以3','先把送走的3面加回去','先把30减去3'],1,
    '把送走的三面还原，有三十三面。再除以三，原来十一面。顺着算，三十三减三会回到三十。');
  investigation(20,9,'仓库先收后借，最后有十四颗。想出起初的数量。','box','仓库流水','先放进4颗，后来拿走2颗',
    '从14颗出发，哪条路能回到开头？',['先减4，再减2','先加4，再减2','先加2，再减4'],2,
    '倒过来时，先加回拿走的两颗，再去掉最初放进来的四颗。原来有十二颗。');
  investigation(21,7,'两堆松果各留下一个没伙伴的。把两堆合拢后会怎样？','basket','配对记录','两堆分别两两配对，各落单一颗',
    '哪一步能检查你的推断？',['把两颗落单的配成一对','把两堆都再添一颗','只看较大的一堆'],0,
    '原来配好的都不用动，把各自落单的一颗凑成新的一对，合起来就能全部配对。');
  investigation(21,9,'翻圆片游戏能把五个红面全翻蓝吗？试过以后说明依据。','tin','翻片规则','每次恰好翻两枚，可以重复翻',
    '翻过一次，红色枚数可能怎样变？',['只能少1','少2、不变或多2','每次都少2'],1,
    '红色枚数每次只会相差两枚，或者保持原数。五是奇数，零是偶数，所以变不到零。');
  investigation(22,7,null,'key','判断线索','观察前两张纸条，“在红盒”和“不在红盒”',
    '无论宝物藏在哪里，前两句会怎样？',['一定都真','一定都假','一定一真一假'],2,
    '前两句只能有一句真。要凑出两句真，第三句“不在蓝盒”也要真。又已排除绿盒，所以在红盒。');
  investigation(22,10,null,'key','真假清单','三句中恰好一句真；第一句和第二句相反',
    '判断了相反的两句后，最后一句应怎样？',['必须是假','一定是真','两种都行'],0,
    '相反的两句已经用掉唯一的真话。最后的“不在蓝盒”必须是假，所以宝物在蓝盒。');
  investigation(23,8,'从队伍两头各数一次。小松鼠前面和后面各五人，全队几人？','scarf','数人记录','前面的人、自己、后面的人都要算一次',
    '只把前面和后面的数量相加，会发生什么？',['重复数了一人','漏了松松自己','重复数了整队'],1,
    '前面五人，加松松，再加后面五人，一共十一人。');
  investigation(23,9,'从家经过桥再到学校，列出不同的走法。','map','路口记录','进桥有4条路，出桥有2条路，每条进路都通向两条出路',
    '怎样列才容易看出有没有漏？',['进路数加出路数','只走一次每条出路','固定一条进路，配完所有出路'],2,
    '每条进路都有两种出路。一条一条列，四组每组两种，共八种。');
  investigation(24,8,null,'map','养护通知','一对进出路的组合暂时封闭，其他组合还能走',
    '怎样在原来的路线清单上改？',['只划掉指定的一对','划掉这条进路的全部走法','封闭所有出路'],0,
    '原来三条进路各配两条出路，共六种。只去掉封闭的一对，还能走五种。');
  investigation(24,9,'拆掉前摞两块积木后，搭出从正面能看到的高度。','box','拆除记录','两摞在同一列，只拆前摞，后摞不动',
    '拆完后，判断高度该看哪一摞？',['仍然只看前摞','重新比较两摞','把两摞的高度相加'],1,
    '前摞从三块变成一块，后摞仍有两块。重新比较后，影子有两块高。');

  const houseNumber=courses.find(c=>c.id==='pre-ma-01').questions[9];
  houseNumber.numberInput={answer:82,unit:'号'};
  houseNumber.options=houseNumber.options.map(text=>text.replace('根','号'));

  // These field notes show transitions and comparisons without filling in the unknown.
  const clueStrips=[
    [1,7,[['整捆','6捆'],['每捆','10根'],['散棒','11根']]],
    [1,10,[['原门牌','28'],['交换两位','？']]],
    [2,6,[['桥边','8人'],['桥对面','8人']]],
    [2,9,[['起航','15人'],['第一站','下5人'],['第二站','下2人']]],
    [3,6,[['原有','42本'],['实际借出','17本'],['草稿退了','20本']]],
    [3,10,[['开馆','73本'],['第一次','借30本'],['第二次','借8本']]],
    [4,10,[['原来','？'],['添进','30颗'],['再添','4颗'],['最后','51颗']]],
    [6,9,[['左盘','18枚'],['右盘','6枚'],['每次加','3枚']]],
    [10,6,[['下两层','每层3枚'],['第三层','同样多']]],
    [11,8,[['原有4篮','16枚'],['再添','1篮']]],
    [12,6,[['头5盘','30枚'],['末盘','6枚']]],
    [13,6,[['前5排','30枚'],['后2排','每排6枚']]],
    [14,6,[['底板一','4排'],['底板二','4排'],['每排','6枚']]],
    [14,7,[['前4排','28枚'],['后4排','同样多']]],
    [15,6,[['10排','60枚'],['去掉','1整排']]],
    [15,7,[['十盘','70枚'],['缺席','一整盘'],['栗栗只减','1枚']]],
    [16,8,[['每包','7张'],['一共有','63张'],['包数','？']]],
    [17,7,[['盘一','8颗'],['盘二','4颗'],['盘三','4颗'],['盘四','4颗']]],
    [19,8,[['库存','6盒'],['每盒','6枚'],['散取','2枚']]],
    [20,8,[['开门','？'],['备货','变成3倍'],['送走','3面'],['收摊','30面']]],
    [20,9,[['原来','？'],['收进','4颗'],['借走','2颗'],['最后','14颗']]]
  ];
  for(const [n,k,strip] of clueStrips){
    const course=courses.find(c=>c.id==='pre-ma-'+String(n).padStart(2,'0'));
    course.questions[k-1].reasoning.cards[0].strip=strip;
  }

})(globalThis);
