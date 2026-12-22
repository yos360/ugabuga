// בוגה טרמפ (thinkabara's CapyPool): the pure part of the carpool schedule (owner, 22.12.2026). Used by the page and by functions/api/group/carpool.js.
// A "drive" is one leg on one date. Its key is the date + 't' (there) or 'b' (back): "2027-01-05t".
export const MAX_FAMILIES = 12, MAX_WEEKS = 40, MAX_KIDS = 6
export const LEGS = ['t', 'b']
export const TYPES = {
  school: { icon: '🏫', label: 'בית ספר', title: 'הסעות לבית הספר', days: [0, 1, 2, 3, 4, 5], to: '07:40', back: '13:45', same: false, there: 'הלוך', home: 'חזור' },
  gan: { icon: '🧸', label: 'גן', title: 'הסעות לגן', days: [0, 1, 2, 3, 4], to: '07:45', back: '16:00', same: false, there: 'הלוך', home: 'חזור' },
  club: { icon: '🎨', label: 'חוג', title: 'הסעות לחוג', days: [1, 3], to: '16:30', back: '18:00', same: true, there: 'הלוך', home: 'חזור' },
  sport: { icon: '⚽', label: 'אימון', title: 'הסעות לאימון', days: [0, 2], to: '17:00', back: '18:30', same: true, there: 'הלוך', home: 'חזור' },
  camp: { icon: '🏕️', label: 'קייטנה', title: 'הסעות לקייטנה', days: [0, 1, 2, 3, 4], to: '07:45', back: '13:15', same: false, there: 'הלוך', home: 'חזור' },
  youth: { icon: '🧢', label: 'תנועת נוער', title: 'הסעות לתנועת הנוער', days: [2, 5], to: '16:45', back: '18:45', same: true, there: 'הלוך', home: 'חזור' },
  other: { icon: '🚗', label: 'משהו אחר', title: 'ההסעות שלנו', days: [1], to: '16:00', back: '18:00', same: true, there: 'הלוך', home: 'חזור' },
}
export const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], DAY_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']
export const COLORS = ['#11806b', '#d9480f', '#1c6dd0', '#a61e4d', '#5f3dc4', '#8a5a00', '#0b7285', '#c2255c', '#2b8a3e', '#364fc7', '#862e9c', '#495057']

const utc = iso => Date.parse(iso + 'T12:00:00Z')
export const addDays = (iso, n) => new Date(utc(iso) + n * 86400000).toISOString().slice(0, 10)
export const weekday = iso => new Date(utc(iso)).getUTCDay()
export const weekStart = iso => addDays(iso, -weekday(iso)) // weeks start on Sunday
export const dateOf = key => key.slice(0, 10)
export const legOf = key => key.slice(10)
export const localToday = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const clock = t => (/^\d\d:\d\d$/.test(t || '') ? t.replace(/^0/, '') : '')

// Every drive of the schedule, in order.
export function drivesOf(sh) {
  const out = [], off = new Set(sh.off || [])
  for (let d = sh.start, i = 0; d <= sh.end && i < MAX_WEEKS * 7 + 7; d = addDays(d, 1), i++) {
    if (!sh.days.includes(weekday(d)) || off.has(d)) continue
    if (sh.to) out.push(d + 't')
    if (sh.back) out.push(d + 'b')
  }
  return out
}
export const canDrive = (fam, key) => fam.drives !== false && !(fam.cant || []).includes(weekday(dateOf(key)) + legOf(key))
export const kidsCount = sh => sh.fams.reduce((n, f) => n + f.kids.length, 0)
export function countDrives(sh, d = sh.d) {
  const n = Object.fromEntries(sh.fams.map(f => [f.id, 0]))
  for (const k of drivesOf(sh)) if (d[k] && d[k] in n) n[d[k]]++
  return n
}
// Fair turns. `keep` holds drives that must not change (id = taken, '' = left open on purpose); everything else is
// given to the family that drove least so far and, on a tie, to the one that has waited longest.
export function assign(sh, keep = {}) {
  const ids = new Set(sh.fams.map(f => f.id)), d = {}, n = Object.fromEntries(sh.fams.map(f => [f.id, 0])), last = Object.fromEntries(sh.fams.map((f, i) => [f.id, i - 1000]))
  const all = drivesOf(sh), held = k => k in keep && (keep[k] === '' || ids.has(keep[k]))
  for (const k of all) if (held(k) && keep[k]) n[keep[k]]++ // turns already promised count from the start
  const pick = (keys, i) => sh.fams.filter(f => keys.every(k => canDrive(f, k))).sort((a, b) => n[a.id] - n[b.id] || last[a.id] - last[b.id])[0]?.id || ''
  const give = (k, id, i) => { d[k] = id; if (id) { n[id]++; last[id] = i } }
  for (let i = 0; i < all.length; i++) {
    const k = all[i]
    if (k in d) continue
    if (held(k)) { d[k] = keep[k]; if (keep[k]) last[keep[k]] = i; continue }
    const mate = legOf(k) === 't' ? dateOf(k) + 'b' : ''
    if (sh.same && mate && sh.back && !held(mate)) {
      const both = pick([k, mate], i)
      if (both) { give(k, both, i); give(mate, both, i); continue }
    }
    give(k, pick([k], i), i)
  }
  return d
}
// "Emma Rose Smith" → "Emma R": a first name and at most one initial, never a full name.
export function kidName(s) {
  const p = String(s || '').replace(/[^\p{L}\p{M}'’. -]/gu, '').replace(/\s+/g, ' ').trim().split(' ')
  return (p[0].slice(0, 14) + (p[1] ? ' ' + [...p[1]][0] + '׳' : '')).trim()
}
export const looksLikeAddress = s => /(?:^|[\s,])[בלמ]?(?:רחוב|רח['׳]|שדרות|שד['׳]|סמטת)\s+\S.{0,30}?\d{1,4}|\b\d{1,6}\s+(?:[A-Za-z.'-]+\s+){1,4}(?:st|street|ave|avenue|rd|road|ct|dr|ln|lane)\b/i.test(String(s || ''))
// One calendar file with every drive of a family (local times, half an hour each).
export function icsOf(sh, famId, code, url) {
  const esc = s => String(s || '').replace(/[\\;,]/g, x => '\\' + x).replace(/\n/g, '\\n'), T = TYPES[sh.type] || TYPES.other
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const plus = (t, m) => { const n = (+t.slice(0, 2) * 60 + +t.slice(3) + m) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + String(n % 60).padStart(2, '0') }
  const ev = drivesOf(sh).filter(k => sh.d[k] === famId).flatMap(k => {
    const t = legOf(k) === 't' ? sh.to : sh.back, day = dateOf(k).replace(/-/g, '')
    return ['BEGIN:VEVENT', `UID:${code}-${k}@ugabuga.co.il`, `DTSTAMP:${stamp}`, `DTSTART:${day}T${plus(t, 0)}00`, 'DURATION:PT30M', `SUMMARY:${esc(`אתם מסיעים: ${sh.title} (${legOf(k) === 't' ? T.there : T.home})`)}`, ...(sh.place ? [`LOCATION:${esc(sh.place)}`] : []), `DESCRIPTION:${esc(url)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:הסעה', 'TRIGGER:-PT45M', 'END:VALARM', 'END:VEVENT']
  })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ugabuga//tramp//HE', ...ev, 'END:VCALENDAR'].join('\r\n')
}
