import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PURIM_PLANS, planMinutes } from '../src/data/purimCircleTime.js'
import { PURIM_STORIES, storyWords, splitForPrint } from '../src/data/purimKindergartenStories.js'
import { GREETING_GROUPS, ALL_GREETINGS } from '../src/data/purimGreetings.js'

test('purim circle-time plans: 20 minutes, all fields present', () => {
  assert.ok(PURIM_PLANS.length >= 5)
  assert.equal(new Set(PURIM_PLANS.map(p => p.id)).size, PURIM_PLANS.length)
  for (const p of PURIM_PLANS) {
    assert.equal(planMinutes(p), 20, p.id)
    for (const k of ['goal', 'question', 'mixed', 'student', 'title']) assert.ok(p[k], `${p.id}.${k}`)
    assert.ok(p.materials.length && p.steps.length >= 3, p.id)
  }
})

test('purim kindergarten stories: length, questions, activity, print split', () => {
  assert.ok(PURIM_STORIES.length >= 4)
  assert.equal(new Set(PURIM_STORIES.map(s => s.id)).size, PURIM_STORIES.length)
  for (const s of PURIM_STORIES) {
    const w = storyWords(s.paragraphs)
    assert.ok(w >= 240 && w <= 420, `${s.id} has ${w} words`)
    assert.ok(s.questions.length >= 4 && s.questions.length <= 5, s.id)
    assert.ok(s.activity.length > 30 && s.drawPrompt, s.id)
    const [a, b] = splitForPrint(s.paragraphs)
    assert.deepEqual([...a, ...b], s.paragraphs)
    assert.ok(a.length && b.length)
  }
})

test('purim greetings: unique ids, every group filled, short enough for a printed card', () => {
  assert.equal(new Set(ALL_GREETINGS.map(g => g.id)).size, ALL_GREETINGS.length)
  assert.ok(ALL_GREETINGS.length >= 30)
  for (const g of GREETING_GROUPS) assert.ok(g.greetings.length >= 5, g.id)
  for (const g of ALL_GREETINGS) assert.ok(g.text.length <= 130, `${g.id} is ${g.text.length} chars`)
})
