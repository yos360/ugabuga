import test from 'node:test'
import assert from 'node:assert/strict'
import { RULES, cleanDuelCode, duelQuestions, hideWrong, newDuelCode, rivalDeadlineMs, seeded, settle } from '../src/utils/duelLogic.js'

test('both phones build the same questions from the same seed', () => {
  const cfg = { topic: 'mixed', diff: 'easy', seed: 'ABCDE123' }
  const a = duelQuestions(cfg), b = duelQuestions(cfg)
  assert.equal(a.length, RULES.rounds)
  assert.deepEqual(a, b)
  assert.notDeepEqual(a.map(q => q.id), duelQuestions({ ...cfg, seed: 'ZZZZZ999' }).map(q => q.id))
  for (const q of a) { assert.ok(q.q && q.options.length >= 2, q.id); assert.ok(q.correct >= 0 && q.correct < q.options.length, q.id) }
})

test('every topic and level gives a full duel', () => {
  for (const topic of ['mixed', 'hanukkah', 'general', 'animals', 'science', 'world', 'israel', 'sports', 'math'])
    for (const diff of ['easy', 'medium', 'hard']) assert.equal(duelQuestions({ topic, diff, seed: 's' }).length, RULES.rounds, `${topic}/${diff}`)
})

test('the faster correct answer gets the bonus, a star and seconds from the rival', () => {
  const r = settle({ ok: true, ms: 3000 }, { ok: true, ms: 7200 })
  assert.deepEqual(r, { me: 150, rival: 100, star: true, bank: 5, faster: true })
  assert.deepEqual(settle({ ok: true, ms: 7200 }, { ok: true, ms: 3000 }), { me: 100, rival: 150, star: false, bank: 0, faster: false })
  assert.equal(settle({ ok: true, ms: 6000 }, { ok: true, ms: 6400 }).bank, 1)
  assert.equal(settle({ ok: true, ms: 9000 }, { ok: false, ms: 2000 }).bank, RULES.wrongSteal)
  assert.deepEqual(settle({ ok: false, ms: 1000 }, { ok: false, ms: 2000 }), { me: 0, rival: 0, star: false, bank: 0, faster: false })
})

test('the golden question doubles the points, and the two sides agree on the score', () => {
  const mine = { ok: true, ms: 4000 }, theirs = { ok: true, ms: 9000 }
  const a = settle(mine, theirs, true), b = settle(theirs, mine, true)
  assert.equal(a.me, 300); assert.equal(a.rival, 200)
  assert.equal(a.me, b.rival); assert.equal(a.rival, b.me)
})

test('lifelines never hide the right answer and always leave two answers', () => {
  const q = { options: ['a', 'b', 'c', 'd'], correct: 2 }
  const rng = seeded('x')
  const half = hideWrong(q, [], 2, rng)
  assert.equal(half.length, 2); assert.ok(!half.includes(2))
  assert.equal(hideWrong(q, half, 1, rng).length, 2)
  const one = hideWrong(q, [], 1, rng)
  assert.equal(one.length, 1)
  assert.equal(hideWrong(q, one, 2, rng).length, 2)
  assert.deepEqual(hideWrong({ options: ['נכון', 'לא נכון'], correct: 0 }, [], 2, rng), [])
})

test('codes are short, clean, and the rival deadline covers every extension', () => {
  assert.match(newDuelCode(), /^[A-Z2-9]{5}$/)
  assert.equal(cleanDuelCode(' ab-c1!2z '), 'ABC12')
  assert.ok(rivalDeadlineMs() > (RULES.seconds + RULES.maxExtra * RULES.extraSeconds) * 1000)
})
