import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { daily, puzzleSvg } from './engine'
import { check, doneToday, load, won } from './state'
import './shapes.css'

// חידת הצורות היומית בדף הבית (בקשת בעל האתר, 23.12.2026). The answer itself is never shown here, only whether it is right.
export default function ShapesDaily() {
  const p = useMemo(() => daily(), [])
  const [text, setText] = useState('')
  const [msg, setMsg] = useState(null)
  const [done, setDone] = useState(() => doneToday(load()))
  const submit = e => { e.preventDefault(); const r = check(p, text); if (r.ok) { const s = won(true); setDone(true); setMsg({ ok: true, msg: `${r.msg} ${s.days > 1 ? `${s.days} ימים ברצף!` : 'מחר מחכה חידה חדשה.'}` }) } else setMsg(r) }
  return <section className="hp-sec no-print" aria-labelledby="shd-h"><div className="shd">
    <div className="sh-pic" dir="ltr" dangerouslySetInnerHTML={{ __html: puzzleSvg(p) }} />
    <div>
      <h2 id="shd-h">חידת הצורות של היום</h2>
      <p>כל צורה היא מספר. כמה יוצא בשורה האחרונה?</p>
      {!done && <form onSubmit={submit} noValidate><label className="sr-only" htmlFor="shd-i">התשובה שלך</label>
        <input id="shd-i" inputMode="numeric" maxLength={5} autoComplete="off" value={text} onChange={e => setText(e.target.value)} placeholder="?" /><button type="submit">בדיקה</button></form>}
      <p className={`sh-msg${msg?.ok || (done && !msg) ? ' ok' : ''}`} role="status">{msg?.msg || (done ? 'פתרת את החידה של היום. מחר מחכה חדשה.' : '')}</p>
      <Link to="/riddles/shapes">עוד חידות צורות, כמה שרוצים ←</Link>
    </div>
  </div></section>
}
