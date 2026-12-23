// ההתקדמות בחידת הצורות נשמרת רק במכשיר. Shared by /riddles/shapes and the daily card on the home page.
import { dayKey } from './engine.js'
const K = 'buga-shapes', NONE = { n: 0, row: 0, best: 0, days: 0 }
export const load = () => { try { return { ...NONE, ...JSON.parse(localStorage.getItem(K) || '{}') } } catch { return { ...NONE } } }
const save = s => { try { localStorage.setItem(K, JSON.stringify(s)) } catch { /* private mode */ } return s }
export const doneToday = s => s.day === dayKey()
export const streak = s => (doneToday(s) || s.day === dayKey(Date.now() - 864e5) ? s.days : 0)
export function won(isDaily) {
  const s = load(); s.n++; s.row++; s.best = Math.max(s.best, s.row)
  if (isDaily && !doneToday(s)) { s.days = streak(s) + 1; s.day = dayKey() }
  return save(s)
}
export const gaveUp = () => save({ ...load(), row: 0 })
/** What to say about a typed answer, without ever giving the right one. */
export function check(p, text) {
  const t = text.trim(), v = Number(t.replace(',', '.'))
  if (t === '' || isNaN(v)) return { msg: 'קודם כותבים מספר.' }
  if (v === p.answer) return { ok: true, msg: `נכון! התשובה היא ${v}.` }
  return { no: true, msg: p.wrong[v] || (Math.abs(v - p.answer) <= 2 ? 'קרוב מאוד. שווה לבדוק שוב את החיבור.' : 'עוד לא. כותבים בצד את המספר של כל צורה ומנסים שוב.') }
}
