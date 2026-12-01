import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { gematriaOf } from '../../utils/calc'
import { buildGematriaIndex, gematriaMatches } from '../../utils/gematriaMatches'

// Gematria calculator (/tools/gematria): standard values; final letters count like regular ones.
const Chip = ({ m }) => <span className="rounded-xl border-2 border-[var(--border)] bg-white px-3 py-1.5 text-lg"><b>{m.text}</b> <span className="text-sm text-[var(--muted-foreground)]">· {m.label}</span></span>

// Words from Jewish tradition with the same value as the result; the word list loads after the page.
function SameValue({ total, text }) {
  const [index, setIndex] = useState(null)
  useEffect(() => { let on = true; Promise.all([import('../../data/gematriaConcepts'), import('../../data/gematriaConceptsMore')]).then(([d, m]) => { if (on) setIndex(buildGematriaIndex([...d.GEMATRIA_GROUPS, ...m.GEMATRIA_GROUPS_MORE])) }); return () => { on = false } }, [])
  if (!index || !total) return null
  const { exact, near } = gematriaMatches(index, total, text)
  if (!exact.length && !near.length) return null
  return <section className="mx-auto mt-6 max-w-md rounded-3xl border-2 border-[var(--border)] bg-white p-5 text-center" aria-live="polite">
    {exact.length > 0 ? <>
      <h2 className="text-2xl font-black">מה עוד שווה {total} בגימטריה?</h2>
      <p className="mt-1 text-[var(--muted-foreground)]">מושגים ושמות מהיהדות עם אותו מספר בדיוק</p>
      <p className="mt-4 flex flex-wrap justify-center gap-2">{exact.map(m => <Chip key={m.text} m={m} />)}</p>
    </> : <>
      <h2 className="text-2xl font-black">הכי קרוב ל־{total}</h2>
      <p className="mt-1 text-[var(--muted-foreground)]">לא מצאנו מושג מהיהדות ששווה בדיוק {total}. אלה השכנים הקרובים:</p>
      {near.map(n => <div key={n.value} className="mt-4"><p className="text-xl font-black">{n.value}</p><p className="mt-2 flex flex-wrap justify-center gap-2">{n.items.map(m => <Chip key={m.text} m={m} />)}</p></div>)}
    </>}
  </section>
}

const FAQ = [
  { q: 'מה זו גימטריה?', a: 'שיטה שבה לכל אות עברית יש ערך מספרי: א=1, ב=2 … י=10, כ=20 … ק=100 ועד ת=400. מחברים את ערכי האותיות ומקבלים את הגימטריה של המילה.' },
  { q: 'כמה שוות האותיות הסופיות?', a: 'בחישוב הרגיל (מספר הכרחי) ך ם ן ף ץ שוות לאותיות הרגילות: כ=20, מ=40, נ=50, פ=80, צ=90.' },
  { q: 'אילו מילים שוות אותו מספר כמו השם שלי?', a: 'אחרי שמקלידים שם, המחשבון מציג מתחת לתוצאה שמות ומושגים מהיהדות עם אותו ערך בדיוק: דמויות מהתנ"ך, חגים, פרשות השבוע, תפילות ומושגים. למשל 505 הוא גם הערך של "שרה", ו־13 הוא גם "אהבה" וגם "אחד".' },
  { q: 'מה הגימטריה של "חי"?', a: 'ח=8 ועוד י=10 — 18. לכן נהוג לתת מתנות בכפולות של 18.' },
]
export default function Gematria() {
  const [text, setText] = useState('עוגה בוגה')
  const g = gematriaOf(text)
  return <div className="mx-auto max-w-2xl px-4 py-8" dir="rtl">
    <SEO title="מחשבון גימטריה — חישוב גימטריה של שם או מילה" description="מחשבון גימטריה: מקלידים שם, מילה או משפט ומקבלים את הערך בגימטריה, עם פירוט של כל אות. א=1 ועד ת=400, אותיות סופיות כרגילות. חינם." path="/tools/gematria" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'מחשבון גימטריה' }]} />
    <h1 className="mb-2 text-center text-4xl font-black">🔢 מחשבון גימטריה</h1>
    <p className="mb-6 text-center text-lg text-[var(--muted-foreground)]">מקלידים שם או מילה — ומקבלים את הערך בגימטריה</p>
    <input value={text} onChange={e => setText(e.target.value.slice(0, 60))} aria-label="שם או מילה" className="mx-auto block w-full max-w-md rounded-xl border-2 border-[var(--border)] bg-white px-4 py-3 text-center text-2xl" />
    <div className="mx-auto mt-6 max-w-md rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-5 text-center sketch-shadow" aria-live="polite">
      <p className="text-6xl font-black">{g.total}</p>
      <p className="mt-3 flex flex-wrap justify-center gap-2">{g.letters.map(([c, v], i) => <span key={i} className="rounded-lg bg-white px-2 py-1 text-lg"><b>{c}</b>={v}</span>)}</p>
    </div>
    <SameValue total={g.total} text={text} />
    <p className="mt-6 text-center"><Link to="/printables/hebrew-letters" className="underline">אותיות בעברית להדפסה</Link> · <Link to="/tools/age-calculator" className="underline">בן כמה אני?</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['בגימטריה לכל אות יש ערך: האותיות א–ט הן האחדות (1–9), י–צ העשרות (10–90) ו־ק–ת המאות (100–400). מחברים את כל האותיות במילה ומקבלים מספר. ילדים אוהבים לחשב את הגימטריה של השם שלהם ולגלות למי עוד יש אותו מספר.']} faq={FAQ} /></div>
  </div>
}
