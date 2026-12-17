import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STEPS, ACTIVITIES, SITUATIONS, PEACE } from '../src/data/stopCalmThink.js'

test('counts match what the page promises', () => {
  assert.equal(STEPS.length, 3)
  assert.equal(ACTIVITIES.length, 7)
  assert.equal(SITUATIONS.length, 8)
  assert.equal(PEACE.length, 8)
})

test('every situation has two good options and one different hurtful one', () => {
  for (const s of SITUATIONS) {
    assert.equal(new Set([...s.good, s.hurt]).size, 3, s.id)
  }
})
