/* Same-origin family connector. Credentials never enter learner storage. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.AiConnection = factory({fetch:root.fetch.bind(root), base:new URL('./api/ai/',document.baseURI).href});
})(globalThis, function ({fetch, base = '/api/ai/'} = {}) {
  let csrfToken = '';
  let snapshot = {available:false, config:null};
  let stateVersion=0,statusSequence=0,mutationSequence=0,activeMutations=0;
  class ConnectionError extends Error {
    constructor(code, message, status = 0) { super(message); this.name='ConnectionError'; this.code=code; this.status=status; }
  }
  async function request(method, route, body, signal) {
    const response = await fetch(base + route, {
      method, cache:'no-store', credentials:'same-origin', signal,
      headers:{Accept:'application/json', ...(body ? {'Content-Type':'application/json'} : {}),
        ...(csrfToken ? {'X-AI-CSRF':csrfToken} : {})},
      ...(body ? {body:JSON.stringify(body)} : {})
    });
    const type=response.headers.get('content-type') || '';
    if (!type.includes('application/json')) throw new ConnectionError('connector_unavailable','这个地址还没有连接家庭 AI 服务。',response.status);
    const result=await response.json();
    if (!response.ok || result.error) throw new ConnectionError(result.error?.code || 'request_failed',result.error?.message || '这次连接没有完成，请稍后重试。',response.status);
    return result;
  }
  async function status(signal) {
    const version=stateVersion,sequence=++statusSequence;
    const current=()=>version===stateVersion&&sequence===statusSequence&&activeMutations===0;
    try {
      const result=await request('GET','status',null,signal);
      if (!result.available || !result.csrfToken) throw new ConnectionError('connector_unavailable','尚未连接家庭 AI 服务。');
      if(current()){csrfToken=result.csrfToken;snapshot=result;}
    } catch (error) {
      if (error.name==='AbortError') throw error;
      if(current()){
        csrfToken='';
        snapshot={available:false,config:null,message:'AI 课程需要家庭 AI 服务。请使用可连接接口的地址，由家长完成 Key 配置后再开始。'};
      }
    }
    return {...snapshot};
  }
  function ensure() {
    if (!snapshot.available || !csrfToken) throw new ConnectionError('connector_unavailable','请先连接家庭 AI 服务。');
  }
  async function changeConfig(method,route,body,signal) {
    ensure();
    const sequence=++mutationSequence;
    // Invalidate observations made before or while a configuration is changing.
    // These counters are local ordering markers and contain no credentials.
    stateVersion++;activeMutations++;
    try{
      const result=await request(method,route,body,signal);
      if(sequence===mutationSequence)snapshot={...snapshot,config:result.config};
      return result;
    }finally{activeMutations--;stateVersion++;}
  }
  return Object.freeze({
    status, snapshot:() => ({...snapshot}),
    connect(provider,key,signal) { ensure(); return request('POST','connect',{provider,key},signal); },
    models(draftId,signal) { ensure(); return request('GET','models?draftId='+encodeURIComponent(draftId),null,signal); },
    test(draftId,model,signal) { ensure(); return request('POST','test',{draftId,model},signal); },
    apply(draftId,model,voiceEnabled,signal) { return changeConfig('POST','apply',{draftId,model,voiceEnabled:!!voiceEnabled},signal); },
    clear(signal) { return changeConfig('DELETE','config',null,signal); },
    chat(payload,signal) { ensure(); return request('POST','chat',payload,signal); },
    assessActivity(payload,signal) { ensure(); return request('POST','activity-review',payload,signal); },
    englishPhoto(payload,signal) { ensure(); return request('POST','english-photo',payload,signal); },
    englishReview(payload,signal) { ensure(); return request('POST','english-review',payload,signal); },
    transcribe(audio,signal) { ensure(); return request('POST','transcribe',{audio,format:'wav'},signal); },
    ConnectionError
  });
});
