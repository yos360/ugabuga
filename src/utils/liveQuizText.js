// Buga Live: questions that come from outside (a spreadsheet, a Word page, a friend's link) and go back out as a link.
// Pure functions, no DOM, so node tests can run them. Nothing here talks to a server.
import { liveQuestionProblem } from './liveQuizDb.js'

export const MAX_QUESTIONS = 50, Q_LEN = 240, A_LEN = 120
const tidy = (s, n) => String(s ?? '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, n)
const mix = (list, rng) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// One question. `right` is the index of the correct answer in `answers`, or -1 when the text does not say.
function build(text, answers, right, shuffle, rng) {
  const q = tidy(text, Q_LEN), list = []
  answers.forEach((a, i) => { const t = tidy(a, A_LEN); if (t && !list.some(x => x.t === t)) list.push({ t, ok: i === right }); else if (t && i === right) list.find(x => x.t === t).ok = true })
  if (!q || list.length < 2) return null
  const win = list.find(x => x.ok)
  let four = list.slice(0, 4)
  if (win && !four.includes(win)) four = [...list.slice(0, 3), win]
  if (shuffle) four = mix(four, rng)
  return { q, options: four.map(x => x.t), correct: win ? four.indexOf(win) : null }
}

// Cells of a pasted table. Excel and Sheets put a cell with a line break or a quote inside "…".
export function cells(text, sep) {
  const rows = []; let row = [], cell = '', open = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (open) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++ } else open = false }
    else if (c === '"' && !cell.trim() && /^"(?:[^"]|"")*"\s*(?:$|\n)/.test(text.slice(i).split(sep)[0] + '\n')) { open = true; cell = '' }
    else if (c === sep) { row.push(cell); cell = '' }
    else if (c === '\n') { rows.push([...row, cell]); row = []; cell = '' }
    else cell += c
  }
  rows.push([...row, cell])
  return rows.map(r => r.map(x => tidy(x, 400))).filter(r => r.some(Boolean))
}

const LETTER = /^\s*([*✓✔]?)\s*\(?([אבגדהו]|[a-fA-F])['׳]?(?:[.):]\s*|\s*[-–]\s+)(.+)$/
const KEY = /^\s*(?:ה?תשובה(?:\s+ה?נכונה)?|answer|correct(?:\s+answer)?)\s*[:\-–]\s*(.+)$/i
const NUMBER = /^\s*(?:שאלה\s*)?\d{1,3}\s*[.):\-–]\s*/
const order = ch => { const i = 'אבגדהו'.indexOf(ch); return i >= 0 ? i : 'abcdef'.indexOf(ch.toLowerCase()) }

// A page of text: a question, its answers under it, a star next to the right one (or a line "תשובה: ב").
function fromText(text, rng) {
  const lines = text.split('\n').map(l => l.trimEnd()), lettered = lines.filter(l => LETTER.test(l)).length >= 2
  const out = []; let cur = null, skipped = 0
  const close = () => {
    if (!cur) return
    let right = cur.answers.findIndex(a => a.star)
    if (right < 0 && cur.key) { const k = cur.key.replace(/['׳.)]/g, '').trim(), at = k.length === 1 ? order(k) : -1; right = at >= 0 ? at : cur.answers.findIndex(a => tidy(a.t) === tidy(cur.key)) }
    const item = build(cur.q.join(' ').replace(NUMBER, ''), cur.answers.map(a => a.t), right, false, rng)
    item ? out.push(item) : skipped++
    cur = null
  }
  for (const line of lines) {
    if (!line.trim()) { if (!lettered) close(); continue }
    const key = KEY.exec(line), a = lettered ? LETTER.exec(line) : null
    if (key && cur?.answers.length) { cur.key = key[1]; continue }
    if (a && cur) { cur.answers.push({ t: a[3].replace(/\s*[*✓✔]\s*$/, ''), star: Boolean(a[1]) || /[*✓✔]\s*$/.test(a[3]) }); continue }
    if (!lettered && cur) { const star = /^\s*[*✓✔]|[*✓✔]\s*$/.test(line); cur.answers.push({ t: line.replace(/^\s*[*✓✔•-]\s*|\s*[*✓✔]\s*$/g, ''), star }); continue }
    if (cur?.answers.length) close()
    cur = cur || { q: [], answers: [], key: '' }
    cur.q.push(line)
  }
  close()
  return { kind: 'text', questions: out, skipped }
}

function fromTable(rows, rng) {
  const head = rows[0].map(c => c.toLowerCase()), at = re => head.findIndex(c => re.test(c))
  const numbered = head.map((c, i) => /^(?:תשובה|אפשרות|answer|option)\s*\d/.test(c) ? i : -1).filter(i => i >= 0)
  const titled = head.some(c => /^(?:ה?שאלה|question|מושג|term)/.test(c)) && head.some(c => /תשובה|נכונ|answer|correct|הגדרה|definition|פירוש/.test(c))
  const body = titled ? rows.slice(1) : rows, out = []; let skipped = 0
  const add = item => item ? out.push(item) : skipped++
  if (titled && numbered.length >= 2) {
    const qi = Math.max(0, at(/^(?:ה?שאלה|question)/)), ci = head.findIndex((c, i) => !numbered.includes(i) && /נכונ|correct/.test(c))
    for (const r of body) {
      const list = numbered.map(i => r[i] || ''), c = (r[ci] || '').trim()
      add(build(r[qi], list, /^[1-6]$/.test(c) ? Number(c) - 1 : c ? list.indexOf(c) : -1, false, rng))
    }
    return { kind: 'table', questions: out, skipped }
  }
  if (body.length >= 2 && body.every(r => r.filter(Boolean).length === 2)) {
    const pairs = body.map(r => r.filter(Boolean)), pool = [...new Set(pairs.map(p => tidy(p[1], A_LEN)))]
    for (const [term, def] of pairs) add(build(term, [def, ...mix(pool.filter(x => x !== tidy(def, A_LEN)), rng).slice(0, 3)], 0, true, rng))
    return { kind: 'pairs', questions: out, skipped }
  }
  for (const r of body) add(build(r[0], r.slice(1, 5), 0, true, rng))
  return { kind: 'table', questions: out, skipped }
}

/** Pasted text → { kind: 'table' | 'pairs' | 'text' | '', questions, skipped }. `correct` is null when the text did not mark the answer. */
export function readQuestions(raw, rng = Math.random) {
  const text = String(raw ?? '').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/^\n+|\s+$/g, '')
  if (!text.trim()) return { kind: '', questions: [], skipped: 0 }
  const lines = text.split('\n').filter(l => l.trim()), share = sep => lines.filter(l => l.includes(sep)).length / lines.length
  const letters = lines.filter(l => LETTER.test(l)).length >= 2
  const sep = text.includes('\t') && share('\t') >= 0.5 ? '\t' : letters ? '' : ['|', ';', ','].find(s => share(s) >= 0.8)
  const got = sep ? fromTable(cells(text, sep), rng) : fromText(text, rng)
  const extra = Math.max(0, got.questions.length - MAX_QUESTIONS)
  return { ...got, questions: got.questions.slice(0, MAX_QUESTIONS), skipped: got.skipped + extra }
}

// The whole quiz travels inside the link, after the #, so it is never sent to the site.
const to64 = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const from64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

export async function packQuiz({ title, seconds, questions }) {
  const bytes = new TextEncoder().encode(JSON.stringify([title || '', seconds || 20, questions.map(x => [x.q, x.options, x.correct])]))
  return typeof CompressionStream === 'undefined' ? `0${to64(bytes)}` : `1${to64(await through(bytes, new CompressionStream('deflate-raw')))}`
}
export async function unpackQuiz(code) {
  try {
    const raw = from64(code.slice(1)), bytes = code[0] === '1' ? await through(raw, new DecompressionStream('deflate-raw')) : raw
    const [title, seconds, list] = JSON.parse(new TextDecoder().decode(bytes))
    const questions = list.slice(0, MAX_QUESTIONS).map(([q, options, correct]) => ({ q: tidy(q, Q_LEN), options: options.slice(0, 4).map(o => tidy(o, A_LEN)), correct }))
    return liveQuestionProblem(questions) ? null : { title: tidy(title, 80), seconds: [5, 10, 15, 20, 30, 45, 60].includes(seconds) ? seconds : 20, questions }
  } catch { return null }
}

// Quizzes the host wrote, on this device only. Opening a room used to be the end of them.
const KEY_SETS = 'buga-live-sets'
export const mySets = {
  all: () => { try { const l = JSON.parse(localStorage.getItem(KEY_SETS)); return Array.isArray(l) ? l.filter(s => s?.questions?.length) : [] } catch { return [] } },
  write(list) { try { localStorage.setItem(KEY_SETS, JSON.stringify(list.slice(0, 20))) } catch { /* private mode */ } return mySets.all() },
  save: set => mySets.write([set, ...mySets.all().filter(s => s.title !== set.title)]),
  remove: title => mySets.write(mySets.all().filter(s => s.title !== title)),
}
// Questions that most of the class missed, the hardest first.
export const missed = rows => rows.filter(r => r.answered && r.right / r.answered < 0.5).sort((a, b) => a.right / a.answered - b.right / b.answered)
