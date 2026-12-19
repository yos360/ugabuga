// The Purim escape room (19.12.2026), built on the shared holiday escape-room kit.
import test from 'node:test'
import assert from 'node:assert/strict'
import { ESCAPE_TRACKS, atbash } from '../src/data/purimEscape.js'
import { codeOf, isRight, codeMatches, lockCards } from '../src/utils/escapeLock.js'

test('purim escape room: five one-digit stations per level, and the answers match the drawings', () => {
  const by = Object.fromEntries(ESCAPE_TRACKS.flatMap(t => t.stations).map(s => [s.id, s])), num = id => Number(by[id].answer)
  for (const t of ESCAPE_TRACKS) {
    assert.equal(t.stations.length, 5)
    for (const s of t.stations) {
      assert.match(s.answer, /^\d$/); assert.ok(s.hints.length >= 2); assert.ok(s.solution.includes(s.answer), s.id)
      for (const a of s.accept) assert.ok(isRight(s, a), `${s.id}: ${a}`)
      assert.ok(!isRight(s, ''))
    }
    const code = codeOf(t), cards = lockCards(t)
    assert.ok(codeMatches(t, code))
    assert.equal(new Set(cards.map(c => c.code)).size, 6)
    assert.deepEqual(cards.filter(c => c.right).map(c => c.code), [code])
  }
  assert.equal(num('gan-feast'), by['gan-feast'].visual.cups)
  assert.equal(num('gan-crown'), by['gan-crown'].visual.gems)
  assert.equal(num('gan-gate'), by['gan-gate'].visual.n)
  assert.equal(num('gan-pur'), by['gan-pur'].visual.pips)
  assert.equal(num('gan-mishloach'), by['gan-mishloach'].visual.total - by['gan-mishloach'].visual.eaten)
  const { rows, cols } = by['school-feast'].visual
  assert.equal(num('school-feast'), rows * cols - 44)
  assert.equal(num('school-years'), by['school-years'].visual.to - by['school-years'].visual.from)
  assert.equal(atbash(by['school-cipher'].visual.word), 'שלוש')
  assert.equal(num('school-pur'), by['school-pur'].visual.target - by['school-pur'].visual.today)
  assert.equal([...by['school-reverse'].visual.word].reverse().join(''), 'שבע')
})

test('atbash swaps the alphabet end to end', () => {
  assert.equal(atbash('אבג'), 'תשר')
  assert.equal(atbash(atbash('מרדכי')), 'מרדכי')
})
