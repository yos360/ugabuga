import { PRO_ITEMS } from '../../data/proItems'
import { OPEN_DAY, OPEN_IDS, openNow } from '../../data/openNow'

// The same two boxes on every tool that has a free and a paid part (owner 22.12.2026): what is free, and what the
// optional payment adds. Texts and prices come from PRO_ITEMS (tests/pro.test.mjs checks them against the checkout).
export default function FreePaid({ id, className = 'my-4' }) {
  const x = PRO_ITEMS.find(i => i.id === id)
  if (!x) return null
  // Owner 2.1.2027: while "פתוח לכולם" runs there is nothing to pay for here (src/data/openNow.js).
  if (OPEN_IDS.includes(id) && openNow()) return <p className={`no-print mx-auto max-w-2xl rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-3 text-center font-bold text-slate-900 ${className}`}>🏡 בזמן שכולנו בבית: פתוח לכולם בחינם עד {OPEN_DAY}</p>
  const box = 'rounded-2xl border-2 p-3 text-start text-slate-900'
  return <section aria-label="מה בחינם ומה בתשלום" className={`no-print mx-auto grid max-w-2xl grid-cols-2 gap-2 sm:gap-3 ${className}`}>
    <div className={`${box} border-emerald-600 bg-emerald-50`}>
      <p className="flex flex-wrap justify-between gap-x-2 font-black"><span>✅ בחינם</span><span>0 ₪</span></p>
      <p className="mt-1 text-sm leading-snug">{x.free}</p>
    </div>
    <div className={`${box} border-amber-400 bg-amber-50`}>
      <p className="flex flex-wrap justify-between gap-x-2 font-black"><span>⭐ רק אם רוצים</span><span>{x.price} ₪</span></p>
      <p className="mt-1 text-sm leading-snug">{x.paid}</p>
    </div>
    <p className="col-span-2 text-center text-sm text-slate-600">מתחילים בחינם. משלמים רק אם בוחרים, פעם אחת ובלי מנוי.</p>
  </section>
}
