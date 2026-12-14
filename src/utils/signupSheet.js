// Sign-up sheets (רשימת הרשמה) on top of the "מי מביא מה" lists. Pure helpers, tested in tests/signup-sheet.test.mjs.
// A slot with N places is stored as N list items with the same text and cat "s:<slot id>"; each item holds one name.
export const SIGNUP_FREE_MAX = 50 // places per free sheet (the paid sheet will allow more once payments are on)
export const SIGNUP_SLOT_MAX = 30 // places in one slot
const SLOT = /^s:([\w-]{1,24})$/

const placeId = slotId => `${slotId}-${(globalThis.crypto?.randomUUID?.() || String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 6)}`

// Server items → slots [{ id, label, places: [item], taken: [item] }], in list order. `old` keeps an unsaved
// slot that has no places yet (still being typed) and the organizer's wanted number of places.
export function groupSlots(items, old = []) {
  const map = new Map()
  for (const it of items || []) {
    const m = SLOT.exec(it.cat || '')
    const id = m ? m[1] : `i${it.id}` // an item that isn't part of a slot is a one-place slot of its own
    if (!map.has(id)) map.set(id, { id, label: it.text || '', places: [], taken: [] })
    const s = map.get(id)
    const taker = it.takenBy || (it.claims || []).map(c => c.name).join(', ')
    const place = { id: it.id, takenBy: taker }
    s.places.push(place)
    if (taker) s.taken.push(place)
  }
  const out = [...map.values()]
  for (const o of old) if (!map.has(o.id) && !o.places.length) out.push(o)
  return out
}

// Slots → items for the server. Taken places always stay; free places are added or dropped to reach `want`.
export function slotsToItems(slots) {
  const items = []
  let room = SIGNUP_FREE_MAX
  for (const s of slots) {
    const label = String(s.label || '').trim().slice(0, 80)
    if (!label) continue
    const taken = s.places.filter(p => p.takenBy), free = s.places.filter(p => !p.takenBy)
    const want = Math.min(SIGNUP_SLOT_MAX, Math.max(1, s.want ?? s.places.length))
    const size = Math.max(taken.length, Math.min(want, room)) // taken places are never dropped, even past the limit
    const keep = [...taken, ...free.slice(0, size - taken.length)]
    while (keep.length < size) keep.push({ id: placeId(s.id), takenBy: '' })
    room -= keep.length
    for (const p of keep) items.push({ id: p.id, text: label, cat: `s:${s.id}`, takenBy: p.takenBy || '' })
  }
  return items
}

export const signupLink = code => `${globalThis.location?.origin || 'https://ugabuga.co.il'}/hr/${code}`

// Ready-made starting points (?t=<id>). [slot label, places].
export const TEMPLATES = [
  { id: 'parents', emoji: '👩‍🏫', name: 'שיחות הורים', title: 'שיחות הורים', slots: [['16:00', 1], ['16:10', 1], ['16:20', 1], ['16:30', 1], ['16:40', 1], ['16:50', 1], ['17:00', 1], ['17:10', 1]] },
  { id: 'duty', emoji: '🧹', name: 'תורנות הורים', title: 'תורנות הורים בגן', slots: [["יום א'", 2], ["יום ב'", 2], ["יום ג'", 2], ["יום ד'", 2], ["יום ה'", 2]] },
  { id: 'volunteers', emoji: '🙌', name: 'מתנדבים לאירוע', title: 'מתנדבים למסיבת חנוכה', slots: [['הקמה וקישוט', 3], ['כיבוד', 3], ['צילום', 1], ['הפעלה לילדים', 2], ['פירוק וניקיון', 3]] },
  { id: 'meals', emoji: '🍲', name: 'רכבת ארוחות', title: 'ארוחות למשפחה', slots: [["יום א' – ארוחת ערב", 1], ["יום ב' – ארוחת ערב", 1], ["יום ג' – ארוחת ערב", 1], ["יום ד' – ארוחת ערב", 1], ["יום ה' – ארוחת ערב", 1]] },
  { id: 'rides', emoji: '🚗', name: 'הסעות', title: 'הסעות לחוג', slots: [["יום א' – הלוך", 1], ["יום א' – חזור", 1], ["יום ג' – הלוך", 1], ["יום ג' – חזור", 1]] },
]
