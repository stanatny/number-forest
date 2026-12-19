/* The same small picture descriptions drive the question, its choices and
 * the optional worked examples. The picture renderer never sees a score. */
(function (root) {
  'use strict';
  const courses = root.BridgeCourses ||= [];
  const windowPane = (...pattern) => ({type:'pane',pattern});
  const patch = (...pattern) => ({type:'patch',pattern});
  const layers = (first,second) => ({type:'layers',first,second});
  const mirror = (axis,pattern,model=false) => ({type:'mirror',axis,pattern,model});
  const road = (...pattern) => ({type:'road',pattern});
  const turn = ends => ({type:'turn',ends});
  const lanterns = (...strings) => ({type:'lanterns',strings});
  const pips = count => ({type:'pips',count});
  const board = picture => ({kind:'challenge',...picture});
  const page = (title,text,picture) => ({title,text,board:board(picture)});
  const card = (label,challenge) => ({label,challenge});
  const dotCards = (...counts) => counts.map(n=>card('零一两三四五六七八九十'[n]+'个点',pips(n)));
  const shapes = {
    O:card('圆形',lanterns('O')), S:card('正方形',lanterns('S')), T:card('三角形',lanterns('T'))
  };
  const shapeCards = order => Array.from(order,ch=>shapes[ch]);
  function pick(skill,prompt,picture,cards,answer,explain) {
    return {skill,prompt,board:board(picture),options:cards.map(c=>c.label),
      challengeChoices:cards.map(c=>c.challenge),answer,explain};
  }
  function step(prompt,cards,index) {
    const choices = cards.map((c,i)=>({...c,id:'c'+i}));
    return {prompt,choices,answer:choices[index].id};
  }
  function build(skill,prompt,picture,explain,...steps) {
    const labels = steps.map(s=>s.choices.find(c=>c.id===s.answer).label);
    const options = steps[0].choices.map(c=>[c.label,...labels.slice(1)].join(' → '));
    return {skill,prompt,board:board(picture),options,answer:options.indexOf(labels.join(' → ')),
      explain,interaction:{kind:'steps',locale:'zh',steps}};
  }
  function lesson(order,title,goal,keywords,pages,questions,transfer) {
    courses.push({id:'bridge-ma-'+order,subject:'math',boardUnit:6,order,coverIndex:order,arithmetic:false,checkpoint:false,
      topic:'看图想一想',title,goal,keywords,cover:'assets/preschool/covers/pre-ma-'+order+'.webp',pages,questions,transfer});
  }

  // A pane reads from the top left. Dots are clear glass. A cutout in a
  // patch has no glass at all. Road tiles use compass points for their ends.
  const corners = [
    card('左上角',windowPane('X.','..')),card('右上角',windowPane('.X','..')),
    card('左下角',windowPane('..','X.')),card('右下角',windowPane('..','.X'))
  ];
  const bends = {
    leftDown:card('左边和下边',turn('WS')),leftUp:card('左边和上边',turn('WN')),
    upRight:card('上边和右边',turn('NE')),downRight:card('下边和右边',turn('SE')),
    across:card('左边和右边',turn('WE'))
  };
  lesson(19,'拼好森林花窗','找准每一格，想象叠起来、对折后和拐弯时，图案会怎样连起来。',
    ['图形','拼图','格子','透明叠图','对折','对称','镜像','空间推理','接通小路','管道'],[
    page('透过两片玻璃看','把两片玻璃的四个角对齐。左上角有圆，右下角有方块。叠在一起，两个图案都看得见。看，另外两格还是空的。',{...layers(['O.','..'],['..','.S']),result:['O.','.S']}),
    page('像合上一本书','把左边沿虚线折到右边。挨着虚线的三角形，落在右边靠近虚线的格子里。圆离虚线远，折过去也离得远。',mirror('vertical',['OT'],true)),
    page('手指沿着小路走','从星星出发，手指顺着小路走。路从左边进了方格，再从下边出去。看准两头，就知道这里该放哪块弯道了。',road('-a','.|'))
  ],[
    pick('逐格比对','哪扇小窗和这扇一模一样？先看上面，再对一对下面。',windowPane('OT','SO'),[
      card('方块在右下，三角在右上',windowPane('OT','OS')),card('方块在左下，三角在右上',windowPane('OT','SO')),
      card('方块在左下，三角在左上',windowPane('TO','SO'))
    ],1,'上面从左到右是圆和三角形，下面是方块和圆。四格都要对得上。'),
    pick('补齐缺口','花窗缺了三格。小拼片不能转，哪一块正好补满？',windowPane('OSO','T..','OS.'),[
      card('上面两格，下面靠右',patch('XX','.X')),card('上面两格，下面靠左',patch('XX','X.')),
      card('上面靠右，下面两格',patch('.X','XX'))
    ],0,'缺口上面有两格，下面只有右边一格。下面靠左的位置已经有方块了。'),
    pick('对齐叠图','两片玻璃上下左右对齐，叠在一起，会看见哪幅图？',layers(['.T','..'],['..','O.']),[
      card('两个都在上面',windowPane('OT','..')),card('圆在三角形正下方',windowPane('.T','.O')),
      card('圆在左下，三角在右上',windowPane('.T','O.'))
    ],2,'叠起来时图案留在自己的格子里。三角形还在右上角，圆还在左下角。'),
    build('逐层排查','把两片玻璃对齐叠好。先找两个图案碰在一起的格子，再找还是空的格子。',
      layers(['O.','.O'],['.S','.S']),'右下角既有圆又有方块。左下角在两片玻璃上都是空的，所以叠起来还是空的。',
      step('哪一格有两个图案？',corners,3),step('哪一格还是空的？',corners,2)),
    pick('沿竖线对折','把左边沿虚线折到右边。右边的图案该怎么排？',mirror('vertical',['STO']),[
      card('方块、三角、圆',windowPane('STO')),card('圆、三角、方块',windowPane('OTS')),
      card('圆、方块、三角',windowPane('OST'))
    ],1,'圆挨着虚线，翻过去还挨着虚线。方块离得最远，三角形留在中间。'),
    pick('两排一起翻','花窗有两排。把左边折到右边，右边会出现哪幅图？',mirror('vertical',['TO','S.']),[
      card('方块在右下，圆在左上',windowPane('OT','.S')),card('方块在左下，圆在右上',windowPane('TO','S.')),
      card('方块在右上，圆在左下',windowPane('.S','OT'))
    ],0,'左右对折，上面一排还在上面。圆贴着虚线，方块落到右下角。'),
    pick('换一条折线','这次沿横着的虚线，把上面折到下面。哪幅图能印在下半边？',mirror('horizontal',['O.','TS']),[
      card('圆在右下',windowPane('SV','.O')),card('圆在左上',windowPane('O.','VS')),
      card('圆在左下',windowPane('VS','O.'))
    ],2,'上下对折，左边还是左边。圆离虚线远，落到左下角。三角形和方块都挨着虚线。'),
    pick('看准两个路口','从星星走到花朵。哪一块路面放进问号格，不用转就能接通？',road('.|','-?'),[
      bends.leftDown,bends.leftUp,bends.across
    ],1,'小路从左边进问号格，花朵在上方，要从上边出去。选能接住左边和上边的弯道。'),
    pick('沿路数转弯','手指从星星走到花朵。每拐一次弯记一个点，要记几个点？',road('-a..','.b-a','...|'),
      dotCards(2,4,3),2,'先向下拐，再向右拐，最后向下拐。直走时不记点，一共记三个点。'),
    build('连通两处缺口','让星星和花朵之间的小路连起来。先补一号格，再补二号格。每一块都不能转。',
      road('..2-','..|.','--1.'),'一号格把左边的路接到上边。二号格接住下边来的路，再向右拐，就到花朵了。',
      step('一号格要接哪两边？',[bends.across,bends.leftDown,bends.leftUp],2),
      step('二号格要接哪两边？',[bends.downRight,bends.upRight,bends.leftDown],0))
  ],'在纸上画四个方格，对折再打开。在一侧点两滴颜料，请孩子先指一指，对折后另一侧哪里会有印子。合起来压一压，打开看看。');

  lesson(20,'破解花灯密码','看看图案怎样重复，点数怎样变化，再把两条线索合起来试一试。',
    ['规律','找规律','周期','递增','递减','隔位','双重规律','数列','图形数独','行列推理','逻辑推理'],[
    page('一小组，再一小组','松松挂起花灯。跟着绳结分组念，三角、圆，三角、圆。每组的开头一样，结尾也一样。',{...lanterns('TOTOTO'),group:2}),
    page('花灯上的点会变','从左往右看。两个点变成三个点，又变成四个点。每次多一个。试着用手挡住最后一盏，再猜一猜。',lanterns([2,3,4,5])),
    page('隔一盏看一盏','先只看圆灯，一、二、三，点在变多。再只看方灯，五、四、三，点在变少。两队灯各有自己的规律。',{...lanterns([1,5,2,4,3,3]),alternate:true,guide:true})
  ],[
    pick('接着重复','花灯按同样的顺序一组一组挂。最后一盏该挂什么图案？',lanterns('OSOSO?'),shapeCards('TOS'),2,
      '一圆一方是一组。最后已经挂了圆形，再挂正方形就凑成一组。'),
    pick('补中间一盏','每三盏灯排成一样的一组。中间的问号少了什么图案？',lanterns('STTS?T'),shapeCards('STO'),1,
      '第一组是方块、三角、三角。问号在第二组中间，和第一组中间一样，也是三角形。'),
    build('找一组的头和尾','每三盏灯为一组，每组顺序一样。先补一号灯，再补二号灯。',lanterns('TOS1O2'),
      '第一组从三角形开始，以正方形收尾。下一组也一样，一号是三角形，二号是正方形。',
      step('一号灯挂什么图案？',shapeCards('TOS'),0),step('二号灯挂什么图案？',shapeCards('OST'),1)),
    pick('看出每次多几个','灯上的点越来越多，每次多的一样多。下一盏有几个点？',lanterns([1,3,5,'?']),dotCards(6,7,8),1,
      '从一到三，多两个。从三到五，也多两个。五个点再添两个，就是七个点。'),
    pick('从两头查一查','从左往右，每次少的点一样多。问号灯上该有几个点？',lanterns([9,7,'?',3,1]),dotCards(5,4,6),0,
      '九个少两个是七个。七个再少两个是五个。五个少两个正好接上后面的三个。'),
    build('分开看两排','上排每次增加的点一样多，下排每次减少的点一样多。先补上排，再补下排。',lanterns([2,4,6,'1'],[6,5,4,'2']),
      '上排每次多两个，六后面接八。下排每次少一个，四后面接三。',
      step('上排缺几个点？',dotCards(7,6,8),2),step('下排缺几个点？',dotCards(3,2,5),0)),
    pick('隔位找同伴','圆灯一队，方灯一队。方灯每次少的点一样多。最后的方灯有几个点？',
      {...lanterns([1,8,2,6,3,'?']),alternate:true},dotCards(5,3,4),2,
      '先跳过圆灯。方灯从八个点变成六个点，少了两个。再少两个，还剩四个。'),
    build('两队交替变化','两队灯交替挂。圆灯每次添的点一样多，方灯每次减的点一样多。补上最后两盏灯。',
      {...lanterns([2,9,4,8,'1','2']),alternate:true},'圆灯是二、四、六，每次多两个。方灯是九、八、七，每次少一个。所以一号六个点，二号七个点。',
      step('一号圆灯有几个点？',dotCards(5,6,7),1),step('二号方灯有几个点？',dotCards(6,9,7),2)),
    pick('横看竖看','每一横排、每一竖排都要有圆形、方块和三角形。问号处少了哪一种？',windowPane('SOT','T?O','OTS'),shapeCards('STO'),0,
      '中间一横排已经有三角形和圆形，只缺方块。再看中间一竖排，也刚好缺方块。'),
    build('用一格推下一格','每一横排、每一竖排都要有三种不同的图案。先填一号格，再用它帮忙找二号格。',windowPane('O1T','S2.','TO.'),
      '第一横排缺方块，一号填方块。再看中间一竖排，上面是方块，下面是圆形，二号只能填三角形。',
      step('一号格放什么图案？',shapeCards('OST'),1),step('二号格放什么图案？',shapeCards('TOS'),0))
  ],'找两种瓶盖，轮流排成一串。在一种瓶盖上依次画一、二、三个点，另一种画六、五、四个点。请孩子接着排两个，说说自己先看了哪些瓶盖。');
})(globalThis);
