import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FreePaid from '../../components/ui/FreePaid'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { ITEMS, SCALE, TRAITS, TRAIT, score, level, style, FREE, FULL } from './personalityData'
import { payVisitor } from '../../utils/payVisitor'

// Hebrew Big Five personality test (owner 16.12.2026). The five scores, the style and one line per trait are free;
// the full report is UGABUGA Pro, ₪9.99 (pack "ocean"). Answers never leave the browser unless the visitor buys.
const KEY = 'ug-ocean'
const okTok = t => /^[a-f0-9]{24}$/.test(t || '')

const FAQ = [
  { q: 'כמה זמן לוקח המבחן?', a: '50 משפטים קצרים, בערך 7 דקות. אין תשובות נכונות או לא נכונות, רק מה שמתאים לכם.' },
  { q: 'על מה המבחן מבוסס?', a: 'על מודל חמשת הגורמים הגדולים של האישיות (Big Five), המודל המקובל ביותר במחקר הפסיכולוגי. המשפטים הם תרגום שלנו לפריטים הפתוחים של IPIP, שנמצאים בנחלת הכלל.' },
  { q: 'כמה זה עולה?', a: 'המבחן, חמשת הציונים וסגנון האישיות בחינם. הדוח המלא, עם הסבר מפורט, חוזקות, נקודות לתשומת לב וטיפים לכל תכונה, הוא חלק מעוגה בוגה פרו ועולה 9.99 ₪ בתשלום חד־פעמי, בלי מנוי.' },
  { q: 'האם זה מבחן קליני?', a: 'לא. זה כלי להיכרות עצמית ולשיחה, לא אבחון. הציונים מתארים נטיות, ואף ציון אינו טוב או רע יותר מאחר.' },
]

function Bars({ sc }) {
  return <div className="space-y-3">{TRAITS.map(t => <div key={t}>
    <div className="flex justify-between font-black"><span>{TRAIT[t].e} {TRAIT[t].name}</span><span>{sc[t]}</span></div>
    <div className="h-4 overflow-hidden rounded-full border-2 border-slate-800 bg-white"><div className="h-full" style={{ width: Math.max(4, sc[t]) + '%', background: TRAIT[t].c }} /></div>
    <div className="flex justify-between text-xs text-slate-600"><span>{TRAIT[t].low}</span><span>{TRAIT[t].high}</span></div>
  </div>)}</div>
}

function Full({ sc }) {
  return <div className="mt-6 space-y-5">
    <p className="inline-block rounded-full bg-amber-300 px-3 py-1 text-sm font-black">⭐ עוגה בוגה פרו · הדוח המלא</p>
    {TRAITS.map(t => { const r = FULL[t][level(sc[t])]; return <section key={t} className="rounded-2xl border-2 border-slate-800 bg-white p-4" style={{ borderInlineStartWidth: 8, borderInlineStartColor: TRAIT[t].c }}>
      <h3 className="text-xl font-black">{TRAIT[t].e} {TRAIT[t].name}: {sc[t]}</h3>
      <p className="mt-1">{r.look}</p>
      <p className="mt-3 font-black">💪 החוזקות שלכם</p><ul className="list-disc ps-6">{r.plus.map(x => <li key={x}>{x}</li>)}</ul>
      <p className="mt-2 font-black">👀 למה לשים לב</p><ul className="list-disc ps-6">{r.watch.map(x => <li key={x}>{x}</li>)}</ul>
      <p className="mt-2 font-black">📚 בלימודים ובעבודה</p><ul className="list-disc ps-6">{r.work.map(x => <li key={x}>{x}</li>)}</ul>
      <p className="mt-2 font-black">❤️ בחברות וביחסים</p><ul className="list-disc ps-6">{r.people.map(x => <li key={x}>{x}</li>)}</ul>
    </section> })}
    <button type="button" onClick={() => window.print()} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-3 text-lg font-black print:hidden">🖨️ הדפסה או שמירה כ־PDF</button>
  </div>
}

export default function PersonalityTest() {
  const [phase, setPhase] = useState('intro'), [ans, setAns] = useState([]), [k, setK] = useState(0)
  const [sc, setSc] = useState(null), [paid, setPaid] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  useEffect(() => {
    let last = null
    try { last = JSON.parse(localStorage.getItem(KEY) || 'null') } catch { /* private mode */ }
    const o = new URLSearchParams(location.search).get('paid')
    if (okTok(o)) {
      fetch(`/api/pay?o=${o}`).then(r => r.json()).then(j => {
        if (j?.ok && j.pack === 'ocean' && j.status === 'paid') {
          let s = null
          try { s = JSON.parse(j.meta || '{}').s } catch { /* bad meta */ }
          s = s || last?.s
          if (s) { setSc(s); setPaid(true); setPhase('done'); try { localStorage.setItem(KEY, JSON.stringify({ s, o })) } catch { /* ignore */ } }
        }
      }).catch(() => {})
    } else if (last?.s) setSc(last.s)
  }, [])
  const start = () => { setAns(Array(ITEMS.length).fill(0)); setK(0); setPaid(false); setPhase('q'); scrollTo(0, 0) }
  const pick = v => {
    const a = [...ans]; a[k] = v; setAns(a)
    if (k + 1 < ITEMS.length) { setTimeout(() => setK(k + 1), 160); return }
    const s = score(a); setSc(s); setPhase('done'); scrollTo(0, 0)
    try { localStorage.setItem(KEY, JSON.stringify({ s })) } catch { /* ignore */ }
  }
  const buy = async () => {
    setBusy(true); setMsg('')
    try {
      const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: 'ocean', meta: JSON.stringify({ s: sc }) }) })).json()
      if (j?.url) { location.href = j.url; return }
      setMsg('משהו השתבש. נסו שוב בעוד רגע.')
    } catch { setMsg('בעיית רשת. נסו שוב.') }
    setBusy(false)
  }

  const st = sc && style(sc)
  return <div dir="rtl" className="mx-auto max-w-3xl px-4 py-6">
    <SEO title="מבחן אישיות חינם בעברית: חמשת הגורמים הגדולים" description="מבחן אישיות בעברית לפי מודל Big Five: 50 משפטים, 7 דקות, וחמישה ציונים בחינם: פתיחות, מצפוניות, מוחצנות, נעימות ויציבות רגשית." path="/personality-test" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'מבחן IQ', href: '/iq-test' }, { label: 'מבחן אישיות' }]} />
    {phase === 'intro' && <div className="rounded-3xl border-2 border-slate-800 bg-violet-50 p-6 text-center">
      <p className="font-black text-violet-700">מבחן חמשת הגורמים הגדולים</p>
      <h1 className="text-4xl font-black">🧩 מבחן אישיות</h1>
      <p className="mt-3 text-lg">50 משפטים קצרים, בערך 7 דקות. מגלים איפה אתם עומדים בחמש התכונות הגדולות של האישיות.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">{TRAITS.map(t => <span key={t} className="rounded-full border-2 border-slate-800 bg-white px-3 py-1 font-bold">{TRAIT[t].e} {TRAIT[t].name}</span>)}</div>
      <button type="button" onClick={start} className="mt-5 rounded-xl border-2 border-slate-800 bg-violet-600 px-8 py-3 text-xl font-black text-white">מתחילים 🧩</button>
      <FreePaid id="ocean" />
      <p className="text-sm text-slate-600">בלי הרשמה. לא מבחן קליני.</p>
      {sc && <p className="mt-2 text-sm"><button type="button" className="font-bold underline" onClick={() => setPhase('done')}>לתוצאה הקודמת שלכם</button></p>}
    </div>}

    {phase === 'q' && <div className="rounded-3xl border-2 border-slate-800 bg-white p-6">
      <div className="flex items-center gap-3 font-bold"><span>{k + 1} / {ITEMS.length}</span><div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-violet-600" style={{ width: (k / ITEMS.length * 100) + '%' }} /></div></div>
      <p className="mt-5 text-slate-600">עד כמה המשפט הזה מתאר אתכם?</p>
      <h2 key={k} className="mt-1 text-3xl font-black">{ITEMS[k][0]}</h2>
      <div className="mt-5 grid gap-2 sm:grid-cols-5" role="group" aria-label="התשובה שלכם">{SCALE.map((s, i) => <button type="button" key={s} aria-pressed={ans[k] === i + 1} onClick={() => pick(i + 1)} className={'rounded-xl border-2 border-slate-800 px-2 py-3 font-bold ' + (ans[k] === i + 1 ? 'bg-violet-600 text-white' : 'bg-violet-50')}>{s}</button>)}</div>
      {k > 0 && <button type="button" onClick={() => setK(k - 1)} className="mt-4 font-bold underline">→ חזרה</button>}
    </div>}

    {phase === 'done' && sc && <div>
      <div className="rounded-3xl border-2 border-slate-800 bg-violet-50 p-6">
        <p className="text-center font-black text-violet-700">סגנון האישיות שלכם</p>
        <h1 className="text-center text-4xl font-black">{st.name}</h1>
        <p className="text-center">עם נגיעה של <b>{st.also}</b></p>
        <div className="mt-5"><Bars sc={sc} /></div>
        <div className="mt-5 space-y-2">{TRAITS.map(t => <p key={t}><b>{TRAIT[t].e} {TRAIT[t].name}:</b> {FREE[t][level(sc[t])]}</p>)}</div>
      </div>
      {paid ? <Full sc={sc} /> : <div className="mt-5 rounded-3xl border-2 border-slate-800 bg-white p-5">
        <p className="text-sm font-black text-amber-700">⭐ עוגה בוגה פרו</p>
        <h2 className="text-2xl font-black">הדוח המלא שלכם: 9.99 ₪</h2>
        <ul className="mt-2 list-disc ps-6"><li>איך כל תכונה נראית אצלכם ביום־יום</li><li>החוזקות שלכם, ולמה כדאי לשים לב</li><li>טיפים ללימודים ולעבודה</li><li>טיפים לחברות וליחסים</li><li>דוח להדפסה או לשמירה כ־PDF</li></ul>
        <button type="button" onClick={buy} disabled={busy} className="mt-4 rounded-xl border-2 border-slate-800 bg-orange-500 px-6 py-3 text-xl font-black text-white">{busy ? 'פותח תשלום…' : 'לדוח המלא · ₪9.99'}</button>
        {msg && <p role="alert" className="mt-2 font-bold text-red-700">{msg}</p>}
        <p className="mt-2 text-xs text-slate-600">תשלום חד־פעמי ומאובטח בכרטיס, Google Pay או Apple Pay. בלי מנוי.</p>
      </div>}
      <div className="mt-5 flex flex-wrap gap-3 print:hidden">
        <button type="button" onClick={start} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-3 font-black">🔄 עוד פעם</button>
        <Link to="/iq-test" className="rounded-xl border-2 border-slate-800 bg-white px-5 py-3 font-black">🧠 למבחן ה־IQ</Link>
      </div>
      <p className="mt-3 text-xs text-slate-600">הציונים הם 0–100 בכל תכונה, לפי התשובות שלכם. הם מתארים נטיות ולא יכולות, ואף ציון אינו טוב יותר מאחר.</p>
    </div>}

    <div className="mt-10 print:hidden"><SeoBody paragraphs={[
      'מבחן האישיות של עוגה בוגה מבוסס על מודל חמשת הגורמים הגדולים (Big Five): פתיחות לחוויות, מצפוניות וסדר, מוחצנות, נעימות ויציבות רגשית. זה המודל שהכי נחקר ומקובל בפסיכולוגיה של האישיות.',
      'עונים על 50 משפטים קצרים בסולם של חמש דרגות, ומקבלים מיד ציון מ־0 עד 100 בכל תכונה, סגנון אישיות ומשפט הסבר לכל תכונה, בחינם.',
    ]} faq={FAQ} /></div>
  </div>
}
