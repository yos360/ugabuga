import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PURIM_LEARN, PURIM_TEST, LEARN_BY_SLUG, LEARN_EXTRA } from '../src/data/purimLearn.js'

const ARTS = ['megillah', 'crown', 'flip', 'grogger', 'basket', 'coins', 'table', 'masks', 'hamantaschen', 'walls']

test('purim summaries: fields, unique slugs, related links resolve', () => {
  assert.ok(PURIM_LEARN.length >= 8 && PURIM_LEARN.length <= 12)
  assert.equal(new Set(PURIM_LEARN.map(t => t.slug)).size, PURIM_LEARN.length)
  assert.ok(!LEARN_BY_SLUG.test, '"test" is the test page, not a topic')
  for (const t of PURIM_LEARN) {
    for (const k of ['emoji', 'art', 'title', 'seo', 'desc', 'short']) assert.ok(t[k], `${t.slug}.${k}`)
    assert.ok(ARTS.includes(t.art), `${t.slug} art ${t.art}`)
    assert.ok(t.desc.length >= 80 && t.desc.length <= 220, `${t.slug} desc ${t.desc.length}`)
    assert.ok(t.seo.length <= 90, `${t.slug} seo ${t.seo.length}`)
    assert.ok(t.sections.length >= 3 && t.words.length >= 3 && t.quiz.length >= 3, t.slug)
    for (const r of t.related) assert.ok(LEARN_BY_SLUG[r] || LEARN_EXTRA[r], `${t.slug} -> ${r}`)
  }
})

test('purim test: 15 questions with a valid answer, 6 events, 3 open questions', () => {
  assert.equal(PURIM_TEST.mc.length, 15)
  for (const [q, opts, right] of PURIM_TEST.mc) {
    assert.equal(opts.length, 4, q)
    assert.ok(right >= 0 && right < 4, q)
    assert.equal(new Set(opts).size, 4, q)
  }
  assert.equal(PURIM_TEST.order.length, 6)
  assert.equal(PURIM_TEST.open.length, 3)
})
