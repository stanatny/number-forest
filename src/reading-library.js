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
  const names = { fanfan: 'Finn', paopao: 'Piper', lili: 'Lili', songsong: 'Songsong', glow: 'Glow', momo: '墨墨', shasha: '沙沙' };
  const voiceRates = { fanfan: 0.84, paopao: 0.75, lili: 0.9, songsong: 0.9, glow: 0.9, momo: 0.9, shasha: 0.9 };
  const portraits = {
    lili: 'assets/companion/lili-idle.webp',
    songsong: 'assets/companion/songsong-idle.webp',
    glow: 'assets/library/art/glow.webp'
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const soundIcon = '<span class="read-sound-symbol" aria-hidden="true">♪</span>';
  let host = null, subject = null, current = null, page = 0, term = '', playback = '';
  let lantern = null;
  const en = () => subject === 'english';
  const label = (english, chinese) => en() ? english : chinese;
  const shelfTitle = () => label('Letter Bay Library', '诗词书架');
  const titles = () => (root.ReadingLibraryTitles || []).filter(book => book.subject === subject);
  const storageKey = book => 'reading.' + book.id;
  const record = book => root.ForestLearners.get(storageKey(book), {}) || {};
  const cover = book => book.art || book.pages[0].art;
  const btn = (action, text, css = '', attrs = '') => '<button type="button" data-read-action="' + action + '" class="read-btn ' + css + '" ' + attrs + '>' + text + '</button>';
  const effectPath = sound => 'assets/library/sounds/' + sound + '.mp3';
  const effects = leaf => (leaf.spots || []).map(spot => effectPath(spot.sound));
  const portraitPath = id => portraits[id] || 'assets/languages/companions/' + id + '-wave.webp';
  const getVoice = (speaker, text) => root.ReadingLibraryVoices?.[speaker]?.[text];
  const poemText = poem => [poem.title, poem.dynasty + '，' + poem.author + '。', ...poem.lines];
  function pageVoices(leaf) {
    if (!leaf.guide) return [getVoice(leaf.speaker,leaf.text)];
    return [...poemText(leaf).map(text => getVoice('teacher',text)),
      getVoice(leaf.guide.speaker,leaf.guide.text), getVoice(leaf.guide.speaker,leaf.discovery)];
  }
  function paths(id) {
    // The reader, catalogues and voice map are in the offline shell. Include
    // every spread and speaker, independently of search, bookmarks or learner.
    const files = new Set();
    for (const book of root.ReadingLibraryTitles || []) {
      if (book.id !== id && 'all-' + book.subject !== id) continue;
      files.add('assets/storybook/acorn.webp');
      files.add('assets/languages/' + (book.subject === 'english' ? 'bay' : 'oasis') + '-scene.webp');
      files.add('assets/music/' + book.subject + '.mp3');
      files.add(cover(book));
      for (const leaf of book.pages || [book]) {
        files.add(leaf.art);
        files.add(portraitPath(leaf.guide?.speaker || leaf.speaker));
        for (const clip of [...pageVoices(leaf), ...effects(leaf)]) {
          if (!clip) return []; // Never report a partial narration as downloadable.
          files.add(clip);
        }
      }
    }
    return [...files];
  }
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
    return '<div class="read-book" role="group" aria-label="' + esc(book.title) + '">' +
      '<button type="button" class="read-card" data-read-action="open" data-book="' + esc(book.id) + '">' +
      '<span class="read-cover"><img src="' + esc(cover(book)) + '" alt="" loading="lazy" decoding="async">' +
      (mark ? '<span class="read-ribbon">' + esc(mark) + '</span>' : '') + '</span>' +
      '<span class="read-card-copy"><small>' + esc(detail) + '</small><strong>' + esc(book.title) + '</strong>' +
      '<span>' + esc(book.blurb) + '</span></span></button>' +
      (root.ParkDownloads?.control('library', book.id, en()) || '') + '</div>';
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
    if (current) root.ParkDownloads?.leave();
    current = null;
    host.innerHTML = '<div class="read-shelf-head"><div><h1 data-read-title tabindex="-1">' + shelfTitle() +
      '</h1><p>' + label('Read a picture book with Finn and Piper. Tap the pictures to hear their world.', '让墨墨和沙沙陪你看诗里的风景，听一句，跟读一句。') +
      '</p></div><div class="read-shelf-tools"><input class="read-search" type="search" aria-label="' + label('Search all shelves', '搜索诗名或诗人') + '" placeholder="' +
      label('Search all shelves…', '搜诗名、诗人…') + '" value="' + esc(term) + '">' +
      (root.ParkDownloads?.control('library', 'all-' + subject, en(), label('Download library','下载书架')) || '') + '</div></div>' +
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
    return '<img class="read-portrait" src="' + esc(portraitPath(id)) + '" alt="">';
  }
  function starRows({gold, blue}, slots) {
    function row(color, count) {
      const name = color === 'gold' ? 'Gold' : 'Blue';
      const stars = '<span class="read-star">★</span>'.repeat(count);
      const empty = '<span class="read-star-space"></span>'.repeat(slots - count);
      return '<div class="read-star-row read-' + color + '"><b>' + name + '</b><b>' + count +
        '</b><span class="read-star-line" aria-hidden="true">' + stars + empty + '</span></div>';
    }
    return '<div class="read-star-rows" style="--slots:' + slots + '">' + row('gold',gold) + row('blue',blue) + '</div>';
  }
  function starFacts({gold, blue}) {
    return gold + ' + ' + blue + ' = ' + (gold + blue) + ' &nbsp;·&nbsp; ' + gold + ' − ' + blue + ' = ' + (gold - blue);
  }
  function starResult({total, extraGold}, {gold, blue}) {
    const count = gold + blue;
    const difference = gold - blue;
    if (count < total) return 'Only ' + count + ' so far. Add more to make ' + total + '.';
    if (count > total) return count + ' is too many. Take some away.';
    if (difference === 0) return 'Equal rows! Make the gold row longer.';
    if (difference < 0) return 'Blue has more. Gold should have more.';
    if (difference !== extraGold) return 'Gold has ' + difference + ' extra. Aim for ' + extraGold + ' extra.';
    return '';
  }
  function solved(puzzle) {
    return lantern.checked === true && !starResult(puzzle, lantern);
  }
  function lanternDisplay(puzzle) {
    const {total, extraGold} = puzzle;
    const {gold, blue, checked} = lantern;
    const lit = solved(puzzle);
    const message = lit ? 'The lantern glows!' : checked ? starResult(puzzle, lantern) :
      gold + blue === 0 ? 'Use + to make two rows of stars.' :
      gold + blue === 1 ? 'One star! Try making a pair.' : (gold + blue) + ' stars. Match them in pairs.';
    return '<div class="read-star-count' + (lit ? ' is-lit' : '') + '"><strong>' +
      (lit ? starFacts(lantern) : total + ' in all &nbsp;·&nbsp; ' + extraGold + ' more gold') + '</strong>' +
      starRows(lantern, total) + '</div><span class="read-star-hint">' + message + '</span>';
  }
  function lanternTask({extraGold}) {
    const controls = color => '<div class="read-star-controls read-' + color + '">' +
      btn('remove-' + color, '−', '', 'aria-label="Remove one ' + color + ' star"') +
      (color === 'gold' ? 'Gold' : 'Blue') +
      btn('add-' + color, '+', '', 'aria-label="Add one ' + color + ' star"') + '</div>';
    return '<section class="read-lantern" aria-label="Light the lantern">' +
      '<div data-lantern-display role="status" aria-atomic="true"></div>' +
      '<div class="read-star-tools">' + controls('gold') + controls('blue') + '</div>' +
      '<div class="read-star-actions"><details><summary>Hint</summary><p>Put ' + extraGold +
      ' gold stars aside. Make pairs with the rest, one gold and one blue. Now bring back the gold stars.</p></details>' +
      btn('check-stars', 'Check', 'read-primary') + '</div></section>';
  }
  const starMoves = { 'add-gold':['gold',1], 'remove-gold':['gold',-1], 'add-blue':['blue',1], 'remove-blue':['blue',-1] };
  function showStars(puzzle) {
    // Earlier editions stored a single "added" count. Preserve the page, but start the new task fresh.
    if (lantern?.page !== page || !['gold', 'blue'].every(color =>
      Number.isInteger(lantern[color]) && lantern[color] >= 0 && lantern[color] <= puzzle.total)) {
      lantern = {page, gold:0, blue:0, checked:false};
    }
    // Keep the artwork, narration and focused controls in place between taps.
    host.querySelector('[data-lantern-display]').innerHTML = lanternDisplay(puzzle);
    const button = key => host.querySelector('[data-read-action="' + key + '"]');
    const lit = solved(puzzle);
    for (const [action,[color,delta]] of Object.entries(starMoves)) {
      const next = lantern[color] + delta;
      button(action).disabled = lit || next < 0 || next > puzzle.total;
    }
    button('check-stars').disabled = lit;
    host.querySelector('.read-next').disabled = !lit;
  }
  function changeStars(action) {
    const puzzle = current.pages[page].puzzle;
    if (!puzzle || solved(puzzle)) return;
    if (action === 'check-stars') lantern = {...lantern, checked:true};
    else {
      const [color, delta] = starMoves[action];
      const count = lantern[color] + delta;
      if (count < 0 || count > puzzle.total) return;
      lantern = {...lantern, [color]:count, checked:false};
    }
    save({lantern});
    showStars(puzzle);
    if (solved(puzzle)) host.querySelector('.read-next').focus();
  }
  function englishPage(leaf) {
    const last = page === current.pages.length - 1;
    let task = '';
    if (leaf.puzzle) task = lanternTask(leaf.puzzle);
    else if (leaf.starTotal) task = '<div class="read-star-count"><strong>' + leaf.starTotal +
      ' stars in all</strong><div class="read-unlit" aria-hidden="true">' + '☆'.repeat(leaf.starTotal) + '</div></div>';
    else if (leaf.starGroups) task = '<div class="read-star-count is-lit"><strong>' + starFacts(leaf.starGroups) +
      '</strong>' + starRows(leaf.starGroups, Math.max(leaf.starGroups.gold, leaf.starGroups.blue)) + '</div>';
    return illustration(leaf) + '<div class="read-story-copy"><div class="read-speaker">' + portrait(leaf.speaker) +
      '<strong>' + names[leaf.speaker] + '</strong></div><p class="read-story-text">' + esc(leaf.text) +
      '</p>' + btn('narrate', soundIcon + ' Read to me', 'read-primary') + task + '</div><nav class="read-turns" aria-label="Book pages">' +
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
    const interactive = en() && current.pages.some(leaf => leaf.puzzle);
    const back = leaf.puzzle ? '← <span><span class="read-back-long">Letter Bay </span>Library</span>' : '← ' + shelfTitle();
    host.innerHTML = '<article class="read-reader' + (interactive ? ' read-interactive' : '') + '"><header class="read-book-head">' + btn('back', back, 'read-back') +
      '<h1 data-read-title tabindex="-1">' + esc(current.title) + '</h1></header>' +
      (en() ? englishPage(leaf) : poetryPage()) + '<div class="read-feedback" data-read-status role="status"></div></article>';
    if (leaf.puzzle) showStars(leaf.puzzle);
    const voices = en() ? current.pages.slice(page, page + 2).flatMap(pageVoices) : pageVoices(current);
    root.NumberForestCache?.primeAudio([...voices.filter(Boolean), ...effects(leaf)]);
    focusTitle();
    if (interactive) host.querySelector('.read-book-head')?.scrollIntoView({block:'start'});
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
    else clips = poemText(current).map(text => voice('teacher',text));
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
  function openBook(bookId) {
    const book = titles().find(item => item.id === bookId);
    if (!book) return false;
    current = book;
    const saved = record(book);
    lantern = saved.lantern || null;
    page = Number.isInteger(saved.page) && book.pages ? Math.max(0,Math.min(book.pages.length-1,saved.page)) : 0;
    reader(); autoRead();
    root.ParkDownloads?.focus('library', book.id, en());
    return true;
  }
  function handle(event) {
    const node = event.target.closest('button[data-read-action]');
    if (!node || node.disabled) return;
    const action = node.dataset.readAction;
    if (action === 'retry') { loadShelf(); return; }
    if (action === 'clear') { term=''; shelf(); return; }
    if (action === 'open') {
      openBook(node.dataset.book);
    } else if (current) {
      const puzzle = current.pages?.[page].puzzle;
      if (puzzle && (action === 'next' || action === 'finish') && !solved(puzzle)) return;
      if (action === 'back' || action === 'finish') {
        if (action === 'finish' && !save({finished:true,page:0,...(lantern ? {lantern:null} : {})})) return;
        shelf(current.id);
      } else if (Object.hasOwn(starMoves, action) || action === 'check-stars') {
        changeStars(action);
      } else if (action === 'prev' || action === 'next') {
        page = Math.max(0,Math.min(current.pages.length-1,page + (action === 'next' ? 1 : -1)));
        reader(); save({page}); autoRead();
      } else play(action, node.hasAttribute('data-i') ? Number(node.dataset.i) : undefined);
    }
  }
  function close() {
    if (!host) return;
    if (current) root.ParkDownloads?.leave();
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
      if (target === host && !openBook(target.dataset.entryBook)) shelf();
    } catch (_) {
      if (target === host) target.innerHTML = '<p role="alert">' + label('The library could not load.', '书架暂未加载。') +
        ' ' + btn('retry',label('Try again', '重试')) + '</p>';
    }
  }
  function mount(container, area, bookId) {
    close();
    host = container; subject = area; term = '';
    host.dataset.area = area;
    host.dataset.entryBook = bookId || '';
    root.addEventListener('numberforest:speech',onSpeech);
    host.onclick = handle;
    host.oninput = event => { if (event.target.matches('.read-search')) { term=event.target.value; showMatches(); } };
    loadShelf();
  }
  root.ParkReadingLibrary = {mount,close,paths};
})(globalThis);
