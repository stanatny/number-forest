const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {createHash,webcrypto}=require('node:crypto');
const sketch=require('../src/ai-sketch.js');
const plain=value=>JSON.parse(JSON.stringify(value));
const drawing=(...strokes)=>({version:1,strokes});
const source=fs.readFileSync(require.resolve('../src/ai-sketch.js'),'utf8');

class Canvas{
  constructor(){
    this.width=10;this.height=10;this.style={touchAction:'pan-y'};this.attrs=new Map();this.listeners=new Map();
    this.rect={left:20,top:30,width:400,height:250};this.captured=[];this.released=[];this.calls=[];
    const canvas=this;
    this.ctx={
      setTransform(...args){canvas.calls.push(['transform',...args]);},setLineDash(value){canvas.calls.push(['dash',value]);},
      fillRect(...args){canvas.calls.push(['fillRect',this.fillStyle,...args]);},
      beginPath(){canvas.calls.push(['begin']);},arc(...args){canvas.calls.push(['arc',...args]);},
      fill(){canvas.calls.push(['fill',this.fillStyle]);},moveTo(...args){canvas.calls.push(['move',...args]);},
      lineTo(...args){canvas.calls.push(['line',...args]);},
      stroke(){canvas.calls.push(['stroke',this.strokeStyle,this.lineWidth,this.lineCap,this.lineJoin]);}
    };
  }
  getContext(){return this.ctx;}
  getBoundingClientRect(){return this.rect;}
  getAttribute(name){return this.attrs.get(name)??null;}
  setAttribute(name,value){this.attrs.set(name,String(value));}
  removeAttribute(name){this.attrs.delete(name);}
  addEventListener(name,handler){this.listeners.set(name,handler);}
  removeEventListener(name,handler){if(this.listeners.get(name)===handler)this.listeners.delete(name);}
  setPointerCapture(id){this.captured.push(id);}
  releasePointerCapture(id){this.released.push(id);}
  dispatch(name,extra={}){
    const event={pointerId:1,isPrimary:true,button:0,clientX:220,clientY:155,preventDefault(){this.prevented=true;},...extra};
    this.listeners.get(name)?.(event);return event;
  }
}
function browser(overrides={}){
  const created=[];
  const env={Uint8Array,Blob,crypto:webcrypto,btoa:input=>Buffer.from(input,'binary').toString('base64'),
    document:{createElement(){const canvas=new Canvas();created.push(canvas);return canvas;}},...overrides};
  vm.runInNewContext(source,env,{filename:'ai-sketch.js'});
  return {api:env.AiSketch,created};
}
function stroke(canvas,points=[[220,155],[420,280]]){
  canvas.dispatch('pointerdown',{clientX:points[0][0],clientY:points[0][1]});
  for(const [clientX,clientY]of points.slice(1,-1))canvas.dispatch('pointermove',{clientX,clientY});
  const end=points.at(-1);canvas.dispatch('pointerup',{clientX:end[0],clientY:end[1]});
}

test('the shared drawing contract has strict bounded integer points and never aliases its input',()=>{
  assert.deepEqual(sketch.empty(),{version:1,strokes:[]});assert.notEqual(sketch.empty().strokes,sketch.empty().strokes);
  assert.equal(sketch.constants.WIDTH,800);assert.equal(sketch.constants.HEIGHT,500);
  assert.equal(sketch.constants.MAX_STROKES,80);assert.equal(sketch.constants.MAX_POINTS,4000);
  assert.ok(Object.isFrozen(sketch.constants));
  const value=drawing([[0,0],[1000,1000],[500,250]]),clean=sketch.normalize(value);
  assert.deepEqual(clean,value);value.strokes[0][0][0]=9;assert.equal(clean.strokes[0][0][0],0);
  clean.strokes.push([[1,2]]);assert.equal(value.strokes.length,1);
  assert.deepEqual(sketch.normalize(drawing([[-0,0]])),drawing([[0,0]]));
  const invalid=[null,{},[],{version:2,strokes:[]},{version:1,strokes:[],text:'hidden payload'},
    {version:1,strokes:'line'},drawing([]),drawing([0,1]),drawing([[1]]),drawing([[1,2,3]]),drawing([new Array(2)]),
    drawing([[NaN,0]]),drawing([[Infinity,0]]),drawing([['3',0]]),drawing([[1.1,0]]),drawing([[-1,0]]),drawing([[1001,0]])];
  for(const value of invalid){assert.equal(sketch.normalize(value),null,JSON.stringify(value));assert.equal(sketch.hasInk(value),false);assert.equal(sketch.fingerprint(value),null);}
  assert.equal(sketch.hasInk(sketch.empty()),false);assert.equal(sketch.hasInk(drawing([[500,500]])),true);
});

test('stroke and point caps accept exact boundaries and reject the next element',()=>{
  assert.ok(sketch.normalize(drawing(...Array.from({length:80},()=>[[500,500]]))));
  assert.equal(sketch.normalize(drawing(...Array.from({length:81},()=>[[500,500]]))),null);
  assert.ok(sketch.normalize(drawing(Array.from({length:4000},()=>[0,1000]))));
  assert.equal(sketch.normalize(drawing(Array.from({length:4001},()=>[0,1000]))),null);
  assert.equal(sketch.normalize(drawing(Array.from({length:3999},()=>[0,0]),[[1,1],[2,2]])),null);
});

test('fingerprints are exact canonical sequences, independent of object property order',()=>{
  const a=drawing([[1,2],[3,4]],[[5,6]]);
  assert.equal(sketch.fingerprint(a),sketch.fingerprint({strokes:a.strokes,version:1}));
  for(const b of [drawing([[3,4],[1,2]],[[5,6]]),drawing([[1,2],[3,4],[3,4]],[[5,6]]),drawing([[5,6]],[[1,2],[3,4]]),drawing([[1,2],[3,5]],[[5,6]])]){
    assert.notEqual(sketch.fingerprint(a),sketch.fingerprint(b));
  }
});

test('pointer input maps the whole displayed canvas to 0–1000, captures input and commits only at the end of a stroke',()=>{
  const canvas=new Canvas(),changes=[],api=sketch.mount(canvas,{onChange:value=>changes.push(value)});
  assert.equal(canvas.style.touchAction,'none');assert.equal(canvas.getAttribute('aria-disabled'),'false');
  canvas.dispatch('pointerdown');canvas.dispatch('pointermove',{clientX:320,clientY:205});
  assert.deepEqual(api.value(),sketch.empty());assert.equal(changes.length,0,'live drawing must not trigger a page repaint callback');
  canvas.dispatch('pointerup',{clientX:9999,clientY:-50});
  assert.deepEqual(api.value(),drawing([[500,500],[750,700],[1000,0]]));assert.equal(changes.length,1);
  assert.deepEqual(canvas.captured,[1]);assert.deepEqual(canvas.released,[1]);
  changes[0].strokes[0][0][0]=0;assert.equal(api.value().strokes[0][0][0],500);
  const copy=api.value();copy.strokes=[];assert.equal(api.value().strokes.length,1);
  api.destroy();
});

test('single taps remain visible; raster rendering always begins with an opaque white 800×500 background',()=>{
  const canvas=new Canvas(),api=sketch.mount(canvas);
  assert.deepEqual(canvas.calls.slice(0,3),[['transform',1,0,0,1,0,0],['dash',[]],['fillRect','#ffffff',0,0,800,500]]);
  assert.equal(canvas.ctx.globalAlpha,1);assert.equal(canvas.ctx.globalCompositeOperation,'source-over');
  stroke(canvas,[[220,155]]);
  assert.deepEqual(api.value(),drawing([[500,500]]));
  assert.ok(canvas.calls.some(call=>call[0]==='arc'&&call[1]===400&&call[2]===250&&call[3]===sketch.constants.LINE_WIDTH/2));
  assert.deepEqual(canvas.calls.at(-1),['fill','#000000']);assert.equal(canvas.width,800);assert.equal(canvas.height,500);
  api.destroy();
});

test('undo removes a complete stroke, and clearing the sheet can itself be undone',()=>{
  const initial=drawing([[0,0]]),canvas=new Canvas(),changes=[],api=sketch.mount(canvas,{drawing:initial,onChange:v=>changes.push(v)});
  initial.strokes[0][0][0]=800;
  stroke(canvas,[[40,50],[80,80],[120,100]]);
  assert.equal(api.value().strokes.length,2);assert.equal(changes.length,1);
  assert.equal(api.undo(),true);assert.deepEqual(api.value(),drawing([[0,0]]));assert.equal(changes.length,2);
  assert.equal(api.clear(),true);assert.deepEqual(api.value(),sketch.empty());
  assert.equal(api.clear(),false);assert.equal(changes.length,3,'clearing an already empty sheet is not a change');
  assert.equal(api.undo(),true);assert.deepEqual(api.value(),drawing([[0,0]]));
  assert.equal(api.undo(),true);assert.deepEqual(api.value(),sketch.empty(),'a restored initial stroke can also be undone');
  assert.equal(api.undo(),false);api.destroy();
});

test('secondary pointers, right buttons, cancellation and lost capture cannot add another child’s stroke',()=>{
  const canvas=new Canvas(),changes=[],api=sketch.mount(canvas,{onChange:v=>changes.push(v)});
  canvas.dispatch('pointerdown',{button:2});canvas.dispatch('pointerdown',{isPrimary:false,pointerId:2});
  assert.deepEqual(api.value(),sketch.empty());
  canvas.dispatch('pointerdown');canvas.dispatch('pointermove',{pointerId:2,clientX:300});canvas.dispatch('pointerup',{pointerId:2});
  assert.equal(changes.length,0);canvas.dispatch('pointercancel');assert.equal(changes.length,0);
  canvas.dispatch('pointerdown');canvas.dispatch('lostpointercapture');canvas.dispatch('pointerup');
  assert.deepEqual(api.value(),sketch.empty());assert.equal(changes.length,0);api.destroy();
});

test('disabled and destroyed components do not emit changes or retain unfinished pointer input',()=>{
  const canvas=new Canvas(),changes=[];let disabled=false;
  const api=sketch.mount(canvas,{onChange:v=>changes.push(v),disabled:()=>disabled});
  canvas.dispatch('pointerdown');disabled=true;canvas.dispatch('pointerup');assert.equal(changes.length,0);
  assert.equal(api.clear(),false);assert.equal(api.undo(),false);
  disabled=false;stroke(canvas,[[220,155]]);assert.equal(changes.length,1);
  canvas.dispatch('pointerdown',{clientX:50});api.destroy();api.destroy();
  assert.deepEqual(api.value(),drawing([[500,500]]));assert.equal(canvas.listeners.size,0);assert.equal(canvas.style.touchAction,'pan-y');assert.equal(canvas.getAttribute('aria-disabled'),null);
  canvas.dispatch('pointerup');assert.equal(api.clear(),false);assert.equal(api.undo(),false);assert.equal(changes.length,1);
});

test('the point budget stays bounded during pointer movement and reports the limit once per stroke',()=>{
  const canvas=new Canvas(),changes=[],errors=[],api=sketch.mount(canvas,{drawing:drawing(Array.from({length:3999},()=>[0,0])),onChange:v=>changes.push(v),onError:e=>errors.push(e.message)});
  canvas.dispatch('pointerdown');canvas.dispatch('pointermove',{clientX:250});canvas.dispatch('pointermove',{clientX:300});canvas.dispatch('pointerup',{clientX:350});
  assert.equal(changes.length,1);assert.equal(errors.length,1);assert.match(errors[0],/上限/);
  assert.equal(api.value().strokes.reduce((sum,line)=>sum+line.length,0),4000);
  canvas.dispatch('pointerdown');assert.equal(errors.length,2);assert.equal(changes.length,1);
  assert.equal(api.undo(),true);assert.equal(api.value().strokes.length,1);api.destroy();
});

test('bad geometry and failed capture do not create a partial saved stroke',()=>{
  const canvas=new Canvas(),errors=[],api=sketch.mount(canvas,{onError:e=>errors.push(e.message)});
  canvas.rect.width=0;stroke(canvas);assert.deepEqual(api.value(),sketch.empty());
  canvas.rect.width=400;canvas.setPointerCapture=()=>{throw Error('detached');};stroke(canvas);
  assert.deepEqual(api.value(),sketch.empty());assert.equal(errors.length,1);api.destroy();
  assert.throws(()=>sketch.mount(new Canvas(),{drawing:{version:9,strokes:[]}}),/格式/);
});

test('PNG export hashes exactly the encoded canvas blob, and never includes draft JSON in its payload',async()=>{
  const bytes=Buffer.from([137,80,78,71,13,10,26,10,1,2,3,4]),created=[];
  const h=browser({document:{createElement(){const canvas=new Canvas();canvas.toBlob=(callback,mime)=>{assert.equal(mime,'image/png');callback(new Blob([bytes],{type:mime}));};created.push(canvas);return canvas;}}});
  const value=drawing([[0,0],[1000,1000]]),before=structuredClone(value),output=await h.api.exportPNG(value);
  assert.equal(output.mime,'image/png');assert.equal(output.width,800);assert.equal(output.height,500);
  assert.equal(output.sha256,createHash('sha256').update(bytes).digest('hex'));assert.match(output.sha256,/^[a-f0-9]{64}$/);
  assert.deepEqual(Buffer.from(output.data,'base64'),bytes);assert.equal(output.data.includes('data:'),false);
  assert.deepEqual(Object.keys(output).sort(),['data','height','mime','sha256','width']);assert.deepEqual(value,before);
  assert.ok(created[0].calls.some(call=>call[0]==='fillRect'&&call[1]==='#ffffff'&&call[4]===800&&call[5]===500));
  assert.ok(created[0].calls.some(call=>call[0]==='stroke'&&call[1]==='#000000'&&call[3]==='round'&&call[4]==='round'));
  assert.equal(plain(h.api.empty()).version,1,'the browser UMD exports the same contract');
});

test('blank, invalid, oversized and failed PNG exports fail before a request could be prepared',async()=>{
  let made=0;
  const h=browser({document:{createElement(){made++;const canvas=new Canvas();canvas.toBlob=callback=>callback(new Blob([new Uint8Array(sketch.constants.MAX_BYTES+1)],{type:'image/png'}));return canvas;}}});
  await assert.rejects(h.api.exportPNG(sketch.empty()),/先画/);await assert.rejects(h.api.exportPNG(null),/格式/);assert.equal(made,0);
  await assert.rejects(h.api.exportPNG(drawing([[500,500]])),/1 MB/);assert.equal(made,1);
  const failed=browser({document:{createElement(){const canvas=new Canvas();canvas.toBlob=callback=>callback(null);return canvas;}}});
  await assert.rejects(failed.api.exportPNG(drawing([[0,0]])),/没有导出成功/);
});
