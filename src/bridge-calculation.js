/* Arithmetic extension. A question stores only the visible quantities in its
 * board. The same number sentence supplies print, speech and checking. */
(function (root) {
  'use strict';
  const courses = root.BridgeCourses ||= [];
  const range = n => Array.from({length:n}, (_,i) => i+1);
  const digits = '零一二三四五六七八九';
  const word = n => n<10 ? digits[n] : (n<20?'':digits[Math.floor(n/10)])+'十'+(n%10?digits[n%10]:'');
  const chant = (a,b) => digits[Math.min(a,b)]+digits[Math.max(a,b)]+
    (a*b<10?'得':'')+(a*b===10?'一十':word(a*b))+'。';
  const signs = {'＋':'加上','－':'减去','×':'乘以','÷':'除以','＝':'等于','□':'哪个数'};
  const say = values => values.map(t => signs[t] || String(t));
  const describe = values => values.join(' ');
  const board = (type,data) => ({kind:'calculation',type,...data});
  const page = (title,voiceLines,diagram) => {
    if (!Array.isArray(voiceLines)) voiceLines=[voiceLines];
    return {title,text:voiceLines.join(''),voiceLines,board:diagram};
  };
  const grid = (per,groups) => board('array',{per,groups});
  const cards = (...labels) => board('cards',{labels});
  const trail = (...steps) => board('trail',{steps});
  const strips = (...sets) => board('strips',{sets});
  const rows = ['1到3','4到6','7到9'];
  const topics = ['20以内加减','100以内加减','分组与乘除',
    ...rows.map(s=>s+'的乘法'),...rows.map(s=>'除以'+s),'四则应用','乘除混练 · 一','乘除混练 · 二','乘除混练 · 三'];
  function lesson(order,boardUnit,title,goal,keywords,pages,questions,transferLines,priorQuestions) {
    if (!Array.isArray(transferLines)) transferLines=[transferLines];
    const cover = order<25 ? 2 : order<29 ? 3 : order<=30 ? 9 : order<=32 ? 17 :
      order<=41 ? Math.max(10,order-26) : order<=50 ? 17 : order<=54 ? 19 : 16;
    courses.push({id:'bridge-ma-'+order,subject:'math',calculation:true,arithmetic:false,checkpoint:false,
      topic:topics[boardUnit-7],boardUnit,order,coverIndex:order,cover:'assets/preschool/covers/pre-ma-'+
      String(cover).padStart(2,'0')+'.webp',title,goal,keywords:[...keywords,'四则运算','口算'],pages,questions,
      ...(priorQuestions?{priorQuestions}:{}),shuffle:order>=55,transfer:transferLines.join(''),transferLines});
  }

  // The two kinds of division have the same numerical structure. In a
  // sharing problem the divisor counts plates. In a packing problem it
  // counts pieces on one plate. Keep the target unit explicit in stories.
  function calculate(a,op,b) {
    if (op==='＋') return a+b;
    if (op==='－') return a-b;
    if (op==='×') return a*b;
    if (op==='÷') return a/b;
    throw Error('Unknown sign '+op);
  }
  function task(skill,terms,{hole=terms.length,picture,reason='',voice,unit='',fact,recall=false,
      instruction='',story,hideRule=false}={}) {
    const [a,op,b,second,c] = terms;
    const mid = calculate(a,op,b);
    const result = second ? calculate(mid,second,c) : mid;
    const sentence = [...terms,'＝',result];
    const last=sentence.length-1;
    const blank=hole===terms.length ? last : hole;
    const answer=sentence[blank];
    const visible=sentence.slice();
    visible[blank]='□';
    const relation = describe(visible);
    const spokenLines=story || (blank===last ? [...say(terms),'等于几？'] : say(visible));
    const explainLines=[...(reason?[reason]:[]),...(voice || say(sentence))];
    const prompt=story ? story.join('') : instruction+relation+'，填几？';
    // Numeric entry is authoritative. The player also reads the first option
    // for wrong-answer feedback and historical summaries.
    const options=[answer,answer===100?98:answer+1,answer===0?2:answer-1].map(n=>n+unit);
    return {skill,prompt,spokenLines,options,answer:0,numberInput:{answer,unit},
      ...(instruction?{displayPrompt:instruction}:{}),...(hideRule?{}:{relation}),
      board:picture || board('tile',{values:visible.slice(0,blank===last?-2:undefined)}),
      recall,...(fact?{fact}:{}),explainLines,explain:(reason || '')+describe(sentence)+'。'};
  }

  const firstTen='先凑成十，再把剩下的加上。';
  const takeTen='先从十里减，再把零头加回来。';
  const keepTens='十位和十位对齐，个位和个位对齐。';
  const carry='个位满十，捆成一捆，送到十位。';
  const borrow='个位不够减，就拆开一捆，换成十根。';
  const restore='把空格里的数放回去，看看两边是不是一样大。';
  const follow='先算第一步，再用刚算出的数接着算。';
  const homeSmall='请孩子用两种颜色的积木摆一道题。换两个数，再说说十在哪里。';
  const homeTens='和孩子一起数小棒，十根一捆。编一道今天学的题，请孩子边摆边讲。';
  const homeTrail='拿积木演两次变化，先停一下说说有多少，再接着演，最后一起检查。';
  function addSet(skill,sign,pairs,reason,show=4) {
    return pairs.map(([a,b],i)=>{
      const step = 10-a%10;
      const picture = i>=show ? undefined : (reason===firstTen || reason===takeTen) ? strips(a,sign==='＋'?b:-b) : board('bundles',{a,sign,b});
      const viaTen = reason===firstTen ? [a,'＋',step,'＝',10,10,'＋',b-step,'＝',a+b] :
        reason===takeTen ? [10,'－',b,'＝',10-b,10-b,'＋',a-10,'＝',a-b] : null;
      const q=task(skill,[a,sign,b],{picture,reason,recall:!picture,instruction:picture?'看图，试着算一算。':'自己算一算。',
        voice:viaTen && say(viaTen)});
      if (viaTen) q.explain=reason+describe(viaTen.slice(0,5))+'，'+describe(viaTen.slice(5))+'。';
      return q;
    });
  }
  const piece=(prefix,n,suffix)=>[prefix,String(n),suffix];
  const movement=(sign,n)=>[sign==='＋'?'放进':'拿走',String(n),'块饼干。'];
  function trip([a,sign,b,next,c],story=false) {
    const mid=calculate(a,sign,b);
    const lines=story && [...piece('盒子里有',a,'块饼干。'),...movement(sign,b),...movement(next,c),'现在有几块？'];
    return task(sign===next ? (sign==='＋'?'连加':'连减') : '加减两步',[a,sign,b,next,c],{
      story:lines,unit:story?'块':'',hideRule:story,picture:story?cards(['原来',a],[sign==='＋'?'放进':'拿走',b],[next==='＋'?'再放进':'再拿走',c]):
        trail(a,sign+b,next+c,'？'),reason:follow,voice:say([a,sign,b,'＝',mid,mid,next,c,'＝',calculate(mid,next,c)])});
  }
  function missing(a,op,b,hole,exam=false) {
    const reason=op==='×'||op==='÷'?chant(op==='×'?a:b,op==='×'?b:a/b):restore;
    return task('倒推缺数',[a,op,b],{hole,reason,instruction:exam?'翻开卡片，补上缺的数。':'方框里藏着几？'});
  }
  lesson(21,7,'十格果盘，先装满一盘','看出离十还差几，把第二份拆开，算出十几。',['凑十法','进位加法','20以内'],[
    page('一盘能装十颗','盘里有八颗，再来五颗。先拿两颗补满第一盘，还剩三颗。',strips(8,5)),
    page('十和三合起来',[firstTen,'八加五，正好是十三。'],strips(10,3))
  ],addSet('凑十进位','＋',[[9,2],[8,4],[7,5],[6,7],[9,5],[8,8],[7,9],[5,8],[6,9],[9,9]],firstTen),homeSmall);
  lesson(22,7,'从满盘里拿走几颗','把十几分成十和几个，先从十里减去一部分。',['破十法','退位减法','20以内'],[
    page('先把十找出来','十三颗果子，满盘十颗，旁边还有三颗。要拿走八颗，就从满盘里拿。',strips(13,-8)),
    page('别忘了旁边的三颗',[takeTen,'十减八剩二，再加三，还剩五颗。'],strips(2,3))
  ],addSet('破十退位','－',[[11,2],[12,4],[13,7],[14,6],[15,8],[16,7],[17,9],[18,9],[12,9],[11,6]],takeTen),homeSmall);
  lesson(23,7,'饼干盒开两次','按发生顺序计算连加、连减和先加后减。',['连加','连减','加减混合','应用题'],[
    page('开一次，停一下','盒子里有七块饼干。放进五块，先算出十二块，再拿走四块。',trail(7,'＋5','－4','？')),
    page('接着刚才的数算',[follow,'十二减四，盒里还有八块。'],trail(7,'＋5',12,'－4',8))
  ],[[2,'＋',3,'＋',7],[7,'＋',4,'＋',5],[8,'＋',6,'＋',6],[17,'－',5,'－',2],[15,'－',6,'－',7],
    [20,'－',9,'－',8],[9,'＋',8,'－',6],[16,'－',8,'＋',3],[4,'＋',7,'＋',5],[18,'－',8,'－',7]].map((r,i)=>trip(r,i>=6)),homeTrail);
  lesson(24,7,'盒子里原来有多少','能找出原数、添入或拿走的数，放回原式验证。',['缺数','加减互逆','倒推','验算'],[
    page('倒着走','原来有几块？放进六块后有十四块。把刚放进去的拿出来，就知道原来有八块。',trail(14,'－6',8)),
    page('再走一遍',[restore,'八加六，正好是十四。'],trail(8,'＋6',14))
  ],[[8,'＋',4,2],[7,'＋',8,2],[9,'＋',7,0],[6,'＋',9,0],[13,'－',6,2],
    [17,'－',8,2],[12,'－',7,0],[15,'－',9,0],[20,'－',8,2],[18,'－',0,2]].map(row=>missing(...row)),homeSmall);
  lesson(25,8,'小棒，十根一捆','把整十和零头分开看，练习百以内不进位加法和不退位减法。',['数位','十位','个位','整十','100以内'],[
    page('一捆就是十根','三捆和四根是三十四。再添两捆和三根，五捆和七根是五十七。',board('bundles',{a:34,sign:'＋',b:23})),
    page('减法也要对齐',[keepTens,'五十七减二十三，还剩三十四。'],board('bundles',{a:57,sign:'－',b:23}))
  ],[...addSet('同位相加','＋',[[20,30],[40,6],[32,5],[24,31],[63,26]],keepTens,3),
    ...addSet('同位相减','－',[[70,20],[46,6],[59,30],[78,16],[99,99]],keepTens,2)],homeTens);
  lesson(26,8,'多出一捆，送到十位','先加个位，满十就进一，再合并整捆。',['进位','两位数加法','100以内'],[
    page('把散棒捆起来','二十八加十七。八根和七根，能捆成一捆，还剩五根。',board('bundles',{a:28,sign:'＋',b:17})),
    page('数一数有几捆',[carry,'原来有三捆，又多一捆。四捆五根，合起来四十五。'],board('bundles',{a:45}))
  ],addSet('百以内进位','＋',[[18,6],[27,5],[33,17],[46,26],[29,44],[38,27],[47,38],[58,34],[63,29],[75,25]],carry),homeTens);
  lesson(27,8,'拆开一捆再拿走','个位不够减，拆一捆后记得十位少一。',['退位','两位数减法','100以内'],[
    page('散棒不够了','四十二减十六。两根不够拿六根，拆一捆就有十二根。',board('bundles',{a:42,sign:'－',b:16})),
    page('整捆也变了',[borrow,'十二减六剩六根，三捆减一捆剩两捆，合起来二十六。'],board('bundles',{a:42,split:true,sign:'－',b:16}))
  ],addSet('百以内退位','－',[[21,6],[32,7],[40,8],[35,18],[53,29],[60,34],[71,45],[82,57],[93,76],[100,38]],borrow),homeTens);
  lesson(28,8,'饼干铺的进货单','面对两位数的连续变化，分清每一步是放进还是拿走。',['连加','连减','加减混合','100以内应用题'],[
    page('先看第一张单','有三十六块饼干，拿走十八块，又放进二十五块。先算拿走以后还剩多少。',cards(['原来',36],['拿走',18],['放进',25])),
    page('再看第二张单',[follow,'还剩十八块，再加二十五，现在有四十三块。'],trail(36,'－18',18,'＋25',43))
  ],[[20,'＋',30,'＋',8],[18,'＋',15,'＋',27],[76,'－',20,'－',8],[70,'－',24,'－',18],[35,'＋',28,'－',19],
    [40,'－',16,'＋',29],[12,'＋',39,'＋',26],[100,'－',25,'－',39],[63,'＋',29,'－',46],[57,'－',28,'＋',53]].map((r,i)=>trip(r,i>=4)),homeTrail);

  const perMethod='每盘一样多，把每盘的块数乘以盘数。';
  const shareMethod='每盘分得一样多。用总数除以盘数，就知道每盘几块。';
  const packMethod='装满一盘，就数一盘。用总数除以每盘的块数，就知道有几盘。';
  const reverse='想一想，哪两个数相乘，能得到这个总数？';
  const homeGroups='用纸盘和豆子摆出几盘，每盘一样多。请孩子指给你看哪个数是每盘的颗数，哪个数是盘数。';
  const homeShare='拿十二块积木，先平均分成三堆，再试试每三块放一堆。请孩子解释两次求出的数各指什么。';
  const homeCard='把这次容易混的算式写在卡片上，隔几天打乱再试。算完用豆子摆给家人看。';
  const homeRow='用瓶盖排几行，行数由孩子选。添一行，再撤一行，说说总数每次变了多少。';
  const totalLine=n=>piece('一共有',n,'块饼干。');
  const perLine=n=>['每盘放',String(n),'块饼干。'];
  const platesLine=n=>piece('摆了',n,'盘。');
  const shareLine=n=>piece('平均分到',n,'个盘子里。');
  function storyFact(a,b,kind,hideRule=false) {
    const product=kind==='total';
    const sharing=kind==='share';
    const op=product?'×':'÷';
    const story=product?[...perLine(a),...platesLine(b),'一共几块？'] :
      [...totalLine(a*b),...(sharing?shareLine(a):perLine(a)),sharing?'每盘几块？':'正好装几盘？'];
    const picture=hideRule ? cards(...(product?[['每盘',a],['盘数',b]]:[['一共',a*b],[sharing?'盘数':'每盘',a]])) :
      product ? grid(a,b) : board('divide',{total:a*b,divisor:a,sharing});
    return task(product?'每份与份数':sharing?'平均分':'按份装盘',product?[a,op,b]:[a*b,op,a],{
      story,picture,hideRule,unit:product||sharing?'块':'盘',fact:{a,b,op},
      reason:product?perMethod:sharing?shareMethod:packMethod});
  }
  const pairs=(entries,mode,hide=false)=>entries.map(([a,b])=>storyFact(a,b,mode,hide));
  const principle = page('每盘一样多','每盘两块，摆了三盘。二加二加二，可以写成二乘三，一共有六块饼干。',grid(2,3));
  const swap = page('把小垫子转个方向','每排三块，摆四排。转一转，每排四块，摆三排。饼干一块也没变。',board('rotate',{per:3,groups:4}));
  const share = page('一盘一盘轮流放','十二块饼干，平均分到三个盘子里。每次每盘放一块，分完每盘正好四块。',grid(4,3));
  const pack = page('装满一盘再装下一盘','十二块饼干，每盘三块。装满四盘，正好用完。',grid(3,4));
  lesson(29,9,'每盘都摆一样多','从几个相同的数连加，走到每盘几块乘几盘。',['等组','乘法意义','相同加数'],[
    principle,page('每一盘都算一次',perMethod,grid(3,3))
  ],pairs([[1,3],[2,2],[2,4],[3,2],[3,3],[4,2],[2,5],[3,5],[5,2],[4,4]],'total'),homeGroups);
  lesson(30,9,'把饼干垫转一转','转动点阵，认出每排块数和排数交换后总数不变。',['点阵','乘法交换律','横排','竖排'],[
    swap,page('横着数，再竖着数','先看每一排，再看有几排。两种摆法，都可以用乘法算。',board('rotate',{per:2,groups:5}))
  ],[[2,3],[3,2],[4,3],[3,4],[5,4],[4,5],[3,6],[6,3],[2,7],[7,2]].map(([a,b])=>
    task('转动点阵',[a,'×',b],{picture:board('rotate',{per:a,groups:b}),instruction:'转一转，两边各有几块？',
      reason:chant(a,b),fact:{a,b,op:'×'}})),homeGroups);
  lesson(31,9,'每个小盘分几块','知道总数和盘数，平均分，求一盘几块。',['平均分','除法意义','等分除'],[
    share,page('每盘分到了几块',[shareMethod,'十二除以三等于四。'],board('divide',{total:12,divisor:3,sharing:true}))
  ],pairs([[2,2],[2,3],[3,3],[2,5],[4,2],[3,5],[4,4],[2,8],[5,4],[4,6]],'share'),homeShare);
  lesson(32,9,'这些饼干装几盘','知道总数和每盘块数，求盘数，再与平均分比较。',['分组','包含除','除法应用','平均分'],[
    pack,page('这一回问盘数',[packMethod,'十二除以三等于四。'],board('divide',{total:12,divisor:3,sharing:false})),share
  ],[...pairs([[2,4],[3,2],[4,3],[3,4],[5,3],[4,5],[3,6],[6,3]],'pack'),
    ...pairs([[3,6],[6,4]],'share')],homeShare);

  // The upper triangle gives the traditional 45 spoken rhymes. The rows
  // below practise all 81 ordered pairs in both directions.
  const strategies=[
    '每排一块，排数就是总数。','每排两块，两块两块地数。','每排三块，添一排就多三块。',
    '每排四块，可以先数两排，再来两排。','每排五块，两排刚好凑成十块。','每排六块，可以分成五块和一块。',
    '每排七块，可以分成五块和两块。','每排八块，先看四块，再添四块。','每排九块，先想十块，每排再少算一块。'
  ];
  function rowPage(a) {
    const chants=range(a).map(b=>chant(a,b));
    return page('跟着读一读',chants,board('rhymes',{a}));
  }
  function direct(a,b,op,mixed=false,withPicture=false) {
    const mult=op==='×';
    const terms=mult?[a,'×',b]:[a*b,'÷',a];
    const picture=withPicture ? mult?grid(a,b):board('divide',{total:a*b,divisor:a,sharing:true}) : undefined;
    return task(withPicture?(mult?'借图连加':'借图平分'):(mult?'独立算积':'独立算商'),terms,{
      reason:chant(a,b),instruction:mixed?'抽一张，算一算。':withPicture?'看看图，再算一算。':'想一想，得几？',
      picture,fact:{a,b,op},recall:!picture});
  }
  const tableKeys=['九九乘法表','九九表','乘法口诀','表内乘法'];
  const divKeys=['表内除法','整除','乘除互逆','除法口诀'];
  for (const a of range(9)) {
    const sample=a<=4 ? 4 : 3;
    lesson(32+a,10+Math.floor((a-1)/3),a+' 的乘法 · 每排 '+a+' 块',
      '借助点阵推出 '+a+' 的乘法，再试着不看图算出积。',[...tableKeys,word(a)+'的乘法',a+'的乘法'],[
      page('每排一样多',[strategies[a-1],...say([a,'×',sample,'＝',a*sample])],grid(a,sample)),
      rowPage(a)
    ],[...[1,2,3,5,4,8,6,9,7].map((b,i)=>direct(a,b,'×',false,i<3)),missing(a,'×',a===1?4:a,2)],homeRow);
  }
  for (const a of range(9)) {
    const b=10-a;
    const demo=say([a*b,'÷',a,'＝',b]);
    lesson(41+a,13+Math.floor((a-1)/3),'除以 '+a+' · 想乘法',
      '用乘法找出除以 '+a+' 的商，把答案乘回去核对。',[...divKeys,'除以'+word(a),'除以'+a],[
      page('平均分到 '+a+' 个盘子里',[...totalLine(a*b),...shareLine(a),'每盘几块？'],board('divide',{total:a*b,divisor:a,sharing:true})),
      page('乘回去检查',[reverse,chant(a,b),...demo],grid(b,a))
    ],[...[2,4,3,1,6,5,9,7,8].map((n,i)=>direct(a,n,'÷',false,i<3)),missing(a*b,'÷',a,2)],homeShare);
  }

  function change(a,sign,b) {
    return task('加减应用',[a,sign,b],{story:[...piece('盒子里有',a,'块饼干。'),...movement(sign,b),'现在有几块？'],
      picture:cards(['原来',a],[sign==='＋'?'放进':'拿走',b]),unit:'块',hideRule:true,
      reason:sign==='＋'?'放进以后变多了，把两份合起来。':'拿走以后少了，从原来的数里减去拿走的。'});
  }
  function twoSteps([a,b,c,kind]) {
    const product=kind==='total';
    const take=kind==='pack';
    const terms=product?[a,'×',b,'－',c]:[a*b,'÷',a,take?'－':'＋',c];
    const story=product?[...perLine(a),...platesLine(b),...movement('－',c),'一共还剩几块？']:
      [...totalLine(a*b),...(take?perLine(a):shareLine(a)),...(take?piece('送走',c,'盘。'):piece('每盘又添',c,'块饼干。')),
        take?'还剩几盘？':'现在每盘几块？'];
    const entries=product?[['每盘',a],['盘数',b],['拿走',c]]:[['一共',a*b],[take?'每盘':'盘数',a],[take?'送走':'每盘添',c]];
    return task('乘除后加减',terms,{story,picture:cards(...entries),reason:follow,unit:take?'盘':'块',hideRule:true,
      voice:say([...terms.slice(0,3),'＝',product?a*b:b,product?a*b:b,...terms.slice(3),'＝',product?a*b-c:take?b-c:b+c])});
  }
  const storyReview=page('先听清最后一句','问一共有几块、每盘有几块，还是正好装几盘？先说说要找什么，再选算法。',cards(['一共','？'],['每盘','？'],['盘数','？']));
  const twoDemo=page('先摆好，再送走','每盘五块，摆了四盘，一共有二十块。拿走三块，还剩十七块。',trail(5,'×4',20,'－3',17));
  lesson(51,16,'找回不见的数','对照总数和部分倒推加减法里的缺数。',['缺数','加减互逆','100以内'],[
    page('拿走前有多少','拿走二十八块，还剩十四块。把拿走的添回去，原来有四十二块。',trail(14,'＋28',42)),
    page('换个方向算',[restore,'四十二减去二十八，还剩十四。'],trail(42,'－28',14))
  ],[[23,'＋',7,2],[36,'＋',12,0],[43,'－',28,2],[58,'－',19,0],[17,'＋',24,2],[61,'－',33,0],
    [32,'＋',57,0],[83,'－',39,2],[52,'＋',48,2],[100,'－',64,0]].map(row=>missing(...row)),homeTens);
  lesson(52,16,'乘除法里的空格','轮流找每份数、份数和总数，用同一条口诀检验。',['缺数','逆推','乘除互逆','乘法口诀'],[
    page('缺一头，找另一头',[reverse,'四乘几等于二十？四五二十，缺的是五。'],grid(4,5)),
    page('除法藏住了谁','二十除以几等于四？每盘四块，正好摆五盘，所以除数是五。',cards(['一共',20],['每盘',4],['盘数','？']))
  ],[[2,'×',7,0],[3,'×',8,2],[20,'÷',4,0],[18,'÷',6,2],[6,'×',9,0],[5,'×',8,2],
    [42,'÷',7,0],[72,'÷',8,2],[8,'×',8,0],[81,'÷',9,0]].map(row=>missing(...row)),homeShare);
// Prior prompts survive only for touched tasks in saved rounds. The new
  // stories describe quantities, leaving both the operation and answer open.
  const prior53=[change(26,'＋',19),storyFact(5,6,'total',true),change(50,'－',27),storyFact(6,7,'share',true),
    storyFact(7,5,'pack',true),storyFact(8,4,'total',true),change(38,'＋',44),storyFact(9,5,'share',true),
    change(92,'－',58),storyFact(8,9,'pack',true)];
  const prior54=[[3,4,2,'total'],[5,3,4,'total'],[4,3,2,'share'],[2,6,3,'pack'],[6,7,8,'total'],
    [5,8,7,'share'],[4,8,5,'pack'],[7,9,27,'total'],[8,7,5,'share'],[9,9,6,'pack']].map(twoSteps);

  function situation(skill,terms,unit,labels,items,prompt,reason){
    const numbers=terms.filter(Number.isInteger);
    // The given quantities have their own units (e.g. 5元 × 6本).
    const units=Array.from(prompt.matchAll(/\d+([\u4e00-\u9fff])/g),m=>m[1]);
    const picture=board('cards',{labels:labels.map((label,i)=>[label,numbers[i],units[i]]),items});
    const q=task(skill,terms,{story:[prompt],picture,reason,unit,hideRule:true});
    // Read each explanation naturally, without a pause at every numeral.
    const mid=calculate(...terms);
    q.mathSteps={operators:terms.filter(t=>typeof t==='string'),middle:terms.length===5?mid:null};
    const steps=[describe([...terms.slice(0,3),'＝',mid])];
    if(terms.length===5)steps.push(describe([mid,...terms.slice(3),'＝',q.numberInput.answer]));
    q.explain=reason+steps.join('，')+'。答：'+q.options[0]+'。';
    q.explainLines=[reason,steps.join('，')+'。'];
    return q;
  }
  lesson(53,16,'春游路上，选个算法','先说要找什么，再决定求总数、求相差多少、平均分还是按份分。',['四则应用题','加减乘除','运算选择','乘车','购物','分队'],[
    storyReview,principle,share
  ],[
    situation('合并',[26,'＋',19],'人',['车上','上车'],['车','队员'],
      '车上有26人，又上来19人。现在车上有几人？','原来的乘客没下车，把两批人合起来。'),
    situation('求总价',[5,'×',6],'元',['每本','本数'],['钱','书'],
      '图画书每本5元，买6本要付几元？','每本的价钱一样，买六本就要付六个五元。'),
    situation('找零',[50,'－',27],'元',['付出','书包'],['钱','包'],
      '买书包时付了50元，书包卖27元。要找回几元？','从付出的钱里减去书包的价钱。'),
    situation('平均分',[42,'÷',6],'人',['同学','队数'],['队员','队旗'],
      '42名同学平均分成6队。每队有几人？','知道有几队，要把所有同学平均分到各队。'),
    situation('按份分',[35,'÷',7],'篮',['梨子','每篮'],['梨','篮'],
      '35个梨，每7个装一篮。正好装满几篮？','每装好七个就是一篮，看看三十五里有几个七。'),
    situation('求总数',[8,'×',4],'把',['每桌','桌数'],['椅','桌子'],
      '每张桌子旁放8把椅子。4张桌子一共要几把椅子？','每桌配八把，四桌要把四个八合起来。'),
    situation('求原数',[38,'＋',44],'本',['借出','还剩'],['书','书'],
      '图书角借出38本书，还剩44本。原来有几本书？','问的是借走之前的数，借出的和还剩的都要算进去。'),
    situation('平均分',[45,'÷',9],'支',['铅笔','人数'],['笔','队员'],
      '把45支铅笔平均分给9人。每人分到几支？','要让每人分到同样多，按人数平均分。'),
    situation('求相差数',[92,'－',58],'枚',['红队','蓝队'],['贝','贝'],
      '红队找到92枚贝壳，蓝队找到58枚。红队多找了几枚？','去掉和蓝队一样多的那部分，剩下的就是多出的。'),
    situation('按份分',[72,'÷',8],'条',['游客','每船'],['队员','船'],
      '72名游客划船，每条船坐8人。正好坐满几条船？','八人坐满一条船，要求能坐满多少条船。')
  ],'拿十二件小物品，先平均分成三份，再每三件分成一份。请孩子说说两次分别在求什么。',prior53);

  lesson(54,16,'先算哪一步','先想清中间的数指什么，再分清是总数变化，还是每一份都变了。',['四则混合','两步应用题','乘加乘减','除加除减','购物','分队'],[
    twoDemo,page('先分盘，再添饼干','十二块，平均分到三盘，每盘四块。每盘又添两块，现在每盘六块。',trail(12,'÷3',4,'＋2',6))
  ],[
    situation('先求总数再减',[3,'×',4,'－',2],'瓶',['每箱','箱数','喝掉'],['奶','盒','奶'],
      '每箱有3瓶牛奶，带了4箱。喝掉2瓶，还剩几瓶？','先算四箱一共有多少瓶，再减去喝掉的两瓶。'),
    situation('先求总价再加',[5,'×',3,'＋',4],'元',['每支','支数','小本'],['钱','笔','书'],
      '彩笔每支5元，买3支，再买一个4元的小本。一共几元？','先算彩笔的总价，再加上一个小本的价钱。'),
    situation('每份增加',[12,'÷',4,'＋',2],'朵',['鲜花','花瓶','每瓶添'],['花','瓶','花'],
      '12朵花平均插进4个花瓶。每瓶再添2朵，现在每瓶几朵？','先算每瓶原来有几朵，再给这一瓶添两朵。'),
    situation('组数减少',[12,'÷',2,'－',3],'组',['同学','每组','上场'],['队员','队员','队旗'],
      '12人练球，每2人一组。已有3组上场，还有几组在等？','先算一共有几组。上场的是三组，要从组数里减。'),
    situation('先求总数再减',[6,'×',7,'－',8],'个',['每篮','篮数','卖出'],['梨','篮','梨'],
      '每篮有6个梨，带来7篮。卖掉8个，还剩几个梨？','先求出七篮梨的总数，再减去卖出的个数。'),
    situation('每份减少',[40,'÷',5,'－',3],'本',['图书','班数','每班借'],['书','队旗','书'],
      '40本书平均分给5个班。每班都借出3本，每班还剩几本？','先求一个班分到的本数，再从一个班的书里减掉三本。'),
    situation('组数增加',[32,'÷',4,'＋',5],'桌',['客人','每桌','另摆'],['队员','桌子','桌子'],
      '32位客人每4人坐一桌，另摆5桌备用。一共要摆几桌？','先算客人要坐几桌，再加上备用的桌数。'),
    situation('先求总数再减',[7,'×',9,'－',27],'人',['每车','车数','下车'],['队员','车','队员'],
      '每辆车坐7名游客，来了9辆车。共下车27人，车上还剩几名游客？','先算九辆车原来共有几名游客，再减去下车的总人数。'),
    situation('每份增加',[56,'÷',8,'＋',5],'枚',['奖章','小队','每队添'],['奖章','队旗','奖章'],
      '56枚奖章平均发给8队。每队又领到5枚，每队共有几枚？','先按队数平均分，再给每队原有的奖章添上五枚。'),
    situation('组数减少',[81,'÷',9,'－',6],'盒',['积木','每盒','送走'],['木块','盒','盒'],
      '81块积木，每9块装一盒。送走6盒后，还剩几盒？','先把积木的块数换成盒数，再减去送走的盒数。')
  ],homeTrail,prior54);

  // Each pair of decks spans all nine rows, and all nine columns, in each
  // direction. Offset the division column so neighbours are not inverses.
  const rings=[3,7,1,8,4,9,2,6,5];
  const recallPage=page('先看清运算符号','乘法找总数，除法找每份多少或者有几份。慢慢想，算完再用乘法检查。',cards(['乘法','×'],['除法','÷']));
  for (let d=0;d<18;d++) {
    const offset=Math.floor(d/2);
    const deck=rings.map((_,i)=>{
      const op=(i+d)%2?'÷':'×';
      const a=rings[(i+offset)%9];
      const b=(a+offset+(op==='×'?0:4))%9+1;
      return direct(a,b,op,true);
    });
    const k=offset+1;
    deck.splice((d*7+3)%10,0,d%2 ? missing(k*(10-k),'÷',k,0,true) : missing(k,'×',10-k,0,true));
    lesson(55+d,17+Math.floor(d/6),'打乱抽卡 · 第 '+(d+1)+' 组','不看点阵，混合计算乘法和除法，再解一道缺数题。',
      [...tableKeys,...divKeys,'打乱','逆推','复测','混合口算'],[recallPage,
        page('换一题，想同一句口诀',[reverse,chant(k,k),...say([k*k,'÷',k,'＝',k])],grid(k,k))
      ],deck,homeCard);
  }
  // Keep the method separate from the final total. A lucky total cannot mask
  // a different operation, or an incorrect intermediate quantity.
  const symbols=['＋','－','×','÷'];
  function evaluateSteps(q,ans){
    const {operators,middle}=q.mathSteps;
    const choices=ans.operators || [];
    const complete=operators.every((_,i)=>symbols.includes(choices[i])) &&
      (middle===null || Boolean(ans.middleDraft)) && Boolean(ans.numberDraft);
    if(!complete)return {complete:false,correct:false};
    const step=operators.findIndex((op,i)=>op!==choices[i]);
    const message=step===0?'先看看前两张图卡，它们的数量有什么关系？':
      middle!==null && Number(ans.middleDraft)!==middle?'第一步的得数要再算一算。':
      step===1?'再读最后一个条件。第一步算出的数量怎样变了？':
      Number(ans.numberDraft)!==q.numberInput.answer?'列式对了，再算一遍最后的得数。':'';
    return {complete:true,correct:!message,message};
  }
  root.BridgeCalculation=Object.freeze({render,cover,evaluateSteps,symbols:Object.freeze(symbols)});
  // All shapes are local. Larger arrays mark a whole row at a time so a
  // child never needs to hit one tiny cookie in a 9 by 9 picture.
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const repeat=(n,fn)=>range(n).map(i=>fn(i-1)).join('');
  const svg=(w,h,art,label='')=>`<svg viewBox="0 0 ${w} ${h}" ${label?'role="img" aria-label="'+esc(label)+'"':'aria-hidden="true"'} focusable="false" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  const cookie='<circle cx="12" cy="12" r="10.4" fill="#d78c43" stroke="#99502c" stroke-width="1.4"/>'+
    '<circle cx="12" cy="11" r="9.2" fill="#ffc878"/><path d="M7 6q4-3 8-1" stroke="#fff0be" stroke-width="1.8" fill="none"/>'+
    '<path d="M7 12h.2M14 8h.2M13 16h.2M17 13h.2" stroke="#804323" stroke-width="2.6"/>';
  const berry='<path fill="#69a35b" stroke="#427138" d="M12 7Q11 0 21 1Q20 8 12 7Z"/>'+
    '<path d="M12 9Q12 4 8 2" stroke="#8c5634" stroke-width="1.6" fill="none"/>'+
    '<path d="M12 7C1 2-1 23 12 21C25 23 23 2 12 7Z" fill="currentColor" stroke="#793727" stroke-width="1.2"/>'+
    '<path d="M6 14Q6 11 8 10" stroke="#fff1c6" stroke-width="2" fill="none"/>';
  const sprig='<path d="M20 38Q19 20 7 11" fill="none" stroke="#6c874a" stroke-width="3"/>'+
    '<path fill="#91b36b" d="M15 25Q-1 24 0 13Q12 13 15 25ZM16 22Q12 8 22 4Q26 13 16 22ZM11 14Q0 12 1 1Q11 2 11 14Z"/>';
  function loose(total) {
    const columns=Math.min(10,total);
    const rows=Math.ceil(total/columns);
    return svg(columns*24,24*rows,repeat(total,i=>`<g class="bc-cookie" transform="translate(${i%columns*24} ${Math.floor(i/columns)*24})">${cookie}</g>`),total+'块饼干');
  }
  function array(per,groups,marker) {
    const tray=svg(per*24,24,repeat(per,i=>`<g class="bc-cookie" transform="translate(${24*i} 0)">${cookie}</g>`));
    const size=marker && groups<=5;
    const items=repeat(groups,i=>size?marker('row-'+i,'第'+(i+1)+'排，'+per+'块，做记号',tray,'bc-row'):
      '<div class="bc-row">'+tray+'</div>');
    return `<div class="bc-stack" role="group" aria-label="每排${per}块，${groups}排" style="--cols:${per}">${items}</div>`;
  }
  function division({total,divisor,sharing}) {
    // Unallocated cookies never appear neatly pre-partitioned into the
    // requested number of shares. Only already-known quantities are shown.
    const sample=sharing?repeat(divisor,()=>'<i class="bc-dish"></i>'):'<div class="bc-portion">'+loose(divisor)+'</div>';
    return `<div class="bc-divide"><div><b>一共 ${total} 块</b><div class="bc-pile" style="--cols:${Math.min(total,10)}">${loose(total)}</div></div>`+
      `<div><b>${sharing?'平均分到 '+divisor+' 盘':'每盘 '+divisor+' 块'}</b><div class="bc-plates">${sample}</div></div></div>`;
  }
  function tenStrips([a,b],marker) {
    const total=a+Math.max(0,b);
    const cell=(i,filled,second)=>{
      const caption=filled?'果子，做记号':'空格，放蓝点';
      const style='bm-slot '+(filled?(second?'bc-gold':'bc-red'):'bm-empty');
      const token=filled?svg(24,24,berry):'<i></i>';
      return marker?marker('fruit-'+i,'第'+(i+1)+'格，'+caption,token,style):'<span class="'+style+'">'+(filled?token:'')+'</span>';
    };
    const rows=repeat(2,r=>'<div class="bm-ten">'+repeat(10,c=>{
      const filled=r===0 ? c<Math.min(10,a):c<total-Math.min(10,a);
      return cell(r*10+c,filled,r===1&&b>0);
    })+'</div>');
    return '<div class="bc-fruit">'+rows+'</div>'+(b<0?'<div class="bc-take">拿走 '+(-b)+' 颗</div>':'')+
      (marker?'<div class="bm-note">点果子做记号，点空格放蓝点。再点一下可取消。</div>':'');
  }
  const rod=(x,y=0)=>`<rect class="bc-rod" x="${x}" y="${y+2}" width="4.6" height="46" rx="2" fill="#fdcb73" stroke="#9c5c2d" stroke-width="1"/>`;
  function sticks(n,split) {
    const tens=Math.floor(n/10)-(split?1:0), ones=n-10*tens;
    const bundle=repeat(10,i=>rod(4*i))+'<path d="M-1 21H42V30H-1Z" fill="#df6850" stroke="#a94d35"/>';
    const units=repeat(ones,i=>rod(8*i));
    return `<div class="bc-tens" role="img" aria-label="${tens}捆，${ones}根散棒"><div>${repeat(tens,()=>svg(44,50,'<g transform="translate(1)">'+bundle+'</g>'))}</div>`+
      `<div>${ones?svg(8*ones,50,units):''}</div></div>`;
  }
  function bundles({a,sign,b,split}) {
    const line=(n,op,unpack)=>`<div class="bc-count"><b>${op||''}${n}</b>${sticks(n,unpack)}</div>`;
    return '<div class="bc-bundle"><div class="bc-count"><b></b><div class="bc-tens"><b>十根一捆</b><b>散棒</b></div></div>'+
      line(a,'',split)+(sign?line(b,sign,false):'')+'</div>';
  }
  function tile(values) {
    const leaf=svg(28,40,sprig);
    return '<div class="bc-ticket">'+leaf+values.map(value=>Number.isInteger(value)||value==='□' ?
      '<b'+(value==='□'?' class="bc-gap"':'')+'>'+esc(value)+'</b>':'<span>'+esc(value)+'</span>').join('')+leaf+'</div>';
  }
  function trailDiagram(steps) {
    const nodes=steps.length===4?[steps[0],steps[1],'…',steps[2],steps[3]]:steps;
    return '<div class="bc-path">'+nodes.map((v,i)=>i%2?
      '<span>'+esc(v)+svg(70,16,'<path d="M2 8H65L57 2M65 8L57 14" stroke="#668d57" stroke-width="4" fill="none"/>')+'</span>':
      '<b>'+esc(v)+'</b>').join('')+'</div>';
  }
  function render(diagram,marker) {
    switch (diagram.type) {
      case 'tile': return tile(diagram.values);
      case 'bundles': return bundles(diagram);
      case 'strips': return tenStrips(diagram.sets,marker);
      case 'trail': return trailDiagram(diagram.steps);
      case 'cards': return '<div class="bc-tags">'+diagram.labels.map(([key,n,unit],i)=>
        '<div>'+(diagram.items ? root.BridgeMathBoard.piece(diagram.items[i]) : '')+'<span>'+esc(key)+'</span><b>'+esc(n)+
        (unit?'<small>'+esc(unit)+'</small>':'')+'</b></div>').join('')+'</div>';
      case 'divide': return division(diagram);
      case 'rotate': return '<div class="bc-turn">'+array(diagram.per,diagram.groups)+
        svg(48,45,'<path d="M5 22C5 0 43 2 41 23M32 16L41 25L47 13" stroke="#518159" fill="none" stroke-width="4"/>')+
        array(diagram.groups,diagram.per)+'</div>';
      case 'array': return array(diagram.per,diagram.groups,marker)+
        (marker && diagram.groups<=5?'<div class="bm-note">点一排做记号，再点一下可取消。</div>':'');
      case 'rhymes': return '<div class="bc-table">'+range(diagram.a).map(n=>
        `<span>${diagram.a} × ${n} ＝ <b>${n*diagram.a}</b></span>`).join('')+'</div>';
      default: return '';
    }
  }
  function cover(order) {
    const pose=['thinking','happy','idle'][order%3];
    const companion=(order%2?'lili':'songsong')+'-'+pose;
    const sample={21:'8＋5',22:'13－8',23:'7＋5－4',24:'?＋6＝14',25:'34＋23',26:'28＋17',27:'42－16',28:'36－18',
      29:'2＋2＋2',30:'3×4 ↻',31:'12÷3',32:'12÷4',51:'?＋8',52:'4×?＝20',53:'＋ － × ÷',54:'5×4－3'}[order];
    const label=sample || (order<=41?(order-32)+' × ?':order<=50?'? ÷ '+(order-41):'×  '+(order-54)+'  ÷');
    const piece=order<=24?berry:cookie;
    const art=order>=25&&order<=28?'<g transform="translate(39 2) scale(.6)">'+repeat(6,i=>rod(i*6))+'</g>':
      repeat(3,i=>`<g transform="translate(${8+29*i} ${i===1?3:8})">${piece}</g>`);
    return `<span class="bm-cover bc-cover${order%4===2||order%4===3?' bm-flip':''}" aria-hidden="true"><img alt="" loading="lazy" decoding="async" src="assets/companion/${companion}.webp"><span class="bm-sample">`+
      svg(100,64,art+`<text x="50" y="56" font-weight="800" font-size="${label.length>5?16:21}" text-anchor="middle" fill="#295944">${label}</text>`)+'</span></span>';
  }
})(globalThis);
