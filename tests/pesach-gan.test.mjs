import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PESACH_PLANS, planMinutes } from '../src/data/pesachCircleTime.js'
import { PESACH_STORIES, storyWords, splitForPrint } from '../src/data/pesachKindergartenStories.js'
import { GREETING_GROUPS, ALL_GREETINGS } from '../src/data/pesachGreetings.js'

test('pesach circle-time plans: 20 minutes, all fields present', () => {
  assert.ok(PESACH_PLANS.length >= 5)
  assert.equal(new Set(PESACH_PLANS.map(p => p.id)).size, PESACH_PLANS.length)
  for (const p of PESACH_PLANS) {
    assert.equal(planMinutes(p), 20, p.id)
    for (const k of ['goal', 'question', 'mixed', 'student', 'title']) assert.ok(p[k], `${p.id}.${k}`)
    assert.ok(p.materials.length && p.steps.length >= 3, p.id)
  }
})

test('pesach kindergarten stories: length, questions, activity, print split', () => {
  assert.ok(PESACH_STORIES.length >= 4)
  assert.equal(new Set(PESACH_STORIES.map(s => s.id)).size, PESACH_STORIES.length)
  for (const s of PESACH_STORIES) {
    const w = storyWords(s.paragraphs)
    assert.ok(w >= 240 && w <= 420, `${s.id} has ${w} words`)
    assert.ok(s.questions.length >= 4 && s.questions.length <= 5, s.id)
    assert.ok(s.activity.length > 30 && s.drawPrompt, s.id)
    const [a, b] = splitForPrint(s.paragraphs)
    assert.deepEqual([...a, ...b], s.paragraphs)
    assert.ok(a.length && b.length)
  }
})

test('pesach greetings: unique ids, every group filled, short enough for a printed card', () => {
  assert.equal(new Set(ALL_GREETINGS.map(g => g.id)).size, ALL_GREETINGS.length)
  assert.ok(ALL_GREETINGS.length >= 30)
  for (const g of GREETING_GROUPS) assert.ok(g.greetings.length >= 5, g.id)
  for (const g of ALL_GREETINGS) assert.ok(g.text.length <= 130, `${g.id} is ${g.text.length} chars`)
})
