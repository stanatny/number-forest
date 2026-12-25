/* Teaching order across the original lessons and the three preschool series. */
(function (root) {
  'use strict';
  const series = (prefix, ...numbers) => numbers.map(n => 'pre-' + prefix + '-' + String(n).padStart(2, '0'));
  const zh = (...numbers) => series('zh', ...numbers);
  const en = (...numbers) => series('en', ...numbers);
  const ma = (...numbers) => series('ma', ...numbers);
  const paths = {
    ai: [
      ['认识 AI', ['ai-13','ai-14','ai-15']],
      ['表达与协作', ['ai-16','ai-17','ai-18']],
      ['一起做，也核验', ['ai-19','ai-20','ai-21']],
      ['创造与探索', ['ai-22','ai-23','ai-24']]
    ],
    chinese: [
      ['看图识字，听音组词', ['hanzi-sun-moon', 'hanzi-living-words']],
      ['从一幅图读到一句话', ['hanzi-seed-story', ...zh(1, 2, 3, 4)]],
      ['读懂身边的文字', zh(5, 6, 7, 8)],
      ['按顺序讲一个故事', zh(9, 10, 11, 12)],
      ['从故事里找到原因', zh(13, 14, 15, 16)],
      ['找信息，比一比', zh(17, 18, 19, 20)],
      ['自己读一本新书', zh(21, 22, 23, 24)]
    ],
    english: [
      ['Meet the letters', ['alphabet-signs', 'alphabet-a-d']],
      ['First words and actions', ['harbor-first-words', ...en(1, 2, 3, 4, 5)]],
      ['Listen and find', en(7, 8, 9, 10, 6)],
      ['Follow two steps', en(11, 12)],
      ['From sounds to print', en(17, 18)],
      ['Tell a picture story', en(13, 14, 15, 16)],
      ['Read, talk and solve', en(19, 20, 21, 22, 23, 24)]
    ],
    math: [
      ['从分合到二十以内加减', ['bonds', 'arithmetic', ...ma(2)]],
      ['用实物认识形状、长度和时间', [...ma(5, 6), 'clock', ...ma(7)]],
      ['用图表和数位解决问题', [...ma(1, 3, 4, 8)]],
      ['从一组组实物到九九乘法表', ['groups', ...ma(9, 10, 11, 12, 13, 14, 15, 16)]],
      ['平均分、余数与两步应用', ['sharing', ...ma(17), 'remainder', ...ma(18, 19, 20)]],
      ['找规律，讲推理', ['parity', ...ma(21, 22, 23, 24)]],
      ['兴趣拓展 · 小数与负数', ['decimal', 'negative', 'negative-operations']]
    ]
  };
  // Keep the old ids searchable and resumable. A finished core path never
  // auto-enrols a child in the optional extensions (e.g. multiplication).
  const stagesBySubject = new Map();
  for (const course of root.BridgeCourses || []) {
    if (!stagesBySubject.has(course.subject)) stagesBySubject.set(course.subject, new Map());
    const stages = stagesBySubject.get(course.subject);
    if (!stages.has(course.topic)) stages.set(course.topic, []);
    stages.get(course.topic).push(course.id);
  }
  for (const [subject, stages] of stagesBySubject) paths[subject].unshift(...stages);
  const ranks = Object.fromEntries(Object.entries(paths).map(([subject, stages]) =>
    [subject, new Map(stages.flatMap(([, ids]) => ids).map((id, index) => [id, index + 1]))]));
  const position = (subject, id) => ranks[subject]?.get(id);
  function sort(subject, rows) {
    return rows.slice().sort((a, b) => (position(subject, a.id) ?? Infinity) - (position(subject, b.id) ?? Infinity));
  }
  function stages(subject, groups) {
    const remaining = new Map(groups.flatMap(group => group.chapters.map(course => [course.id, course])));
    const result = [];
    for (const [index, [title, ids]] of (paths[subject] || []).entries()) {
      const chapters = ids.filter(id => remaining.has(id)).map(id => remaining.get(id));
      if (!chapters.length) continue;
      chapters.forEach(course => remaining.delete(course.id));
      result.push({category:{id:subject + '-stage-' + (index + 1), title, mark:String(index + 1)}, chapters});
    }
    // A newly registered lesson is visible under its original topic until a stage is assigned.
    for (const group of groups) {
      const chapters = group.chapters.filter(course => remaining.has(course.id));
      if (chapters.length) result.push({category:group.category, chapters});
    }
    return result;
  }
  function first(subject, include = () => true) {
    for (const id of ranks[subject]?.keys() || []) {
      if (stagesBySubject.has(subject) && !id.startsWith('bridge-')) break;
      if (include(id)) return id;
    }
  }
  // Primary routes are kept separate from the preschool sequence and its saved ranks.
  const primary = (subject,term) => (root.PrimaryFoundations?.list(subject,term) || []).slice().sort((a,b)=>a.term-b.term||a.order-b.order);
  root.ParkLearningPaths = Object.freeze({position, sort, stages, first, primary});
})(globalThis);
