import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { useTopics } from './SubjectPages'
import { COLS, ROWS, KM, PLACES, PARTS, MIN_TOPICS, MID_YEAR_TOPICS, DEFAULT_TOPICS, midYearTest } from '../../data/geographyMidYear'

// /learn/geography/grade-5/mid-year: closed questions, one drawn map to read, open questions with a rubric.
const PATH = '/learn/geography/grade-5/mid-year', TITLE = 'מבחן מחצית בגאוגרפיה לכיתה ה׳'
const LETTERS = ['א', 'ב', 'ג', 'ד']
const total = p => p.count * p.pts
const CLOSED_TOTAL = total(PARTS.closed) + total(PARTS.map)
const HEADS = {
  closed: `חלק א: שאלות סגורות (${total(PARTS.closed)} נקודות)`,
  map: `חלק ב: קוראים מפה (${total(PARTS.map)} נקודות)`,
  open: `חלק ג: שאלות פתוחות (${total(PARTS.open)} נקודות)`,
}
const FAQ = [
  { q: 'מה יש במבחן?', a: 'שלושה חלקים, 100 נקודות: 10 שאלות סגורות (40), קריאת מפה של אי דמיוני עם מקרא, רשת משבצות, קנה מידה וקווי גובה (30), ושלוש שאלות פתוחות עם מחוון (30).' },
  { q: 'אפשר לבחור רק את מה שלמדנו?', a: 'כן. מסמנים את הנושאים שנלמדו, לפחות שלושה, והשאלות הסגורות והפתוחות נלקחות רק מהם. חלק המפה נשאר תמיד, כי מיומנויות מפה הן הנושא הראשון של כיתה ה׳.' },
  { q: 'איך מכינים שתי גרסאות לכיתה?', a: 'מדפיסים מבחן אחד, לוחצים על ״מבחן חדש״ ומדפיסים שוב. המפה נשארת אותה מפה והשאלות מתחלפות. לכל גרסה מודפס דף תשובות משלה.' },
  { q: 'זה מבחן רשמי של משרד החינוך?', a: 'לא. זה מבחן לדוגמה שכתבנו לפי סדר הנושאים בתוכנית הלימודים. המורה מחליט מה נכנס למבחן בכיתה.' },
]

const S = 84, W = COLS * S, H = ROWS * S
const at = p => [p.x * S + S / 2, p.y * S + S / 2]
const line = { fill: 'none', stroke: '#1d2233', strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
const solid = { ...line, fill: '#1d2233' }
// Map symbols, drawn around 0,0. Black shapes, so they read in a black-and-white print too.
const SYMBOLS = {
  village: <><path {...line} fill="#fff" d="M-12 11V-2L0-13 12-2V11Z" /><path {...line} d="M-4 11V2H4V11" /></>,
  town: <><rect {...solid} x="-15" y="-4" width="10" height="16" /><rect {...solid} x="-3" y="-14" width="9" height="26" /><rect {...solid} x="8" y="-1" width="8" height="13" /></>,
  camp: <path {...line} fill="#fff" d="M0-13L-15 12H15ZM0-1L-5 12H5Z" />,
  lighthouse: <><path {...line} fill="#fff" d="M-7 13L-4-6H4L7 13Z" /><circle {...solid} cy="-10" r="4" /><path {...line} d="M-15-15L-8-12M15-15L8-12M-4 3H4" /></>,
  forest: <path {...line} fill="#fff" d="M-9-12L-17 6H-1ZM-9 6V13M9-9L1 9H17ZM9 9V14" />,
  peak: <path {...solid} d="M0-11L-11 8H11Z" />,
  school: <><path {...line} fill="#fff" d="M-14 12V0H14V12ZM0 0V-15" /><path {...solid} d="M0-15L12-11 0-7Z" /></>,
  spring: <path {...line} fill="#fff" d="M0-13C8-2 10 2 10 5A10 9 0 0 1-10 5C-10 2-8-2 0-13Z" />,
  beach: <path {...line} fill="#fff" d="M-14-1A14 13 0 0 1 14-1ZM0-1V13M-12 13H12" />,
}
const peak = at(PLACES.find(p => p.id === 'peak')), spring = at(PLACES.find(p => p.id === 'spring'))
// The rings are pushed to the east, so the eastern slope is the steep one (see HEIGHT in the data file).
const RINGS = [[100, -22, 62, 40], [200, -13, 44, 28], [300, -4, 26, 16.5]]
function IslandMap({ print = false }) {
  return <figure style={{ breakInside: 'avoid', margin: '8px auto', maxWidth: print ? undefined : '42rem' }}>
    <svg viewBox={`-32 -34 ${W + 64} ${H + 78}`} direction="ltr" className="mx-auto block w-full rounded-2xl bg-white" style={{ maxWidth: print ? '98mm' : undefined }} role="img" aria-label="מפה של אי דמיוני עם רשת משבצות, תשעה סמלים, נחל, קווי גובה, חץ צפון וקנה מידה" fontFamily="inherit" fontWeight="700">
      <rect width={W} height={H} fill="#d7ecf8" />
      <path d={`M18 190C30 130 60 70 130 46C200 26 300 14 370 34C430 50 486 110 494 200C500 270 462 374 420 396C376 419 300 392 262 384C214 374 110 380 66 330C36 296 12 250 18 190Z`} fill="#eef5d8" stroke="#1d2233" strokeWidth="2.5" />
      <path d={`M${spring[0]} ${spring[1] + 10}C${spring[0] - 24} ${spring[1] + 34} ${spring[0] + 10} ${spring[1] + 58} ${spring[0] + 2} 399`} fill="none" stroke="#2374ab" strokeWidth="4" strokeLinecap="round" />
      {RINGS.map(([h, dx, rx, ry]) => <g key={h}><ellipse cx={peak[0] + dx} cy={peak[1]} rx={rx} ry={ry} fill="none" stroke="#9a5b1e" strokeWidth="1.8" />
        <text x={peak[0] + dx} y={peak[1] + ry + 4} textAnchor="middle" fontSize="10" fill="#7a4210" stroke="#eef5d8" strokeWidth="3" paintOrder="stroke">{h}</text></g>)}
      <g stroke="#1d2233" strokeOpacity=".4" strokeWidth="1">{Array.from({ length: COLS + 1 }, (_, i) => <path key={`c${i}`} d={`M${i * S} 0V${H}`} />)}{Array.from({ length: ROWS + 1 }, (_, i) => <path key={`r${i}`} d={`M0 ${i * S}H${W}`} />)}</g>
      <g fontSize="20" textAnchor="middle" fill="#1d2233">
        {Array.from({ length: COLS }, (_, i) => <text key={i} x={i * S + S / 2} y="-10">{'אבגדהו'[COLS - 1 - i]}</text>)}
        {Array.from({ length: ROWS }, (_, i) => <text key={i} x={W + 16} y={i * S + S / 2 + 7}>{i + 1}</text>)}
      </g>
      {PLACES.map(p => <g key={p.id} transform={`translate(${at(p)})${p.id === 'peak' ? ' scale(.6)' : ''}`}>{SYMBOLS[p.id]}</g>)}
      <g transform="translate(34 40)"><path d="M0-28L9-8H-9Z" fill="#1d2233" /><path d="M0-8V22" stroke="#1d2233" strokeWidth="3" /><text y="40" textAnchor="middle" fontSize="15">צפון</text></g>
      <g transform={`translate(0 ${H + 18})`} fontSize="15" textAnchor="middle"><path d={`M0 0H${S * 2}M0-6V6M${S}-6V6M${S * 2}-6V6`} stroke="#1d2233" strokeWidth="3" /><text y="22">0</text><text x={S} y="22">{KM}</text><text x={S * 2} y="22">{KM * 2}</text><text x={S * 2 + 30} y="6">ק״מ</text></g>
    </svg>
    <figcaption className="mt-2 rounded-xl border-2 border-slate-400 bg-white p-2 text-slate-900" style={{ fontSize: '12pt' }}>
      <b>מקרא</b>
      <ul className={`grid gap-x-3 ${print ? 'grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'}`} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {PLACES.map(p => <li key={p.id} className="flex items-center gap-2"><svg viewBox="-20 -20 40 40" width="28" height="28" aria-hidden="true">{SYMBOLS[p.id]}</svg>{p.name}</li>)}
        <li className="flex items-center gap-2"><svg viewBox="-20 -20 40 40" width="28" height="28" aria-hidden="true"><path d="M-16 6C-6-10 6 14 16-6" fill="none" stroke="#2374ab" strokeWidth="4" /></svg>נחל</li>
        <li className="flex items-center gap-2"><svg viewBox="-20 -20 40 40" width="28" height="28" aria-hidden="true"><ellipse rx="16" ry="10" fill="none" stroke="#9a5b1e" strokeWidth="2" /></svg>קו גובה (מטר)</li>
      </ul>
    </figcaption>
  </figure>
}

export default function GeographyMidYear() {
  const lessons = useTopics('geography')
  const [slugs, setSlugs] = useState(DEFAULT_TOPICS)
  const [seed, setSeed] = useState(0), [picks, setPicks] = useState({}), [done, setDone] = useState(false), [printing, setPrinting] = useState(false)
  const test = useMemo(() => lessons && midYearTest(lessons, slugs, seed), [lessons, slugs, seed])
  if (!test) return <p className="py-16 text-center text-lg" role="status">טוען…</p>
  const reset = () => { setPicks({}); setDone(false) }
  const fresh = () => { setSeed(Math.floor(Math.random() * 1e9) + 1); reset(); window.scrollTo(0, 0) }
  const toggle = slug => { setSlugs(s => s.includes(slug) ? s.filter(x => x !== slug) : [...s, slug]); reset() }
  const score = ['closed', 'map'].reduce((sum, k) => sum + test[k].filter(q => picks[q.id] === q.answer).length * PARTS[k].pts, 0)
  const all = [...test.closed, ...test.map], answered = all.filter(q => picks[q.id] !== undefined).length
  const questions = (list, from) => <ol className="space-y-4">{list.map((q, i) => {
    const p = picks[q.id]
    return <li key={q.id} className="ln-q">
      <p className="font-bold">{from + i}. {q.q}</p>
      <div role="group" aria-label={`תשובות לשאלה ${from + i}`}>{q.options.map((o, j) => <button key={o} type="button" disabled={done} aria-pressed={p === j} onClick={() => setPicks(x => ({ ...x, [q.id]: j }))}
        className={`ln-opt ${done && j === q.answer ? 'is-right' : ''} ${done && p === j && j !== q.answer ? 'is-wrong' : ''}`}><b>{LETTERS[j]}.</b> {o}</button>)}</div>
      {done && <p className={`sj-exp ${p === q.answer ? 'ok' : 'no'}`}><b>{p === q.answer ? '✔ נכון.' : `✘ התשובה: ${LETTERS[q.answer]}.`}</b> {q.exp}</p>}
    </li>
  })}</ol>
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title={`${TITLE} — עם מפה, תשובות ומחוון`} description="מבחן אמצע שנה בגאוגרפיה לכיתה ה׳ להדפסה ואונליין: מפה לקריאה, קנה מידה, קווי רוחב ואורך, יבשות ואקלים. בוחרים נושאים ומקבלים תשובות ומחוון." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לומדים', href: '/learn' }, { label: 'גאוגרפיה', href: '/learn/geography' }, { label: 'כיתה ה׳', href: '/learn/geography/grade-5' }, { label: 'מבחן מחצית' }]} />
    <h1 className="text-center text-4xl sm:text-5xl"><span aria-hidden="true">🗺️ </span>{TITLE}</h1>
    <p className="mx-auto mt-3 max-w-2xl text-center text-lg">מסמנים מה למדתם עד עכשיו, ומקבלים מבחן של 100 נקודות: שאלות סגורות, מפה לקריאה ושאלות פתוחות. אפשר לפתור כאן או להדפיס עם דף תשובות ומחוון.</p>
    <section className="ln-box mt-6">
      <h2 className="text-xl font-black">מה כבר למדתם?</h2>
      <p className="mb-3">לפחות {MIN_TOPICS} נושאים. קריאת המפה נמצאת בכל מבחן.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="נושאי המבחן">{MID_YEAR_TOPICS.map(t => <button key={t.slug} type="button" className="ln-chip disabled:cursor-not-allowed" aria-pressed={slugs.includes(t.slug)}
        disabled={slugs.includes(t.slug) && slugs.length <= MIN_TOPICS} onClick={() => toggle(t.slug)}>{slugs.includes(t.slug) ? '✓ ' : ''}{t.title}</button>)}</div>
    </section>
    <div className="my-6 flex flex-wrap justify-center gap-2">
      <button type="button" className="ln-btn" onClick={() => setPrinting(true)}>🖨️ להדפסה עם תשובות</button>
      <button type="button" className="ln-btn alt" onClick={fresh}>🎲 מבחן חדש</button>
    </div>
    {printing && <PrintPreview title={TITLE} onClose={() => setPrinting(false)}><Sheet test={test} /></PrintPreview>}

    <h2 className="mb-3 text-2xl font-black">{HEADS.closed}</h2>
    {questions(test.closed, 1)}
    <h2 className="mb-3 mt-10 text-2xl font-black">{HEADS.map}</h2>
    <p className="mb-3 text-lg">האי במפה דמיוני. האותיות מסמנות טורים, והמספרים מסמנים שורות.</p>
    <IslandMap />
    <div className="mt-4">{questions(test.map, PARTS.closed.count + 1)}</div>
    <div className="ln-box mt-6 text-center" role="status">{done
      ? <><p className="text-3xl font-black">{score} מתוך {CLOSED_TOTAL} נקודות</p><p className="mt-1">עוד {total(PARTS.open)} נקודות מחכות בשאלות הפתוחות. בודקים אותן לפי המחוון.</p></>
      : <><p className="mb-3">ענית על {answered} מתוך {all.length} שאלות</p><button type="button" className="ln-btn go" onClick={() => setDone(true)}>בדיקת חלקים א ו־ב ✓</button></>}</div>
    <h2 className="mb-3 mt-10 text-2xl font-black">{HEADS.open}</h2>
    <p className="mb-3 text-lg">עונים במחברת, ואז פותחים את המחוון.</p>
    <ol className="space-y-4">{test.open.map((q, i) => <li key={`${seed}-${q.q}`} className="ln-q">
      <p className="font-bold">{all.length + i + 1}. {q.q}</p>
      <details className="mt-2 rounded-xl bg-emerald-50 p-3 text-slate-900"><summary className="cursor-pointer font-bold">מחוון לשאלה</summary><Rubric q={q} />
        <p className="mt-1"><Link to={`/learn/geography/${q.topic.lesson}`} className="font-bold underline">לשיעור בנושא {q.topic.title} ←</Link></p></details>
    </li>)}</ol>

    <h2 className="mb-3 mt-10 text-2xl font-black">חוזרים לפני המבחן</h2>
    <div className="flex flex-wrap gap-2">{[...new Map(MID_YEAR_TOPICS.map(t => [t.lesson, lessons.find(l => l.slug === t.lesson)])).values()].map(l => <Link key={l.slug} to={`/learn/geography/${l.slug}`} className="ln-chip">{l.emoji} {l.title}</Link>)}
      <Link to="/booklets/geography-grade-5" className="ln-chip">🏜️ חוברת גאוגרפיה לכיתה ה׳</Link>
      <Link to="/learn/geography/grade-5/exam" className="ln-chip">📝 מבחן סוף שנה</Link></div>
    <div className="mt-12"><SeoBody paragraphs={['כיתה ה׳ פותחת את לימודי הגאוגרפיה במפות: מקרא, כיוונים, קנה מידה, קווי רוחב ואורך וסוגי מפות. אחר כך מכירים את היבשות, את אזורי האקלים ואת המקומות שבהם גרים בני אדם, ולקראת המחצית השנייה עוברים לאגן הים התיכון. מבחן המחצית כאן בנוי בסדר הזה.', 'כיתה שכבר התחילה את הים התיכון יכולה להוסיף אותו בלחיצה. כיתה שעוד לא הגיעה לאקלים פשוט מורידה את הסימון.']} faq={FAQ} related={[{ label: 'גאוגרפיה לכיתה ה׳', href: '/learn/geography/grade-5' }, { label: 'מבחן אמצע שנה בחשבון לכיתה ה׳', href: '/math/tests/grade-5/mid-year' }]} /></div>
  </div>
}

const Rubric = ({ q }) => <><p className="mt-1"><b>תשובה מלאה ({PARTS.open.pts}):</b> {q.full}</p><p className="mt-1"><b>תשובה חלקית ({PARTS.open.pts / 2}):</b> {q.partial}</p></>
const Options = ({ q }) => <ul>{q.options.map((o, j) => <li key={o}><b>{LETTERS[j]}.</b> {o}</li>)}</ul>

const TIGHT = { fontSize: '11pt', lineHeight: 1.35 } // each part fits one A4 page, with the site's QR line
function Sheet({ test }) {
  const mapStart = PARTS.closed.count + 1, openStart = mapStart + PARTS.map.count
  const key = (list, start) => <ol className="sj-print-key" style={TIGHT} start={start}>{list.map(q => <li key={q.id}><b>{LETTERS[q.answer]}</b> ({q.options[q.answer]}). {q.exp}</li>)}</ol>
  return <>
    <article className="buga-flow ln-print sj-print" dir="rtl">
      <h2>{TITLE}</h2>
      <div className="meta"><span>שם: __________________</span><span>תאריך: ____________</span><span>ציון: ____ / 100</span></div>
      <h3>{HEADS.closed}</h3>
      <ol className="sj-print-qs" style={TIGHT}>{test.closed.map(q => <li key={q.id}><p>{q.q}</p><Options q={q} /></li>)}</ol>
    </article>
    <article className="buga-flow ln-print sj-print" dir="rtl">
      <h3>{HEADS.map}</h3>
      <IslandMap print />
      <ol className="sj-print-qs" style={TIGHT} start={mapStart}>{test.map.map(q => <li key={q.id}><p>{q.q}</p><Options q={q} /></li>)}</ol>
    </article>
    <article className="buga-flow ln-print sj-print" dir="rtl">
      <h3>{HEADS.open}</h3>
      <ol className="sj-print-think" start={openStart}>{test.open.map(q => <li key={q.q} style={{ marginBottom: 14 }}><p><b>{q.q}</b></p>{[1, 2, 3, 4, 5].map(n => <div key={n} className="line" />)}</li>)}</ol>
    </article>
    <article className="buga-flow ln-print sj-print" dir="rtl">
      <h2>תשובות ומחוון</h2>
      <h3>{HEADS.closed}: {PARTS.closed.pts} נקודות לשאלה</h3>{key(test.closed, 1)}
      <h3>{HEADS.map}: {PARTS.map.pts} נקודות לשאלה</h3>{key(test.map, mapStart)}
      <h3>{HEADS.open}</h3>
      <ol className="sj-print-key" style={TIGHT} start={openStart}>{test.open.map(q => <li key={q.q}><b>{q.q}</b><Rubric q={q} /></li>)}</ol>
    </article>
  </>
}
