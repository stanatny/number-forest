const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

const source = readFileSync(join(__dirname,'../src/park-downloads.js'),'utf8');
const book = ['library','bay-hop-home',true];
const settle = () => new Promise(resolve => setImmediate(resolve));

async function openLibrary() {
  const downloads = [];
  class Channel {
    constructor() {
      this.port1 = {
        close() {},
        postMessage: command => {
          assert.equal(command,'pause');
          this.port2.postMessage({state:'error',code:'paused'});
        }
      };
      this.port2 = {postMessage: data => queueMicrotask(()=>this.port1.onmessage({data}))};
    }
  }
  const serviceWorker = new EventTarget();
  serviceWorker.controller = {
    postMessage(message,[port]) {
      if (message.type === 'prepare-pack') downloads.push({...message,reply:port.postMessage});
      else port.postMessage({state:'done',ready:{}});
    }
  };
  const navigator = {serviceWorker,onLine:true};
  const window = Object.assign(new EventTarget(),{
    isSecureContext:true, NumberForestCache:{version:'test'},
    ParkReadingLibrary:{paths:()=>['page.webp','voice.mp3']}
  });
  const document = Object.assign(new EventTarget(),{
    querySelectorAll:()=>[], getElementById:()=>null, createElement:()=>({}),
    closest:()=>({dataset:{pack:'library:bay-hop-home'}})
  });
  vm.runInNewContext(source,{window,document,navigator,location:{protocol:'https:'},
    CSS:{escape:key=>key},MessageChannel:Channel,setTimeout,clearTimeout});
  await settle();
  const ui = window.ParkDownloads;
  return {
    downloads, ui, button:()=>ui.control(...book),
    async click() { document.dispatchEvent(new Event('click')); await settle(); },
    async network(online) {
      navigator.onLine = online;
      window.dispatchEvent(new Event(online?'online':'offline'));
      await settle();
    }
  };
}

test('reconnecting preserves a book download and its verified count until the worker confirms it',async()=>{
  const {downloads,button,click,network} = await openLibrary();
  await click();
  downloads[0].reply({state:'progress',done:1,total:2,retry:1});
  await settle();
  assert.match(button(),/1\/2 · Retrying/);
  await network(false);
  assert.match(button(),/Offline · Pause/);
  await network(true);
  assert.equal(downloads.length,2);
  assert.equal(downloads[1].pin,true);
  downloads[1].reply({state:'progress',done:0,total:2});
  await settle();
  assert.match(button(),/50% · Pause/);
  downloads[1].reply({state:'done',pinned:true});
  await settle();
  assert.match(button(),/Saved · Unpin/);
});

test('pausing a waiting download overrides reconnect until the reader taps Resume',async()=>{
  const {downloads,button,click,network} = await openLibrary();
  await click();
  await network(false);
  await click();
  await network(true);
  assert.match(button(),/Resume/);
  assert.equal(downloads.length,1);
  await click();
  assert.equal(downloads.length,2);
  downloads[1].reply({state:'done',pinned:true});
  await settle();
  assert.match(button(),/Saved · Unpin/);
});

test('leaving a book while offline cancels its automatic preparation on reconnect',async()=>{
  const {downloads,button,network,ui} = await openLibrary();
  ui.focus(...book);
  await settle();
  assert.equal(downloads[0].pin,false);
  await network(false);
  ui.leave();
  await network(true);
  assert.equal(downloads.length,1);
  assert.match(button(),/Download book/);
});
