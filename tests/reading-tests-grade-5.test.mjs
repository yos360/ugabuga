import { test } from 'node:test'
import assert from 'node:assert/strict'
import { READING_TESTS, DIMS, testQuestions, dimPoints } from '../src/data/readingTestsGrade5.js'

test('unique test and text ids', () => {
  const ids = [...READING_TESTS.map(t => t.id), ...READING_TESTS.flatMap(t => t.texts.map(x => x.id))]
  assert.equal(new Set(ids).size, ids.length)
})

test('every test is 100 points, 50 per text, and covers all three dimensions', () => {
  for (const t of READING_TESTS) {
    for (const x of t.texts) assert.equal(x.q.reduce((s, q) => s + q.pts, 0), 50, x.id)
    assert.equal(testQuestions(t).reduce((s, q) => s + q.pts, 0), 100, t.id)
    assert.ok(dimPoints(t).every(p => p > 0), t.id)
  }
})

test('closed questions have 4 distinct options and a valid answer; open ones have a rubric', () => {
  for (const q of READING_TESTS.flatMap(testQuestions)) {
    assert.ok(DIMS.includes(q.dim), q.q)
    if (q.opts) {
      assert.equal(new Set(q.opts).size, 4, q.q)
      assert.ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 4, q.q)
    } else assert.ok(q.full && q.partial, q.q)
  }
})
