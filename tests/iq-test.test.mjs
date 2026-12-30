import test from 'node:test'
import assert from 'node:assert/strict'
import { ANALOGIES, ODD_ONES } from '../src/data/iqWords.js'
import { buildTest, newSeed, replayTest, nextQuestion, kindOrder, scoreTest, rotate, mirror, OPERATORS, FUNCTIONS, NICK_ANIMALS, NICK_TRAITS, nickText, iqTitle } from '../src/utils/iqTest.js'

const key = v => JSON.stringify(v)
// Adaptive papers for one seed: someone who gets everything right, everything wrong, and a random mix.
const adaptivePapers = seed => {
  let x = 7; const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648
  const play = choose => { const qs = [], ans = []; for (let k = 0; k < 25; k++) { const q = nextQuestion(seed, k, qs, ans); qs.push(q); ans.push(choose(q)) } return qs }
  return [play(q => q.answer), play(() => -1), play(q => (rnd() < 0.5 ? q.answer : -1))]
}

test('every paper: thirty questions, one right option each, no repeated options, rising difficulty', () => {
  for (let s = 0; s < 150; s++) {
    const qs = buildTest(`seed-${s}`)
    assert.equal(qs.length, 25)
    assert.deepEqual(qs.map(q => q.level), [...qs.map(q => q.level)].sort((a, b) => a - b))
    assert.ok(qs.filter((q, i) => i && q.kind === qs[i - 1].kind).length <= 3, 'the same kind too often in a row')
    for (const q of qs) {
      assert.ok(q.options.length >= 4 && q.options.length <= 7, `${q.kind}: ${q.options.length} options`)
      assert.equal(new Set(q.options.map(key)).size, q.options.length, `${q.kind} repeats an option`)
      assert.ok(q.answer >= 0 && q.answer < q.options.length)
      assert.ok(typeof q.why === 'string' && q.why.length > 15 && !/undefined|NaN/.test(q.why), `${q.kind} has no explanation`)
    }
  }
})

test('the same seed gives the same paper, another seed a different one', () => {
  assert.deepEqual(buildTest('a'), buildTest('a'))
  assert.notDeepEqual(buildTest('a'), buildTest('b'))
})

test('the marked answers are really right', () => {
  const GRID = [(a, b) => a ^ b, (a, b) => a & b, (a, b) => a | b, (a, b) => a & ~b]
  for (let s = 0; s < 80; s++) for (const q of [...buildTest(`check-${s}`), ...adaptivePapers(`check-${s}`).flat()]) {
    const right = q.options[q.answer]
    if (q.kind === 'grid') {
      const [r1, r2, r3] = q.data.rows
      const fits = GRID.filter(f => f(r1[0], r1[1]) === r1[2] && f(r2[0], r2[1]) === r2[2])
      assert.equal(fits.length, 1, 'the two full rows must point to one rule')
      assert.equal(fits[0](r3[0], r3[1]), right)
    } else if (q.kind === 'rotation') {
      const { side, grid } = q.data
      const turns = g => [g, rotate(g, side), rotate(rotate(g, side), side), rotate(rotate(rotate(g, side), side), side)].map(key)
      assert.ok(turns(grid).slice(1).includes(key(right)))
      const good = new Set(turns(grid))
      assert.equal(q.options.filter(o => good.has(key(o))).length, 1, 'only one option is a pure rotation')
      assert.ok(!turns(mirror(grid, side)).some(k => good.has(k)))
    } else if (q.kind === 'matrix') {
      // In every row and for every attribute the three cells are all equal or all different.
      const cells = [...q.data.cells, right]
      for (const a of ['shape', 'fill', 'count', 'size']) for (let r = 0; r < 3; r++) {
        const n = new Set([0, 1, 2].map(c => cells[r * 3 + c][a])).size
        assert.ok(n === 1 || n === 3, `${a} row ${r}`)
      }
    } else if (q.kind === 'operator' || q.kind === 'function') {
      const list = q.kind === 'operator' ? OPERATORS : FUNCTIONS
      const args = t => t.split('◆').map(Number)
      const fits = list.filter(f => q.data.examples.every(([show, out]) => f(...args(show)) === out))
      assert.ok(fits.length >= 1)
      for (const f of fits) assert.equal(f(...args(q.data.ask)), right)
    } else if (q.kind === 'order') {
      assert.equal(q.data.facts.length, q.options.length - 1)
    }
  }
})

test('the hand-written word questions are well formed', () => {
  for (const [level, a, b, c, answer, wrong, why] of ANALOGIES) {
    const all = [answer, ...wrong.split('|')]
    assert.ok(level >= 1 && level <= 5 && a && b && c && why.length > 10)
    assert.equal(new Set(all).size, 5, `${a}: repeated option`)
    assert.ok(!all.includes(a) && !all.includes(b) && !all.includes(c), `${a}: an option repeats the question`)
  }
  for (const [level, words, odd, why] of ODD_ONES) {
    const list = words.split('|')
    assert.ok(level >= 1 && level <= 5 && why.length > 10)
    assert.equal(new Set(list).size, 5, words); assert.ok(odd >= 0 && odd < 5)
  }
  const kinds = new Set(buildTest('kinds').map(q => q.kind))
  assert.equal(kinds.size, 13)
})

test('adaptive: questions follow the answers, every paper is valid and replays the same', () => {
  for (let s = 0; s < 60; s++) {
    const seed = `ad-${s}`, kinds = kindOrder(seed)
    assert.equal(kinds.length, 25); assert.equal(new Set(kinds).size, 13)
    const [good, bad, mixed] = adaptivePapers(seed)
    for (const qs of [good, bad, mixed]) for (const q of qs) {
      assert.ok(q.options.length >= 4 && q.options.length <= 7, `${q.kind} L${q.level}: ${q.options.length} options`)
      assert.equal(new Set(q.options.map(key)).size, q.options.length, `${q.kind} L${q.level} repeats an option`)
      assert.ok(q.answer >= 0 && q.answer < q.options.length)
      assert.ok(typeof q.why === 'string' && q.why.length > 15 && !/undefined|NaN/.test(q.why), `${q.kind} L${q.level} has no explanation`)
    }
    assert.deepEqual(good.map(q => q.kind), kinds)
    assert.ok(good.slice(-5).every(q => q.level >= 4), 'all right → hard questions at the end')
    assert.ok(bad.slice(-5).every(q => q.level <= 2), 'all wrong → easy questions at the end')
    assert.deepEqual(replayTest(seed, good.map(q => q.answer)), good)
  }
})

test('scoring: all wrong is low, all right is very high, more right is never lower', () => {
  const [good, bad] = adaptivePapers('score')
  const top = scoreTest(good, good.map(q => q.answer)), low = scoreTest(bad, bad.map(() => -1))
  assert.ok(top.iq >= 140, `all right gives ${top.iq}`); assert.ok(low.iq <= 75, `all wrong gives ${low.iq}`)
  assert.equal(top.correct, 25); assert.equal(top.points, top.iq - 60)
  const some = scoreTest(good, good.map((q, i) => (i % 2 ? q.answer : -1)))
  assert.ok(some.iq < top.iq && some.iq > low.iq)
  assert.equal(iqTitle(160), 'אגדה')
})

test('nicknames: 24 animals and 24 traits, the same lists as the database function', async () => {
  assert.equal(NICK_ANIMALS.length, 24); assert.equal(NICK_TRAITS.length, 24)
  assert.equal(nickText({ a: 0, b: 0, n: 42 }), 'ינשוף חכם 42')
  const { readFileSync, readdirSync } = await import('node:fs')
  const file = readdirSync('supabase/migrations').find(f => f.endsWith('_iq_leaderboard.sql'))
  const sql = readFileSync(`supabase/migrations/${file}`, 'utf8')
  for (const w of [...NICK_ANIMALS, ...NICK_TRAITS]) assert.ok(sql.includes(`'${w}'`), w)
  const order = list => list.map(w => sql.indexOf(`'${w}'`))
  for (const list of [NICK_ANIMALS, NICK_TRAITS]) assert.deepEqual(order(list), [...order(list)].sort((a, b) => a - b))
})

test('the score table under the test: shares add up to 100% and match the normal curve', async () => {
  const { SCORE_ROWS, percentBelow, oneIn } = await import('../src/utils/iqScale.js')
  assert.ok(Math.abs(SCORE_ROWS.reduce((n, r) => n + r.share, 0) - 100) < 0.001)
  assert.ok(Math.abs(percentBelow(115) - 84.134) < 0.01 && Math.abs(percentBelow(130) - 97.725) < 0.01)
  assert.equal(oneIn(130), 44)
})

test('the five solved examples exist in the examples paper', () => {
  const paper = buildTest('ug-examples')
  for (const [kind, level] of [['series', 3], ['matrix', 3], ['rotation', 1], ['analogy', 4], ['order', 1]]) assert.ok(paper.find(q => q.kind === kind && q.level === level), kind)
})

test('a new paper starts gently and an older seed gives the same paper as before', () => {
  const run = seed => { const q = [], a = []; for (let k = 0; k < 12; k++) { const it = nextQuestion(seed, k, q, a); q.push(it); a.push(it.answer) } return q.map(x => x.level).join('') }
  assert.equal(run('abc'), '233544455555')
  assert.match(run('labc234567'), /^22334/); assert.match(newSeed(), /^l[a-z2-9]{9}$/)
})
