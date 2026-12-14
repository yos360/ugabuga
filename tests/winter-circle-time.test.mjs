import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WINTER_PLANS, planMinutes } from '../src/data/winterCircleTime.js'

test('winter circle-time plans: 20 minutes, unique ids, all fields present', () => {
  assert.equal(WINTER_PLANS.length, 6)
  assert.equal(new Set(WINTER_PLANS.map(p => p.id)).size, WINTER_PLANS.length)
  for (const p of WINTER_PLANS) {
    assert.equal(planMinutes(p), 20, p.id)
    for (const k of ['goal', 'question', 'mixed', 'student', 'title', 'emoji']) assert.ok(p[k], `${p.id}.${k}`)
    assert.ok(p.materials.length && p.steps.length >= 3, p.id)
  }
})
