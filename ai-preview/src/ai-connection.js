/* Invitation transport is separate from learner records and the family connector. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory;
  else if(root.AiInvite&&root.AiBrowserClient){
    let storage;try{storage=root.localStorage;}catch(_){/* Private browsing may block storage. */}
    root.AiConnection=factory({server:root.AiConnection,
      browser:root.AiBrowserClient.create({fetch:root.fetch.bind(root),crypto:root.crypto,lessons:root.AiLessons}),
      invite:root.AiInvite,storage,fetch:root.fetch.bind(root),
      manifestURL:new URL('./assets/ai-invite.json',document.baseURI).href,
      secure:root.isSecureContext===true&&!!root.crypto?.subtle});
  }
})(globalThis,function({server,browser,invite,storage,fetch,manifestURL='assets/ai-invite.json',secure=true}={}){
  const remembered=invite.createRemembered(storage);
  let serverState=server.snapshot(),manifest=null,manifestJob=null,manifestChecked=false;
  let mode='',epoch=0,restoreTried=false,restoring=null,notice='';
  let invitationAvailable=secure;
  const abort=()=>{const e=new Error('操作已取消。');e.name='AbortError';return e;};
  const current=(token,signal)=>{if(token!==epoch||signal?.aborted)throw abort();};
  function snapshot(){
    const local=browser.snapshot();
    return {...serverState,available:!!serverState.available||invitationAvailable,
      manualAvailable:!!serverState.available,invitationAvailable,
      remembered:!!(manifest&&remembered.read(manifest.id)),
      config:mode==='invite'?local.config:serverState.config||null,
      message:notice||(!invitationAvailable&&!serverState.available?serverState.message:'')||'',restoring:!!restoring};
  }
  async function loadManifest(){
    if(!secure){invitationAvailable=false;return null;}
    if(manifestChecked)return manifest;
    if(!manifestJob)manifestJob=(async()=>{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
      try{
        const r=await fetch(manifestURL,{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
        if(!r.ok||!(r.headers.get('content-type')||'').includes('application/json'))throw Error();
        const text=await r.text();if(text.length>16384)throw Error();
        const data=JSON.parse(text);invite.validate(data);manifest=data;invitationAvailable=true;
      }catch(_){manifest=null;invitationAvailable=false;}
      finally{clearTimeout(timer);manifestChecked=!!manifest;manifestJob=null;}
      return manifest;
    })();
    return manifestJob;
  }
  async function unlockInvitation(code,remember=true,signal){
    const token=++epoch;restoreTried=true;notice='';
    const envelope=await loadManifest();current(token,signal);
    if(!envelope)throw Error('邀请码入口暂不可用，请刷新后重试，或使用自己的 API Key。');
    let secret=await invite.decrypt(envelope,code);current(token,signal);mode='invite';
    let activated;
    try{activated=await browser.activate({apiKey:secret.apiKey,inviteId:envelope.id},signal);}
    finally{secret=null;}
    current(token,signal);mode='invite';
    try{if((remember?remembered.remember(envelope.id,code):remembered.forget())!==true)throw Error();}
    catch(_){notice='本次已连接，但浏览器未能保存设置。下次进入可能需要重新输入邀请码。';}
    return {...snapshot(),...(notice?{storageWarning:notice}:{})};
  }
  // Discover routes and saved settings without decrypting an invitation or testing a provider.
  async function inspect(signal,{preferInvitation=false}={}){
    const token=epoch;
    if(preferInvitation&&!restoreTried)await loadManifest();
    const hasInvitation=mode==='invite'&&browser.snapshot().config;
    const savedInvitation=preferInvitation&&!restoreTried&&manifest&&!!remembered.read(manifest.id);
    if(token===epoch&&!savedInvitation&&!(preferInvitation&&hasInvitation)){
      const [observed]=await Promise.all([server.status(signal),loadManifest()]);
      if(token===epoch)serverState=observed;
    }
    const state=snapshot();
    return {...state,canRestoreInvitation:!restoreTried&&state.remembered};
  }
  async function status(signal,options){
    if(mode==='invite'&&browser.snapshot().config)return snapshot();
    const token=epoch;
    await inspect(signal,options);
    if(token!==epoch)return snapshot();
    if(!restoreTried&&manifest){
      restoreTried=true;
      const code=remembered.read(manifest.id);
      if(code){
        // An explicit remembered invitation wins over an older manual session.
        mode='invite';
        const attempt=unlockInvitation(code,true,signal),restoreEpoch=epoch;
        const pending=attempt.catch(e=>{
          if(e.name!=='AbortError'&&epoch===restoreEpoch)notice='记住的邀请码暂时没能连接，请在家长设置里重试。';
        }).finally(()=>{if(restoring===pending)restoring=null;});
        restoring=pending;
      }
    }
    if(restoring)await restoring;
    return snapshot();
  }
  function requireServer(){if(!serverState.available)throw Error('自己填写 Key 的方式需要家庭 AI 服务，请使用 AI 体验站。');}
  async function clear(signal){
    const token=++epoch;restoreTried=true;mode='invite';notice='';
    await browser.clear();
    let storageError;try{if(remembered.forget()!==true)throw Error();}catch(_){storageError=Error('已断开，但浏览器未能清除记住的邀请码，请清除此站点的数据。');}
    if(serverState.available){const result=await server.clear(signal);current(token,signal);serverState={...serverState,config:result.config||null};}
    else serverState={...serverState,config:null};
    if(storageError)throw storageError;
    return {config:null};
  }
  return Object.freeze({inspect,status,snapshot,unlockInvitation,
    async retryInvitation(signal){const envelope=await loadManifest(),code=envelope&&remembered.read(envelope.id);if(!code)throw Error('这个浏览器没有可用的邀请码，请重新输入。');return unlockInvitation(code,true,signal);},
    async forgetInvitation(){++epoch;restoreTried=true;mode='invite';await browser.clear();if(remembered.forget()!==true)throw Error('浏览器未能清除邀请码，请清除此站点的数据。');return snapshot();},
    connect(provider,key,signal){requireServer();return server.connect(provider,key,signal);},
    models(draftId,signal){requireServer();return server.models(draftId,signal);},
    test(draftId,model,signal){requireServer();return server.test(draftId,model,signal);},
    async apply(draftId,model,voiceEnabled,signal){
      requireServer();const token=++epoch,result=await server.apply(draftId,model,voiceEnabled,signal);current(token,signal);
      await browser.clear();mode='server';restoreTried=true;serverState=server.snapshot();
      try{if(remembered.forget()!==true)throw Error();}catch(_){notice='当前使用自己的 Key；浏览器未能清除旧邀请码，请在设置里清除。';}
      return result;
    },clear,
    assessActivity(payload,signal){return mode==='invite'?browser.assessActivity(payload,signal):server.assessActivity(payload,signal);},
    englishPhoto(payload,signal){return mode==='invite'?browser.englishPhoto(payload,signal):server.englishPhoto(payload,signal);},
    englishReview({lessonId,stepIndex,draft},messages,format,signal){
      return mode==='invite'?browser.englishReview(messages,signal,format):server.englishReview({lessonId,stepIndex,draft},signal);
    },
    chat(payload,signal){return mode==='invite'?browser.chat(payload,signal):server.chat(payload,signal);},
    transcribe(audio,signal){return mode==='invite'?browser.transcribe(audio,signal):server.transcribe(audio,signal);}
  });
});
