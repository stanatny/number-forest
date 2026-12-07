/* A learner is local to this browser tab; the shared last-used pointer is only
 * read when a tab opens. Data keys belong to one learner and one feature. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.ForestLearners = factory(() => root.localStorage, () => root.sessionStorage);
})(globalThis, function (storage, tabStorage) {
  'use strict';
  const prefix = 'learning-parks-v1:';
  const profiles = prefix + 'profile:';
  const data = prefix + 'data:';
  const last = prefix + 'last-user';
  const claim = prefix + 'legacy-claim';
  const observed = new Map();
  const markIndexes = new Map();
  let activeId;
  let boundReset;
  function newId() {
    return globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  }
  function isProgress(key) {
    return key.startsWith('course.') || key.startsWith('reading.') || key.startsWith('parent-mark.') ||
      key.startsWith('math.lesson.') || key === 'math.legacy' || key === 'math.reset';
  }
  function mathMarkPrefix(reset) { return 'parent-mark.math.' + (reset?.id || 'initial') + ':'; }
  function parentMarkKey(subject, id) {
    return subject === 'math' ? mathMarkPrefix(get('math.reset')) + id : 'parent-mark.' + subject + '.' + id;
  }
  function invalidateParentMarks(changedKey) {
    for (const path of markIndexes.keys()) {
      if (!changedKey || changedKey.startsWith(path)) markIndexes.delete(path);
    }
  }
  function markIndex(path, forceRead) {
    const size = storage().length;
    const cached = markIndexes.get(path);
    if (!forceRead && cached?.size === size) return cached;
    const entries = new Map();
    const batches = keys(path).sort();
    for (const key of batches) {
      for (const [id, value] of Object.entries(read(key, {}))) entries.set(id, value);
    }
    const lastBatch = batches.at(-1);
    const revision = lastBatch ? Number(lastBatch.slice(path.length, path.length + 12)) : 0;
    const index = {entries, revision, size};
    markIndexes.set(path, index);
    return index;
  }
  function parentMark(subject, id) {
    const batchPath = storageKey(parentMarkKey(subject, '@batch.'));
    const {entries} = markIndex(batchPath, false);
    // An explicit null in a batch restores automatic status, including for an old boolean mark.
    return entries.has(id) ? entries.get(id) : get(parentMarkKey(subject, id));
  }
  function saveParentMarks(subject, makeChanges) {
    const prefix = parentMarkKey(subject, '@batch.');
    const path = storageKey(prefix);
    const changes = makeChanges();
    const {revision} = markIndex(path, true);
    // Each window appends its own atomic batch. Simultaneous changes to different
    // lessons coexist; a deterministic tie-break resolves changes to the same lesson.
    const key = prefix + String(revision + 1).padStart(12, '0') + '.' + newId();
    if (parentMarkKey(subject, '@batch.') !== prefix) throw new Error('这个用户的数学进度刚刚重置，请重试。');
    set(key, changes);
    markIndexes.delete(path);
    return storageKey(key);
  }
  function resetKey(id) { return prefix + 'reset:' + id; }
  function generationPrefix(id, reset) {
    return reset ? prefix + 'rounds:' + id + ':' + reset.id + ':' : data + id + ':';
  }
  function epoch(id) {
    if (boundReset === undefined) boundReset = read(resetKey(id), null);
    return boundReset;
  }
  function acceptReset() { boundReset = undefined; observed.clear(); markIndexes.clear(); }

  function read(key, fallback) {
    const raw = storage().getItem(key);
    if (raw === null) return fallback;
    try { return JSON.parse(raw); }
    catch (_) { throw new Error('本地档案数据无法读取，原记录已保留。'); }
  }
  function keys(start) {
    const store = storage();
    const matches = [];
    for (let i = 0; i < store.length; i++) {
      const item = store.key(i);
      if (item && item.startsWith(start)) matches.push(item);
    }
    return matches;
  }
  function validate(profile) {
    if (!profile || typeof profile.id !== 'string' || !/^[a-z\d-]{8,80}$/i.test(profile.id) || typeof profile.name !== 'string' ||
        !profile.name.trim() || profile.name.length > 60 || typeof profile.avatar !== 'string' ||
        !profile.avatar || profile.avatar.length > 48 || !Number.isFinite(profile.createdAt)) throw new Error('这份本地用户资料格式不正确。');
    return profile;
  }
  function list() {
    return keys(profiles).map(key => validate(read(key, null))).sort((a, b) => a.createdAt - b.createdAt);
  }
  function current() {
    if (activeId === undefined) {
      let tabId;
      try { tabId=tabStorage?.().getItem(last); } catch {}
      activeId=tabId && read(profiles+tabId, null) ? tabId : read(last, null);
      if (activeId) rememberTab(activeId);
    }
    if (!activeId) return null;
    const p = read(profiles + activeId, null);
    return p ? validate(p) : null;
  }
  // A browser may restore a suspended document after another page in this tab switched children.
  function isTabOwner(id) {
    try {
      const saved=tabStorage?.().getItem(last);
      return !saved || saved===id;
    } catch { return true; }
  }
  function rememberTab(id) {
    try { tabStorage?.().setItem(last, id); } catch { /* The current document still owns its learner. */ }
  }
  function select(id) {
    const p = read(profiles + id, null);
    if (!p || validate(p).id !== id) throw new Error('请选择这台设备上的用户。');
    storage().setItem(last, JSON.stringify(id));
    activeId = id;
    rememberTab(id);
    acceptReset();
    return p;
  }
  function create(name, avatar) {
    const profile = validate({ id: newId(),
      name: String(name || '').trim(), avatar: String(avatar || ''), createdAt: Date.now() });
    const store = storage();
    store.setItem(profiles + profile.id, JSON.stringify(profile));
    try { return select(profile.id); }
    catch (err) { store.removeItem(profiles + profile.id); throw err; }
  }
  function storageKey(key) {
    const p = current();
    if (!p) throw new Error('请先选择用户，再开始练习。');
    if (typeof key !== 'string' || !key || key.length > 180) throw new Error('学习记录标识无效。');
    return (isProgress(key) ? generationPrefix(p.id, epoch(p.id)) : data + p.id + ':') + key;
  }
  function get(key, fallback = null) {
    const k = storageKey(key);
    const raw = storage().getItem(k);
    observed.set(k, raw);
    if (raw === null) {
      if (key === 'math.legacy' && !epoch(activeId)?.skipLegacy) {
        const prior = read(claim, null);
        if (prior?.owner === activeId) return prior.snapshot;
      }
      return fallback;
    }
    try { return JSON.parse(raw); }
    catch (_) { throw new Error('本地练习记录无法读取，原记录已保留。'); }
  }
  function write(key, raw) {
    const k = storageKey(key);
    const store = storage();
    if (isProgress(key) && (read(resetKey(activeId), null)?.id || null) !== (epoch(activeId)?.id || null)) {
      throw new Error('这个用户的进度刚刚重置，请重新进入课程。');
    }
    const before = store.getItem(k);
    if (before === raw) { observed.set(k, raw); return; }
    if (observed.has(k) && observed.get(k) !== before) throw new Error('另一页已更新这份记录。请先在当前页面刷新，重新读取进度。');
    if (raw === null) store.removeItem(k);
    else store.setItem(k, raw);
    observed.set(k, raw);
    if (key === 'math.reset') {
      // The new mathematics generation already hides its predecessor's marks.
      // Remove just the retired generation so a backup stays compact.
      try {
        const prior = mathMarkPrefix(JSON.parse(before));
        if (prior !== mathMarkPrefix(JSON.parse(raw))) {
          for (const retired of keys(storageKey(prior))) store.removeItem(retired);
        }
      } catch (_) { /* A cleanup failure does not undo the reset. */ }
    }
  }
  function set(key, value) {
    const raw = JSON.stringify(value);
    if (raw === undefined) throw new Error('无法保存空的学习记录。');
    write(key, raw);
  }
  function remove(key) { write(key, null); }
  function setAvatar(avatar) {
    const p = current();
    if (!p) throw new Error('请先选择用户。');
    const updated = validate({...p, avatar});
    storage().setItem(profiles + p.id, JSON.stringify(updated));
    return updated;
  }
  function resetProgress() {
    const p = current();
    if (!p) throw new Error('请选择要重置的用户。');
    const previous = read(resetKey(p.id), null);
    const oldPath = generationPrefix(p.id, previous);
    const oldKeys = keys(oldPath).filter(k => isProgress(k.slice(oldPath.length)));
    const reset = {id:newId(), skipLegacy:read(claim, null)?.owner === p.id};
    // A single pointer write publishes the reset for every course at once.
    storage().setItem(resetKey(p.id), JSON.stringify(reset));
    acceptReset();
    for (const k of oldKeys) {
      try { storage().removeItem(k); } catch (_) { /* Retired generation is already hidden. */ }
    }
  }
  function legacySnapshot() {
    const records = read('number-forest-progress-v1', {});
    const session = read('number-forest-session-v1', null);
    if (!records || typeof records !== 'object' || Array.isArray(records)) throw new Error('旧版数学记录无法识别，原数据已保留。');
    if (!Object.keys(records).length && !session) return null;
    return { records, session, companion: storage().getItem('number-forest-companion-v1') };
  }
  function hasLegacy() {
    if (storage().getItem(claim) !== null) return false;
    // Discovery must keep the profile picker available even if a legacy file
    // is damaged. Claiming performs the full parse and reports the error.
    const progress = storage().getItem('number-forest-progress-v1');
    const session = storage().getItem('number-forest-session-v1');
    return Boolean((progress && progress !== '{}') || (session && session !== 'null'));
  }
  function claimLegacy() {
    const p = current();
    if (!p) throw new Error('请先选择领取旧数学记录的用户。');
    const prior = read(claim, null);
    if (prior) return prior.owner === p.id;
    const snapshot = legacySnapshot();
    if (!snapshot) return false;
    storage().setItem(claim, JSON.stringify({ owner: p.id, snapshot }));
    return true;
  }
  function snapshot(learner) {
    if (!learner) throw new Error('请先选择要导出的用户。');
    const start = data + learner.id + ':';
    const reset = read(resetKey(learner.id), null);
    const entries = keys(start).filter(k => !reset || !isProgress(k.slice(start.length))).map(k => [k.slice(start.length), read(k, null)]);
    if (reset) {
      const path = generationPrefix(learner.id, reset);
      for (const k of keys(path)) entries.push([k.slice(path.length), read(k, null)]);
    }
    if (!reset?.skipLegacy && !entries.some(([k]) => k === 'math.legacy')) {
      const legacy = read(claim, null);
      if (legacy?.owner === learner.id) entries.push(['math.legacy', legacy.snapshot]);
    }
    return { format: 'learning-parks-learner', version: 1, learner, entries };
  }
  function exportBackup() { return snapshot(current()); }
  function importBackup(backup) {
    if (backup?.format !== 'learning-parks-learner' || backup.version !== 1 || !Array.isArray(backup.entries)) throw new Error('请选择学习乐园导出的用户备份。');
    const p = validate(backup.learner);
    const start = data + p.id + ':';
    const values = new Map();
    for (const pair of backup.entries) {
      if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' || !pair[0] || pair[0].length > 180 || values.has(pair[0])) throw new Error('备份中的记录格式不正确。');
      values.set(pair[0], JSON.stringify(pair[1]));
    }
    const store = storage();
    const existing = read(profiles + p.id, null);
    if (existing) {
      const saved = snapshot(validate(existing));
      const equal = JSON.stringify(saved.learner) === JSON.stringify(p) && saved.entries.length === values.size &&
        saved.entries.every(([k, value]) => values.get(k) === JSON.stringify(value));
      if (!equal) throw new Error('这份用户档案在本机已有不同进度，原记录已保留。');
      return select(p.id);
    }
    const written = [];
    try {
      for (const [k, value] of values) {
        store.setItem(start + k, value);
        written.push(start + k);
      }
      store.setItem(profiles + p.id, JSON.stringify(p));
      written.push(profiles + p.id);
      return select(p.id);
    } catch (err) {
      for (const key of written) store.removeItem(key);
      throw err;
    }
  }
  return Object.freeze({ list, current, isTabOwner, create, select, get, set, remove, setAvatar, resetKey, resetProgress, acceptReset, storageKey,
    parentMarkKey, parentMark, saveParentMarks, invalidateParentMarks, hasLegacy, claimLegacy, exportBackup, importBackup });
});
