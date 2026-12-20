/* Only file names and progress cross the worker boundary. No learner data here. */
(function (root) {
  'use strict';
  const states = new Map();
  const jobs = new Map();
  const manager = navigator.serviceWorker;
  const supported = !!manager && /^https?:$/.test(location.protocol) && root.isSecureContext;
  const cacheReady = root.NumberForestCache ? Promise.resolve() :
    new Promise(resolve => root.addEventListener('numberforest:cache-ready',resolve,{once:true}));
  let current;

  function talk(type, key, options = {}, job) {
    return new Promise((resolve,reject) => {
      const channel = new MessageChannel();
      const port = channel.port1;
      let timer;
      function finish(result) {
        clearTimeout(timer);
        port.close();
        if (result.state === 'done') resolve(result);
        else reject(Error(result.code));
      }
      function watch() {
        clearTimeout(timer);
        timer = setTimeout(() => { port.postMessage('pause'); finish({code:'network'}); },60000);
      }
      port.onmessage = ({data}) => {
        if (data.state !== 'progress') return finish(data);
        watch();
        if (jobs.get(key) === job && !job.paused) change(key,data);
      };
      if (job) job.port = port;
      manager.controller.postMessage({type,key,version:root.NumberForestCache.version,...options},[channel.port2]);
      watch();
    });
  }
  async function connect() {
    await cacheReady;
    if (!manager.controller && !await root.NumberForestCache.ready) throw Error('unsupported');
    if (!manager.controller) throw Error('update');
  }
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  function shelfFor(key) {
    if (!key.startsWith('library:') || key.startsWith('library:all-')) return;
    const book = root.ReadingLibraryTitles?.find(b=>b.id === key.slice(8));
    const shelf = book && 'library:all-' + book.subject;
    if (['pinned','ready'].includes(states.get(shelf)?.state)) return shelf;
  }
  function describe(key, english, label) {
    const say = (cn,en) => english ? en : cn;
    let {state,done,total,code} = states.get(key) || {};
    const shelf = shelfFor(key);
    if (shelf && !['pinned','progress'].includes(state)) state = states.get(shelf).state === 'pinned' ? 'included' : 'ready';
    let text = label || (key.startsWith('library:') ? say('下载本篇','Download book') : say('下载本课','Download'));
    let title = say('提前下载并保留在这台设备上','Save on this device');
    if (key.startsWith('ai:')) {
      text = '下载素材';
      title = '仅保存插画和录音，AI 互动仍需联网';
    }
    let percent = 0;
    if (state === 'included') {
      text = say('已随书架下载','Saved in library');
      title = say('可在书架取消保留','Manage at the top of the library');
    } else if (state === 'progress') {
      percent = total ? Math.floor(done * 100 / total) : 0;
      text = total ? percent + '% · ' + say('暂停','Pause') : say('准备中 · 暂停','Preparing · Pause');
      title = (total ? done + ' / ' + total + ' · ' : '') + say('暂停下载','Pause download');
    } else if (state === 'pinned') {
      text = say('已下载 · 取消保留','Saved · Unpin');
      title = say('取消后，长时间不用时会自动清理','Allow automatic removal when no longer recent');
    } else if (state === 'ready') {
      text = say('已缓存 · 保留','Ready · Keep');
      title = say('已可离线使用，点击保留','Available offline. Keep on this device');
    } else if (state === 'refresh') {
      text = say('更新下载','Update download');
    } else if (state === 'paused') {
      text = say('继续下载','Resume');
    } else if (state === 'error') {
      text = code === 'storage' ? say('空间不足 · 重试','Storage full · Retry') :
        code === 'update' ? say('请刷新页面','Refresh page') :
        code === 'unsupported' ? say('缓存不可用','Cache unavailable') : say('下载未完成 · 重试','Incomplete · Retry');
      title = text;
    }
    return {state:state || 'idle',text,title,percent};
  }
  function control(subject,id,english = false,label = '') {
    if (!supported) return '';
    const key = subject + ':' + id;
    const d = describe(key,english,label);
    return '<button type="button" class="pack-control" data-pack="' + escape(key) + '" data-pack-en="' + (english?'1':'0') +
      '" data-pack-label="' + escape(label) + '" data-state="' + d.state + '" title="' + d.title +
      '"' + (d.state === 'included' ? ' disabled' : '') + ' style="--pack-progress:' + d.percent + '%">' + escape(d.text) + '</button>';
  }
  function change(key, value) {
    if (value) states.set(key,value);
    else states.delete(key);
    const selector = key.startsWith('library:all-') ? '[data-pack^="library:"]' : '[data-pack="' + CSS.escape(key) + '"]';
    for (const button of document.querySelectorAll(selector)) {
      const d = describe(button.dataset.pack,button.dataset.packEn === '1',button.dataset.packLabel);
      button.dataset.state = d.state;
      button.disabled = d.state === 'included';
      button.textContent = d.text;
      button.title = d.title;
      button.style.setProperty('--pack-progress',d.percent + '%');
    }
  }
  async function restore() {
    try {
      await connect();
      const before = new Map(states);
      const {ready,refresh=[]} = await talk('list-packs');
      const unchanged = key => !jobs.has(key) && before.get(key) === states.get(key);
      for (const [key,item] of states) {
        if (unchanged(key) && ['ready','pinned','refresh'].includes(item.state) &&
            !Object.hasOwn(ready,key) && !refresh.includes(key)) change(key,null);
      }
      for (const [key,pinned] of Object.entries(ready)) {
        if (unchanged(key)) change(key,{state:pinned?'pinned':'ready'});
      }
      for (const key of refresh) if (unchanged(key)) change(key,{state:'refresh'});
    } catch { /* Browsing and playback still work without storage. */ }
  }
  function pause(key) {
    const job = jobs.get(key);
    if (!job) return;
    job.paused = true;
    job.port?.postMessage('pause');
    jobs.delete(key);
    change(key,{state:'paused'});
  }
  async function prepare(key,pin) {
    if (jobs.has(key)) return;
    const [subject,id] = key.split(':');
    const job = {pin};
    jobs.set(key,job);
    change(key,{state:'progress'});
    try {
      await connect();
      if (job.paused) return;
      const paths = subject === 'library' ? await root.ParkReadingLibrary.paths(id) :
        subject === 'ai' ? await root.AiLessonAssets.paths(id) :
        root.EnglishLessonAssets ? root.EnglishLessonAssets.paths(id) : await root.LessonAssets.paths(subject,id);
      if (job.paused) return;
      const result = await talk('prepare-pack',key,{paths,pin,focus:current === key},job);
      if (!job.paused) change(key,{state:result.pinned?'pinned':'ready'});
    } catch (error) {
      if (!job.paused) change(key,{state:'error',code:error.message});
    } finally {
      if (jobs.get(key) === job) jobs.delete(key);
    }
  }
  function leave() {
    const key = current;
    if (!key) return;
    current = null;
    document.getElementById('pack-current')?.remove();
    if (jobs.has(key) && !jobs.get(key).pin) {
      pause(key);
      change(key,null);
    }
    if (manager.controller) talk('leave-pack',key).catch(()=>{});
  }
  function focus(subject,id,english) {
    const key = subject + ':' + id;
    if (!supported || key === current) return;
    leave();
    current = shelfFor(key) || key;
    const bar = document.createElement('div');
    bar.id = 'pack-current';
    bar.innerHTML = control(subject,id,english);
    document.getElementById('main')?.before(bar);
    if (current !== key || jobs.has(key) || ['ready','pinned'].includes(states.get(key)?.state)) {
      const owner = current;
      connect().then(()=>current === owner && talk('touch-pack',owner)).catch(()=>{});
    } else if (!navigator.connection?.saveData && states.get(key)?.state !== 'paused') {
      prepare(key,false);
    }
  }
  root.ParkDownloads = Object.freeze({supported,control,focus,leave});
  if (!supported) return;
  document.addEventListener('click',event => {
    const button = event.target.closest?.('button[data-pack]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const key = button.dataset.pack;
    if (jobs.has(key)) return pause(key);
    if (states.get(key)?.state === 'pinned') {
      talk('unpin-pack',key).then(()=>change(key,{state:'ready'})).catch(restore);
    } else prepare(key,true);
  },true);
  manager.addEventListener('message',event => {
    if (event.source !== manager.controller || event.data?.type !== 'packs-removed') return;
    for (const key of event.data.keys) if (!jobs.has(key)) change(key,null);
  });
  manager.addEventListener('controllerchange',restore);
  root.addEventListener('pageshow',event => { if (event.persisted) restore(); });
  restore();
})(window);
