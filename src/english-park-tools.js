/* A classroom visit can open the park's existing tools and return to its own desk. */
(function (root) {
  'use strict';
  const menu=document.getElementById('english-tools');
  const pendingKey='number-forest:english-tool-return';
  const destinations=['badges','search','parent','profiles'];
  const validRoute=hash=>typeof hash==='string' &&
    /^(?:|#(?:primary|preschool|(?:term|mock)\/[1-6]\/[12]|transfer\/[1-6]\/[12](?:\/[ab](?:\/write)?)?|papers\/(?:a2|b1|b2)(?:\/[1-3](?:\/(?:speaking|previous|writing(?:\/(?:message|pictures|email|essay|article|review|story|letter))?))?)?|writing|exams(?:\/(?:a2|b1|b2))?|exam-task\/(?:a2|b1|b2)\/[a-z0-9-]{1,100}\/\d{1,2}|guide\/(?:primary|preschool)|(?:lesson|complete|writing)\/[a-z0-9-]{1,100}))$/.test(hash);
  function stored() {
    try { return JSON.parse(root.sessionStorage.getItem(pendingKey)); } catch { return null; }
  }
  function currentProfile() {
    try { return root.ForestLearners.current(); } catch { return null; }
  }
  function owner() { return currentProfile()?.id || ''; }
  function incoming() {
    const match=/^#english-tool\/(badges|search|parent|profiles)\/([a-z0-9-]{1,90})(?:\?(.*))?$/.exec(location.hash);
    if (!match) return null;
    const saved=stored();
    const same=saved && saved.token===match[2] && saved.owner===owner() && validRoute(saved.route);
    const from=new URLSearchParams(match[3]).get('from');
    return {name:match[1], saved:same ? saved : null, route:same?saved.route:validRoute(from)?from:'#primary'};
  }
  function finish(visit) {
    const saved=visit?.saved;
    if (saved && saved.owner===owner() && history.length===saved.depth+1) {
      history.back();
    } else {
      const back=new URL('src/english.html',document.baseURI);
      back.hash=visit?.route ?? '#primary';
      location.replace(back.href);
    }
  }
  function forget() {
    try { root.sessionStorage.removeItem(pendingKey); } catch {}
  }
  function refresh() {
    if (!menu) return;
    const en=document.documentElement.lang==='en';
    const labels={
      badges:['徽章册','Badge book'],tools:['工具','Tools'],search:['全站找课','Find a lesson'],parent:['家长小记','Grown-ups']
    };
    const header=document.getElementById('english-park-actions');
    for (const node of header.querySelectorAll('[data-copy]')) node.textContent=labels[node.dataset.copy][en?1:0];
    const music=root.NumberForestAudio.isEnabled(), auto=root.EnglishNarration.autoReadEnabled();
    const prefs=[['music',music,'音乐','Music'],['auto-read',auto,'自动读题','Auto-read']];
    for (const [key,enabled,zh,label] of prefs) {
      const button=header.querySelector('[data-english-tool="'+key+'"]');
      button.textContent=en ? label+' '+(enabled?'on':'off') : zh+'：'+(enabled?'开':'关');
      button.setAttribute('aria-pressed',String(enabled));
    }
    const profile=currentProfile();
    header.querySelector('[data-english-tool="profiles"]').textContent=profile
      ? profile.avatar+' '+profile.name+(en?' · Switch learner':' · 切换用户')
      : (en?'Create learner':'创建用户');
    document.querySelector('.switch-park').textContent=en?'Switch parks':'换个乐园';
    root.NumberForestAudio.setTheme(en?'english':'park');
  }
  root.EnglishParkTools=Object.freeze({incoming,finish,forget,refresh});
  if (!menu) return;

  function open(tool) {
    const token=root.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const details={tool};
    if (!root.dispatchEvent(new CustomEvent('english:before-park-tool',{cancelable:true,detail:details}))) return;
    root.EnglishNarration?.stop();
    const visit={token,depth:history.length,owner:owner(),route:validRoute(location.hash)?location.hash:'#primary'};
    try { sessionStorage.setItem(pendingKey,JSON.stringify(visit)); } catch {}
    const destination=new URL('src/open.html',document.baseURI);
    destination.hash='english-tool/'+tool+'/'+token+'?'+new URLSearchParams({from:visit.route});
    location.assign(destination.href);
  }
  document.getElementById('english-park-actions').addEventListener('click',event=>{
    const button=event.target.closest('[data-english-tool]');
    if (!button) return;
    const tool=button.dataset.englishTool;
    if (tool==='music') root.NumberForestAudio.setEnabled(!root.NumberForestAudio.isEnabled());
    else if (tool==='auto-read') root.EnglishNarration.setAutoRead(!root.EnglishNarration.autoReadEnabled());
    else if (destinations.includes(tool)) {
      menu.open=false;
      open(tool);
    }
    refresh();
  });
  document.addEventListener('click',event=>{ if (!menu.contains(event.target)) menu.open=false; });
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && menu.open) { menu.open=false;menu.querySelector('summary').focus(); }
  });
  for (const type of ['numberforest:music','numberforest:autoread','pageshow']) root.addEventListener(type,refresh);
})(window);
