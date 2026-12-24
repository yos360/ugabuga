import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { boardDb, keepGift } from '../../utils/boardDb'
import { FIELD, monthName } from './BoardBits'

// The gift of a post that was approved (rules: /board/rules). Shown only in the browser that sent it, or through the winner's own link.
export default function GiftBox() {
  const [g, setG] = useState(null), [email, setEmail] = useState(''), [adult, setAdult] = useState(false), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [got, setGot] = useState(null)
  useEffect(() => {
    let live = true
    keepGift(new URLSearchParams(window.location.search).get('gift'))
    boardDb.gifts().then(list => { const l = Array.isArray(list) ? list : []; if (live) setG(l.find(x => x.win) || l.find(x => x.small) || null) })
    return () => { live = false }
  }, [])
  if (!g) return null
  const win = Boolean(g.win)
  const claim = async e => {
    e.preventDefault()
    if (!adult) return setMsg('סמנו שאתם בני 18 ומעלה.')
    setBusy(true); setMsg('')
    const r = await boardDb.claim({ t: g.t, big: win, email, adult: true }); setBusy(false)
    if (!r.ok) return setMsg(r.error === 'email' ? 'בדקו את כתובת המייל.' : r.error === 'no_gift' ? 'המתנה הזאת כבר נאספה.' : 'זה לא עבר. נסו שוב.')
    if (r.order) try { localStorage.setItem('ug-videostudio-order', r.order) } catch { /* private mode */ }
    try { window.gtag?.('event', win ? 'board_prize' : 'board_gift') } catch { /* ignore */ }
    setGot(r)
  }
  const box = 'mt-6 rounded-3xl border-4 border-emerald-700 bg-white p-5 text-slate-900 sm:p-7'
  if (got) return <section className={box} role="status">
    {got.courses ? <><h2 className="text-2xl font-black">🏆 חמשת הקורסים שלכם</h2><p className="mt-1">פתחו כל קישור פעם אחת במכשיר הזה. במכשיר אחר לוחצים בדף הקורס על שחזור גישה וכותבים את אותו מייל.</p>
      <ul className="mt-3 grid gap-2">{got.courses.map(c => <li key={c.url}><a href={c.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-lg font-bold text-violet-800 underline">{c.name}</a></li>)}</ul></>
      : <><h2 className="text-2xl font-black">🎁 המתנה פתוחה</h2><p className="mt-1 text-lg">סטודיו הווידאו פתוח לכם במכשיר הזה ל-30 יום, באיכות מלאה ובלי סימן מים.</p><Link to="/tools/video-maker" style={{ color: '#fff' }} className="mt-3 inline-flex min-h-12 items-center rounded-xl bg-emerald-700 px-6 text-lg font-bold">לפתוח את הסטודיו</Link></>}
  </section>
  return <form onSubmit={claim} noValidate className={box}>
    <h2 className="text-2xl font-black">{win ? `🏆 בחרנו בכם ליצירה של ${monthName(g.win)}!` : '🎁 ההודעה שלכם בלוח. תודה!'}</h2>
    <p className="mt-1 text-lg leading-relaxed">{win ? 'חמישה קורסים מלאים מחכים לכם: וורד, מצגות, קנבה, אקסל ופייתון.' : 'בתור תודה, סטודיו הווידאו שלנו נפתח לכם ל-30 יום בלי סימן מים: סרטון מתמונות, ברכה או הזמנה.'}</p>
    {win && <><label htmlFor="gb-m" className="mt-3 block font-bold">המייל שלכם (כדי לשחזר את הקורסים במכשיר אחר)</label><input id="gb-m" type="email" dir="ltr" autoComplete="email" maxLength={120} value={email} onChange={e => setEmail(e.target.value)} className={FIELD + ' min-h-11 max-w-md'} /></>}
    <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} className="h-5 w-5" /> אני בן או בת 18 ומעלה</label>
    <button disabled={busy} className="mt-3 min-h-12 rounded-xl bg-emerald-700 px-7 text-lg font-bold text-white disabled:opacity-60">{win ? 'לקבל את הקורסים' : 'לפתוח את המתנה'}</button>
    <p role="status" className="mt-2 min-h-6 font-bold text-rose-800">{msg}</p>
  </form>
}
