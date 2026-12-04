#!/usr/bin/env node
/* Offline packaging: read the owner-provided key file and a hidden invitation. */
import {readFile,writeFile,rename,unlink,mkdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {webcrypto,randomBytes} from 'node:crypto';
import Invite from '../src/ai-invite.js';

function parseArgs(args) {
  const options={output:'assets/ai-invite.json',stdin:false};
  for(let i=0;i<args.length;i++) {
    const name=args[i];
    if(name==='--key-file'||name==='--output') {
      const value=args[++i];if(!value||value.startsWith('--'))throw Error('缺少文件路径。');
      options[name==='--key-file'?'keyFile':'output']=value;
    } else if(name==='--stdin-passphrase')options.stdin=true;
    else if(name==='--help')options.help=true;
    else throw Error('未知参数。邀请码只能通过隐藏提示或标准输入提供。');
  }
  return options;
}
async function invitationPrompt(useStdin) {
  if(useStdin) {
    if(process.stdin.isTTY)throw Error('交互终端请使用默认的隐藏邀请码提示。');
    let value='';
    for await (const chunk of process.stdin) {
      value+=chunk.toString('utf8');if(value.length>1024)throw Error('邀请码过长。');
    }
    return value.replace(/\r?\n$/,'');
  }
  if(!process.stdin.isTTY||typeof process.stdin.setRawMode!=='function')throw Error('需要交互终端，或用 --stdin-passphrase 从标准输入读取邀请码。');
  process.stderr.write('请输入邀请码（隐藏输入）：');
  const input=process.stdin;
  const wasRaw=input.isRaw;
  return new Promise((yes,no)=>{
    let value='';
    function finish(error) {
      input.removeListener('data',onData);input.setRawMode(!!wasRaw);input.pause();process.stderr.write('\n');
      if(error)no(error);else yes(value);
    }
    function onData(chunk) {
      for(const character of chunk.toString('utf8')) {
        if(character==='\u0003'||character==='\u0004')return finish(Error('已取消。'));
        if(character==='\r'||character==='\n')return finish();
        if(character==='\u007f'||character==='\b')value=Array.from(value).slice(0,-1).join('');
        else if(character>=' ')value+=character;
        if(value.length>256)return finish(Error('邀请码过长。'));
      }
    }
    input.setRawMode(true);input.resume();input.on('data',onData);
  });
}
async function main() {
  const options=parseArgs(process.argv.slice(2));
  if(options.help) {
    process.stdout.write('用法：node scripts/prepare-ai-invite.mjs --key-file /绝对路径/key.txt [--output assets/ai-invite.json] [--stdin-passphrase]\n邀请码从终端隐藏输入；不接受命令行参数或环境变量中的邀请码。\n');return;
  }
  if(!options.keyFile)throw Error('必须使用 --key-file 指定专用 OpenRouter Key 文件。');
  const contents=await readFile(resolve(options.keyFile),'utf8');
  if(Buffer.byteLength(contents)>16384)throw Error('Key 文件过大，请指定专用的小型文本文件。');
  const keys=[...new Set(contents.match(/sk-or-v1-[A-Za-z0-9_-]{20,256}/g)||[])];
  if(keys.length!==1)throw Error('Key 文件必须包含且仅包含一个 OpenRouter Key。');
  const invitation=await invitationPrompt(options.stdin);
  const envelope=await Invite.encrypt(keys[0],invitation,{crypto:webcrypto});
  // Catch accidental packaging regressions before replacing a published asset.
  const serialized=JSON.stringify(envelope,null,2)+'\n';
  if(serialized.includes(keys[0])||serialized.includes(invitation))throw Error('加密封装验证失败。');
  if((await Invite.decrypt(JSON.parse(serialized),invitation,{crypto:webcrypto})).apiKey!==keys[0])throw Error('加密封装验证失败。');
  const output=resolve(options.output),temporary=output+'.'+randomBytes(8).toString('hex')+'.tmp';
  await mkdir(dirname(output),{recursive:true});
  try {await writeFile(temporary,serialized,{encoding:'utf8',mode:0o644,flag:'wx'});await rename(temporary,output);}
  catch(error) {await unlink(temporary).catch(()=>{});throw error;}
  process.stdout.write(JSON.stringify({ok:true,output,id:envelope.id,provider:envelope.provider,model:envelope.model})+'\n');
}
main().catch(error=>{
  const known=error?.name==='InviteError'||/^(缺少文件路径|未知参数|邀请码|需要交互终端|交互终端|已取消|必须使用|Key 文件|加密封装)/.test(error?.message||'');
  process.stderr.write(known?error.message+'\n':'邀请文件未生成，请检查输入文件与输出目录是否可读写。\n');process.exitCode=1;
});
