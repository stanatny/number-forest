/* Learner-owned black ink strokes. The preview and request export use the same
 * fixed canvas; image bytes never become a drawing draft. */
(function(root,factory){
  'use strict';
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.AiSketch=api;
})(globalThis,function(root){
  'use strict';
  const constants=Object.freeze({VERSION:1,COORD_MAX:1000,WIDTH:800,HEIGHT:500,
    MAX_STROKES:80,MAX_POINTS:4000,MAX_BYTES:1024*1024,LINE_WIDTH:6,MAX_UNDO:81});
  const empty=()=>({version:constants.VERSION,strokes:[]});
  function normalize(value){
    if(!value||typeof value!=='object'||Array.isArray(value)||value.version!==constants.VERSION||
      Object.keys(value).some(key=>!['version','strokes'].includes(key))||!Array.isArray(value.strokes)||value.strokes.length>constants.MAX_STROKES)return null;
    let count=0;const strokes=[];
    for(const stroke of value.strokes){
      if(!Array.isArray(stroke)||!stroke.length||(count+=stroke.length)>constants.MAX_POINTS)return null;
      const points=[];
      for(const point of stroke){
        if(!Array.isArray(point)||point.length!==2||[point[0],point[1]].some(n=>!Number.isInteger(n)||n<0||n>constants.COORD_MAX))return null;
        points.push([point[0]===0?0:point[0],point[1]===0?0:point[1]]);
      }
      strokes.push(points);
    }
    return {version:constants.VERSION,strokes};
  }
  const hasInk=value=>!!normalize(value)?.strokes.length;
  // Preserve the exact normalized sequence, including point order and repeats.
  // This synchronous identity is deliberately not a lossy short hash. PNG bytes
  // have a separate SHA-256 identity returned by exportPNG.
  function fingerprint(value){const clean=normalize(value);return clean?JSON.stringify(clean):null;}
  function paint(canvas,drawing,pending){
    if(canvas.width!==constants.WIDTH)canvas.width=constants.WIDTH;
    if(canvas.height!==constants.HEIGHT)canvas.height=constants.HEIGHT;
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('画板暂时无法打开，可以先说出自己的想法。');
    ctx.setTransform?.(1,0,0,1,0,0);ctx.setLineDash?.([]);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,constants.WIDTH,constants.HEIGHT);
    ctx.strokeStyle='#000000';ctx.fillStyle='#000000';ctx.lineWidth=constants.LINE_WIDTH;ctx.lineCap='round';ctx.lineJoin='round';
    const x=n=>n/constants.COORD_MAX*constants.WIDTH,y=n=>n/constants.COORD_MAX*constants.HEIGHT;
    for(const stroke of pending?[...drawing.strokes,pending]:drawing.strokes){
      const first=stroke[0];
      // A tap is a real mark, rather than an invisible zero-length path.
      ctx.beginPath();ctx.arc(x(first[0]),y(first[1]),constants.LINE_WIDTH/2,0,Math.PI*2);ctx.fill();
      if(stroke.length>1){ctx.beginPath();ctx.moveTo(x(first[0]),y(first[1]));for(const point of stroke.slice(1))ctx.lineTo(x(point[0]),y(point[1]));ctx.stroke();}
    }
  }
  function newCanvas(){
    if(root.document?.createElement)return root.document.createElement('canvas');
    if(root.OffscreenCanvas)return new root.OffscreenCanvas(constants.WIDTH,constants.HEIGHT);
    throw Error('此环境暂时不能导出画板图片。');
  }
  function pngBlob(canvas){
    if(typeof canvas.convertToBlob==='function')return canvas.convertToBlob({type:'image/png'});
    if(typeof canvas.toBlob==='function')return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('这次图片没有导出成功，请再试一次。')),'image/png'));
    return Promise.reject(Error('此浏览器暂时不能导出画板图片。'));
  }
  function base64(bytes){
    let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    if(typeof root.btoa==='function')return root.btoa(binary);
    if(root.Buffer)return root.Buffer.from(bytes).toString('base64');
    throw Error('此浏览器暂时不能准备画板图片。');
  }
  async function exportPNG(value){
    const drawing=normalize(value);
    if(!drawing)throw Error('画板记录格式不正确，原来的画没有改动。');
    if(!drawing.strokes.length)throw Error('先画一点自己的想法，再核对要发送的图片。');
    const canvas=newCanvas();paint(canvas,drawing);
    const blob=await pngBlob(canvas);
    if(!blob||blob.type!=='image/png')throw Error('画板图片没有导出为 PNG，请再试一次。');
    if(blob.size>constants.MAX_BYTES)throw Error('这张画超过 1 MB，可以撤销一些笔画后再试。');
    const bytes=new Uint8Array(await blob.arrayBuffer());
    if(!bytes.length||bytes.length>constants.MAX_BYTES)throw Error('画板图片为空或超过 1 MB，请再试一次。');
    if(!root.crypto?.subtle?.digest)throw Error('此浏览器暂时不能校验图片，请使用安全连接后再试。');
    const digest=new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes));
    const sha256=Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('');
    return {data:base64(bytes),mime:'image/png',sha256,width:constants.WIDTH,height:constants.HEIGHT};
  }
  function mount(canvas,{drawing=empty(),onChange,onError,disabled=false}={}){
    let current=normalize(drawing);
    if(!current)throw Error('画板记录格式不正确，原来的画没有改动。');
    if(!canvas?.addEventListener||!canvas.getBoundingClientRect||!canvas.getContext)throw Error('需要一个可绘画的画布。');
    let pending=null,pointerId=null,destroyed=false,limitReported=false;
    const undoStack=[],oldTouchAction=canvas.style?.touchAction,oldDisabled=canvas.getAttribute?.('aria-disabled');
    const isDisabled=()=>typeof disabled==='function'?!!disabled():!!disabled;
    const report=problem=>{if(typeof onError==='function')try{onError(problem);}catch(_){/* The owner keeps its own error UI. */}};
    const render=()=>{try{paint(canvas,current,pending);}catch(problem){report(problem);}};
    const notify=()=>{if(typeof onChange==='function')try{onChange(normalize(current));}catch(problem){report(problem);}};
    const release=id=>{if(id!==null&&typeof canvas.releasePointerCapture==='function')try{canvas.releasePointerCapture(id);}catch(_){/* Capture may already have been released by the browser. */}};
    function cancel(){const old=pointerId;pointerId=null;pending=null;limitReported=false;release(old);}
    function remember(){undoStack.push(current);if(undoStack.length>constants.MAX_UNDO)undoStack.shift();}
    function point(event){
      const rect=canvas.getBoundingClientRect();
      if(![rect.left,rect.top,rect.width,rect.height,event.clientX,event.clientY].every(Number.isFinite)||rect.width<=0||rect.height<=0)return null;
      const coordinate=(n,size)=>Math.max(0,Math.min(constants.COORD_MAX,Math.round(n/size*constants.COORD_MAX)));
      return [coordinate(event.clientX-rect.left,rect.width),coordinate(event.clientY-rect.top,rect.height)];
    }
    function add(event){
      const next=point(event);if(!next)return;
      const last=pending.at(-1);if(last&&last[0]===next[0]&&last[1]===next[1])return;
      if(current.strokes.reduce((n,s)=>n+s.length,0)+pending.length>=constants.MAX_POINTS){
        if(!limitReported){limitReported=true;report(Error('这张画的线条已达到上限。抬笔后可以撤销一笔，再继续画。'));}return;
      }
      pending.push(next);
    }
    function down(event){
      if(destroyed||isDisabled()||pending||!Number.isInteger(event.pointerId)||event.isPrimary===false||(event.button!==undefined&&event.button!==0))return;
      const first=point(event);if(!first)return;
      if(current.strokes.length>=constants.MAX_STROKES||current.strokes.reduce((n,s)=>n+s.length,0)>=constants.MAX_POINTS){report(Error('这张画的线条已达到上限，可以先撤销一笔再画。'));return;}
      event.preventDefault?.();pointerId=event.pointerId;pending=[first];limitReported=false;
      try{canvas.setPointerCapture?.(pointerId);}catch(problem){cancel();report(Error('这一笔没有开始成功，请重新落笔。'));return;}
      render();
    }
    function move(event){
      if(destroyed||!pending||event.pointerId!==pointerId)return;
      if(isDisabled()){cancel();render();return;}
      event.preventDefault?.();add(event);render();
    }
    function up(event){
      if(destroyed||!pending||event.pointerId!==pointerId)return;
      if(isDisabled()){cancel();render();return;}
      event.preventDefault?.();add(event);
      const stroke=pending,old=pointerId;pending=null;pointerId=null;limitReported=false;release(old);
      remember();current={version:constants.VERSION,strokes:[...current.strokes,stroke]};render();notify();
    }
    function interrupted(event){if(pending&&event.pointerId===pointerId){cancel();render();}}
    const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:interrupted,lostpointercapture:interrupted};
    if(canvas.style)canvas.style.touchAction='none';
    canvas.setAttribute?.('aria-disabled',String(isDisabled()));
    for(const [name,handler]of Object.entries(handlers))canvas.addEventListener(name,handler);
    render();
    return Object.freeze({
      value:()=>normalize(current),
      undo(){if(destroyed||isDisabled())return false;cancel();
        if(undoStack.length)current=undoStack.pop();
        else if(current.strokes.length)current={version:constants.VERSION,strokes:current.strokes.slice(0,-1)};
        else{render();return false;}
        render();notify();return true;},
      clear(){if(destroyed||isDisabled())return false;cancel();if(!current.strokes.length){render();return false;}remember();current=empty();render();notify();return true;},
      destroy(){if(destroyed)return;destroyed=true;cancel();render();for(const [name,handler]of Object.entries(handlers))canvas.removeEventListener(name,handler);
        if(canvas.style)canvas.style.touchAction=oldTouchAction||'';
        if(oldDisabled===null||oldDisabled===undefined)canvas.removeAttribute?.('aria-disabled');else canvas.setAttribute?.('aria-disabled',oldDisabled);
      }
    });
  }
  return Object.freeze({constants,empty,normalize,hasInk,fingerprint,exportPNG,mount});
});
