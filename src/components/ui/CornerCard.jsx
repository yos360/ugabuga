import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cornerQuiet, firstCorner, nextCorner } from '../../data/cornerCards'
import { logCornerShow, logSponsorClick } from '../../utils/liveActivity'

// The small corner pop-up (owner, 28.12.2026, like Thinkabara's): another card every time, at most one on a page and two in a visit.
// It comes after 12 seconds, or right after printing, stays six seconds (longer under the mouse) and never covers the page.
// ✕ hides that card for two weeks and ends the pop-ups of this visit. Shows and clicks are on the owner's numbers page.
const PLACE = 'buga-corner-i', VISIT = 'buga-corner-n', AWAY = 14 * 864e5, STAY = 6000
const read = (store, key) => { try { return Number(store().getItem(key)) || 0 } catch { return 99 } }
const write = (store, key, v) => { try { store().setItem(key, String(v)) } catch { /* private mode */ } }
const local = () => localStorage, visit = () => sessionStorage
const place = () => { try { const v = localStorage.getItem(PLACE); return v === null ? firstCorner() : Number(v) || 0 } catch { return firstCorner() } }
const hidden = id => { try { return Number(localStorage.getItem(`buga-corner-hide:${id}`) || 0) > Date.now() } catch { return true } }

export default function CornerCard({ pathname }) {
  const [card, setCard] = useState(null), [printed, setPrinted] = useState(false), box = useRef(null)
  useEffect(() => {
    if (cornerQuiet(pathname)) return undefined
    let t, done = false
    const show = afterPrint => {
      if (done || read(visit, VISIT) >= 2) return
      // One box at a time, never in a hidden tab, in full screen or during a game.
      if (document.hidden || document.fullscreenElement || document.documentElement.classList.contains('game-on') || document.querySelector('.buga-suggest, [role=dialog], [role=alertdialog]')) { clearTimeout(t); t = setTimeout(show, 4000); return }
      const next = nextCorner(pathname, place(), hidden)
      if (!next) return
      done = true; clearTimeout(t)
      write(local, PLACE, next[1] + 1); write(visit, VISIT, read(visit, VISIT) + 1)
      setPrinted(afterPrint === true); setCard(next[0]); logCornerShow()
    }
    t = setTimeout(show, 12000)
    const afterPrint = () => { clearTimeout(t); t = setTimeout(() => show(true), 1500) }
    window.addEventListener('afterprint', afterPrint)
    return () => { clearTimeout(t); window.removeEventListener('afterprint', afterPrint) }
  }, [pathname])
  useEffect(() => {
    if (!card) return undefined
    let t = setTimeout(function bye() { if (box.current?.matches(':hover, :focus-within')) { t = setTimeout(bye, 1500); return } setCard(null) }, STAY)
    return () => clearTimeout(t)
  }, [card])
  if (!card) return null
  const close = () => { write(local, `buga-corner-hide:${card.id}`, Date.now() + AWAY); write(visit, VISIT, 2); setCard(null) }
  return <aside ref={box} role="complementary" aria-label={card.title} dir="rtl" data-corner={card.id}
    className="no-print buga-ad no-present fixed bottom-20 left-4 z-40 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 text-[var(--ink)] shadow-[4px_4px_0_var(--border)] buga-fade-in">
    <button type="button" onClick={close} aria-label="סגירה" className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center text-xl font-bold">✕</button>
    <p className="pl-8 text-lg font-bold leading-snug"><span aria-hidden="true">{card.icon} </span>{printed ? `בזמן שהמדפסת עובדת: ${card.title}` : card.title}</p>
    <p className="mt-1">{card.text}</p>
    <Link to={card.to} onClick={() => { logSponsorClick(`pop-${card.id}`); setCard(null) }}
      className="mt-3 flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--ink)] px-4 font-bold text-white">{card.cta}</Link>
  </aside>
}
