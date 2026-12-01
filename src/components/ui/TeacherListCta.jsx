import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CONSENT_TEXT, ROLES, isValidEmail, subscribeTeacher } from '../../utils/teacherSignup'

// Invites teachers and parents to the consented update list, and lets them join right here: one tap opens
// a short form (mail, who I am, explicit consent), so nobody has to leave the page they are printing from.
// The full form with grades and subjects stays at /teachers/join. Not for kids' areas.
export default function TeacherListCta({ from, className = '' }) {
  const [open, setOpen] = useState(false), [email, setEmail] = useState(''), [role, setRole] = useState('מורה')
  const [consent, setConsent] = useState(false), [status, setStatus] = useState('idle')
  const submit = async e => {
    e.preventDefault()
    if (!consent) return
    if (!isValidEmail(email)) { setStatus('bad-email'); return }
    setStatus('sending')
    setStatus(await subscribeTeacher({ email, role, grades: [], subjects: [], consent, sourcePath: from }) ? 'sent' : 'error')
  }
  if (status === 'sent') return <p role="status" className={`teacher-list-cta no-print rounded-2xl bg-emerald-50 p-4 text-center font-bold text-emerald-800 ${className}`} dir="rtl">🎉 תודה, נרשמתם! המייל הבא יגיע עם חומרים חדשים. אפשר להסיר את עצמכם בכל רגע בקישור שבכל מייל.</p>
  if (!open) return <p className={`teacher-list-cta no-print text-center ${className}`} dir="rtl"><button type="button" onClick={() => setOpen(true)} className="inline-block min-h-[44px] rounded-2xl border-2 border-violet-300 bg-violet-50 px-4 py-2 font-black text-violet-800 hover:bg-violet-100">📬 רוצה לקבל חומרים חדשים לכיתה שלך? פעם בשבוע, בחינם</button></p>
  return (
    <form onSubmit={submit} className={`teacher-list-cta no-print mx-auto max-w-md space-y-3 rounded-2xl border-2 border-violet-200 bg-white p-4 text-right ${className}`} dir="rtl">
      <p className="font-black text-violet-800">📬 חומרים חדשים להדפסה, פעם בשבוע או בשבועיים</p>
      <label className="block font-bold">כתובת מייל
        <input type="email" required dir="ltr" autoComplete="email" maxLength={120} value={email} onChange={e => { setEmail(e.target.value); setStatus('idle') }} className="mt-1 block w-full rounded-xl border-2 border-slate-200 p-2.5 font-normal" /></label>
      <label className="block font-bold">אני
        <select value={role} onChange={e => setRole(e.target.value)} className="mt-1 block w-full rounded-xl border-2 border-slate-200 p-2.5 font-normal">{ROLES.map(r => <option key={r}>{r}</option>)}</select></label>
      <label className="flex items-start gap-2 text-sm leading-6"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" /><span>{CONSENT_TEXT} <Link to="/privacy" className="font-bold text-violet-700 underline">מדיניות הפרטיות</Link></span></label>
      <p className="text-xs text-slate-600">ההרשמה למבוגרים בלבד. רוצים לבחור כיתות ונושאים? <Link to="/teachers/join" state={from ? { from } : undefined} className="font-bold underline">לטופס המלא</Link></p>
      <button type="submit" disabled={!consent || status === 'sending'} className="min-h-[44px] w-full rounded-2xl bg-violet-600 px-5 py-2 font-black text-white disabled:opacity-40">{status === 'sending' ? 'שולחים…' : 'מצרפים אותי'}</button>
      {status === 'bad-email' && <p role="alert" className="font-bold text-red-700">כתובת המייל לא נראית תקינה.</p>}
      {status === 'error' && <p role="alert" className="font-bold text-red-700">לא הצלחנו להירשם. נסו שוב בעוד רגע.</p>}
    </form>
  )
}
