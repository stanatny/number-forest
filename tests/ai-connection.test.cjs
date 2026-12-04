const test=require('node:test');
const assert=require('node:assert/strict');
const create=require('../src/ai-connection.js');
const Invite=require('../src/ai-invite.js');
const {webcrypto}=require('node:crypto');
const apiKey='sk-or-v1-'+'f'.repeat(64),code='fixture-invite-unlock';
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
const clone=value=>JSON.parse(JSON.stringify(value));
const manualConfig={provider:'deepseek',model:'fixture-manual',capabilities:{text:true,image:false},revision:1,connectionId:'manual-connection'};
let envelope;
test.before(async()=>{envelope=await Invite.encrypt(apiKey,code,{crypto:webcrypto});});
function fixture(options={}) {
  const entries=options.entries||new Map([['number-forest-learners','keep-fixture']]),calls=[];
  const storage=options.storage||{
    getItem:key=>entries.get(key)||null,
    setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key)
  };
  let serverState={available:!!options.available,config:options.config||null},serverSequence=0;
  const server={
    snapshot:()=>clone(serverState),
    async status(signal) {calls.push('server.status');if(options.serverStatus)return options.serverStatus(signal);return clone(serverState);},
    async connect(provider,key) {calls.push(['server.connect',provider,key]);return {draftId:'manual-draft',models:[]};},
    async models(draftId) {calls.push(['server.models',draftId]);return {models:[]};},
    async test(draftId,model) {calls.push(['server.test',draftId,model]);return {capabilities:{text:true,image:false}};},
    async apply(draftId,model,voiceEnabled) {
      const own=++serverSequence;calls.push(['server.apply',draftId,model,voiceEnabled]);
      if(options.serverApply)await options.serverApply();
      const config={...manualConfig,model};if(own===serverSequence)serverState={...serverState,config};return {config};
    },
    async clear() {
      const own=++serverSequence;calls.push('server.clear');if(options.serverClear)await options.serverClear();
      if(own===serverSequence)serverState={...serverState,config:null};return {config:null};
    },
    async chat(payload) {calls.push(['server.chat',payload]);return {text:'manual response'};},
    async transcribe(audio) {calls.push(['server.transcribe',audio]);return {text:'manual transcript'};}
  };
  let browserConfig=null,browserEpoch=0;
  const browser={
    snapshot:()=>({available:true,config:clone(browserConfig)}),
    async activate({apiKey:key,inviteId},signal) {
      const own=++browserEpoch;browserConfig=null;calls.push('browser.activate');
      assert.equal(key,apiKey);assert.equal(inviteId,envelope.id);
      if(options.browserActivate)await options.browserActivate();
      if(own!==browserEpoch)throw Object.assign(Error('connection changed'),{code:'CONFIG_CHANGED'});
      if(signal?.aborted)throw Object.assign(Error('aborted'),{name:'AbortError'});
      browserConfig={provider:'openrouter',model:'openrouter/free',mode:'invite',inviteId,
        capabilities:{text:true,image:true},revision:1,connectionId:'invite-connection'};
      return {available:true,config:clone(browserConfig)};
    },
    async clear() {++browserEpoch;browserConfig=null;calls.push('browser.clear');return {config:null};},
    async chat(payload) {calls.push(['browser.chat',payload]);return {text:'invited response'};},
    async transcribe(audio) {calls.push(['browser.transcribe',audio]);throw Error('voice unavailable');}
  };
  const invite={...Invite,async decrypt(data,value){calls.push('invite.decrypt');if(options.decrypt)await options.decrypt();
    if(value!==code)throw Object.assign(Error('wrong invitation'),{code:'invite_unlock_failed'});
    return {apiKey,provider:'openrouter',model:'openrouter/free',id:data.id};}};
  const fetch=async(url,request)=>{
    calls.push(['manifest',url,request.cache,request.credentials,request.redirect]);
    return {ok:!options.missing,headers:{get:()=>options.contentType||'application/json'},
      text:async()=>options.rawManifest===undefined?JSON.stringify(envelope):options.rawManifest};
  };
  const client=create({server,browser,invite,storage,fetch,manifestURL:'https://example.test/number-forest/assets/ai-invite.json',secure:options.secure!==false});
  return {client,calls,entries,server,browser,storage,invite};
}
test('static site checks a valid invitation manifest and exposes invitation availability without advertising manual connection',async()=>{
  const {client,calls}=fixture();
  const status=await client.status();
  assert.equal(status.available,true);assert.equal(status.invitationAvailable,true);assert.equal(status.manualAvailable,false);assert.equal(status.config,null);
  assert.deepEqual(calls.find(call=>Array.isArray(call)&&call[0]==='manifest'),
    ['manifest','https://example.test/number-forest/assets/ai-invite.json','no-store','omit','error']);
  assert.throws(()=>client.connect('openrouter','fixture-key'),/家庭 AI 服务/);
});
test('wrong invitation never activates or persists; success remembers only invitation in separate origin storage',async()=>{
  const {client,calls,entries}=fixture();await client.status();
  await assert.rejects(client.unlockInvitation('wrong-fixture'),{code:'invite_unlock_failed'});
  assert.equal(calls.includes('browser.activate'),false);assert.equal(entries.has(Invite.STORAGE_KEY),false);
  const connected=await client.unlockInvitation(code,true);
  assert.equal(connected.config.model,'openrouter/free');assert.equal(connected.remembered,true);
  assert.equal(entries.get('number-forest-learners'),'keep-fixture');
  assert.equal([...entries.values()].some(value=>value.includes(apiKey)),false);
  assert.equal(JSON.stringify(client.snapshot()).includes(code),false);assert.equal(JSON.stringify(client.snapshot()).includes(apiKey),false);
  assert.equal((await client.chat({input:'fixture'})).text,'invited response');
});
test('fresh wrapper restores remembered invitation and does not contact an optional backend on later invitation status checks',async()=>{
  const first=fixture();await first.client.status();await first.client.unlockInvitation(code,true);
  const second=fixture({entries:first.entries});
  const restored=await second.client.status();
  assert.equal(restored.config.mode,'invite');assert.equal(restored.remembered,true);
  assert.equal(second.calls.filter(call=>call==='browser.activate').length,1);
  const before=second.calls.filter(call=>call==='server.status').length;
  await second.client.status();assert.equal(second.calls.filter(call=>call==='server.status').length,before);
});
test('declining remember deletes an older remembered invitation, and explicit forget disconnects invitation without touching learner data',async()=>{
  const {client,entries}=fixture();await client.status();
  await client.unlockInvitation(code,true);assert.equal(entries.has(Invite.STORAGE_KEY),true);
  const current=await client.unlockInvitation(code,false);
  assert.equal(current.config.mode,'invite');assert.equal(current.remembered,false);assert.equal(entries.has(Invite.STORAGE_KEY),false);
  await client.unlockInvitation(code,true);await client.forgetInvitation();
  assert.equal(client.snapshot().config,null);assert.equal(client.snapshot().remembered,false);
  assert.equal(entries.get('number-forest-learners'),'keep-fixture');
});
test('blocked storage still permits this visit but reports save failure and never falsely claims forget success',async()=>{
  const storage={getItem(){throw Error('denied');},setItem(){throw Error('denied');},removeItem(){throw Error('denied');}};
  const {client}=fixture({storage});await client.status();
  const result=await client.unlockInvitation(code,true);
  assert.equal(result.config.mode,'invite');assert.equal(result.remembered,false);assert.match(result.storageWarning,/未能保存/);
  await assert.rejects(client.forgetInvitation(),/未能清除/);assert.equal(client.snapshot().config,null);
  await client.unlockInvitation(code,false);await assert.rejects(client.clear(),/未能清除/);assert.equal(client.snapshot().config,null);
});
test('invalid, oversized, missing and insecure manifests do not expose the invite route',async t=>{
  for(const options of [{missing:true},{rawManifest:'{invalid'}, {rawManifest:'a'.repeat(16385)},
    {rawManifest:JSON.stringify({...envelope,model:'paid/model'})},{contentType:'text/html'},{secure:false}])await t.test(JSON.stringify(options).slice(0,45),async()=>{
    const {client,calls}=fixture(options);const state=await client.status();
    assert.equal(state.invitationAvailable,false);assert.equal(state.available,false);
    await assert.rejects(client.unlockInvitation(code),/入口暂不可用/);assert.equal(calls.includes('browser.activate'),false);
  });
});
test('disconnect while decryption is pending prevents late activation and persistence',async()=>{
  const pending=deferred();const {client,calls,entries}=fixture({decrypt:()=>pending.promise});await client.status();
  const unlocking=client.unlockInvitation(code,true);await new Promise(resolve=>setImmediate(resolve));
  await client.clear();pending.resolve();await assert.rejects(unlocking,{name:'AbortError'});
  assert.equal(client.snapshot().config,null);assert.equal(entries.has(Invite.STORAGE_KEY),false);assert.equal(calls.includes('browser.activate'),false);
});
test('disconnect while browser activation is pending invalidates late results and does not remember',async()=>{
  const pending=deferred();const {client,entries}=fixture({browserActivate:()=>pending.promise});await client.status();
  const unlocking=client.unlockInvitation(code,true);await new Promise(resolve=>setImmediate(resolve));
  await client.clear();pending.resolve();await assert.rejects(unlocking,{code:'CONFIG_CHANGED'});
  assert.equal(client.snapshot().config,null);assert.equal(entries.has(Invite.STORAGE_KEY),false);
});
test('explicit manual apply clears browser credentials, stops remembered auto-restore, and routes chat and voice to the chosen server',async()=>{
  const {client,calls,entries}=fixture({available:true});await client.status();await client.unlockInvitation(code,true);
  await client.connect('deepseek','fixture-manual-key');await client.models('manual-draft');await client.test('manual-draft','fixture-manual');
  const result=await client.apply('manual-draft','fixture-manual',false);
  assert.equal(result.config.provider,'deepseek');assert.equal(client.snapshot().config.provider,'deepseek');assert.equal(entries.has(Invite.STORAGE_KEY),false);
  assert.ok(calls.includes('browser.clear'));assert.equal((await client.chat({input:'fixture'})).text,'manual response');
  assert.equal((await client.transcribe('fixture-wav')).text,'manual transcript');
  await client.status();assert.equal(calls.filter(call=>call==='browser.activate').length,1);
});
test('remembered invitation takes priority over an older manual session on fresh status',async()=>{
  const first=fixture();await first.client.status();await first.client.unlockInvitation(code,true);
  const second=fixture({entries:first.entries,available:true,config:manualConfig});
  assert.equal((await second.client.status()).config.mode,'invite');assert.equal(second.calls.includes('browser.activate'),true);
});
test('failed remembered invitation stays disconnected instead of falling back to an older manual model',async()=>{
  const first=fixture();await first.client.status();await first.client.unlockInvitation(code,true);
  const second=fixture({entries:first.entries,available:true,config:manualConfig,browserActivate:()=>{throw Error('provider unavailable');}});
  const status=await second.client.status();assert.equal(status.config,null);assert.match(status.message,/记住的邀请码暂时没能连接/);
  assert.equal(second.calls.some(call=>Array.isArray(call)&&call[0]==='server.chat'),false);
});
test('forgetting an invitation cannot silently reactivate an older manual model',async()=>{
  const {client}=fixture({available:true,config:manualConfig});await client.status();
  await client.unlockInvitation(code,true);await client.forgetInvitation();
  assert.equal(client.snapshot().config,null);
  assert.equal((await client.status()).config,null);
});
test('transient manifest failure can recover on a later status read without reloading the whole app',async()=>{
  const options={missing:true};const {client,calls}=fixture(options);
  assert.equal((await client.status()).invitationAvailable,false);
  options.missing=false;assert.equal((await client.status()).invitationAvailable,true);
  assert.equal(calls.filter(call=>Array.isArray(call)&&call[0]==='manifest').length,2);
  await client.unlockInvitation(code,true);assert.equal(client.snapshot().config.mode,'invite');
});
test('retry remembered invitation explicitly retries only that route',async()=>{
  const {client,calls}=fixture();await client.status();await client.unlockInvitation(code,true);
  const before=calls.filter(call=>call==='browser.activate').length;
  await client.retryInvitation();assert.equal(calls.filter(call=>call==='browser.activate').length,before+1);
  await client.forgetInvitation();await assert.rejects(client.retryInvitation(),/没有可用的邀请码/);
});
test('late server status cannot replace a newer explicit invitation connection',async()=>{
  const pending=deferred();const {client}=fixture({serverStatus:()=>pending.promise});
  const status=client.status();await client.unlockInvitation(code,true);
  pending.resolve({available:true,config:manualConfig});await status;
  assert.equal(client.snapshot().config.mode,'invite');assert.equal(client.snapshot().config.model,'openrouter/free');
});
test('older clear response cannot replace a newer explicit manual apply',async()=>{
  const pending=deferred();const {client,server}=fixture({available:true,config:manualConfig,serverClear:()=>pending.promise});await client.status();
  const clearing=client.clear();await new Promise(resolve=>setImmediate(resolve));
  await client.apply('manual-draft','fixture-new-manual',false);
  pending.resolve();await assert.rejects(clearing,{name:'AbortError'});
  assert.equal(server.snapshot().config.model,'fixture-new-manual');assert.equal(client.snapshot().config?.model,'fixture-new-manual');
});
