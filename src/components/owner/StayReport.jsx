import { useEffect, useState } from 'react'
import { ownerSupabase } from '../../utils/ownerAuth'

// Do banners and pop-ups make people leave? (owner, 28.12.2026): the same hours of the last 14 days, side by side (owner_stay_report).
// Everyone is followed for 30 minutes from their first page of the day, so the last half hour is left out of today.
const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : '—'
const time = s => s == null ? '—' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const at = clock => { const d = new Date(), [h, m] = clock.split(':'); d.setHours(+h, +m, 0, 0); return d }
export default function StayReport({ tick = 0 }) {
  const [from, setFrom] = useState('00:00'), [to, setTo] = useState('23:59'), [rows, setRows] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    let live = true
    const a = at(from), b = new Date(Math.min(at(to).getTime(), Date.now() - 30 * 60000))
    if (!(b > a)) { setRows([]); return undefined }
    ownerSupabase.rpc('owner_stay_report', { p_from: a.toISOString(), p_to: b.toISOString(), p_days: 14 }).then(({ data, error: e }) => {
      if (!live) return
      setError(e ? 'הנתונים לא נטענו.' : ''); setRows(e || !Array.isArray(data) ? [] : data)
    })
    return () => { live = false }
  }, [from, to, tick])
  const cell = 'p-2 whitespace-nowrap'
  return <div>
    <p className="mb-3 text-sm text-slate-600">אותן שעות בכל אחד מ־14 הימים האחרונים. עוקבים אחרי כל מבקר חצי שעה מהכניסה הראשונה שלו באותו יום. באנרים חדשים מ־28.12 ב־11:45, פופ־אפים מתחלפים מ־17:55.</p>
    <p className="mb-3 flex flex-wrap gap-3 text-sm font-bold">
      <label>משעה <input type="time" value={from} onChange={e => e.target.value && setFrom(e.target.value)} className="rounded border p-2" /></label>
      <label>עד שעה <input type="time" value={to} onChange={e => e.target.value && setTo(e.target.value)} className="rounded border p-2" /></label>
    </p>
    {error && <p className="rounded-xl bg-amber-50 p-3 text-sm font-bold">{error}</p>}
    {!rows ? <p className="text-sm text-slate-500">טוען…</p> : <div className="overflow-x-auto"><table className="w-full text-right text-sm">
      <thead><tr className="border-b">{['יום', 'מבקרים', 'ראו דף אחד בלבד', 'דפים למבקר', 'זמן חציוני', 'הדפיסו או הורידו', 'יצאו אחרי 15–25 שניות', 'מגוגל', 'מגוגל: דף אחד', 'מגוגל: זמן', 'ראו פופ־אפ', 'המשיכו אחריו', 'יצאו מיד', 'לחצו'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.day} className="border-b">
        <td className={cell}>{new Date(`${r.day}T12:00:00`).toLocaleDateString('he-IL', { weekday: 'short', day: 'numeric', month: 'numeric' })}</td>
        <td className={cell}>{r.n}</td><td className={cell}>{pct(r.one, r.n)}</td><td className={cell}>{r.pages ?? '—'}</td><td className={cell}>{time(r.median)}</td>
        <td className={cell}>{pct(r.printed, r.n)}</td><td className={cell}>{pct(r.left15, r.over15)}</td>
        <td className={cell}>{r.google}</td><td className={cell}>{pct(r.google_one, r.google)}</td><td className={cell}>{time(r.google_median)}</td>
        <td className={cell}>{r.pop || '—'}</td><td className={cell}>{pct(r.pop_on, r.pop)}</td><td className={cell}>{pct(r.pop_left, r.pop)}</td><td className={cell}>{r.pop ? r.pop_press : '—'}</td>
      </tr>)}</tbody></table></div>}
  </div>
}
