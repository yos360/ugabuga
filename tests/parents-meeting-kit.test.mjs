import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addMinutes, makeSlots, YOUNG_ITEMS, OLDER_AREAS, COMPLIMENTS } from '../src/data/parentsMeetingKit.js'

test('addMinutes carries hours and wraps midnight', () => {
  assert.equal(addMinutes('16:55', 10), '17:05')
  assert.equal(addMinutes('23:50', 15), '00:05')
})

test('slots follow each other with the gap', () => {
  const s = makeSlots('16:00', 10, 3, 5)
  assert.deepEqual(s, [{ from: '16:00', to: '16:10' }, { from: '16:15', to: '16:25' }, { from: '16:30', to: '16:40' }])
  assert.equal(new Set(makeSlots('16:00', 7, 40).map(x => x.from)).size, 40)
})

test('sheet texts are unique (used as React keys)', () => {
  for (const list of [YOUNG_ITEMS, OLDER_AREAS.flatMap(a => a.items), COMPLIMENTS]) assert.equal(new Set(list).size, list.length)
})
