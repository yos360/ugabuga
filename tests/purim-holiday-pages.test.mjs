// The Purim word search, maths and match game (19.12.2026), built like the Tu BiShvat ones.
import test from 'node:test'
import assert from 'node:assert/strict'
import { LEVELS } from '../src/data/purimWordSearch.js'
import { wordSearch } from '../src/utils/wordSearchGrid.js'
import { MATH_GRADES, MATH_PROBLEMS, GAME_MODES, gameQuestion } from '../src/data/purimMath.js'
import { SYMBOLS, THEME } from '../src/data/purimMatchGame.js'
import { DECKS, deckCards, common } from '../src/data/hanukkahMatchGame.js'
import { wrapLines } from '../src/data/hanukkahLighting.js'

test('word search: every word is in its grid exactly once', () => {
  for (const l of LEVELS) {
    const { grid, placed } = wordSearch(l.words, l.size, l.seed)
    assert.equal(placed.length, l.words.length, l.id)
    const lines = [...grid.map(r => r.join('')), ...grid.map((_, c) => grid.map(r => r[c]).join(''))]
    for (const w of l.words) assert.equal(lines.reduce((n, t) => n + t.split(w).length - 1, 0), 1, `${l.id}: ${w}`)
  }
})

// The arithmetic of every problem, written out again on its own.
const CALC = {
  'g0-1': 5, 'g0-2': 3 + 3, 'g0-3': 7 - 3, 'g0-4': 4 + 2, 'g0-5': 8 - 2, 'g0-6': 5 + 4,
  'g1-1': 8 + 7, 'g1-2': 17 - 8, 'g1-3': 6 + 6, 'g1-4': 20 - 7, 'g1-5': 9 + 5 - 3, 'g1-6': 14 - 5,
  'g2-1': 6 * 3, 'g2-2': 64 - 27, 'g2-3': 45 + 18, 'g2-4': (2 + 4) * 5, 'g2-5': 4 * 10, 'g2-6': 92 - 58,
  'g3-1': 7 * 8, 'g3-2': 48 / 6, 'g3-3': 28 / 4, 'g3-4': 3 * 12 + 25, 'g3-5': 30 - 4 * 5, 'g3-6': 10 / 2,
  'g4-1': 7 * 24, 'g4-2': 24 * 32, 'g4-3': 120 / 40 * 500, 'g4-4': (11 * 60 + 5) - (9 * 60 + 40), 'g4-5': Math.ceil(210 / 45), 'g4-6': 100 - 35 - 2 * 17,
  'g5-1': 30 / 5 * 3, 'g5-2': 1.5 * 36 / 24, 'g5-3': (4 + 7 + 6 + 3 + 5) / 5, 'g5-4': 6 * 0.35, 'g5-5': 4 * 12.75, 'g5-6': 2.4 / 0.2,
  'g6-1': 120 * 0.75, 'g6-2': 56 / 7 * 4, 'g6-3': 200 * 0.15, 'g6-4': 80 + 6 + 200, 'g6-5': (30 * 20) / (5 * 5), 'g6-6': 450 * 0.08,
}
test('maths: six problems per grade, right answers, and both printed sheets fit on A4', () => {
  for (const g of MATH_GRADES) {
    const list = MATH_PROBLEMS[g.id]
    assert.equal(list.length, 6, g.id)
    let y = 50, yKey = 50
    list.forEach((p, i) => {
      assert.ok(Math.abs(CALC[p.id] - p.a) < 1e-9, p.id)
      assert.ok(p.sol.replace(/(\d),(\d)/g, '$1$2').includes(String(p.a)), p.id)
      if (p.art) assert.equal(p.art.groups.reduce((s, n) => s + n, 0) - (p.art.gone || 0), p.a, p.id)
      const h = wrapLines(`${i + 1}. ${p.q}`, 66).length * 6.4 + (p.art ? 19 : 0)
      y += h + (p.art ? 8 : 16)
      yKey += h + wrapLines(`${p.sol} תשובה: ${p.a} ${p.unit}`, 74).length * 5.6 + (p.art ? 3 : 6)
    })
    assert.ok(y - 8 < 262 && yKey - 3 < 262, `${g.id}: ${y} / ${yKey}`)
  }
})

test('maths game: whole answers that match the drawing', () => {
  let seed = 7
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  for (const m of GAME_MODES) for (let i = 0; i < 400; i++) {
    const q = gameQuestion(m.id, rng)
    assert.ok(Number.isInteger(q.a) && q.a > 0, q.q)
    assert.ok(q.sol.includes(String(q.a)))
    if (m.id === 'bag') { assert.ok(q.a <= 20); assert.equal(q.art.groups.reduce((s, n) => s + n, 0) - (q.art.gone || 0), q.a) }
    if (m.id === 'trays') assert.equal(q.art.rows * q.art.cols, q.a)
  }
})

test('match game: 31 drawable symbols, and every two cards share exactly one', () => {
  assert.equal(SYMBOLS.length, 31)
  assert.equal(new Set(SYMBOLS.map(s => s.id)).size, 31)
  assert.equal(new Set(SYMBOLS.map(s => s.w)).size, 31)
  for (const s of SYMBOLS) assert.ok(s.w && (s.e || s.pi), s.id)
  assert.equal(THEME.symbols, SYMBOLS)
  for (const d of DECKS) {
    const cards = deckCards(d.id, SYMBOLS)
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++)
      assert.equal(common(cards[i], cards[j]).length, 1, `${d.id} ${i}/${j}`)
  }
})
