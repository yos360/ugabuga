// "אף אחד לא חשב על זה" (/rare-answer): a daily game. Every question has many correct answers and the
// rarer the answer, the more points (10 for the one everybody says, 100 for the rarest).
// The answer lists and their popularity estimates live in src/data/rareAnswers.js.
// shortcut: rarity comes from the written estimates, not from live play — the same score for everyone
// all day. Real picks are counted in the database (rare_answer_counts); once a question has a few
// hundred of them, replace its estimates with the measured numbers.

export const PER_DAY = 5
export const SECONDS = 60
const FINALS = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }

// Hebrew letters only, no niqqud, final letters folded.
export const norm = text => String(text || '').normalize('NFKC').replace(/[֑-ׇ]/g, '')
  .replace(/[ךםןףץ]/g, c => FINALS[c]).replace(/[^א-ת]/g, '')
// כתיב מלא and חסר meet here: ו and י are dropped everywhere but the first letter.
export const skeleton = text => { const n = norm(text); return n.slice(0, 1) + n.slice(1).replace(/[וי]/g, '') }

// one typo (a wrong, missing or extra letter)
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  const rest = (x, y) => a.slice(i + x) === b.slice(i + y)
  return rest(1, 1) || rest(1, 0) || rest(0, 1)
}

// [{ name, pop, points, keys }] — points by rank of popularity: most popular 10, rarest 100.
export function answersOf(question) {
  const pops = [...new Set(question.a.map(a => a[1]))].sort((x, y) => y - x)
  return question.a.map(([name, pop, ...aliases]) => ({
    name, pop,
    points: pops.length < 2 ? 100 : Math.round((10 + 90 * pops.indexOf(pop) / (pops.length - 1)) / 10) * 10,
    keys: [name, ...aliases].map(skeleton),
    full: [name, ...aliases].map(norm),
  }))
}

// Index of the answer the player meant, or -1. Exact spelling first, then without a leading ה,
// then one typo — only when it points at a single answer and the word is long enough to be sure.
export function matchAnswer(answers, typed) {
  const word = norm(typed)
  if (word.length < 2) return -1
  // a looser rule counts only when it points at exactly one answer (אנגליה and אנגולה share a skeleton)
  const only = hits => { const list = answers.map((a, n) => (hits(a) ? n : -1)).filter(n => n >= 0); return list.length === 1 ? list[0] : -1 }
  const spelled = w => { const i = answers.findIndex(a => a.full.includes(w)); return i >= 0 ? i : only(a => a.keys.includes(skeleton(w))) }
  let i = spelled(word)
  if (i < 0 && word[0] === 'ה' && word.length > 2) i = spelled(word.slice(1))
  if (i >= 0 || word.length < 4) return i
  return only(a => a.full.some(k => k.length >= 4 && near(k, word)))
}

// Day number in Israel time: the same five questions for everyone, a new set at midnight.
const START = Date.UTC(2026, 11, 2)
export function dayNumber(now = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now).split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - START) / 864e5)
}
// [{ id, question }] — id is the question's place in the pool (what the database counts by).
export function questionsOfDay(pool, day) {
  const start = (((day * PER_DAY) % pool.length) + pool.length) % pool.length
  return Array.from({ length: PER_DAY }, (_, i) => { const id = (start + i) % pool.length; return { id, question: pool[id] } })
}

export const square = points => (points >= 80 ? '🟩' : points >= 40 ? '🟨' : points > 0 ? '🟧' : '⬜')
export function shareText(day, results) {
  const total = results.reduce((n, r) => n + r.points, 0)
  return `אף אחד לא חשב על זה #${day + 1}\n${results.map(r => square(r.points)).join('')} ${total}/${PER_DAY * 100}\nחושבים שתמצאו תשובות נדירות יותר?\nhttps://ugabuga.co.il/rare-answer`
}
