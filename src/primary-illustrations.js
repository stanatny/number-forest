/* Objects for counting, time and geometry are drawn directly from each card.
 * Use only generic topic labels for these observation tasks. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports)module.exports=api;
  root.PrimaryIllustrations=api;
})(globalThis,function(){
  'use strict';
  const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>';
  const place=(x,y,art,s=1,flip=false)=>group('translate('+x+' '+y+') scale('+(flip?-s:s)+' '+s+')',art);
  const paint=(fill,ink,w)=>' fill="'+fill+'"'+(ink?' stroke="'+ink+'" stroke-width="'+w+'"':'');
  const path=(d,fill,ink,w=2)=>'<path d="'+d+'"'+paint(fill,ink,w)+'/>';
  const line=(d,ink,w=2)=>path(d,'none',ink,w);
  const oval=(x,y,rx,ry,fill,ink,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+paint(fill,ink,w)+'/>';
  const disk=(x,y,r,c,ink,w)=>oval(x,y,r,r,c,ink,w);
  const box=(x,y,width,height,r,fill,ink,w=2)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+r+'"'+paint(fill,ink,w)+'/>';
  function svg(width,height,art,label,maxWidth,maxHeight) {
    return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+label+'" width="100%" viewBox="0 0 '+width+' '+height+
      '" style="display:block;margin:auto;max-width:'+maxWidth+'px;max-height:'+maxHeight+'px" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>';
  }
  function counters({a,b=0}) {
    if (![a,b].every(n=>Number.isInteger(n)&&n>=0&&n<=10)) return '';
    const width=50*Math.max(1,a,b)+4;
    function row(n,y,col,shadow) {
      return times(n,i=>place(27+i*50,y,
        disk(0,1,20,shadow)+disk(0,-2,19,col)+line('M-13 -7Q-10 -15 0 -16','#fff9ca',2.4)));
    }
    return svg(width,b?103:52,row(a,26,'#41a578','#277452')+row(b,77,'#ffd34c','#c58d24'),
      '圆片图',width,104);
  }
  function clock({h,m}) {
    if(!Number.isInteger(h)||h<0||h>12||!Number.isInteger(m)||m<0||m>59)return '';
    const face=disk(0,3,117,'#234f61')+disk(0,0,117,'#4a9490')+disk(0,0,109,'#fffdf2','#225861',2.5)+
      times(60,i=>group('rotate('+i*6+')',line(i%5?'M0 -103v3':'M0 -104v7',i%5?'#b4b8a9':'#32495c',i%5?1.5:3.5)))+
      times(12,i=>group('rotate('+i*30+') translate(0 -81) rotate('+(-i*30)+')',
        '<text x="0" y="7" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="21" fill="#263e51">'+(i||12)+'</text>'));
    const hands=h?group('rotate('+(30*(h%12)+m/2)+')',path('M-5 5L-5 -44 0 -54 5 -44 5 5Z','#243e5b'))+
      group('rotate('+m*6+')',path('M-2.8 4L-2.8 -63 0 -70 2.8 -63 2.8 4Z','#c75037'))+disk(0,0,6,'#e9b950','#243e5b',2.5):'';
    return svg(246,246,place(123,122,face+hands),'钟面',224,224);
  }
  function solids({items}) {
    if(!Array.isArray(items)||!items.length||items.length>8||items.some(i=>!Number.isInteger(i)||i<0||i>3))return '';
    const cube=path('M-34 -18L-12 -32H34L12 -18Z','#f7ce7d','#9b6937')+
      path('M12 -18L34 -32V14L12 28Z','#cb8144','#9b6937')+
      path('M-34 -18H12V28H-34Z','#eca554','#9b6937');
    const brick=path('M-42 -10L-23 -23H42L23 -10Z','#a9d9ea','#36658e')+
      path('M23 -10L42 -23V9L23 22Z','#4a88ac','#36658e')+
      path('M-42 -10H23V22H-42Z','#73b4d1','#36658e');
    const can=path('M-25 -22V21C-25 35 25 35 25 21V-22Z','#60bfa4','#296e68')+
      path('M13 -20V29Q25 26 24 21V-22Z','#39977e')+line('M-14 -13V23','#8ed9be',5)+
      oval(0,-22,25,10,'#a1dec1','#296e68');
    const ball=disk(0,0,31,'#bb554f','#923a3e')+disk(-4,-4,26,'#ee7760')+
      oval(-9,-11,15,13,'#fa9275')+line('M-19 -12Q-15 -19 -10 -20','#ffe1b9',4);
    const models=[cube,brick,can,ball];
    const art=items.map((kind,i)=>place(i*95+48,39,oval(1,29,32,5,'#e2ddcb')+models[kind])).join('');
    return svg(items.length*95,80,art,'立体图形',Math.min(610,items.length*148),132);
  }

  // Bundles use the same ten distinct rods as the units, without printing a total.
  function tens({t,u}) {
    if(!Number.isInteger(t)||!Number.isInteger(u)||t<0||u<0||u>9||t>10||10*t+u>100)return '';
    const cols=Math.min(5,t),rows=t>5?2:1,space=96;
    const width=cols*space+(u||!t?132:0),height=rows*112;
    const stick=box(-3,0,6,88,2,'#f5ae47','#95542a',1.5)+line('M-1 4V81','#ffdf85',1.8);
    const band=box(-43,35,86,18,5,'#247e82','#184e56')+line('M-39 39H39','#70c6b7',3)+
      path('M0 44Q-27 20 -23 42Q-22 55 0 44Q23 57 23 41Q23 21 0 44Z','#4aa695','#184e56')+
      disk(0,44,6,'#6ec4ac','#184e56');
    const bundle=times(10,i=>place(-36+i*8,0,stick))+band;
    const groups=times(t,i=>place(i%5*space+48,12+112*Math.floor(i/5),bundle));
    const units=u?place(cols*space+66,height/2-44,
      box(-61,-9,122,106,11,'#fff6d9','#ddcba5')+times(u,i=>place((i-(u-1)/2)*13,0,stick))):'';
    return svg(width,height,groups+units,'小棒图',Math.min(width*1.5,650),252);
  }
  function shapes({items}) {
    const colour='#5eb59a',ink='#225e51';
    const drawings={
      '圆':disk(0,0,30,colour,ink,3),
      '正方形':box(-29,-29,58,58,0,colour,ink,3),
      '长方形':box(-37,-21,74,42,0,colour,ink,3),
      '三角形':path('M0 -33L35 28H-35Z',colour,ink,3),
      '平行四边形':path('M-15 -23H38L15 23H-38Z',colour,ink,3),
      '？':line('M-15 -16C-14 -34 17 -36 16 -16C15 -3 0 -7 0 8','#aa572b',9)+disk(0,25,5.5,'#aa572b')
    };
    if(!Array.isArray(items)||!items.length||items.length>8||
       items.some(k=>typeof k!=='string'||!Object.hasOwn(drawings,k)))return '';
    return svg(items.length*94,80,items.map((k,i)=>place(47+i*94,40,drawings[k])).join(''),
      '平面图形',Math.min(650,items.length*126),122);
  }
  // Only the information printed on tokens and category labels is part of the material.
  const label=(x,y,size,value,ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+ink+
    '" font-family="Arial, PingFang SC, sans-serif" font-weight="700" font-size="'+size+'">'+value+'</text>';
  function coins({items}) {
    if(!Array.isArray(items)||!items.length||items.length>5||
      items.some(n=>typeof n!=='string'||!/^(?:[125]0?元|[125]角)$/.test(n)))return '';
    const art=items.map((n,i)=>{
      const [edge,body,face,ink]=n.endsWith('元')?['#996025','#ffc353','#ffe69a','#673714']:
        ['#285879','#9fcada','#e8f9ff','#183f60'];
      const coin=disk(0,3,47,edge)+disk(0,-1,46,body,edge,2)+disk(0,-1,38,face,edge,1.6)+
        times(20,k=>group('rotate('+18*k+')',line('M0 -41v-2',edge,2)))+
        line('M-23 -31Q-17 -37 -9 -38','#fff7dc',3)+label(0,10,n.length===3?30:36,n,ink);
      return place(i*104+52,50,coin);
    }).join('');
    return svg(items.length*104,104,art,'教学代币',Math.min(620,items.length*126),126);
  }
  function chart({rows}) {
    if(!Array.isArray(rows)||!rows.length||rows.length>4||rows.some(row=>!Array.isArray(row)||row.length!==2||
      typeof row[0]!=='string'||!/^[\u3400-\u9fff]{1,3}$/.test(row[0])||!Number.isInteger(row[1])||row[1]<0||row[1]>10))return '';
    const size=Math.max(5,...rows.map(row=>row[1])),start=36*Math.max(...rows.map(row=>row[0].length))+34;
    const width=start+size*41+14;
    const colour=[['#47ac84','#22684f'],['#ffae49','#9e581c'],['#61acce','#285c78'],['#cd7b89','#973e56']];
    const lines=rows.map(([key,n],i)=>{
      const [body,edge]=key==='红队'?['#de6756','#953833']:key==='蓝队'?colour[2]:colour[i];
      return place(0,60*i,box(1,2,width-2,56,12,'#fffdf2','#ccd6bc',1.5)+
        label((start-6)/2,41,33,key,'#314c43')+line('M'+(start-7)+' 10v40','#ced7ba',2)+
        times(n,j=>place(start+j*41+21,30,disk(0,0,16,body,edge,2.5)+line('M-9 -6Q-6 -11 -1 -11','#fffad9',3))));
    }).join('');
    return svg(width,rows.length*60,lines,'分类点图',Math.min(610,width+64),260);
  }

  // Small reusable motifs, kept in the same coordinate system as each child's actions.
  const hair='#503635',skin='#ffcd98',warm='#8d503a',navy='#304764';
  const teal=['#247e82','#58aea3','#175c69'], yellow=['#efa634','#ffcf51','#ac5c27'], red=['#e35e42','#f58258','#ac4032'];
  function face(x,y,ponytail=false,flip=false,tilt=0) {
    const style=ponytail?
      path('M-28 -13Q-53 -26 -55 3Q-54 14 -65 24Q-36 29 -31 2Z',hair)+disk(-33,-7,8,'#d75045')+
      path('M-31 27C-54 1 -39 -45 -2 -45C25 -44 36 -24 35 -5Z',hair):
      path('M-32 23Q-42 14 -42 -8L-50 -8Q-46 -20 -34 -28L-44 -34Q-26 -41 -19 -41L-22 -47Q4 -45 18 -39Q37 -31 39 -9Z',hair);
    const eyes=disk(0,-1,4.2,hair)+disk(24,-2,4,hair)+disk(-1,-2,1.3,'#fff')+disk(23,-3,1.2,'#fff')+
      line('M-5 -12Q0 -15 4 -13M18 -14Q21 -16 26 -15',hair,2.1)+
      oval(-7,9,8,5,'#f39775')+oval(29,8,5,4,'#f39775')+line('M13 3l2 3 -3 1','#da8960',1.6)+
      path('M6 13Q14 16 22 11Q17 24 8 17Z','#923e38');
    const fringe=ponytail?path('M-32 1Q-45 -42 -2 -42Q27 -44 35 -10Q10 -10 2 -30Q-4 -11 -19 -9L-24 1Z',hair):
      path('M-32 1Q-46 -45 0 -43Q24 -42 36 -17L16 -23L19 -17Q5 -18 -6 -25Q-10 -14 -19 -11L-24 4Z',hair);
    return place(x,y,group('rotate('+tilt+')',style+
      path('M-30 -9Q-29 -35 3 -35Q33 -33 35 -4L36 11Q34 30 11 32Q-17 36 -29 15Z',skin,warm,1.7)+
      fringe+line('M-29 -25Q-19 -35 -6 -34M-23 -21l8 -4','#785248',3)+
      disk(-25,7,8,skin,warm,1.5)+line('M-28 7Q-24 2 -22 9','#d6835b')+eyes),1,flip);
  }
  function coat(x,y,colour,flip=false,pack=false) {
    const [body,light,dark]=colour;
    return place(x,y,(pack?box(-47,-14,26,63,10,'#435b78','#273f61')+box(-48,11,16,30,6,'#587493','#273f61'):'')+
      path('M-29 4Q-24 -17 -7 -17H9Q29 -14 30 10L33 55Q5 64 -33 55Z',body,dark)+
      path('M-8 -16Q6 -19 12 -14L16 57H-1Z',light)+
      path('M-18 -17L-4 -6 5 -12 16 -4 24 -15L14 -20Z','#fff2cc',dark,1.5)+
      line('M8 -7L11 53',dark,1.8)+line('M-22 33h15M19 32h8',dark,3)+
      (pack?line('M-22 -12Q-9 -4 -17 41','#405b79',8):''),1,flip);
  }
  const arm=(d,x,y,colour)=>line(d,colour[2],21)+line(d,colour[1],17)+disk(x,y,10,skin,warm,1.6);
  function legs(x,y,colour,flip=false) {
    const foot=box(-12,-6,33,15,7,colour[0],colour[2])+box(-13,3,36,6,2,'#fff8dd',colour[2],1.5)+
      line('M0 -4l3 4M6 -4l3 4','#fff',1.7);
    return place(x,y,line('M-13 -12L-20 51M14 -12L24 51',navy,23)+
      line('M-21 42l2 -10M23 41l-2 -10','#47668b',18)+place(-21,52,foot)+place(24,52,foot),1,flip);
  }
  function branch(x,y,s,flip=false){
    const leaf=path('M0 0Q6 -19 23 -15Q19 2 0 0','#538957')+line('M0 0L15 -10','#b4c572',1.2);
    return place(x,y,line('M0 9Q-3 -18 7 -45','#528256',3)+place(2,-20,leaf)+place(5,-37,leaf,.72)+place(0,-10,leaf,.91,true)+place(4,-30,leaf,.73,true),s,flip);
  }
  function cloud(x,y,s) {
    return place(x,y,path('M0 0Q5 -17 27 -15C27 -41 70 -50 77 -25Q100 -37 110 -13Q132 -18 144 0Z','#fffbee'),s);
  }
  function tree(x,y,s,leaves) {
    const [shade,body,light]=leaves;
    return place(x,y,path('M-13 2Q-2 -27 -11 -112L9 -112Q4 -49 17 2Z','#85563b')+
      line('M0 -51L33 -87M0 -38L-38 -85','#85563b',7)+
      path('M-4 -68Q-46 -44 -62 -77Q-78 -94 -56 -113Q-61 -145 -33 -146Q-5 -187 27 -147Q63 -149 58 -112Q81 -84 54 -75Q46 -49 -4 -68Z',shade)+
      path('M-59 -85Q-67 -104 -50 -112Q-57 -145 -27 -143Q-4 -177 25 -143Q50 -143 52 -119Q39 -92 16 -103Q-1 -73 -30 -90Q-44 -77 -59 -85Z',body)+
      path('M-43 -115Q-53 -143 -26 -140Q-2 -173 21 -140Q-9 -145 -13 -127Q-24 -131 -43 -115',light)+
      times(14,i=>place((i*37)%88-43,(i*19)%43-123,path('M0 0Q2 -9 9 -7Q8 -1 0 0',i%2?shade:light),.85,i%3===1)),s);
  }
  const greens=['#4b875e','#83b35a','#bad363'],autumn=['#bd6237','#ef9441','#f8c85e'];
  function meadow(y,count=24) {
    return times(count,i=>{
      const x=(133*i+18)%720;
      return place(x,y+((i*17)%30),line('M-7 -3L-1 0M-1 0L4 -8M-1 1L7 -1',i%3?'#78a557':'#d7da72',2.7),.85+i%3*.1);
    });
  }

  const flight=(x,y)=>place(x,y,line('M0 1Q10 -4 16 6Q21 -4 31 -3M36 -14Q42 -17 48 -9Q51 -16 61 -15','#596884',3));
  function school(x,y,s) {
    const window=box(-11,-13,22,25,2,'#779fa8','#fff2cb',3)+line('M-7 0H7M0 -11V10','#fff1c7',2);
    const wing=box(-132,-94,264,92,2,'#f2b775')+box(-140,-104,280,16,3,'#b9563f')+
      times(2,j=>times(8,i=>place(-112+i*32,-63+j*37,window)));
    const tower=box(-44,-117,88,115,1,'#ffdb97')+path('M-55 -111L0 -159L55 -111Z','#ad513d')+
      path('M-42 -114L0 -150L42 -114Z','#eb7051')+
      disk(0,-95,14,'#fff9d5','#ab7548',3)+line('M0 -86V-95L-5 -90','#624b44',2)+
      box(-32,-70,64,13,3,'#dd8a52')+path('M-28 -3V-33Q0 -69 28 -33V-3Z','#789b99','#fff3d6',3)+
      line('M0 -46V-4M-21 -22H21','#fff2cd',2)+line('M0 -155V-192','#a25a43',3)+
      path('M1 -192C22 -207 27 -181 51 -193V-167C31 -155 18 -180 1 -166Z','#dc5440');
    return place(x,y,wing+tower+box(-138,-7,276,7,1,'#d79961'),s);
  }
  const hills=path('M-5 155Q135 64 265 152Q357 66 475 142Q616 52 728 113V252H-5Z','#a8cbac')+
    path('M-4 171Q100 103 230 176Q413 103 531 164Q602 134 729 170V242H-4Z','#88b491');
  function hedge(y,c) {
    return times(18,i=>oval(i*43,y+(i*17)%16,34,15+i%4*5,c))+box(0,y+9,720,34,1,c);
  }
  function field() {
    const court=box(0,192,720,198,1,'#e29e6a')+
      path('M-3 204H653C810 250 400 274 -3 289Z','#9abe75')+
      line('M0 204H621C810 242 431 269 -5 288M0 306C418 284 875 251 647 205H733M-10 344Q560 295 737 252M436 396L739 315','#fff6d6',4)+
      line('M27 214L278 214L195 245L-10 251','#f5f1bb',2.5);
    const hoop=line('M0 0v-80h16','#436479',7)+box(-9,-104,64,45,2,'#fcf5d3','#4d7280',3)+
      box(10,-90,25,19,1,'none','#c96b4a',3)+path('M6 -69L14 -40H32L40 -69Z','none','#fffdee',2.4)+
      line('M8 -63l27 13M37 -63L11 -50M4 -69h37','#fffdee',2)+oval(23,-70,20,4,'none','#cb522f',4);
    return court+place(594,230,hoop,1.15);
  }
  function sunrise(finish) {
    const scarf=path('M395 289Q406 276 422 284Q469 273 488 299L466 314Q455 302 437 310Q427 334 456 338Q485 347 527 322L540 343Q488 377 445 363Q390 349 411 310Z','#df3930','#a13428',2.5)+
      path('M422 284Q466 276 477 303L466 314Q451 299 437 310Z','#b52928')+
      line('M403 304Q425 323 413 334M423 350Q463 375 519 344','#f96d43',4)+
      line('M515 331L528 348M508 335L520 353M474 290L454 305M468 286L450 302','#ffd6a2',4)+
      times(6,i=>line('M'+(528+i*2)+' '+(324+i*4)+'l10 -5M'+(470+i*3)+' '+(311-i*2)+'l5 9','#ce382a',3));
    const child=oval(326,344,100,10,'#be7a4d')+
      line('M303 232L356 270L326 334M294 235L267 287L275 334',navy,26)+
      line('M312 250L343 271L335 294M285 264L273 285L277 318','#486783',7)+
      times(2,i=>place(270+i*52,336,path('M-9 5V-8Q-1 -5 9 -9L28 -4Q39 -1 36 8H-6Z','#f8edcf',navy)+
      line('M-9 3H35M9 -4l4 -5M17 -2l4 -5',teal[0],3)))+
      arm('M354 211Q382 240 362 265',360,269,teal)+
      group('translate(339 194) rotate(42)',coat(0,0,teal,false,true))+
      face(368,162,false,false,33)+
      arm('M324 205Q336 260 410 288',410,288,teal);
    const ball=disk(0,0,25,'#f8e8bb','#a85c3f')+
      path('M0 -13L12 -4 7 9H-7L-12 -4Z M-20 -14L-12 -19 -12 -23Q-21 -18 -22 -11Z M20 -14L12 -19 12 -23Q21 -18 22 -11Z M-23 4L-17 9 -17 16Q-25 8 -23 4Z M23 4L17 9 17 16Q25 8 23 4Z M-6 24V20H6V24Z',navy)+
      line('M-12 -17L0 -12 12 -17M-19 11L-11 -3M19 11L11 -3M-7 9L0 21 7 9',navy,1.5);
    return box(0,0,720,390,0,finish)+disk(500,116,59,'#fff2a7')+disk(500,116,47,'#fffbe1')+
      cloud(42,59,.86)+cloud(545,64,1.1)+flight(288,64)+hills+school(205,198,.88)+hedge(187,'#709e5a')+
      tree(96,217,.82,autumn)+tree(20,220,1.6,greens)+tree(685,210,1.5,autumn)+field()+
      line('M207 333L248 331M455 376L504 374M529 307L558 304','#f1b482',6)+
      oval(136,338,28,5,'#b6774e')+place(140,314,ball)+scarf+child+
      path('M0 357Q110 392 261 395H0ZM720 343Q635 388 552 394H720Z','#97b455')+
      branch(33,376,1.18)+branch(691,369,1.36,true)+branch(654,398,.95,true);
  }

  function bench(x,y,s) {
    return place(x,y,line('M9 0L14 -35H99L103 0M18 -19V-58M94 -19V-58','#416560',6)+
      times(2,i=>box(0,-55+13*i,112,11,2,'#e39a4f','#ae6b35',1.5))+box(-7,-26,126,9,3,'#cb7436'),s);
  }
  function wateringCan(x,y,s,colour,flip=false) {
    const [body,light,dark]=colour;
    const can=path('M18 -9L62 -27 65 -21 23 15Z',body,dark,2)+
      path('M60 -28Q72 -37 74 -34L82 -19 65 -20Z',light,dark)+
      line('M-14 -5C-53 -17 -43 18 -16 12M-11 -15C-12 -37 19 -39 23 -14',dark,7)+
      box(-22,-17,51,38,8,body,dark)+box(-25,-20,55,7,3,light,dark,1.5)+
      path('M-17 16V-7Q-16 -12 -7 -11V16Z',light)+
      line('M4 -6L9 -2 16 -7M7 2L13 6 18 0','#fff2c2',3);
    return place(x,y,group('rotate(24)',can),s,flip);
  }
  function garden(finish) {
    const sky=box(0,0,720,390,0,finish)+disk(493,55,34,'#fff5b9')+cloud(37,65,1.25)+cloud(496,98,.84)+hills+
      hedge(163,'#6ca467')+box(0,191,720,199,0,'#aed175')+
      path('M0 188Q140 199 451 180Q537 172 709 187Q403 200 361 216Q219 247 0 239Z','#f7d899')+
      tree(42,205,1.7,greens)+tree(665,211,1.4,greens)+tree(432,172,.44,greens)+bench(63,209,.84)+bench(575,213,.9)+
      flight(313,43)+meadow(244)+meadow(350,31);
    const sapling=oval(362,325,67,13,'#87aa53')+oval(361,318,53,12,'#a3733d')+
      oval(361,318,37,9,'#765239')+
      line('M360 311Q347 229 369 146M359 267L338 212 316 194M360 223L397 190','#805033',8)+
      line('M363 166L353 222M358 302L355 273','#bb8647',2.5)+
      [ [356,204,-69,'#57a651'],[363,177,27,'#7cbe53'],[367,151,-23,'#9cca50'],
        [337,214,-62,'#91c75c'],[399,193,64,'#58a54e'],[397,195,4,'#33936a'],
        [323,203,-97,'#468a49'],[360,254,49,'#70b850'],[363,171,-64,'#42955c'] ]
      .map(([x,y,r,c])=>group('translate('+x+' '+y+') rotate('+r+')',path('M0 0Q-26 -16 0 -51Q24 -19 0 0',c,'#468347',1.7)+
        line('M0 0V-35M0 -15l-6 -7M0 -25l5 -6','#d8e378',1.7))).join('');
    function helper(x,flip,colour,canColour,pony) {
      return place(x,0,oval(0,329,54,9,'#7ca459')+legs(0,265,colour)+
        arm('M19 216L44 248',50,246,colour)+coat(0,208,colour)+face(3,157,pony,false,12)+
        wateringCan(51,257,.92,canColour)+arm('M-19 215Q-9 258 63 230',63,230,colour),1,flip);
    }
    const spray=times(3,i=>line('M'+(i*3)+' 0q'+(10+i*7)+' 9 '+(12+i*7)+' 32','#e6fbff',4)+
      line('M'+(12+i*7)+' 39l2 5','#5aafc4',4));
    return sky+sapling+helper(184,false,yellow,teal,true)+helper(536,true,teal,red,false)+
      place(307,268,spray)+place(413,268,spray,1,true)+
      times(9,i=>place(35+i*83,340+i%3*19,disk(0,0,7,i%2?'#f9f1c9':'#ffb051')+disk(0,0,3.2,'#e99d3f')))+
      branch(14,388,1.34)+branch(703,391,1.5,true);
  }

  function rain(finish) {
    function fence(x,flip) {
      const bars=times(7,i=>line('M'+(7+i*21)+' 132v72','#36617b',6)+disk(7+i*21,130,4,'#fcd283'))+
        line('M0 150H147M0 185H147','#305a76',7);
      const pillar=box(128,99,46,122,1,'#ca8964','#8a6460')+
        times(6,i=>line('M129 '+(110+i*19)+'h43m-'+(i%2?30:14)+' 0v18','#ebbc7e',2.5))+
        box(125,202,53,19,3,'#96665c')+box(122,91,58,15,3,'#865f5d')+
        box(133,86,36,6,3,'#466478')+disk(151,71,15,'#fff4cf','#557486',3);
      return place(x,0,bars+pillar,1,flip);
    }
    const sky=box(0,0,720,390,0,finish)+hills+school(245,184,.78)+hedge(182,'#5d977f')+
      tree(41,215,1.25,['#316e65','#53967e','#7eba89'])+tree(681,218,1.45,greens)+
      box(0,194,720,196,0,'#86acbb')+path('M215 194L38 390H699L478 194Z','#aec7c7')+
      fence(0,false)+fence(720,true)+
      times(14,i=>oval((i*147+43)%720,245+((i*37)%141),24+i*2,5+i%4,'#709cae'))+
      times(11,i=>place((i*117+31)%720,251+((i*27)%136),
        oval(0,0,17,4,'none','#deebd8')+line('M-5 -3l-1 -6M4 -4l4 -8','#edf7ed',2.5)));
    const drops=times(148,i=>{
      const y=(i*39+13*Math.floor(i/7))%365, x=(107*i+11)%727;
      return (y>95 && x>173 && x<533)?'':line('M'+x+' '+y+'l-7 14',i%2?'#e3f2ef':'#c6e0e4',2.2);
    });
    const umbrella=path('M167 131Q204 31 365 31Q523 31 563 131Q510 109 470 128Q421 110 365 128Q307 111 260 130Q221 111 167 131Z','#d57827','#974929',3)+
      box(359,17,12,32,6,'#654435')+
      path('M167 131C182 73 250 26 365 30C465 27 546 74 563 131Q511 108 470 132Q416 104 365 134Q313 105 260 132Q215 107 167 131Z','#ffb52d','#a95629',3)+
      path('M260 130Q274 48 365 30Q456 51 470 130Q416 104 365 134Q313 105 260 130Z','#ffda54','#cf802d',2.8)+
      path('M365 31Q402 74 365 134Q315 106 261 129Q285 42 365 31Z','#ffe47c')+
      line('M365 34V132','#c97e2a',2.5)+line('M218 86Q246 61 277 56M284 53L296 50','#fff3a8',6)+
      times(5,i=>disk(168+i*98.5,132,4,'#a65b37'));
    const pair=oval(289,337,68,10,'#7193a1')+oval(444,347,64,9,'#7193a1')+
      line('M365 82V244C365 269 338 269 338 248','#5b3c31',9)+line('M365 90V236','#88533b',4)+
      legs(282,273,yellow)+coat(282,217,teal,false,true)+arm('M259 224Q234 245 248 268',250,272,teal)+
      arm('M305 225Q341 231 364 201',365,196,teal)+face(292,176,false,false,-5)+
      legs(448,283,red,true)+coat(448,227,red,true,true)+face(440,184,true,true,6)+
      arm('M471 231Q486 246 470 271',469,273,red)+arm('M428 230Q411 252 395 229',392,225,red);
    return sky+drops+pair+umbrella+branch(20,394,1.29)+branch(697,395,1.48,true);
  }

  function sunset(finish) {
    const bridge=place(440,166,path('M0 0V-14Q76 -47 143 -46Q202 -48 299 -15V0H273Q263 -34 223 0H202C193 -47 100 -48 86 0H65Q31 -32 22 0Z','#8e7371')+
      line('M0 -16Q146 -79 299 -17M0 -30Q146 -92 299 -30','#5d5462',4)+
      times(11,i=>line('M'+(i*30)+' '+(-30-1.25*(100-(10-i*2)**2)/4)+'v14','#5d5462',4)));
    const sky=box(0,0,720,390,0,finish)+
      path('M0 59Q24 37 57 48Q111 45 175 62ZM425 72Q454 56 479 66Q513 57 554 73Z M638 36Q657 17 700 20Q716 17 728 21V35Z','#ffcf91')+
      disk(188,127,52,'#ffbf67')+disk(188,127,43,'#fff6be')+flight(360,58)+flight(287,83)+
      path('M-5 108Q79 116 155 147Q291 117 390 143Q487 91 573 122Q656 101 730 63V200H-5Z','#ac7370')+
      hedge(157,'#745768')+bridge;
    const river=box(0,165,720,139,0,'#709eb2')+
      path('M0 205Q113 232 303 218Q557 210 723 187V268H0Z','#568fa7')+
      times(26,i=>oval((i*143+29)%724,171+(i*19)%80,6+(i*7)%40,i%3+1,'#9ec7ce'))+
      times(10,i=>oval(186+(i%3-1)*11,169+i*9,34+i%3*9-i*2.6,3,i%2?'#ffd786':'#ffb45b'))+
      path('M-5 221Q185 297 401 265Q613 237 725 182V398H-5Z','#748552')+
      path('M-5 248Q243 306 416 281Q632 248 730 210V393H-5Z','#e1a667')+
      path('M-5 320Q188 361 302 360Q502 360 725 286V397H-5Z','#f3c783')+
      line('M9 279l127 26M192 309l24 4M500 293l49 -6M581 275l82 -21M400 380l60 -9','#f1bf7a',4);
    const bin=place(442,243,oval(0,85,62,10,'#a87252')+
      path('M-47 0L-39 78Q0 96 39 78L47 0Z',teal[2],'#204d56',3)+
      path('M-43 4L-37 65Q-17 83 12 77L26 6Z',teal[0])+
      line('M-31 21l4 42',teal[1],6)+oval(0,2,49,16,'#559986','#285961',3)+oval(0,1,41,10,'#213c43')+
      path('M-14 39H14L11 66H-11Z M-17 31H17V36H-17Z M-5 26H5V31H-5Z','#fff3c6')+
      line('M-6 45L-5 60M5 45L4 60',teal[0],2.5));
    const child=oval(303,335,61,10,'#b58155')+legs(300,271,teal)+
      coat(300,215,yellow,false,true)+arm('M278 222Q251 248 265 265',267,267,yellow)+
      face(312,171,true,false,8)+arm('M322 220Q366 227 414 183',418,183,yellow)+
      path('M426 205L434 198 442 201 450 195 460 204 457 217 445 223 430 216Z','#fffbdb','#886e67',2.3)+
      line('M432 206L444 210L451 200M437 215L444 210L451 218','#ceaa7b',2.2)+
      line('M436 183l3 8M448 177l-1 9','#fff7cc',3);
    const rushes=times(4,i=>place(i*17,0,line('M0 0Q3 -39 -6 -57','#466d52',4)+
      line('M-6 -53l-3 -17','#88452e',7)+
      path('M0 2Q-24 -12 -20 -31Q-8 -24 0 2Q3 -37 17 -43Q15 -13 0 2','#567646'),.9+i%3*.24));
    return sky+river+tree(683,247,1.6,autumn)+
      place(53,263,rushes,.89)+place(564,263,rushes,.69,true)+child+bin+
      path('M0 342Q95 393 268 390H0ZM720 324Q650 380 485 390H720Z','#60804e')+
      place(14,380,rushes,1.42)+branch(105,386,1.07,true)+branch(712,359,1.7,true)+branch(635,386,1.3);
  }

  function willow(x,y,scale=1) {
    const trunk=path('M-32 2Q-6 -17 -15 -106Q-18 -148 -62 -165Q-32 -167 -7 -143Q-7 -192 36 -221Q7 -186 9 -144Q57 -201 105 -182Q31 -171 18 -119Q3 -16 39 3Z','#8e613d')+
      line('M-9 -10Q4 -43 -5 -112M9 -58Q5 -151 45 -165','#c89252',5);
    const curtain=times(12,i=>{
      const length=4+i*13%5;
      return place(-91+i*18,-202+(i%3)*5,
        line('M0 0q-6 42 35 '+(length*16+2),'#548c51',2.6)+
        times(length,j=>place(33*((j+1)/length)**2,16*j+7,
          path('M0 0Q16 0 17 22Q6 21 0 0',i%2?'#6da945':'#8cb843')+path('M0 0Q-9 3 -4 21Q4 13 0 0','#417f47'))));
    });
    return place(x,y,trunk+curtain+
      times(8,i=>oval(-85+i*26,-191-(i%3)*8,41,31,'#81bc58'))+
      times(6,i=>oval(-59+i*25,-209-(i%2)*9,42,26,'#abc946'))+
      times(7,i=>place(i*27-76,-221+(13*i)%20,path('M0 0Q7 -11 19 -6Q12 5 0 0','#d5e97e'))),scale);
  }

  function kite(finish) {
    const grass=path('M0 185Q155 155 394 194Q638 234 720 186V390H0Z','#bed671')+
      path('M0 239Q199 288 394 235T720 228V390H0Z','#9cca72')+meadow(262)+meadow(343)+
      path('M0 328Q220 375 366 364Q582 347 720 293V390H0Z','#7fb153')+
      times(22,i=>place(i*37,349+(i*23)%44,
        times(5,j=>group('rotate('+j*72+')',oval(0,-5,3.7,4.7,i%3?'#fff8d5':'#ed8974')))+disk(0,0,3.5,'#edac38')));
    const breeze=place(199,65,
      line('M0 0H126C151 0 153 -24 137 -24Q124 -24 125 -13M61 13H194Q232 12 233 -19M106 26H185C204 26 203 45 189 45Q182 45 180 39','#fff7df',4)+
      times(4,i=>group('translate('+(i*61+15)+' '+(i%2?41:-15)+') rotate('+(i*109)+')',
        path('M-12 0Q-2 -14 13 0Q7 12 -12 0','#80b436','#608f3c',1.5)+line('M-14 0H5','#f8e886'))));
    const backdrop=box(0,0,720,390,0,finish)+cloud(400,116,.74)+cloud(653,71,.9)+hills+
      tree(486,204,.42,greens)+tree(709,204,.62,greens)+hedge(191,'#81b561')+grass+willow(54,251,1.1)+breeze;
    const tail=line('M550 137C539 199 663 150 626 229Q608 260 652 267','#a85234',3)+
      [[568,172,25],[618,182,32],[633,207,100],[621,238,95],[645,265,16]].map(([x,y,r],i)=>
        group('translate('+x+' '+y+') rotate('+r+')',path('M-10 -12L0 -1 10 -12V12L0 2 -10 12Z',i%2?'#ffbc36':'#fa694e','#aa4d2b',1.9))).join('');
    const sail=group('translate(566 72) rotate(14)',
      path('M0 -52L65 0 0 79 -65 0Z','#ffcd49','#993d30',3)+
      path('M0 -50L62 0H0ZM-62 0H0V76Z','#f36546')+
      path('M64 0L0 78 11 33Z','#ed9a2d')+
      line('M-64 0H64M0 -50V76','#993d30',2.5)+
      path('M0 -21L20 0 0 24 -20 0Z','#fff7cb','#993d30')+
      path('M0 -13L12 0 0 14 -12 0Z','#3f978e'));
    const feet=line('M272 271L236 316 195 299M291 268L325 289 340 336',navy,24)+
      line('M261 275L236 308 216 300M291 262L330 284 344 310','#4d7290',5)+
      group('translate(191 300) rotate(109)',shoe())+place(342,335,shoe());
    function shoe(){
      return box(-13,-8,39,17,7,'#217877','#215e57')+box(-14,3,43,7,3,'#fff8db','#215e57')+line('M5 -7l3 4M12 -7l3 4','#fff',2);
    }
    const child=oval(278,345,112,9,'#7aad57')+feet+arm('M257 216L227 240 187 226',181,224,yellow)+
      group('translate(288 218) rotate(11)',coat(0,0,yellow))+
      face(294,177,true,false,-15)+arm('M307 228Q342 246 372 193',376,190,yellow);
    const thread='M374 167Q515 159 566 72';
    const reel=line(thread,'#fff8df',5)+line(thread,'#704039',2.7)+
      place(376,174,box(-4,-10,8,34,4,'#955133')+
        disk(0,0,20,'#e36543','#95372b',3)+disk(0,0,15,'#ffeac9','#95372b')+
        disk(0,0,8,'#db593e','#95372b')+disk(-7,-6,4.5,'#ecaf48','#95372b'));
    return backdrop+tail+sail+child+reel+branch(6,383,1.65)+branch(711,368,1.49,true);
  }

  function library(finish) {
    const spines=['#407e83','#eba24d','#a95040','#7fa45e','#6987a7','#ae6690'];
    function shelf(x,flip){
      return place(x,0,box(0,46,181,240,6,'#ae6c43','#94542e',3)+
        times(3,i=>place(10,56+i*74,box(0,0,161,64,3,'#754d42')+
          times(9,j=>{
            const h=40+((i*29+j*13)%23);
            return place(6+j*17,64-h,box(0,0,16,h,3,spines[(i*2+j)%6],'#584736',1.2)+
              line('M4 9H12M4 13H12M4 '+(h-9)+'H12','#ffedbd',2.4));
          })+box(-6,64,173,7,2,'#f0ac58')))+
        box(-4,40,189,12,4,'#eda55c','#97522d')+box(-4,273,189,12,4,'#c07846','#97522d'),1,flip);
    }
    const room=box(0,0,720,390,0,'#fae6bc')+
      times(18,i=>line('M'+(i*41)+' 0V260','#efd9aa',2))+
      box(256,18,208,175,29,finish,'#cf965d',5)+cloud(281,87,1.08)+
      path('M258 170Q258 131 297 139Q299 102 345 117Q377 101 405 129Q452 119 462 154V181H258Z','#95be65')+
      line('M360 21V184M260 96H459','#fffbeb',10)+box(243,180,234,15,6,'#d29865','#af6b43')+
      box(0,239,720,24,0,'#b77747')+box(0,261,720,130,0,'#e1a268')+
      times(14,i=>line('M'+(i*60)+' 261L'+(i*85-150)+' 390','#c48450',2))+
      line('M0 299H720M0 362H720','#c48450',3)+
      shelf(10,false)+shelf(710,true)+
      oval(360,325,220,61,'#49867d','#2d625d',4)+oval(360,325,207,54,'none','#dce2ab',4)+
      oval(360,325,188,43,'#65a98e');
    function reader(x,colour,pony,flip) {
      return place(x,6,oval(0,331,60,10,'#4e8e77')+legs(0,268,colour)+coat(0,212,colour,false,true)+
        arm('M-22 222Q-36 246 -29 272',-27,270,colour)+face(3,161,pony,false,9)+
        arm('M20 220Q36 253 60 241',62,240,colour),1,flip);
    }
    const volume=group('translate(360 236) rotate(-6)',box(-40,-47,80,92,6,'#954a34','#653e36')+
      box(-35,28,73,14,4,'#fff3d7','#713d2c')+line('M-26 36H34','#cf9861',2)+
      box(-40,-52,80,84,5,'#dd553e','#713d2c',3)+box(-37,-49,8,77,2,'#b8433a')+
      box(-25,-45,58,68,3,'#ffbd51','#fff0d1')+disk(4,-12,21,'#ffedbe')+
      path('M2 -36L9 -18 27 -17 13 -5 17 13 2 3 -13 13 -10 -4 -24 -17 -5 -18Z','#e86740')+
      path('M17 35V58L25 51 32 58V35Z','#217877','#184f5a'));
    function stack(x,y,flip){
      return place(x,y,times(4,i=>place((i*7)%13,-i*21,box(0,-18,106,21,4,spines[i],'#754a34')+
        box(6,-14,100,12,2,'#fff0cf')+line('M31 -8H98','#d9ba8a'))),1,flip);
    }
    return room+reader(260,teal,false,false)+reader(460,yellow,true,true)+volume+
      disk(325,247,10,skin,warm)+disk(399,237,10,skin,warm)+
      box(-10,354,166,49,8,'#985740')+box(-12,343,178,19,7,'#f4bd78','#8d543d')+
      stack(10,339,false)+branch(645,326,1.2)+branch(642,322,1.4,true)+branch(647,320,1.8)+
      path('M600 304H682L672 364H610Z','#dd7650','#94452d')+box(593,291,96,22,6,'#f19658','#94452d');
  }

  function pond(finish) {
    const background=box(0,0,720,390,0,finish)+cloud(41,60,1.23)+cloud(509,84,.9)+flight(323,55)+hills+
      hedge(138,'#7baa57')+box(0,159,720,231,0,'#c4dc78')+
      tree(41,183,1.1,greens)+tree(655,161,.78,greens)+tree(706,166,.97,greens)+
      meadow(183)+meadow(289)+meadow(354);
    const water=path('M730 166Q507 133 348 207Q321 226 356 280Q373 314 302 335L182 395H730Z','#598651')+
      path('M730 173Q525 143 358 210Q334 221 366 277Q395 320 312 344L216 395H730Z','#74c6c4')+
      path('M730 232Q632 191 346 237Q389 306 375 302Q359 342 286 367L236 395H730Z','#4ca8b0')+
      times(20,i=>oval(388+(i*71)%337,188+(i*37)%193,10+(i%6)*5,2,'#a1ded6'));
    function pad(x,y,scale){
      const leaf='M-8 1L-54 -12C-24 -34 69 -24 69 1C69 27 -48 36 -67 1Z';
      return place(x,y,oval(3,9,77,21,'#358d97')+path(leaf,'#88bb4f','#407249',3)+
        line('M-2 1L-9 -13M0 0L38 -10M0 0L52 6M0 1L15 14M0 2L-29 13','#bed76d',2.6),scale);
    }
    const lotus=place(657,300,pad(0,0,.85)+line('M0 -1Q-6 -39 5 -67','#518048',5)+
      times(7,i=>group('translate(4 -63) rotate('+(i*25-75)+')',
        path('M0 0Q-23 -16 0 -43Q23 -16 0 0Z',i%2?'#ffadc1':'#ffd9cc','#d8677e',1.8)))+
      oval(4,-66,15,7,'#ffbf4a','#d96e48'));
    const frog=place(485,280,oval(0,7,47,8,'#568241')+
      path('M-25 2C-68 10 -53 -48 -30 -23H26C53 -52 69 6 27 3Z','#4ba64d','#2a693c',3)+
      oval(0,-17,30,25,'#78c853','#2a693c',3)+oval(0,-15,22,20,'#f1f2b4')+
      times(2,i=>place(i?1:-1,0,line('M11 -25L17 0 22 4M17 0V7M17 0L11 4','#2a693c',9)+
        line('M11 -25L17 0 22 4M17 0V7M17 0L11 4','#8dd554',5),1,!i))+
      oval(-3,-45,41,25,'#79ce51','#2a693c',3)+
      oval(-3,-36,29,15,'#c3ed83')+line('M-18 -41Q-4 -29 11 -41','#294331',3)+
      times(2,i=>place(i*43-25,-64,disk(0,0,16,'#7dca44','#2a693c',3)+disk(0,0,12,'#ffffdc')+
        disk(-4,-1,7,'#253e3c')+disk(-7,-4,2,'#fff')+oval(-3,22,6,3,'#f7926d'))));
    const children=oval(140,274,62,9,'#7cad62')+legs(140,213,red)+coat(140,157,red,false,true)+
      arm('M120 168Q104 182 115 214',117,216,red)+arm('M162 169L182 212',183,215,red)+
      face(151,116,true,false,17)+
      oval(251,318,66,10,'#7cad62')+legs(245,257,teal)+
      group('translate(261 204) rotate(16)',coat(0,0,teal))+
      arm('M240 205Q226 237 252 251',254,252,teal)+arm('M281 206Q304 227 335 221',338,220,teal)+
      line('M340 217L354 217',warm,8)+line('M339 217L354 217',skin,5)+face(282,160,false,false,14);
    const reeds=times(5,i=>place(i*17,0,line('M0 0Q3 -39 -6 -57','#477644',4)+line('M-6 -53l-3 -17','#934d24',7)+
      path('M0 2Q-24 -12 -20 -31Q-8 -24 0 2Q3 -37 17 -43Q15 -13 0 2','#63a747'),.82+i%3*.26));
    return background+water+pad(580,202,.56)+lotus+pad(411,362,.85)+pad(577,340,.72)+
      oval(488,291,115,33,'none','#c8ece1',3)+pad(485,283,1.32)+frog+children+
      place(73,371,reeds,.9)+place(684,395,reeds,1.21)+branch(6,380,1.51)+branch(180,393,1.23);
  }

  const stories=[sunrise,garden,rain,sunset,kite,library,pond];
  const skies=[['#8dd3ec','#ffe59b'],['#72c7df','#ccf1dd'],['#799bb8','#d7dfe9'],['#ad7fa5','#ffac71'],
    ['#78c8e8','#daf2e0'],['#85cfdc','#dcf2cc'],['#94d3e7','#e1f6d6']];
  let nextId=0;
  function scene({n}) {
    if(!Number.isInteger(n)||n<1||n>stories.length)return '';
    const [from,to]=skies[n-1],id='illustration-sky-'+(++nextId);
    const defs='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="45%">'+
      '<stop stop-color="'+from+'"/><stop offset="1" stop-color="'+to+'"/></linearGradient></defs>';
    return svg(720,390,defs+stories[n-1]('url(#'+id+') '+from),'看图说话',660,355);
  }
  function render(card) {
    if(!card||typeof card!=='object')return '';
    switch(card.type) {
      case 'dots':return counters(card);
      case 'clock':return clock(card);
      case 'solid':return solids(card);
      case 'scene':return scene(card);
      case 'tens':return tens(card);
      case 'shapes':return shapes(card);
      case 'coins':return coins(card);
      case 'chart':return chart(card);
      default:return '';
    }
  }
  return {render};
});
