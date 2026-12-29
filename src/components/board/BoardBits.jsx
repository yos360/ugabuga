import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { KINDS } from '../../data/boardPosts'
import { boardDb, boardPhoto, likedKeys, rememberLike, waiting } from '../../utils/boardDb'
import './cork.css'
import { filterProblem, hasPhone, FILTER_MESSAGES } from '../../utils/contentFilter'

const track = (name, p) => { try { window.gtag?.('event', name, p) } catch { /* ignore */ } }
const day = v => new Date(v.length === 10 ? v + 'T12:00:00' : v).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })
export const monthName = m => new Date(m + '-15T12:00:00').toLocaleDateString('he-IL', { month: 'long', year: 'numeric' })
export const FIELD = 'w-full rounded-xl border-2 border-slate-400 bg-white px-3 py-2 text-lg text-slate-900'

export function LikeButton({ k, n = 0 }) {
  const [on, setOn] = useState(() => likedKeys().includes(k)), [added, setAdded] = useState(0)
  if (!k) return null
  const total = Math.max(n + added, on ? 1 : 0)
  const like = () => { if (on) return; rememberLike(k); setOn(true); setAdded(1); boardDb.like(k); track('board_like') }
  return <button type="button" onClick={like} aria-pressed={on} aria-label="אהבתי" className={`min-h-11 rounded-full border-2 px-4 font-bold ${on ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-slate-300 bg-white text-slate-800'}`}>{on ? '❤️' : '🤍'} {total > 0 ? total : 'אהבתי'}</button>
}

// One form for everything: a comment on a post (parent), or an idea / request / thank-you / something made.
export function BoardForm({ parent = null, ask, start = 'request', onDone }) {
  const id = useId(), [kind, setKind] = useState(parent ? 'comment' : start)
  const [body, setBody] = useState(''), [name, setName] = useState(''), [photo, setPhoto] = useState(null), [adult, setAdult] = useState(false), [mail, setMail] = useState('')
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [sent, setSent] = useState(false)
  if (sent) return <p role="status" className="rounded-xl bg-emerald-50 p-4 text-lg font-bold text-emerald-900">תודה! 💛 נקרא, ואחרי בדיקה קצרה זה יופיע בלוח. חזרו לעמוד הלוח באותו מכשיר, והמתנה תחכה לכם שם.</p>
  const pick = async e => {
    const f = e.target.files?.[0]; if (!f) return
    const p = await boardPhoto(f); setPhoto(p); setMsg(p ? '' : 'לא הצלחנו לפתוח את התמונה. נסו תמונה אחרת.')
  }
  const send = async e => {
    e.preventDefault()
    const pic = kind === 'made' ? photo : null, bad = filterProblem(body) || filterProblem(name) || (hasPhone(body + ' ' + name) ? 'no_contact' : '')
    if (body.trim().length < 2 && !pic) return setMsg('כתבו כמה מילים לפני השליחה.')
    if (bad) return setMsg(FILTER_MESSAGES[bad])
    if (pic && !adult) return setMsg('כדי לשלוח תמונה, סמנו שאתם מבוגרים ושאין בה פנים או שם מלא.')
    setBusy(true); setMsg('')
    try { await boardDb.send({ kind, parent, body: body.trim(), name: name.trim(), photo: pic, mail }); setSent(true); track('board_send', { kind }); onDone?.() }
    catch (err) { setMsg(FILTER_MESSAGES[err.message] || (err.message === 'bad_mail' ? 'בדקו את כתובת המייל.' : err.message === 'rate_limited' ? 'נשלחו הרבה הודעות בזמן קצר. נסו שוב בעוד כמה דקות.' : 'זה לא נשלח. נסו שוב.')) }
    setBusy(false)
  }
  return <form onSubmit={send} noValidate className="grid gap-3 text-right">
    {!parent && <div role="group" aria-label="מה תרצו לכתוב?" className="flex flex-wrap gap-2">{Object.entries(KINDS).map(([k, v]) =>
      <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setMsg('') }} className={`min-h-11 rounded-full border-2 px-4 font-bold ${kind === k ? 'border-violet-700 bg-violet-700 text-white' : 'border-slate-300 bg-white text-slate-800'}`}>{v.e} {v.t}</button>)}</div>}
    <label htmlFor={id + 't'} className="font-bold">{parent ? ask : KINDS[kind].ask}</label>
    <textarea id={id + 't'} rows={parent ? 2 : 3} maxLength={300} value={body} onChange={e => setBody(e.target.value)} className={FIELD} />
    {kind === 'made' && <div className="grid gap-2 rounded-xl bg-amber-50 p-3">
      <label htmlFor={id + 'p'} className="font-bold">📷 תמונה של היצירה (לא חובה)</label>
      <input id={id + 'p'} type="file" accept="image/*" onChange={pick} className="min-h-11 text-base file:me-3 file:min-h-11 file:rounded-xl file:border-2 file:border-solid file:border-slate-400 file:bg-white file:px-4 file:font-bold" />
      {photo && <img src={photo} alt="התמונה שבחרתם" className="max-h-48 justify-self-start rounded-xl" />}
      {photo && <label className="flex items-start gap-2"><input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" /><span>אני מבוגר/ת, מותר לי לפרסם את התמונה, ורואים בה רק את היצירה: בלי פנים, שם מלא, גן או בית ספר.</span></label>}
      <label htmlFor={id + 'm'} className="font-bold">מייל, רק כדי לכתוב לכם אם תזכו ביצירת החודש (לא חובה, לא מוצג)</label>
      <input id={id + 'm'} type="email" dir="ltr" maxLength={120} autoComplete="email" value={mail} onChange={e => setMail(e.target.value)} className={FIELD + ' min-h-11'} />
    </div>}
    <p className="rounded-xl bg-white px-3 py-2">🎁 תודה מאיתנו: כשההודעה תפורסם תקבלו חודש של סטודיו הווידאו בלי סימן מים. כתבו מה שאתם באמת חושבים, גם ביקורת. <Link to="/board/rules" className="font-bold underline">איך זה עובד</Link></p>
    <div className="flex flex-wrap items-end gap-2">
      <span className="min-w-0 flex-1 basis-40"><label htmlFor={id + 'n'} className="block text-sm font-bold">שם פרטי (לא חובה)</label><input id={id + 'n'} maxLength={24} autoComplete="off" value={name} onChange={e => setName(e.target.value)} className={FIELD + ' min-h-11'} /></span>
      <button disabled={busy} className="min-h-12 rounded-xl bg-violet-700 px-7 text-lg font-bold text-white disabled:opacity-60">{busy ? 'שולחים…' : 'שליחה'}</button>
    </div>
    <p role="status" className="min-h-6 font-bold text-rose-800">{msg}</p>
  </form>
}

export function Photo({ id, alt }) {
  const [src, setSrc] = useState(null)
  useEffect(() => { let live = true; boardDb.photo(id).then(p => live && typeof p === 'string' && p.startsWith('data:image/jpeg') && setSrc(p)); return () => { live = false } }, [id])
  return <div className="aspect-[4/3] bg-amber-50">{src && <img src={src} alt={alt} className="h-full w-full object-contain" />}</div>
}
export function Comments({ list }) {
  if (!list?.length) return null
  return <ul className="mt-3 grid gap-2">{list.map(c => <li key={c.id} className="rounded-xl bg-slate-100 px-3 py-2"><b>{c.name || 'אורח/ת'}:</b> {c.body}{c.reply && <Reply t={c.reply} />}</li>)}</ul>
}
export const Reply = ({ t }) => <p className="mt-2 rounded-xl bg-violet-50 px-3 py-2"><b>צוות עוגה בוגה:</b> {t}</p>

/** The visitor's own notes that wait for approval. Nobody else sees them. */
export function useWaiting(posts) {
  const [list, setList] = useState([])
  useEffect(() => { const f = () => setList(waiting(posts)); f(); addEventListener('board-mine', f); return () => removeEventListener('board-mine', f) }, [posts])
  return list
}
export function WaitingPost({ m, heading: H = 'h2' }) {
  const k = KINDS[m.kind] || KINDS.idea
  return <article className="cork-new flex h-full flex-col p-5"><span className="cork-wait self-start">⏳ ממתין לאישור, רק אתם רואים</span>{m.photo && <img src={m.photo} alt="התמונה שצירפתם" className="max-h-56 w-full object-contain" />}<p className="text-sm font-bold">{k.e} {k.t}</p><H className="mt-1 text-lg font-black">{m.name || 'הפתק שלכם'}</H><p className="mt-1 leading-relaxed">{m.body}</p></article>
}
export function TeamPost({ p, likes = {}, comments = [], heading: H = 'h2' }) {
  const [open, setOpen] = useState(false)
  return <article className="flex h-full flex-col rounded-3xl border-2 border-slate-200 bg-white p-5 text-slate-900">
    <p className="text-sm font-bold text-slate-600">{p.asked ? '💛 ביקשתם, הכנו' : p.fresh ? '✨ חדש באתר' : '👀 הכרתם?'} · צוות עוגה בוגה · {day(p.date)}</p>
    <H className="mt-2 text-xl font-black leading-snug"><span aria-hidden="true">{p.emoji}</span> {p.title}</H>
    <p className="mt-1 leading-relaxed">{p.blurb}</p>
    <Link to={p.to} className="mt-2 inline-flex min-h-11 items-center self-start font-bold text-violet-800 underline underline-offset-4">לעמוד ←</Link>
    <Comments list={comments} />
    <div className="mt-auto flex flex-wrap gap-2 pt-3"><LikeButton k={p.key} n={likes[p.key]} />
      {p.key && !open && <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-4 font-bold">💬 להגיב</button>}</div>
    {open && <div className="mt-3"><BoardForm parent={p.key} ask={p.ask} /></div>}
  </article>
}
export function VisitorPost({ p, likes = {}, comments = [], heading: H = 'h2' }) {
  const [open, setOpen] = useState(false), k = KINDS[p.kind] || KINDS.idea, key = 'p' + p.id
  return <article className="flex h-full flex-col overflow-hidden rounded-3xl border-2 border-amber-300 bg-white text-slate-900">
    {p.photo && <Photo id={p.id} alt={p.body || 'יצירה ששלחו לנו'} />}
    <div className="flex flex-1 flex-col p-5">
      {p.win && <p className="mb-2 self-start rounded-full bg-amber-300 px-3 py-1 font-black">🏆 היצירה של {monthName(p.win)}</p>}
      <p className="text-sm font-bold text-slate-600">{k.e} {k.t} · {day(p.at)}</p>
      <H className="mt-2 text-lg font-black">{p.name || 'אורח/ת'}</H>
      {p.body && <p className="mt-1 leading-relaxed">{p.body}</p>}
      {p.reply && <Reply t={p.reply} />}
      <Comments list={comments} />
      <div className="mt-auto flex flex-wrap gap-2 pt-3"><LikeButton k={key} n={likes[key]} />
        {!open && <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-4 font-bold">💬 להגיב</button>}</div>
      {open && <div className="mt-3"><BoardForm parent={key} ask="מה תרצו לענות?" /></div>}
    </div>
  </article>
}
