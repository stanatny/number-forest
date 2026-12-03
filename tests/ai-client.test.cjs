const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const create=require('../src/ai-client.js');
const {wav}=require('../src/ai-voice-input.js');
const reply=(data,status=200)=>({ok:status<400,status,headers:{get:()=> 'application/json'},json:async()=>data});
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
const initialConfig={provider:'deepseek',model:'deepseek-flash',revision:1,connectionId:'first-connection',voiceEnabled:false};
const nextConfig={...initialConfig,revision:2,connectionId:'next-connection'};
test('connector is initially unselected and only applies an explicitly tested choice',async()=>{
  const calls=[];
  const client=create({fetch:async(url,options)=>{calls.push({url,options});return reply(url.endsWith('status')?{available:true,csrfToken:'csrf-fixture',config:null}:{config:{provider:'deepseek',model:'fixture-model',revision:1}});}});
  assert.equal(client.snapshot().config,null);
  await assert.rejects(async()=>client.connect('deepseek','fixture-key'),{code:'connector_unavailable'});
  await client.status();
  await client.connect('deepseek','fixture-key');
  assert.equal(client.snapshot().config,null);
  await client.apply('draft-fixture','fixture-model',false);
  assert.equal(client.snapshot().config.model,'fixture-model');
  assert.equal(calls[1].options.headers['X-AI-CSRF'],'csrf-fixture');
  assert.equal(calls[1].options.cache,'no-store');
  assert.equal(calls[1].options.credentials,'same-origin');
  assert.equal(JSON.stringify(client.snapshot()).includes('fixture-key'),false);
});
test('static hosting stays usable without pretending a connector exists',async()=>{
  const client=create({fetch:async()=>({ok:false,status:404,headers:{get:()=> 'text/html'}})});
  assert.equal((await client.status()).available,false);
  await assert.rejects(async()=>client.chat({input:'hello'}),{code:'connector_unavailable'});
});
test('late status success or failure cannot replace a newer apply or disconnect, including its CSRF state',async t=>{
  for(const mutation of ['apply','clear'])for(const outcome of ['success','failure'])await t.test(mutation+' / late '+outcome,async()=>{
    const late=deferred(),calls=[];let statuses=0;
    const client=create({fetch:async(url,options)=>{
      calls.push({url,options});
      if(url.endsWith('status'))return ++statuses===1?reply({available:true,csrfToken:'current-csrf',config:initialConfig}):late.promise;
      if(url.endsWith('apply'))return reply({config:nextConfig});
      if(url.endsWith('config'))return reply({config:null});
      return reply({models:[]});
    }});
    await client.status();const pending=client.status();
    if(mutation==='apply')await client.apply('draft','deepseek-flash',false);else await client.clear();
    if(outcome==='success')late.resolve(reply({available:true,csrfToken:'stale-csrf',config:initialConfig}));
    else late.reject(new Error('late network failure'));
    await pending;
    assert.equal(client.snapshot().available,true);
    assert.deepEqual(client.snapshot().config,mutation==='apply'?nextConfig:null);
    await client.models('draft');assert.equal(calls.at(-1).options.headers['X-AI-CSRF'],'current-csrf');
  });
});
test('a status read begun during an apply cannot overwrite its eventual result',async()=>{
  const change=deferred(),late=deferred();let statuses=0;
  const client=create({fetch:async url=>{
    if(url.endsWith('status'))return ++statuses===1?reply({available:true,csrfToken:'csrf',config:initialConfig}):late.promise;
    if(url.endsWith('apply'))return change.promise;
    throw Error('unexpected mock request');
  }});
  await client.status();const applying=client.apply('draft','deepseek-flash',false),reading=client.status();
  change.resolve(reply({config:nextConfig}));await applying;
  late.resolve(reply({available:true,csrfToken:'old',config:initialConfig}));await reading;
  assert.deepEqual(client.snapshot().config,nextConfig);assert.equal(client.snapshot().csrfToken,'csrf');
});
test('only the most recent overlapping status read can update availability or configuration',async()=>{
  const old=deferred(),latest=deferred();let statuses=0;
  const client=create({fetch:async()=>++statuses===1?reply({available:true,csrfToken:'first',config:null}):statuses===2?old.promise:latest.promise});
  await client.status();const a=client.status(),b=client.status();
  latest.resolve(reply({available:true,csrfToken:'new',config:nextConfig}));await b;
  old.reject(new Error('older failed read'));await a;
  assert.deepEqual(client.snapshot().config,nextConfig);assert.equal(client.snapshot().available,true);assert.equal(client.snapshot().csrfToken,'new');
});
test('an earlier configuration response cannot undo a later explicit configuration choice',async t=>{
  for(const first of ['apply','clear'])await t.test(first+' finishes last',async()=>{
    const late=deferred();let statuses=0;
    const client=create({fetch:async url=>{
      if(url.endsWith('status'))return reply({available:true,csrfToken:'csrf',config:initialConfig});
      if((first==='apply'&&url.endsWith('apply'))||(first==='clear'&&url.endsWith('config')))return late.promise;
      return reply({config:first==='apply'?null:nextConfig});
    }});
    await client.status();
    const older=first==='apply'?client.apply('draft','deepseek-flash',false):client.clear();
    if(first==='apply')await client.clear();else await client.apply('new-draft','deepseek-flash',false);
    late.resolve(reply({config:first==='apply'?nextConfig:null}));await older;
    assert.deepEqual(client.snapshot().config,first==='apply'?null:nextConfig);
  });
});
test('WAV resamples stereo, clips amplitude, and rejects oversized recordings',()=>{
  const buffer=wav([new Float32Array([2,2,-2,-2]),new Float32Array([0,0,0,0])],32000);
  const view=new DataView(buffer);
  assert.equal(Buffer.from(buffer).toString('ascii',0,4),'RIFF');
  assert.equal(view.getUint16(22,true),1);
  assert.equal(view.getUint32(24,true),16000);
  assert.equal(view.getUint32(40,true),4);
  assert.equal(view.getInt16(44,true),32767);
  assert.equal(view.getInt16(46,true),-32768);
  assert.throws(()=>wav([new Float32Array(320001)],16000),/二十秒/);
});

function mediaFixture(options={}){
  const tracks=[0,1].map(()=>({stops:0,stop(){this.stops++;}})),recorders=[],contexts=[],timers=new Map();
  let timerId=0,decodeCalls=0;
  const decoded={numberOfChannels:1,sampleRate:16000,duration:0.01,getChannelData:()=>new Float32Array(160)};
  class Recorder{
    static isTypeSupported(){if(options.supportThrows)throw Error('raw MIME failure');return true;}
    constructor(){if(options.constructThrows)throw Error('raw constructor failure');this.listeners=new Map();this.state='inactive';this.mimeType='audio/webm';this.stops=0;recorders.push(this);}
    addEventListener(name,fn){const listeners=this.listeners.get(name)||[];listeners.push(fn);this.listeners.set(name,listeners);}
    emit(name,event={}){for(const fn of this.listeners.get(name)||[])fn(event);}
    start(){this.state='recording';if(options.startThrows)throw Error('raw start failure');}
    stop(){this.stops++;if(options.stopThrows)throw Error('raw stop failure');this.state='inactive';queueMicrotask(()=>{this.emit('dataavailable',{data:new Blob(['recording'])});this.emit('stop');});}
  }
  class AudioContext{
    constructor(){this.closes=0;contexts.push(this);}
    async decodeAudioData(){decodeCalls++;if(options.decodeThrows)throw Error('raw decoder failure');return options.decoding?options.decoding.promise:decoded;}
    async close(){this.closes++;}
  }
  const sandbox={isSecureContext:true,navigator:{mediaDevices:{async getUserMedia(){if(options.permissionDenied)throw Error('raw permission failure');return {getTracks:()=>tracks};}}},
    MediaRecorder:Recorder,AudioContext,Blob,DOMException,btoa:value=>Buffer.from(value,'binary').toString('base64'),
    setTimeout:fn=>{const id=++timerId;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id)};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/ai-voice-input.js'),'utf8'),sandbox);
  return {api:sandbox.AiVoiceInput,tracks,recorders,contexts,timers,decoded,decodeCalls:()=>decodeCalls,
    fireTimer(){const fn=timers.values().next().value;assert.equal(typeof fn,'function');fn();}};
}
test('microphone permission rejection provides a Chinese input-method fallback without raw browser detail',async()=>{
  const h=mediaFixture({permissionDenied:true});
  await assert.rejects(h.api.start(),error=>/麦克风/.test(error.message)&&/输入法|听写/.test(error.message)&&!error.message.includes('raw'));
  assert.equal(h.recorders.length,0);assert.equal(h.timers.size,0);
});
test('recorder format, construction and start failures stop every acquired track',async t=>{
  for(const kind of ['supportThrows','constructThrows','startThrows'])await t.test(kind,async()=>{
    const h=mediaFixture({[kind]:true});
    await assert.rejects(h.api.start(),error=>/录音|麦克风/.test(error.message)&&/输入法|听写/.test(error.message)&&!error.message.includes('raw'));
    assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);assert.equal(h.timers.size,0);
  });
});
test('manual and automatic recording stops release tracks, close decoding and notify once',async t=>{
  for(const mode of ['manual','automatic'])await t.test(mode,async()=>{
    const h=mediaFixture();let notifications=0;
    const capture=await h.api.start({onStop:()=>notifications++});
    assert.equal(capture.active(),true);
    if(mode==='automatic')h.fireTimer();
    const result=await capture.stop();
    assert.equal(capture.active(),false);assert.equal(result.durationMs,10);assert.match(result.audio,/^UklGR/);
    assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);assert.equal(h.timers.size,0);
    assert.equal(h.contexts.length,1);assert.equal(h.contexts[0].closes,1);assert.equal(notifications,1);
    await capture.stop();assert.equal(h.recorders[0].stops,1);
  });
});
test('recording errors settle stop(), leave no active microphone and ignore a later stop event',async()=>{
  const h=mediaFixture();let notifications=0;
  const capture=await h.api.start({onStop:()=>notifications++});
  h.recorders[0].emit('error');
  await assert.rejects(capture.stop(),/录音.*输入法/);
  assert.equal(capture.active(),false);assert.equal(h.timers.size,0);assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);
  h.recorders[0].emit('stop');await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.decodeCalls(),0);assert.equal(notifications,1);
});
test('a throwing stop() releases tracks and returns a usable rejection instead of stranding the recording',async()=>{
  const h=mediaFixture({stopThrows:true});let notifications=0;
  const capture=await h.api.start({onStop:()=>notifications++});
  await assert.rejects(capture.stop(),/录音.*输入法/);
  assert.equal(capture.active(),false);assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);assert.equal(h.timers.size,0);assert.equal(notifications,1);
});
test('cancel immediately rejects and cleans up without invoking the automatic-submit callback',async()=>{
  const h=mediaFixture();let notifications=0;
  const capture=await h.api.start({onStop:()=>notifications++});capture.cancel();capture.cancel();
  await assert.rejects(capture.stop(),{name:'AbortError'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(capture.active(),false);assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);assert.equal(h.timers.size,0);assert.equal(h.decodeCalls(),0);assert.equal(notifications,0);
});
test('decoder failure and cancellation during conversion both close the audio context',async t=>{
  await t.test('decode fails',async()=>{
    const h=mediaFixture({decodeThrows:true}),capture=await h.api.start();
    await assert.rejects(capture.stop(),/转换.*输入法/);
    assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);assert.equal(h.contexts[0].closes,1);
  });
  await t.test('cancel during decode',async()=>{
    const decoding=deferred(),h=mediaFixture({decoding}),capture=await h.api.start();
    const stopping=capture.stop();await new Promise(resolve=>setImmediate(resolve));assert.equal(h.decodeCalls(),1);
    capture.cancel();await assert.rejects(stopping,{name:'AbortError'});
    assert.equal(h.contexts[0].closes,1);assert.deepEqual(h.tracks.map(t=>t.stops),[1,1]);
    decoding.resolve(h.decoded);await new Promise(resolve=>setImmediate(resolve));
    assert.equal(h.contexts[0].closes,1);assert.equal(h.timers.size,0);
  });
});
