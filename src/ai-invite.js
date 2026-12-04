/* Browser invitation envelope. Only ciphertext belongs in the published site. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AiInvite = factory();
})(globalThis, function () {
  'use strict';
  const PROVIDER='openrouter', MODEL='openrouter/free', ITERATIONS=600000;
  const STORAGE_KEY='number-forest-ai-invite-v1';
  const encoder=new TextEncoder();
  class InviteError extends Error {
    constructor(code,message) {super(message);this.name='InviteError';this.code=code;}
  }
  function invalid() {return new InviteError('invite_file_invalid','邀请文件无效或已更新，请联系邀请人。');}
  function object(value,keys) {
    return !!value && typeof value==='object' && !Array.isArray(value) &&
      Object.keys(value).length===keys.length && keys.every(key=>Object.hasOwn(value,key));
  }
  function idValid(id) {return typeof id==='string' && /^[a-f0-9]{32}$/.test(id);}
  function invitationValid(invitation) {
    return typeof invitation==='string' && invitation.length>0 && invitation.length<=256 && encoder.encode(invitation).length<=512;
  }
  function apiKeyValid(apiKey) {
    return typeof apiKey==='string' && /^sk-or-v1-[A-Za-z0-9_-]{20,256}$/.test(apiKey);
  }
  function toBase64(bytes) {
    if(typeof Buffer!=='undefined')return Buffer.from(bytes).toString('base64');
    let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
    return btoa(binary);
  }
  function fromBase64(value,min,max) {
    if(typeof value!=='string'||value.length>Math.ceil(max/3)*4||value.length<Math.ceil(min/3)*4||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw invalid();
    let bytes;
    try {
      bytes=typeof Buffer!=='undefined'?new Uint8Array(Buffer.from(value,'base64')):
        Uint8Array.from(atob(value),character=>character.charCodeAt(0));
    } catch (_) {throw invalid();}
    if(bytes.length<min||bytes.length>max||toBase64(bytes)!==value)throw invalid();
    return bytes;
  }
  function validate(envelope) {
    if(!object(envelope,['version','id','provider','model','kdf','cipher','ciphertext'])||
      envelope.version!==1||!idValid(envelope.id)||envelope.provider!==PROVIDER||envelope.model!==MODEL||
      !object(envelope.kdf,['name','hash','iterations','salt'])||envelope.kdf.name!=='PBKDF2'||envelope.kdf.hash!=='SHA-256'||
      !Number.isSafeInteger(envelope.kdf.iterations)||envelope.kdf.iterations<ITERATIONS||envelope.kdf.iterations>2000000||
      !object(envelope.cipher,['name','iv'])||envelope.cipher.name!=='AES-GCM')throw invalid();
    fromBase64(envelope.kdf.salt,16,16);fromBase64(envelope.cipher.iv,12,12);fromBase64(envelope.ciphertext,32,1024);
    return true;
  }
  function webCrypto(options) {
    const crypto=options?.crypto||globalThis.crypto;
    if(!crypto?.subtle||typeof crypto.getRandomValues!=='function')throw new InviteError('invite_crypto_unavailable','请通过 HTTPS 或本机 localhost 打开网页，再使用邀请码。');
    return crypto;
  }
  function metadata(envelope) {
    return {version:1,id:envelope.id,provider:PROVIDER,model:MODEL,
      kdf:{name:'PBKDF2',hash:'SHA-256',iterations:envelope.kdf.iterations,salt:envelope.kdf.salt},
      cipher:{name:'AES-GCM',iv:envelope.cipher.iv}};
  }
  async function derive(invitation,envelope,crypto) {
    const material=await crypto.subtle.importKey('raw',encoder.encode(invitation),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:envelope.kdf.iterations,salt:fromBase64(envelope.kdf.salt,16,16)},
      material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function encrypt(apiKey,invitation,options={}) {
    if(!apiKeyValid(apiKey))throw new InviteError('invite_key_invalid','请提供一个有效的 OpenRouter 专用 Key。');
    if(!invitationValid(invitation))throw new InviteError('invite_invalid','请输入有效的邀请码。');
    const crypto=webCrypto(options);
    const id=options.id||Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
    if(!idValid(id))throw invalid();
    const envelope={version:1,id,provider:PROVIDER,model:MODEL,
      kdf:{name:'PBKDF2',hash:'SHA-256',iterations:ITERATIONS,salt:toBase64(crypto.getRandomValues(new Uint8Array(16)))},
      cipher:{name:'AES-GCM',iv:toBase64(crypto.getRandomValues(new Uint8Array(12)))}};
    const key=await derive(invitation,envelope,crypto);
    const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv:fromBase64(envelope.cipher.iv,12,12),
      additionalData:encoder.encode(JSON.stringify(metadata(envelope))),tagLength:128},key,encoder.encode(JSON.stringify({apiKey})));
    return {...envelope,ciphertext:toBase64(new Uint8Array(ciphertext))};
  }
  async function decrypt(envelope,invitation,options={}) {
    validate(envelope);
    if(!invitationValid(invitation))throw new InviteError('invite_invalid','请输入有效的邀请码。');
    const crypto=webCrypto(options);
    try {
      const key=await derive(invitation,envelope,crypto);
      const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromBase64(envelope.cipher.iv,12,12),
        additionalData:encoder.encode(JSON.stringify(metadata(envelope))),tagLength:128},key,fromBase64(envelope.ciphertext,32,1024));
      const result=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plaintext));
      if(!object(result,['apiKey'])||!apiKeyValid(result.apiKey))throw invalid();
      return {apiKey:result.apiKey,provider:PROVIDER,model:MODEL,id:envelope.id};
    } catch (_) {
      throw new InviteError('invite_unlock_failed','邀请码不正确，或邀请文件已更新。请向邀请人确认。');
    }
  }
  function createRemembered(storage) {
    return Object.freeze({
      read(id) {
        if(!idValid(id))return null;
        try {
          const raw=storage?.getItem(STORAGE_KEY);
          if(!raw||raw.length>1500)return null;
          const value=JSON.parse(raw);
          if(!object(value,['version','id','invitation'])||value.version!==1||value.id!==id||!invitationValid(value.invitation))return null;
          return value.invitation;
        } catch (_) {return null;}
      },
      remember(id,invitation) {
        if(!idValid(id)||!invitationValid(invitation)||typeof storage?.setItem!=='function')return false;
        try {storage.setItem(STORAGE_KEY,JSON.stringify({version:1,id,invitation}));return true;}catch (_) {return false;}
      },
      forget() {
        if(typeof storage?.removeItem!=='function')return false;
        try {storage.removeItem(STORAGE_KEY);return true;}catch (_) {return false;}
      }
    });
  }
  return Object.freeze({encrypt,decrypt,validate,createRemembered,InviteError,STORAGE_KEY});
});
