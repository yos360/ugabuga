import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TUBISHVAT_LEARN, TUBISHVAT_TEST, LEARN_BY_SLUG, LEARN_EXTRA } from '../src/data/tuBishvatLearn.js'
import { TUBISHVAT_PLANS, planMinutes } from '../src/data/tuBishvatCircleTime.js'
import { TUBISHVAT_STORIES, storyWords, splitForPrint } from '../src/data/tuBishvatKindergartenStories.js'

test('tu bishvat summaries: fields, unique slugs, related links resolve', () => {
  assert.ok(TUBISHVAT_LEARN.length >= 8)
  assert.equal(new Set(TUBISHVAT_LEARN.map(t => t.slug)).size, TUBISHVAT_LEARN.length)
  for (const t of TUBISHVAT_LEARN) {
    for (const k of ['emoji', 'art', 'title', 'seo', 'desc', 'short']) assert.ok(t[k], `${t.slug}.${k}`)
    assert.ok(t.desc.length >= 80 && t.desc.length <= 220, `${t.slug} desc ${t.desc.length}`)
    assert.ok(t.sections.length >= 3 && t.words.length >= 3 && t.quiz.length >= 3, t.slug)
    for (const r of t.related) assert.ok(LEARN_BY_SLUG[r] || LEARN_EXTRA[r], `${t.slug} -> ${r}`)
  }
})

test('tu bishvat test: 15 questions with a valid answer, 6 events, 3 open questions', () => {
  assert.equal(TUBISHVAT_TEST.mc.length, 15)
  for (const [q, opts, right] of TUBISHVAT_TEST.mc) {
    assert.equal(opts.length, 4, q)
    assert.ok(right >= 0 && right < 4, q)
    assert.equal(new Set(opts).size, 4, q)
  }
  assert.equal(TUBISHVAT_TEST.order.length, 6)
  assert.equal(TUBISHVAT_TEST.open.length, 3)
})

test('tu bishvat circle-time plans: 20 minutes, all fields present', () => {
  assert.ok(TUBISHVAT_PLANS.length >= 5)
  assert.equal(new Set(TUBISHVAT_PLANS.map(p => p.id)).size, TUBISHVAT_PLANS.length)
  for (const p of TUBISHVAT_PLANS) {
    assert.equal(planMinutes(p), 20, p.id)
    for (const k of ['goal', 'question', 'mixed', 'student', 'title']) assert.ok(p[k], `${p.id}.${k}`)
    assert.ok(p.materials.length && p.steps.length >= 3, p.id)
  }
})

test('tu bishvat kindergarten stories: length, questions, activity, print split', () => {
  assert.ok(TUBISHVAT_STORIES.length >= 4)
  assert.equal(new Set(TUBISHVAT_STORIES.map(s => s.id)).size, TUBISHVAT_STORIES.length)
  for (const s of TUBISHVAT_STORIES) {
    const w = storyWords(s.paragraphs)
    assert.ok(w >= 240 && w <= 420, `${s.id} has ${w} words`)
    assert.ok(s.questions.length >= 4 && s.questions.length <= 5, s.id)
    assert.ok(s.activity.length > 30 && s.drawPrompt, s.id)
    const [a, b] = splitForPrint(s.paragraphs)
    assert.deepEqual([...a, ...b], s.paragraphs)
    assert.ok(a.length && b.length)
  }
})
