import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { logSponsorClick } from '../../utils/liveActivity'

// A small corner card inviting to the IQ test, offered on almost every page (Layout decides where).
// It appears after 20 seconds on a page, or right after the visitor prints something
// (with a "while it prints" line). It never covers the page, and after it was closed or
// clicked it stays away for 3 days.
const KEY = 'buga-iq-nudge', AWAY = 3 * 864e5
const snoozed = () => { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < AWAY } catch { return true } }
const snooze = () => { try { localStorage.setItem(KEY, String(Date.now())) } catch { /* ignore */ } }

export default function IqNudge() {
  const [open, setOpen] = useState(false)
  const [printed, setPrinted] = useState(false)
  useEffect(() => {
    if (snoozed()) return
    // After printing, the "already printing?" card leads with the IQ test (owner 16.12.2026: the two cards overlapped),
    // so the corner card only shows here when that card is not on screen.
    const busy = () => !!document.querySelector('.buga-suggest')
    const t = setTimeout(() => { if (!busy()) setOpen(true) }, 20000)
    const afterPrint = () => { if (snoozed()) return; clearTimeout(t); setTimeout(() => { if (!busy()) { setPrinted(true); setOpen(true) } }, 1500) }
    window.addEventListener('afterprint', afterPrint)
    return () => { clearTimeout(t); window.removeEventListener('afterprint', afterPrint) }
  }, [])
  if (!open) return null
  const close = () => { snooze(); setOpen(false) }
  return <aside role="complementary" aria-label="מבחן ה־IQ של עוגה בוגה" dir="rtl"
    className="no-print buga-ad no-present fixed bottom-20 left-4 z-40 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 text-[var(--ink)] shadow-[4px_4px_0_var(--border)] buga-fade-in">
    <button type="button" onClick={close} aria-label="סגירה" className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center text-xl font-bold">✕</button>
    <p className="pl-8 text-lg font-bold leading-snug"><span aria-hidden="true">🧠 </span>{printed ? 'בזמן שהמדפסת עובדת…' : 'חושבים שאתם חכמים?'}</p>
    <p className="mt-1">{printed ? 'בואו לבדוק כמה אתם חכמים! מבחן ה־IQ של עוגה בוגה, בחינם.' : 'בואו נראה אתכם מנצחים את מבחן ה־IQ שלנו. בחינם!'}</p>
    <Link to="/iq-test" onClick={() => { snooze(); try { logSponsorClick(printed ? 'iq-nudge-print' : 'iq-nudge') } catch { /* ignore */ } }}
      className="mt-3 flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--ink)] px-4 font-bold text-white">למבחן ←</Link>
  </aside>
}
