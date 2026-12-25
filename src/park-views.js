(function (root) {
  'use strict';

  const mapArt = 'assets/parks/preschool.webp';
  const icons = {
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
    lock: '<rect x="5.5" y="10" width="13" height="10" rx="2.5"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2.4 5-5 2.4 2.4-5z"/>',
    forest: '<path d="m9 3-5 7h3l-4 6h12l-4-6h3zM9 16v5m7-14 4 6h-2l3 5h-4"/>',
    book: '<path d="M12 6c-2-1.5-5-2-9-1v13c3.5-.9 6.5-.4 9 1.5 2.5-1.9 5.5-2.4 9-1.5V5c-4-1-7-.5-9 1Zm0 0v13"/>',
    sail: '<path d="M12.5 3v12H4L12.5 3Zm3 4 4.2 8h-4.2zM2 18h20l-3 3H5z"/>',
    trail: '<path d="M3 18h3c2.8 0 3.5-4 .5-4H6c-3 0-3-4 0-4h5m3-3 4 3-4 3"/><circle cx="20" cy="5" r="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    save: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8m-8 4h5"/>'
  };
  const avatarGroups = [
    ['森林朋友', [['🐿️','松鼠'], ['🦊','狐狸'], ['🐼','熊猫'], ['🐰','兔子'], ['🐨','考拉'], ['🦉','猫头鹰']]],
    ['海边朋友', [['🐳','小鲸'], ['🐬','海豚'], ['🐙','章鱼'], ['🐢','海龟'], ['🐧','企鹅'], ['🦦','海獭']]],
    ['自然宝藏', [['🌱','小芽'], ['🍄','蘑菇'], ['🌻','向日葵'], ['🌵','仙人掌'], ['🐞','瓢虫'], ['🦋','蝴蝶']]],
    ['天空探险', [['☀️','太阳'], ['🌙','月亮'], ['⭐','星星'], ['🌈','彩虹'], ['🪁','风筝'], ['🚀','火箭']]]
  ];

  function esc(text) {
    return String(text ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function icon(name) {
    return '<svg class="park-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
  }

  function overview() {
    const resume = '<button hidden type="button" class="park-resume" data-park-action="resume"><span class="park-resume-mark">' + icon('trail') + '</span><span><strong>继续上次</strong><small></small></span>' + icon('arrow') + '</button>';
    return '<section class="park-page park-overview" aria-labelledby="stage-title">' +
      '<div class="park-heading"><h1 id="stage-title">' + icon('compass') + '选择学习阶段</h1>' + resume + '</div>' +
      '<div class="park-gates"><button type="button" class="park-gate park-gate-open" data-park-action="enter" aria-labelledby="preschool-stage preschool-entry">' +
      '<span class="park-gate-art"><img src="' + mapArt + '" alt="" fetchpriority="high" width="1440" height="811"></span>' +
      '<span class="park-gate-info"><span><strong class="park-gate-name" id="preschool-stage">幼小衔接园</strong><span class="park-gate-meta park-subjects"><span>' + icon('forest') + '数学思维</span><span>' + icon('book') + '汉字识读</span><span>' + icon('sail') + '英语启蒙</span></span></span>' +
      '<span class="park-gate-action" id="preschool-entry">进入幼小衔接园 ' + icon('arrow') + '</span></span></button>' +
      '<button type="button" class="park-gate park-gate-open" data-park-action="primary" aria-labelledby="primary-stage primary-entry"><span class="park-gate-art"><img src="assets/english-roadmap/primary-school-map.webp" alt="" width="1536" height="1024"></span>' +
      '<span class="park-gate-info"><span><strong class="park-gate-name" id="primary-stage">小学园</strong><span class="park-gate-meta">一年级数学、语文 · 一至六年级英语</span></span>' +
      '<span class="park-gate-action" id="primary-entry">进入小学园 ' + icon('arrow') + '</span></span></button></div></section>';
  }

  const lands = [
    { id: 'math', icon: 'forest', subject: '数学思维', title: '数感森林' },
    { id: 'chinese', icon: 'book', subject: '语文', title: '汉字绿洲' },
    { id: 'english', icon: 'sail', subject: '英语', title: '字母海湾' },
    { id: 'ai', icon: 'compass', subject: 'AI 通识', title: '冰川 AI 探索' }
  ];

  function map() {
    const signs = lands.map(land =>
      '<button type="button" class="park-sign park-sign-' + land.id + '" data-park-action="' + land.id + '" aria-label="' + land.subject + ' · ' + land.title + '">' +
      '<span class="park-sign-icon">' + icon(land.icon) + '</span><span class="park-sign-copy"><small>' + land.subject + '</small><strong>' + land.title + '</strong></span>' +
      '<span class="park-sign-arrow">' + icon('arrow') + '</span></button>').join('');
    return '<section class="park-page park-map" aria-labelledby="park-map-title"><div class="park-heading"><div><p class="park-crumb">' + icon('compass') +
      '学科地图</p><h1 id="park-map-title">幼小衔接园</h1></div><button type="button" data-park-action="overview" class="park-back">' + icon('back') +
      '换个乐园</button></div><div class="park-atlas"><img class="park-atlas-art" src="' + mapArt + '" alt="" width="1440" height="811" fetchpriority="high">' + signs +
      '</div></section>';
  }

  function panelHead(title, en = false) {
    return '<div class="park-panel-top"><h2 id="park-dialog-title">' + title + '</h2><button type="button" class="park-close" data-park-action="close" aria-label="' + (en ? 'Close' : '关闭') + '">' + icon('close') + '</button></div>';
  }

  function picker(profiles, activeId, hasLegacy, en = false) {
    const rows = profiles.map(profile => {
      const current = profile.id === activeId;
      return '<button type="button" class="park-profile-row" data-profile-id="' + esc(profile.id) + '"' + (current ? ' aria-current="true"' : '') + '>' +
        '<span class="park-avatar" aria-hidden="true">' + esc(profile.avatar) + '</span><strong>' + esc(profile.name) + '</strong>' +
        (current ? '<small>' + (en ? 'Current learner' : '当前用户') + ' ' + icon('check') + '</small>' : icon('arrow')) + '</button>';
    }).join('');
    const legacy = hasLegacy && activeId ? '<button type="button" class="park-legacy" data-park-action="claim">' + icon('save') + (en ? 'Add earlier maths records' : '认领旧数学记录') + '</button>' : '';
    return '<section class="park-panel">' + panelHead(en ? 'Who is playing?' : '今天谁来玩？', en) + '<div class="park-profile-list">' + rows +
      '</div><button type="button" class="park-add-profile" data-park-action="create">' + icon('plus') + (en ? 'Add a learner' : '添加用户') + '</button>' + (activeId ? '<button type="button" class="park-legacy" data-park-action="avatar">' + (en ? 'Change my avatar' : '更换我的头像') + '</button>' : '') + legacy + '</section>';
  }

  const englishAvatarLabels = {
    森林朋友:'Forest friends', 海边朋友:'Seaside friends', 自然宝藏:'Nature treasures', 天空探险:'Sky explorers',
    松鼠:'Squirrel', 狐狸:'Fox', 熊猫:'Panda', 兔子:'Rabbit', 考拉:'Koala', 猫头鹰:'Owl',
    小鲸:'Whale', 海豚:'Dolphin', 章鱼:'Octopus', 海龟:'Turtle', 企鹅:'Penguin', 海獭:'Otter',
    小芽:'Sprout', 蘑菇:'Mushroom', 向日葵:'Sunflower', 仙人掌:'Cactus', 瓢虫:'Ladybird', 蝴蝶:'Butterfly',
    太阳:'Sun', 月亮:'Moon', 星星:'Star', 彩虹:'Rainbow', 风筝:'Kite', 火箭:'Rocket'
  };
  function avatarGrid(selected, en) {
    const label = value => en ? englishAvatarLabels[value] : value;
    return '<fieldset class="park-avatars"><legend>' + (en ? 'Choose an avatar' : '选择头像') + '</legend>' + avatarGroups.map(([title, choices]) =>
      '<div class="avatar-group"><span class="avatar-group-title">' + label(title) + '</span><div class="avatar-options">' +
      choices.map(([emoji,name]) => '<label class="park-avatar-choice" title="' + label(name) + '"><input type="radio" name="avatar" value="' +
        emoji + '" aria-label="' + label(name) + '"' + (emoji === selected ? ' checked' : '') +
        '><span aria-hidden="true">' + emoji + '</span></label>').join('') + '</div></div>').join('') + '</fieldset>';
  }
  function avatarEditor(profile, en = false) {
    return '<section class="park-panel">' + panelHead(en ? 'Choose an avatar for ' + esc(profile.name) : '给' + esc(profile.name) + '换个头像', en) +
      '<form id="avatar-form">' + avatarGrid(profile.avatar, en) + '<button class="park-submit" type="submit">' + (en ? 'Save avatar' : '保存头像') + '</button></form></section>';
  }
  function creator(hasProfiles, en = false) {
    const title = en ? (hasProfiles ? 'Add a learner' : 'Create a learner') : (hasProfiles ? '添加用户' : '创建用户');
    return '<section class="park-panel">' + panelHead(title, en) + '<form id="profile-form">' +
      '<label class="park-field-label" for="park-nickname">' + (en ? 'Nickname' : '昵称') + '</label><input id="park-nickname" name="nickname" type="text" maxlength="16" value="' + (en ? 'Little Explorer' : '小小探险家') + '" autocomplete="off" required>' +
      avatarGrid('🌱', en) + '<p class="park-local-note">' + icon('save') +
      (en ? 'Your progress stays in this browser.' : '档案和进度保存在本机浏览器。') + '</p><button class="park-submit" type="submit">' + (en ? 'Create learner' : '创建并选园') + ' ' + icon('arrow') + '</button></form></section>';
  }
  function resetConfirmation(profile) {
    return '<section class="park-panel" data-reset-owner="' + esc(profile.id) + '">' + panelHead('重置' + esc(profile.name) + '的学习进度？') +
      '<p>将清除这位孩子各学科的成绩、冰川探索记录、勋章、家长设置的课程状态和未完成的练习。头像与伙伴会保留，其他孩子的记录也会保留。</p>' +
      '<div class="park-reset-actions"><button class="text-button" data-park-action="close">保留进度</button>' +
      '<button class="text-button park-reset" data-park-action="reset-confirm">确认重置</button></div></section>';
  }
  const bookSubjects = {
    math: ['数感森林', 'Number Forest', 'forest'],
    chinese: ['汉字绿洲', 'Hanzi Oasis', 'book'],
    english: ['字母海湾', 'Letter Bay', 'sail'],
    ai: ['冰川 AI 探索', 'AI Glacier', 'compass']
  };

  function medalPicture(badge) {
    const art = badge.image ? '<img src="' + esc(badge.image) + '" alt="" width="84" height="84">' : '';
    return '<span class="book-medal-art">' + art + '<span aria-hidden="true">' + esc(badge.glyph) + '</span></span>';
  }

  function starLabel(badge,en) {
    return Number.isInteger(badge.bestStars) ? (en?'Best: ':'最高 ')+badge.bestStars+(en?' / 3 stars':' / 3 星') : '';
  }
  function badgeBook(badges, profile, filter, en) {
    const title = en ? 'My badge book' : '我的徽章册';
    const total = badges.filter(badge => badge.earned).length;
    const collected = en ? total + ' of ' + badges.length + ' collected' : '已收集 ' + total + ' / ' + badges.length + ' 枚';
    const groups = Object.entries(bookSubjects);
    const nav = [['all', en ? 'All' : '全部'], ...groups.map(([key, labels]) => [key, labels[en ? 1 : 0]])];
    const sections = groups.filter(([key]) => filter === 'all' || filter === key).map(([key, labels]) => {
      const items = badges.filter(badge => badge.subject === key);
      const cards = items.map(badge => {
        const stars=starLabel(badge,en);
        const status = (badge.earned ? (en ? 'Collected' : '已收集') : (en ? 'Locked' : '待点亮'))+(stars?' · '+stars:'');
        return '<li><button type="button" class="book-stamp" data-badge-id="' + esc(badge.id) + '" data-earned="' + badge.earned +
          '" aria-label="' + esc(badge.name) + ' · ' + status + '">' + medalPicture(badge) +
          '<span class="book-stamp-state" aria-hidden="true">' + icon(badge.earned ? 'check' : 'lock') + '</span><strong>' + esc(badge.name) + '</strong>'+(stars?'<small class="book-stars" aria-hidden="true">'+root.LessonStars.marks(badge.bestStars)+'</small>':'')+'</button></li>';
      }).join('');
      return '<section class="book-section" data-badge-subject="' + key + '"><div class="book-section-heading"><h3>' +
        icon(labels[2]) + esc(labels[en ? 1 : 0]) + '</h3><span>' + items.filter(badge => badge.earned).length +
        ' / ' + items.length + '</span></div><ul>' + cards + '</ul></section>';
    }).join('');
    const owner = profile ? '<span class="book-owner">' + esc(profile.avatar) + ' ' + esc(profile.name) + '</span>' : '';
    return '<section class="park-book" lang="' + (en ? 'en' : 'zh-CN') + '"><header class="book-cover">' +
      '<img class="book-cover-art" src="assets/badges/park/passport-cover.webp" alt="">' +
      '<div class="book-cover-copy">' + owner + '<h2 id="park-dialog-title">' + title + '</h2><p>' + collected + '</p></div>' +
      '<button type="button" class="park-close" data-park-action="close" aria-label="' + (en ? 'Close badge book' : '关闭徽章册') + '">' + icon('close') + '</button></header>' +
      '<div class="book-paper"><nav class="book-tabs" aria-label="' + (en ? 'Choose a world' : '选择园区') + '">' +
      nav.map(([id,label]) => '<button type="button" data-badge-filter="' + id + '" aria-pressed="' + (filter === id) + '">' +
        esc(label) + '</button>').join('') + '</nav><div class="book-sections" data-filter="' + filter + '">' + sections + '</div></div></section>';
  }

  function badgeDetail(badge, en) {
    const labels = bookSubjects[badge.subject];
    return '<section class="park-book book-detail" lang="' + (en ? 'en' : 'zh-CN') + '"><div class="book-detail-bar">' +
      '<button type="button" data-park-action="badge-back">' + icon('back') + (en ? 'Badge book' : '返回徽章册') +
      '</button><button type="button" class="park-close" data-park-action="close" aria-label="' + (en ? 'Close badge book' : '关闭徽章册') + '">' +
      icon('close') + '</button></div><div class="book-detail-medal" data-earned="' + badge.earned + '">' + medalPicture(badge) +
      '</div><p class="book-detail-subject">' + icon(labels[2]) + esc(labels[en ? 1 : 0]) + '</p><h2 id="park-dialog-title">' + esc(badge.name) +
      '</h2><strong class="book-detail-status">' + icon(badge.earned ? 'check' : 'lock') +
      (badge.earned ? (en ? 'Collected' : '已收集') : (en ? 'How to unlock' : '怎样点亮')) +
      '</strong>'+(starLabel(badge,en)?'<p class="book-stars">'+root.LessonStars.marks(badge.bestStars)+' · '+starLabel(badge,en)+'</p>':'')+'<p class="book-criteria">' + esc(badge.criteria) + '</p></section>';
  }

  root.ParkViews = { overview, map, picker, creator, avatarEditor, resetConfirmation, badgeBook, badgeDetail };
})(globalThis);
