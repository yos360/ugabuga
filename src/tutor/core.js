// אחד על אחד / Study Desk (owner, 30.12.2026): shared rules of the private-lesson desk. The same file in both sites' repos:
// a change on one side is copied to the other. Site texts live in text.js, site content in content.js.
export const FREE_STUDENTS = 1        // owner, 30.12.2026: one student free, then a monthly pass without a limit
export const GROUP_MAX = 10
export const PASS_DAYS = 30
export const EMAIL = /^[^@\s<>"',;]+@[^@\s<>"',;]+\.[^@\s<>"',;]{2,}$/

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
export const sha = async text => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
export const randomKey = (n = 24) => hex(crypto.getRandomValues(new Uint8Array(n)))
// The room's address comes from the teacher's key, so whoever knows only the students' link can never open it as the teacher.
export const roomOf = async (key, cap = GROUP_MAX) => (await sha(`tutor-room|${key}|${cap}`)).slice(0, 40)

// One line of plain text for names, titles and emails: no links, no markup, no line breaks.
export const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\b(?:https?:\/\/|www\.)\S*/gi, '').replace(/\S+\.(?:com|net|org|io|co|ru|info|xyz|biz|il)(?:\/\S*)?/gi, '').replace(/\s+/g, ' ').trim().slice(0, max)
export const note = (v, max) => String(v ?? '').split(/\r?\n/).map(l => line(l, 400)).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max)
export const mail = v => { const m = String(v ?? '').trim().toLowerCase().slice(0, 120); return EMAIL.test(m) ? m : '' }
// Only a real meeting address goes into an email or behind the "video" button.
export function meetLink(v) {
  let s = String(v ?? '').trim()
  if (/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/i.test(s)) s = `meet.google.com/${s}`
  if (s && !/^https?:\/\//i.test(s)) s = `https://${s}`
  try {
    const u = new URL(s)
    if (u.protocol !== 'https:' || u.username || u.port) return ''
    if (u.hostname === 'meet.google.com' && /^\/(?:[a-z]{3}-[a-z]{4}-[a-z]{3}|lookup\/[\w-]+)$/i.test(u.pathname)) return `https://meet.google.com${u.pathname}`
    if (/(^|\.)zoom\.us$/.test(u.hostname) && /^\/(?:j|s|my)\//.test(u.pathname)) return u.href.slice(0, 300)
    if (u.hostname === 'teams.live.com' || u.hostname === 'teams.microsoft.com') return u.href.slice(0, 400)
  } catch { /* not an address */ }
  return ''
}
export const okZone = z => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return Boolean(z) } catch { return false } }

// The same wall-clock time some days later, also across a clock change. ts in seconds.
const parts = (ts, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ts * 1000)).map(p => [p.type, Number(p.value)]))
export function addDays(ts, days, tz) {
  const a = parts(ts, tz), next = ts + days * 86400, b = parts(next, tz)
  let diff = (a.hour * 60 + a.minute) - (b.hour * 60 + b.minute)
  if (diff > 720) diff -= 1440
  if (diff < -720) diff += 1440
  return next + diff * 60
}

// ---- calendar ----
const stamp = ts => new Date(ts * 1000).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
const icsText = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
// Lines longer than 75 bytes are folded, never in the middle of a letter.
export function fold(s) {
  const enc = new TextEncoder()
  let out = '', n = 0
  for (const ch of s) { const w = enc.encode(ch).length; if (n + w > 73) { out += '\r\n '; n = 1 } out += ch; n += w }
  return out
}
// events: [{ id, ts, min, title, about, where, seq }]
export function ics(events, { domain, name, from, to, cancel = false, now = Math.floor(Date.now() / 1000) }) {
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${domain}//tutor//EN`, 'CALSCALE:GREGORIAN', `METHOD:${cancel ? 'CANCEL' : 'REQUEST'}`]
  for (const e of events) l.push('BEGIN:VEVENT', `UID:${e.id}@${domain}`, `SEQUENCE:${e.seq || 0}`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(e.ts)}`, `DTEND:${stamp(e.ts + e.min * 60)}`,
    `SUMMARY:${icsText(e.title)}`, `DESCRIPTION:${icsText(e.about)}`, ...(e.where ? [`LOCATION:${icsText(e.where)}`, `URL:${e.where}`] : []),
    `ORGANIZER;CN="${String(name).replace(/"/g, '')}":mailto:${from}`, `ATTENDEE;PARTSTAT=NEEDS-ACTION;RSVP=FALSE:mailto:${to}`, `STATUS:${cancel ? 'CANCELLED' : 'CONFIRMED'}`,
    ...(cancel ? [] : ['BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15M', `DESCRIPTION:${icsText(e.title)}`, 'END:VALARM']), 'END:VEVENT')
  return [...l, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}
// Opens a filled event in the teacher's own Google Calendar; one tap there adds a Meet link and Google invites the students itself.
export function googleEvent({ title, ts, min, about, where, guests = [] }) {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(ts)}/${stamp(ts + min * 60)}`, details: about || '' })
  if (where) q.set('location', where)
  if (guests.length) q.set('add', guests.join(','))
  return `https://calendar.google.com/calendar/render?${q}`
}

// ---- answers ----
const num = s => { const m = String(s).match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/); return !m ? null : m[2] ? +m[1] / +m[2] : +m[1] }
const plain = v => String(v ?? '').normalize('NFKC').toLowerCase().replace(/[\u0591-\u05c7]/g, '').replace(/[−–]/g, '-').replace(/[\s$₪,"'׳״]/g, '').replace(/^\+/, '').replace(/\.$/, '')
export function right(item, v) {
  if (item.options) return Number(v) === item.a && String(v) !== ''
  const a = plain(v), b = plain(item.a)
  if (!a) return false
  if (a === b) return true
  const x = num(a), y = num(b)
  return x !== null && y !== null && Math.abs(x - y) < 1e-9
}
// An activity as a room or a homework link accepts it: known fields only, sensible sizes. null = not usable.
export const MAX_ITEMS = 20
export function cleanAct(a) {
  if (!a || typeof a !== 'object') return null
  const t = (v, n) => String(v ?? '').slice(0, n), title = t(a.title, 90)
  if (!title) return null
  if (a.path) return /^\/(?![/\\])[\w\-/.?=&%]{1,160}$/.test(a.path) ? { title, path: a.path } : null
  const items = (Array.isArray(a.items) ? a.items : []).slice(0, MAX_ITEMS).map(x => {
    const q = t(x?.q, 400)
    if (!q) return null
    if (Array.isArray(x.options)) { const options = x.options.slice(0, 6).map(o => t(o, 200)); return options.length > 1 && options[x.a] !== undefined ? { q, options, a: Number(x.a), ...(x.why ? { why: t(x.why, 400) } : {}) } : null }
    return String(x.a ?? '') !== '' ? { q, a: t(x.a, 40), ...(x.ltr ? { ltr: 1 } : {}), ...(x.why ? { why: t(x.why, 400) } : {}) } : null
  }).filter(Boolean)
  if (!items.length) return null
  const text = (Array.isArray(a.text) ? a.text : []).slice(0, 24).map(p => t(p, 1500))
  return { title, items, ...(text.length ? { text } : {}) }
}
// What a student may see: the questions without the answers.
export const hideAnswers = act => act?.items ? { ...act, items: act.items.map(({ q, options, ltr }) => ({ q, ...(options ? { options } : {}), ...(ltr ? { ltr } : {}) })) } : act
