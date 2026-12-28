import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { suppliersDb } from '../../utils/suppliersDb'

// The first 50 suppliers receive founding status.
// Founders are marked automatically in the database (sup_auto_founder trigger).
export const FOUNDING = { limit: 50, freeMonths: 'חודשיים', month: '9.90' }

export function useFoundingPlaces() {
  const [left, setLeft] = useState(null)
  useEffect(() => {
    let live = true
    suppliersDb.founding().then(d => { if (live && d) setLeft(Math.max(0, (d.limit || FOUNDING.limit) - (d.taken || 0))) }).catch(() => {})
    return () => { live = false }
  }, [])
  return left
}

const PERKS = [
  'כרטיס ספק באתר בחינם, כבר עכשיו',
  'תג 🏅 ספק מייסד על הכרטיס ובעמוד שלכם',
  'כשהפרימיום ייפתח, נעדכן את הספקים המייסדים בפרטים',
]

// `isFounder`: the signed-in supplier already holds a founding place.
export default function FoundingOffer({ cta = true, isFounder = false, className = '' }) {
  const left = useFoundingPlaces()
  if (left === 0 && !isFounder) return null
  return <section className={`wobbly border-2 border-amber-400 bg-amber-50 p-5 sm:p-6 ${className}`} aria-labelledby="founding-h">
    <h2 id="founding-h" className="font-display text-2xl font-bold sm:text-3xl">🏅 {isFounder ? 'אתם ספק מייסד!' : `${FOUNDING.limit} הספקים הראשונים = ספקים מייסדים`}</h2>
    <p className="mt-1 text-lg">
      {isFounder ? 'תג ספק מייסד נשמר לכם. הכרטיס הבסיסי שלכם נשאר בחינם.'
        : '50 העסקים הראשונים מצטרפים בחינם, והכרטיס הבסיסי שלהם נשאר בחינם. אחרי שהמקומות יתמלאו, ההצטרפות תהיה בתשלום.'}
    </p>
    {left != null && !isFounder && <p className="mt-2 inline-block rounded-full bg-white px-3 py-1 font-bold text-amber-800">נשארו {left} מתוך {FOUNDING.limit} מקומות</p>}
    <ul className="mt-3 space-y-1 text-[17px]">{PERKS.map(t => <li key={t} className="flex gap-2"><span aria-hidden="true" className="font-black text-amber-600">✓</span><span>{t}</span></li>)}</ul>
    <p className="mt-2 text-sm text-slate-600">בלי התחייבות ובלי כרטיס אשראי. מי שמצטרף עכשיו נשאר בכרטיס החינמי.</p>
    {cta && !isFounder && <Link to="/suppliers/me" className="mt-4 inline-block rounded-2xl bg-[var(--ink)] px-5 py-3 text-lg font-bold text-white">לשריין מקום כספק מייסד ←</Link>}
  </section>
}
