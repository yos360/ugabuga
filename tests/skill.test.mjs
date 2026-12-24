import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { K, WORD_LANGS, words } from '../src/skill/words.js'
import { dayNumber, pickCells, record, seeded, squaresLevel, streak } from '../src/skill/skill.js'
import { PUZZLES, puzzleNo, todaysPuzzle } from '../src/data/boardPuzzles.js'
test('every text of the tests exists in every language, with the same blanks', () => {
  const code = readFileSync(new URL('../src/skill/skill.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/typing/TypingPages.jsx', import.meta.url), 'utf8')
  for (const [, s] of code.matchAll(/\b[tT]\('([^']+)'/g)) if (s !== 'ms') assert.ok(K.includes(s), s)
  const blanks = s => (s.match(/\{\w+\}/g) || []).sort().join()
  for (const l of WORD_LANGS) for (const k of K) { const w = words(l)[k]; assert.equal(typeof w, 'string', l + ' ' + k); if (w) assert.equal(blanks(w), blanks(k), l + ' ' + k) }
})
test('one text a day, best result, streak', () => {
  assert.equal(dayNumber('2026-12-24'), 1); assert.equal(seeded('a')(), seeded('a')()); assert.notEqual(seeded('a')(), seeded('b')())
  assert.equal(streak({ '2026-12-31': 1, '2027-01-01': 1 }, '2027-01-02'), 2); assert.equal(streak({ '2026-12-30': 1 }, '2027-01-02'), 0)
  const r = record({ best: 250, days: { '2026-12-24': 260 } }, 240, true, '2026-12-24'); assert.ok(r.isBest); assert.deepEqual(r.rec, { best: 240, days: { '2026-12-24': 240 } })
  assert.equal(record({ best: 9, days: {} }, 5, false, '2026-12-24').rec.best, 9)
  for (let n = 1; n < 40; n++) { const { side, cells } = squaresLevel(n), c = pickCells(side, cells, seeded('x' + n)); assert.equal(new Set(c).size, cells); assert.ok(cells <= side * side / 2 + 1 && c.every(i => i < side * side)) }
})
test('puzzle of the day', () => {
  for (const p of PUZZLES) { assert.equal(p.opts.length, 4); assert.equal(new Set(p.opts).size, 4); assert.ok(p.opts[p.ok] && p.why); assert.match(p.id, /^[a-z0-9-]{2,40}$/); assert.match(p.key, /^n:\/[A-Za-z0-9_./-]+$/) }
  assert.equal(puzzleNo('4', 5, false).id, 'board-z4'); assert.equal(puzzleNo('6', 5, false), null); assert.equal(puzzleNo('0', 5, true), null)
  assert.equal(todaysPuzzle(Date.parse('2026-12-24T12:00:00Z')).id, 'board-z1'); assert.equal(todaysPuzzle(Date.parse('2027-01-21T12:00:00Z')).id, 'board-z1'); assert.notEqual(todaysPuzzle(Date.parse('2026-12-25T12:00:00Z')).id, 'board-z1')
})
