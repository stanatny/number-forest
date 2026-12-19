/* The same picture is used in the choice bank and in a child's draft.
 * It describes only that choice, never the result or the answer key. */
(function (root) {
  'use strict';
  const ink = '#304d46', wood = '#98603a', gold = '#f2b441', red = '#d65240', blue = '#3276b6';
  const leaf = '#56875a', paper = '#fffaf0', teal = '#378781', light = '#d9eced';
  const numbers = '零一二三四五六七八九十';
  const number = s => s==='两' ? 2 : numbers.indexOf(s);
  const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const path = (d,stroke=ink,width=3,fill='none') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const rect = (x,y,w,h,fill,r=3,stroke='none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${stroke}" stroke-width="1.6"/>`;
  const dot = (x,y,r,fill=ink,stroke='none') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.7"/>`;
  const at = (s,x,y,size=60) => `<g transform="translate(${x-size/2} ${y-size/2}) scale(${size/60})">${s}</g>`;
  const turn = (s,deg,x,y) => `<g transform="rotate(${deg} ${x} ${y})">${s}</g>`;
  const mark = (value,x=60,y=30,size=36,color=ink) =>
    `<text x="${x}" y="${y+size*.35}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="800" fill="${color}" text-anchor="middle">${value}</text>`;
  const arrow = (x,y,deg=0,size=30) =>
    turn(at(path('M7 30H51M32 11L51 30 32 49',ink,8),x,y,size),deg,x,y);
  const svg = (content,width=120,cls='bm-choice-art') =>
    `<svg class="${cls}" aria-hidden="true" focusable="false" viewBox="0 0 ${width} 60" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;

  // The vote chart and its choices share these silhouettes.
  const head = dot(28,10,7,wood);
  const play = {
    滑梯: path('M5 54L12 13H25V54M11 26H24M9 39H24',teal,5)+
      path('M22 13C37 13 34 46 55 46V54C27 54 30 22 22 22Z',wood,2,gold)+path('M12 13H24',red,7),
    沙坑: path('M3 35L13 24H47L57 35 52 48H8Z',wood,2,gold)+rect(4,35,52,14,wood,3)+
      path('M10 34Q12 20 23 26Q36 8 51 34Z','#c68b37',2,'#ffdf84')+
      path('M37 27L44 10M41 7L50 10 44 15Z',teal,4)+rect(11,36,15,5,'#c38b50'),
    秋千: path('M4 55L13 6H47L56 55M5 6H55',wood,5)+
      path('M19 7L21 41M41 7L39 41',ink,2.5)+rect(15,39,30,8,red,3,wood),
    跳绳: path('M8 29C-4 65 64 65 52 29',red,3.5)+head+
      path('M9 31L27 22 51 31M28 22V34L15 42M28 34L40 42',teal,6)+path('M7 26L10 34M53 26L50 34',wood,4),
    踢球: head+path('M7 30L23 21 39 24M23 21L18 34 11 53M18 34L31 41 39 34',teal,6)+
      dot(48,25,10,paper,ink)+path('M44 22L49 20 53 24 50 29 45 28Z',ink,1.5,ink)+
      path('M44 22L40 20M50 29L53 33M45 28L41 31',ink,1.6),
    拍球: dot(16,11,7,wood)+path('M7 29L20 22 30 18 48 18M20 22V35L8 52M20 35L30 53',teal,6)+
      dot(46,43,11,'#ef9343',wood)+path('M36 42L56 45M45 32Q40 41 46 54M50 23V27M43 23V27',wood,2),
    画画: rect(5,12,39,42,paper,4,wood)+dot(16,24,6,gold)+path('M11 46L19 35 29 44',teal,3)+
      path('M26 40L28 29 48 6 56 13 36 36Z',wood,2,gold)+path('M43 12L51 18',red,5)+path('M26 40L31 35',ink,4),
    唱歌: path('M21 44V16L49 8V36M21 25L49 17',teal,5)+dot(14,45,9,teal)+dot(42,37,9,teal),
    积木: rect(5,33,24,21,blue)+rect(31,33,24,21,gold)+path('M8 30L30 6 52 30Z',red,2,red),
    书架: rect(5,5,50,50,wood,4)+rect(9,9,42,18,paper)+rect(9,32,42,18,paper)+
      [blue,gold,red,teal].map((c,i)=>rect(11+i*9,12,7,15,c,1)+rect(14+i*9,35,7,15,[gold,red,teal,blue][i],1)).join(''),
    观鸟: path('M4 19Q14 24 20 15L23 5Q33 9 32 24Q38 12 49 20L57 25 49 28Q45 52 24 46L6 52 14 34Z',ink,2,teal)+
      path('M13 25Q16 42 35 32Q25 35 20 22',paper,2,gold)+dot(44,23,2.3,paper),
    跑步: dot(38,10,7,wood)+path('M16 27L22 18 32 22 42 28 52 20M32 22L22 36 39 37 43 53M22 36L15 48 5 44',teal,6)
  };
  const activity = name => Object.hasOwn(play,name) ? svg(play[name],60,'bm-activity') : '';

  const person = dot(30,13,10,wood)+path('M12 40Q12 25 30 25T48 40V50H12Z',teal,2,teal);
  const spoon = path('M25 30H53',ink,9)+path('M25 30H53','#c3d8db',5)+
    '<ellipse cx="15" cy="30" rx="13" ry="10" stroke="#425560" stroke-width="2" fill="#d9e7ea"/>';
  const drawings = {
    人:person, 勺柄:spoon, 点:dot(30,30,23,ink), 红点:dot(30,30,23,red), 蓝点:dot(30,30,23,blue),
    方:rect(5,5,50,50,gold,2,wood), 圆:dot(30,30,25,gold,wood),
    三角:path('M3 51L30 5 57 51Z',wood,2,gold),
    红方:rect(4,4,52,52,red), 蓝方:rect(4,4,52,52,blue),
    糖:path('M5 14L30 29 55 14V46L30 31 5 46Z',wood,2,gold)+dot(30,30,16,red,wood)+path('M26 20L36 40',paper,5),
    饼:dot(30,30,26,'#edbf72',wood)+dot(20,24,4,wood)+dot(30,40,4,wood)+dot(41,21,4,wood),
    松果:path('M30 11C60 8 51 48 30 57C9 48 0 8 30 11Z',wood,3,'#d59a57')+
      path('M15 20L30 30 45 20M17 34L30 43 43 34M30 11L36 3',wood,4),
    桌:path('M10 23V51M50 23V51',wood,6)+rect(3,13,54,12,gold,3,wood),
    香蕉:path('M8 41Q45 40 44 7L51 6Q60 46 22 52Z',wood,2,gold)+path('M8 42Q25 51 45 29',wood,2),
    雨衣:path('M16 20Q18 3 30 3T44 20L56 35 47 42 41 35 44 55H16L19 35 13 42 4 35Z',wood,2,gold)+
      path('M20 20Q30 9 40 20L30 28Z',wood,2,paper)+path('M30 28V55',wood,2)
  };
  const props = {
    熊:'teddy',椅:'chair',杯:'cup',盘:'plate',梨:'pear',书:'book',巾:'scarf',帽:'hat',勺:'spoon',
    包:'bag',钥:'key',贝:'shell',瓶:'bottle',笔:'pencil',灯:'lamp',叶:'leaf',靴:'boots',盒:'box',篮:'basket'
  };
  function item(name,x=60,y=30,size=56) {
    if (Object.hasOwn(props,name)) {
      return `<image href="assets/preschool/props/${props[name]}.webp" x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}"/>`;
    }
    return at(drawings[name] || play[name],x,y,size);
  }
  function row(items, y=30, max=54, x=60, width=118) {
    const w=Math.min(max,width/items.length);
    return items.map((name,i)=>item(name,x+(i-(items.length-1)/2)*w,y,w)).join('');
  }
  // Two short rows make it possible to count even when the card is narrow.
  function group(name,n,x=60,width=118) {
    const cols=n>5 ? Math.ceil(n/2) : n;
    const d=Math.min(width/cols,n>5?29:56);
    return repeat(n,i=>item(name,x+((i%cols)-(cols-1)/2)*d,n>5?15+30*Math.floor(i/cols):30,d));
  }
  function quantity(name,n) {
    if (n===0) return mark(0);
    return mark(n,18,30,n===10?25:33)+group(name,n,78,82);
  }

  function change(name,operation) {
    return item(name,29,30,48)+mark(operation,85,30,31);
  }
  function compare(a,op,b) {
    return item(a,21,30,40)+mark(op,60,30,28)+item(b,99,30,40);
  }
  function shelves(top,bottom) {
    return rect(16,4,88,52,'#f4e8cd',4,wood)+rect(22,9,76,18,top?teal:paper)+
      rect(22,33,76,18,bottom?teal:paper)+path('M17 30H103',wood);
  }
  function balance(tilt) {
    return path('M45 55L60 29 75 55Z',wood,2,gold)+turn(path('M17 29H103',wood,5),tilt,60,29)+
      path(`M3 ${29-tilt}h28 M89 ${29+tilt}h28`,teal,5)+dot(60,29,5,paper,wood);
  }
  function boards(a,b) {
    return rect(6,9,a,16,red)+rect(6,35,b,16,blue);
  }
  function blocks(widths,y=29,gap=2) {
    let x=60-(widths.reduce((a,b)=>a+b,0)+(widths.length-1)*gap)/2;
    return widths.map(w=>{
      const block=rect(x,y-10,w,20,'#edbe79',2,wood);
      x+=w+gap;
      return block;
    }).join('');
  }
  function bags(left,right) {
    return [left,right].map((kind,i)=>{
      const x=31+58*i;
      return path(`M${x-11} 14l-6 -10h34l-6 10q35 42 -11 42t-11 -42Z`,wood,2,'#f8deb2')+
        path(`M${x-13} 15h26`,wood,3)+(kind==='圆' ? dot(x,36,12,paper,ink) :
          rect(x-12,24,24,24,kind==='方'?paper:kind,kind==='方'?0:5,kind==='方'?ink:'none'));
    }).join('');
  }
  function bus(n,entry) {
    return rect(3,5,49,41,gold,7,wood)+rect(9,10,36,15,light)+dot(15,46,7)+dot(41,46,7)+
      arrow(65,29,entry?180:0,26)+mark(n,85,29,22)+item('人',106,29,29);
  }
  function boats(big,small) {
    return path('M3 20H74L65 31H12ZM19 47H58L52 57H25Z',wood,2,gold)+
      row(Array(big).fill('人'),10,20,38,71)+row(Array(small).fill('人'),39,17,38,62)+
      mark(big,94,15,24)+mark(small,94,44,24);
  }
  function cups(action) {
    return repeat(3,i=>item('杯',20+40*i,35,action==='start'&&i>0?27:40))+
      (action==='start' ? arrow(20,10,90,20) : action==='record' ?
        repeat(3,i=>dot(20+40*i,10,5)) : path('M27 9H90L84 3M90 9L84 15M10 9H17',ink,4));
  }
  function table(action) {
    const base=rect(3,31,82,7,gold,2,wood)+path('M11 39V54M77 39V54',wood,5);
    if(action==='drop') return base+arrow(99,20,90)+item('勺柄',101,51,37);
    if(action==='stack') return base+item('勺柄',40,20,54)+turn(item('勺柄',43,14,54),-10,43,14);
    return base+repeat(3,i=>item('勺柄',43,6+10*i,31))+arrow(102,17);
  }
  function split(name,left,right) {
    // Keep the two sets at the same scale, even when one contains a single item.
    const cols=Math.max(left,right)>5 ? 4 : Math.min(5,Math.max(left,right));
    const d=Math.min(54/cols,29);
    const part=(n,x)=>mark(n,x,12,22)+repeat(n,i=>item(name,
      x+(i%cols-(Math.min(cols,n)-1)/2)*d,n>cols?32+14*Math.floor(i/cols):41,d));
    return part(left,29)+path('M60 5V55',wood,2)+part(right,91);
  }
  function paired(n) {
    const d=Math.min(28,118/n);
    return repeat(n,i=>{
      const x=60+(i-(n-1)/2)*d;
      return rect(x-d/2+1,3,d-2,54,'#e3efda',6)+item('梨',x,17,d)+item('盘',x,43,d);
    });
  }
  function ordinal(n) {
    return row(['红点','红点','蓝点'],37,38)+arrow(22+38*n,10,90,22);
  }
  function swap(n) {
    return repeat(4,i=>rect(4+i*29,30,24,24,i===n||i===n+1?gold:light,3,wood))+
      path(`M${16+n*29} 23q14 -30 29 0l-9 -4m9 4l2 -10`,ink,3);
  }
  function route(s) {
    const moves=s.split(/、|，再/);
    const d=Math.min(54,120/moves.length);
    return moves.map((step,i)=>arrow(60+(i-(moves.length-1)/2)*d,30,{右:0,下:90,左:180,上:270}[step],d)).join('');
  }

  // Keys are the wording on the cards, so shuffling a bank cannot move its illustration.
  const pictures = {
    刚好用完:mark(0), 都没有:mark(0), 没有了:mark(0),
    从最大的一只开始:cups('start'), 每数一只就做个记号:cups('record'), 每次数得更快:cups('fast'),
    变多了:item('书',32,30,48)+arrow(85,30,-90,48),
    变少了:item('书',32,30,48)+arrow(85,30,90,48),
    擦掉一点:mark('−',36)+item('点',77,31,29),
    补一点:mark('+',36)+item('点',77,31,29),
    补两点:mark('+',24)+row(['点','点'],31,29,76),
    把一把放到桌边的地上:table('drop'), 把两把叠在桌上:table('stack'), 把勺柄都朝右摆:table('right'),
    同时用完:compare('巾','=','帽'), 雨衣少两件:change('雨衣','−2'), 雨帽多两顶:change('帽','+2'),
    雨帽少两顶:change('帽','−2'), 上架:shelves(true,false), 下架:shelves(false,true), 两架:shelves(true,true),
    左筐多三顶:change('篮','+3'), 左筐多两顶:change('篮','+2'),
    记多了一个:mark('+1'), 记少了一个:mark('−1'), 正好九个:mark('= 9'),
    两人上车:bus(2,true), 一人下车:bus(1,false), 两人下车:bus(2,false), 三人下车:bus(3,false),
    一人换座:item('椅',22,38,39)+arrow(60,34)+item('椅',98,38,39)+item('人',62,12,25),
    把余下的再减四:mark('□ − 4',60,30,30), 把余下的加四:mark('□ + 4',60,30,30), 把十再加四:mark('10 + 4',60,30,30),
    多了一个:mark('+1'), 没有变:mark('='), 少了一个:mark('−1'),
    再添两颗看有几颗:mark('+2 → ?',60,30,28),
    拿走两颗看剩不剩七颗:mark('−2 → 7',60,30,28), 拿走两颗看剩不剩两颗:mark('−2 → 2',60,30,28),
    借走的:item('书',35,30,51)+arrow(88,30,0,38),
    留下的:item('书',61,26,51)+path('M25 39V53H95V39',wood,5),
    原有的:arrow(30,30,180,38)+item('书',85,30,51),
    再添两个:change('包','+2'), 拿出两个:change('包','−2'), 都不动:change('包','='),
    两盘一共几个:compare('盘','+','盘'), 右盘里有几个:item('盘',25,30,43)+arrow(78,10,90,20)+item('盘',78,37,43),
    右盘多几个:compare('盘','−','盘'),
    袋里原有几个梨:item('包',32,31,54)+item('梨',75,30,36)+mark('?',105),
    袋子是什么颜色:item('包',32,31,54)+dot(73,18,8,red)+dot(73,40,8,blue)+mark('?',105),
    店里有几张桌:change('桌','?'),
    形状:row(['圆','方']), 颜色:row(['红点','蓝点']), 每排一样多:compare('点','=','点'),
    头两盒:swap(0), 中间两盒:swap(1), 末两盒:swap(2),
    红色袋和圆形袋:bags(red,'圆'), 方形袋和蓝色袋:bags('方',blue), 红色袋和蓝色袋:bags(red,blue),
    第一枚:ordinal(0), 第二枚:ordinal(1), 第三枚:ordinal(2),
    两个三角形:path('M6 5V55H56Z M64 5H114V55Z',wood,2,gold), 两个正方形:row(['方','方']), 两个圆形:row(['圆','圆']),
    '长方形，长边比短边长':rect(10,5,100,50,gold,1,wood),
    红板:rect(7,19,106,22,red), 蓝板:rect(7,19,106,22,blue), 一样长:boards(108,108),
    一样长的木块:blocks([32,32,32]), 长短混在一起:blocks([20,49,30]),
    每次换一种:blocks([26],13)+arrow(60,30,90,15)+blocks([58],47),
    隔开一点:blocks([25,25,25],30,14), 一块紧挨一块:blocks([33,33,33],30,0), 叠起来摆:blocks([56],19)+blocks([56],41),
    长砖让木板变短:blocks([108],13)+arrow(60,30,90,15)+blocks([58],47),
    短砖每块占得少:blocks([36,36,36],17,0)+blocks([18,18,18,18,18,18],43,0),
    木板一定被剪了:blocks([44,44],30,17)+path('M65 6L55 24 66 35 54 54',ink,3),
    一样重:balance(0), 轻:balance(11)+item('梨',17,9,17), 重:balance(-11)+item('梨',17,27,20),
    都不一样:mark('≠',60,30,48),
    保留原来一票:item('点',60,30,36), 再加一票:compare('点','+','点'),
    两票都不算:row(['点','点'],30,35)+path('M26 50L94 10',wood,5),
    总人数不变:change('人','='), 沙坑追平秋千:compare('沙坑','=','秋千'), 沙坑超过滑梯:compare('沙坑','>','滑梯'),
    一枚贝壳和一个梨:row(['贝','梨']), 人数和勺子:row(['人','勺']), 勺子和篮子:row(['勺','篮']), 人数和书:row(['人','书']),
    合起来数八瓶:item('红点',15,30,30)+mark('+',39,30,22)+item('蓝点',62,30,30)+mark('=8',98,30,28),
    '配成对，看剩几瓶':row(['红点','红点'],15,28,42)+row(['蓝点','蓝点'],45,28,42)+mark('?',93),
    只数蓝队:change('蓝点','?'),
    先加三再减二:mark('+3 −2',60,30,32), 只减三:mark('−3'), 先减三再加二:mark('−3 +2',60,30,32),
    带的和吃的:mark('9 + 5'), 吃的和剩的:mark('5 + 3'), 带的和剩的:mark('9 + 3'),
    多记一根:change('香蕉','+1'), 少记一根:change('香蕉','−1'), 刚好:mark('='), 刚刚好:mark('='),
    多记一人:change('人','+1'), 少记一人:change('人','−1')
  };

  const names = {
    点:'点', 杯子:'杯', 围巾:'巾', 帽子:'帽', 雨帽:'帽', 雨靴:'靴', 背包:'包', 勺子:'勺', 盘子:'盘', 树叶:'叶',
    叶子:'叶', 贝壳:'贝', 梨:'梨', 蓝圆:'蓝点', 红方:'红方', 红圆:'红点', 圆形:'圆', 三角形:'三角', 方形:'方',
    圆:'圆', 方:'方', 三角:'三角', 正方形:'方', 蓝色方块:'蓝方', 黄色三角:'三角', 红色圆片:'红点', 书:'书', 笔:'笔',
    一本书:'书', 一枚贝壳:'贝', 一个梨:'梨', 红:'红点', 蓝:'蓝点'
  };
  const units = {
    个梨:'梨', 只盘子:'盘', 个点:'红点', 只:'熊', 瓶:'瓶', 本书:'书', 本:'书', 位:'人', 盏:'灯', 支:'笔',
    枚:'点', 票:'点', 片:'叶', 枚贝:'贝', 枚贝壳:'贝', 片叶:'叶', 人:'人', 顶:'帽', 块:'饼'
  };
  const materials = {
    按物取数:'椅', 补到相等:'包', 移动看两边:'包', 试分与验算:'梨', 两份一起变化:'钥', 找准起点:'笔',
    同一总数的两种算法:'灯', 把拿走的放回来:'梨', 接数时不重数:'糖', 先推回去再验证:'松果',
    倒推添入前:'包', 顺推复核:'勺'
  };
  function draw(q,label,step) {
    if(label==='一样多') return q.skill==='重排守恒'?change('书','='):compare('篮','=','篮');
    if(Object.hasOwn(pictures,label)) return pictures[label];
    if(q.skill==='同价替换' && ['两个梨','两枚贝壳'].includes(label)) return row(Array(2).fill(label==='两个梨'?'梨':'贝'));
    if(Object.hasOwn(names,label)) return item(names[label]);
    if(Object.hasOwn(play,label)) return item(label);
    if(/^[上下左右](?:(?:、|，再)[上下左右])*$/.test(label)) return route(label);
    if(label.includes('、')) {
      const sequence=label.split('、').map(s=>names[s] || s);
      return sequence.every(s=>Object.hasOwn(props,s)||Object.hasOwn(drawings,s)) ? row(sequence) : '';
    }
    let m=/^大船(.)人，小船(.)人$/.exec(label);
    if(m) return boats(number(m[1]),number(m[2]));
    m=/^(.)把?和(.)把?$/.exec(label);
    if(m) {
      const prop=label.includes('把')?'钥':q.skill==='试分与验算'?'梨':'贝';
      return split(prop,number(m[1]),number(m[2]));
    }
    m=/^(.)(加|减)(.)$/.exec(label);
    if(m) return mark(number(m[1])+(m[2]==='加'?' + ':' − ')+number(m[3]));
    m=/^(?:从|报|全队|已跑|没跑)?([一二两三四五六七八九十])(.*)$/.exec(label);
    if(!m) return '';
    const n=number(m[1]), unit=m[2];
    if(unit==='对') return paired(n);
    if(q.skill==='两次独立分类') return quantity(step===0?'红点':'方',n);
    const name=units[unit] || materials[q.skill];
    return name ? quantity(name,n) : '';
  }
  function render(q,label,step=0) {
    if(typeof label!=='string' || q.numberInput || q.challengeChoices || q.board?.kind==='challenge') return '';
    if(q.skill==='比较后排序' && /^[甲乙丙]$/.test(label)) {
      const plate=q.board.rows.find(([name])=>name===label);
      const icon=root.BridgeMathBoard?.icon('奖章');
      return icon ? '<span class="bm-choice-art bm-choice-medals" aria-hidden="true">'+icon.repeat(plate.length-1)+'</span>' : '';
    }
    if(/^[井桥花池树家]$/.test(label)) {
      const icon=root.BridgeMathBoard?.icon(label);
      return icon ? '<span class="bm-choice-art" aria-hidden="true">'+icon+'</span>' : '';
    }
    const content=draw(q,label,step);
    return content ? svg(content) : '';
  }
  const cachedAssets=new WeakMap();
  function assets(q) {
    if(cachedAssets.has(q)) return cachedAssets.get(q);
    const files=new Set();
    const groups=q.interaction?.steps?.map(s=>s.choices.map(c=>c.label)) || [q.options || []];
    groups.forEach((labels,i)=>labels.forEach(label=>{
      for(const m of render(q,label,i).matchAll(/href="(assets\/[^"]+\.webp)"/g)) files.add(m[1]);
    }));
    cachedAssets.set(q,[...files]);
    return cachedAssets.get(q);
  }
  root.BridgeMathChoices=Object.freeze({render,assets,activity});
})(globalThis);
