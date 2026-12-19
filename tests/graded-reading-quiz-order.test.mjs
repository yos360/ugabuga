import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRADED_READING } from '../src/learn/readingGrades.js';

const audited = [
  'ant-cricket',
  'blackout-night',
  'bottle-journey',
  'braille-six-dots',
  'camel',
  'class-garden',
  'galileo-telescope',
  'grandpa-violin',
  'honest-woodcutter',
  'how-rainbows-form',
  'in-praise-of-mistakes',
  'learn-another-language',
  'lion-mouse',
  'migrating-birds',
  'olive-tree',
  'power-outage',
  'recess-fight',
  'robot-contest',
  'school-uniform',
  'the-heart',
  'water-cycle',
  'why-sleep',
  'wright-brothers',
];
test('all 23 audited reading passages have balanced answer positions and an unambiguous key', () => {
  for (const slug of audited) {
    const matches = GRADED_READING.filter(r => r.slug === slug);
    assert.equal(matches.length, 1, slug);
    const scores = [0, 0, 0, 0];
    const { q } = matches[0];
    for (const [, options, answer] of q) {
      assert.equal(options.length, 4, slug);
      assert.equal(new Set(options).size, 4, slug);
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4, slug);
      scores[answer]++;
    }
    assert.ok(Math.max(...scores) - Math.min(...scores) <= 1, slug);
  }
});
