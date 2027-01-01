import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cornerQuiet, firstCorner, interest, pickCorner } from '../../data/cornerCards'
import { likes, markPop, popSeenToday, popWait } from '../../utils/onePop'
import { logCornerShow, logSponsorClick } from '../../utils/liveActivity'

// The small corner pop-up (owner, 28.12.2026, like Thinkabara's): another card every time, one a day for each visitor (utils/onePop.js).
// It comes only after two minutes on the site (owner, 1.1.2027) and fits what the visitor was busy with; right after printing too, once the two minutes passed. It stays six seconds (longer under the mouse) and never covers the page.
// ✕ hides that card for two weeks. Shows and clicks are on the owner's numbers page.
const PLACE = 'buga-corner-i', AWAY = 14 * 864e5, STAY = 6000
const write = (key, v) => { try { localStorage.setItem(key, String(v)) } catch { /* private mode */ } }
const place = () => { try { const v = localStorage.getItem(PLACE); return v === null ? firstCorner() : Number(v) || 0 } catch { return firstCorner() } }
const hidden = id => { try { return Number(localStorage.getItem(`buga-corner-hide:${id}`) || 0) > Date.now() } catch { return true } }

export default function CornerCard({ pathname }) {
  const [card, setCard] = useState(null), [printed, setPrinted] = useState(false), box = useRef(null)
  useEffect(() => {
    if (cornerQuiet(pathname) || popSeenToday()) return undefined
    let t, done = false
    const show = afterPrint => {
      if (done || popSeenToday()) return
      // One box at a time, never in a hidden tab, in full screen or during a game.
      if (document.hidden || document.fullscreenElement || document.documentElement.classList.contains('game-on') || document.querySelector('.buga-suggest, [role=dialog], [role=alertdialog], dialog[open]')) { clearTimeout(t); t = setTimeout(show, 4000); return }
      if (popWait() > 0) { clearTimeout(t); t = setTimeout(show, popWait() + 500); return }
      const next = pickCorner(pathname, place(), hidden, Date.now(), Math.random, undefined, likes() || interest(pathname))
      if (!next) return
      done = true; clearTimeout(t)
      markPop(); if (next[1] !== null) write(PLACE, next[1] + 1)
      setPrinted(afterPrint === true); setCard(next[0]); logCornerShow(next[0].id)
    }
    t = setTimeout(show, Math.max(popWait(), 12000))
    const afterPrint = () => { if (popWait() > 0) return; clearTimeout(t); t = setTimeout(() => show(true), 1500) }
    window.addEventListener('afterprint', afterPrint)
    return () => { clearTimeout(t); window.removeEventListener('afterprint', afterPrint) }
  }, [pathname])
  useEffect(() => {
    if (!card) return undefined
    let t = setTimeout(function bye() { if (box.current?.matches(':hover, :focus-within')) { t = setTimeout(bye, 1500); return } setCard(null) }, STAY)
    return () => clearTimeout(t)
  }, [card])
  if (!card) return null
  const close = () => { write(`buga-corner-hide:${card.id}`, Date.now() + AWAY); setCard(null) }
  return <aside ref={box} role="complementary" aria-label={card.title} dir="rtl" data-corner={card.id}
    className="no-print buga-ad no-present fixed bottom-20 left-4 z-40 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 text-[var(--ink)] shadow-[4px_4px_0_var(--border)] buga-fade-in">
    <button type="button" onClick={close} aria-label="סגירה" className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center text-xl font-bold">✕</button>
    <p className="pl-8 text-lg font-bold leading-snug"><span aria-hidden="true">{card.icon} </span>{printed ? `בזמן שהמדפסת עובדת: ${card.title}` : card.title}</p>
    <p className="mt-1">{card.text}</p>
    <Link to={card.to} onClick={() => { logSponsorClick(`pop-${card.id}`); setCard(null) }}
      className="mt-3 flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--ink)] px-4 font-bold text-white">{card.cta}</Link>
  </aside>
}
