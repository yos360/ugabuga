// Personal dates on the printable calendar (birthdays, events). Everything stays on the device: the list
// lives in localStorage, a calendar file (.ics) from Google / the phone is read in the browser, and the
// same list can be saved as an .ics file to add to the phone's calendar.
// An event: { id, title, y, m (1–12), d, yearly }.

export const MAX_EVENTS = 300
export const MAX_TITLE = 24
const clean = text => String(text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE)
const valid = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d }

export function makeEvent(title, y, m, d, yearly, id = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`) {
  const t = clean(title)
  return t && valid(y, m, d) ? { id, title: t, y, m, d, yearly: !!yearly } : null
}

// "YYYY-M-D" → [titles] for the given [year, monthIndex] list. Yearly events repeat in every year shown
// (29 February shows on 28 February in a year without it).
export function eventsByDay(events, months) {
  const map = new Map()
  const shown = new Set(months.map(([y, m]) => `${y}-${m + 1}`))
  const put = (y, m, d, title) => { if (!shown.has(`${y}-${m}`)) return; const k = `${y}-${m}-${d}`; map.set(k, [...(map.get(k) || []), title]) }
  for (const e of events) {
    if (!e.yearly) { put(e.y, e.m, e.d, e.title); continue }
    for (const y of new Set(months.map(([yy]) => yy))) put(y, e.m, valid(y, e.m, e.d) ? e.d : 28, e.title)
  }
  return map
}

const unescape = text => text.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1')
const escape = text => text.replace(/([,;\\])/g, '\\$1')
const pad = (n, w = 2) => String(n).padStart(w, '0')

// Reads VEVENTs from calendar-file text. Dates only: a timed event lands on its local day. Yearly repeats
// are kept; other repeats (weekly meetings…) keep their first day only, so the page doesn't fill up.
export function parseIcs(text, limit = MAX_EVENTS) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n')
  const out = []
  let cur = null
  for (const line of lines) {
    if (/^BEGIN:VEVENT/i.test(line)) { cur = {}; continue }
    if (/^END:VEVENT/i.test(line)) {
      if (cur?.date && cur.title) { const e = makeEvent(cur.title, ...cur.date, cur.yearly, `ics${out.length}`); if (e) out.push(e) }
      cur = null
      if (out.length >= limit) break
      continue
    }
    if (!cur) continue
    const i = line.indexOf(':')
    if (i < 0) continue
    const name = line.slice(0, i).split(';')[0].toUpperCase(), value = line.slice(i + 1)
    if (name === 'SUMMARY') cur.title = unescape(value)
    else if (name === 'RRULE') cur.yearly = /FREQ=YEARLY/i.test(value)
    else if (name === 'DTSTART') {
      const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/)
      if (!m) continue
      if (m[7]) { const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])); cur.date = [t.getFullYear(), t.getMonth() + 1, t.getDate()] }
      else cur.date = [+m[1], +m[2], +m[3]]
    }
  }
  return out
}

// All-day events; yearly ones repeat every year. Lines end with CRLF as the format requires.
export function buildIcs(events, stamp = new Date()) {
  const now = `${stamp.getUTCFullYear()}${pad(stamp.getUTCMonth() + 1)}${pad(stamp.getUTCDate())}T${pad(stamp.getUTCHours())}${pad(stamp.getUTCMinutes())}${pad(stamp.getUTCSeconds())}Z`
  const day = (y, m, d) => `${pad(y, 4)}${pad(m)}${pad(d)}`
  const rows = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ugabuga.co.il//calendar//HE', 'CALSCALE:GREGORIAN']
  for (const e of events) {
    const next = new Date(e.y, e.m - 1, e.d + 1)
    rows.push('BEGIN:VEVENT', `UID:${e.id}@ugabuga.co.il`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${day(e.y, e.m, e.d)}`,
      `DTEND;VALUE=DATE:${day(next.getFullYear(), next.getMonth() + 1, next.getDate())}`, `SUMMARY:${escape(e.title)}`)
    if (e.yearly) rows.push('RRULE:FREQ=YEARLY')
    rows.push('TRANSP:TRANSPARENT', 'END:VEVENT')
  }
  rows.push('END:VCALENDAR')
  return rows.join('\r\n') + '\r\n'
}

const KEY = 'buga-calendar-events'
export function loadEvents() {
  try { const list = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(list) ? list.map(e => makeEvent(e.title, e.y, e.m, e.d, e.yearly, String(e.id))).filter(Boolean).slice(0, MAX_EVENTS) : [] } catch { return [] }
}
export function saveEvents(events) { try { localStorage.setItem(KEY, JSON.stringify(events)) } catch { /* private mode: the list lives for this visit only */ } }
