// The Passover escape room and learn summaries (20.12.2026), on the shared holiday kits.
import test from 'node:test'
import assert from 'node:assert/strict'
import { ESCAPE_TRACKS, atbash, MNEMONIC, PLAGUES } from '../src/data/pesachEscape.js'
import { PESACH_LEARN, PESACH_TEST, LEARN_BY_SLUG, LEARN_EXTRA } from '../src/data/pesachLearn.js'
import { codeOf, isRight, codeMatches, lockCards } from '../src/utils/escapeLock.js'

test('pesach escape room: five one-digit stations per level, and the answers match the drawings', () => {
  const by = Object.fromEntries(ESCAPE_TRACKS.flatMap(t => t.stations).map(s => [s.id, s])), num = id => Number(by[id].answer), v = id => by[id].visual
  for (const t of ESCAPE_TRACKS) {
    assert.equal(t.stations.length, 5)
    for (const s of t.stations) {
      assert.match(s.answer, /^\d$/); assert.ok(s.hints.length >= 2); assert.ok(s.solution.includes(s.answer), s.id)
      for (const a of s.accept) assert.ok(isRight(s, a), `${s.id}: ${a}`)
    }
    const code = codeOf(t), cards = lockCards(t)
    assert.ok(codeMatches(t, code))
    assert.equal(new Set(cards.map(c => c.code)).size, 6)
    assert.deepEqual(cards.filter(c => c.right).map(c => c.code), [code])
  }
  const r = v('gan-bricks').rows
  assert.equal(num('gan-bricks'), r * (r + 1) / 2)
  assert.equal(num('gan-nile'), v('gan-nile').fish)
  assert.equal(num('gan-frogs'), v('gan-frogs').n)
  assert.equal(num('gan-sea'), v('gan-sea').people)
  assert.equal(num('gan-cups'), v('gan-cups').total - v('gan-cups').empty)
  assert.equal(num('school-wall'), v('school-wall').rows * v('school-wall').cols - v('school-wall').built)
  assert.equal(num('school-plagues'), PLAGUES.indexOf(v('school-plagues').target) + 1)
  assert.equal(num('school-nisan'), v('school-nisan').target - v('school-nisan').today)
  assert.equal(atbash(v('school-cipher').word), 'ארבע')
  assert.equal(num('school-yachatz'), v('school-yachatz').plates * (v('school-yachatz').per - 1))
  // the mnemonic letters are the plagues' first letters (ך is כינים in final form)
  assert.deepEqual(MNEMONIC.map(ch => ch === 'ך' ? 'כ' : ch), PLAGUES.map(p => p.replace('מכת ', '')[0]))
})

test('pesach summaries and test: fields, unique slugs, related links resolve', () => {
  const ARTS = ['pyramids', 'basket', 'frogs', 'sea', 'haggadah', 'questions', 'plate', 'matza', 'cups', 'sons', 'communities']
  assert.equal(PESACH_LEARN.length, 10)
  assert.equal(new Set(PESACH_LEARN.map(t => t.slug)).size, PESACH_LEARN.length)
  assert.ok(!LEARN_BY_SLUG.test)
  for (const t of PESACH_LEARN) {
    for (const k of ['emoji', 'art', 'title', 'seo', 'desc', 'short']) assert.ok(t[k], `${t.slug}.${k}`)
    assert.ok(ARTS.includes(t.art), `${t.slug} art`)
    assert.ok(t.desc.length >= 80 && t.desc.length <= 220, `${t.slug} desc ${t.desc.length}`)
    assert.ok(t.seo.length <= 90, `${t.slug} seo ${t.seo.length}`)
    assert.ok(t.sections.length >= 3 && t.words.length >= 3 && t.quiz.length >= 3, t.slug)
    for (const rel of t.related) assert.ok(LEARN_BY_SLUG[rel] || LEARN_EXTRA[rel], `${t.slug} -> ${rel}`)
  }
  assert.equal(PESACH_TEST.mc.length, 15)
  for (const [q, opts, right] of PESACH_TEST.mc) { assert.equal(new Set(opts).size, 4, q); assert.ok(right >= 0 && right < 4, q) }
  assert.equal(PESACH_TEST.order.length, 6)
  assert.equal(PESACH_TEST.open.length, 3)
})
