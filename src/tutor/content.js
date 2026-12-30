// What a lesson on UGABUGA can open: exercises by grade and topic in three levels, reading passages with questions, subject
// questions from the site's banks, and games. This file is UGABUGA's own; Thinkabara has its own content.js with the same shape.
import { mathItems } from '../utils/homework/tasks.js'
import { loadTopics, placeQuiz, SUBJECTS, topicsForGrade } from '../learn/subjects/subjects.js'

export const GRADES = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳'].map((g, i) => [String(i + 1), `כיתה ${g}`])
const SUBJ = ['lashon', 'tanakh', 'science', 'history', 'geography', 'civics', 'human-body', 'chemistry', 'computers']
export function subjects(grade) {
  const g = Number(grade) || 3
  return [{ id: 'math', label: 'חשבון', emoji: '🔢' }, ...(g < 9 ? [{ id: 'reading', label: 'הבנת הנקרא', emoji: '📖' }] : []), { id: 'english', label: 'אנגלית', emoji: '🔠' },
    ...SUBJ.map(k => SUBJECTS.find(s => s.key === k)).filter(s => s && s.gradeList.includes(g)).map(s => ({ id: s.key, label: s.short, emoji: s.emoji })), { id: 'games', label: 'משחק לסיום', emoji: '🎮' }]
}

const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = l => l[int(0, l.length - 1)], gcd = (a, b) => b ? gcd(b, a % b) : a
const ex = (q, a) => ({ q, a: String(a), ltr: 1 })
const NAMES = ['נועה', 'איתי', 'תמר', 'יונתן', 'מאיה', 'עומר', 'שירה', 'דניאל'], THINGS = ['ספרים', 'קלפים', 'בלונים', 'עפרונות', 'כדורים', 'תפוחים']
// Each maker gets a level from 1 to 3 and returns one exercise.
const MAKE = {
  story: l => { const n = one(NAMES), t = one(THINGS), m = [20, 100, 500][l - 1], a = int(m / 4, m), b = int(2, Math.max(3, Math.floor(m / 4)))
    if (l === 3) { const c = int(3, 9), d = int(4, 12); return { q: `ב־${c} קופסאות יש ${d} ${t} בכל אחת. הוצאנו ${b % (c * d) || 1} מתוכם. כמה ${t} נשארו?`, a: String(c * d - (b % (c * d) || 1)) } }
    return Math.random() < 0.5 ? { q: `ל${n} יש ${a} ${t}. הגיעו עוד ${b}. כמה יש עכשיו?`, a: String(a + b) } : { q: `ל${n} היו ${a} ${t}. ${b} מהם ניתנו לחברים. כמה נשארו?`, a: String(a - b) } },
  tens: l => { const m = [100, 1000, 10000][l - 1], a = int(m / 10, m), b = int(m / 10, m); return Math.random() < 0.5 ? ex(`${a} + ${b} = __`, a + b) : ex(`${Math.max(a, b)} − ${Math.min(a, b)} = __`, Math.abs(a - b)) },
  long: l => { const a = [int(11, 99), int(101, 999), int(101, 999)][l - 1], b = l === 3 ? int(12, 49) : int(2, 9); return ex(`${a} × ${b} = __`, a * b) },
  divide: l => { const b = l === 3 ? int(11, 25) : int(2, 9), c = [int(10, 40), int(50, 300), int(20, 200)][l - 1]; return ex(`${b * c} ÷ ${b} = __`, c) },
  order: l => { const a = int(2, 9), b = int(2, 9), c = int(2, 9), d = int(2, 9); return l === 1 ? ex(`${a} + ${b} × ${c} = __`, a + b * c) : l === 2 ? ex(`(${a} + ${b}) × ${c} − ${d} = __`, (a + b) * c - d) : ex(`${a}² + (${b * c + d} − ${d}) ÷ ${b} = __`, a * a + c) },
  fracof: l => { const b = one([[2, 3, 4], [3, 4, 5, 6], [6, 7, 8, 9, 12]][l - 1]), a = l === 1 ? 1 : int(1, b - 1), n = b * int(2, [8, 12, 20][l - 1]); return { q: `כמה הם ${a}/${b} מתוך ${n}?`, a: String(n / b * a) } },
  fracadd: l => { if (l === 1) { const b = int(4, 12), x = int(1, b - 2), y = int(1, b - 1 - x); return ex(`${x}/${b} + ${y}/${b} = __`, `${x + y}/${b}`) }
    const b = int(2, 5), m = l === 2 ? b * int(2, 3) : int(3, 8), x = int(1, b - 1), y = int(1, m - 1), t = x * m + y * b, d = b * m, g = gcd(t, d); return ex(`${x}/${b} + ${y}/${m} = __`, d / g === 1 ? t / g : `${t / g}/${d / g}`) },
  decimal: l => { const k = l === 1 ? 10 : 100, a = int(11, 99 * (k / 10)), b = int(11, 99 * (k / 10)); return l === 3 ? (y => ex(`${a / k} × ${y} = __`, +(a * y / k).toFixed(2)))(one([10, 100, int(2, 9)])) : Math.random() < 0.5 ? ex(`${a / k} + ${b / k} = __`, +((a + b) / k).toFixed(2)) : ex(`${Math.max(a, b) / k} − ${Math.min(a, b) / k} = __`, +(Math.abs(a - b) / k).toFixed(2)) },
  percent: l => { const p = one([[10, 50, 100], [10, 20, 25, 50, 75], [5, 15, 30, 35, 40, 60]][l - 1]), n = 20 * int(1, [10, 20, 30][l - 1]); return l === 3 && Math.random() < 0.5 ? { q: `חולצה עלתה ${n} ש״ח ויש עליה הנחה של ${p}%. כמה היא עולה עכשיו?`, a: String(+(n - n * p / 100).toFixed(2)) } : { q: `כמה הם ${p}% מתוך ${n}?`, a: String(+(n * p / 100).toFixed(2)) } },
  area: l => { const a = int(2, [9, 15, 25][l - 1]), b = int(2, [9, 12, 20][l - 1]); return l === 3 ? { q: `מלבן ששטחו ${a * b} סמ״ר, ואורך אחת מצלעותיו ${a} ס״מ. מה אורך הצלע השנייה בס״מ?`, a: String(b) } : Math.random() < 0.5 ? { q: `מה השטח של מלבן שצלעותיו ${a} ס״מ ו־${b} ס״מ? (בסמ״ר)`, a: String(a * b) } : { q: `מה ההיקף של מלבן שצלעותיו ${a} ס״מ ו־${b} ס״מ? (בס״מ)`, a: String(2 * (a + b)) } },
  negative: l => { const m = [10, 25, 60][l - 1], a = int(-m, m), b = int(1, m); return Math.random() < 0.5 ? ex(`${a} − ${b} = __`, a - b) : ex(`${a} + (−${b}) = __`, a - b) },
  equation: l => { const x = l === 3 ? int(-9, 12) : int(1, 12), a = int(2, 9), b = int(1, 20); if (l === 1) return ex(`x + ${b} = ${x + b}     x = __`, x); if (l === 2) return ex(`${a}x + ${b} = ${a * x + b}     x = __`, x); const c = int(1, a - 1), r = (a - c) * x + b; return ex(`${a}x + ${b} = ${c === 1 ? '' : c}x ${r < 0 ? '−' : '+'} ${Math.abs(r)}     x = __`, x) },
}
const task = (op, range, table = 'mix', kind = 'regular') => ({ op, range, table, kind })
const LEVELS = {
  add: { 1: [task('+', 10), task('+', 20), task('+', 20, 'mix', 'missing')], 2: [task('+', 20), task('+', 100), task('+', 100, 'mix', 'missing')] },
  sub: { 1: [task('-', 10), task('-', 20), task('-', 20, 'mix', 'missing')], 2: [task('-', 20), task('-', 100), task('-', 100, 'mix', 'missing')] },
  times: [task('x', 100, 2), task('x', 100), task('x', 100, 'mix', 'missing')], over: [task('÷', 100, 2), task('÷', 100), task('÷', 100, 'mix', 'missing')],
}
const MATH = [['add', 'חיבור', 1, 2], ['sub', 'חיסור', 1, 2], ['tens', 'חיבור וחיסור במספרים גדולים', 3, 5], ['times', 'לוח הכפל', 2, 5], ['over', 'חילוק לפי לוח הכפל', 3, 5], ['long', 'כפל במאונך', 4, 6], ['divide', 'חילוק ארוך', 4, 6], ['story', 'בעיות מילוליות', 1, 5], ['order', 'סדר פעולות החשבון', 4, 8], ['area', 'שטח והיקף', 4, 7], ['fracof', 'חלק של כמות', 4, 7], ['fracadd', 'חיבור שברים', 4, 8], ['decimal', 'מספרים עשרוניים', 5, 7], ['percent', 'אחוזים', 6, 9], ['negative', 'מספרים מכוונים', 7, 9], ['equation', 'משוואות עם נעלם אחד', 7, 9]]

export async function topics(grade, subject) {
  const g = Number(grade) || 3
  if (subject === 'math') return MATH.filter(m => g >= m[2] && g <= m[3]).map(([id, title]) => ({ id: `math:${id}:${g}`, title, levels: true }))
  if (subject === 'games') return GAMES.filter(x => g >= x[3] && g <= x[4]).map(([title, path, emoji]) => ({ id: `page:${path}`, title, emoji, page: path }))
  if (subject === 'reading') { const { GRADED_READING } = await import('../learn/readingGrades.js'), name = GRADES[g - 1][1].slice(5); return GRADED_READING.filter(r => r.grade === name).map(r => ({ id: `reading:${r.slug}`, title: r.title, emoji: r.emoji })) }
  if (subject === 'english') return [{ id: 'english:', title: 'אוצר מילים ומשפטים', levels: true }]
  return topicsForGrade(await loadTopics(subject), g).filter(t => t.quiz?.length > 2).map(t => ({ id: `lesson:${subject}:${t.slug}`, title: t.title, emoji: t.emoji }))
}
const unique = (make, n) => { const seen = new Set(), out = []; for (let i = 0; i < n * 30 && out.length < n; i++) { const x = make(); if (!seen.has(x.q)) { seen.add(x.q); out.push(x) } } return out }
const mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const LEVEL = ['', 'קל', 'רגיל', 'אתגר']
export async function build(id, title, level = 2, count = 8) {
  const [kind, a, b] = id.split(':')
  if (kind === 'page') return { title, path: id.slice(5) }
  if (kind === 'math') {
    const t = Array.isArray(LEVELS[a]) ? LEVELS[a][level - 1] : LEVELS[a]?.[Math.min(2, Number(b))][level - 1]
    const items = t ? mathItems({ ...t, count, seed: int(1, 1e6) }).map(x => ex(x.text, x.answer)) : unique(() => MAKE[a](level), count)
    return { title: `${title}, ${LEVEL[level]}`, items }
  }
  if (kind === 'reading') { const { GRADED_READING } = await import('../learn/readingGrades.js'), r = GRADED_READING.find(x => x.slug === a); return { title: r.title, text: r.text, items: r.q.map(([q, options, x]) => ({ q, options, a: x })) } }
  if (kind === 'english') { const { SUBJECTS: S } = await import('../learn/gifted/giftedSubjects.js'), { loadBank } = await import('../utils/homework/banks.js'), list = S && await loadBank('gifted:subj-english'), l = list.filter(x => Number(x.level) === level); return { title: `אנגלית, ${LEVEL[level]}`, items: mix(l.length > 3 ? l : list).slice(0, count).map(x => ({ q: x.q, options: x.options, a: x.correct, why: x.exp })) } }
  const t = (await loadTopics(a)).find(x => x.slug === b)
  return { title: t.title, items: placeQuiz(t.slug, t.quiz).slice(0, 12).map(x => ({ q: x.q, options: x.options, a: x.answer, why: x.exp })) }
}
// Games of the site, opened for everyone: [title, path, emoji, from grade, to grade]. Each child plays on their own screen.
export const GAMES = [
  ['משחק הזיכרון', '/online-games/memory', '🧠', 1, 6], ['סודוקו', '/online-games/sudoku', '🔢', 3, 9], ['פאזל הזזה', '/online-games/sliding-puzzle', '🧩', 2, 9], ['פקק תנועה', '/online-games/traffic-jam', '🚚', 2, 9], ['בוגה 24', '/online-games/buga-24', '🧮', 4, 9],
  ['5 אותיות', '/online-games/word-guess', '🟩', 4, 9], ['מיון כדורים', '/online-games/ball-sort', '🧪', 1, 9], ['מכפילים מספרים', '/online-games/merge-2048', '✖️', 3, 9], ['משחק אותיות', '/letters/game', '🅰️', 1, 2], ['איקס עיגול חשבון', '/classroom/math-tic-tac-toe', '❌', 2, 6], ['משחקי חשבון', '/math/games', '🎯', 1, 6], ['משחק הקלדה', '/typing/game', '⌨️', 3, 9],
]
