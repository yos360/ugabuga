import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRO_FREE, PRO_PRICE, buyPro } from '../../utils/proUnlock'

// The organizer's box on an RSVP event or a sign-up sheet: how many of the free answers are used, and Pro.
export default function ProUnlockBox({ kind, code, used, pro, waiting, freeLimit = PRO_FREE, what = 'תשובות' }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  if (!code) return null
  if (pro) return <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">⭐ עוגה בוגה פרו פעיל: אין מגבלה של {freeLimit} {what}.</p>
  if (waiting) return <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 font-bold">⏳ מאשרים את התשלום… זה לוקח כמה שניות.</p>
  const go = async () => { setBusy(true); setErr(''); if (!await buyPro(kind, code)) { setErr('משהו לא עבד. נסו שוב בעוד רגע.'); setBusy(false) } }
  return <section className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4" aria-label="עוגה בוגה פרו">
    <p className="font-bold">{used} מתוך {freeLimit} {what} בחינם{used >= freeLimit ? ': הגעתם למכסה' : ''}.</p>
    <p className="mt-1 text-sm text-slate-700">צריכים יותר? <b>עוגה בוגה פרו</b> {kind === 'rsvp' ? 'פותח עד 1,000 תשובות' : `פותח ${what} בלי מגבלה`}, בתשלום חד־פעמי של {PRO_PRICE} ₪ לאירוע הזה. בלי מנוי.</p>
    <button type="button" onClick={go} disabled={busy} className="mt-3 min-h-[44px] rounded-xl border-2 border-slate-800 bg-orange-500 px-4 py-2 font-black text-white disabled:opacity-60">{busy ? 'פותחים את התשלום…' : `⭐ לפתוח בפרו ב־${PRO_PRICE} ₪`}</button>
    {err && <p role="status" className="mt-2 text-sm text-rose-700">{err}</p>}
    <p className="mt-2 text-xs text-slate-500">תשלום מאובטח בכרטיס, Google Pay או Apple Pay. <Link to="/pro" className="underline">מה זה עוגה בוגה פרו</Link></p>
  </section>
}
