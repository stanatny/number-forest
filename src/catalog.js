(function (root, factory) {
  'use strict';
  var catalog = factory();
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  root.NumberForestCatalog = catalog;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var registry = new Map();
  var other = Object.freeze({ id: 'other', title: '更多知识点', description: '继续探索新的数学发现', mark: '✦', order: Infinity });
  function registerCategory(definition) {
    if (!definition || typeof definition.id !== 'string' || !definition.id.trim() ||
        typeof definition.title !== 'string' || !definition.title.trim()) {
      throw new TypeError('A category needs a nonempty id and title.');
    }
    var id = definition.id.trim();
    if (id === 'all' || id === 'other') throw new RangeError('Reserved category id: ' + id);
    if (registry.has(id)) throw new Error('Category already registered: ' + id);
    ['description', 'mark'].forEach(function (field) {
      if (definition[field] !== undefined && typeof definition[field] !== 'string') throw new TypeError('Category ' + field + ' must be a string.');
    });
    if (definition.order !== undefined && (typeof definition.order !== 'number' || !Number.isFinite(definition.order))) {
      throw new TypeError('Category order must be a finite number.');
    }
    var category = Object.freeze({
      id: id, title: definition.title.trim(), description: definition.description || '',
      mark: definition.mark || '', order: definition.order === undefined ? 100 : definition.order
    });
    registry.set(id, category);
    return category;
  }
  function categoryOf(chapter) { return registry.get(chapter.categoryId) || other; }
  function normalize(value) { return String(value).normalize('NFKC').toLowerCase(); }
  function searchable(chapter) {
    var text = ['title', 'subtitle', 'description', 'level'].map(function (field) {
      return typeof chapter[field] === 'string' ? chapter[field] : '';
    });
    if (registry.has(chapter.categoryId)) text.push(registry.get(chapter.categoryId).title);
    if (Array.isArray(chapter.keywords)) text = text.concat(chapter.keywords.filter(function (word) { return typeof word === 'string'; }));
    return normalize(text.join(' '));
  }
  function validate(chapters) {
    if (!Array.isArray(chapters) || !Array.from(chapters).every(function (chapter) {
      return chapter && typeof chapter.id === 'string' && chapter.id.trim();
    })) throw new TypeError('A catalog needs an array of chapter metadata.');
  }
  function select(chapters, options) {
    validate(chapters);
    options = options || {};
    var categoryId = options.categoryId === undefined ? 'all' : options.categoryId;
    var query = options.query === undefined ? '' : options.query;
    if (typeof categoryId !== 'string' || typeof query !== 'string') throw new TypeError('Catalog categoryId and query must be strings.');
    var terms = normalize(query).trim().split(/\s+/).filter(Boolean);
    return chapters.map(function (chapter, index) { return { chapter: chapter, index: index }; }).filter(function (entry) {
      var chapter = entry.chapter;
      if (categoryId !== 'all' && categoryOf(chapter).id !== categoryId) return false;
      var text = searchable(chapter);
      return terms.every(function (term) { return text.includes(term); });
    }).sort(function (left, right) {
      var a = Number.isFinite(left.chapter.curriculumOrder) ? left.chapter.curriculumOrder : Infinity;
      var b = Number.isFinite(right.chapter.curriculumOrder) ? right.chapter.curriculumOrder : Infinity;
      return a === b ? left.index - right.index : a - b;
    }).map(function (entry) { return entry.chapter; });
  }
  function groups(chapters, options) {
    var grouped = new Map();
    select(chapters, options).forEach(function (chapter) {
      var category = categoryOf(chapter);
      if (!grouped.has(category.id)) grouped.set(category.id, { category: category, chapters: [] });
      grouped.get(category.id).chapters.push(chapter);
    });
    var order = Array.from(registry.keys()).concat('other');
    return Array.from(grouped.values()).sort(function (left, right) {
      var a = left.category, b = right.category;
      return a.order === b.order ? order.indexOf(a.id) - order.indexOf(b.id) : a.order - b.order;
    }).map(function (group) {
      return { category: Object.freeze(Object.assign({}, group.category, { count: group.chapters.length })), chapters: group.chapters };
    });
  }
  function categories(chapters) { return groups(chapters).map(function (group) { return group.category; }); }

  [
    { id: 'number', title: '数与数量', description: '分合、比较、小数与负数', mark: '123', order: 10 },
    { id: 'operations', title: '运算与关系', description: '加减乘除，发现数量关系', mark: '＋−', order: 20 },
    { id: 'life', title: '时间与生活', description: '认识时钟，理解时间变化', mark: '◷', order: 30 },
    { id: 'reasoning', title: '规律与推理', description: '发现奇偶规律，按规则推理', mark: '✦', order: 40 }
  ].forEach(registerCategory);

  return Object.freeze({ registerCategory: registerCategory, categories: categories, select: select, groups: groups });
});
