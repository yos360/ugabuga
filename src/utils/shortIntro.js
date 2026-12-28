// Phones: a long opening paragraph between the title and the thing itself shows two lines and the word "עוד"; a tap opens it.
// The text stays in the page (for readers, screen readers and Google). Pages people come to read are left alone (READING_PAGE in Layout).
// The floating buttons (share, chat) wait until the visitor has scrolled: they covered the first screen (phone-top.css).
const scrolled = () => document.documentElement.toggleAttribute('data-scrolled', window.scrollY > 500)
window.addEventListener('scroll', scrolled, { passive: true }); scrolled()
const THING = 'button, input, select, textarea, canvas, video, iframe, table, form, ul, ol, svg[role], [data-print-main]'
const inside = 'article, li, [role="tabpanel"], .prose, form, dialog, button, a'
export function shortenIntro(main) {
  if (!main?.matches('[data-tight]') || !window.matchMedia('(max-width: 640px)').matches) return
  const h1 = main.querySelector('h1'); if (!h1) return
  const from = h1.getBoundingClientRect().bottom
  const thing = [...main.querySelectorAll(THING)].find(e => (h1.compareDocumentPosition(e) & 4) && e.getClientRects().length)
  for (const p of main.querySelectorAll('p:not([data-short]):not([data-opened])')) {
    const r = p.getBoundingClientRect()
    if (r.top < from - 2) continue
    if (r.top > from + 700 || thing && (thing.compareDocumentPosition(p) & 4)) break
    if (r.height < 100 || r.width < 260 || /[₪$]/.test(p.textContent) || p.closest(inside) || p.querySelector('a, button, input') || p.closest('[aria-live], [role="status"]')) continue
    // only a paragraph that keeps something waiting below it
    let next = p, waits = false
    while (!waits && next && next !== main) { let s = next; while (!waits && (s = s.nextElementSibling)) waits = s.matches(THING) || !!s.querySelector(THING); next = next.parentElement }
    if (!waits) continue
    p.style.setProperty('--short-bg', background(p)); p.setAttribute('data-short', '')
  }
}
const background = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/^rgba\(.*, 0\)$|^transparent$/.test(c)) return c } return '#fff' }
export function openIntro(event) { const p = event.target.closest?.('p[data-short]'); if (p) { p.removeAttribute('data-short'); p.setAttribute('data-opened', '') } }
