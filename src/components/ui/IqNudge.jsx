import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { logSponsorClick } from '../../utils/liveActivity'

// A small corner card on thinking pages (riddles, sudoku, chess, brain games…) inviting to the IQ test.
// Layout decides where (IQ_NUDGE). It waits 20 seconds, never covers the page, and after it was
// closed or clicked it stays away for a week.
const KEY = 'buga-iq-nudge', WEEK = 7 * 864e5
const snooze = () => { try { localStorage.setItem(KEY, String(Date.now())) } catch { /* ignore */ } }

export default function IqNudge() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    try { if (Date.now() - Number(localStorage.getItem(KEY) || 0) < WEEK) return } catch { return }
    const t = setTimeout(() => setOpen(true), 20000)
    return () => clearTimeout(t)
  }, [])
  if (!open) return null
  const close = () => { snooze(); setOpen(false) }
  return <aside role="complementary" aria-label="מבחן ה־IQ של עוגה בוגה" dir="rtl"
    className="no-print no-present fixed bottom-20 left-4 z-40 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 text-[var(--ink)] shadow-[4px_4px_0_var(--border)] buga-fade-in">
    <button type="button" onClick={close} aria-label="סגירה" className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center text-xl font-bold">✕</button>
    <p className="pl-8 text-lg font-bold leading-snug"><span aria-hidden="true">🧠 </span>חושבים שאתם חכמים?</p>
    <p className="mt-1">בואו נראה אתכם מנצחים את מבחן ה־IQ שלנו.</p>
    <Link to="/iq-test" onClick={() => { snooze(); try { logSponsorClick('iq-nudge') } catch { /* ignore */ } }}
      className="mt-3 flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--ink)] px-4 font-bold text-white">למבחן ←</Link>
  </aside>
}
