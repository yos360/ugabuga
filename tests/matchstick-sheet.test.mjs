import test from 'node:test'
import assert from 'node:assert/strict'
import { matchCatalog, matchMove, matchWon } from '../src/arcade/logic/brain/matchsticks.js'
import { SHEET_PAGES, classicPuzzles, digitChanges, equationText, puzzleById, sheetPuzzles, solvedMask } from '../src/arcade/logic/brain/matchPages.js'
import { SPOT_THEMES, spotFree } from '../src/arcade/logic/spotDiff.js'

test('the difficulty table is true: levels 1-70 take one match, 71-140 two, 141-200 three', () => {
  matchCatalog().forEach((p, i) => assert.equal(p.budget, i < 70 ? 1 : i < 140 ? 2 : 3))
})
test('free play by theme: five differences in every theme, inside the picture', () => {
  for (const theme of Object.keys(SPOT_THEMES)) for (let seed = 0; seed < 20; seed++) {
    const d = spotFree(theme, seed)
    assert.equal(d.diffs.length, 5)
    d.diffs.forEach(x => assert.ok(x.x > 0 && x.x < 100 && x.y > 0 && x.y < 70))
  }
})
test('every stored matchstick solution really solves its puzzle', () => {
  for (const p of matchCatalog()) assert.ok(matchWon(p, p.solution.reduce((s, a) => matchMove(p, s, a), p.initial)))
})
test('every printable sheet has 12 different puzzles, and sheets of one level never repeat a puzzle', () => {
  for (const level of [0, 1, 2, 3]) {
    const seen = new Set()
    for (let page = 0; page < SHEET_PAGES; page++) {
      const list = sheetPuzzles(level, page)
      assert.equal(list.length, 12)
      list.forEach((p, i) => {
        assert.equal(p.budget, level || 1 + Math.floor(i / 4))
        assert.ok(matchWon(p, { mask: solvedMask(p), used: p.budget }))
        const [, a, op, b, c] = /^(\d) (.) (\d) = (\d)$/.exec(equationText(solvedMask(p), p.operator))
        assert.equal(op === '+' ? +a + +b : a - b, +c)
        seen.add(p)
      })
    }
    assert.equal(seen.size, 12 * SHEET_PAGES)
  }
})
test('the digit table: 4 never changes with one match, and "one more" mirrors "one less"', () => {
  const t = digitChanges()
  assert.deepEqual(t[4], { digit: 4, inside: [], less: [], more: [] })
  assert.deepEqual(t[8].less, [0, 6, 9])
  for (const d of t) d.less.forEach(x => assert.ok(t[x].more.includes(d.digit)))
})
test('puzzles on the page start from real digits, are wrong at first, and open again from their link', () => {
  for (const mode of ['move', 'remove']) for (const budget of [1, 2, 3]) for (const p of classicPuzzles(mode, budget)) {
    assert.match(equationText(p.initial.mask, p.operator), /^\d . \d = \d$/)
    assert.equal(p.solution.length, budget)
    assert.ok(matchWon(p, p.solution.reduce((s, a) => matchMove(p, s, a), p.initial)))
    assert.equal(puzzleById(p.id), p)
  }
  assert.equal(puzzleById('m635').operator, '-')
  assert.equal(puzzleById('zzz'), null)
})
