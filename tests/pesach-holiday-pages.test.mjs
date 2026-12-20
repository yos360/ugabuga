// The Pesach word search, maths, match game and afikoman hunt (20.12.2026), built like the Purim ones.
import test from 'node:test'
import assert from 'node:assert/strict'
import { LEVELS } from '../src/data/pesachWordSearch.js'
import { wordSearch } from '../src/utils/wordSearchGrid.js'
import { MATH_GRADES, MATH_PROBLEMS, GAME_MODES, gameQuestion } from '../src/data/pesachMath.js'
import { SYMBOLS, THEME } from '../src/data/pesachMatchGame.js'
import { DECKS, deckCards, common } from '../src/data/hanukkahMatchGame.js'
import { LEVELS as HUNT, CARD, cardLines } from '../src/data/pesachAfikoman.js'
// PesachIcon ids (src/components/pesach/PesachIcon.jsx; .jsx cannot be imported here).
const PESACH_ICON_IDS = ['matza', 'plate', 'cup', 'frog', 'afikoman', 'haggadah']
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
  'g0-1': 3, 'g0-2': 4 + 2, 'g0-3': 8 - 3, 'g0-4': 5 + 3, 'g0-5': 6 - 2, 'g0-6': 3 + 4,
  'g1-1': 9 + 6, 'g1-2': 18 - 9, 'g1-3': 4 + 4 + 4, 'g1-4': 20 - 13, 'g1-5': 7 + 8 - 5, 'g1-6': 15 - 6,
  'g2-1': 5 * 3, 'g2-2': 85 - 49, 'g2-3': 38 + 45, 'g2-4': 10 * 4, 'g2-5': 7 * 2, 'g2-6': 23 - 9,
  'g3-1': 6 * 9, 'g3-2': 36 / 4, 'g3-3': 8 * 4, 'g3-4': 4 * 9 + 28, 'g3-5': 40 - 3 * 8, 'g3-6': 49 / 7,
  'g4-1': 40 * 12, 'g4-2': 125 * 18, 'g4-3': 48 / 12 * 3, 'g4-4': (23 * 60 + 10) - (19 * 60 + 35), 'g4-5': Math.ceil(130 / 12), 'g4-6': 100 - 3 * 19 - 28,
  'g5-1': 24 / 8 * 3, 'g5-2': 20 / 8 * 0.5, 'g5-3': (6 + 9 + 3 + 10) / 4, 'g5-4': 40 * 0.03, 'g5-5': 48.6 / 2, 'g5-6': 1.5 / 0.15,
  'g6-1': 160 * 0.85, 'g6-2': 600 / 5 * 3, 'g6-3': 500 * 0.36, 'g6-4': 80 + 60 + 8, 'g6-5': (240 / 20) * (160 / 20), 'g6-6': Math.round(700 / 49),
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
  for (const s of SYMBOLS) assert.ok(s.w && (s.e || PESACH_ICON_IDS.includes(s.ps)), s.id)
  assert.equal(THEME.symbols, SYMBOLS)
  for (const d of DECKS) {
    const cards = deckCards(d.id, SYMBOLS)
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++)
      assert.equal(common(cards[i], cards[j]).length, 1, `${d.id} ${i}/${j}`)
  }
})

test('afikoman hunt: three levels, cards that fit the printed page, a place for every card', () => {
  assert.deepEqual(HUNT.map(l => l.id), ['gan', 'young', 'big'])
  for (const l of HUNT) {
    assert.equal(l.clues.length, l.cards, l.id)
    assert.equal(l.cards % 2, 0, l.id)
    for (const c of l.clues) {
      assert.ok(c.text && c.place, l.id)
      const lines = cardLines(l, c.text).length, h = 250 / (l.cards / 2) - 3
      // gan: text under the drawing (from y+58); others: from y+24, and the last card keeps room for its label.
      assert.ok(l.id === 'gan' ? c.pic && 58 + (lines - 1) * CARD.gan.gap < h - 9 : 24 + (lines - 1) * CARD.text.gap < h - 9, `${l.id}: ${lines} lines: ${c.text}`)
    }
  }
})
