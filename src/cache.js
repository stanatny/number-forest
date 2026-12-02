(function (root) {
  'use strict';

  const version = '0.14.0-preview.11';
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
  function post(data) {
    if (supported) navigator.serviceWorker.controller?.postMessage(data);
  }
  function visitSubject(id) {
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
    });
    root.addEventListener('online', () => { lastWarm = 0; lastCheck = 0; revisit(); });
    root.addEventListener('pageshow', event => { if (event.persisted) revisit(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) revisit(); });

    return new Promise(resolve => {
      function register() {
        manager.register(new URL('sw.js', base).href, {scope:base.pathname, updateViaCache:'none'})
          .then(activated).then(active => {
            registration = active;
            if (registration) {
              if (controller) revisit();
              else warm();
            }
            resolve(registration);
          }).catch(() => resolve(null));
      }
      register();
    });
  }

  root.NumberForestCache = Object.freeze({version, supported, resolveImageURL, visitSubject, primeAudio, ready:supported ? connect() : Promise.resolve(null)});
  root.dispatchEvent(new Event('numberforest:cache-ready'));
})(window);
