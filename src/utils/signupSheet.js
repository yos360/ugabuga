// Sign-up sheets (רשימת הרשמה) on top of the "מי מביא מה" lists. Pure helpers, tested in tests/signup-sheet.test.mjs.
// A slot with N places is stored as N list items with the same text and cat "s:<slot id>"; each item holds one name.
// The free sheet matches Thinkabara's free sign-up sheet (owner, 14.12.2026): up to 50 sign-ups, slots with a date,
// a time and room for several people, a note next to each name, and an option to hide names. Paid extras come later.
export const SIGNUP_SLOT_MAX = 50 // places in one slot
export const SIGNUP_PLACES_MAX = 150 // places on one sheet (list items)
const SLOT = /^s:([\w-]{1,24})$/
const SEP = ' · '
export const HIDE = '⁣' // invisible mark at the start of the sheet note: names are hidden from other guests

const placeId = slotId => `${slotId}-${(globalThis.crypto?.randomUUID?.() || String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 6)}`
const isDate = s => /^\d{1,2}\.\d{1,2}(\.\d{2,4})?$/.test(s)
const isTime = s => /^\d{1,2}:\d{2}$/.test(s)

// "יום ב' · 22.12 · 16:00" ⇄ { label, date, time }
export function slotText({ label = '', date = '', time = '' }) {
  return [String(label).trim(), String(date).trim(), String(time).trim()].filter(Boolean).join(SEP).slice(0, 80)
}
export function parseSlotText(text) {
  const parts = String(text || '').split(SEP).filter(x => x !== '')
  let time = '', date = ''
  if (parts.length && isTime(parts.at(-1))) time = parts.pop()
  if (parts.length && isDate(parts.at(-1))) date = parts.pop()
  return { label: parts.join(SEP), date, time }
}
// A guest's name and note share one 40-character field: "דנה · עוגת שוקולד".
export const MAX_NAME = 22, MAX_NOTE = 40 - MAX_NAME - SEP.length
export const joinTaker = (name, note) => [String(name).trim().slice(0, MAX_NAME), String(note || '').trim().slice(0, MAX_NOTE)].filter(Boolean).join(SEP)
export function splitTaker(s) {
  const i = String(s || '').indexOf(SEP)
  return i < 0 ? { name: s || '', note: '' } : { name: s.slice(0, i), note: s.slice(i + SEP.length) }
}

// Server items → slots [{ id, label, date, time, places: [item], taken: [item] }], in list order. `old` keeps an
// unsaved slot that has no places yet (still being typed) and the organizer's wanted number of places.
export function groupSlots(items, old = []) {
  const map = new Map()
  for (const it of items || []) {
    const m = SLOT.exec(it.cat || '')
    const id = m ? m[1] : `i${it.id}` // an item that isn't part of a slot is a one-place slot of its own
    if (!map.has(id)) map.set(id, { id, ...parseSlotText(it.text), places: [], taken: [] })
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
  let room = SIGNUP_PLACES_MAX
  for (const s of slots) {
    const text = slotText(s)
    if (!text) continue
    const taken = s.places.filter(p => p.takenBy), free = s.places.filter(p => !p.takenBy)
    const want = Math.min(SIGNUP_SLOT_MAX, Math.max(1, s.want ?? s.places.length))
    const size = Math.max(taken.length, Math.min(want, room)) // taken places are never dropped
    const keep = [...taken, ...free.slice(0, size - taken.length)]
    while (keep.length < size) keep.push({ id: placeId(s.id), takenBy: '' })
    room -= keep.length
    for (const p of keep) items.push({ id: p.id, text, cat: `s:${s.id}`, takenBy: p.takenBy || '' })
  }
  return items
}

// What is still open, for the organizer's reminder message: "• הקמה · 22.12: עוד 2 מקומות". Long sheets are cut with a count.
export function openLines(slots, max = 12) {
  const open = slots.map(s => ({ text: slotText(s), n: s.places.length - s.taken.length })).filter(s => s.n > 0 && s.text)
  const lines = open.slice(0, max).map(s => `• ${s.text}${s.n > 1 ? `: עוד ${s.n} מקומות` : ''}`)
  if (open.length > max) lines.push(`ועוד ${open.length - max === 1 ? 'משבצת אחת פנויה' : `${open.length - max} משבצות פנויות`}`)
  return lines
}
// One row for every place, for the printed table and the Excel file. A sheet that was not sent yet uses `want`.
export function sheetRows(slots, showNames = true) {
  return slots.filter(s => slotText(s)).flatMap(s => {
    const base = { label: s.label, date: s.date, time: s.time }
    const names = s.places.map(p => p.takenBy ? (showNames ? splitTaker(p.takenBy) : { name: 'תפוס', note: '' }) : { name: '', note: '' })
    const want = Math.min(SIGNUP_SLOT_MAX, Math.max(1, names.length, s.want ?? 0))
    while (names.length < want) names.push({ name: '', note: '' })
    return names.map((n, i) => ({ ...base, ...n, first: i === 0 }))
  })
}
// CSV that Excel opens in Hebrew. Text that would run as a formula gets a leading apostrophe.
export function sheetCsv(slots) {
  const cell = v => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`
  return '\ufeff' + [['משבצת', 'תאריך', 'שעה', 'שם', 'הערה'], ...sheetRows(slots).map(r => [r.label, r.date, r.time, r.name, r.note])].map(r => r.map(cell).join(',')).join('\r\n')
}

export const signupLink = code => `${globalThis.location?.origin || 'https://ugabuga.co.il'}/hr/${code}`

let seq = 0
export const slotId = () => `s${Date.now().toString(36)}${(seq++).toString(36)}`
const pad = n => String(n).padStart(2, '0')
const hm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`
const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null }
// ISO date (yyyy-mm-dd from <input type=date>) → "22.12"
export const shortDate = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? `${+m[3]}.${+m[2]}` : '' }
// Parent-teacher conference times: every `minutes` from start to end on one date, one place each.
export function makeTimeSlots(isoDate, start, end, minutes) {
  const a = toMin(start), b = toMin(end), step = Math.max(5, Number(minutes) || 10), out = []
  if (a == null || b == null || b <= a) return out
  for (let t = a; t + step <= b && out.length < 60; t += step) out.push({ id: slotId(), label: '', date: shortDate(isoDate), time: hm(t), places: [], taken: [], want: 1 })
  return out
}
const DAYS = ['יום א\'', 'יום ב\'', 'יום ג\'', 'יום ד\'', 'יום ה\'', 'יום ו\'', 'שבת']
// Meal train: one slot per day from a start date.
export function makeDaySlots(isoDate, days, label = 'ארוחת ערב') {
  const out = [], start = Date.parse(`${isoDate}T12:00:00Z`)
  if (Number.isNaN(start)) return out
  for (let i = 0; i < Math.min(31, Math.max(1, days)); i++) {
    const d = new Date(start + i * 86400000)
    out.push({ id: slotId(), label: `${DAYS[d.getUTCDay()]} – ${label}`, date: `${d.getUTCDate()}.${d.getUTCMonth() + 1}`, time: '', places: [], taken: [], want: 1 })
  }
  return out
}

// Ready-made sheets (?t=<id>), like Thinkabara's presets. claim / taken = the words on the buttons.
export const TEMPLATES = [
  { id: 'parents', emoji: '👩‍🏫', name: 'שיחות הורים', title: 'שיחות הורים — כיתה ___', claim: '✓ לקבוע את השעה', taken: 'נקבע', notePh: 'הורה של…', hideNames: true, times: true },
  { id: 'bring', emoji: '🧺', name: 'מי מביא מה', title: 'מסיבת הכיתה — מי מביא מה?', claim: '🙋 אני מביא/ה', taken: 'מביא/ה', notePh: 'למשל: 2 בקבוקים',
    slots: ['עוגה', 'עוגיות', 'שתייה', 'מים', 'פירות', 'ירקות חתוכים', 'חטיפים', 'צלחות', 'כוסות', 'מפיות'].map(l => [l, 1]) },
  { id: 'potluck', emoji: '🥘', name: 'ארוחה משותפת', title: 'ארוחה משותפת אצל ___', claim: '🙋 אני מביא/ה', taken: 'מביא/ה', notePh: 'למשל: פשטידת ירקות',
    slots: [['מנה עיקרית', 2], ['תוספת', 2], ['סלט', 2], ['לחם', 1], ['קינוח', 2], ['שתייה', 1], ['כלים חד־פעמיים', 1]] },
  { id: 'help', emoji: '🙌', name: 'מתנדבים', title: 'מתנדבים ל___', claim: '🙋 אני מתנדב/ת', taken: '', notePh: 'למשל: יכול/ה להישאר עד הסוף',
    slots: [['הקמה וקישוט', 3], ['עמדת קבלה', 2], ['כיבוד', 2], ['הפעלה לילדים', 4], ['צילום', 1], ['פירוק וניקיון', 3]] },
  { id: 'duty', emoji: '🧹', name: 'תורנות הורים', title: 'תורנות הורים בגן', claim: '🙋 אני תורן/ית', taken: '', notePh: '',
    slots: [["יום א'", 2], ["יום ב'", 2], ["יום ג'", 2], ["יום ד'", 2], ["יום ה'", 2]] },
  { id: 'meals', emoji: '🍲', name: 'רכבת ארוחות', title: 'ארוחות למשפחת ___', claim: '🙋 אני מביא/ה ארוחה', taken: 'מביא/ה ארוחה', notePh: 'למשל: לזניה, מגיעה ב-18:00', days: true },
  { id: 'rides', emoji: '🚗', name: 'הסעות', title: 'הסעות ל___', claim: '🙋 אני מסיע/ה', taken: 'מסיע/ה', notePh: 'למשל: 3 מקומות ברכב',
    slots: [["יום א' – הלוך", 1], ["יום א' – חזור", 1], ["יום ג' – הלוך", 1], ["יום ג' – חזור", 1]] },
  { id: 'other', emoji: '📋', name: 'רשימה אחרת', title: '', claim: '✋ להירשם', taken: '', notePh: '', slots: [] },
]
export const templateOf = id => TEMPLATES.find(t => t.id === id) || TEMPLATES.at(-1)
// The sheet keeps its template and the hide-names choice in the list's spare `time` detail (10 characters):
// "t:parents!" = template "parents", names hidden. Guests then see the template's button words.
export const packKind = (tpl, hide) => `t:${tpl}${hide ? '!' : ''}`.slice(0, 10)
export function unpackKind(v) {
  const m = /^t:([a-z]{1,7})(!?)$/.exec(v || '')
  return m ? { tpl: m[1], hide: Boolean(m[2]) } : { tpl: 'other', hide: false }
}
