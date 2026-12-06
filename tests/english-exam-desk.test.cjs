const test = require('node:test');
const assert = require('node:assert/strict');
const { levels, html } = require('../src/english-exam-desk');
const covers = require('../src/english-covers');
const lessons = require('../src/english-roadmap');
const review = require('../src/english-writing-review');

test('every writing-paper choice opens a reviewable prompt at its advertised level', () => {
  for (const [code, level] of Object.entries(levels)) {
    for (const [label, id, index] of level.tasks) {
      const lesson = lessons.find(l => l.id === id);
      assert.equal(lesson.steps[index].examWriting, code.toUpperCase(), label);
      assert.equal(review.supports(lesson, index), true, label);
    }
    const [listen, speak] = level.oral.map(([, id, index]) => lessons.find(l => l.id === id).steps[index]);
    assert.ok(listen.audio && listen.options);
    assert.ok(speak.kind === 'speaking' || /partner/.test(speak.instruction));
  }
});

test('exam routes resolve inside the English document when hosted under a GitHub Pages project base', () => {
  const base = new URL('../', 'https://example.org/number-forest/src/english.html');
  for (const key of Object.keys(levels)) {
    const markup = html(key, covers);
    const links = [...markup.matchAll(/href="([^"]+)"/g)].map(match => new URL(match[1], base));
    const familyPlan = links.filter(url => url.pathname === '/number-forest/src/family-plans.html');
    assert.deepEqual(familyPlan.map(url=>url.hash), ['#english']);
    const internal = links.filter(url => url.origin === base.origin && !familyPlan.includes(url));
    assert.deepEqual(internal.filter(url => url.hash.startsWith('#papers')).map(url => url.hash), ['#papers/' + key]);
    assert.equal(internal.length, 4 + levels[key].tasks.length + levels[key].oral.length);
    assert.ok(internal.every(url => url.pathname === '/number-forest/src/english.html' && (url.hash.startsWith('#exam') || url.hash === '#papers/' + key)));
    const external = links.filter(url => url.origin !== base.origin);
    assert.deepEqual(external, []);
    assert.doesNotMatch(markup, /\p{Script=Han}/u);
  }
});
