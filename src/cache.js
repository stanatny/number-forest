(function (root) {
  'use strict';

  const version = '0.14.0-preview.87';
  const local = /^(localhost|127(?:\.\d{1,3}){3}|\[::1\])$/.test(location.hostname);
  const supported = 'serviceWorker' in navigator &&
    (location.protocol === 'https:' || (location.protocol === 'http:' && local));
  const script = document.currentScript;
  const base = script && script.src ? new URL('../', script.src) : new URL('./', location.href);

  // Use the original URL until this page observes a verified replacement.
  // Consumers that decode artwork outside the DOM use the same cache key.
  const changedImages = new Map();
  function resolveImageURL(src) {
    if (!src || !changedImages.size) return src;
    const url = new URL(src, document.baseURI);
    if (!url.href.startsWith(base.href)) return src;
    const revision = changedImages.get(url.pathname.slice(base.pathname.length));
    if (!revision || url.searchParams.get('rev') === revision) return src;
    url.searchParams.set('rev', revision);
    return url.href;
  }

  function activated(registration) {
    if (registration.active) return Promise.resolve(registration);
    const worker = registration.installing || registration.waiting;
    if (!worker) return Promise.resolve(null);
    return new Promise(resolve => {
      function changed() {
        if (worker.state !== 'activated' && worker.state !== 'redundant') return;
        worker.removeEventListener('statechange', changed);
        resolve(worker.state === 'activated' ? registration : null);
      }
      worker.addEventListener('statechange', changed);
      changed();
    });
  }

  let subject = null;
  let upcoming = [];
  let lessonPlan = null;
  const pendingMaps = new Map();
  const recordingMaps = new Map();
  // Downloading many lessons should not keep all their scripts' dictionaries
  // live. Keep the current player and two recent maps, or three when idle.
  function rememberRecordings(pack, tables) {
    recordingMaps.delete(pack);
    recordingMaps.set(pack, tables);
    if (recordingMaps.size > 3) {
      const oldest = [...recordingMaps.keys()].find(key => key !== lessonPlan?.pack);
      const expired = recordingMaps.get(oldest);
      recordingMaps.delete(oldest);
      const retained = [...recordingMaps.values()];
      for (const [speaker, lines] of Object.entries(expired)) {
        for (const text of Object.keys(lines)) {
          if (!retained.some(map => map[speaker]?.[text])) delete root.PreschoolAudio[speaker][text];
        }
      }
    }
    return tables;
  }
  function loadLessonSpeech(id) {
    const pack = root.PreschoolVoicePacks?.[id];
    if (!pack || !/^(?:pre|bridge)-(?:en|ma|zh)-\d{2,3}-[a-f0-9]{20}$/.test(pack)) return Promise.reject(Error('Unknown lesson voice map'));
    if (recordingMaps.has(pack)) return Promise.resolve(rememberRecordings(pack, recordingMaps.get(pack)));
    if (!pendingMaps.has(pack)) {
      const request = new Promise((resolve,reject) => {
        const tag = document.createElement('script');
        tag.src = new URL('assets/preschool/voice-packs/' + pack + '.js', base).href;
        tag.onload = () => {
          tag.remove();
          // Older pages can still play the merged table during a release change.
          if (!root.LessonAssets?.recordings) return resolve();
          // Capture this script's lines before another load can evict them.
          try {
            const tables = root.LessonAssets.recordings(root.Preschool.get(id));
            resolve(rememberRecordings(pack, tables));
          } catch (error) { reject(error); }
        };
        tag.onerror = () => { tag.remove(); reject(Error('Lesson voice map unavailable')); };
        document.head.append(tag);
      }).finally(() => pendingMaps.delete(pack));
      pendingMaps.set(pack, request);
    }
    return pendingMaps.get(pack);
  }
  // Watercolour objects referenced by CSS cannot be discovered from question markup.
  const forestMaterial = {
    'fruit-chart':['market'], ruler:['twig'], clock:['clock'], weights:['weight'], balance:['weight'],
    stacks:['cube'], skyline:['cube'], share:['tray'], pack:['pouch'], 'array-build':['tray'], parcel:['tray']
  };
  function primeLesson(course, speaker, pane, round) {
    const current = pane === 'quiz' ? round?.index : pane === 'book' ? round?.leaf : round?.page;
    const key = [course.id, speaker, pane, current].join('/');
    if (lessonPlan?.key === key) return;
    const pack = root.PreschoolVoicePacks?.[course.id];
    const plan = {key, pack, map:'assets/preschool/voice-packs/' + pack + '.js', audio:[], art:[]};
    lessonPlan = plan;
    loadLessonSpeech(course.id).then(() => {
      if (!supported || lessonPlan !== plan || navigator.connection?.saveData) return;
      const texts = [];
      const images = [], recordings = [];
      function addQuestion(q, includeChoices) {
        if (!q) return;
        if (q.board) images.push(...root.BridgeMathBoard.assets(q.board));
        if (course.bridge && course.subject==='math' && root.BridgeMathChoices) images.push(...root.BridgeMathChoices.assets(q));
        if (q.priceCue) texts.push(q.priceCue);
        if (q.wordPicture) images.push(q.wordPicture);
        if (q.reasoning) {
          texts.push(q.reasoning.spoken);
          for (const card of q.reasoning.cards) images.push(card.art);
        }
        if (q.forest) {
          const art = forestMaterial[q.forest.kind];
          if(art) for(const name of art) images.push('assets/preschool/forest-studio/'+name+'.webp');
        }
        if(includeChoices && q.oasisReading && q.passage){
          const spoken=root.PreschoolOasisActivities?.sourceVoice?.(course,q,0,true);
          if(spoken) texts.push(spoken);
        }
        for(const leaf of q.oasisReading?.leaves || []){
          const page=course.reading?.[leaf-1];
          if(page?.art) images.push(page.art);
          if(includeChoices && page && root.PreschoolOasisActivities?.sourceVoice?.(course,q,leaf,true)) texts.push(page.text);
        }
        const speech=root.Preschool.questionSpeech(q);
        if (speech?.clips) recordings.push(...speech.clips);
        if (speech?.lines) texts.push(...speech.lines);
        if (includeChoices) {
          if (q.bay?.example) texts.push(q.bay.example.line);
          if (!q.silentOptions && !q.interaction && !q.numberInput) texts.push(...q.options);
          if (q.studioVoice?.explainClips) recordings.push(...q.studioVoice.explainClips);
          else texts.push(...(q.explainLines?root.Preschool.spoken(q.explainLines):[q.explain]));
          texts.push(...root.Preschool.operationCues(q));
        }
        images.push(q.interaction?.oasis?.art,...q.interaction?.oasis?.images || [],q.bay?.example?.art,q.bay?.art,q.bay?.sample?.art,q.bay?.dish,q.bay?.food,...q.optionArt || []);
        if (q.bay?.scene) images.push(...q.bay.scene.props,q.bay.scene.backdrop);
        for (const face of q.bay?.faces || []) images.push(face.art);
        for (const target of q.bay?.targets || []) images.push(target.art,target.base,target.object,...target.parts || []);
        for (const prop of q.bay?.props || []) images.push(prop.art);
        for (const card of q.interaction?.cards || []) images.push(card.art);
        for (const step of q.interaction?.steps || []) {
          for (const choice of step.choices) images.push(choice.art);
        }
      }
      if (pane === 'teach' || pane === 'book') {
        const pages = pane === 'teach' ? course.pages : course.reading;
        for (const page of pages.slice(current, current + 2)) {
          if (pane !== 'book' || (!course.independentBook && !['pre-zh-23','pre-zh-24'].includes(course.id))) texts.push(...(page.voiceLines?root.Preschool.spoken(page.voiceLines):[page.text]));
          if (page.board) images.push(...root.BridgeMathBoard.assets(page.board));
          else images.push(page.art || root.Preschool.cover(course));
        }
      } else if (pane === 'quiz') {
        for (const index of [current, current + 1]) {
          addQuestion(root.Preschool.questionFor(course, round, index), index === current);
        }
      } else if (pane === 'result') {
        texts.push(...(course.transferLines?root.Preschool.spoken(course.transferLines):[course.transfer]));
      }
      const table = root.PreschoolAudio?.[speaker] || {};
      plan.audio = [...new Set([...recordings, ...texts.filter(Boolean).flatMap(text => table[text] || [])])].slice(0,12);
      plan.art = [...new Set(images.filter(Boolean))].slice(0,8);
      post({type:'prime-lesson', map:plan.map, audio:plan.audio, art:plan.art});
    }).catch(() => { if (lessonPlan === plan) lessonPlan = null; });
  }
  function post(data) {
    if (supported) navigator.serviceWorker.controller?.postMessage(data);
  }
  function visitSubject(id) {
    if (lessonPlan) { lessonPlan = null; post({type:'prime-lesson', audio:[], art:[]}); }
    subject = id;
    upcoming = [];
    post({type:'visit-subject', subject});
  }
  function primeAudio(paths) {
    if (!supported) return;
    const next = [...new Set(paths)].slice(0, 24);
    if (next.length === upcoming.length && next.every((path, index) => path === upcoming[index])) return;
    upcoming = next;
    post({type:'prime-audio', paths:upcoming});
  }
  // A worker can update the files on disk, but it cannot replace the DOM and
  // scripts of a tab restored from the webview's back/forward cache.
  let probe;
  let navigating = false;
  let lastProbe = -Infinity;
  function atOverview() {
    return !document.hidden && document.querySelector('#main[data-screen="overview"]') &&
      !document.querySelector('dialog[open], #park-tools[open]');
  }

  async function checkRelease(returnedToOverview) {
    if (!/^https?:$/.test(location.protocol) || !navigator.onLine || !atOverview() ||
        probe || navigating || (returnedToOverview !== true && performance.now() - lastProbe < 2000)) return;
    lastProbe = performance.now();
    probe = new AbortController();
    const timeout = setTimeout(() => probe.abort(), 15000);
    try {
      const response = await fetch(new URL('src/release.json', base), {cache:'no-store', signal:probe.signal});
      if (!response.ok) return;
      const {version:published} = await response.json();
      if (typeof published !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(published)) return;
      const url = new URL(location.href);
      const target = url.searchParams.get('nf-update');
      if (published === version) {
        if (target) {
          url.searchParams.delete('nf-update');
          history.replaceState(history.state, '', url.href);
        }
        return;
      }
      // Check the screen again: the child might have opened a lesson or a
      // profile dialog while the network was responding. A timed-out update
      // can fall back to an old offline shell. Give that tab a retry cooldown.
      if (!atOverview() || (target === published && performance.now() < 120000)) return;
      url.searchParams.set('nf-update', published);
      navigating = true;
      location.replace(url.href);
    } catch (_) { navigating = false; /* Retry on the next visit or connectivity change. */ }
    finally { clearTimeout(timeout); probe = null; }
  }

  if (/^https?:$/.test(location.protocol)) {
    root.addEventListener('pageshow', checkRelease);
    root.addEventListener('online', checkRelease);
    root.addEventListener('focus', checkRelease);
    document.addEventListener('visibilitychange', checkRelease);
    root.setInterval(checkRelease, 60000);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkRelease, {once:true});
    else checkRelease();
  }

  function connect() {
    const manager = navigator.serviceWorker;
    let registration;
    let controller = manager.controller;
    const revisions = new Map();
    let receivedRevisions = false;
    let compareUnknown = false;
    let lastWarmWorker;
    let lastWarm = 0;
    let lastCheck = 0;
    let checking = false;
    const backgrounds = {
      'assets/storybook/acorn.webp': '--park-acorn-image',
      'assets/storybook/forest-glade.webp': '--park-glade-image',
      'assets/languages/harbor-sign.webp': '--park-sign-image',
      'assets/languages/harbor-pair.webp': '--park-pair-image',
      'assets/languages/bay-scene.webp': '--park-bay-scene',
      'assets/languages/oasis-scene.webp': '--park-oasis-scene'
    };
    let observer;

    function refreshImage(image) {
      const src = image.src;
      const resolved = resolveImageURL(src);
      if (resolved !== src) image.src = resolved;
    }

    // The browser can reuse an already decoded <img> even after a new worker
    // takes control. A changed URL also refreshes images in later quiz renders.
    function refreshDocument() {
      for (const image of document.images) refreshImage(image);
      if (observer) return;
      observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'attributes') {
            if (record.target.localName === 'img') refreshImage(record.target);
            continue;
          }
          for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.localName === 'img') refreshImage(node);
            else node.querySelectorAll('img').forEach(refreshImage);
          }
        }
      });
      observer.observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['src'] });
    }

    manager.addEventListener('message', event => {
      const images = event.data?.images;
      if (event.data?.type !== 'image-revisions' || !images || event.source !== manager.controller) return;
      let changed = false;
      const compare = compareUnknown || receivedRevisions || (controller && controller !== event.source);
      // A worker only reports verified, available images. Keep earlier entries
      // for paths absent from a partial reply (e.g. after an offline warmup).
      for (const [path, digest] of Object.entries(images)) {
        if (!/^[a-f0-9]{64}$/.test(digest)) continue;
        if (compare && revisions.get(path) !== digest) {
          changed = true;
          changedImages.set(path, digest);
          if (Object.hasOwn(backgrounds, path)) {
            const src = resolveImageURL(new URL(path, base).href);
            document.documentElement.style.setProperty(backgrounds[path], 'url("' + src + '")');
          }
        }
        revisions.set(path, digest);
      }
      compareUnknown = false;
      receivedRevisions = true;
      if (changed) refreshDocument();
    });

    function warm() {
      // Our worker calls clients.claim() on activation. Wait for that binding
      // so its reply can be trusted, including on the first visit.
      const worker = manager.controller;
      if (!worker || worker.state === 'redundant') return;
      const now = Date.now();
      if (worker === lastWarmWorker && now - lastWarm < 1000) return;
      lastWarmWorker = worker;
      lastWarm = now;
      if (upcoming.length) post({type:'prime-audio', paths:upcoming});
      if (subject) post({type:'visit-subject', subject});
      if (lessonPlan) post({type:'prime-lesson', map:lessonPlan.map, audio:lessonPlan.audio, art:lessonPlan.art});
      worker.postMessage({type:'warm-images'});
    }

    function revisit() {
      warm();
      if (!registration || registration.installing || checking || !navigator.onLine || Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      checking = true;
      registration.update().catch(() => {}).finally(() => { checking = false; });
    }

    manager.addEventListener('controllerchange', () => {
      if (controller && controller !== manager.controller && !receivedRevisions) compareUnknown = true;
      controller = manager.controller;
      warm();
      checkRelease();
    });
    root.addEventListener('online', () => { lastWarm = 0; lastCheck = 0; revisit(); });
    root.addEventListener('pageshow', event => { if (event.persisted) revisit(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) revisit(); });

    // Do not leave this tab bound to a permanently failed installation promise.
    // A retry or reconnect may re-register without duplicating event listeners.
    let pending;
    return function ensureReady() {
      if (registration && manager.controller) return Promise.resolve(registration);
      if (!pending) {
        pending = manager.register(new URL('sw.js',base).href, {scope:base.pathname,updateViaCache:'none'})
          .then(activated).then(active=>{
            registration=active;
            if (registration) warm();
            return registration;
          }).catch(()=>null).finally(()=>{pending=null;});
      }
      return pending;
    };
  }

  const ensureReady = supported ? connect() : ()=>Promise.resolve(null);
  root.NumberForestCache = Object.freeze({version, supported, resolveImageURL, visitSubject, primeAudio, primeLesson, loadLessonSpeech, checkRelease, ensureReady, ready:ensureReady()});
  root.dispatchEvent(new Event('numberforest:cache-ready'));
})(window);
