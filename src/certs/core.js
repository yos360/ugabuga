// Report cards and certificates (owner, 30.12.2026): the rules, without any screen. The same file in both sites' repos: a change
// on one side is copied to the other. Site texts, scales and certificate types live in text.js. Nothing here talks to a server:
// a class stays in the teacher's browser, in the file they save, or inside the code of a link they send themselves.
export const LIMIT = { students: 60, subjects: 24, note: 500 }
export const MAX_TERMS = 4
const termsOf = card => card.terms?.length || 2, times = n => Array.from({ length: n }, (_, i) => i)
export const newId = () => Math.random().toString(36).slice(2, 9)
export const clean = (v, n = 80) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const long = (v, n = LIMIT.note) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').slice(0, n)

// ---- marks ----
// A scale: { id, label, kind: 'number' | 'points' | 'words', max, steps: [[from, word, tone]] or [[mark, points]] , avg }
// value(): the number behind a mark, or null for a mark that has none ("exempt", "not graded", empty): those never count as zero.
export function value(scale, v) {
  const s = String(v ?? '').trim()
  if (!s) return null
  if (scale.kind === 'points') { const x = scale.steps.find(p => p[0].toLowerCase() === s.toLowerCase()); return x && typeof x[1] === 'number' ? x[1] : null }
  if (scale.kind !== 'number') return null
  const n = Number(s.replace(',', '.').replace(/%$/, ''))
  return Number.isFinite(n) && n >= 0 && n <= scale.max ? n : null
}
export const round = (n, d = 1) => { const k = 10 ** d; return Math.round((n + Number.EPSILON) * k) / k }
export const word = (scale, n) => n === null || scale.kind !== 'number' ? '' : scale.steps.find(s => round(n, 0) >= s[0])?.[1] || ''
// Points back to the nearest mark of the scale; halfway goes up. Of two marks with the same points (A+ and A) the plain one.
export const nearest = (scale, n) => scale.steps.filter(s => typeof s[1] === 'number').reduce((a, b) => b[1] === a[1] || Math.abs(b[1] - n) < Math.abs(a[1] - n) - 1e-9 ? b : a)[0]
const mean = list => { const w = list.reduce((s, x) => s + x[1], 0); return w > 0 ? list.reduce((s, x) => s + x[0] * x[1], 0) / w : null }
const weight = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 && String(v ?? '').trim() !== '' ? n : 1 }

// One subject of one student: both terms, and the year. A year mark the teacher typed wins; a term without a mark is left out.
export function subjectMarks(card, scale, student, subject) {
  const m = student.marks?.[subject.id] || {}, terms = times(termsOf(card)).map(i => value(scale, m.p?.[i])), own = value(scale, m.y)
  let year = own ?? mean(terms.map((t, i) => [t, weight(card.termW?.[i])]).filter(x => x[0] !== null))
  if (own === null && year !== null && card.whole) year = Math.round(year + 1e-9)
  return { terms, year, text: terms.map((_, i) => m.p?.[i] || ''), own: m.y || '', note: m.note || '' }
}
const last = l => [...l].reverse().find(Boolean) || ''
// What the card shows for the year when the teacher typed nothing: a number, the nearest letter, or, in words, the last term's word.
export function yearText(card, scale, student, subject) {
  const x = subjectMarks(card, scale, student, subject)
  if (x.own) return x.own
  if (x.year === null) return last(x.text)
  const said = x.text.filter((t, i) => x.terms[i] !== null)
  if (scale.kind === 'points' && said.every(t => t === said[0])) return said[0]
  return scale.kind === 'points' ? nearest(scale, x.year) : String(round(x.year))
}
// term: 0, 1 or 'year'. The average of the marks that exist, by weight. Subjects marked "not in the average" stay out.
export function average(card, scale, student, term) {
  if (scale.avg === false) return null
  return mean(card.subjects.filter(s => s.count !== false).map(s => { const x = subjectMarks(card, scale, student, s); return [term === 'year' ? x.year : x.terms[term], weight(s.w)] }).filter(x => x[0] !== null))
}
export function subjectAverage(card, scale, subject, term) {
  if (scale.avg === false) return null
  return mean(card.students.map(s => { const x = subjectMarks(card, scale, s, subject); return [term === 'year' ? x.year : x.terms[term], 1] }).filter(x => x[0] !== null))
}

// Where the student is strong, where to go on working, and what improved: always against their own marks, never against the class.
export function reading(card, scale, student, term) {
  const list = card.subjects.map(s => { const x = subjectMarks(card, scale, student, s), raw = term === 'year' ? x.year : x.terms[term]
    const n = raw !== null ? raw / scale.max : rank(scale, term === 'year' ? x.own || last(x.text) : x.text[term])
    // Progress: this term (or the last one that has a mark) against the one before it.
    const seen = x.terms.map((t, i) => t !== null ? t / scale.max : rank(scale, x.text[i])).slice(0, term === 'year' ? undefined : term + 1).filter(t => t !== null)
    return { s, n, up: seen.length > 1 ? seen.at(-1) - seen.at(-2) : 0 } }).filter(x => x.n !== null)
  if (list.length < 3) return { strong: [], grow: [], better: [] }
  const avg = list.reduce((s, x) => s + x.n, 0) / list.length, by = [...list].sort((a, b) => b.n - a.n)
  const strong = by.filter(x => x.n >= Math.max(scale.good ?? 0.85, avg - 1e-9)).slice(0, 3), pick = strong.length ? strong : by.filter(x => x.n > avg + 0.02).slice(0, 2)
  const grow = [...by].reverse().filter(x => !pick.includes(x) && (x.n < (scale.low ?? 0.75) || x.n < avg - 0.08)).slice(0, 2)
  const better = [...list].filter(x => x.up >= 0.05).sort((a, b) => b.up - a.up).slice(0, 2)
  return { strong: pick.map(x => x.s.name), grow: grow.map(x => x.s.name), better: better.map(x => x.s.name) }
}
// A word scale from best to worst: its place, from 1 down to 0. Words that say nothing about level ("exempt") have none.
function rank(scale, v) {
  const s = String(v ?? '').trim()
  if (!s) return null
  if (scale.kind !== 'words') return null
  const l = scale.steps.filter(x => x[1] !== null), i = l.findIndex(x => x[0] === s)
  return i < 0 ? null : 1 - i / Math.max(1, l.length - 1) * 0.6
}

// ---- pasting from Excel or Sheets ----
function cells(text) {
  const t = String(text ?? '').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'), first = t.split('\n').find(l => l.trim()) || '', d = first.includes('\t') || t.includes('\t') ? '\t' : first.includes(';') ? ';' : first.includes(',') ? ',' : '\t'
  const rows = [[]]
  let cur = '', q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += c }
    else if (c === '"' && !cur.trim()) { q = true; cur = '' }
    else if (c === d) { rows.at(-1).push(cur); cur = '' }
    else if (c === '\n') { rows.at(-1).push(cur); cur = ''; rows.push([]) }
    else cur += c
  }
  rows.at(-1).push(cur)
  return rows.map(r => r.map(x => clean(x, LIMIT.note))).filter(r => r.some(Boolean))
}
// → { subjects: [name], rows: [{ name, marks: [text] }] }. The first row is a heading when none of its cells after the name is a mark.
export function parsePaste(text, isMark = () => false) {
  const rows = cells(text)
  if (!rows.length) return { subjects: [], rows: [] }
  const wide = Math.max(...rows.map(r => r.length)), head = wide > 1 && rows.length > 1 && rows[0].slice(1).some(Boolean) && !rows[0].slice(1).some(c => c && (isMark(c) || /^\d+([.,]\d+)?%?$/.test(c)))
  const subjects = head ? rows[0].slice(1).map(c => clean(c, 40)) : [], body = (head ? rows.slice(1) : rows).filter(r => r[0]).slice(0, LIMIT.students)
  return { subjects, rows: body.map(r => ({ name: clean(r[0], 60), marks: r.slice(1) })) }
}
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase()
export const blankStudent = name => ({ id: newId(), name: clean(name, 60), g: '', marks: {}, habits: {}, abs: '', late: '', note: '', strong: null, grow: null })
// Puts a pasted table into the class: known names are updated, new names and new subjects are added, nothing is deleted.
export function mergePaste(card, parsed, term) {
  const subjects = [...card.subjects], students = card.students.map(s => ({ ...s, marks: { ...s.marks } }))
  const cols = parsed.subjects.length ? parsed.subjects.map(n => { if (!n) return null; let s = subjects.find(x => same(x.name, n)); if (!s && subjects.length < LIMIT.subjects) subjects.push(s = { id: newId(), name: n, w: '1' }); return s || null }) : subjects
  for (const r of parsed.rows) {
    let s = students.find(x => same(x.name, r.name))
    if (!s) { if (students.length >= LIMIT.students) break; students.push(s = blankStudent(r.name)) }
    r.marks.forEach((v, i) => { const c = cols[i]; if (!c || !v) return; const m = s.marks[c.id] || {}, p = [...(m.p || [])]; if (term === 'year') s.marks[c.id] = { ...m, y: v }; else { p[term] = v; s.marks[c.id] = { ...m, p } } })
  }
  return { ...card, subjects, students }
}

// ---- a class as a file, and a subject as a link ----
const termOf = t => t === 'year' ? 'year' : [1, 2, 3].includes(Number(t)) ? Number(t) : 0
export function readCard(o, fresh) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.subjects) || !Array.isArray(o.students)) return null
  const id = v => /^[a-z0-9]{1,12}$/i.test(v || '') ? v : newId(), marks = m => Object.fromEntries(Object.entries(m || {}).slice(0, 40).map(([k, x]) => [k, { p: times(MAX_TERMS).map(i => clean(x?.p?.[i], 24)), y: clean(x?.y, 24), note: long(x?.note) }]))
  const pic = v => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v || '') && v.length < 400000 ? v : ''
  return { ...fresh, ...Object.fromEntries(['school', 'klass', 'year', 'teacher', 'principal', 'place', 'date', 'scale', 'design', 'color', 'title'].filter(k => k in o).map(k => [k, clean(o[k], 80)])), key: id(o.key), logo: pic(o.logo), terms: (Array.isArray(o.terms) && o.terms.length ? o.terms : fresh.terms).slice(0, MAX_TERMS).map(t => clean(t, 30)), term: termOf(o.term), whole: Boolean(o.whole),
    termW: times(MAX_TERMS).map(i => clean(o.termW?.[i] ?? '1', 5)), show: { ...fresh.show, ...Object.fromEntries(Object.entries(o.show || {}).filter(([k]) => k in fresh.show).map(([k, v]) => [k, Boolean(v)])) },
    subjects: o.subjects.slice(0, LIMIT.subjects).map(s => ({ id: id(s?.id), name: clean(s?.name, 40), w: clean(s?.w ?? '1', 5), teacher: clean(s?.teacher, 40), count: s?.count !== false })), habits: (Array.isArray(o.habits) ? o.habits : fresh.habits).slice(0, 12).map(h => ({ id: id(h?.id), name: clean(h?.name, 60) })),
    students: o.students.slice(0, LIMIT.students).map(s => ({ ...blankStudent(s?.name), id: id(s?.id), g: ['m', 'f', 't'].includes(s?.g) ? s.g : '', marks: marks(s?.marks), habits: Object.fromEntries(Object.entries(s?.habits || {}).slice(0, 12).map(([k, v]) => [k, clean(v, 24)])), abs: clean(s?.abs, 6), late: clean(s?.late, 6), note: long(s?.note, 900), strong: s?.strong == null ? null : long(s.strong), grow: s?.grow == null ? null : long(s.grow) })) }
}
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pipe = async (u, stream) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(stream)).arrayBuffer())
export const pack = async o => b64(await pipe(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate-raw')))
export async function unpack(code) {
  try { const c = String(code).replace(/\s+/g, ''); if (!/^[\w-]{4,200000}$/.test(c)) return null; const u = await pipe(un64(c), new DecompressionStream('deflate-raw')); return u.length > 2e6 ? null : JSON.parse(new TextDecoder().decode(u)) } catch { return null }
}
// What a subject teacher gets: the names, their own subject and the scale. No other marks, no comments, no attendance.
export const askFor = (card, subject) => ({ v: 1, k: card.key, s: subject.id, n: subject.name, t: card.term, tl: card.terms[card.term] || '', c: card.scale, kl: card.klass, sc: card.school, st: card.students.map(s => [s.id, s.name]) })
export const readAsk = o => o && o.v === 1 && Array.isArray(o.st) && o.s ? { ...o, k: clean(o.k, 12), s: clean(o.s, 12), n: clean(o.n, 40), t: termOf(o.t), tl: clean(o.tl, 30), c: clean(o.c, 12), kl: clean(o.kl, 40), sc: clean(o.sc, 80), st: o.st.slice(0, LIMIT.students).map(x => [clean(x?.[0], 12), clean(x?.[1], 60)]) } : null
// What comes back: [student, mark, comment]. Only that subject and that term change, and only for students of this class.
export function takeAnswer(card, a) {
  if (!a || a.v !== 2 || !Array.isArray(a.r)) return { error: 'code' }
  if (a.k !== card.key) return { error: 'other' }
  const subject = card.subjects.find(s => s.id === a.s)
  if (!subject) return { error: 'subject' }
  const got = new Map(a.r.map(x => [String(x?.[0]), x])), term = termOf(a.t)
  let n = 0
  const students = card.students.map(s => {
    const x = got.get(s.id)
    if (!x || (!x[1] && !x[2])) return s
    n++
    const m = s.marks[a.s] || {}, p = [...(m.p || [])], v = clean(x[1], 24)
    if (v && term !== 'year') p[term] = v
    return { ...s, marks: { ...s.marks, [a.s]: { ...m, p, ...(v && term === 'year' ? { y: v } : {}), note: x[2] ? long(x[2]) : m.note || '' } } }
  })
  return { card: { ...card, students, subjects: card.subjects.map(s => s.id === a.s && a.by ? { ...s, teacher: clean(a.by, 40) } : s) }, n, subject: subject.name }
}
export const move = (list, i, d) => { const l = [...list], j = i + d; if (j < 0 || j >= l.length) return list;[l[i], l[j]] = [l[j], l[i]]; return l }
// Taking a term out of the year: its marks go with it.
export const setTerms = (card, terms) => ({ ...card, terms, term: card.term !== 'year' && card.term >= terms.length ? terms.length - 1 : card.term, students: terms.length >= card.terms.length ? card.students : card.students.map(s => ({ ...s, marks: Object.fromEntries(Object.entries(s.marks).map(([k, m]) => [k, { ...m, p: (m.p || []).slice(0, terms.length) }])) })) })
// How many students still miss a mark in a subject, for "who has finished".
export const missing = (card, subject) => card.students.filter(s => { const m = s.marks[subject.id]; return !(card.term === 'year' ? m?.y || (m?.p || []).some(Boolean) : m?.p?.[card.term]) }).length
