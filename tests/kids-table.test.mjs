import test from 'node:test'
import assert from 'node:assert/strict'
import { maze, search, seedOf } from '../src/kidstable/engine.js'
import { HE } from '../src/kidstable/he.js'
import { crossword, normalize } from '../src/data/puzzleEngine.js'
test('kids table booklet: every seed gives full puzzles', () => {
  const clean = w => normalize(w).replace(/[^א-ת]/g, '')
  for (let s = 0; s < 40; s++) {
    const m = maze(13, 15, s); assert.equal(m.path[0], 0); assert.equal(m.path.at(-1), 13 * 15 - 1)
    const ws = search([clean('יונתן'), clean('מאיה'), ...HE.search.slice(s % 6, s % 6 + 8).map(clean)], HE.letters, s); assert.equal(ws.placed.length, 10)
    for (const p of ws.placed) assert.equal(p.k.map(i => ws.grid[i]).join(''), p.w)
    const cw = crossword(HE.clues.slice(s % 6, s % 6 + 9), seedOf('a' + s)); assert.ok(cw.placed.length >= 6, 'crossword ' + cw.placed.length)
  }
})
