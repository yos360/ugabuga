// Phones: a new page opens at its own title, not at the menu (owner, 28.12.2026: "whatever I open, it starts at the top and I have to
// scroll down to get to the thing"). Waits for the title of a page that is still loading, once the page has settled for a moment, and stops
// as soon as the visitor touches anything. A title far down the page is left alone. Returns the stop function.
export function startAtTitle() {
  if (typeof window === 'undefined' || !window.matchMedia?.('(max-width: 640px)').matches) return undefined
  let stopped = false, tries = 0, timer, last = null, mine = 0
  const events = ['wheel', 'touchstart', 'keydown'], stop = () => { stopped = true; clearTimeout(timer); events.forEach(e => window.removeEventListener(e, stop)) }
  events.forEach(e => window.addEventListener(e, stop, { passive: true }))
  const look = () => {
    if (stopped) return
    if (Math.abs(window.scrollY - mine) > 40 || document.querySelector('dialog[open], .game-on')) return stop()
    const h1 = document.querySelector('#site-content h1')
    const y = h1 && h1.offsetParent !== null ? Math.round(h1.getBoundingClientRect().top + window.scrollY) : null
    // The page's title replaces the one of the page before, so it must be the same twice before moving.
    if (y != null && y === last && y > 60 && y < 520) { const to = y - 10; if (Math.abs(window.scrollY - to) > 2) window.scrollTo({ top: to, left: 0, behavior: 'instant' }); mine = window.scrollY }
    last = y
    if (++tries < 14) timer = setTimeout(look, tries < 6 ? 60 : 200); else stop()
  }
  timer = setTimeout(look, 0)
  return stop
}
