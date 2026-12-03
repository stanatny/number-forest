(function (root) {
  'use strict';

  // This is an optional demonstration, not an additional answer condition.
  // Per-task motion stamps prevent a selected answer from replaying all bags.
  var playedMoves = new WeakMap();
  var kinds = ['remainder-pack', 'remainder-quotient', 'remainder-equation', 'remainder-valid', 'remainder-grow', 'remainder-total'];

  function isReviewed(ctx) { return !!(ctx.solved || ctx.checked); }
  function stepFor(ctx) {
    var maximum = ctx.task.model.groups + 1;
    if (ctx.solved || ctx.checked) return maximum;
    var step = ctx.local && ctx.local.remainderStep;
    if (Number.isInteger(step) && step >= 0 && step <= maximum) return step;
    return 0;
  }
  function fruit(ctx, count) { return ctx.acorns(count, 'remainder-object'); }
  function group(ctx, index, count) {
    return '<div class="remainder-bag" data-remainder-group="' + index + '">' +
      '<span class="remainder-bag-label">第 ' + (index + 1) + ' 袋</span>' +
      '<div class="remainder-bag-fruit" role="img" aria-label="' + ctx.escape('这一袋装满了，有 ' + count + ' 颗松果') + '">' + fruit(ctx, count) + '</div>' +
      '<span class="remainder-bag-seal" aria-hidden="true">装满</span></div>';
  }
  function capacity(ctx) {
    var d = ctx.task.model.perGroup;
    return '<div class="remainder-capacity"><span class="remainder-capacity-number"><small>每袋装</small><strong>' + d + '</strong><small>颗</small></span>' +
      '<span class="remainder-capacity-slots" role="img" aria-label="' + ctx.escape('一个袋子有 ' + d + ' 个位置，装满才能成为一袋') + '">' +
      Array.from({ length: d }, function () { return '<i aria-hidden="true"></i>'; }).join('') + '</span><span class="remainder-capacity-copy">装满，才算一袋</span></div>';
  }
  function groupsTray(ctx, packed, given) {
    var m = ctx.task.model;
    return '<section class="remainder-packed-tray" aria-label="已经装满的袋子"><div class="remainder-tray-heading"><h3>' +
      (given ? '已经装好的袋子' : '装满一袋，放到这里') + '</h3>' +
      (given || packed > 0 ? '<span class="remainder-count-tag">' + packed + ' 袋</span>' : '') + '</div>' +
      '<div class="remainder-bags">' + (packed ? Array.from({ length: packed }, function (_, index) { return group(ctx, index, m.perGroup); }).join('') :
        '<div class="remainder-no-bags"><span class="remainder-empty-bag" aria-hidden="true"></span><span>这里还没有装满的袋子</span></div>') + '</div></section>';
  }
  function looseTray(ctx, count, complete, given) {
    var m = ctx.task.model;
    var title = given ? '另外剩下的' : complete ? '最后剩下的' : m.mode === 'grow' ? '把新来的也放在一起' : '还没有装袋的';
    var counted = isReviewed(ctx) || given || m.mode === 'quotient';
    var contents;
    function looseFruit(n) {
      if (counted) return fruit(ctx, n);
      return Array.from({ length: n }, function () {
        return '<span role="img" aria-label="一颗松果">' + fruit(ctx, 1) + '</span>';
      }).join('');
    }
    if (!complete && m.mode === 'grow' && count === m.total) {
      contents = looseFruit(m.previousTotal) + '<span class="remainder-new-fruit"><small>新来</small>' + looseFruit(m.addition || 1) + '</span>';
    } else contents = looseFruit(count);
    return '<section class="remainder-loose-tray' + (complete ? ' is-remainder' : '') + '"><div class="remainder-tray-heading"><h3>' + title + '</h3>' +
      (counted && (complete || given) ? '<span class="remainder-count-tag">' + count + ' 颗</span>' : '') + '</div>' +
      '<div class="remainder-loose-fruit" role="' + (counted ? 'img' : 'group') + '" aria-label="' + ctx.escape(counted ? (count ? title + '有 ' + count + ' 颗松果' : '没有剩下的松果') : '待装的松果，可以逐颗数') + '">' +
      (contents || '<span class="remainder-zero">' + (counted ? '<b>0</b>' : '') + '<span>空盘</span></span>') + '</div>' +
      (complete && counted ? '<p class="remainder-tray-note">' + (count ? '这些还不够装满一袋。' : '没有剩下，余数就是 0。') + '</p>' : '') + '</section>';
  }
  function trialCount(ctx) {
    var n = ctx.local && ctx.local.remainderTrial;
    return Number.isInteger(n) ? Math.min(ctx.task.model.perGroup, Math.max(0, n)) : 0;
  }
  function initialRule(ctx) {
    var n = trialCount(ctx), limit = ctx.task.model.perGroup;
    return '<div class="remainder-rule-prompt"><span class="remainder-rule-symbol" aria-hidden="true">?</span><div><h3>剩下的，还能装满一袋吗？</h3><p>看上面袋子的位置，想一想' +
      (ctx.task.model.mode === 'maximum' ? '最多能剩几颗。' : '哪一种剩法不会又装满一袋。') + '</p></div></div>' +
      '<div class="remainder-loose-tray"><h3>自己试着放松果</h3><div class="remainder-loose-fruit" role="img" aria-label="试摆了 ' + n + ' 颗">' +
      fruit(ctx, n) + '</div><div class="remainder-controls"><button class="remainder-button" type="button" data-remainder-action="remove"' + (!n ? ' disabled' : '') +
      '>取回一颗</button><button class="remainder-button remainder-button-primary" type="button" data-remainder-action="add"' + (n === limit ? ' disabled' : '') +
      '>放入一颗</button></div></div>';
  }
  function stageCopy(ctx, packed, complete) {
    var m = ctx.task.model;
    if (m.mode === 'total') return { title: '把两部分合起来', text: '装进袋子的和另外剩下的，原来都在一起。可以数一数，再用算式想一想。' };
    if (m.mode === 'valid') return { title: '摆一个可以的例子', text: '这只是其中一种分装的例子。剩下的要比每袋颗数少，才不会又装满一袋。' };
    if (m.mode === 'maximum') return { title: '再多一颗，就又能装满一袋', text: '这只是帮助思考的一个例子。余数要比每袋的颗数小，才不能再装满一袋。' };
    if (complete && !isReviewed(ctx)) return {title:'检查两只盘子',text:'自己数装满的袋子和待装的松果，再选择答案。'};
    if (complete) return { title: m.remainder ? '留下的，就是余数' : '刚好分完，余数是零', text: m.remainder ?
      '这些松果都还在这里，只是还不够装满一袋。余数不可以等于或大于每袋的颗数。' :
      '所有松果都装进了满袋里，没有剩下。余数也可以是 0。' };
    if (!packed) return { title: m.mode === 'grow' ? '新来一颗，会有什么变化？' : '先装满，再看剩下的', text: m.total < m.perGroup ?
      '这里还不够装满第一袋。可以先想一想，再点按钮一起看。' :
      '可以先自己想，也可以点“装一袋”，把每袋要的松果一起装进去。' };
    return { title: '每一袋，都要装得一样满', text: '还没装的继续留在右边。如果还够一袋，就可以接着装。' };
  }
  function discovery(ctx, complete, given) {
    if (!given && (!complete || !isReviewed(ctx))) return '';
    var m = ctx.task.model;
    var showTotal = isReviewed(ctx);
    var text = m.mode === 'total' ? m.perGroup + ' × ' + m.groups + ' + ' + m.remainder + ' = ' + (showTotal ? m.total : '?') :
      m.total + ' ÷ ' + m.perGroup + ' = ' + m.groups + ' …… ' + m.remainder;
    return '<div class="remainder-discovery' + (ctx.solved ? ' is-checked' : '') + '"><span>' +
      (ctx.solved ? '已经检查的关系' : '摆一摆的发现 · 还要检查答案') + '</span><strong>' + ctx.escape(text) + '</strong>' +
      '<small>' + (m.mode === 'total' ? '袋子里的 + 剩下的 = 原来的' : '商是装满的袋数，余数是剩下的颗数') + '</small></div>';
  }
  function render(ctx) {
    var m = ctx.task.model;
    var step = stepFor(ctx);
    var maximum = m.groups + 1;
    var given = m.mode === 'total';
    var ruleHidden = (m.mode === 'maximum' || m.mode === 'valid') && !isReviewed(ctx);
    var packed = given ? m.groups : Math.min(m.groups, step);
    var complete = given || step === maximum;
    var loose = given ? m.remainder : m.total - packed * m.perGroup;
    var copy = stageCopy(ctx, packed, complete);
    var heading = ruleHidden ? '' : '<div class="remainder-stage-copy"><h3>' + ctx.escape(copy.title) + '</h3><p>' + ctx.escape(copy.text) + '</p></div>';
    var controls = '';
    if (!ruleHidden && !given && !ctx.checked && !ctx.solved) {
      controls = '<div class="remainder-controls">';
      if (step) controls += '<button type="button" class="remainder-button remainder-button-quiet" data-remainder-action="reset">重新摆</button>';
      if (step < maximum) controls += '<button type="button" class="remainder-button remainder-button-primary" data-remainder-action="next">' +
        (packed < m.groups ? '装一袋' : '看看还够不够一袋') + ' <span aria-hidden="true">→</span></button>';
      controls += '</div>';
    }
    return '<div class="scene remainder-scene" data-remainder-mode="' + ctx.escape(m.mode) + '" data-remainder-step="' + step + '">' + capacity(ctx) +
      (ruleHidden ? initialRule(ctx) : heading + '<div class="remainder-workbench">' + groupsTray(ctx, packed, given) + looseTray(ctx, loose, complete, given) + '</div>' +
        controls + discovery(ctx, complete, given)) + '</div>';
  }
  function bind(element, ctx) {
    var m = ctx.task.model;
    var stamp = ctx.local && ctx.local.remainderMotion;
    if (Number.isInteger(stamp) && playedMoves.get(ctx.task) !== stamp) {
      playedMoves.set(ctx.task, stamp);
      if (!(typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        var moved = element.querySelector('[data-remainder-group="' + ctx.local.remainderMovedGroup + '"]');
        if (moved) moved.classList.add('remainder-just-packed');
      }
    }
    element.querySelectorAll('[data-remainder-action]').forEach(function (button) {
      button.onclick = function () {
        var action = button.dataset.remainderAction;
        var step = stepFor(ctx), next = step;
        if (action === 'add' || action === 'remove') {
          var n = Math.max(0, Math.min(m.perGroup, trialCount(ctx) + (action === 'add' ? 1 : -1)));
          ctx.explain({ remainderTrial: n });
          ctx.announce('你放了 ' + n + ' 颗，看看袋子够不够满。');
        } else if (action === 'reset') {
          ctx.update({ remainderStep: 0 });
          ctx.announce('松果放回来了，可以再摆一次。');
        } else {
          next = Math.min(m.groups + 1, step + 1);
          var patch = { remainderStep: next };
          if (next <= m.groups && next > step) {
            patch.remainderMotion = (Number.isInteger(ctx.local.remainderMotion) ? ctx.local.remainderMotion : 0) + 1;
            patch.remainderMovedGroup = next - 1;
          }
          ctx.explain(patch);
          ctx.announce(next <= m.groups ? '又装满一袋，每袋都是 ' + m.perGroup + ' 颗。' : '请数装满的袋和待装的松果，再检查你的答案。');
        }
        var control = element.querySelector('[data-remainder-action="' + action + '"]:not(:disabled)') || element.querySelector('.remainder-button:not(:disabled)');
        if (control) control.focus({ preventScroll: true });
      };
    });
  }

  kinds.forEach(function (kind) { root.NumberForestViews.register(kind, { render: render, bind: bind }); });
})(globalThis);
