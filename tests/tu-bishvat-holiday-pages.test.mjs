// The Tu BiShvat word search, maths and escape room (17.12.2026), built like the Hanukkah ones.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LEVELS } from '../src/data/tuBishvatWordSearch.js'
import { wordSearch } from '../src/utils/wordSearchGrid.js'
import { MATH_GRADES, MATH_PROBLEMS, GAME_MODES, gameQuestion } from '../src/data/tuBishvatMath.js'
import { ESCAPE_TRACKS } from '../src/data/tuBishvatEscape.js'
import { codeOf, isRight, codeMatches, lockCards } from '../src/utils/escapeLock.js'
import { wrapLines } from '../src/data/hanukkahLighting.js'
import { SEVEN_SPECIES } from '../src/data/tubishvat.js'

test('word search: every word is in its grid exactly once', () => {
  for (const l of LEVELS) {
    const { grid } = wordSearch(l.words, l.size, l.seed)
    const lines = [...grid.map(r => r.join('')), ...grid.map((_, c) => grid.map(r => r[c]).join(''))]
    for (const w of l.words) assert.equal(lines.reduce((n, t) => n + t.split(w).length - 1, 0), 1, `${l.id}: ${w}`)
  }
})

// The arithmetic of every problem, written out again on its own.
const CALC = {
  'g0-1': 4, 'g0-2': 3 + 2, 'g0-3': 6 - 2, 'g0-4': 4 + 3, 'g0-5': 7 - 1, 'g0-6': 5 * 2,
  'g1-1': 6 + 5, 'g1-2': 13 - 4, 'g1-3': 8 + 8, 'g1-4': 14 - 6, 'g1-5': 7 - 2, 'g1-6': 9 + 6,
  'g2-1': 5 * 4, 'g2-2': 72 - 38, 'g2-3': (2 + 3) * 6, 'g2-4': 15 - 6, 'g2-5': 45 + 28, 'g2-6': 80 - 35,
  'g3-1': 8 * 9, 'g3-2': 42 / 6, 'g3-3': 9 * 4, 'g3-4': 50 - 6 * 7, 'g3-5': 2 * 30 + 25, 'g3-6': 48 / 4,
  'g4-1': 24 * 15, 'g4-2': 3 * 45 * 4, 'g4-3': (10 * 60 + 20) - (8 * 60 + 45), 'g4-4': Math.ceil(130 / 50), 'g4-5': 40 * 0.75, 'g4-6': 2027 - 1948,
  'g5-1': 60 / 5 * 2, 'g5-2': 1.5 * 3, 'g5-3': (20 + 35 + 25 + 40 + 30) / 5, 'g5-4': 0.8 + 4 * 0.35, 'g5-5': 2400 / 8, 'g5-6': 100 - 3 * 18.5,
  'g6-1': 80 * 0.85, 'g6-2': 56 / 7 * 5, 'g6-3': 225 / 250 * 100, 'g6-4': 18 * 14 / 9, 'g6-5': 3.5 * 18, 'g6-6': 300 + 2 + 9,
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
    if (m.id === 'basket') { assert.ok(q.a <= 20); assert.equal(q.art.groups.reduce((s, n) => s + n, 0) - (q.art.gone || 0), q.a) }
    if (m.id === 'orchard') assert.equal(q.art.rows * q.art.cols, q.a)
  }
})

test('escape room: five one-digit stations per level, and the answers match the drawings', () => {
  const by = Object.fromEntries(ESCAPE_TRACKS.flatMap(t => t.stations).map(s => [s.id, s])), num = id => Number(by[id].answer)
  for (const t of ESCAPE_TRACKS) {
    assert.equal(t.stations.length, 5)
    for (const s of t.stations) {
      assert.match(s.answer, /^\d$/); assert.ok(s.hints.length >= 2); assert.ok(s.solution.includes(s.answer), s.id)
      for (const a of s.accept) assert.ok(isRight(s, a))
      assert.ok(!isRight(s, ''))
    }
    const code = codeOf(t), cards = lockCards(t)
    assert.ok(codeMatches(t, code))
    assert.equal(new Set(cards.map(c => c.code)).size, 6)
    assert.deepEqual(cards.filter(c => c.right).map(c => c.code), [code])
  }
  assert.equal(num('gan-tree'), by['gan-tree'].visual.n)
  assert.equal(num('gan-baskets'), by['gan-baskets'].visual.groups.reduce((a, b) => a + b))
  assert.equal(num('gan-pots'), by['gan-pots'].visual.grown.filter(x => !x).length)
  assert.equal(num('gan-birds'), by['gan-birds'].visual.total - by['gan-birds'].visual.flown)
  assert.equal(num('gan-species'), SEVEN_SPECIES.length)
  assert.equal(num('school-date'), 15 - 7)
  const species = SEVEN_SPECIES.map(s => s.name)
  assert.equal(num('school-crates'), by['school-crates'].visual.items.filter(x => !species.includes(x)).length)
  assert.equal(num('school-orchard'), 6 * 8 - 42)
  assert.equal(num('school-rings'), by['school-rings'].visual.n - 5)
  assert.equal(by['school-cipher'].visual.items.map(w => w[0]).join(''), 'שבע')
})

test('the pages are routed, listed and linked from the hub and the season block', () => {
  const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
  for (const k of ['math', 'word-search', 'escape-room']) {
    const route = `/holidays/tu-bishvat/${k}`
    assert.ok(read('src/App.jsx').includes(`path="${route}"`), route)
    assert.ok(read('public/sitemap-static.xml').includes(`${route}<`), route)
    for (const f of ['searchStatic', 'whatsNew', 'holidaySeason']) assert.ok(read(`src/data/${f}.js`).includes(`'${route}'`), `${f} ${route}`)
    assert.ok(read('src/holidays/tubishvat.jsx').includes(`base + '/${k}'`))
    assert.ok(read('src/pages/holidays/TuBishvatHub.jsx').includes(`'/${k}'`))
  }
})
