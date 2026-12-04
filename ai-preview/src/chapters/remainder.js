(function (root) {
  'use strict';

  var Core = root.NumberForestCore;
  if (!Core) throw new Error('Load NumberForestCore before the remainder chapter.');

  // One finite selection per activity keeps saved seeds reproducible and lets
  // narration enumerate every reachable sentence instead of sampling a corpus.
  var ordinary = [[7, 2], [8, 3], [10, 3], [11, 4], [13, 5], [14, 4], [17, 4], [19, 5]];
  var valid = [];
  for (var divisor = 2; divisor <= 5; divisor++) {
    for (var remainder = 0; remainder < divisor; remainder++) valid.push([divisor * 2 + remainder, divisor]);
  }
  var banks = [
    [[8, 3]],
    [[12, 3]],
    [[1, 2], [2, 3], [3, 4], [4, 5]],
    ordinary,
    ordinary,
    valid,
    [[4, 2], [6, 3], [8, 4], [10, 5], [12, 3], [15, 5], [20, 4]],
    [[7, 2], [8, 3], [11, 4], [13, 5], [14, 4], [16, 5], [18, 3], [20, 5]],
    [[5, 2], [8, 3], [11, 4], [14, 5]],
    [[0, 2], [20, 3], [20, 4], [20, 5], [17, 5], [18, 4], [13, 2], [19, 3]]
  ];
  var modes = ['guide', 'exact', 'small', 'quotient', 'equation', 'valid', 'grow', 'total', 'maximum', 'mixed'];
  var kinds = ['pack', 'pack', 'pack', 'quotient', 'equation', 'valid', 'grow', 'total', 'valid', 'pack'];

  function part(text, role, label) { return { text: String(text), role: role || 'neutral', label: label || '' }; }
  function target(label) { return { target: true, role: 'result', label: label }; }
  function division(m) { return m.total + ' ÷ ' + m.perGroup + ' = ' + m.groups + ' …… ' + m.remainder; }
  function reconstruction(m) { return m.perGroup + ' × ' + m.groups + ' + ' + m.remainder + ' = ' + m.total; }

  function choices(answer, maximum, candidates, rotation) {
    var values = [answer];
    candidates.concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 19, 20]).forEach(function (value) {
      if (values.length < 4 && Number.isInteger(value) && value >= 0 && value <= maximum && !values.includes(value)) values.push(value);
    });
    var offset = rotation % values.length;
    values = values.slice(offset).concat(values.slice(0, offset));
    return values.map(function (value) { return { value: value, label: String(value) }; });
  }

  function resultExplanation(m) {
    if (m.total === 0) return '没有松果，就装不满一袋，也没有剩下。装满 0 袋，余数是 0。';
    if (m.groups === 0) return '一袋要装 ' + m.perGroup + ' 颗，现在只有 ' + m.total + ' 颗，不够装满一袋。装满 0 袋，这 ' + m.remainder + ' 颗都是剩下的，余数是 ' + m.remainder + '。';
    return '每袋装 ' + m.perGroup + ' 颗，装满 ' + m.groups + ' 袋，用了 ' + (m.perGroup * m.groups) + ' 颗。' +
      (m.remainder === 0 ? '一颗也没有剩下，余数是 0。' : '还剩 ' + m.remainder + ' 颗，不够再装满一袋，余数是 ' + m.remainder + '。');
  }

  function build(stage, variant) {
    var pair = banks[stage][variant];
    var m = {
      total: pair[0], perGroup: pair[1], groups: Math.floor(pair[0] / pair[1]), remainder: pair[0] % pair[1],
      mode: modes[stage], lessonIndex: stage, variantIndex: variant
    };
    var answer = m.remainder, maximum = 10, unit = '颗';
    var prompt, instruction, hint, explanation = resultExplanation(m);
    var title = '装满几袋，还剩几颗';
    var tokens = [part(m.total, 'a', '总颗数'), part('÷', 'operator'), part(m.perGroup, 'b', '每袋颗数'), part('=', 'operator'), part(m.groups, 'a', '装满的袋数'), part('……', 'operator', '余'), target('余数（颗）')];
    var options;
    if (m.mode === 'guide' || m.mode === 'exact' || m.mode === 'small' || m.mode === 'mixed') {
      prompt = '有 ' + m.total + ' 颗松果，每袋装 ' + m.perGroup + ' 颗。尽量装满后，还剩几颗？';
      instruction = '每次装满一袋，再看看不够装一袋的松果。剩下的颗数叫余数。';
      hint = '先一袋一袋地装。只有装满的才算一袋，最后不够一袋的就是余数；没有剩下，余数是零。';
    } else if (m.mode === 'quotient') {
      answer = m.groups; unit = '袋';
      prompt = '有 ' + m.total + ' 颗松果，每袋装 ' + m.perGroup + ' 颗，装完会剩 ' + m.remainder + ' 颗。能装满几袋？';
      instruction = '这次找装满的袋数，不是剩下的颗数。';
      hint = '先把剩下的松果放在一边，再数一数装满了几袋。';
      title = '分清袋数和余数';
      tokens = [part(m.total, 'a', '总颗数'), part('÷', 'operator'), part(m.perGroup, 'b', '每袋颗数'), part('=', 'operator'), target('装满几袋'), part('……', 'operator', '余'), part(m.remainder, 'b', '剩下的颗数')];
    } else if (m.mode === 'equation') {
      prompt = '有 ' + m.total + ' 颗松果，每袋装 ' + m.perGroup + ' 颗，已经装满 ' + m.groups + ' 袋。余数是多少？';
      instruction = '总颗数减去装进整袋的颗数，就是余数。';
      hint = '先算每袋颗数乘装满的袋数，再从总颗数里拿走这一部分。';
      title = '给除法算式补余数';
    } else if (m.mode === 'valid') {
      // The total is a derived example for explanation, not a hidden premise of
      // this rule question. Only one offered value is smaller than the divisor.
      prompt = '每袋装 ' + m.perGroup + ' 颗。下面哪个数可能是剩下的颗数？';
      instruction = '余数可以是零，但一定要比每袋的颗数少。';
      hint = '如果剩下的已经够装满一袋，就要再装一袋，不能还算作余数。';
      explanation = '每袋装 ' + m.perGroup + ' 颗，余数要小于 ' + m.perGroup + '。选项里只有 ' + m.remainder + ' 比 ' + m.perGroup + ' 小，它可以是余数。余数是零，表示没有剩下。';
      title = '余数要比每袋颗数少';
      tokens = [target('可能的余数'), part('<', 'operator', '小于'), part(m.perGroup, 'b', '每袋颗数')];
      maximum = m.perGroup + 2;
      options = [m.remainder, m.perGroup, m.perGroup + 1, m.perGroup + 2];
    } else if (m.mode === 'grow') {
      m.previousTotal = m.total - 1; m.addition = 1;
      m.previousGroups = m.groups - 1; m.previousRemainder = m.perGroup - 1;
      prompt = '原来有 ' + m.previousTotal + ' 颗松果，又来了 1 颗，每袋装 ' + m.perGroup + ' 颗。尽量装满后，还剩几颗？';
      instruction = '新来的松果先和原来剩下的放在一起，够一袋就再装一袋。';
      hint = '原来剩下的只差一颗就够一袋。再来一颗，看看能不能装满新的一袋。';
      explanation = '原来剩 ' + m.previousRemainder + ' 颗，又来 1 颗，合起来是 ' + m.perGroup + ' 颗，正好再装满一袋。现在有 ' + m.groups + ' 袋，没有剩下，余数是 0。';
      title = '多一颗，余数会变化';
    } else if (m.mode === 'total') {
      answer = m.total; maximum = 20;
      prompt = '装满了 ' + m.groups + ' 袋松果，每袋 ' + m.perGroup + ' 颗，还剩 ' + m.remainder + ' 颗。原来一共有几颗？';
      instruction = '先数整袋里的松果，再加上剩下的。';
      hint = '每袋颗数乘装满的袋数，再加余数，就是总颗数。';
      explanation = '每袋 ' + m.perGroup + ' 颗，' + m.groups + ' 袋有 ' + (m.perGroup * m.groups) + ' 颗。再加剩下的 ' + m.remainder + ' 颗，一共有 ' + m.total + ' 颗。';
      title = '整袋和剩下的合起来';
      tokens = [part(m.perGroup, 'a', '每袋颗数'), part('×', 'operator'), part(m.groups, 'b', '装满的袋数'), part('+', 'operator'), part(m.remainder, 'a', '剩下的颗数'), part('=', 'operator'), target('总颗数')];
    } else if (m.mode === 'maximum') {
      prompt = '每袋装 ' + m.perGroup + ' 颗。装满以后，最多还能剩几颗？';
      instruction = '剩下的要比一整袋少，找出可能的最大余数。';
      hint = '比一袋少一颗，还是余数；再多一颗，就能装满新的一袋。';
      explanation = '每袋装 ' + m.perGroup + ' 颗，余数必须小于 ' + m.perGroup + '。最多剩 ' + m.remainder + ' 颗；如果剩 ' + m.perGroup + ' 颗，就应该再装一袋。';
      title = '余数最多是几';
      tokens = [target('最大余数'), part('+', 'operator'), part('1', 'a', '再添一颗'), part('=', 'operator'), part(m.perGroup, 'b', '刚好一袋')];
      maximum = m.perGroup + 1;
      options = [m.remainder, m.perGroup, m.perGroup + 1, m.remainder - 1];
    }
    var candidates = options || (m.mode === 'total' ? [m.perGroup * m.groups, m.groups + m.remainder, answer - 1, answer + 1] : [m.groups, m.perGroup, answer + 1, answer - 1, 0]);
    var selection = options ? options.map(function (value) { return { value: value, label: String(value) }; }) : choices(answer, maximum, candidates, m.total + m.perGroup + stage);
    if (options) {
      var rotation = (m.perGroup + variant + stage) % selection.length;
      selection = selection.slice(rotation).concat(selection.slice(0, rotation));
    }
    return {
      kind: 'remainder-' + kinds[stage], model: m, answer: answer, maxAnswer: maximum,
      prompt: prompt, instruction: instruction, hint: hint, success: explanation,
      answerLabel: m.mode === 'quotient' ? '能装满几袋？' : m.mode === 'total' ? '原来一共有几颗？' : m.mode === 'maximum' ? '最多剩几颗？' : m.mode === 'valid' ? '哪个数可以是余数？' : '还剩几颗？',
      unit: unit, choices: selection,
      practice: { title: title, tokens: tokens, explanation: explanation },
      relations: [division(m), reconstruction(m), '0 ≤ ' + m.remainder + ' < ' + m.perGroup]
    };
  }

  var chapter = Core.registerChapter({
    id: 'remainder', title: '除法与余数', subtitle: '装满几袋、还剩几颗，认识余数',
    categoryId: 'operations', curriculumOrder: 45,
    keywords: ['余数', '有余数除法', '除法', '分装', '剩余', '整除', '商', '余数范围'],
    description: '用二十以内的松果分装，分清整袋与剩下的，理解零余数、余数范围和总数之间的关系。',
    icon: '🧺', accent: '#b97c45', level: '20 以内 · 分装与余数',
    generator: function (context) {
      var stage = context.round % 10;
      return build(stage, context.integer(0, banks[stage].length - 1));
    }
  });

  var api = Object.freeze({
    chapter: chapter,
    variantCounts: Object.freeze(banks.map(function (bank) { return bank.length; })),
    enumerateTasks: function () {
      var tasks = [];
      banks.forEach(function (bank, round) {
        bank.forEach(function (_, variant) {
          tasks.push(Core.createTask('remainder', { round: round, random: function () { return (variant + 0.5) / bank.length; } }));
        });
      });
      return tasks;
    }
  });
  root.NumberForestRemainder = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
