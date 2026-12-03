/* Independent reading shelves. Books and poems live in the two subject catalogues. */
(function (root) {
  'use strict';
  const readerScript = new URL(document.currentScript.src);
  const modules = new Map();
  function loadModule(path) {
    if (modules.has(path)) return modules.get(path);
    const url = new URL('../' + path, readerScript);
    url.search = readerScript.search;
    const script = document.createElement('script');
    const promise = new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () => { modules.delete(path); script.remove(); reject(new Error('Reading shelf unavailable')); };
    });
    modules.set(path, promise);
    script.src = url.href;
    document.head.appendChild(script);
    return promise;
  }
  const names = { fanfan: 'Finn', paopao: 'Piper', momo: '墨墨', shasha: '沙沙' };
  const voiceRates = { fanfan: 0.84, paopao: 0.75, momo: 0.9, shasha: 0.9 };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const soundIcon = '<span class="read-sound-symbol" aria-hidden="true">♪</span>';
  let host = null, subject = null, current = null, page = 0, term = '', playback = '';
  const en = () => subject === 'english';
  const label = (english, chinese) => en() ? english : chinese;
  const shelfTitle = () => label('Letter Bay Library', '诗词书架');
  const titles = () => (root.ReadingLibraryTitles || []).filter(book => book.subject === subject);
  const storageKey = book => 'reading.' + book.id;
  const record = book => root.ForestLearners.get(storageKey(book), {}) || {};
  const cover = book => book.art || book.pages[0].art;
  const btn = (action, text, css = '', attrs = '') => '<button type="button" data-read-action="' + action + '" class="read-btn ' + css + '" ' + attrs + '>' + text + '</button>';
  const effectPath = sound => 'assets/library/sounds/' + sound + '.mp3';
  const getVoice = (speaker, text) => root.ReadingLibraryVoices?.[speaker]?.[text];
  function status(text) {
    const node = host?.querySelector('[data-read-status]');
    if (node) node.textContent = text;
  }
  function save(fields) {
    try { root.ForestLearners.set(storageKey(current), {...record(current), ...fields}); return true; }
    catch (_) { status(label('Your bookmark could not be saved on this device.', '这台设备暂时无法保存书签。')); return false; }
  }
  function card(book) {
    const saved = record(book);
    const mark = en() && saved.page > 0 ? 'Page ' + (saved.page + 1) :
      saved.finished ? label('Read', '已读') : '';
    const pageCount = book.pages?.length;
    const detail = book.pages
      ? [pageCount + (pageCount === 1 ? ' page' : ' pages'), book.languageFocus].filter(Boolean).join(' · ')
      : book.dynasty + ' · ' + book.author;
    return '<button type="button" class="read-card" data-read-action="open" data-book="' + esc(book.id) + '">' +
      '<span class="read-cover"><img src="' + esc(cover(book)) + '" alt="" loading="lazy" decoding="async">' +
      (mark ? '<span class="read-ribbon">' + esc(mark) + '</span>' : '') + '</span>' +
      '<span class="read-card-copy"><small>' + esc(detail) + '</small><strong>' + esc(book.title) + '</strong>' +
      '<span>' + esc(book.blurb) + '</span></span></button>';
  }
  function englishShelves(books) {
    const shelves = new Map((root.ReadingLibraryShelves || []).map(({id,title}) => [id, {id,title,books:[]}]));
    const other = {title:'More books', books:[]};
    for (const book of books) (shelves.get(book.shelf) || other).books.push(book);
    return [...shelves.values(), other];
  }
  function showMatches() {
    const needle = term.trim().toLocaleLowerCase();
    const books = titles();
    const shelves = en() ? englishShelves(books) : [{books}];
    let count = 0;
    host.querySelector('[data-read-catalog]').innerHTML = shelves.map((group, i) => {
      const matches = group.books.filter(book => [book.title, book.author, book.dynasty, book.blurb, book.languageFocus, group.title]
        .join(' ').toLocaleLowerCase().includes(needle));
      if (!matches.length) return '';
      count += matches.length;
      const cards = matches.map(card).join('');
      if (!en()) return cards;
      const heading = 'read-shelf-' + i;
      return '<section class="read-collection" data-read-shelf="' + esc(group.id) + '" aria-labelledby="' + heading + '">' +
        '<h2 id="' + heading + '">' + esc(group.title) + '</h2><div class="read-grid">' + cards + '</div></section>';
    }).join('');
    host.querySelector('.read-empty').hidden = count !== 0;
    const results = host.querySelector('[data-read-results]');
    if (results) results.textContent = needle ? count + (count === 1 ? ' book found.' : ' books found.') : '';
  }
  function focusTitle() { host.querySelector('[data-read-title]')?.focus({preventScroll:!en()}); }
  function shelf(focusId) {
    root.NumberForestSpeech.stop();
    current = null;
    host.innerHTML = '<div class="read-shelf-head"><div><h1 data-read-title tabindex="-1">' + shelfTitle() +
      '</h1><p>' + label('Read a picture book with Finn and Piper. Tap the pictures to hear their world.', '让墨墨和沙沙陪你看诗里的风景，听一句，跟读一句。') +
      '</p></div><input class="read-search" type="search" aria-label="' + label('Search all shelves', '搜索诗名或诗人') + '" placeholder="' +
      label('Search all shelves…', '搜诗名、诗人…') + '" value="' + esc(term) + '"></div>' +
      (en() ? '<span class="sr-only" data-read-results role="status"></span>' : '') +
      '<div data-read-catalog class="' + label('read-stacks', 'read-grid') + '"></div><p class="read-empty" hidden>' +
      label('No stories found.', '没有找到这首诗。') + ' ' + btn('clear', label('Show all books', '查看全部')) + '</p>';
    showMatches();
    const previous = focusId && [...host.querySelectorAll('[data-book]')].find(node => node.dataset.book === focusId);
    if (previous) previous.focus(); else focusTitle();
  }
  function illustration(leaf) {
    const markers = (leaf.spots || []).map((spot, i) => {
      const x = Math.max(0, Math.min(100, spot.x)), y = Math.max(0, Math.min(100, spot.y));
      return btn('spot', soundIcon, 'read-spot', 'style="--x:' + x + '%;--y:' + y + '%" data-i="' + i +
        '" title="' + esc(spot.label) + '" aria-label="' + esc(label('Listen: ', '听一听：') + spot.label) + '"');
    }).join('');
    return '<figure class="read-art"><img src="' + esc(leaf.art) + '" alt="' + esc(leaf.alt) + '" decoding="async">' + markers + '</figure>';
  }
  function portrait(id) {
    return '<img class="read-portrait" src="assets/languages/companions/' + id + '-wave.webp" alt="">';
  }
  function englishPage(leaf) {
    const last = page === current.pages.length - 1;
    return illustration(leaf) + '<div class="read-story-copy"><div class="read-speaker">' + portrait(leaf.speaker) +
      '<strong>' + names[leaf.speaker] + '</strong></div><p class="read-story-text">' + esc(leaf.text) +
      '</p>' + btn('narrate', soundIcon + ' Read to me', 'read-primary') + '</div><nav class="read-turns" aria-label="Book pages">' +
      btn('prev', '← Back', '', page ? '' : 'disabled') + '<span aria-live="polite">Page ' + (page + 1) + ' of ' + current.pages.length +
      '</span>' + btn(last ? 'finish' : 'next', last ? 'Finish book ✓' : 'Next →', 'read-next') + '</nav>';
  }
  function poetryPage() {
    const buddy = current.guide.speaker;
    return '<div class="read-poem-spread">' + illustration(current) +
      '<div class="read-verse"><div class="read-attribution">' + esc(current.dynasty + ' · ' + current.author) + '</div>' +
      '<div class="read-lines">' + current.lines.map((line,i) => btn('line', esc(line), 'read-line', 'data-i="' + i +
        '" aria-label="跟读：' + esc(line) + '"')).join('') + '</div>' + btn('narrate', soundIcon + ' 听整首', 'read-primary') +
      '</div></div><div class="read-poem-guides"><div class="read-guide">' + portrait(buddy) + '<div><h2>' + names[buddy] +
      '带你读</h2><p>' + esc(current.guide.text) + '</p>' + btn('guide', soundIcon + ' 听导读') +
      '</div></div><div class="read-discover"><h2>在诗里找一找</h2><p>' + esc(current.discovery) + '</p>' +
      btn('discover', soundIcon + ' 听问题') + '</div></div><nav class="read-turns read-poem-end" aria-label="阅读操作">' +
      '<small>轻点诗句可单独跟读</small>' + btn('finish', '读完了 ✓', 'read-next') + '</nav>';
  }
  function reader() {
    root.NumberForestSpeech.stop();
    const leaf = en() ? current.pages[page] : current;
    host.innerHTML = '<article class="read-reader"><header class="read-book-head">' + btn('back', '← ' + shelfTitle(), 'read-back') +
      '<h1 data-read-title tabindex="-1">' + esc(current.title) + '</h1></header>' +
      (en() ? englishPage(leaf) : poetryPage()) + '<div class="read-feedback" data-read-status role="status"></div></article>';
    const voices = en() ? current.pages.slice(page, page + 2).map(p => getVoice(p.speaker,p.text)) :
      [getVoice(current.guide.speaker,current.guide.text), ...current.lines.map(line => getVoice('teacher',line)),
       getVoice('teacher',current.title), getVoice('teacher',current.dynasty + '，' + current.author + '。'), getVoice(current.guide.speaker,current.discovery)];
    root.NumberForestCache?.primeAudio([...voices.filter(Boolean), ...leaf.spots.map(spot => effectPath(spot.sound))]);
    focusTitle();
  }
  function voice(speaker, text) {
    return {url:getVoice(speaker,text), channel:'reading', playbackRate:voiceRates[speaker] || 1, pauseAfterMs:520};
  }
  function play(action, i) {
    const leaf = en() ? current.pages[page] : current;
    const marker = leaf.spots[i];
    let clips;
    if (action === 'spot') clips = [{url:effectPath(marker.sound), channel:'reading-effect'}];
    else if (action === 'line') clips = [voice('teacher',current.lines[i])];
    else if (action === 'guide' || action === 'discover') clips = [voice(current.guide.speaker,action === 'guide' ? current.guide.text : current.discovery)];
    else if (en()) clips = [voice(leaf.speaker,leaf.text)];
    else clips = [current.title, current.dynasty + '，' + current.author + '。', ...current.lines].map(text => voice('teacher',text));
    const key = action + ':' + i;
    if (playback === key) { root.NumberForestSpeech.stop(); return; }
    const control = host.querySelector('[data-read-action="' + action + '"]' + (Number.isInteger(i) ? '[data-i="' + i + '"]' : ''));
    root.NumberForestSpeech.playClips(clips, { onPartStart(index) {
      if (action === 'narrate' && !en() && host) {
        for (const line of host.querySelectorAll('.read-line')) line.classList.toggle('read-aloud', Number(line.dataset.i) === index - 2);
      }
    }});
    if (!clips.every(item => item.url) || !control || host.ownerDocument.documentElement.dataset.voice === 'unavailable') return;
    playback = key;
    control.setAttribute('aria-pressed','true');
    if (action === 'spot') status(marker.label);
  }
  function onSpeech(event) {
    if (!host) return;
    if (event.detail.status === 'idle' || event.detail.status === 'unavailable') {
      playback = '';
      for (const b of host.querySelectorAll('[aria-pressed="true"]')) b.removeAttribute('aria-pressed');
      for (const line of host.querySelectorAll('.read-aloud')) line.classList.remove('read-aloud');
      status(event.detail.status === 'unavailable' ? label('Tap the sound again to retry.', '声音暂未加载，轻点可重试。') : '');
    }
  }
  function autoRead() {
    if (document.getElementById('sound-button')?.getAttribute('aria-pressed') === 'true') play('narrate');
  }
  function handle(event) {
    const node = event.target.closest('button[data-read-action]');
    if (!node || node.disabled) return;
    const action = node.dataset.readAction;
    if (action === 'retry') { loadShelf(); return; }
    if (action === 'clear') { term=''; shelf(); return; }
    if (action === 'open') {
      current = titles().find(book => book.id === node.dataset.book);
      if (!current) return;
      const saved = record(current);
      page = Number.isInteger(saved.page) && current.pages ? Math.max(0,Math.min(current.pages.length-1,saved.page)) : 0;
      reader(); autoRead();
    } else if (current) {
      if (action === 'back' || action === 'finish') {
        if (action === 'finish' && !save({finished:true,page:0})) return;
        shelf(current.id);
      } else if (action === 'prev' || action === 'next') {
        page = Math.max(0,Math.min(current.pages.length-1,page + (action === 'next' ? 1 : -1)));
        reader(); save({page}); autoRead();
      } else play(action, node.hasAttribute('data-i') ? Number(node.dataset.i) : undefined);
    }
  }
  function close() {
    if (!host) return;
    root.NumberForestSpeech.stop();
    root.removeEventListener('numberforest:speech',onSpeech);
    host.onclick = host.oninput = null;
    host = current = subject = null;
  }
  async function loadShelf() {
    const target = host;
    target.innerHTML = '<p role="status">' + label('Opening the library…', '正在打开书架…') + '</p>';
    try {
      await Promise.all([loadModule('src/reading-library-' + (en() ? 'english' : 'poetry') + '.js'),
        loadModule('assets/library/voice-map.js')]);
      if (target === host) shelf();
    } catch (_) {
      if (target === host) target.innerHTML = '<p role="alert">' + label('The library could not load.', '书架暂未加载。') +
        ' ' + btn('retry',label('Try again', '重试')) + '</p>';
    }
  }
  function mount(container, area) {
    close();
    host = container; subject = area; term = '';
    host.dataset.area = area;
    root.addEventListener('numberforest:speech',onSpeech);
    host.onclick = handle;
    host.oninput = event => { if (event.target.matches('.read-search')) { term=event.target.value; showMatches(); } };
    loadShelf();
  }
  root.ParkReadingLibrary = {mount,close};
})(globalThis);
