import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
// After a page was shared to Google Classroom (utils/share.js), offer the teacher our own class board (owner, 24.12.2026).
// At most once a week per browser, and never on the board itself.
const KEY = 'buga-gclass-offer'
export default function ClassroomOffer() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const show = () => {
      if (location.pathname.startsWith('/classroom/board')) return
      try { if (Date.now() - Number(localStorage.getItem(KEY) || 0) < 6048e5) return; localStorage.setItem(KEY, String(Date.now())) } catch { /* private mode */ }
      setTimeout(() => setOpen(true), 900)
    }
    const esc = e => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('buga:classroom-share', show); document.addEventListener('keydown', esc)
    return () => { window.removeEventListener('buga:classroom-share', show); document.removeEventListener('keydown', esc) }
  }, [])
  if (!open) return null
  return <div role="dialog" aria-labelledby="gco-h" dir="rtl" className="no-print buga-ad fixed bottom-24 right-4 z-[120] w-[min(360px,calc(100vw-32px))] rounded-2xl border-2 border-slate-900 bg-white p-5 text-slate-900 shadow-xl">
    <button type="button" onClick={() => setOpen(false)} aria-label="סגירה" className="absolute left-2 top-2 h-11 w-11 text-lg">✕</button>
    <b id="gco-h" className="block pl-10 text-xl">מלמדים עם זה היום?</b>
    <p className="mt-1 leading-relaxed">יש לנו לוח כיתה מוכן למקרן: טיימר, בוחר שמות, קבוצות, רמזור ומד רעש על מסך אחד. בחינם ובלי הרשמה.</p>
    <Link to="/classroom/board" onClick={() => { setOpen(false); try { window.gtag?.('event', 'classroom_offer_click') } catch { /* ignore */ } }} className="mt-3 inline-flex min-h-12 items-center rounded-xl bg-violet-700 px-6 text-lg font-bold" style={{ color: '#fff' }}>לפתוח את לוח הכיתה</Link>
  </div>
}
