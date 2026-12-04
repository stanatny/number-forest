const test=require('node:test');
const assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const fs=require('node:fs');
const vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const Invite=require('../src/ai-invite.js');
const apiKey='sk-or-v1-'+ 'e'.repeat(64), invitation='fixture-invitation-only';
const options={crypto:webcrypto};
let envelope;
test.before(async()=>{envelope=await Invite.encrypt(apiKey,invitation,options);});
test('invitation uses a randomized authenticated envelope and roundtrips without publishing credentials',async()=>{
  assert.equal(Invite.validate(envelope),true);
  assert.equal(envelope.kdf.iterations,600000);
  assert.equal(Buffer.from(envelope.kdf.salt,'base64').length,16);
  assert.equal(Buffer.from(envelope.cipher.iv,'base64').length,12);
  assert.deepEqual(await Invite.decrypt(envelope,invitation,options),{apiKey,provider:'openrouter',model:'openrouter/free',id:envelope.id});
  const serialized=JSON.stringify(envelope);
  assert.equal(serialized.includes(apiKey),false);assert.equal(serialized.includes(invitation),false);
  const next=await Invite.encrypt(apiKey,invitation,options);
  assert.notEqual(next.id,envelope.id);assert.notEqual(next.kdf.salt,envelope.kdf.salt);
  assert.notEqual(next.cipher.iv,envelope.cipher.iv);assert.notEqual(next.ciphertext,envelope.ciphertext);
});
test('wrong invitation, metadata change and ciphertext change fail without exposing key or supplied password',async()=>{
  const wrongs=[{...envelope,id:'0'.repeat(32)},{...envelope,kdf:{...envelope.kdf,iterations:600001}},
    {...envelope,ciphertext:Buffer.from(Buffer.from(envelope.ciphertext,'base64').map((byte,i)=>i===0?byte^1:byte)).toString('base64')}];
  await assert.rejects(Invite.decrypt(envelope,'incorrect-fixture',options),{code:'invite_unlock_failed'});
  for(const wrong of wrongs)await assert.rejects(Invite.decrypt(wrong,invitation,options),error=>{
    assert.equal(error.code,'invite_unlock_failed');
    assert.equal(String(error).includes(apiKey),false);assert.equal(String(error).includes(invitation),false);return true;
  });
});
test('schema bounds reject hostile KDF work, oversized data, invalid base64, foreign models and extra fields before crypto',async()=>{
  const invalids=[null,[],{...envelope,version:2},{...envelope,model:'paid/model'},
    {...envelope,kdf:{...envelope.kdf,iterations:2000001}}, {...envelope,kdf:{...envelope.kdf,iterations:599999}},
    {...envelope,kdf:{...envelope.kdf,salt:'A'.repeat(10000)}},
    {...envelope,cipher:{...envelope.cipher,iv:'invalid'}}, {...envelope,ciphertext:'A'.repeat(10000)},
    {...envelope,extra:'field'}, {...envelope,id:'../escape'}];
  for(const invalid of invalids)await assert.rejects(Invite.decrypt(invalid,invitation,options),{code:'invite_file_invalid'});
  await assert.rejects(Invite.encrypt(apiKey,'',options),{code:'invite_invalid'});
  await assert.rejects(Invite.encrypt('wrong-provider-key',invitation,options),{code:'invite_key_invalid'});
});
test('missing WebCrypto has actionable secure-origin help',async()=>{
  await assert.rejects(Invite.decrypt(envelope,invitation,{crypto:{}}),error=>error.code==='invite_crypto_unavailable'&&/HTTPS/.test(error.message));
});
test('remembered invitation is scoped to this envelope and stored apart from learner data; explicit forget reports failure',()=>{
  const map=new Map([['number-forest-learners','keep-fixture']]);
  const storage={getItem:key=>map.get(key),setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
  const remembered=Invite.createRemembered(storage);
  assert.equal(remembered.read(envelope.id),null);
  assert.equal(remembered.remember(envelope.id,invitation),true);assert.equal(remembered.read(envelope.id),invitation);
  assert.equal(remembered.read('0'.repeat(32)),null);assert.equal(map.get('number-forest-learners'),'keep-fixture');
  assert.equal([...map.values()].some(value=>value.includes(apiKey)),false);
  assert.equal(remembered.forget(),true);assert.equal(remembered.read(envelope.id),null);assert.equal(map.get('number-forest-learners'),'keep-fixture');
  const blocked=Invite.createRemembered({getItem(){throw Error('denied');},setItem(){throw Error('denied');},removeItem(){throw Error('denied');}});
  assert.equal(blocked.read(envelope.id),null);assert.equal(blocked.remember(envelope.id,invitation),false);assert.equal(blocked.forget(),false);
  assert.equal(Invite.createRemembered(null).forget(),false);
});
test('malformed or excessive remembered values never auto-unlock',()=>{
  for(const raw of ['{invalid','a'.repeat(10000),JSON.stringify({version:1,id:envelope.id,invitation:'',apiKey})]) {
    const remembered=Invite.createRemembered({getItem:()=>raw});assert.equal(remembered.read(envelope.id),null);
  }
});
test('browser UMD works without Buffer or CommonJS',async()=>{
  const scope={crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,atob,btoa};
  scope.globalThis=scope;vm.createContext(scope);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/ai-invite.js'),'utf8'),scope);
  const result=await scope.AiInvite.decrypt(envelope,invitation);
  assert.equal(result.apiKey,apiKey);assert.equal(result.model,'openrouter/free');
});
test('offline CLI reads invitation only from stdin and writes encrypted data; stdout contains neither secret',async()=>{
  const fixtures=path.join(__dirname,'../.local/invite-tests');fs.mkdirSync(fixtures,{recursive:true});
  const directory=fs.mkdtempSync(path.join(fixtures,'fixture-'));
  try {
    const keyFile=path.join(directory,'fixture.txt'),output=path.join(directory,'envelope.json');
    fs.writeFileSync(keyFile,'dedicated test key\n'+apiKey+'\n');
    const result=spawnSync(process.execPath,['scripts/prepare-ai-invite.mjs','--key-file',keyFile,'--output',output,'--stdin-passphrase'],{
      cwd:path.join(__dirname,'..'),input:invitation+'\n',encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);const receipt=JSON.parse(result.stdout);assert.equal(receipt.ok,true);
    const serialized=fs.readFileSync(output,'utf8'),logs=result.stdout+result.stderr;
    assert.equal(serialized.includes(apiKey),false);assert.equal(serialized.includes(invitation),false);
    assert.equal(logs.includes(apiKey),false);assert.equal(logs.includes(invitation),false);
    assert.equal((await Invite.decrypt(JSON.parse(serialized),invitation,options)).apiKey,apiKey);
    assert.equal(fs.readFileSync(keyFile,'utf8'),'dedicated test key\n'+apiKey+'\n');
  } finally {fs.rmSync(directory,{recursive:true,force:true});}
});
