// Whose turn it is in the advertiser's card at the bottom of the page (owner, 29.12.2026: every supplier who joined, another one each time, and a
// place that people understand is free for them). The list comes from the site's own supplier directory, so a new supplier joins by itself.
// Everybody starts at a random place in the circle: that way the visitors of one page only are shared between all suppliers.
const TURN = 'buga-supplier-turn'
export const FREE_PLACE = { free: true, id: 'supplier-free-place' }
export function circle(suppliers, sponsor) {
  const l = (suppliers || []).filter(s => s?.slug && s?.name).map(s => ({ supplier: s, id: 'supplier-' + s.slug }))
  if (sponsor) l.push({ sponsor, id: sponsor.id })
  const half = Math.ceil(l.length / 2)
  return l.length > 4 ? [...l.slice(0, half), FREE_PLACE, ...l.slice(half), FREE_PLACE] : [...l, FREE_PLACE] // twice in a long circle
}
// The next one that was not closed; null when all of them were.
export function nextOf(list, turn, isHidden = () => false) {
  for (let i = 0; i < list.length; i++) { const x = list[(turn + i) % list.length]; if (!isHidden(x.id)) return x }
  return null
}
export function supplierTurn() {
  let n = Math.floor(Math.random() * 1000)
  try { const s = localStorage.getItem(TURN); if (s !== null && /^\d{1,6}$/.test(s)) n = Number(s) + 1; localStorage.setItem(TURN, String(n % 100000)) } catch { /* private mode: random */ }
  return n
}
