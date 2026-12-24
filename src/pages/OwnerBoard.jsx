import { useCallback, useEffect, useState } from 'react'
import SEO from '../components/ui/SEO'
import { ownerSupabase } from '../utils/ownerAuth'
import { KINDS } from '../data/boardPosts'

// /admin/board: visitors' posts wait here. Approve (with an answer from us, if there is one) or delete.
function Row({ p, onSet }) {
  const [reply, setReply] = useState(p.reply || ''), [sure, setSure] = useState(false), k = KINDS[p.kind], waiting = p.status === 'new'
  return <li className={`rounded-2xl border-2 bg-white p-4 ${waiting ? 'border-amber-400' : 'border-slate-200'}`}>
    <p className="text-sm font-bold text-slate-600">{waiting ? '⏳ מחכה' : '✅ בלוח'} · {k ? `${k.e} ${k.t}` : `💬 תגובה על ${p.parent?.startsWith('n:') ? p.parent.slice(2) : 'הודעה ' + p.parent?.slice(1)}`} · {new Date(p.created_at).toLocaleString('he-IL')}</p>
    {p.photo && <img src={p.photo} alt="התמונה שנשלחה" className="mt-2 max-h-72 rounded-xl" />}{!p.photo && p.has_photo && <p>📷 יש תמונה</p>}
    <p className="mt-2 text-lg"><b>{p.name || 'בלי שם'}:</b> {p.body || '(בלי טקסט)'}</p>
    <label className="mt-2 block text-sm font-bold">התשובה שלנו (לא חובה)<input value={reply} maxLength={400} onChange={e => setReply(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl border-2 border-slate-300 px-3" /></label>
    <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => onSet(p.id, 'ok', reply)} className="min-h-11 rounded-xl bg-emerald-700 px-5 font-bold text-white">{waiting ? '✅ לאשר' : 'לשמור תשובה'}</button>
      <button type="button" onClick={() => (sure ? onSet(p.id, 'gone', null) : setSure(true))} className="min-h-11 rounded-xl border-2 border-rose-300 px-5 font-bold text-rose-800">{sure ? 'כן, למחוק לתמיד' : 'למחוק'}</button></div>
  </li>
}
export default function OwnerBoard() {
  const [rows, setRows] = useState(null), [error, setError] = useState('')
  const load = useCallback(() => ownerSupabase.rpc('owner_board_list').then(({ data, error: e }) => { if (e) setError('הלוח לא נטען. רעננו את הדף.'); else { setRows(data || []); setError('') } }), [])
  useEffect(() => { load() }, [load])
  const set = (id, status, reply) => ownerSupabase.rpc('owner_board_set', { p_id: id, p_status: status, p_reply: reply }).then(({ error: e }) => (e ? setError('הפעולה לא נשמרה. נסו שוב.') : load()))
  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
    <SEO title="ניהול הלוח" description="אישור הודעות של גולשים." noindex path="/admin/board" />
    <h1 className="text-3xl font-black">📌 הלוח: הודעות של גולשים</h1>
    <p className="mt-1">שום דבר לא מופיע בלוח לפני אישור. <a href="/board" className="font-bold underline">לצפייה בלוח</a></p>
    {error && <p role="alert" className="mt-3 font-bold text-rose-800">{error}</p>}
    {rows && !rows.length && <p className="mt-6 text-lg">עוד אין הודעות.</p>}
    <ul className="mt-5 grid gap-4">{(rows || []).map(p => <Row key={p.id + p.status} p={p} onSet={set} />)}</ul>
  </div>
}
