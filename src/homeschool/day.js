// "חינוך ביתי" (/homeschool; owner, 2.1.2027 14:51: "כל הקטע של לימוד כולל הום סקולינג"): one school day at home, built from the same
// year sequences as the teachers' planner (src/data/planner). Pure functions; the page is Homeschool.jsx, the test tests/homeschool.test.mjs.
import { SCHOOL_YEAR, addDays, noSchool, weekStart } from '../data/planner/schoolYear.js'
import { lessonAt, levelOf } from '../data/planner/engine.js'

export const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9]
export const COUNTS = [2, 3, 4, 5]
export const STARTS = ['8:00', '9:00', '10:00']
// Five subjects a day, most important first: a short day takes the first two. Gym is a break here, not a lesson.
const WEEK = {
  low: [['lashon', 'math', 'science', 'art', 'music'], ['math', 'lashon', 'tanakh', 'music', 'science'], ['lashon', 'math', 'geography', 'science', 'art'], ['math', 'lashon', 'science', 'heritage', 'music'], ['lashon', 'math', 'tanakh', 'art', 'geography']],
  mid: [['math', 'lashon', 'english', 'science', 'art'], ['english', 'math', 'tanakh', 'lashon', 'history'], ['math', 'lashon', 'science', 'english', 'music'], ['lashon', 'math', 'geography', 'english', 'heritage'], ['math', 'lashon', 'english', 'tanakh', 'science']],
  high: [['math', 'english', 'science', 'lashon', 'history'], ['english', 'math', 'literature', 'science', 'geography'], ['math', 'lashon', 'tanakh', 'english', 'science'], ['science', 'math', 'english', 'civics', 'arabic'], ['math', 'lashon', 'literature', 'tanakh', 'geography']],
}
const SPARE = ['lashon', 'math', 'science', 'geography', 'art', 'music', 'tanakh', 'history']
export const band = grade => (grade <= 2 ? 'low' : grade <= 6 ? 'mid' : 'high')
export const MINUTES = { low: 30, mid: 40, high: 45 }

/** The subjects of one grade on one day (0 = Sunday … 4 = Thursday), only those that have lessons, none twice. */
export function subjectsOf(seqs, grade, day, count) {
  const list = [...WEEK[band(grade)][day], ...SPARE].filter(s => seqs[`${s}-${grade}`])
  return [...new Set(list)].slice(0, count)
}

/** Two children learn the same subject at the same time when both have it that day. */
export function inStep(first, other) {
  const left = [...other], out = first.map(s => { const i = left.indexOf(s); return i < 0 ? null : left.splice(i, 1)[0] })
  return out.map(s => s || left.shift() || null).concat(left).filter((s, i) => s || i < other.length)
}

/** Where schools are in this subject on a date: its weekly hours times the school days that have passed. */
export function indexByDate(seq, iso) {
  let days = 0
  for (let d = SCHOOL_YEAR.start; d < iso && days < 400; d = addDays(d, 1)) if (!noSchool(d, { level: levelOf(seq.grade) }) && new Date(`${d}T12:00:00`).getDay() < 5) days++
  return Math.min(Math.floor(days * seq.hoursPerWeek / 5), total(seq) - 1)
}
export const total = seq => seq.units.reduce((n, u) => n + u.hours, 0)

/** The lesson of a subject on a day of the week: where the week began, plus its earlier lessons that week. */
export function lessonOn(seqs, grade, subject, day, count, base) {
  const seq = seqs[`${subject}-${grade}`]; if (!seq) return null
  let n = base; for (let d = 0; d < day; d++) if (subjectsOf(seqs, grade, d, count).includes(subject)) n++
  const index = Math.min(n, total(seq) - 1)
  return { ...lessonAt(seq, index), index, subject, grade }
}

const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
// What a break is. Every address is a page of the site (the test checks); they change with the day.
const SHORT = [['/family/move', 'אתגר תנועה בסלון'], ['/games/no-equipment', 'משחק בלי ציוד'], ['/classroom/kids-yoga', 'יוגה על השטיח'], ['/truth-or-buga', 'אמת או בוגה'], ['/games/drawing', 'משחק ציור']]
const FOOD = [['/food/kids-recipes', 'ילדים מכינים ארוחת עשר'], ['/food/healthy-snacks', 'נשנושים בריאים']]
const LONG = [['/online-games', 'משחק אחד בטלפון'], ['/trivia', 'טריוויה'], ['/games/creative', 'יוצרים משהו'], ['/games/calm', 'משחק שקט'], ['/riddles', 'חידות']]
const READ = { low: ['/stories', 'סיפור ביחד'], mid: ['/books', 'קריאה בשקט'], high: ['/books', 'קריאה בשקט'] }

/** The day as rows with hours: lessons, the breaks between them, and twenty minutes of reading at the end. */
export function timetable(grades, count, start, day) {
  const size = MINUTES[band(Math.min(...grades))]; let m = start.split(':').reduce((h, x) => h * 60 + Number(x), 0); const rows = []
  const add = (type, mins, more) => { rows.push({ type, at: clock(m), mins, ...more }); m += mins }
  for (let i = 0; i < count; i++) {
    add('lesson', size, { i })
    if (i === count - 1) break
    if (i === 1) add('break', 25, { name: 'ארוחת עשר', link: FOOD[day % 2] }); else add('break', i === 0 ? 10 : 15, { name: 'הפסקה', link: (i === 0 ? SHORT : LONG)[day % 5] })
  }
  add('break', 20, { name: 'לסיום', link: READ[band(Math.min(...grades))], read: true })
  return { rows, end: clock(m), size }
}
export const BREAK_LINKS = [...SHORT, ...FOOD, ...LONG, ...Object.values(READ)]
/** The school day to open on: today, and on Friday and Saturday the coming Sunday. */
export function openDay(iso) { const d = new Date(`${iso}T12:00:00`).getDay(); return d > 4 ? { day: 0, sunday: addDays(weekStart(iso), 7) } : { day: d, sunday: weekStart(iso) } }

// Which links of a unit have questions to print, nearest first: today's lesson, the lessons before it, then the ones after.
const WITH_QUESTIONS = ['math-topic', 'lesson', 'tanakh-topic', 'grammar', 'vocab']
export function sheetLinks({ unit, step }) {
  const at = unit.steps.indexOf(step), order = [step, ...unit.steps.slice(0, Math.max(0, at)).reverse(), ...unit.steps.slice(at + 1)], seen = new Set()
  return order.flatMap(s => (s.links || []).filter(l => WITH_QUESTIONS.includes(l.type)).map(l => [l, s === step])).filter(([l]) => { const k = `${l.type}:${l.slug}`; return seen.has(k) ? false : seen.add(k) })
}
