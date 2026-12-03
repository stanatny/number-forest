/* Short recordings become mono 16-bit PCM WAV before either ASR endpoint. */
(function (root,factory) {
  'use strict';
  const api=factory(root);
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.AiVoiceInput=api;
})(globalThis,function (root) {
  'use strict';
  function wav(channels, sampleRate, outputRate=16000) {
    if (!Array.isArray(channels) || !channels.length || !channels[0].length || !(sampleRate>0)) throw new Error('录音为空，请重新说一句。');
    const length=channels[0].length;
    if (channels.some(c=>c.length!==length) || length/sampleRate>20) throw new Error('请把录音控制在二十秒以内。');
    const count=Math.max(1,Math.floor(length*outputRate/sampleRate));
    const bytes=new ArrayBuffer(44+count*2), view=new DataView(bytes);
    const word=(at,text)=>{for(let i=0;i<text.length;i++)view.setUint8(at+i,text.charCodeAt(i));};
    word(0,'RIFF');view.setUint32(4,36+count*2,true);word(8,'WAVE');word(12,'fmt ');
    view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
    view.setUint32(24,outputRate,true);view.setUint32(28,outputRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
    word(36,'data');view.setUint32(40,count*2,true);
    for(let i=0;i<count;i++){
      const at=i*sampleRate/outputRate, a=Math.floor(at), b=Math.min(length-1,a+1), mix=at-a;
      let value=0;
      for(const c of channels)value+=c[a]*(1-mix)+c[b]*mix;
      value=Math.max(-1,Math.min(1,value/channels.length));
      view.setInt16(44+i*2,value<0?Math.round(value*32768):Math.round(value*32767),true);
    }
    return bytes;
  }
  function base64(bytes) {
    const array=new Uint8Array(bytes);let s='';
    for(let i=0;i<array.length;i+=8192)s+=String.fromCharCode(...array.subarray(i,i+8192));
    return root.btoa(s);
  }
  async function start({onStop}={}) {
    if (!root.isSecureContext || !root.navigator?.mediaDevices?.getUserMedia || !root.MediaRecorder) throw new Error('此浏览器暂不能录音，可以用系统听写、豆包或微信输入法，或请家长代输。');
    let stream;
    try{stream=await root.navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});}
    catch(_){throw new Error('没有获得麦克风使用权限，或麦克风暂不可用。可以用系统听写、豆包或微信输入法，也可以请家长代输。');}
    let cancelled=false,finished=false,settled=false,tracksStopped=false,notified=false,stopReceived=false,timer,recorder,context;
    const chunks=[];
    let resolve,reject;
    const done=new Promise((yes,no)=>{resolve=yes;reject=no;});
    // Navigation can cancel a recording before the caller awaits stop().
    done.catch(()=>{});
    const cleanup=()=>{
      clearTimeout(timer);
      if(tracksStopped)return;
      tracksStopped=true;
      let tracks=[];try{tracks=stream.getTracks();}catch(_){}
      for(const track of tracks)try{track.stop();}catch(_){}
    };
    const closeContext=()=>{
      const current=context;context=null;
      if(!current)return Promise.resolve();
      try{return Promise.resolve(current.close()).catch(()=>{});}catch(_){return Promise.resolve();}
    };
    const notify=()=>{
      if(notified||cancelled)return;
      notified=true;
      try{Promise.resolve(onStop?.()).catch(()=>{});}catch(_){}
    };
    const failure=message=>{
      if(settled)return false;
      settled=true;finished=true;cleanup();chunks.length=0;reject(new Error(message));closeContext();return true;
    };
    const stopped=async()=>{
      if(stopReceived||settled)return;
      stopReceived=true;finished=true;cleanup();notify();
      try {
        if(cancelled||settled)return;
        const Context=root.AudioContext || root.webkitAudioContext;
        context=new Context();
        const encoded=await new Blob(chunks,{type:recorder.mimeType}).arrayBuffer();
        if(cancelled||settled)return;
        const recording=await context.decodeAudioData(encoded);
        if(cancelled||settled)return;
        const channels=Array.from({length:recording.numberOfChannels},(_,i)=>recording.getChannelData(i));
        const bytes=wav(channels,recording.sampleRate);
        const result={audio:base64(bytes),durationMs:Math.round(recording.duration*1000)};
        settled=true;
        resolve(result);
      } catch (_) {failure('这段录音无法转换，可以用系统听写、豆包或微信输入法继续。');}
      finally {chunks.length=0;await closeContext();}
    };
    const stop=()=>{
      if(!finished&&!settled){
        finished=true;
        try{
          if(recorder.state!=='inactive')recorder.stop();
          else if(!stopReceived)failure('录音已经停止，未得到可用声音。可以重新录音或使用输入法。');
        }catch(_){failure('录音没有完成，请重新试一次或使用输入法。');}
        cleanup();notify();
      }
      return done;
    };
    try{
      const mime=typeof root.MediaRecorder.isTypeSupported==='function'?['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>root.MediaRecorder.isTypeSupported(t)):undefined;
      recorder=new root.MediaRecorder(stream,mime?{mimeType:mime}:undefined);
      recorder.addEventListener('dataavailable',event=>{if(!settled&&!cancelled&&event.data?.size)chunks.push(event.data);});
      recorder.addEventListener('error',()=>{
        if(!failure('录音没有完成，请重新试一次或使用输入法。'))return;
        try{if(recorder.state!=='inactive')recorder.stop();}catch(_){}
        notify();
      });
      recorder.addEventListener('stop',stopped);
      recorder.start();
      if(settled)throw new Error('recording stopped during startup');
      if(!finished)timer=setTimeout(stop,15000);
    }catch(_){
      failure('麦克风已获得，但录音无法启动。可以用系统听写、豆包或微信输入法，或请家长代输。');
      try{if(recorder&&recorder.state!=='inactive')recorder.stop();}catch(_){}
      cleanup();
      throw new Error('麦克风已获得，但录音无法启动。可以用系统听写、豆包或微信输入法，或请家长代输。');
    }
    return {stop,cancel(){
      cancelled=true;finished=true;
      if(!settled){settled=true;reject(new DOMException('已取消','AbortError'));}
      try{if(recorder.state!=='inactive')recorder.stop();}catch(_){}
      cleanup();chunks.length=0;closeContext();
    },active:()=>!finished};
  }
  return Object.freeze({wav,start});
});
