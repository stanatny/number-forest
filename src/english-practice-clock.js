/* Active practice time is kept per learner, paper and section. */
(function (root, build) {
  const api = build();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EnglishPracticeClock = api;
})(globalThis, function () {
  'use strict';
  const heartbeat = 10000;
  const memory = new WeakMap();
  let serial = 0;

  function duration(ms) {
    const seconds = Math.floor(Math.max(0, ms) / 1000);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function session(root, key, now) {
    if (!now) {
      const wall = Date.now(), base = root.performance?.now();
      now = base===undefined ? Date.now : () => Math.round(wall + root.performance.now() - base);
    }
    const learners = root.ForestLearners;
    const owner = learners?.current()?.id;
    const path = 'course.english-practice-clock.v1.' + key;
    const localKey = (owner || 'guest') + '.' + path;
    const actor = root.crypto?.randomUUID?.() || String(now()) + '-' + (++serial) + '-' + Math.random();
    if (!memory.has(root)) memory.set(root, new Map());
    const cache = memory.get(root);
    let round = 1, available = true;
    const owns = () => learners?.current()?.id === owner && (!learners?.isTabOwner || learners.isTabOwner(owner));
    const fresh = n => ({round:n, phase:'away', ms:0, since:0, actor:null, first:null, timed:false});
    function read() {
      if (!owns()) return null;
      const cached = cache.get(localKey);
      if (cached?.unsaved) {available=false;return cached.value;}
      try {
        const value = owner ? learners.get(path) : JSON.parse(root.localStorage.getItem(localKey) || 'null');
        return value && Number.isInteger(value.round) && Number.isFinite(value.ms) ? value : null;
      } catch { return cached?.value || null; }
    }
    function write(value) {
      if (!owns()) return;
      try {
        if (owner) learners.set(path, value);
        else root.localStorage.setItem(localKey, JSON.stringify(value));
        available = true;
      } catch { available = false; }
      cache.set(localKey, {value, unsaved:!available});
    }
    function elapsed(s, at) {
      if (s.phase !== 'active') return s.ms;
      // Another or abruptly closed tab can contribute only through its last heartbeat.
      const delta = Math.max(0, at - s.since);
      return s.ms + (s.actor === actor ? delta : Math.min(delta, heartbeat));
    }
    function move(s, phase, at) {
      return {...s, ms:elapsed(s, at), phase, since:at, actor:phase==='active' ? actor : null};
    }
    function current() {
      const s = read();
      return s?.round===round ? s : null;
    }
    function enter(externalRound, completed=false, visible=true) {
      if (!owns()) return;
      let s = read();
      round = externalRound || s?.round || 1;
      if (s && round < s.round) return;
      if (!s || s.round < round) {
        s = {...fresh(round), first:s?.first ?? null};
        if (completed) s.phase = 'done'; // A paper submitted before timing was introduced.
        write(s);
      }
      if (completed) { finish(); return; }
      if (visible && (s.phase === 'away' || (s.phase === 'active' && s.actor!==actor))) {
        write({...move(s, 'active', now()), timed:true});
      }
    }
    function work(restartCompleted=false) {
      const s = current();
      if (!s) return;
      if (s.phase === 'done') {
        if (restartCompleted) enter(s.round+1);
      } else if (s.phase !== 'active' || s.actor!==actor) {
        write({...move(s, 'active', now()), timed:true});
      }
    }
    function stop(phase) {
      const s = current();
      if (!s || s.phase==='done' || s.phase===phase) return;
      if (phase === 'away' && (s.phase!=='active' || s.actor!==actor)) return;
      write(move(s, phase, now()));
    }
    function finish() {
      const s = current();
      if (!s || s.phase==='done') return;
      const done = move(s, 'done', now());
      if (done.round===1 && done.timed) done.first=done.ms;
      write(done);
    }
    function tick() {
      const s = current(), at = now();
      if (s?.phase==='away') {enter(round);return;}
      if (s?.phase === 'active' && s.actor===actor && at-s.since>=heartbeat) {
        write(move(s, 'active', at));
      }
    }
    function snapshot() {
      const s = current() || fresh(round);
      return {...s, ms:elapsed(s, now()), available};
    }
    return {enter,work,pause:()=>stop('paused'),review:()=>stop('review'),leave:()=>stop('away'),finish,tick,snapshot};
  }

  // Classroom pacing for a selection of tasks, expressed in minutes per item.
  function objectiveMinutes(level, items) {
    const reading = {a2:1.2,b1:1.45,b2:1.5}[level];
    const listening = {a2:1.2,b1:1.2,b2:1.35}[level];
    if (!reading || !items?.length) return null;
    const estimate = items.reduce((total, item) => total + (item.audio ? listening : reading), 0);
    return Math.ceil(Number(estimate.toFixed(2)));
  }

  const suggested = {writing:{a2:12,b1:20,b2:35},speaking:{a2:4,b1:5,b2:6}};

  function mount(root, {key, section, level, minutes, items, onPause}) {
    const doc = root.document, timer = session(root, key + '.' + section);
    const target = minutes || (section==='objective' ? objectiveMinutes(level,items) : suggested[section][level]);
    let node, clockFace, button, note, lastStatus = '', externalRound, completed = false, reviewing = false;
    function paint() {
      if (!node) return;
      const state = timer.snapshot();
      const value = state.timed ? duration(state.ms) : '—';
      if (clockFace.textContent !== value) clockFace.textContent = value;
      const done = state.phase==='done';
      node.dataset.phase = state.phase;
      const label = state.phase==='active' ? 'Pause' : 'Resume';
      button.hidden=done || (state.phase==='review' && reviewing);
      if (button.textContent!==label) button.textContent=label;
      const parts=[];
      if (done) parts.push(state.timed?'Finished':'No time recorded for this attempt.');
      else if (state.phase==='paused') parts.push(section==='speaking'?'Paused. Select Resume before you speak.':'Paused. Resume when you are ready.');
      else if (state.phase==='review') parts.push(reviewing?'Paused during review.':'Paused after review. Resume to make changes.');
      else parts.push('Pauses when you leave.');
      if (target && !done) parts.push(state.ms>=target*60000?'Suggested time reached. You can keep going.':'Suggested time: '+target+' min');
      if (state.round>1 && state.first!==null) parts.push('First attempt: '+duration(state.first));
      if (!state.available) parts.push('Time is saved on this page only.');
      const status = parts.join(' · ');
      if (status!==lastStatus) {note.textContent=status;lastStatus=status;}
    }
    function action() {
      const state=timer.snapshot();
      if (state.phase==='active') {timer.pause();onPause?.();} else timer.work();
      paint();
    }
    function attach(slot, options={}) {
      externalRound=options.round;
      completed=Boolean(options.completed);
      reviewing=Boolean(options.reviewing);
      timer.enter(externalRound, completed, !doc.hidden);
      if (slot!==node) {
        button?.removeEventListener('click',action);
        node=slot;lastStatus='';
        node.classList.add('practice-clock');
        node.setAttribute('lang','en');
        node.innerHTML='<span class="practice-clock-label">Time used</span><strong role="timer" aria-label="Time used" aria-live="off"></strong><button type="button" class="secondary"></button><small role="status"></small>';
        clockFace=node.querySelector('[role="timer"]');button=node.querySelector('button');note=node.querySelector('small');
        button.addEventListener('click',action);
      }
      paint();
    }
    function visibility() {
      if (doc.hidden)timer.leave();
      else timer.enter(externalRound,completed);
      paint();
    }
    const leave = () => {timer.leave();paint();};
    const interval = root.setInterval(()=>{if (!doc.hidden)timer.tick();paint();}, 500);
    doc.addEventListener('visibilitychange',visibility);root.addEventListener('pagehide',leave);
    return {attach, work(restart=false){timer.work(restart);completed=false;reviewing=false;paint();}, review(){reviewing=true;timer.review();paint();},
      finish(){timer.finish();completed=true;paint();}, snapshot:timer.snapshot,
      dispose(){timer.leave();root.clearInterval(interval);doc.removeEventListener('visibilitychange',visibility);root.removeEventListener('pagehide',leave);button?.removeEventListener('click',action);node=null;}};
  }
  return {duration,objectiveMinutes,session,mount};
});
