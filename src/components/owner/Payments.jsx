import { useEffect, useRef, useState } from 'react'
import { ownerSupabase } from '../../utils/ownerAuth'
import { visitorName } from '../../utils/visitorNames'
import { PRO_ITEMS } from '../../data/proItems'
import { playKaching, unlockAudio } from '../../utils/arrivalSound'

// UGABUGA Pro payments (owner 16.12.2026, like Thinkabara's payments table): every visit to the Tranzila page, how it
// ended, and the visitor's made-up name so the owner sees when one person tries twice. Test payments are marked.
const free = r => r.status === 'paid' && Number(r.sum) === 0 && (r.ipv === 'open' ? '🎁 נפתח בחינם, לא קנייה' : '🎁 מתנה, לא קנייה')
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

const authHeaders = async () => { const { data } = await ownerSupabase.auth.getSession(); return { Authorization: `Bearer ${data?.session?.access_token || ''}` } }
// Sales, asked every 20 seconds: when the number grows the till rings, once per sale per browser, in the report,
// in the floating window and in the small page alike (owner, 22.12.2026, like Thinkabara).
export function useSales(volume = 0.6) {
  const [s, setS] = useState(null), seen = useRef(null), vol = useRef(volume)
  useEffect(() => { vol.current = volume }, [volume])
  useEffect(() => {
    let live = true
    const check = async () => {
      try {
        const t0 = new Date(); t0.setHours(0, 0, 0, 0)
        const r = await fetch(`/api/pay/admin?n=1&from=${Math.floor(t0 / 1000)}`, { headers: await authHeaders() })
        const j = r.ok ? await r.json() : null
        if (!live || !j) return
        const fresh = seen.current !== null && j.paid > seen.current
        seen.current = j.paid
        // No ring here (owner, 30.12.2026): the till rings in one place only, his private numbers page, once per sale.
        setS(cur => ({ ...j, at: fresh ? Date.now() : cur?.at || 0 }))
      } catch { /* try again in 20 seconds */ }
    }
    check(); const t = setInterval(check, 20000)
    return () => { live = false; clearInterval(t) }
  }, [])
  return s
}
export function SaleLine({ sale, volume = 0.6 }) {
  if (!sale) return null
  const l = sale.last, hot = l && Date.now() / 1000 - l.paid_ts < 120
  return <p className={`my-1.5 rounded-xl px-2 py-1.5 text-sm font-bold ${hot ? 'bg-emerald-200' : 'bg-amber-50'}`}>
    💰 מכירות היום: {sale.today.c} · ₪{sale.today.total.toFixed(2)} · סה״כ {sale.paid}
    <button type="button" className="ms-1 px-1" title="להשמיע את הקופה" aria-label="להשמיע את הקופה" onClick={() => { unlockAudio(); playKaching(volume, authHeaders) }}>🔊</button>
    <span className="block text-xs font-normal">{l ? <>אחרונה: {NAME[l.pack] || l.pack} · ₪{l.sum} · {clock(l.paid_ts)}</> : 'עוד אין מכירות'}</span>
  </p>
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
      <tbody>{d.rows.map(r => { const w = who(r), n = visitorName(w), k = count(w); return <tr key={r.id + r.ts} className="border-b" style={r.test || free(r) ? { opacity: 0.55 } : undefined}>
        <td className="whitespace-nowrap p-2">{clock(r.ts)}</td>
        <td className="whitespace-nowrap p-2">{n ? <b>{n.emoji} {n.name}</b> : '—'}{k > 1 && <span className="ms-1 rounded-full bg-emerald-100 px-1.5 font-bold text-emerald-800">🔁 {k} ניסיונות</span>}</td>
        <td className="p-2 font-bold">{NAME[r.pack] || r.pack}</td>
        <td className="p-2" dir={free(r) ? 'rtl' : 'ltr'}>{free(r) ? 'בחינם' : `₪${r.sum}`}</td>
        <td className="p-2" dir="ltr">{r.email || '—'}</td>
        <td className="p-2">{country(r.country)}</td>
        {/* An order of 0 shekels is not a sale (owner 2.1.2027 took a free pass in this list for a purchase): a free pass, a gift or a retest. */}
        <td className={`p-2 ${r.status === 'paid' && !free(r) ? 'font-bold' : ''}`}>{free(r) || ST[r.status] || r.status}{r.status === 'paid' && r.paid_ts ? ` · ${clock(r.paid_ts).split(' ').pop()}` : ''}{r.status === 'failed' && r.tz_code ? ` (קוד ${r.tz_code})` : ''}</td>
      </tr> })}</tbody>
    </table></div>}
    <p className="mt-2 text-xs text-slate-500">המספרים למעלה בלי תשלומי הבדיקה שלך. השם של כל גולש זהה לשם שלו בשאר הדוח (בתשלומים מהיום והלאה).</p>
  </div>
}
