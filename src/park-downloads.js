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
        else reject(Object.assign(Error(result.code),{done:result.done,total:result.total}));
      }
      function watch() {
        clearTimeout(timer);
        timer = setTimeout(() => { port.postMessage('pause'); finish({code:'network'}); },60000);
      }
      port.onmessage = ({data}) => {
        if (data.state !== 'progress') return finish(data);
        watch();
        if (jobs.get(key) !== job || job.paused) return;
        // The worker checks files already on disk when resuming. Keep the
        // last verified count visible while it enumerates those same files.
        const previous = states.get(key);
        if (previous?.total === data.total) data.done = Math.max(data.done,previous.done || 0);
        change(key,data);
      };
      if (job) job.port = port;
      manager.controller.postMessage({type,key,version:root.NumberForestCache.version,...options},[channel.port2]);
      watch();
    });
  }
  async function connect() {
    await cacheReady;
    if (!manager.controller && !await root.NumberForestCache.ensureReady()) throw Error('unsupported');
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
    let {state,done,total,code,retry} = states.get(key) || {};
    const count = total ? done + '/' + total + ' · ' : '';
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
      if (retry) text = count + say('正在重试','Retrying');
      title = count + (retry ? say('自动重试第 '+retry+' 次，点此暂停','Retry '+retry+'. Tap to pause') : say('暂停下载','Pause download'));
    } else if (state === 'waiting') {
      text = say('等待联网 · 暂停','Offline · Pause');
      title = count + say('联网后自动继续，点此暂停','Resumes online. Tap to pause');
    } else if (state === 'pinned') {
      text = say('已下载 · 取消保留','Saved · Unpin');
      title = say('取消后，长时间不用时会自动清理','Allow automatic removal when no longer recent');
    } else if (state === 'ready') {
      text = say('已缓存 · 保留','Ready · Keep');
      title = say('已可离线使用，点击保留','Available offline. Keep on this device');
    } else if (state === 'refresh') {
      text = say('更新下载','Update download');
    } else if (state === 'paused') {
      text = count + say('继续下载','Resume');
    } else if (state === 'error') {
      text = code === 'storage' ? say('空间不足 · 重试','Storage full · Retry') :
        code === 'update' ? say('请刷新页面','Refresh page') :
        code === 'unsupported' ? say('缓存未就绪 · 重试','Cache not ready · Retry') :
        code === 'integrity' ? say('校验失败 · 重试','Check failed · Retry') :
        code === 'unavailable' ? say('文件不可用 · 重试','File unavailable · Retry') :
        count + say('重试','Retry');
      title = code === 'network' ? say('连接中断，点击补完剩余文件','Connection interrupted. Retry missing files') : text;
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
  function interrupt(key,state) {
    const job = jobs.get(key);
    const previous = states.get(key);
    if (job) {
      job.paused = true;
      job.port?.postMessage('pause');
      jobs.delete(key);
    }
    change(key,{...previous,state,pin:job?.pin ?? previous?.pin});
  }
  async function prepare(key,pin) {
    if (jobs.has(key)) return;
    const [subject,id] = key.split(':');
    const job = {pin};
    jobs.set(key,job);
    const previous = states.get(key);
    change(key,{state:'progress',done:previous?.done,total:previous?.total});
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
      if (job.paused) return;
      const progress = states.get(key);
      const code = error.message;
      const offline = navigator.onLine === false && ['network','offline','unsupported'].includes(code);
      change(key,{state:offline?'waiting':'error',code,pin,
        done:error.done ?? progress.done,total:error.total ?? progress.total});
    } finally {
      if (jobs.get(key) === job) jobs.delete(key);
    }
  }
  function leave() {
    const key = current;
    if (!key) return;
    current = null;
    document.getElementById('pack-current')?.remove();
    const state = states.get(key);
    if (jobs.has(key) && !jobs.get(key).pin) {
      interrupt(key,'paused');
      change(key,null);
    } else if (state?.state === 'waiting' && !state.pin) change(key,null);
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
    } else if (!navigator.connection?.saveData && !['paused','waiting'].includes(states.get(key)?.state)) {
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
    if (jobs.has(key) || states.get(key)?.state === 'waiting') return interrupt(key,'paused');
    if (states.get(key)?.state === 'pinned') {
      talk('unpin-pack',key).then(()=>change(key,{state:'ready'})).catch(restore);
    } else prepare(key,true);
  },true);
  manager.addEventListener('message',event => {
    if (event.source !== manager.controller || event.data?.type !== 'packs-removed') return;
    for (const key of event.data.keys) if (!jobs.has(key)) change(key,null);
  });
  // Reconnect only interrupted downloads. Respect explicit pauses and don't
  // revive an automatically prepared course the child has since left.
  root.addEventListener('offline',()=>{
    for (const key of jobs.keys()) interrupt(key,'waiting');
  });
  root.addEventListener('online',()=>{
    for (const [key,item] of states) {
      if (item.state === 'waiting' && (item.pin || current === key)) prepare(key,item.pin);
    }
  });
  manager.addEventListener('controllerchange',()=>{
    for (const [key,item] of states) {
      if (item.state === 'error' && item.code === 'update' && (item.pin || current === key)) prepare(key,item.pin);
    }
    restore();
  });
  root.addEventListener('pageshow',event => { if (event.persisted) restore(); });
  restore();
})(window);
