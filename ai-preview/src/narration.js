(function (root, factory) {
  'use strict';
  var narration = factory();
  if (typeof module === 'object' && module.exports) module.exports = narration;
  root.NumberForestNarration = narration;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Passwords are digit sequences, never cardinal numbers. These are complete
  // speech phrases except the deliberately isolated digits between them.
  var opening = '请看原密码，我们从左到右读。';
  var digits = '零一二三四五六七八九'.split('').map(function (digit) { return digit + '。'; });
  var rules = Object.freeze({
    '2,-1': '每一位原来的数字，如果是奇数，就加二；如果是偶数，就减一。新密码是什么？',
    '1,-2': '每一位原来的数字，如果是奇数，就加一；如果是偶数，就减二。新密码是什么？',
    '-1,2': '每一位原来的数字，如果是奇数，就减一；如果是偶数，就加二。新密码是什么？',
    '-2,1': '每一位原来的数字，如果是奇数，就减二；如果是偶数，就加一。新密码是什么？'
  });
  function text(value) { return typeof value === 'string' && value.trim() ? [value] : []; }
  function password(task) {
    var model = task && task.model;
    if (!model || typeof model.originalCode !== 'string' || !/^\d{4,5}$/.test(model.originalCode) ||
        !Number.isInteger(model.oddDelta) || !Number.isInteger(model.evenDelta)) return null;
    var rule = rules[model.oddDelta + ',' + model.evenDelta];
    if (!rule || (task.codeLength !== undefined && task.codeLength !== model.originalCode.length)) return null;
    var original = model.originalCode.split('').map(Number);
    if (!original.every(function (digit) {
      var changed = digit + (digit % 2 ? model.oddDelta : model.evenDelta);
      return changed >= 0 && changed <= 9;
    })) return null;
    // If a caller supplies both representations, reject disagreement instead of
    // silently narrating a different problem from the visible digit cards.
    if (model.digits !== undefined && (!Array.isArray(model.digits) || model.digits.length !== original.length ||
        !model.digits.every(function (digit, index) { return digit === original[index]; }))) return null;
    return { original: original, rule: rule };
  }
  function question(task) {
    if (!task || typeof task !== 'object') return [];
    if (task.kind !== 'parity-code') return text(task.prompt);
    var code = password(task);
    return code ? [opening].concat(code.original.map(function (digit) { return digits[digit]; }), [code.rule]) : [];
  }
  function field(task, name) {
    if (!task || typeof task !== 'object' || (task.kind === 'parity-code' && !password(task))) return [];
    return text(task[name]);
  }
  return Object.freeze({
    question: question,
    hint: function (task) { return field(task, 'hint'); },
    instruction: function (task) { return field(task, 'instruction'); }
  });
});
