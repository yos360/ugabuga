import test from 'node:test'
import assert from 'node:assert/strict'
import { BANK } from '../src/dailycw/bank.js'
import { TEXT } from '../src/dailycw/text.js'
import { MIN_TOPICS, cellsOf, dailyPuzzle, dayNumber, face, pool } from '../src/dailycw/core.js'

const ids = Object.keys(BANK)
const runs = lines => lines.flatMap(l => l.map(c => c || ' ').join('').split(/ +/).filter(s => s.length > 1))
const check = p => {
  assert.ok(p.words.length >= 8, `only ${p.words.length} words`)
  assert.ok(p.grid.length <= 10 && p.grid[0].length <= 9)
  for (const w of p.words) cellsOf(w).forEach(([r, c], i) => assert.equal(p.grid[r][c], w.w[i]))
  // every row and column of letters is a word that has a clue
  const cols = p.grid[0].map((_, c) => p.grid.map(r => r[c]))
  assert.deepEqual([...runs(p.grid), ...runs(cols)].sort(), p.words.map(w => w.w).sort())
}

test('a year of the shared crossword is well built', () => { for (let d = 1; d <= 365; d += 3) check(dailyPuzzle(BANK, null, d)) })
test('own topics: every neighbouring three work, for ten days', () => { for (let i = 0; i < ids.length; i++) for (let d = 1; d <= 10; d++) check(dailyPuzzle(BANK, [0, 1, 2].map(k => ids[(i + k) % ids.length]), d)) })
test('same day and topics, same puzzle, whatever the order', () => {
  assert.deepEqual(dailyPuzzle(BANK, null, 5), dailyPuzzle(BANK, null, 5))
  assert.deepEqual(dailyPuzzle(BANK, [ids[0], ids[1], ids[2]], 5).words.map(w => w.w).sort(), dailyPuzzle(BANK, [ids[2], ids[0], ids[1]], 5).words.map(w => w.w).sort())
})
test('the day number starts on 26 December 2026 and moves at midnight', () => {
  assert.equal(dayNumber(new Date(2026, 11, 26, 23, 59)), 1); assert.equal(dayNumber(new Date(2026, 11, 27, 0, 0)), 2)
})
test('bank: clean answers, topics named, letters all on the keyboard, clue does not hold the answer', () => {
  const keys = TEXT.keys.join('')
  assert.ok(MIN_TOPICS === 3)
  for (const id of ids) { assert.ok(TEXT.topics[id], id); assert.ok(BANK[id].length >= 30, id) }
  for (const { w, clue } of pool(BANK)) {
    assert.ok([...w].every(c => keys.includes(c)), w); assert.ok(clue && clue.length <= 80, w)
    if (w.length > 3) assert.ok(!` ${clue.toUpperCase()} `.match(new RegExp(`[^A-Zא-ת]${w}[^A-Zא-ת]`)), `${w}: ${clue}`)
  }
})
test('Hebrew final letters show at the end of a word', () => { assert.equal(face('מ', [{ w: 'שמ', r: 0, c: 0, dir: 'across' }], 0, 1), 'ם'); assert.equal(face('A', [], 0, 0), 'A') })
