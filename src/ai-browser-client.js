/* Invitation trial: known HTTPS endpoint, free router only, decrypted key in memory. */
(function(root,factory){
  'use strict';
  const api=factory(typeof module==='object'&&module.exports?require('./ai-lessons.js'):root.AiLessons,root);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.AiBrowserClient=api;
})(globalThis,function(defaultLessons,root){
  'use strict';
  const MODEL='openrouter/free',ORIGIN='https://openrouter.ai/api/v1/';
  const LIMITS=Object.freeze({requests:20,perRound:3});
  const MAX_BYTES=1024*1024,shortId=/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,119}$/;
  const modelId=/^[a-zA-Z0-9][a-zA-Z0-9._:/@+-]{0,199}$/;
  const TEST_IMAGE='iVBORw0KGgoAAAANSUhEUgAAAIAAAABACAIAAABdtOgoAAAAxElEQVR4nO3bsQ2AMBAEQfffNLRAgHSsmJULuNfEPpemnfWAvwdgHIBxAMYBGAdgHIBxAMYBGAdgHIBxzwDO2by3jvzwfAAAALQviM8HAABA+4L4fAAAALQviM8HAABA+4L4fAAAALQviM8HAABA+4L4fAAAALQviM8HAABA+4L4fAAAALQviM8HAABA+4L4fAAAALQviM8HAABA+4L4fAAAALQviM/3UXscgHEAxgEYB2AcgHEAxgEYB2AcgHEAxgEYdwP40r0btVTodQAAAABJRU5ErkJggg==';
  const chars=value=>[...value].length;
  class ConnectionError extends Error{
    constructor(code,message,status=0){super(message);this.name='ConnectionError';this.code=code;this.status=status;}
  }
  const fail=(code,message,status=0)=>new ConnectionError(code,message,status);
  const aborted=()=>Object.assign(new Error('请求已取消。'),{name:'AbortError'});
  const checkFields=(value,allowed)=>{
    if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!allowed.includes(k)))
      throw fail('INVALID_REQUEST','请求包含不支持的内容。',400);
  };
  const crc32=bytes=>{let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^(0xedb88320&-(crc&1));}return (crc^0xffffffff)>>>0;};
  function imageData(image,decode){
    checkFields(image,['data','mime']);
    if(!['image/png','image/webp'].includes(image.mime))throw fail('INVALID_IMAGE','请使用 PNG 或 WebP 课程图片。',400);
    const value=image.data;
    if(typeof value!=='string'||!value||value.length>Math.ceil(MAX_BYTES/3)*4||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))
      throw fail('INVALID_IMAGE','课程图片格式不正确或超过 1 MB。',400);
    let bytes;try{bytes=Uint8Array.from(decode(value),c=>c.charCodeAt(0));}catch{throw fail('INVALID_IMAGE','课程图片不能读取。',400);}
    if(!bytes.length||bytes.length>MAX_BYTES)throw fail('MEDIA_TOO_LARGE','图片不能超过 1 MB。',413);
    const view=new DataView(bytes.buffer),ascii=(start,length)=>String.fromCharCode(...bytes.subarray(start,start+length));
    if(image.mime==='image/png'){
      if(bytes.length<45||ascii(0,8)!=='\x89PNG\r\n\x1a\n')throw fail('INVALID_IMAGE','图片内容与格式不一致。',400);
      let offset=8,data=false,end=false;
      while(offset+12<=bytes.length){
        const size=view.getUint32(offset),next=offset+size+12;
        if(next>bytes.length||crc32(bytes.subarray(offset+4,next-4))!==view.getUint32(next-4))throw fail('INVALID_IMAGE','图片数据不完整。',400);
        const type=ascii(offset+4,4);
        if(offset===8){
          if(type!=='IHDR'||size!==13)throw fail('INVALID_IMAGE','图片头不正确。',400);
          const width=view.getUint32(offset+8),height=view.getUint32(offset+12);
          if(!width||!height||width>4096||height>4096||width*height>8388608)throw fail('INVALID_IMAGE','图片尺寸过大。',400);
        }
        data ||= type==='IDAT';
        if(type==='IEND'){end=size===0&&next===bytes.length;break;}offset=next;
      }
      if(!data||!end)throw fail('INVALID_IMAGE','图片数据不完整。',400);
    }else if(bytes.length<20||ascii(0,4)!=='RIFF'||ascii(8,4)!=='WEBP'||view.getUint32(4,true)+8!==bytes.length||!['VP8 ','VP8L','VP8X'].includes(ascii(12,4)))
      throw fail('INVALID_IMAGE','图片内容与格式不一致。',400);
    return {mime:image.mime,data:image.data};
  }
  function contextData(context){
    if(context===undefined)return [];
    if(!Array.isArray(context)||context.length>2)throw fail('INVALID_CONTEXT','只能带入本课至多两组已核对的前文。',400);
    return context.map(pair=>{
      checkFields(pair,['input','output']);
      if(typeof pair.input!=='string'||!pair.input.trim()||chars(pair.input)>1200||typeof pair.output!=='string'||!pair.output.trim()||chars(pair.output)>600)
        throw fail('INVALID_CONTEXT','前文需要包含完整、简短的请求和已核对回应。',400);
      return {input:pair.input.trim(),output:pair.output.trim()};
    });
  }
  function safeUsage(usage){
    const result={};for(const k of ['prompt_tokens','completion_tokens','total_tokens','input_tokens','output_tokens','cost'])
      if(typeof usage?.[k]==='number'&&Number.isFinite(usage[k])&&usage[k]>=0)result[k]=usage[k];
    return result;
  }
  function quotaData(data){
    // Labels, account balances and other provider fields are deliberately omitted.
    const result={};for(const field of ['free_model_daily_requests','free_model_daily_limit'])
      if(Number.isSafeInteger(data?.[field])&&data[field]>=0)result[field]=data[field];
    return result;
  }
  function create({fetch=root.fetch?.bind(root),crypto=root.crypto,lessons=defaultLessons,atob=root.atob?.bind(root),timeoutMs=25000}={}){
    if(typeof fetch!=='function'||!crypto?.getRandomValues||typeof atob!=='function')throw new TypeError('Browser fetch, crypto and base64 decoding are required');
    let key='',config=null,epoch=0,revision=0,requests=0,busy=null,quota={};
    let jobs=new Map(),rounds=new Map();const controllers=new Set();
    const snapshot=()=>({available:true,config:config?{...config,capabilities:{...config.capabilities}}:null,usage:{requests,transcriptions:0},limits:{...LIMITS},freeQuota:{...quota}});
    const current=version=>{if(version!==epoch)throw fail('CONFIG_CHANGED','连接已改变，这次结果不再展示。',409);};
    const identity=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
    function stop(){epoch++;key='';config=null;quota={};busy=null;for(const controller of controllers)controller.abort();controllers.clear();jobs=new Map();rounds=new Map();requests=0;}
    async function upstream(route,credential,body,signal,version){
      if(signal?.aborted)throw aborted();current(version);
      const controller=new AbortController();controllers.add(controller);
      let timeout=false;const cancel=()=>controller.abort();signal?.addEventListener('abort',cancel,{once:true});
      const timer=setTimeout(()=>{timeout=true;controller.abort();},timeoutMs);timer.unref?.();
      try{
        const response=await fetch(ORIGIN+route,{method:body?'POST':'GET',cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,
          headers:{Accept:'application/json',Authorization:'Bearer '+credential,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
        current(version);if(controller.signal.aborted)throw aborted();
        if(!response.ok){
          const status=response.status;
          if(status===401||status===403)throw fail('INVITE_UNAVAILABLE','专用连接已失效或 Key 已停用，请联系邀请人，也可以改用自己的 Key。',status);
          if(status===429)throw fail('UPSTREAM_RATE_LIMIT','免费服务当前达到调用限制，请稍后再试；不会切换到付费型号。',status);
          throw fail('UPSTREAM_FAILED','这次免费连接未能完成，请稍后再试或检查连接。',status);
        }
        let text='';const reader=response.body?.getReader?.();
        if(reader){
          const decoder=new TextDecoder();let bytes=0;
          while(true){const part=await reader.read();current(version);if(controller.signal.aborted)throw aborted();if(part.done)break;
            bytes+=part.value.byteLength;if(bytes>8000000){await reader.cancel();throw fail('UPSTREAM_TOO_LARGE','服务商返回的内容过大。',502);}text+=decoder.decode(part.value,{stream:true});}
          text+=decoder.decode();
        }else if(typeof response.text==='function')text=await response.text();
        else {const result=await response.json();text=JSON.stringify(result);}
        current(version);if(controller.signal.aborted)throw aborted();
        if(text.length>8000000)throw fail('UPSTREAM_TOO_LARGE','服务商返回的内容过大。',502);
        let result;try{result=JSON.parse(text);}catch{throw fail('INVALID_RESPONSE','服务商没有返回有效结果。',502);}
        if(result?.error)throw fail('UPSTREAM_FAILED','这次免费连接未能完成，请稍后再试或检查连接。',502);
        return result;
      }catch(error){
        current(version);
        if(signal?.aborted)throw aborted();
        if(timeout)throw fail('REQUEST_ABORTED','请求已停止或超时；服务商可能仍计入免费次数。',504);
        if(error instanceof ConnectionError)throw error;
        throw fail('UPSTREAM_FAILED','暂时无法连接免费服务，请稍后再试。',502);
      }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);controllers.delete(controller);}
    }
    async function sendCompletion(credential,messages,signal,version,{maxTokens=1024,maxChars=600,responseFormat}={}){
      const body={model:MODEL,stream:false,max_tokens:maxTokens,reasoning:{enabled:false,exclude:true},
        provider:{require_parameters:true,max_price:{prompt:0,completion:0,request:0,image:0}},messages};
      if(responseFormat)body.response_format=responseFormat;
      const result=await upstream('chat/completions',credential,body,signal,version),choice=result?.choices?.[0],text=choice?.message?.content;
      if(choice?.finish_reason!=='stop'||typeof text!=='string'||!text.trim()||chars(text.trim())>maxChars||text.includes(credential)||/<\/?think(?:ing)?>/i.test(text))
        throw fail('UNUSABLE_RESPONSE','这次没有得到完整、简短的回答，请由家长决定下一步。',502);
      if(typeof result.usage?.cost==='number'&&result.usage.cost>0)throw fail('UNEXPECTED_COST','免费服务返回了异常费用信息，请停止使用并联系邀请人。',502);
      return {text:text.trim(),model:typeof result.model==='string'&&modelId.test(result.model)&&!result.model.includes(credential)?result.model:MODEL,usage:safeUsage(result.usage)};
    }
    function completion(credential,input,image,context,signal,version,json=false){
      const messages=[{role:'system',content:json?'请只输出要求的 JSON 对象，不要添加解释。':'你帮助家长组织五六岁孩子的学习活动。用自然、具体的普通话回答，最多四个短句，不超过600字。不要泄露思考过程，不要使用Markdown或HTML。不要假装已看见未提供的图片。'},
        ...context.flatMap(pair=>[{role:'user',content:pair.input},{role:'assistant',content:pair.output}]),
        {role:'user',content:image?[{type:'text',text:input},{type:'image_url',image_url:{url:'data:'+image.mime+';base64,'+image.data}}]:input}];
      return sendCompletion(credential,messages,signal,version);
    }
    async function assessActivity(payload,signal){
      if(!key||!config)throw fail('CONFIG_REQUIRED','请先完成家长连接。',409);
      if(signal?.aborted)throw aborted();
      const review=typeof module==='object'&&module.exports?require('./ai-requests.js'):root.AiRequests;
      let assessment;
      try{assessment=review.prepareActivityReview(lessons,payload);}
      catch(error){throw fail('INVALID_ACTIVITY',error.message,400);}
      const result=await runReview(assessment.messages,signal,{maxTokens:900,maxChars:2000,responseFormat:review.activityResponseFormat(assessment.task)});
      try{return review.parseActivityReview(result.text,key,assessment);}
      catch(error){throw fail('UNUSABLE_REVIEW',error.message,502);}
    }
    async function englishReview(messages,signal,responseFormat){
      if(!key||!config)throw fail('CONFIG_REQUIRED','请先完成家长连接。',409);
      if(signal?.aborted)throw aborted();
      if(responseFormat!==undefined&&(responseFormat?.type!=='json_schema'||responseFormat.json_schema?.strict!==true||!responseFormat.json_schema.schema))
        throw fail('INVALID_REQUEST','英语点评格式无效。',400);
      if(!Array.isArray(messages)||messages.length!==2)throw fail('INVALID_REQUEST','英语点评材料不完整。',400);
      const roles=['system','user'],bounds=[8000,25000];
      for(const [i,message] of messages.entries()){
        checkFields(message,['role','content']);
        if(message.role!==roles[i]||typeof message.content!=='string'||!message.content.trim()||message.content.length>bounds[i])
          throw fail('INVALID_REQUEST','英语点评材料不完整或过长。',400);
      }
      return runReview(messages,signal,{maxTokens:1000,maxChars:10000,responseFormat});
    }
    async function englishPhoto(payload,signal){
      if(!key||!config)throw fail('CONFIG_REQUIRED','请先完成家长连接。',409);
      if(!config.capabilities.image)throw fail('VISION_NOT_ENABLED','当前模型没有通过看图测试。',400);
      if(signal?.aborted)throw aborted();
      checkFields(payload,['lessonId','stepIndex','image']);
      const isNode=typeof module==='object'&&module.exports;
      const review=isNode?require('./english-writing-review.js'):root.EnglishWritingReview;
      const courses=isNode?require('./english-roadmap.js'):root.LESSONS;
      const course=courses?.find(lesson=>lesson.id===payload.lessonId);
      if(!course||!review?.supports(course,payload.stepIndex))throw fail('WRITING_TASK_REQUIRED','请选择一道英语写作题。',400);
      const image=imageData(payload.image,atob);
      const result=await runReview(review.photoMessages(image),signal,{maxTokens:2400,maxChars:9000});
      try{return review.parsePhoto(result.text);}
      catch{throw fail('UNUSABLE_TRANSCRIPT','没有得到可核对的转写，请重试或手动输入。',502);}
    }
    async function runReview(messages,signal,options){
      if(busy)throw fail('REQUEST_BUSY','上一条请求还在处理中。',409);
      if(requests>=LIMITS.requests)throw fail('REQUEST_LIMIT','本次连接的 AI 请求次数已用完。',429);
      const version=epoch,owner={version};busy=owner;requests++;
      try{
        const result=await sendCompletion(key,messages,signal,version,options);
        current(version);
        return {...result,provider:'openrouter',source:'live'};
      }finally{if(busy===owner)busy=null;}
    }
    async function activate({apiKey,inviteId}={},signal){
      if(typeof apiKey!=='string'||apiKey.length<8||apiKey.length>512||!/^[\x21-\x7e]+$/.test(apiKey))throw fail('INVALID_CONNECTION','邀请码没有解锁有效的专用连接。',400);
      if(inviteId!==undefined&&(typeof inviteId!=='string'||!/^[a-zA-Z0-9._:-]{1,120}$/.test(inviteId)||inviteId.includes(apiKey)))throw fail('INVALID_CONNECTION','邀请资料不完整。',400);
      if(signal?.aborted)throw aborted();
      stop();const version=epoch,owner={version};busy=owner;
      try{
        const metadata=await upstream('key',apiKey,null,signal,version);
        if(!metadata?.data||typeof metadata.data!=='object')throw fail('INVALID_RESPONSE','专用连接校验未完成。',502);
        requests++;
        const result=await completion(apiKey,'数出白底图片中有颜色的图形，列出颜色。只返回JSON，键为count（整数）和colors（颜色字符串数组）。',{mime:'image/png',data:TEST_IMAGE},[],signal,version,true);
        let observed;try{observed=JSON.parse(result.text);}catch{throw fail('VISION_TEST_FAILED','免费模型本次未能完成图片检查，请稍后再试。',502);}
        if(observed.count!==2||!Array.isArray(observed.colors)||observed.colors.length!==2||!observed.colors.some(c=>['红','红色','red'].includes(String(c).toLowerCase()))||!observed.colors.some(c=>['蓝','蓝色','blue'].includes(String(c).toLowerCase())))
          throw fail('VISION_TEST_FAILED','免费模型本次未通过图片检查，请稍后再试。',502);
        current(version);if(signal?.aborted)throw aborted();key=apiKey;quota=quotaData(metadata.data);
        config={provider:'openrouter',model:MODEL,mode:'invite',...(inviteId?{inviteId}:{}),capabilities:{text:true,image:true},voiceEnabled:false,revision:++revision,connectionId:identity()};
        return snapshot();
      }finally{if(busy===owner)busy=null;}
    }
    function chat(payload,signal){
      try{
        if(!key||!config)throw fail('CONFIG_REQUIRED','请先由家长输入邀请码并完成连接。',409);
        if(signal?.aborted)throw aborted();
        checkFields(payload,['lessonId','roundId','requestId','input','image','context']);
        if(![payload.lessonId,payload.roundId,payload.requestId].every(v=>typeof v==='string'&&shortId.test(v))||typeof payload.input!=='string'||!payload.input.trim()||chars(payload.input)>1200)
          throw fail('INVALID_REQUEST','请输入不超过1200字的课程请求。',400);
        const course=lessons?.get(payload.lessonId);
        if(!course||!Number.isInteger(course.maxCalls)||course.maxCalls<1)throw fail('LESSON_NOT_FOUND','请使用有效的冰川课程。',400);
        const context=contextData(payload.context),image=payload.image?imageData(payload.image,atob):undefined;
        const signature=JSON.stringify([config.revision,payload]),previous=jobs.get(payload.requestId);
        if(previous){if(previous.signature!==signature)throw fail('REQUEST_CONFLICT','这个请求编号已用于另一项任务，请勿重复提交。',409);return previous.promise;}
        const round=JSON.stringify([payload.lessonId,payload.roundId]);
        if((rounds.get(round)||0)>=Math.min(LIMITS.perRound,course.maxCalls))throw fail('ROUND_LIMIT','这一轮的课程请求次数已用完，请回到动手和讨论。',429);
        if(busy)throw fail('REQUEST_BUSY','上一条请求还在处理中。',409);
        if(requests>=LIMITS.requests)throw fail('REQUEST_LIMIT','本次连接的 AI 请求次数已用完，请停下休息。',429);
        const version=epoch,credential=key,chosen={...config},owner={version};busy=owner;
        rounds.set(round,(rounds.get(round)||0)+1);requests++;
        const promise=(async()=>{
          try{
            const result=await completion(credential,payload.input.trim(),image,context,signal,version);current(version);
            return {...result,provider:'openrouter',source:'live',requestId:payload.requestId,configRevision:chosen.revision};
          }finally{if(busy===owner)busy=null;}
        })();
        jobs.set(payload.requestId,{signature,promise});promise.catch(()=>{});return promise;
      }catch(error){return Promise.reject(error);}
    }
    return Object.freeze({activate,chat,assessActivity,englishReview,englishPhoto,status:async()=>snapshot(),snapshot,clear:async()=>{stop();return {config:null};},
      transcribe:async()=>{throw fail('VOICE_NOT_AVAILABLE','邀请码体验暂不提供网页录音转写，可使用设备语音输入法或请家长代输入。');},ConnectionError});
  }
  return Object.freeze({create,ConnectionError});
});
