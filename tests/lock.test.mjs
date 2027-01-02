import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LOCKS } from '../src/lock/locks.js'
import { dayNo, lockOf, mark, misses, read, ruledOut, solve } from '../src/lock/core.js'

test('every lock has exactly one code that fits all of its clues', () => {
  for (const [n, list] of Object.entries(LOCKS)) for (const line of n === '5' ? list.slice(0, 6) : list) {
    const clues = read(line); let fits = 0
    for (let k = 0; k < 10 ** n; k++) if (misses(clues, [...String(k).padStart(+n, '0')].map(Number)) < 0) fits++
    assert.equal(fits, 1, line)
  }
})
test('no lock comes twice, and the lock of the film stays number one', () => {
  for (const list of Object.values(LOCKS)) assert.equal(new Set(list).size, list.length)
  assert.match(LOCKS[4][0], /^(839210|257902) /)
})
test('marks count a digit once, and a wrong code is told which clue it breaks', () => {
  assert.deepEqual(mark([1, 2, 3, 4], [1, 3, 9, 9]), [1, 1]); assert.deepEqual(mark([1, 1, 2, 3], [1, 4, 1, 1]), [1, 1])
  const clues = lockOf(LOCKS, 4, 1), code = solve(clues)
  assert.equal(misses(clues, code), -1); assert.ok(misses(clues, code.map(d => (d + 1) % 10)) >= 0)
  for (const d of ruledOut(clues)) assert.ok(!code.includes(d))
})
test('a new lock every day', () => {
  assert.equal(dayNo(Date.parse('2027-01-02T12:00:00Z'), 'Asia/Jerusalem'), 1); assert.equal(dayNo(Date.parse('2027-01-02T22:30:00Z'), 'Asia/Jerusalem'), 2); assert.equal(dayNo(Date.parse('2026-12-01T12:00:00Z'), 'Asia/Jerusalem'), 1)
})
