import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import { isEven, parityWord, DOT_GROUPS, SORT_NUMBERS, BIG_NUMBERS, SUMS, SEQUENCES, GAME_NUMBERS } from '../data/evenOdd'

// /math/even-odd — even and odd numbers for grades 1–2: a picture explanation, an on-screen sorting game
// and four printable sheets with an answer key. Nothing is stored or sent.
const PATH = '/math/even-odd'
const PRACTICE = '/math/grade-2/even-odd'

// n dots in columns of two: every column is a pair, an odd n leaves one dot alone (drawn in another colour).
function Pairs({ n, size = 22, color = '#0f766e', lone = '#dc2626', label = true }) {
  const cols = Math.ceil(n / 2), gap = size * 1.25
  return <svg viewBox={`0 0 ${cols * gap + 4} ${gap * 2 + 4}`} width={cols * gap + 4} height={gap * 2 + 4} role={label ? 'img' : undefined} aria-label={label ? `${n} עיגולים: ${Math.floor(n / 2)} זוגות${isEven(n) ? '' : ' ואחד לבד'}` : undefined} aria-hidden={label ? undefined : 'true'}>
    {Array.from({ length: n }, (_, i) => {
      const c = Math.floor(i / 2), r = i % 2, alone = !isEven(n) && i === n - 1
      return <circle key={i} cx={(cols - 1 - c) * gap + gap / 2 + 2} cy={r * gap + gap / 2 + 2} r={size / 2} fill={alone ? lone : color} />
    })}
  </svg>
}

// Loose dots in rows of four for the "circle the pairs" sheet — the child does the pairing.
function Dots({ n }) {
  const per = 4, s = 30
  return <svg viewBox={`0 0 ${per * s} ${Math.ceil(n / per) * s}`} width={per * s} height={Math.ceil(n / per) * s} aria-hidden="true">
    {Array.from({ length: n }, (_, i) => <circle key={i} cx={(per - 1 - (i % per)) * s + s / 2} cy={Math.floor(i / per) * s + s / 2} r={10} fill="none" stroke="#111" strokeWidth="2.5" />)}
  </svg>
}

const FAQ = [
  { q: 'איך מסבירים לילד מה זה מספר זוגי?', a: 'מסדרים חפצים בזוגות, כמו ילדים שהולכים יד ביד. אם לכל אחד יש בן זוג — המספר זוגי. אם נשאר אחד לבד — המספר אי־זוגי. אחרי כמה דוגמאות עם חפצים אמיתיים עוברים לציור ורק אחר כך למספרים.' },
  { q: 'איך יודעים מהר אם מספר גדול זוגי?', a: 'מסתכלים רק על ספרת היחידות. אם היא 0, 2, 4, 6 או 8 — המספר זוגי. אם היא 1, 3, 5, 7 או 9 — אי־זוגי. כך 574 זוגי ו־381 אי־זוגי, בלי לחשב.' },
  { q: 'האם 0 זוגי?', a: 'כן. 0 מתחלק ל־2 בלי שארית, ולכן הוא מספר זוגי.' },
  { q: 'לאיזו כיתה מתאימים הדפים?', a: 'דף הזוגות בציור ולוח המאה מתאימים לסוף כיתה א׳ ולכיתה ב׳. דף המיון לבתים מתאים לכיתה ב׳, ודף ספרת היחידות (מספרים עד 1000, זוגיות של סכום וסדרות) לסוף כיתה ב׳ ולכיתה ג׳.' },
  { q: 'האם זה בחינם?', a: 'כן. כל הדפים מקוריים, נכתבו לאתר עוגה בוגה, ואפשר להדפיס אותם לבית ולכיתה בלי הגבלה.' },
]

const flow = { fontSize: '14pt', lineHeight: 1.5, color: '#111' }
const box = { border: '2px solid #111', borderRadius: 12, padding: '8px 10px' }
const line = w => <span style={{ display: 'inline-block', width: w, borderBottom: '1.5px solid #111' }} />
const Head = ({ title, note }) => <>
  <h2 style={{ textAlign: 'center', margin: 0, fontSize: '21pt' }}>{title}</h2>
  <p style={{ textAlign: 'center', margin: '4px 0 10px' }}>שם: ________________ · תאריך: ____________</p>
  {note && <p style={{ margin: '0 0 10px', ...box, borderStyle: 'dashed' }}>{note}</p>}
</>

function PaperPairs() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="זוגות בציור — זוגי או אי־זוגי?" note="מקיפים כל שני עיגולים בקו. נשאר עיגול אחד לבד? המספר אי־זוגי. לכל עיגול יש בן זוג? המספר זוגי." />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      {DOT_GROUPS.map((n, i) => <div key={i} className="paper-block" style={box}>
        <b>{i + 1}.</b>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}><Dots n={n} /></div>
        <p style={{ margin: 0 }}>כמה עיגולים? {line('14mm')} · זוגי / אי־זוגי (מקיפים)</p>
      </div>)}
    </div>
  </article>
}

function PaperHundred() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="לוח המאה — צובעים את המספרים הזוגיים" note="צובעים בצהוב כל מספר זוגי (ספרת היחידות 0, 2, 4, 6 או 8). מה רואים בלוח?" />
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15pt' }} aria-label="לוח המאה">
      <tbody>{Array.from({ length: 10 }, (_, r) => <tr key={r}>{Array.from({ length: 10 }, (_, c) => <td key={c} style={{ border: '1.5px solid #111', textAlign: 'center', height: '12mm' }}>{r * 10 + c + 1}</td>)}</tr>)}</tbody>
    </table>
    <ol style={{ margin: '12px 0 0', paddingRight: 22 }}>
      <li>כמה מספרים זוגיים צבעתם? {line('16mm')}</li>
      <li>באילו טורים כל המספרים צבועים? הטורים שנגמרים בספרה {line('10mm')}, {line('10mm')}, {line('10mm')}, {line('10mm')}, {line('10mm')}</li>
      <li>האם 100 זוגי? {line('20mm')} איך יודעים? {line('60mm')}</li>
    </ol>
  </article>
}

function House({ title }) {
  return <div style={{ flex: 1 }}>
    <svg viewBox="0 0 200 60" width="100%" height="56" aria-hidden="true"><path d="M6 58 L100 4 L194 58 Z" fill="none" stroke="#111" strokeWidth="3" /></svg>
    <div style={{ ...box, borderRadius: 0, borderTop: 'none', minHeight: '78mm' }}>
      <p style={{ margin: 0, textAlign: 'center', fontWeight: 800, fontSize: '17pt' }}>{title}</p>
      {Array.from({ length: 4 }, (_, i) => <p key={i} style={{ margin: '14px 0 0' }}>{line('22mm')} {line('22mm')} {line('22mm')}</p>)}
    </div>
  </div>
}

function PaperSort() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="מיון לשני בתים" note="כל מספר עובר לבית שלו: הזוגיים לבית הזוגיים, האי־זוגיים לבית האי־זוגיים. מוחקים בקו כל מספר שכבר עבר." />
    <p style={{ ...box, textAlign: 'center', fontSize: '19pt', letterSpacing: 2, margin: '0 0 12px' }}>{SORT_NUMBERS.join(' · ')}</p>
    <div style={{ display: 'flex', gap: 16 }}><House title="🏠 בית הזוגיים" /><House title="🏡 בית האי־זוגיים" /></div>
  </article>
}

function PaperUnits() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="מסתכלים על ספרת היחידות" note="מספר גדול? מסתכלים רק על הספרה האחרונה (היחידות). 0, 2, 4, 6, 8 — זוגי. 1, 3, 5, 7, 9 — אי־זוגי." />
    <h3 style={{ margin: '0 0 6px' }}>א. זוגי או אי־זוגי?</h3>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 18px' }}>{BIG_NUMBERS.map(n => <p key={n} className="paper-block" style={{ margin: 0 }}><b>{n}</b> — ספרת היחידות {line('10mm')} · {line('26mm')}</p>)}</div>
    <h3 style={{ margin: '14px 0 6px' }}>ב. בלי לחשב עד הסוף: התוצאה זוגית או אי־זוגית?</h3>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 18px' }}>{SUMS.map(([a, b]) => <p key={`${a}+${b}`} className="paper-block" style={{ margin: 0 }}>{a} + {b} → {line('30mm')}</p>)}</div>
    <h3 style={{ margin: '14px 0 6px' }}>ג. ממשיכים את הסדרה בקפיצות של 2</h3>
    {SEQUENCES.map(s => <p key={s[0]} className="paper-block" style={{ margin: '0 0 6px' }}>{s.join(', ')}, {line('14mm')}, {line('14mm')}, {line('14mm')} — הסדרה {line('26mm')}</p>)}
  </article>
}

const next3 = s => [1, 2, 3].map(k => s[s.length - 1] + 2 * k)
function PaperKey() {
  const evens = SORT_NUMBERS.filter(isEven), odds = SORT_NUMBERS.filter(n => !isEven(n))
  return <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '12.5pt' }}>
    <h2 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '20pt' }}>דף תשובות — זוגי ואי־זוגי</h2>
    <h3 style={{ margin: '0 0 4px' }}>זוגות בציור</h3>
    <p style={{ margin: 0 }}>{DOT_GROUPS.map((n, i) => `${i + 1}. ${n} — ${parityWord(n)}`).join(' · ')}</p>
    <h3 style={{ margin: '10px 0 4px' }}>לוח המאה</h3>
    <p style={{ margin: 0 }}>1. 50 מספרים זוגיים. 2. הטורים שנגמרים ב־2, 4, 6, 8 ו־0. 3. כן, ספרת היחידות של 100 היא 0.</p>
    <h3 style={{ margin: '10px 0 4px' }}>מיון לשני בתים</h3>
    <p style={{ margin: 0 }}>בית הזוגיים: {evens.join(', ')}</p>
    <p style={{ margin: 0 }}>בית האי־זוגיים: {odds.join(', ')}</p>
    <h3 style={{ margin: '10px 0 4px' }}>ספרת היחידות</h3>
    <p style={{ margin: 0 }}>א. {BIG_NUMBERS.map(n => `${n} — ${n % 10}, ${parityWord(n)}`).join(' · ')}</p>
    <p style={{ margin: 0 }}>ב. {SUMS.map(([a, b]) => `${a} + ${b} = ${a + b}, ${parityWord(a + b)}`).join(' · ')}</p>
    <p style={{ margin: 0 }}>ג. {SEQUENCES.map(s => `${next3(s).join(', ')} (${isEven(s[0]) ? 'זוגיים' : 'אי־זוגיים'})`).join(' · ')}</p>
  </article>
}

const PRINTS = [
  { id: 'pairs', label: '🔵 זוגות בציור (א׳–ב׳)', Paper: PaperPairs },
  { id: 'hundred', label: '💯 לוח המאה לצביעה', Paper: PaperHundred },
  { id: 'sort', label: '🏠 מיון לשני בתים', Paper: PaperSort },
  { id: 'units', label: '🔢 ספרת היחידות (ב׳–ג׳)', Paper: PaperUnits },
  { id: 'key', label: '🔑 דף תשובות', Paper: PaperKey },
]
const ALL = { id: 'all', label: '🖨️ כל הדפים עם התשובות', Paper: () => PRINTS.map(p => <p.Paper key={p.id} />) }

function SortGame() {
  const [i, setI] = useState(0), [score, setScore] = useState(0), [msg, setMsg] = useState(null)
  const done = i >= GAME_NUMBERS.length, n = GAME_NUMBERS[i]
  const pick = even => {
    const ok = even === isEven(n)
    if (ok) setScore(s => s + 1)
    setMsg({ ok, text: ok ? `נכון! ${n} ${parityWord(n)}.` : `לא הפעם: ספרת היחידות היא ${n % 10}, ולכן ${n} ${parityWord(n)}.` })
    setI(i + 1)
  }
  return <section className="mt-6 rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-5 text-center" aria-label="משחק מיון לשני בתים">
    <h2 className="text-2xl font-black">🏠 משחק: לאיזה בית המספר הולך?</h2>
    {done ? <>
      <p className="mt-3 text-3xl font-black">סיימתם! {score} מתוך {GAME_NUMBERS.length} 🎉</p>
      <button type="button" onClick={() => { setI(0); setScore(0); setMsg(null) }} className="mt-4 min-h-[48px] rounded-2xl bg-emerald-700 px-6 font-bold text-white">משחקים שוב</button>
    </> : <>
      <p className="mt-2 text-slate-700">מספר {i + 1} מתוך {GAME_NUMBERS.length} · נקודות: {score}</p>
      <p className="my-3 text-7xl font-black" aria-live="polite">{n}</p>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={() => pick(true)} className="min-h-[56px] rounded-2xl bg-amber-300 px-6 text-xl font-black text-slate-900">🏠 בית הזוגיים</button>
        <button type="button" onClick={() => pick(false)} className="min-h-[56px] rounded-2xl bg-sky-300 px-6 text-xl font-black text-slate-900">🏡 בית האי־זוגיים</button>
      </div>
    </>}
    {msg && <p role="status" className={`mt-3 text-lg font-bold ${msg.ok ? 'text-emerald-800' : 'text-red-800'}`}>{msg.text}</p>}
  </section>
}

export default function EvenOdd() {
  const [printing, setPrinting] = useState(null)
  const pr = printing === 'all' ? ALL : PRINTS.find(p => p.id === printing)
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="מספרים זוגיים ואי־זוגיים — דפי עבודה והסבר לכיתות א׳–ב׳" description="מספרים זוגיים ואי־זוגיים לילדים: הסבר בציור, משחק מיון על המסך ו־4 דפי עבודה להדפסה בחינם — זוגות בציור, לוח המאה לצביעה, מיון לשני בתים וספרת היחידות — עם דף תשובות." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חשבון', href: '/math' }, { label: 'זוגי ואי־זוגי' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">👫 מספרים זוגיים ואי־זוגיים</h1>
    <p className="mx-auto mb-2 mt-3 max-w-2xl text-center text-lg">הסבר בציור, משחק מיון על המסך ודפי עבודה להדפסה לכיתות א׳–ב׳, עם דף תשובות.</p>

    <section className="mt-6 rounded-3xl bg-amber-50 p-5 text-slate-900">
      <h2 className="text-2xl font-black">לכל אחד יש בן זוג — או שנשאר אחד לבד?</h2>
      <p className="mt-2 text-lg">מסדרים את העיגולים בזוגות. כשלכל עיגול יש בן זוג, המספר <b>זוגי</b>. כשנשאר עיגול אחד לבד (באדום), המספר <b>אי־זוגי</b>.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[6, 7].map(n => <figure key={n} className="rounded-2xl bg-white p-4 text-center">
          <Pairs n={n} />
          <figcaption className="mt-2 text-xl font-bold">{n} — {isEven(n) ? '3 זוגות, אף אחד לא לבד: זוגי' : '3 זוגות ואחד לבד: אי־זוגי'}</figcaption>
        </figure>)}
      </div>
      <p className="mt-4 text-lg"><b>מספרים זוגיים:</b> 0, 2, 4, 6, 8, 10, 12… · <b>מספרים אי־זוגיים:</b> 1, 3, 5, 7, 9, 11, 13…</p>
      <p className="mt-2 text-lg"><b>הטריק למספרים גדולים:</b> מסתכלים רק על ספרת היחידות. 0, 2, 4, 6, 8 — זוגי; 1, 3, 5, 7, 9 — אי־זוגי. לכן 58 זוגי ו־243 אי־זוגי.</p>
    </section>

    <SortGame />

    <section className="mt-6" aria-labelledby="eo-print">
      <h2 id="eo-print" className="text-center text-2xl font-black">דפי עבודה להדפסה</h2>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => setPrinting('all')} className="min-h-[48px] rounded-2xl bg-emerald-700 px-5 font-bold text-white">{ALL.label}</button>
        {PRINTS.map(p => <button key={p.id} type="button" onClick={() => setPrinting(p.id)} className="min-h-[48px] rounded-2xl border-2 border-emerald-700 bg-white px-5 font-bold text-emerald-900">{p.label}</button>)}
      </div>
    </section>

    {pr && <PrintPreview title={printing === 'all' ? 'זוגי ואי־זוגי — דפי עבודה' : `זוגי ואי־זוגי — ${pr.label.replace(/^\S+ /, '')}`} onClose={() => setPrinting(null)}><pr.Paper /></PrintPreview>}

    <p className="mt-8 text-center text-lg">רוצים עוד תרגול? <Link to={PRACTICE} className="font-bold underline">תרגול זוגי ואי־זוגי אונליין עם משוב מיידי</Link> · <Link to="/math/grade-1" className="font-bold underline">חשבון כיתה א׳</Link> · <Link to="/math/grade-2" className="font-bold underline">חשבון כיתה ב׳</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'זוגי ואי־זוגי הוא אחד הנושאים הראשונים שבהם ילדים מגלים חוקיות במספרים. הדרך הטובה ביותר להתחיל היא עם חפצים: קוביות, כפתורים או ילדים בכיתה שעומדים בזוגות. מספר זוגי הוא מספר שאפשר לסדר בזוגות בלי שיישאר אחד לבד, ומספר אי־זוגי משאיר תמיד אחד בלי בן זוג.',
      'הדפים כאן בנויים בהדרגה: בדף הזוגות בציור הילדים מקיפים זוגות של עיגולים ומחליטים בעצמם. בלוח המאה הם צובעים את הזוגיים ומגלים שכל הטורים שנגמרים ב־0, 2, 4, 6 ו־8 נצבעים. בדף המיון הם משבצים מספרים בשני בתים, ובדף ספרת היחידות הם עוברים למספרים עד 1000, לזוגיות של סכום ולסדרות בקפיצות של 2. בסוף יש דף תשובות לבדיקה.',
    ]} faq={FAQ} related={[{ label: 'תרגול זוגי ואי־זוגי אונליין', href: PRACTICE }, { label: 'חשבון כיתה א׳', href: '/math/grade-1' }, { label: 'חשבון כיתה ב׳', href: '/math/grade-2' }, { label: 'דפי עבודה בחשבון', href: '/printables/math-worksheets' }, { label: 'תחנות למידה בחשבון', href: '/math/learning-stations' }, { label: 'משחקי חשבון אונליין', href: '/math/games' }]} /></div>
  </div>
}
