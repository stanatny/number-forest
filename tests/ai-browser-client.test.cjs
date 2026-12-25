const test=require('node:test');
const assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const {create}=require('../src/ai-browser-client.js');
const KEY='fixture-invite-key-not-a-real-credential';
const reply=(data,status=200)=>({ok:status<400,status,text:async()=>JSON.stringify(data)});
const completion=(text='一起看看这个办法。',extra={})=>reply({choices:[{finish_reason:'stop',message:{content:text}}],model:'fixture/vision:free',usage:{total_tokens:12,cost:0},...extra});
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {resolve,reject,promise};};
const payload=(id='trial-1',extras={})=>({lessonId:'ai-13',roundId:'round-1',requestId:id,input:'请给小海豹一个整理名字卡的建议。',...extras});
function fixture(options={}){
  const calls=[];let ordinal=0;
  const client=create({crypto:webcrypto,...options,fetch:async(url,request)=>{
    const body=request.body?JSON.parse(request.body):undefined;calls.push({url,request,body});
    if(options.fetch)return options.fetch(url,request,body,calls);
    if(url.endsWith('/key'))return reply({data:{label:KEY,free_model_daily_requests:5,free_model_daily_limit:1000,limit_remaining:9}});
    return ++ordinal===1?completion('{"count":2,"colors":["red","blue"]}'):completion();
  }});
  return {client,calls,activate:signal=>client.activate({apiKey:KEY,inviteId:'trial-fixture'},signal)};
}
test('invite activation verifies real image response and always selects the free router with zero price ceilings',async()=>{
  const h=fixture();assert.equal(h.client.snapshot().config,null);await h.activate();
  const state=h.client.snapshot();assert.equal(state.config.mode,'invite');assert.equal(state.config.model,'openrouter/free');
  assert.deepEqual(state.config.capabilities,{text:true,image:true});assert.equal(state.config.voiceEnabled,false);
  assert.deepEqual(state.freeQuota,{free_model_daily_requests:5,free_model_daily_limit:1000});assert.equal(state.usage.requests,1);
  await h.client.chat(payload());
  for(const call of h.calls){
    assert.ok(call.url.startsWith('https://openrouter.ai/api/v1/'));assert.equal(call.request.headers.Authorization,'Bearer '+KEY);
    assert.equal(call.request.credentials,'omit');assert.equal(call.request.redirect,'error');assert.equal(call.request.cache,'no-store');
    if(call.body){assert.equal(call.body.model,'openrouter/free');assert.deepEqual(call.body.provider.max_price,{prompt:0,completion:0,request:0,image:0});assert.equal(call.body.models,undefined);}
  }
  const vision=h.calls[1].body.messages.at(-1).content;assert.equal(vision[1].type,'image_url');assert.match(vision[1].image_url.url,/^data:image\/png;base64,/);
  state.config.model='paid-model';state.config.capabilities.text=false;
  assert.equal(h.client.snapshot().config.model,'openrouter/free');assert.equal(h.client.snapshot().config.capabilities.text,true);
  assert.equal(JSON.stringify(h.client.snapshot()).includes(KEY),false);
});
test('bad or unsupported image test cannot enable the invite, even if a provider claims capabilities',async t=>{
  for(const content of ['{"count":1,"colors":["red"]}','{"count":2,"colors":["green","blue"]}','not json'])await t.test(content,async()=>{
    const h=fixture({fetch:async url=>url.endsWith('/key')?reply({data:{}}):completion(content)});
    await assert.rejects(h.activate(),{code:'VISION_TEST_FAILED'});assert.equal(h.client.snapshot().config,null);
    await assert.rejects(h.client.chat(payload()),{code:'CONFIG_REQUIRED'});
  });
});
test('clear and newer activation prevent old pending operations from publishing configuration or replies',async t=>{
  for(const action of ['clear','activate'])await t.test(action,async()=>{
    const late=deferred();let chatCalls=0;
    const h=fixture({fetch:async url=>url.endsWith('/key')?reply({data:{}}):++chatCalls===1?late.promise:completion('{"count":2,"colors":["红","蓝"]}')});
    const old=h.activate();await new Promise(resolve=>setImmediate(resolve));
    if(action==='clear')await h.client.clear();else await h.activate();
    late.resolve(completion('{"count":2,"colors":["red","blue"]}'));
    await assert.rejects(old,{code:'CONFIG_CHANGED'});assert.equal(!!h.client.snapshot().config,action==='activate');
  });
  const late=deferred();let count=0;
  const h=fixture({fetch:async url=>url.endsWith('/key')?reply({data:{}}):++count===1?completion('{"count":2,"colors":["red","blue"]}'):late.promise});
  await h.activate();const chat=h.client.chat(payload());await h.client.clear();late.resolve(completion());
  await assert.rejects(chat,{code:'CONFIG_CHANGED'});assert.equal(h.client.snapshot().config,null);
});
test('duplicate in-flight and completed requests reuse one call; conflicts and parallel new calls are rejected',async()=>{
  const late=deferred();let count=0;
  const h=fixture({fetch:async url=>url.endsWith('/key')?reply({data:{}}):++count===1?completion('{"count":2,"colors":["red","blue"]}'):late.promise});
  await h.activate();const first=h.client.chat(payload()),duplicate=h.client.chat(payload());
  assert.equal(first,duplicate);await assert.rejects(h.client.chat(payload('other')),{code:'REQUEST_BUSY'});
  await assert.rejects(h.client.chat(payload('trial-1',{input:'另一条内容'})),{code:'REQUEST_CONFLICT'});
  late.resolve(completion());const result=await first;assert.deepEqual(await duplicate,result);assert.deepEqual(await h.client.chat(payload()),result);
  assert.equal(count,2);assert.equal(h.client.snapshot().usage.requests,2);assert.equal(result.source,'live');
  assert.equal(result.provider,'openrouter');assert.equal(result.model,'fixture/vision:free');
});
test('failed and cancelled attempts retain their outcome without automatically spending another free call',async t=>{
  for(const kind of ['failure','cancel'])await t.test(kind,async()=>{
    let count=0;const h=fixture({fetch:async(url,request)=>{
      if(url.endsWith('/key'))return reply({data:{}});
      if(++count===1)return completion('{"count":2,"colors":["red","blue"]}');
      if(kind==='failure')throw new Error(KEY);
      return new Promise((resolve,reject)=>request.signal.addEventListener('abort',()=>reject(new Error(KEY)),{once:true}));
    }});
    await h.activate();const controller=new AbortController(),attempt=h.client.chat(payload(),controller.signal);if(kind==='cancel')controller.abort();
    const expected=kind==='failure'?{code:'UPSTREAM_FAILED'}:{name:'AbortError'};
    await assert.rejects(attempt,expected);await assert.rejects(h.client.chat(payload()),expected);assert.equal(count,2);
  });
});
test('each course keeps its own two or three attempt limit, and the connection stays within twenty calls including the test',async()=>{
  const h=fixture();await h.activate();
  const lessons=require('../src/ai-lessons.js'),course=lessons.list().find(item=>item.maxCalls===2);
  assert.ok(course);for(let i=0;i<2;i++)await h.client.chat(payload('two-'+i,{lessonId:course.id}));
  await assert.rejects(h.client.chat(payload('two-over',{lessonId:course.id})),{code:'ROUND_LIMIT'});
  for(let i=0;i<17;i++)await h.client.chat(payload('session-'+i,{roundId:'extra-round-'+i}));
  assert.equal(h.client.snapshot().usage.requests,20);const before=h.calls.length;
  await assert.rejects(h.client.chat(payload('session-over',{roundId:'fresh'})),{code:'REQUEST_LIMIT'});
  assert.equal(h.calls.length,before);await h.client.chat(payload('session-0',{roundId:'extra-round-0'}));assert.equal(h.calls.length,before);
});
test('invalid lesson, extra fields, excessive input/context and malformed image never reach the provider',async()=>{
  const h=fixture();await h.activate();const before=h.calls.length;
  for(const extra of [{lessonId:'ai-99'},{model:'paid-model'},{url:'https://example.org'},{input:'字'.repeat(1201)},{context:[{input:'x',output:'y',secret:true}]},{context:Array(3).fill({input:'x',output:'y'})},{image:{mime:'image/png',data:'https://example.org/image.png'}},{image:{mime:'image/png',data:'AAAA'}},{image:{mime:'image/svg+xml',data:'AAAA'}}])
    await assert.rejects(h.client.chat(payload('invalid',extra)));
  assert.equal(h.calls.length,before);
  const data=h.calls[1].body.messages.at(-1).content[1].image_url.url.split(',')[1],context=[{input:'我想做一个名字卡。',output:'你想把谁的名字写上去？'}];
  await h.client.chat(payload('with-image',{image:{mime:'image/png',data},context}));
  const messages=h.calls.at(-1).body.messages;assert.deepEqual(messages.slice(1,3),[{role:'user',content:context[0].input},{role:'assistant',content:context[0].output}]);
  assert.equal(messages.at(-1).content[1].image_url.url,'data:image/png;base64,'+data);
});
test('untrusted upstream errors, key echoes, incomplete answers, reasoning and unexpected costs are never exposed',async t=>{
  for(const mode of ['401','429','network','echo','reasoning','partial','long','cost','raw-error'])await t.test(mode,async()=>{
    let count=0;const h=fixture({fetch:async url=>{
      if(url.endsWith('/key'))return reply({data:{}});
      if(++count===1)return completion('{"count":2,"colors":["red","blue"]}');
      if(mode==='401'||mode==='429')return reply({error:{message:KEY}},Number(mode));
      if(mode==='network')throw new Error(KEY);
      if(mode==='echo')return completion(KEY);
      if(mode==='reasoning')return completion('<think>私密推理</think>答案');
      if(mode==='partial')return completion('还没写完',{choices:[{finish_reason:'length',message:{content:'还没写完'}}]});
      if(mode==='long')return completion('字'.repeat(601));
      if(mode==='cost')return completion('一句话',{usage:{cost:0.1}});
      return reply({error:{code:500,message:KEY}});
    }});
    await h.activate();await assert.rejects(h.client.chat(payload()),error=>{assert.equal(String(error).includes(KEY),false);return true;});
    assert.equal(JSON.stringify(h.client.snapshot()).includes(KEY),false);
  });
});
test('timeouts are bounded and clearing the invitation prevents further API calls',async()=>{
  let count=0;const h=fixture({timeoutMs:15,fetch:async(url,request)=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(++count===1)return completion('{"count":2,"colors":["red","blue"]}');
    return new Promise((resolve,reject)=>request.signal.addEventListener('abort',()=>reject(new Error('stopped')),{once:true}));
  }});
  await h.activate();const keepAlive=setTimeout(()=>{},100);try{await assert.rejects(h.client.chat(payload()),{code:'REQUEST_ABORTED'});}finally{clearTimeout(keepAlive);}
  await assert.rejects(h.client.transcribe('fixture'),{code:'VOICE_NOT_AVAILABLE'});await h.client.clear();
  const before=h.calls.length;await assert.rejects(h.client.chat(payload('after-clear')),{code:'CONFIG_REQUIRED'});assert.equal(h.calls.length,before);
});
test('invite requests cannot enable paid plugins, another provider, alternative models or voice endpoints',async()=>{
  const h=fixture();await h.activate();const before=h.calls.length;
  for(const extra of [{provider:{max_price:{prompt:1}}},{models:['paid/model']},{plugins:[{id:'web'}]},
    {web_search_options:{}},{modalities:['audio']},{tools:[{type:'function'}]}])
    await assert.rejects(h.client.chat(payload('forbidden-extras',extra)),{code:'INVALID_REQUEST'});
  await assert.rejects(h.client.transcribe('fixture-audio'),{code:'VOICE_NOT_AVAILABLE'});
  assert.equal(h.calls.length,before,'no alternative endpoint is requested');
});
test('a payment-required response stops the free request without a paid fallback or automatic retry',async()=>{
  let count=0;const h=fixture({fetch:async url=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(++count===1)return completion('{"count":2,"colors":["red","blue"]}');
    return reply({error:{message:'payment required'}},402);
  }});
  await h.activate();const request=payload('free-capacity-exhausted');
  await assert.rejects(h.client.chat(request),{code:'UPSTREAM_FAILED',status:402});
  await assert.rejects(h.client.chat(request),{code:'UPSTREAM_FAILED',status:402});
  assert.equal(count,2,'one capability check and one failed course call only');
  for(const call of h.calls.filter(c=>c.body)){
    assert.equal(call.body.model,'openrouter/free');assert.equal(call.body.models,undefined);
    assert.deepEqual(call.body.provider.max_price,{prompt:0,completion:0,request:0,image:0});
    assert.equal(call.body.plugins,undefined);
  }
});
test('English writing reviews share the active invitation, free-model limits and connection cancellation',async()=>{
  const late=deferred();let completions=0;
  const h=fixture({fetch:async(url,request,body)=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(++completions===1)return completion('{"count":2,"colors":["red","blue"]}');
    assert.equal(body.model,'openrouter/free');
    assert.deepEqual(body.provider.max_price,{prompt:0,completion:0,request:0,image:0});
    assert.deepEqual(Object.keys(body).sort(),['max_tokens','messages','model','provider','reasoning','stream']);
    return completions===2?completion('x'.repeat(650)):late.promise;
  }});
  const messages=[{role:'system',content:'Task and criteria'},{role:'user',content:'{"draft":"Hi Pat!"}'}];
  await assert.rejects(h.client.englishReview(messages),{code:'CONFIG_REQUIRED'});
  await h.activate();
  for(const invalid of [[],[messages[0],{role:'assistant',content:'data'}],
    [messages[0],{role:'user',content:'x',tools:[]}],[messages[0],{role:'user',content:'x'.repeat(25001)}]])
    await assert.rejects(h.client.englishReview(invalid),{code:'INVALID_REQUEST'});
  assert.equal(completions,1);
  const result=await h.client.englishReview(messages);
  assert.equal(result.text.length,650);assert.equal(h.client.snapshot().usage.requests,2);
  const pending=h.client.englishReview(messages);
  await assert.rejects(h.client.chat(payload()),{code:'REQUEST_BUSY'});
  await h.client.clear();late.resolve(completion('stale reply'));
  await assert.rejects(pending,{code:'CONFIG_CHANGED'});
});
test('only an English invitation review forwards its strict structured-output schema',async()=>{
  const h=fixture(),messages=[{role:'system',content:'Review'},{role:'user',content:'Hi Pat'}];
  const format={type:'json_schema',json_schema:{name:'writing',strict:true,schema:{type:'object',properties:{},additionalProperties:false,required:[]}}};
  await h.activate();
  await h.client.chat(payload());
  await assert.rejects(h.client.englishReview(messages,undefined,{type:'json_object'}),{code:'INVALID_REQUEST'});
  await h.client.englishReview(messages,undefined,format);
  const completions=h.calls.filter(call=>call.body).map(call=>call.body);
  assert.equal(completions.length,3);
  assert.equal(completions[0].response_format,undefined);
  assert.equal(completions[1].response_format,undefined);
  assert.deepEqual(completions[2].response_format,format);
  assert.deepEqual(completions[2].provider,{require_parameters:true,max_price:{prompt:0,completion:0,request:0,image:0}});
  assert.equal(completions[2].model,'openrouter/free');
});

test('reading a photo uses the tested invite and returns a transcript without grading or replacing the draft',async()=>{
  const late=deferred();let ordinal=0;
  const h=fixture({fetch:async(url,request,body)=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(++ordinal===1)return completion('{"count":2,"colors":["red","blue"]}');
    assert.equal(body.model,'openrouter/free');
    assert.equal(body.provider.max_price.image,0);
    assert.equal(body.messages.length,2);
    assert.match(body.messages[0].content,/do not correct, translate or grade/i);
    assert.equal(body.messages[1].content[1].type,'image_url');
    return ordinal===2?completion('{"status":"unclear","text":"I [?] a cat."}'):late.promise;
  }});
  const item={lessonId:'primary-1-book-club',stepIndex:2};
  await assert.rejects(h.client.englishPhoto(item),{code:'CONFIG_REQUIRED'});
  await h.activate();
  const data=h.calls[1].body.messages[1].content[1].image_url.url.split(',')[1];
  const valid={...item,image:{mime:'image/png',data}};
  for(const invalid of [{...valid,stepIndex:0},{...valid,draft:'Earlier draft'}, {...valid,image:{mime:'image/png',data:'broken'}}]){
    await assert.rejects(h.client.englishPhoto(invalid));
  }
  assert.equal(h.client.snapshot().usage.requests,1);
  const transcript=await h.client.englishPhoto(valid);
  assert.deepEqual(transcript,{status:'unclear',text:'I [?] a cat.'});
  assert.ok(!JSON.stringify(h.client.snapshot()).includes(data));
  const pending=h.client.englishPhoto(valid);
  await assert.rejects(h.client.englishPhoto(valid),{code:'REQUEST_BUSY'});
  await h.client.clear();late.resolve(completion('{"status":"readable","text":"Old."}'));
  await assert.rejects(pending,{code:'CONFIG_CHANGED'});
});

test('application feedback requires an active invitation, uses the verified free router and rejects incomplete verdicts',async()=>{
  const submitted={courseId:'ai-13',taskId:'application',answer:'我自己决定哪一个适合。'};
  let content,upstreamBody;
  const h=fixture({fetch:async(url,_request,body)=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(Array.isArray(body.messages.at(-1).content))return completion('{"count":2,"colors":["red","blue"]}');
    upstreamBody=body;
    return completion(content);
  }});
  await assert.rejects(h.client.assessActivity(submitted),{code:'CONFIG_REQUIRED'});
  await h.activate();
  const before=h.calls.length;
  await assert.rejects(h.client.assessActivity({...submitted,model:'paid-model'}),{code:'INVALID_ACTIVITY'});
  assert.equal(h.calls.length,before);
  const verdict={verdict:'revise',feedback:'你已经说了谁来选。',nextStep:'你想请 AI 先帮哪一步？'};
  content=JSON.stringify(verdict);
  assert.deepEqual(await h.client.assessActivity(submitted),verdict);
  assert.equal(upstreamBody.model,'openrouter/free');
  assert.equal(upstreamBody.response_format.json_schema.strict,true);
  assert.deepEqual(upstreamBody.provider.max_price,{prompt:0,completion:0,request:0,image:0});
  assert.deepEqual(JSON.parse(upstreamBody.messages[1].content),{answer:submitted.answer});
  assert.ok(upstreamBody.messages[0].content.includes('criteria'));
  content='{"verdict":"met"}';
  await assert.rejects(h.client.assessActivity(submitted),{code:'UNUSABLE_REVIEW'});
  content=JSON.stringify({...verdict,feedback:KEY}).replace(KEY,'\\u0066'+KEY.slice(1));
  await assert.rejects(h.client.assessActivity(submitted),{code:'UNUSABLE_REVIEW'});
  assert.equal(h.client.snapshot().usage.requests,4);
});

test('the invitation grades a partial method with authored follow-up even if the model returns a green verdict',async()=>{
  let content,bodySent;
  const h=fixture({fetch:async(url,_request,body)=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(Array.isArray(body.messages.at(-1).content))return completion('{"count":2,"colors":["red","blue"]}');
    bodySent=body;return completion(content);
  }});
  await h.activate();
  const task=require('../src/ai-lessons').get('ai-19').learningCheck.application;
  const answer='两块都蓝蓝的，给我一点提示。';
  const payload={courseId:'ai-19',taskId:task.id,answer};
  content=JSON.stringify({verdict:'met',feedback:'太棒了。',nextStep:'',evidence:['两块都蓝蓝的','']});
  const result=await h.client.assessActivity(payload);
  assert.equal(result.verdict,'revise');assert.equal(result.nextStep,task.followUps[1]);
  assert.equal(bodySent.model,'openrouter/free');assert.ok(bodySent.response_format.json_schema.schema.required.includes('evidence'));
});

test('invitation photo transcription recognises both term tasks and keeps unrelated steps out',async()=>{
  const h=fixture({fetch:async(url,_request,body)=>{
    if(url.endsWith('/key'))return reply({data:{}});
    if(body.messages[0].content.includes('Transcribe only the learner'))return completion('{"status":"readable","text":"A cat."}');
    return completion('{"count":2,"colors":["red","blue"]}');
  }});
  await h.activate();
  const data=h.calls[1].body.messages[1].content[1].image_url.url.split(',')[1];
  const photo=(lessonId,stepIndex)=>h.client.englishPhoto({lessonId,stepIndex,image:{mime:'image/png',data}});
  await assert.rejects(photo('transfer-2-1-a',1),{code:'WRITING_TASK_REQUIRED'});
  await assert.rejects(photo('transfer-2-1-c',0),{code:'WRITING_TASK_REQUIRED'});
  for(const form of ['a','b'])assert.deepEqual(await photo('transfer-2-1-'+form,0),{status:'readable',text:'A cat.'});
});
