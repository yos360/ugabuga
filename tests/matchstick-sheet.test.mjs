import test from 'node:test'
import assert from 'node:assert/strict'
import { matchCatalog, matchMove, matchWon } from '../src/arcade/logic/brain/matchsticks.js'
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
