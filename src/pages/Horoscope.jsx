import { useEffect, useState } from 'react'
import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import SpeakButton from '../components/ui/SpeakButton'
import PrintPreview from '../components/ui/PrintPreview'
import { SIGNS, FAQ, dayNo, reading, signOf } from '../data/horoscope'
import './horoscope.css'

// /horoscope — a daily horoscope for kids, for fun only (data/horoscope.js). The chosen sign stays on this device.
const label = n => new Date(n * 864e5).toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export default function Horoscope() {
  const [today] = useState(() => dayNo())
  const [off, setOff] = useState(0), [mine, setMine] = useState(''), [d, setD] = useState(''), [m, setM] = useState(''), [printing, setPrinting] = useState(false)
  useEffect(() => { try { const s = localStorage.getItem('ug-sign'); if (SIGNS.some(x => x.id === s)) setMine(s) } catch { /* private mode */ } }, [])
  const choose = id => { setMine(id); try { localStorage.setItem('ug-sign', id) } catch { /* private mode */ } }
  const byBirthday = (dd, mm) => { setD(dd); setM(mm); if (dd && mm) choose(signOf(+dd, +mm)) }
  const day = today + off, i = SIGNS.findIndex(s => s.id === mine), s = SIGNS[i], r = s && reading(i, day)
  return <div className="mx-auto max-w-5xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="הורוסקופ יומי לילדים: 12 מזלות, מחשבה ומשימה לכל יום" description="הורוסקופ יומי לילדים, בעברית ובחינם: לכל מזל מחשבה טובה, משהו על חברים ובית ספר ומשימה קטנה. מתחלף בכל יום, רק לכיף ובלי תחזיות." path="/horoscope" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הורוסקופ יומי לילדים' }]} />
    <header className="hs-hero"><h1>🌟 הורוסקופ יומי לילדים</h1><p>{label(day)}</p><p>מחשבה טובה, משהו על חברים ומשימה קטנה לכל מזל. רק לכיף: אף אחד לא מנחש כאן את העתיד.</p></header>
    <div className="hs-tools no-print">
      <div className="hs-bd"><b>מתי יום ההולדת שלך?</b><select aria-label="יום" value={d} onChange={e => byBirthday(e.target.value, m)}><option value="">יום</option>{Array.from({ length: 31 }, (_, n) => <option key={n}>{n + 1}</option>)}</select><select aria-label="חודש" value={m} onChange={e => byBirthday(d, e.target.value)}><option value="">חודש</option>{['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'].map((x, n) => <option key={x} value={n + 1}>{x}</option>)}</select></div>
      <div className="hs-days" role="group" aria-label="איזה יום">{[[-1, 'אתמול'], [0, 'היום'], [1, 'מחר']].map(([o, t]) => <button key={o} type="button" aria-pressed={off === o} onClick={() => setOff(o)}>{t}</button>)}<button type="button" onClick={() => setPrinting(true)}>🖨️ דף לכיתה</button></div>
    </div>
    {s && <section className="hs-mine" style={{ background: s.color }} aria-live="polite">
      <h2>{s.sym} מזל {s.name} <SpeakButton text={`מזל ${s.name}. ${r.thought} ${r.friend} המשימה של היום: ${r.mission}`} lang="he-IL" label="השמעת ההורוסקופ" /></h2>
      <p>{r.thought}</p><p>👫 {r.friend}</p><p>🎯 <b>המשימה:</b> {r.mission}</p>
      <p className="hs-x">🎨 צבע: {r.color} · 🔢 מספר: {r.number} · 🤝 שותפים להיום: {r.pal.sym} {r.pal.name}</p>
    </section>}
    <h2 className="hs-h">כל המזלות</h2>
    <div className="hs-grid">{SIGNS.map((x, n) => { const q = reading(n, day); return <article key={x.id} style={{ borderColor: x.color }}>
      <h3><button type="button" onClick={() => { choose(x.id); window.scrollTo({ top: 200, behavior: 'smooth' }) }}><span style={{ background: x.color }}>{x.sym}</span> {x.name}</button></h3>
      <p className="hs-dates">{x.from} עד {x.to}</p><p>{q.thought}</p><p>👫 {q.friend}</p><p>🎯 {q.mission}</p>
    </article> })}</div>
    {printing && <PrintPreview title="הורוסקופ לכיתה" onClose={() => setPrinting(false)}><article className="buga-flow hs-print" dir="rtl"><h2>🌟 ההורוסקופ של הכיתה, {label(day)}</h2>{SIGNS.map((x, n) => { const q = reading(n, day); return <p key={x.id}><b>{x.sym} {x.name}:</b> {q.thought} <b>משימה:</b> {q.mission}</p> })}</article></PrintPreview>}
    <div className="mt-8"><SeoBody faq={FAQ} related={[{ label: 'מזלות לילדים: הסיפור של כל קבוצת כוכבים', href: '/learn/zodiac' }, { label: 'לוח שנה עברי', href: '/hebrew-calendar' }, { label: 'משחקי חשיבה לפי גיל', href: '/brain-games' }]} /></div>
  </div>
}
