// What people did today in the movie maker, for the owner's private numbers page (27.12.2026: "every action, so we know what stops them").
// The same file on both sites: lib/movie-funnel.js (Thinkabara) and functions/_movie-funnel.js (UGABUGA). Counts people, never names or emails.
// row: { ts, v, kind, val, n, country, device }, oldest first.
export const STAGES = [['enter', 'נכנסו לתוכנה'], ['look', 'הגיעו לבחירת עיצוב'], ['photos', 'הגיעו לשלב התמונות'], ['added', 'הוסיפו תמונות'], ['music', 'הגיעו לבחירת מוזיקה'], ['watch', 'צפו בסרט שלהם'], ['finish', 'לחצו לשמור'], ['done', 'הסרט שלהם הוכן'], ['save', 'הורידו או שלחו אותו']]
const MONEY = [['price', 'ראו מחיר'], ['email', 'כתבו מייל בטופס התשלום'], ['pay', 'לחצו לעבור לתשלום'], ['fail', 'הסרט נכשל אצלם']]
const at = k => STAGES.findIndex(s => s[0] === k)
const WHY = { price: 'המחיר', method: 'חסרה דרך תשלום', unsure: 'לא ברור מה מקבלים', trust: 'לא בטוחים שזה מאובטח', look: 'רק הסתכלו' }
export function stageOf(r) {
  if (r.kind === 'movie-step') return at(r.val) >= 0 ? r.val : null
  return { 'movie-photos': 'added', 'movie-done': 'done', 'movie-save': 'save', 'movie-send': 'save', 'movie-price': 'price', 'movie-ten': null, 'movie-email': 'email', 'movie-fail': 'fail' }[r.kind] || (/^pack-movie\d+$/.test(r.kind) ? 'pay' : null)
}
export function words(r) {
  if (/^co-/.test(r.kind)) return { 'co-open': 'פתח את דף התשלום', 'co-card': 'התחיל למלא כרטיס', 'co-paypal': 'לחץ על PayPal', 'co-left': 'יצא מדף התשלום' }[r.kind] || `לא שילם: ${WHY[r.kind.slice(7)] || r.kind.slice(7)}`
  if (r.kind === 'movie-step') return { enter: 'נכנס לתוכנה', open: 'חזר לפתיח', look: 'עבר לעיצוב', photos: 'עבר לתמונות', music: 'עבר למוזיקה', watch: 'צפה בסרט', finish: 'לחץ לשמור' }[r.val] || 'עבר שלב'
  if (r.kind === 'movie-photos') return `הוסיף ${r.n || ''} תמונות`.replace('  ', ' ')
  if (r.kind === 'movie-design') return String(r.val || '').startsWith('open-') ? 'בחר פתיח' : 'בחר עיצוב'
  if (r.kind === 'movie-render') return r.val === 'tease' ? 'התחיל להכין טעימה של 30 שניות' : 'התחיל להכין את הסרט'
  if (/^pack-movie/.test(r.kind)) return `לחץ לעבור לתשלום (עד ${r.kind.slice(10)} תמונות)`
  return { 'movie-done': 'הסרט מוכן', 'movie-save': r.val === 'tease' ? 'הוריד טעימה' : 'הוריד את הסרט', 'movie-send': 'שלח את הסרט', 'movie-price': 'ראה את המחיר', 'movie-email': 'כתב מייל בטופס התשלום', 'movie-ten': 'עבר את 10 התמונות החינמיות', 'movie-fail': 'הסרט נכשל', 'movie-clean': 'ביקש סרט בלי השורה שלנו', 'movie-note': 'כתב לנו מה לשנות' }[r.kind] || null
}
export function funnel(rows, { name = () => null, paid = 0, notes = [] } = {}) {
  const by = new Map()
  for (const r of rows) { if (!r.v || (!stageOf(r) && !words(r))) continue; const p = by.get(r.v) || by.set(r.v, { v: r.v, far: 0, got: new Set(['enter']), list: [], country: null, device: null }).get(r.v), s = stageOf(r)
    if (s) { p.got.add(s); p.far = Math.max(p.far, at(s)) } p.country ||= r.country || null; p.device ||= r.device || null; const w = words(r); if (w && p.list.at(-1)?.a !== w) p.list.push({ t: r.ts, a: w }) }
  // Whoever got further has passed the earlier steps too, also when the steps were jumped over.
  const all = [...by.values()], reach = STAGES.map(([k, l], i) => [k, l, all.filter(p => p.far >= i).length]), left = STAGES.slice(0, -1).map(([k, l], i) => [k, l, all.filter(p => p.far === i).length]).filter(x => x[2])
  const n = k => all.filter(p => p.got.has(k)).length
  return { reach, left, money: [...MONEY.map(([k, l]) => [k, l, n(k)]), ['paid', 'שילמו', paid]], notes: notes.slice(0, 20),
    people: all.sort((a, b) => b.list.at(-1)?.t - a.list.at(-1)?.t).slice(0, 12).map(p => ({ who: name(p.v, p.country) || 'מבקר', country: p.country, device: p.device, last: p.list.at(-1)?.t || 0, saved: p.far === STAGES.length - 1, stop: STAGES[p.far][1], steps: p.list.slice(-14).reverse() })) }
}
