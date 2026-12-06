const test = require('node:test');
const assert = require('node:assert/strict');
const reading = require('../src/english-practice-reading');

const format = {
  a2: {
    counts: [2, 2, 2, 2, 2],
    choiceCounts: [3, 3, 3, 3, 0],
    sameOptions: [2], numberedGaps: [4, 5], independent: 1
  },
  b1: {
    counts: [1, 2, 2, 2, 2, 2],
    choiceCounts: [3, 5, 4, 5, 4, 0],
    sameOptions: [2, 4], numberedGaps: [4, 5, 6], independent: 1
  },
  b2: {
    counts: [2, 2, 2, 1, 2, 2, 2],
    choiceCounts: [4, 0, 0, 0, 4, 3, 4],
    sameOptions: [6, 7], numberedGaps: [1, 2, 3, 6], independent: 4
  }
};

for (const [level, spec] of Object.entries(format)) {
  test(level.toUpperCase() + ' papers preserve the input method and shared materials for each assessed part', () => {
    for (const paper of reading[level]) {
      for (let part = 1; part <= spec.counts.length; part++) {
        const items = paper.items.filter(item => item.part.endsWith('Part ' + part));
        assert.equal(items.length, spec.counts[part - 1], paper.title + ' part ' + part);
        for (const item of items) {
          assert.equal(item.choices?.length ?? 0, spec.choiceCounts[part - 1], item.id);
          if (item.choices) assert.equal(new Set(item.choices).size, item.choices.length);
          if (!item.choices && (level !== 'b2' || part !== 4)) {
            for (const answer of item.answers) assert.match(answer, /^\S+$/, item.id);
          }
        }
        if (part === spec.independent) continue;
        assert.deepEqual(items.map(item => item.groupId), [items[0].id, items[0].id]);
        assert.deepEqual(items.map(item => item.numberInGroup), [1, 2]);
        assert.ok(items.every(item => item.groupSize === 2 && item.passage === items[0].passage));
        if (spec.sameOptions.includes(part)) {
          assert.deepEqual(items[0].choices, items[1].choices);
          // B1 matching / sentence insertion and B2 sentence insertion use each option at most once.
          if (level === 'b1' || (level === 'b2' && part === 6)) assert.notEqual(items[0].answer, items[1].answer);
        }
        if (spec.numberedGaps.includes(part)) {
          const numbers = Array.from(items[0].passage.matchAll(/\[(\d)(?:: [A-Z]+)?\] ___/g), match => Number(match[1]));
          assert.deepEqual(numbers, [1, 2], items[0].id);
          for (const item of items) assert.match(item.prompt, new RegExp('gap ' + item.numberInGroup));
        }
      }
    }
  });
}
