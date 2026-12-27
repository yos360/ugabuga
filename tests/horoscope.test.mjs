import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SIGNS, THOUGHTS, FRIENDS, MISSIONS, reading, signOf } from '../src/data/horoscope.js'
test('banks have 36 different lines, and no two signs share a line on the same day', () => {
  for (const b of [THOUGHTS, FRIENDS, MISSIONS]) { assert.equal(b.length, 36); assert.equal(new Set(b).size, 36) }
  for (let day = 20800; day < 21200; day++) for (const k of ['thought', 'friend', 'mission']) assert.equal(new Set(SIGNS.map((_, i) => reading(i, day)[k])).size, 12)
  for (let i = 0; i < 12; i++) { const seen = new Set(); for (let day = 20800; day < 21800; day++) { const r = reading(i, day); seen.add(r.thought + r.friend + r.mission); assert.notEqual(r.pal.id, SIGNS[i].id) } assert.equal(seen.size, 1000) }
})
test('birthday to sign', () => {
  assert.equal(signOf(21, 3), 'aries'); assert.equal(signOf(20, 3), 'pisces'); assert.equal(signOf(1, 1), 'capricorn'); assert.equal(signOf(31, 12), 'capricorn'); assert.equal(signOf(15, 8), 'leo'); assert.equal(signOf(20, 1), 'aquarius')
})
