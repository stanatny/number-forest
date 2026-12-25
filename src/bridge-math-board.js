/* Small manipulatives for the bridge course. Counting marks are a scratchpad,
 * separate from the answer and never included in a child's score. */
(function (root) {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const props = {
    熊:'teddy',勺:'spoon',叶:'leaf',盘:'plate',梨:'pear',书:'book',杯:'cup',袋:'bag',
    帽:'hat',巾:'scarf',靴:'boots',包:'bag',贝:'shell',笔:'pencil',盒:'box',钥:'key',
    瓶:'bottle',奶:'milk',篮:'basket',椅:'chair'
  };
  const photos = {
    ...Object.fromEntries(Object.entries({...props,衣:'coat',灯:'lamp'}).map(([name,file])=>[name,'preschool/props/'+file])),
    小熊:'storybook/friend-bear',小兔:'storybook/friend-rabbit',栗栗:'companion/lili-idle',船:'preschool/bay-cards/yellow-boat'
  };
  const shapes = {红圆:'red round',蓝圆:'blue round',红方:'red',蓝方:'blue',黄三角:'triangle',点:'dot',糖:'sweet round'};
  // One symbol per landmark, also used on the direction answer cards.
  const drawings = {
    树:'<path fill="#b87b44" d="M25 22h11v30l6 3H18l7-3z"/><path fill="#7db45c" d="M14 37C0 35 4 18 13 17C13 2 38 0 42 14C59 12 61 38 44 38Q30 47 14 37Z"/><path d="M30 43V20m0 11 9-7m-9 5-8-6"/>',
    桥:'<path stroke="#69afc9" stroke-width="5" d="M4 48h52M9 55h42"/><path fill="#da9b5c" d="M3 32Q30 8 57 32V46H46Q30 22 14 46H3Z"/><path d="M5 34V19Q30 0 55 19V34M15 13v11m30-11v11M30 9v11"/>',
    亭:'<path fill="#f6d59b" d="M12 25h36v28H12z"/><path fill="#a6d8c2" d="M19 26h22v23H19z"/><path fill="#dc6744" d="M3 26Q17 19 30 4Q43 19 57 26ZM6 50H54V56H6Z"/><path d="M16 41h28m-22 0v8m8-8v8m8-8v8"/>',
    花:'<path fill="#81b954" d="M30 27v30Q9 56 7 39Q24 38 30 54Q33 35 54 37Q50 53 30 55"/><path fill="#ef7969" d="M21 14C20-1 40-1 39 14C55 7 59 28 44 28C54 42 33 49 30 35C26 49 7 41 16 28C0 26 6 7 21 14Z"/><circle cx="30" cy="23" r="8" fill="#ffcf45"/>',
    家:'<path fill="#ffdfa2" d="M10 22h40v32H10z"/><path fill="#dd6441" d="M3 26 30 4 57 26H46L30 14 14 26Z"/><path fill="#7bb6c7" d="M16 31H27V42H16Z"/><path fill="#b87943" d="M33 33h12v21H33z"/>',
    井:'<path d="M13 44V19m34 25V19M12 26h36M30 26v17" stroke-width="4"/><path fill="#e97548" d="M4 19 20 5H40L56 19Z"/><path fill="#dec39c" d="M5 37Q30 31 55 37V52Q30 60 5 52Z"/><ellipse fill="#84bfcd" cx="30" cy="37" rx="25" ry="5"/><path d="M6 45Q30 52 54 45M20 42v6m19 1v6"/>',
    门:'<path fill="#e8b269" d="M8 55V5H52V55Z"/><path fill="#956138" d="M16 55V13H44V55Z"/><path fill="#e08948" d="M16 55V13L36 19V55Z"/><circle cx="30" cy="35" r="3" fill="#ffdc67"/>',
    池:'<ellipse cx="30" cy="38" rx="27" ry="16" fill="#86d2db"/><path fill="#7da948" d="M12 35 6 15Q13 17 15 30V7L18 27Q19 19 27 17L20 34M35 34C36 24 53 25 52 33S35 43 35 34Z"/><path stroke="#fff" d="M10 43h12m7 3h9m-15-8h6"/>',
    车:'<rect x="4" y="11" width="52" height="34" rx="7" fill="#fec347"/><path fill="#d0edf2" d="M9 17h10v13H9ZM24 17h10v13H24ZM39 17h12v13H39Z"/><path stroke="#ce6540" stroke-width="4" d="M7 37H53"/><g fill="#5e5853"><circle cx="16" cy="46" r="7"/><circle cx="44" cy="46" r="7"/></g><path stroke="white" stroke-width="4" d="M16 46h.1M44 46h.1"/>',
    营:'<path fill="#eda74e" d="M3 52 23 12H39L57 52Z"/><path fill="#ffd275" d="M3 52 23 12 43 52Z"/><path fill="#6f8560" d="M15 52 23 30 31 52Z"/><path fill="#d75532" d="M24 13V2L38 7 24 10"/>',
    拍手:'<path fill="#ffcc91" d="M31 10Q36 7 39 12L55 34 45 50Q29 47 21 32L16 22Q16 13 25 19L22 13Q23 4 31 10Z"/><path fill="#ffdeaf" d="M7 42 12 30 23 10Q28 6 29 12L31 7Q39 5 36 14Q43 9 42 17L34 32 43 26Q52 25 46 34L35 47 21 54Z"/><path d="M19 31 29 12M25 33 36 14M13 15 8 10M19 9 18 4M8 21 3 20"/>',
    跺脚:'<path fill="#87b8cf" d="M13 5H33V28H13Z"/><path fill="#e27747" d="M9 41V23H34Q34 30 46 30Q55 30 55 41Z"/><path fill="#ffda83" d="M8 41H55V47H8Z"/><path d="M15 30h9M16 36h9M6 55l5-4m4 6 2-5M48 52l4 4m-10-4v5"/>',
    木块:'<path fill="#eab466" d="M5 24 16 12H55V36L44 48H5Z"/><path fill="#ffe8ae" d="M5 24 16 12H55L44 24Z"/><path fill="#cc8c4a" d="M44 24 55 12V36L44 48Z"/>',
    桌子:'<path fill="#b07943" d="M8 20H17V54H8ZM43 20H52V54H43Z"/><path fill="#e4b673" d="M3 19 10 10H50L57 19V28H3Z"/><path d="M4 19H56"/>',
    队员:'<circle cx="30" cy="17" r="12" fill="#efb27a"/><path fill="#4188a8" d="M10 54Q10 33 30 33T50 54Z"/>',
    松果:'<path fill="#af7238" d="M31 8C57 8 51 48 31 55C10 48 4 8 31 8Z"/><path stroke="#f2b65f" stroke-width="4" d="m18 20 6 5 7-5 7 5 5-5M19 31l6 5 6-5 6 5 6-5M25 42l6 5 6-5"/><path d="M31 10 35 4"/>',
    奖章:'<path fill="#d96041" d="M12 4H25L37 26H23ZM47 4H34L23 26H35Z"/><circle fill="#f9c24f" cx="30" cy="38" r="18"/><path fill="#fff4b4" d="M30 26 34 34 42 35 36 41 37 49 30 45 23 49 24 41 18 35 26 34Z"/>',
    队旗:'<path stroke-width="4" d="M11 6v49"/><path fill="#ef775d" d="M13 8h42L43 21l12 13H13Z"/><path stroke="#fff2c7" stroke-width="5" d="M23 20h9"/>',
    钱:'<circle fill="#fed784" cx="30" cy="30" r="24"/><circle fill="#ffeba9" cx="30" cy="30" r="19"/><path stroke-width="4" d="M20 17l10 12 10-12M19 29h22M19 36h22M30 29v15"/>',
    饼:'<circle fill="#efb76b" cx="30" cy="30" r="24"/><path stroke-width="6" d="M20 19h.2M27 34h.2M38 21h.2M40 39h.2M16 37h.2"/>'
  };
  function icon(name) {
    return drawings[name] ? '<svg class="bm-icon" aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="#77512f" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2">'+drawings[name]+'</svg>' : '';
  }
  const figures = {
    斜方:['diamond','旋转过的方砖'],对角:['cut','一张方纸，虚线从左上角连到右下角'],
    亭子:['house','尖屋顶的亭子'],双砖:['double','两块正方形的整条边拼在一起']
  };
  function assets(board) {
    let labels = board.items || [];
    if(board.kind==='objects') labels=board.rows.flatMap(row=>row.slice(1));
    if(board.kind==='scale') labels=board.rows.flatMap(row=>row.slice(0,2));
    if(board.kind==='boats') labels=['船'];
    if(board.kind==='market') labels=['叶',...board.prices.map(row=>row[0]),...board.order,...(board.friends||[])];
    if(board.events) labels=labels.concat(board.events.map(event=>event[1]));
    return [...new Set(labels.map(name=>photos[name.replace(/？$/, '')]).filter(Boolean))].map(file=>'assets/'+file+'.webp');
  }
  function piece(name) {
    if (name==='？') return '<span class="bm-unknown" aria-label="未知">?</span>';
    if (name.endsWith('？')) return piece(name.slice(0,-1)) + '<b class="bm-hidden" aria-label="里面的数量看不见">?</b>';
    if (photos[name]) return '<img src="assets/'+photos[name]+'.webp" alt="'+esc(name)+'" draggable="false">';
    if (shapes[name]) return '<span role="img" aria-label="'+esc(name)+'" class="bm-chip '+shapes[name]+'"></span>';
    if (name==='隔') return '<i class="bm-break" aria-hidden="true"></i>';
    if (drawings[name]) return '<span class="bm-symbol" role="img" aria-label="'+esc(name)+'">'+icon(name)+'</span>';
    return '<span class="bm-glyph">'+esc(name)+'</span>';
  }
  // The player repaints on a pick or a step change. Keep the marks across
  // repaints, without mutating the persisted record or holding old attempts.
  const marks = new WeakMap();
  let visibleMarks;
  root.document?.addEventListener('change',event=>{
    const el=event.target;
    if (visibleMarks && el.matches?.('.bm-board input[data-mark]')) {
      const seats = el.closest('.bm-boats');
      if (seats && el.checked && seats.querySelectorAll('input:checked').length > Number(seats.dataset.crew)) {
        el.checked=false;
        return;
      }
      if (el.checked!==el.hasAttribute('data-occupied')) visibleMarks.add(el.dataset.mark);
      else visibleMarks.delete(el.dataset.mark);
    }
  });
  function marker(key,caption,content,style,occupied=false) {
    return '<label class="bm-token '+style+'"><input type="checkbox" data-mark="'+key+'" aria-label="'+esc(caption)+'"'+
      (occupied?' data-occupied':'')+(visibleMarks.has(key)!==occupied?' checked':'')+'><span>'+content+'</span></label>';
  }
  const markNote = '<div class="bm-note">点图片做记号，再点一下就能取消。</div>';
  function counter(name,label,key) {
    return marker(key,label+' · '+name,piece(name),'bm-counter');
  }
  function counters({rows,sideBySide,events=[],eventsFirst}) {
    const actions = events.map(([verb,item,n])=>'<span>'+esc(verb)+'<i>'+piece(item)+'</i>× '+n+'</span>').join('');
    const changes=actions?'<div class="bm-events">'+actions+'</div>':'';
    const groups=rows.map(([label,...items],r)=>'<div class="bm-row"><b>'+esc(label)+'</b><div class="bm-items">'+
      (items.length?items.map((name,i)=>counter(name,label,r+'-'+i)).join(''):'<b class="bm-none">0</b>')+'</div></div>').join('');
    return (eventsFirst?changes:'')+'<div class="'+(sideBySide?'bm-sides':'bm-stack')+'">'+groups+'</div>'+
      (eventsFirst?'':changes)+markNote;
  }
  function ribbon(items) {
    return '<div class="bm-ribbon">'+items.map(item=>'<span>'+piece(item)+'</span>').join('')+'</div>';
  }
  function market({prices,order,cash,friends,reserve}) {
    const names={贝:'贝壳',梨:'梨',书:'书'};
    // Price tags describe a single item. The shopping list below carries
    // only what was requested, never a subtotal or a completed payment.
    const cards=prices.map(([item,price])=>'<div class="bm-goods" role="img" aria-label="'+names[item]+'，每件'+price+'片叶">'+
      '<div class="bm-product">'+piece(item)+'</div><div class="bm-price">'+piece('叶')+'<b>'+price+'</b>片</div></div>').join('');
    const list=order.map((item,i)=>{
      const owner=friends?.[i];
      const purchase=item==='？' ? piece(item) : counter(item,owner||'要买','order-'+i);
      if(owner) return '<div class="bm-friend"><i>'+piece(owner)+'</i><span>'+purchase+'</span></div>';
      return i<reserve?'<span class="bm-reserve">预留'+purchase+'</span>':purchase;
    }).join('');
    const purse=Array.from({length:cash},(_,i)=>counter('叶','手里','cash-'+i)).join('');
    return '<div class="bm-market"><div class="bm-prices">'+cards+'</div>'+
      '<div class="bm-list">'+(friends?'':'<b>要买</b>')+list+'</div>'+
      (purse?'<div class="bm-list"><b>手里</b><div class="bm-purse">'+purse+'</div></div>':'')+'</div>';
  }
  function voteChart(rows) {
    return '<div class="bm-key">'+piece('点')+' 一人一票</div>'+rows.map(([label,n],r)=>
      '<div class="bm-row bm-vote"><b>'+(root.BridgeMathChoices?.activity(label)||'')+esc(label)+'</b><div class="bm-dots">'+
      (n===null?piece('？'):Array.from({length:n},(_,i)=>counter('点',label,r+'-'+i)).join(''))+'</div></div>').join('');
  }
  function boats(rows) {
    const crew=rows.reduce((count,row)=>count+row[2],0);
    return '<div class="bm-boats" data-crew="'+crew+'">'+rows.map(([name,n,seated],r)=>
      '<div class="bm-boat"><div class="bm-vessel">'+piece('船')+'</div><b>'+esc(name)+' · 最多 '+n+' 人</b>'+
      '<div class="bm-seats">'+Array.from({length:n},(_,i)=>marker(r+'-'+i,name+'第'+(i+1)+'座，有队员',
        icon('队员'),'bm-seat',i<seated)).join('')+'</div></div>').join('')+'</div>'+
      '<div class="bm-note">先点队员下船，再点空座上船。</div>';
  }
  function tenFrame({a=0,b=0}) {
    const cells = Array.from({length:10},(_,i)=>{
      const [kind,action] = i<a ? ['green','绿点，做记号'] :
        i<a+b ? ['orange','橙点，做记号'] : ['empty','空格，放蓝点'];
      return marker('ten-'+i,'第'+(i+1)+'格，'+action,'<i aria-hidden="true"></i>','bm-slot bm-'+kind);
    });
    const help = [a+b>0 && '点圆点做记号',a+b<10 && '点空格放蓝点'].filter(Boolean).join('，');
    return '<div class="bm-ten" role="group" aria-label="十格图，上下两排，每排五格">'+cells.join('')+
      '</div><div class="bm-note">'+help+'。再点一下就能取消。</div>';
  }
  function scale([left,right,down]) {
    const alt = left+'在左，'+right+'在右，'+down+'边低';
    const pan = item => '<span><span>'+piece(item)+'</span>'+esc(item)+'</span>';
    return '<div class="bm-balance" role="img" aria-label="'+esc(alt)+'"><div class="bm-beam '+
      (down==='左'?'bm-low-left':'bm-low-right')+'">'+pan(left)+pan(right)+'</div></div>';
  }
  function draw(board) {
    switch(board.kind) {
      case 'calculation': return root.BridgeCalculation.render(board,marker);
      case 'challenge': return root.BridgeChallengeArt.board(board);
      case 'objects': return counters(board);
      case 'ten': return tenFrame(board);
      case 'map': return '<div class="bm-grid">'+board.items.map((item,i)=>{
        const blocked=item===board.blocked;
        return marker('cell-'+i,item+(blocked?'，不能走':''),icon(item)+esc(item),'bm-cell'+(blocked?' bm-blocked':''));
      }).join('')+'</div><div class="bm-note">点格子标出走过的路，再点一下就能取消。</div>';
      case 'figures': return board.items.map(item=>'<div role="img" aria-label="'+esc(figures[item][1])+
        '" class="bm-figure bm-'+figures[item][0]+'"></div>').join('');
      case 'strip': return ribbon(board.items);
      case 'scale': return '<div class="bm-scales">'+board.rows.map(scale).join('')+'</div>';
      case 'bars': return board.rows.map(([label,from,n])=>'<div class="bm-row"><b>'+esc(label)+'</b>'+
        '<div class="bm-ruler" role="img" aria-label="从第'+(from+1)+'格到第'+(from+n)+'格">'+
        Array.from({length:8},(_,i)=>'<i'+(i>=from && i<from+n?' class="bm-on"':'')+'></i>').join('')+'</div></div>').join('');
      case 'votes': return voteChart(board.rows);
      case 'market': return market(board);
      case 'boats': return boats(board.rows);
      case 'ring': return '<div class="bm-ring">'+board.items.map((item,i)=>counter(item,'围成一圈','ring-'+i)).join('')+'</div>'+markNote;
      case 'rhythm': return '<div class="bm-rhythm">'+ribbon(['拍手','红圆'])+ribbon(['跺脚','蓝方'])+'</div>'+ribbon(board.items);
      case 'bricks': return board.rows.map(([label,count],i)=>'<div class="bm-row"><b>'+esc(label)+'</b>'+
        '<div class="bm-bricks" style="width:'+(board.spans?board.spans[i]*25:100)+'%" role="img" aria-label="'+count+'块">'+
        '<i></i>'.repeat(count)+'</div></div>').join('');
      default: return '';
    }
  }
  function render(task,answer={}) {
    if(!task.board) return '';
    if(!marks.has(answer)) marks.set(answer,new Set());
    visibleMarks=marks.get(answer);
    return '<div class="bm-board">'+draw(task.board)+'</div>';
  }
  // A little illustrated task beside the forest guide, using the same pieces
  // as the lesson. The card suggests what to do without showing a solution.
  function cover(order) {
    if(order>=21) return root.BridgeCalculation.cover(order);
    const image = file => '<img alt="" loading="lazy" decoding="async" src="assets/'+file+'.webp">';
    const bear = image('preschool/props/teddy');
    const art = label => image('preschool/props/'+label);
    const box = (...labels) => labels.map(art).join('');
    const badge = (colour,shape='') => '<i class="bm-chip '+colour+' '+shape+'"></i>';
    const dot = (n,colour) => '<b>'+badge(colour,'round').repeat(n)+'</b>';
    const bus = '<svg viewBox="0 0 164 96" aria-hidden="true"><g stroke="#805330" stroke-width="3"><path d="M6 74V20Q6 9 20 9H115Q130 10 136 42L154 48Q159 50 159 73H6Z" fill="#ffc045"/>'+
      '<path fill="#e1f4ee" d="M15 19H42V42H15ZM49 19H76V42H49ZM83 19H109V42H83ZM116 19H124L133 42H116Z"/>'+
      '<path stroke="#c3602a" stroke-width="5" d="M7 55H141"/><circle fill="#5a5045" cx="35" cy="74" r="14"/><circle fill="#5a5045" cx="128" cy="74" r="14"/></g>'+
      '<circle fill="#fff4db" cx="35" cy="74" r="6"/><circle fill="#fff4db" cx="128" cy="74" r="6"/></svg>';
    const samples = [
      box('plate','spoon'), box('boots','boots'), image('preschool/forest-studio/pouch')+art('key'),
      bear+bus, box('book','pencil'),
      '<b>'+badge('blue','round')+badge('red','round')+'</b><b>'+badge('blue')+badge('red')+'</b>',
      box('leaf','pear','leaf','pear'), art('map'),
      image('preschool/forest-studio/weight')+art('book'),
      dot(3,'red')+dot(2,'blue')+dot(4,'green'), box('leaf','basket','pear'), box('bag','map'),
      '<strong>6</strong>'+dot(2,'red'),
      box('pear','pear','pear'),
      '<b class="bm-mini-ten">'+badge('green','round').repeat(7)+'<i></i>'.repeat(3)+'</b>',
      '<b>3 ＋ 2 ＝ □</b><b>5 － □ ＝ 2</b>',
      box('lunchbox','milk'),
      image('preschool/bay-cards/flag-red')+art('bell')
    ];
    const pose = ['idle','thinking','thinking','happy','thinking','idle','happy','idle','idle','thinking','happy','happy',
      'happy','thinking','idle','thinking','happy','idle','thinking','happy'][order-1];
    return '<span class="bm-cover bm-c'+order+(order%4===2||order%4===3?' bm-flip':'')+'" aria-hidden="true">'+
      image('companion/'+(order%2?'lili':'songsong')+'-'+pose)+
      '<span class="bm-sample">'+(order>=19?root.BridgeChallengeArt.cover(order):samples[order-1])+'</span></span>';
  }
  root.BridgeMathBoard = Object.freeze({render,cover,assets,icon,piece});
})(globalThis);
