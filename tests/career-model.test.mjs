import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, THEMES, scoreResponses, rankThemes } from '../src/career/model.mjs';

test('career inventory has 36 unique original activity prompts with six items per theme', () => {
  assert.equal(THEMES.length, 6);
  assert.equal(ITEMS.length, 36);
  assert.equal(new Set(ITEMS.map(item => item.id)).size, 36);
  assert.equal(new Set(ITEMS.map(item => item.text)).size, 36);
  for (const [index, theme] of THEMES.entries()) {
    assert.equal(theme.questions.length, 6);
    assert.deepEqual(ITEMS.filter(item => item.theme === theme.id).map(item => item.text), theme.questions);
    assert.ok(theme.questions.every((text, round) => ITEMS[round * THEMES.length + index].text === text));
  }
});

test('complete answer arrays produce independent totals between 0 and 24', () => {
  assert.deepEqual(scoreResponses(Array(36).fill(0)), Array(6).fill(0));
  assert.deepEqual(scoreResponses(Array(36).fill(4)), Array(6).fill(24));
  for (let theme = 0; theme < 6; theme++) {
    const pattern = ITEMS.map((_, index) => index % 6 === theme ? 4 : 0);
    assert.deepEqual(scoreResponses(pattern), Array.from({ length: 6 }, (_, index) => index === theme ? 24 : 0));
  }
});

test('incomplete, sparse, non-integer and out-of-range responses are rejected', () => {
  for (const answers of [null, {}, Array(35).fill(1), Array(37).fill(1), Array(36)]) {
    assert.equal(scoreResponses(answers), null);
  }
  for (const invalid of [undefined, null, true, '4', -1, 5, 1.5, NaN, Infinity]) {
    const answers = Array(36).fill(1);
    answers[35] = invalid;
    assert.equal(scoreResponses(answers), null);
  }
});

test('ranks by total and preserves the standard order for equal scores', () => {
  const totals = Object.freeze([22, 10, 22, 24, 24, 0]);
  const ranked = rankThemes(totals);
  assert.deepEqual(ranked.map(theme => theme.id), ['helping', 'leadership', 'hands-on', 'creativity', 'investigation', 'organization']);
  assert.deepEqual(ranked.map(theme => theme.score), [24, 24, 22, 22, 10, 0]);
  assert.deepEqual(rankThemes(Array(6).fill(12)).map(theme => theme.id), THEMES.map(theme => theme.id));
  for (const invalid of [null, [0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 25], [0, 0, 0, 0, 0, '24'], Array(6)]) {
    assert.equal(rankThemes(invalid), null);
  }
});

test('Hebrew guide covers all themes and names the agreed paid report', async () => {
  const { guide, PRICE_LABEL, CAREER_PACK, TEST_PATH, REPORT_PATH } = await import('../src/career/guide.mjs');
  assert.deepEqual(Object.keys(guide), THEMES.map(theme => theme.id));
  assert.ok(ITEMS.every(item => /[א-ת]/.test(item.text)));
  assert.ok(THEMES.every(theme => /^[א-ת]/.test(theme.label)));
  assert.ok(Object.values(guide).every(entry =>
    entry.roles.length === 4 && ['why', 'try', 'ask'].every(key => /[א-ת]/.test(entry[key]))));
  assert.equal(PRICE_LABEL, '19.90 ₪');
  assert.equal(CAREER_PACK, 'career-report');
  assert.equal(REPORT_PATH, TEST_PATH + '/report');
});
