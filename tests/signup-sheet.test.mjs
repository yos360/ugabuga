import test from 'node:test'
import assert from 'node:assert/strict'
import { groupSlots, slotsToItems, SIGNUP_FREE_MAX } from '../src/utils/signupSheet.js'

test('a new slot with 3 places becomes 3 items with the same text', () => {
  const items = slotsToItems([{ id: 'a1', label: "יום ב' 16:00", places: [], taken: [], want: 3 }])
  assert.equal(items.length, 3)
  assert.ok(items.every(i => i.text === "יום ב' 16:00" && i.cat === 's:a1' && i.takenBy === ''))
  assert.equal(new Set(items.map(i => i.id)).size, 3)
})

test('items group back into slots, with names', () => {
  const slots = groupSlots([
    { id: 'p1', text: 'הקמה', cat: 's:x', takenBy: 'דנה' },
    { id: 'p2', text: 'הקמה', cat: 's:x', takenBy: '' },
    { id: 'p3', text: 'כיבוד', cat: 's:y', takenBy: '' },
  ])
  assert.deepEqual(slots.map(s => [s.id, s.places.length, s.taken.length]), [['x', 2, 1], ['y', 1, 0]])
})

test('shrinking a slot never drops a taken place', () => {
  const [s] = groupSlots([
    { id: 'p1', text: 'a', cat: 's:x', takenBy: 'דנה' },
    { id: 'p2', text: 'a', cat: 's:x', takenBy: 'יוסי' },
    { id: 'p3', text: 'a', cat: 's:x', takenBy: '' },
  ])
  const items = slotsToItems([{ ...s, want: 1 }])
  assert.deepEqual(items.map(i => i.id).sort(), ['p1', 'p2'])
})

test('a free sheet holds at most the free number of places', () => {
  const slots = Array.from({ length: 5 }, (_, n) => ({ id: `s${n}`, label: `slot ${n}`, places: [], taken: [], want: 30 }))
  assert.equal(slotsToItems(slots).length, SIGNUP_FREE_MAX)
})

test('a slot without text is skipped', () => {
  assert.equal(slotsToItems([{ id: 'a', label: '  ', places: [], taken: [], want: 2 }]).length, 0)
})
