// Content for /classroom/parents-meeting-kit: printable sheets for a parent–teacher meeting
// (student self-assessment for grades 1–3 and 4–6, a teacher's time-slot table, a meeting summary
// and compliment notes). Original text; nothing is stored or sent.
export const PMK_PATH = '/classroom/parents-meeting-kit'

// Grades 1–3: the child colours one of three faces for each sentence.
export const YOUNG_ITEMS = [
  'אני אוהב/ת לבוא לבית הספר',
  'אני מקשיב/ה כשהמורה מסבירה',
  'אני קורא/ת בקלות',
  'אני כותב/ת יפה ומסודר',
  'חשבון קל לי',
  'אני מסיים/ת את העבודה בזמן',
  'יש לי חברים בכיתה',
  'אני עוזר/ת לחברים',
  'אני מבקש/ת עזרה כשקשה לי',
]
export const YOUNG_OPEN = ['מה אני כבר יודע/ת לעשות טוב', 'במה אני מתאמץ/ת', 'מה אני רוצה לשפר']

// Grades 4–6: a 1–4 scale in three areas, then open questions and one goal.
export const OLDER_AREAS = [
  { title: 'למידה', items: ['אני מבין/ה את ההסברים בשיעור', 'אני מכין/ה שיעורי בית בזמן', 'אני משתתף/ת בשיעור ושואל/ת שאלות', 'אני מתכונן/ת למבחנים מראש'] },
  { title: 'הרגלים וסדר', items: ['הציוד שלי מסודר ומגיע איתי', 'אני מקשיב/ה ולא מפריע/ה', 'אני מתמיד/ה גם כשמשהו קשה'] },
  { title: 'חברה וכיתה', items: ['טוב לי עם החברים בכיתה', 'אני עוזר/ת לאחרים', 'אני פותר/ת ויכוחים בדיבור'] },
]
export const OLDER_SCALE = ['1 — עדיין לא', '2 — לפעמים', '3 — בדרך כלל', '4 — כמעט תמיד']
export const OLDER_OPEN = ['המקצוע שהכי מעניין אותי, ולמה', 'משהו שהצלחתי בו השנה ואני גאה בו', 'משהו שקשה לי, ומה יכול לעזור לי', 'מה הייתי רוצה שההורים והמורה יידעו עליי']

export const COMPLIMENTS = [
  'שמתי לב שעזרת לחבר כש…',
  'התקדמת מאוד ב…',
  'אהבתי איך ש…',
  'כל הכבוד על ההתמדה ב…',
  'הרעיון שלך ב… היה מקורי',
  'ראיתי שאת/ה מתאמץ/ת ב…',
  'הכיתה שמחה כש…',
  'אני גאה בך כי…',
]

// "HH:MM" + minutes → "HH:MM" (wraps past midnight).
export function addMinutes(hhmm, minutes) {
  const [h, m] = hhmm.split(':').map(Number)
  const t = (((h * 60 + m + minutes) % 1440) + 1440) % 1440
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

// Meeting slots: `count` meetings of `length` minutes from `start`, with `gap` minutes between them.
export function makeSlots(start, length, count, gap = 0) {
  return Array.from({ length: count }, (_, i) => {
    const from = addMinutes(start, i * (length + gap))
    return { from, to: addMinutes(from, length) }
  })
}
