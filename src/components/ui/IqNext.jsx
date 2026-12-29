import { useEffect, useState } from 'react'
import { APART, BRAIN_FULL, BRAIN_IQ, FIVE_SUM, PASS_SUM, SAVE } from '../../utils/iqReport'
import { payVisitor } from '../../utils/payVisitor'
import { logMovie as logStep } from '../../tools/memorymovie/log'

// After a paid IQ score (owner, 29.12.2026: "one brings the other"): the brain training beside its real price, five more tests, or both.
const SUMS = { brain: BRAIN_IQ, brainpass: PASS_SUM, iq5: FIVE_SUM }
export default function IqNext({ order }) {
  const [pick, setPick] = useState(''), [mail, setMail] = useState(''), [busy, setBusy] = useState(false), [bad, setBad] = useState('')
  const pay = async pack => {
    setBusy(true); setBad(''); logStep('iq-pay', { c: pack })
    try {
      const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack, meta: '', iqo: order, email: mail }) })).json()
      if (j?.url) { location.href = j.url; return }
      if (j?.error === 'email') { setBad('בדקו את כתובת המייל.'); setBusy(false); return }
    } catch { /* below */ }
    setBad('לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע.'); setBusy(false)
  }
  const box = (id, dark) => `block w-full rounded-2xl border-2 border-slate-800 p-4 text-center disabled:opacity-60 ${dark ? 'bg-orange-700 text-white' : 'bg-white text-slate-900'} ${pick === id ? 'outline outline-4 outline-offset-2 outline-amber-500' : ''}`
  const list = a => <span className="mt-2 block space-y-1 text-right text-sm leading-snug">{a.map(x => <span key={x} className="block">✓ {x}</span>)}</span>
  return <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-slate-800 bg-amber-50 p-4 text-slate-900">
    <h2 className="text-2xl font-black">🧠 ועכשיו מאמנים אותו</h2>
    <p className="mt-1"><b>שכל חד</b> עולה {BRAIN_FULL} ₪. בשבילכם, כי עשיתם את מבחן ה־IQ, המחיר הוא <b>{BRAIN_IQ} ₪</b>.</p>
    <div className="mt-3 grid gap-3">
      <button type="button" disabled={busy} aria-pressed={pick === 'brain'} onClick={() => setPick('brain')} className={box('brain')}><b className="block text-lg">שכל חד ל־30 יום</b><span className="text-3xl font-black"><s className="text-lg font-bold opacity-60">{BRAIN_FULL} ₪</s> {BRAIN_IQ} ₪</span>{list(['טריק לזיכרון וחמישה משחקים קצרים בכל יום', 'סיפור בלשי בשלושים פרקים, מוקרא בקול', 'חמש בדיקות מוח, כדי לראות את המספרים שלכם'])}</button>
      <button type="button" disabled={busy} aria-pressed={pick === 'brainpass'} onClick={() => setPick('brainpass')} className={box('brainpass', true)}><b className="block text-lg">כרטיס מוח: גם וגם</b><span className="text-3xl font-black">{PASS_SUM} ₪</span>{list(['שכל חד ל־30 יום', 'חמישה מבחני IQ עם הציון', `בנפרד ${APART} ₪, אז חוסכים ${SAVE} ₪`])}</button>
      <button type="button" disabled={busy} onClick={() => { setPick(''); pay('iq5') }} className={box('iq5')}><b className="block text-lg">עוד חמישה מבחני IQ</b><span className="text-3xl font-black">{FIVE_SUM} ₪</span>{list(['לעשות שוב, או לשלוח למשפחה ולחברים', 'כל אחד רואה את הציון שלו', 'קישור אחד לכולם'])}</button>
    </div>
    {pick && <form onSubmit={e => { e.preventDefault(); pay(pick) }} className="mt-4">
      <label className="block font-bold">המייל שלכם, לקישור האישי<input type="email" required maxLength={120} autoComplete="email" dir="ltr" value={mail} onChange={e => setMail(e.target.value)} className="mt-1 w-full rounded-xl border-2 border-slate-800 bg-white px-3 py-3 text-lg text-slate-900" /></label>
      <button type="submit" disabled={busy} className="mt-3 w-full rounded-xl border-2 border-slate-800 bg-slate-900 px-5 py-3 text-xl font-black text-white">{busy ? 'פותח תשלום…' : `להמשיך לתשלום · ${SUMS[pick]} ₪`}</button>
    </form>}
    {bad && <p role="alert" className="mt-2 font-bold">{bad}</p>}
    <p className="mt-3"><a href="/brain/" className="underline">קודם לנסות את היום הראשון של שכל חד, בחינם</a></p>
    <p className="mt-1 text-xs text-slate-600">תשלום אחד, בלי מנוי.</p>
  </div>
}
// The page of somebody who bought five tests or the brain pass: /iq-test?paid=<order>. It holds everything they bought.
export function FiveBoard() {
  const [b, setB] = useState(null), [copied, setCopied] = useState(false)
  useEffect(() => {
    const o = new URLSearchParams(location.search).get('paid') || ''
    if (!/^[a-f0-9]{24}$/.test(o)) return undefined
    let t, n = 0
    const get = () => fetch('/api/pay?o=' + o).then(r => r.json()).then(j => {
      if (!['iq5', 'brainpass'].includes(j?.pack)) return
      if (j.status === 'paid') setB({ o, pass: j.pack === 'brainpass', left: j.total - j.used, link: `${location.origin}/iq-test?gift=${j.gift}` })
      else if (j.status === 'new' && ++n < 20) { setB({ wait: true }); t = setTimeout(get, 2500) } else setB(null)
    }).catch(() => {})
    get()
    return () => clearTimeout(t)
  }, [])
  if (!b) return null
  const card = 'mx-auto mb-5 max-w-xl rounded-3xl border-2 border-green-700 bg-green-50 p-5 text-center text-slate-900', btn = 'inline-block rounded-xl border-2 border-slate-800 px-5 py-3 text-lg font-black'
  if (b.wait) return <div role="status" className={card}><p className="text-xl font-black">תודה! מאשרים את התשלום, עוד רגע…</p></div>
  return <>
    {b.pass && <div className={card}><h2 className="text-2xl font-black">🧠 שכל חד פתוח לכם</h2><p className="mt-1">שלושים ימים, אחד ביום או כמה ברצף.</p><p className="mt-3"><a href={'/brain/?paid=' + b.o} className={btn + ' bg-slate-900 text-white'}>מתחילים את יום 1 ←</a></p></div>}
    <div className={card}><h2 className="text-2xl font-black">🎁 {b.left > 1 ? `נשארו לכם ${b.left} מבחני IQ` : b.left ? 'נשאר לכם מבחן IQ אחד' : 'כל חמשת המבחנים נוצלו'}</h2>
      {b.left > 0 && <><p className="mt-1">שולחים את הקישור למי שרוצים, או פותחים אותו בעצמכם ועושים מבחן חדש. בסוף רואים את הציון, בלי לשלם.</p>
        <p className="mt-2 break-all text-sm font-bold" dir="ltr">{b.link}</p>
        <p className="mt-3 flex flex-wrap justify-center gap-2"><a href={`https://wa.me/?text=${encodeURIComponent('יש לכם ממני מבחן IQ במתנה 🎁 הציון בסוף כבר שולם:\n' + b.link)}`} target="_blank" rel="noopener noreferrer" className={btn + ' bg-green-700 text-white'}>שליחה בוואטסאפ</a><button type="button" onClick={() => navigator.clipboard?.writeText(b.link).then(() => setCopied(true)).catch(() => {})} className={btn + ' bg-white'}>{copied ? 'הועתק ✓' : 'העתקת הקישור'}</button><a href={b.link} className={btn + ' bg-white'}>מבחן חדש לעצמי</a></p></>}
      <p className="mt-3 text-sm">כדאי לשמור את העמוד הזה: הכתובת שלו פותחת את הכול בכל מכשיר.</p>
    </div>
  </>
}
