import { useEffect, useState } from 'react'
import { ownerSupabase } from '../../utils/ownerAuth'
import { visitorName } from '../../utils/visitorNames'
import { PRO_ITEMS } from '../../data/pro'

// UGABUGA Pro payments (owner 16.12.2026, like Thinkabara's payments table): every visit to the Tranzila page, how it
// ended, and the visitor's made-up name so the owner sees when one person tries twice. Test payments are marked.
const ST = { paid: '✅ שילם', new: '⏳ הגיע לדף התשלום ולא שילם', failed: '❌ הכרטיס נדחה', check: '🔎 לבדיקה ידנית' }
const NAME = { ...Object.fromEntries(PRO_ITEMS.map(x => [x.id, `${x.icon} ${x.name}`])), test: '🧪 תשלום בדיקה' }
const clock = ts => new Date(ts * 1000).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })
const country = c => { try { return c ? new Intl.DisplayNames(['he'], { type: 'region' }).of(c) : '—' } catch { return c } }

export function usePayments(from, to, tick = 0) {
  const [d, setD] = useState(null)
  useEffect(() => {
    let live = true
    ownerSupabase.auth.getSession().then(({ data }) => {
      const t = data?.session?.access_token
      if (!t) return null
      return fetch(`/api/pay/admin?from=${Math.floor(from / 1000)}&to=${Math.floor(to / 1000)}`, { headers: { Authorization: `Bearer ${t}` } }).then(r => (r.ok ? r.json() : null))
    }).then(j => { if (live) setD(j || { rows: [], sums: [], error: true }) }).catch(() => live && setD({ rows: [], sums: [], error: true }))
    return () => { live = false }
  }, [from, to, tick])
  return d
}

export default function Payments({ d }) {
  if (!d) return <p className="text-sm text-slate-500">טוען…</p>
  if (d.error) return <p className="rounded-xl bg-amber-50 p-3 text-sm font-bold">לא הצלחנו לטעון את התשלומים. נסו לרענן.</p>
  const sum = st => d.sums.find(x => x.status === st) || { c: 0, total: 0 }
  const tries = d.sums.reduce((n, x) => n + x.c, 0)
  const who = r => r.tv || r.ipv, count = w => d.rows.filter(x => who(x) === w).length
  return <div>
    <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[[tries || '—', 'הגיעו לדף התשלום', 'bg-violet-50'], [sum('paid').c || '—', `שילמו${sum('paid').c ? ` · ₪${(sum('paid').total || 0).toFixed(2)}` : ''}`, 'bg-emerald-50'], [sum('new').c || '—', 'לא סיימו לשלם', 'bg-amber-50'], [(sum('failed').c + sum('check').c) || '—', 'נכשלו / לבדיקה', 'bg-red-50']].map(([v, t, c]) =>
        <div key={t} className={`rounded-2xl border-2 border-slate-200 p-3 text-center ${c}`}><b className="block text-3xl">{v}</b><span className="text-sm">{t}</span></div>)}
    </div>
    {!d.rows.length ? <p className="text-sm text-slate-500">עוד אף אחד לא הגיע לדף התשלום בתקופה הזו.</p> : <div className="overflow-x-auto"><table className="w-full text-sm">
      <thead><tr className="border-b-2 text-right">{['מתי', 'מי', 'מה', 'סכום', 'מייל', 'מדינה', 'מה קרה'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{d.rows.map(r => { const w = who(r), n = visitorName(w), k = count(w); return <tr key={r.id + r.ts} className="border-b" style={r.test ? { opacity: 0.55 } : undefined}>
        <td className="whitespace-nowrap p-2">{clock(r.ts)}</td>
        <td className="whitespace-nowrap p-2">{n ? <b>{n.emoji} {n.name}</b> : '—'}{k > 1 && <span className="ms-1 rounded-full bg-emerald-100 px-1.5 font-bold text-emerald-800">🔁 {k} ניסיונות</span>}</td>
        <td className="p-2 font-bold">{NAME[r.pack] || r.pack}</td>
        <td className="p-2" dir="ltr">₪{r.sum}</td>
        <td className="p-2" dir="ltr">{r.email || '—'}</td>
        <td className="p-2">{country(r.country)}</td>
        <td className={`p-2 ${r.status === 'paid' ? 'font-bold' : ''}`}>{ST[r.status] || r.status}{r.status === 'paid' && r.paid_ts ? ` · ${clock(r.paid_ts).split(' ').pop()}` : ''}{r.status === 'failed' && r.tz_code ? ` (קוד ${r.tz_code})` : ''}</td>
      </tr> })}</tbody>
    </table></div>}
    <p className="mt-2 text-xs text-slate-500">המספרים למעלה בלי תשלומי הבדיקה שלך. השם של כל גולש זהה לשם שלו בשאר הדוח (בתשלומים מהיום והלאה).</p>
  </div>
}
