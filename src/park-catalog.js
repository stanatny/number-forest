(function (root, factory) {
  'use strict';
  const catalog = factory();
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  root.ParkCatalog = catalog;
})(globalThis, function () {
  'use strict';
  const subjects = { math: '数学思维', chinese: '语文', english: '英语', ai: 'AI 人工智能通识' };
  const areas = [
    { id: 'preschool-math', subject: 'math', worldId: 'number-forest', title: '数感森林', availability: 'open' },
    { id: 'preschool-chinese', subject: 'chinese', worldId: 'hanzi-oasis', title: '汉字绿洲', availability: 'open' },
    { id: 'preschool-english', subject: 'english', worldId: 'letter-bay', title: '字母海湾', availability: 'open' },
    { id: 'preschool-glacier', subject: 'ai', worldId: 'glacier', title: '冰川 AI 探索', availability: 'open' }
  ];
  const parks = Object.freeze([
    Object.freeze({ id: 'preschool', title: '幼小衔接园', availability: 'open', areas: Object.freeze(areas.map(Object.freeze)) }),
    Object.freeze({ id: 'primary', title: '小学园', availability: 'open', areas: Object.freeze([
      Object.freeze({ id: 'primary-english', subject: 'english', worldId: 'english-harbour', title: '英语港湾', availability: 'open' }),
      Object.freeze({ id: 'primary-math', subject: 'math', worldId:'oak-workshop', title:'橡树工坊', availability:'open' }),
      Object.freeze({ id: 'primary-chinese', subject: 'chinese', worldId:'school-library', title:'校园图书馆', availability:'open' }),
      Object.freeze({ id: 'primary-ai', subject:'ai', title:subjects.ai, availability:'building' })
    ]) })
  ]);
  function normalize(text) { return String(text ?? '').normalize('NFKC').toLowerCase().trim(); }
  function validGrade(grade) { return Number.isInteger(grade) && grade >= 1 && grade <= 6; }
  function create(courses, parkDefinitions = parks) {
    const byId = new Map();
    const routes = new Map();
    const parkIds = new Set(parkDefinitions.map(p => p.id));
    if (parkIds.size !== parkDefinitions.length) throw new Error('乐园标识重复。');

    for (const course of courses) {
      if (!course || !course.id || !course.subject || byId.has(course.id)) throw new Error('课程需要唯一标识和所属学科。');
      if (course.parkIds && (!Array.isArray(course.parkIds) || course.parkIds.some(id => !parkIds.has(id)))) throw new Error('课程指向未知乐园：' + course.id);
      if (course.gradeLevels && (!Array.isArray(course.gradeLevels) || !course.gradeLevels.every(validGrade) ||
          new Set(course.gradeLevels).size !== course.gradeLevels.length)) throw new Error('适用年级应是一至六的整数，且不能重复：' + course.id);
      byId.set(course.id, course);
      routes.set(course.id, []);
    }
    for (const park of parkDefinitions) {
      for (const area of park.areas) {
        // An explicit list can reuse a registered course in any suitable area.
        // Without a list, courses opt into a park through parkIds.
        const lessons = area.lessonIds ? area.lessonIds.map(id => {
          const course = byId.get(id);
          if (!course || course.subject !== area.subject) throw new Error('区域课程缺失或学科不一致：' + id);
          return course;
        }) : courses.filter(c => c.subject === area.subject && (c.parkIds || ['preschool']).includes(park.id));
        if (park.availability !== 'open' || area.availability !== 'open') continue;
        for (const course of lessons) {
          if (course.availability && !['open', 'published'].includes(course.availability)) continue;
          if (park.id === 'primary' && !course.gradeLevels?.length) throw new Error('小学课需要标注适用年级：' + course.id);
          routes.get(course.id).push({ parkId: park.id, label: [park.title, area.title].join(' ') });
        }
      }
    }

    function list({ query = '', subject, parkId, grade } = {}) {
      const terms = normalize(query).split(/\s+/).filter(Boolean);
      const allParks = !parkId || parkId === 'all';
      const gradeFilter = parkId === 'primary' && grade !== undefined && grade !== null && grade !== '' && grade !== 'all';
      const result = [];
      for (const course of courses) {
        const available = routes.get(course.id);
        const matching = allParks ? available : available.filter(route => route.parkId === parkId);
        if (!matching.length || (subject && subject !== 'all' && course.subject !== subject)) continue;
        if (gradeFilter && !course.gradeLevels.includes(Number(grade))) continue;
        const words = normalize([course.title, course.subtitle, course.description, course.level, subjects[course.subject],
          ...(course.keywords || []), ...matching.map(route => route.label)].join(' '));
        if (!terms.every(term => words.includes(term))) continue;
        result.push({ ...course, parkIds: [...new Set(available.map(route => route.parkId))] });
      }
      return result;
    }
    return Object.freeze({ parks: parkDefinitions, list });
  }
  return Object.freeze({ parks, create });
});
