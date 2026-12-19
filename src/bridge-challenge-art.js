/* Scalable picture cards for the forest puzzles. Local coordinates keep the
 * same motif and orientation on the board, in the answer bank and in a slot. */
(function (root) {
  'use strict';
  const at = (x,y,body,scale=1) => '<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
  const circle = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const rect = (x,y,w,h,r,fill,stroke='none',line=2) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+
    '" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+line+'"/>';
  const path = (d,stroke,width,fill='none') => '<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="'+fill+'"/>';
  const scene = (width,height,body,alt) => ({width,height,body,alt});
  function svg(view,css,visible=false) {
    const access = visible ? 'role="img" aria-label="'+view.alt+'"' : 'aria-hidden="true"';
    return '<svg class="'+css+'" viewBox="0 0 '+view.width+' '+view.height+'" '+access+
      ' focusable="false" stroke-linecap="round" stroke-linejoin="round">'+view.body+'</svg>';
  }
  const labels = {O:'圆形',S:'方块',T:'三角形',V:'倒三角形',X:'标记格','.':'空格','?':'问号',1:'一号',2:'二号'};
  const describe = pattern => pattern.map(row=>Array.from(row,s=>labels[s]).join('、')).join('。下一排，');
  const orange = '#bf6d24';
  function missing(code) {
    const numeral = code!=='?';
    return circle(0,0,22,numeral?'#89452a':'#fff8d8')+
      '<text text-anchor="middle" x="0" y="12" fill="'+(numeral?'#fff9ed':'#8c431d')+
      '" font-family="system-ui,sans-serif" font-size="34" font-weight="800">'+code+'</text>';
  }
  function motif(code) {
    switch (code) {
      case 'O': return circle(0,1,22,'#9a3c2a')+circle(0,-1,20,'#ec6650')+path('M-15 -6Q-12 -15 -2 -16','#ffb88e',3);
      case 'S': return rect(-21,-20,42,42,5,'#276283')+rect(-19,-19,38,37,4,'#4299c0')+path('M-15 -6V-15H7','#9ce2e7',3);
      case 'V': return '<g transform="rotate(180)">'+motif('T')+'</g>';
      case 'T': return path('M-23 18L0 -22L23 18Z','#ac6226',2.7,'#f6b930')+path('M-13 10L0 -13','#ffe98e',3);
      case 'X': return rect(-27,-27,54,54,6,'#418d73','#246954')+path('M-22 -13V-22H18','#8ac8a0',3);
      case '.': return '';
      default: return missing(code);
    }
  }

  // Each glass pane uses a 64-unit lattice. Dotted spaces remain transparent
  // in overlays. A patch uses the same lattice, omitting unused cells.
  function pane(pattern,patch=false) {
    const w=pattern[0].length*64, h=pattern.length*64;
    let body = patch ? '' :
      rect(2,5,w+12,h+11,12,'#915633')+rect(2,2,w+12,h+11,12,'#e8b468','#754526',3)+
      rect(7,7,w+2,h+2,6,'#ac7742','#fff0aa');
    pattern.forEach((row,y)=>Array.from(row).forEach((code,x)=>{
      const isHole = ['?','1','2'].includes(code);
      const cell = patch ? '' : rect(-31,-31,62,62,5,isHole?'#ffe6a4':'#fffdf2')+
        path('M-26 11V-25H22','#daeee7',5);
      if (!patch || code!=='.') {
        body+=at(40+x*64,40+y*64,cell+motif(code),patch?1.16:1);
      }
    }));
    return scene(w+16,h+18,body,describe(pattern));
  }
  function layers({first,second,result}) {
    const a=pane(first), b=pane(second), gap=64, pitch=a.width+gap, cy=a.height/2;
    const plus = path('M-14 0H14M0 -14V14','#397159',8);
    let body=a.body+at(a.width+gap/2,cy,plus)+at(pitch,0,b.body);
    let alt='第一片，'+a.alt+'。第二片，'+b.alt;
    if (result) {
      const c=pane(result);
      body+=at(pitch+a.width+gap/2,cy,path('M-19 0H16M4 -12L17 0L4 12','#397159',7))+at(2*pitch,0,c.body);
      alt+='。叠好后，'+c.alt;
    }
    return scene((result?3:2)*pitch-gap,a.height,body,alt);
  }
  function mirror({pattern,axis,model}) {
    const vertical=axis==='vertical', a=pane(pattern);
    const fold=vertical ? pattern.map(row=>Array.from(row).reverse().join('')) : [...pattern].reverse();
    const b=pane(model?fold:pattern.map(row=>'?'.repeat(row.length)));
    const {width:w,height:h}=a;
    const pitch=(vertical?w:h)+20;
    const arrow = path('M-45 0Q0 -54 45 0M23 -1L45 0L43 -21',orange,6);
    const hinge = '<g stroke-dasharray="8 8">'+path('M0 0V'+(vertical?h:w),'#994c29',4)+'</g>';

    const art = vertical ? at(0,40,a.body+at(pitch,0,b.body)+at(w+10,0,hinge+arrow)) :
      at(42,0,a.body+at(0,pitch,b.body)+at(0,h+10,'<g transform="scale(-1 1) rotate(90)">'+arrow+
        '</g><g transform="rotate(-90)">'+hinge+'</g>'));
    const alt=(vertical?'左边，':'上边，')+a.alt+(vertical?'。沿竖线向右折。':'。沿横线向下折。')+
      (model?b.alt:'另一半待补。');
    return scene(vertical?pitch+w:w+42,vertical?h+40:pitch+h,art,alt);
  }

  // Each trail segment runs from one edge midpoint to another. The star
  // and flower attach to actual exits, never to the unknown pieces.
  const routes = {'-':'WE','|':'NS',a:'WS',b:'NE'};
  const routeNames = {W:'左',E:'右',N:'上',S:'下'};
  const ports = {W:[-32,0],E:[32,0],N:[0,-32],S:[0,32]};
  function trail(ends) {
    const [a,b]=Array.from(ends,e=>ports[e]);
    const d='M'+a.join(' ')+'Q0 0 '+b.join(' ');
    return '<g stroke-linecap="butt">'+path(d,'#885036',29)+path(d,'#ffcf7c',23)+'</g>'+
      '<g stroke-dasharray="6 7">'+path(d,'#a36237',3.2)+'</g>';
  }
  const star=path('M0 -26L8 -9L27 -7L13 6L17 25L0 16L-17 25L-13 6L-27 -7L-8 -9Z','#994c22',3,'#ffbf23')+
    path('M-16 -4L-5 -5L0 -16','#fff6af',3);
  const flower=Array.from({length:6},(_,i)=>'<g transform="rotate('+i*60+')">'+
    '<ellipse cy="-15" rx="10" ry="13" fill="#f1766c" stroke="#ad4846" stroke-width="2"/></g>').join('')+
    circle(0,0,12,'#964731')+circle(0,-1,10,'#ffda63');
  function road(pattern) {
    const w=64*pattern[0].length, h=64*pattern.length;
    const top=pattern[0].includes('|')?62:6, bottom=pattern.at(-1).includes('|')?62:6;
    const right=pattern.some(row=>row.endsWith('-'))?62:6;
    let tiles='', lanes='', alt='从左边的星星出发。';
    pattern.forEach((row,y)=>{
      const details=[];
      Array.from(row).forEach((code,x)=>{
        const cx=32+x*64, cy=32+y*64, ends=routes[code];
        const empty=code==='.';
        const bg = ends ? rect(-31,-31,62,62,5,'#def0c8') : empty ?
          path('M-8 6L-13 -3M-4 6L-2 -6M1 6L8 -2','#98c585',4) :
          '<g stroke-dasharray="5 5">'+rect(-29,-29,58,58,6,'#fff3c1','#a56c2c',3)+'</g>'+missing(code);
        tiles+=at(cx,cy,bg);
        details.push(ends?Array.from(ends,e=>routeNames[e]).join('通'):empty?'草地':labels[code]+'格');
        if (!ends) return;
        lanes+=at(cx,cy,trail(ends));
        if (cx===32 && ends.includes('W')) lanes+=at(-30,cy,star);
        if (cx===w-32 && ends.includes('E')) lanes+=at(w+30,cy,flower);
        if (cy===32 && ends.includes('N')) lanes+=at(cx,-30,flower);
        if (cy===h-32 && ends.includes('S')) lanes+=at(cx,h+30,flower);
      });
      alt+='第'+(y+1)+'排，'+details.join('、')+'。';
    });
    const body=rect(-2,-2,w+4,h+4,9,'#bad9a1','#729963')+tiles+lanes;
    return scene(62+w+right,h+top+bottom,at(62,top,body),alt+'花朵在'+(top>6?'上':bottom>6?'下':'右')+'方。');
  }

  // The numbered tags are strings; numbers are quantities. The same dot
  // arrangement is used for each quantity in the lanterns and the answers.
  function dots(count) {
    const rows=[[],[1],[2],[3],[2,2],[3,2],[3,3],[3,3,1],[3,3,2],[3,3,3]][count];
    const spacing=15;
    return rows.map((width,y)=>Array.from({length:width},(_,x)=>circle(
      (x-(width-1)/2)*spacing,(y-(rows.length-1)/2)*spacing,5.7,'#244555')).join('')).join('');
  }
  function lamp(value,shape) {
    const square=shape==='square', coloured=shape!=='paper';
    const edge=square?'#266e84':coloured?'#a5482d':'#ae602d';
    const light=square?'#d8f4f4':coloured?'#ffdd9b':'#fff1bf';
    const surround= square ?
      rect(-32,-31,64,63,8,'#70b8c8',edge,2.5)+rect(-28,-28,56,54,6,light) :
      circle(0,0,34,edge)+circle(0,0,31.5,coloured?'#f5a55d':'#f3be65')+circle(0,-1,28.5,light);
    const hanger=path('M0 -44V-32M0 31V39','#89502a',3)+
      path('M-3 39L-6 51M0 39V52M3 39L6 51',edge,3)+rect(-6,36,12,6,2,'#ebb33d',edge,1.7);
    const caps=rect(-15,-35,30,6,2,'#e9ab43',edge,2)+rect(-13,29,26,6,2,'#e9ab43',edge,2);
    const picture=typeof value==='number' ? dots(value) : motif(value);
    return hanger+surround+caps+picture;
  }
  function lanterns({strings,group,alternate,guide}) {
    const pitch=82, w=strings[0].length*pitch;
    let body='', alt='';
    strings.forEach((row,r)=>{
      const items=Array.from(row);
      const details=[];
      let cord=path('M3 10H'+(w-3),'#84482a',4)+path('M3 9H'+(w-3),'#e6b35e',1.4);
      items.forEach((value,i)=>{
        const shape=alternate ? (i%2?'square':'round') : 'paper';
        const cx=i*pitch+pitch/2;
        if (group && i>0 && i%group===0) {
          cord+=at(i*pitch,10,path('M0 0Q-25 -14 -15 0Q-10 6 0 0Q25 -14 15 0Q10 6 0 0M0 0L-5 13M0 0L5 13','#9a4729',3)+circle(0,0,4,'#b84e31'));
        }
        cord+=at(cx,54,lamp(value,shape));
        if(guide && i+2<items.length) {
          const arc = i%2?'M0 4Q82 51 164 4':'M0 0Q82 26 164 0';
          cord+=at(cx,108,'<g stroke-dasharray="5 6">'+path(arc,i%2?'#266e84':'#ac4c2a',3)+'</g>');
        }
        details.push((alternate?(i%2?'方灯':'圆灯'):'')+(typeof value==='number'?value+'个点':labels[value]));
      });
      body+=at(0,r*109,cord);
      alt+=(strings.length>1?'第'+(r+1)+'排，':'')+details.join('、')+'。';
    });
    return scene(w,strings.length*109+(guide?34:0),body,alt);
  }
  function picture(data) {
    switch(data.type) {
      case 'pane': return pane(data.pattern);
      case 'patch': return pane(data.pattern,true);
      case 'layers': return layers(data);
      case 'mirror': return mirror(data);
      case 'road': return road(data.pattern);
      case 'turn': return scene(70,70,rect(2,2,66,66,7,'#def0c8','#729963')+at(35,35,trail(data.ends)));
      case 'pips': return scene(66,66,rect(2,2,62,62,11,'#ffefbb','#bd7540',2.5)+at(33,33,dots(data.count),1.1));
      case 'lanterns': return lanterns(data);
    }
  }
  function board(data) {
    return svg(picture(data),'bc-board bc-'+data.type+(data.axis==='horizontal'?' bc-vertical-panes':''),true);
  }
  function choice(data) {
    return svg(picture(data),'bc-choice');
  }
  function cover(order) {
    return svg(order===19?pane(['OT?','TSO']):lanterns({strings:[[2,3,'?']],alternate:true}),'bc-cover');
  }
  root.BridgeChallengeArt=Object.freeze({board,choice,cover});
})(globalThis);
