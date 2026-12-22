// The week's plan for one class: real pages of the site, spread over Sunday to Friday. Pure (tests/class-week.test.mjs).
import { HDate } from '@hebcal/core'
import { ENGLISH, MATH, WORLD, WORLD_1 } from '../data/classWeek.js'
import { GRADES as HEBREW } from '../data/hebrewYearlyPlan.js'
import { GAN_YEAR } from '../data/kindergartenYear.js'
import { SEASONS } from '../data/holidaySeason.js'
import { civilDate, parseCivilDate, readingForDate } from './parashaCalendar.js'

const KITA = ['', 'a', 'b', 'g', 'd', 'h', 'v']
export const plusDays = (iso, n) => { const d = parseCivilDate(iso); d.setDate(d.getDate() + n); return civilDate(d) }
// Sunday of the week to show. From Friday on it is the coming week.
export function weekStart(today) { const d = parseCivilDate(today).getDay(); return plusDays(today, d >= 5 ? 7 - d : -d) }
// Weeks since the first Sunday of the school year (the Sunday on or before 1 September), 0–39
export function schoolWeek(start) {
  const d = parseCivilDate(start), y = d.getMonth() >= 7 && civilDate(d) >= `${d.getFullYear()}-08-26` ? d.getFullYear() : d.getFullYear() - 1
  const first = parseCivilDate(`${y}-09-01`); first.setDate(first.getDate() - first.getDay())
  return Math.max(0, Math.round((d - first) / 6048e5))
}
const at = (list, i) => list[((i % list.length) + list.length) % list.length]
const spread = (list, w) => Math.min(list.length - 1, Math.floor(w * list.length / 40))
const months = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5]
export function weekPlan(grade, start) {
  const w = schoolWeek(start), mid = parseCivilDate(plusDays(start, 2)), summer = [6, 7].includes(mid.getMonth())
  const r = readingForDate(start), parasha = r?.portions?.length ? { t: `פרשת ${r.portions.map(p => p.name).join('–')}`, to: `/parasha/${r.portions[0].slug}` } : null
  const season = SEASONS.find(s => parseCivilDate(start) < s.ends), away = season ? Math.ceil((season.start - parseCivilDate(start)) / 864e5) : 999
  const g = Number(grade), key = grade === 'gan' ? /גן/ : new RegExp('[' + 'אבגדהו'[g - 1] + ']')
  const booklet = season?.grades.find(([n]) => (grade === 'gan' ? key.test(n) : g >= 5 && /ה׳–ו׳/.test(n) ? true : n === 'אבגדהו'[g - 1] + '׳'))
  const holiday = season && away <= 45 ? { icon: season.icon, name: season.name, days: away, hub: season.hub, links: [...(booklet ? [[`חוברת ${season.name}`, booklet[1]]] : []), ...season.tiles.slice(0, 3).map(t => [t[1], t[3]])] } : null
  const warm = ['🏃', 'חימום של 3 דקות', '/classroom/warm-up'], friday = [...(parasha ? [['📜', parasha.t, parasha.to]] : []), ['❓', 'החידה היומית', '/riddles/daily']]
  if (grade === 'gan') {
    const m = GAN_YEAR.find(x => x.month === new HDate(mid).getMonthName().replace(/ I+$/, '')) || GAN_YEAR[0], l = i => ['🖨️', ...at(m.links, w + i)]
    return { w, holiday, focus: `${m.emoji} נושאי החודש: ${m.themes.join(' · ')}`, idea: m.idea, days: [
      ['ראשון', 'פותחים את השבוע', [l(0), ['🧘', 'יוגה לילדים', '/classroom/kids-yoga']]], ['שני', 'אותיות וצלילים', [['🔤', 'איפה שומעים את הצליל?', '/printables/sound-position'], ['🧩', 'פאזל מילה', '/printables/word-puzzles']]],
      ['שלישי', 'נושא החודש', [l(1), ['🎲', 'פעילות לגן לפי נושא ועונה', '/gan/activities']]], ['רביעי', 'מספרים', [['🔢', 'מספרים למעבר בעיפרון', '/printables/numbers'], ['🖍️', 'צביעה לפי מספרים', '/printables/color-by-number']]],
      ['חמישי', 'יוצרים', [['✂️', 'יצירה לגן', '/gan/crafts'], l(2)]], ['שישי', 'שבת ומשחק', [...(parasha ? [friday[0]] : []), ['🎮', 'משחקים לגן', '/games/kindergarten']]]] }
  }
  const math = MATH[g], i = spread(math, w), hm = HEBREW[g - 1].months[Math.max(0, months.indexOf(mid.getMonth()))], eng = at(ENGLISH[g], w)
  const pool = WORLD.filter(x => x[3] <= g), world = g === 1 ? at(WORLD_1, w) : at(pool, w * 7 % pool.length + Math.floor(w / pool.length)), base = `/math/grade-${g}/`
  const link = n => { const x = at(hm.links, w + n); return ['✏️', x[0], x[1]] }
  return { w, summer, holiday, focus: '', days: [
    ['ראשון', 'חשבון', [warm, ['🔢', math[i][0], base + math[i][1]]]],
    ['שני', 'עברית', [link(0), ['📖', 'טקסט להבנת הנקרא', `/learn/reading/grade-${g}`]]],
    ['שלישי', 'העולם סביבנו', [[world[0], world[1], g === 1 ? `/learn/science/${world[2]}` : `/learn/${world[2]}/grade-${g}`], ['🔢', i + 1 < math.length ? `ממשיכים אל: ${math[i + 1][0]}` : 'חזרה: מבחן בחשבון', i + 1 < math.length ? base + math[i + 1][1] : `/math/tests/grade-${g}`]]],
    ['רביעי', 'מילים ואנגלית', [['🔤', `אנגלית: ${eng[0]}`, `/learn/english/grade-${g}/vocabulary/${eng[1]}`], g <= 4 ? ['📝', 'הכתבה', '/learn/dictation'] : link(1)]],
    ['חמישי', 'חוזרים ומשחקים', [['⚡', 'חידון חי בכיתה', '/live'], ['🎲', 'משחקים לכיתה', `/games/kita-${KITA[g]}`]]],
    ['שישי', 'סוף השבוע', friday]], hebrew: hm.topic, month: hm }
}
