import test from 'node:test'
import assert from 'node:assert/strict'
import { groupSlots, slotsToItems, slotText, parseSlotText, joinTaker, splitTaker, makeTimeSlots, makeDaySlots, packKind, unpackKind, openLines, sheetRows, sheetCsv, SIGNUP_PLACES_MAX } from '../src/utils/signupSheet.js'

test('a new slot with 3 places becomes 3 items with the same text', () => {
  const items = slotsToItems([{ id: 'a1', label: "יום ב'", date: '22.12', time: '16:00', places: [], taken: [], want: 3 }])
  assert.equal(items.length, 3)
  assert.ok(items.every(i => i.text === "יום ב' · 22.12 · 16:00" && i.cat === 's:a1' && i.takenBy === ''))
  assert.equal(new Set(items.map(i => i.id)).size, 3)
})

test('slot text round-trips label, date and time', () => {
  for (const s of [{ label: 'הקמה', date: '', time: '' }, { label: "יום ב'", date: '22.12', time: '' }, { label: '', date: '22.12', time: '16:10' }, { label: 'שיחה', date: '', time: '9:30' }])
    assert.deepEqual(parseSlotText(slotText(s)), s)
})

test('items group back into slots, with names', () => {
  const slots = groupSlots([
    { id: 'p1', text: 'הקמה', cat: 's:x', takenBy: 'דנה' },
    { id: 'p2', text: 'הקמה', cat: 's:x', takenBy: '' },
    { id: 'p3', text: 'כיבוד', cat: 's:y', takenBy: '' },
  ])
  assert.deepEqual(slots.map(s => [s.id, s.label, s.places.length, s.taken.length]), [['x', 'הקמה', 2, 1], ['y', 'כיבוד', 1, 0]])
})

test('shrinking a slot never drops a taken place', () => {
  const [s] = groupSlots(['דנה', 'יוסי', ''].map((t, i) => ({ id: `p${i}`, text: 'a', cat: 's:x', takenBy: t })))
  assert.deepEqual(slotsToItems([{ ...s, want: 1 }]).map(i => i.id).sort(), ['p0', 'p1'])
})

test('a sheet holds at most the places limit', () => {
  const slots = Array.from({ length: 5 }, (_, n) => ({ id: `s${n}`, label: `slot ${n}`, places: [], taken: [], want: 50 }))
  assert.equal(slotsToItems(slots).length, SIGNUP_PLACES_MAX)
})

test('name and note share one 40-character field', () => {
  const t = joinTaker('דנה כהן', 'עוגת שוקולד בלי אגוזים ובלי גלוטן')
  assert.ok(t.length <= 40)
  assert.equal(splitTaker(t).name, 'דנה כהן')
  assert.deepEqual(splitTaker('יוסי'), { name: 'יוסי', note: '' })
})

test('conference times and meal-train days are generated', () => {
  const t = makeTimeSlots('2026-12-22', '16:00', '17:00', 10)
  assert.deepEqual(t.map(s => s.time), ['16:00', '16:10', '16:20', '16:30', '16:40', '16:50'])
  assert.equal(t[0].date, '22.12')
  const d = makeDaySlots('2026-12-20', 3)
  assert.deepEqual(d.map(s => s.date), ['20.12', '21.12', '22.12'])
  assert.match(d[0].label, /^יום א'/)
})

test('template and hide-names flag fit the spare detail', () => {
  assert.deepEqual(unpackKind(packKind('parents', true)), { tpl: 'parents', hide: true })
  assert.ok(packKind('potluck', true).length <= 10)
  assert.deepEqual(unpackKind(''), { tpl: 'other', hide: false })
})

test('the reminder names only slots with a free place', () => {
  const slots = groupSlots([
    { id: 'a', text: 'הקמה · 22.12', cat: 's:x', takenBy: 'דנה' }, { id: 'b', text: 'הקמה · 22.12', cat: 's:x', takenBy: '' }, { id: 'c', text: 'הקמה · 22.12', cat: 's:x', takenBy: '' },
    { id: 'd', text: 'צילום', cat: 's:y', takenBy: 'יוסי' }, { id: 'e', text: 'כיבוד', cat: 's:z', takenBy: '' },
  ])
  assert.deepEqual(openLines(slots), ['• הקמה · 22.12: עוד 2 מקומות', '• כיבוד'])
  assert.deepEqual(openLines(slots, 1), ['• הקמה · 22.12: עוד 2 מקומות', 'ועוד משבצת אחת פנויה'])
})

test('the printed table has a line for every place, and hides names when asked', () => {
  const sent = groupSlots([{ id: 'a', text: 'הקמה', cat: 's:x', takenBy: 'דנה · עד הסוף' }, { id: 'b', text: 'הקמה', cat: 's:x', takenBy: '' }])
  assert.deepEqual(sheetRows(sent).map(r => [r.label, r.name, r.note, r.first]), [['הקמה', 'דנה', 'עד הסוף', true], ['הקמה', '', '', false]])
  assert.deepEqual(sheetRows(sent, false).map(r => r.name), ['תפוס', ''])
  assert.equal(sheetRows([{ id: 'n', label: "יום א'", date: '', time: '', places: [], taken: [], want: 3 }]).length, 3)
})

test('the Excel file keeps Hebrew and never runs a formula', () => {
  const csv = sheetCsv(groupSlots([{ id: 'a', text: 'עוגה "גדולה"', cat: 's:x', takenBy: '=1+1' }]))
  assert.ok(csv.startsWith('\ufeff"משבצת"'))
  assert.ok(csv.includes('"עוגה ""גדולה"""') && csv.includes(`"'=1+1"`))
})
