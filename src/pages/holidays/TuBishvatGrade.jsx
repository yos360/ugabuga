import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import SpeciesIcon from '../../components/tubishvat/SpeciesIcon'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { TUBISHVAT } from '../../data/tubishvat'
import { TB_GRADES, FRUIT_NAMES, tbGrade, tbAnswer } from '../../data/tuBishvatGrades'

const PATH = '/holidays/tu-bishvat/grade'

const FAQ = [
  { q: 'לאיזה גיל מתאימים דפי העבודה לט״ו בשבט?', a: 'יש דף נפרד לגן, לכיתה א׳, לכיתה ב׳, לכיתה ג׳, לכיתה ד׳ ולכיתות ה׳–ו׳. בוחרים שכבה בראש הדף, והתרגילים, הקטעים והשפה מתאימים לגיל.' },
  { q: 'יש דף תשובות?', a: 'כן. בהדפסה יוצא דף עבודה ואחריו דף תשובות נפרד למורה או להורה. על המסך אפשר לפתוח את התשובה של כל שאלה בנפרד.' },
  { q: 'מה ההבדל בין הדף הזה לחוברות ט״ו בשבט?', a: 'כאן יש דף עבודה אחד קצר לכל שכבה — מתאים לשיעור אחד, לתחנה או לשיעורי בית. החוברות כוללות הרבה יותר עמודים, ויש קישור לחוברת של כל שכבה מתחת לדף.' },
  { q: 'מתי ט״ו בשבט השנה?', a: 'ט״ו בשבט תשפ״ז חל ביום שבת, 23 בינואר 2027, ומתחיל ביום שישי בערב. בגנים ובבתי הספר חוגגים בדרך כלל ביום חמישי או שישי שלפני.' },
]

const Fruits = ({ id, n, faded = 0, size = 34 }) => <span className="inline-flex flex-wrap gap-0.5 align-middle" aria-label={`${n} ${FRUIT_NAMES[id]}`}>
  {Array.from({ length: n }, (_, i) => <span key={i} style={i >= n - faded ? { opacity: 0.3 } : undefined}><SpeciesIcon id={id} size={size} /></span>)}
</span>

// What the child sees for one item (screen and print share it).
function Prompt({ s, it, print }) {
  const size = print ? 30 : 38
  switch (s.type) {
    case 'count': return <span className="inline-flex items-center gap-2"><Fruits id={it.fruit} n={it.n} size={size} /> <span>= ____</span></span>
    case 'sound': return <span className="inline-flex items-center gap-3"><SpeciesIcon id={it.fruit} size={size + 6} /><b className="text-2xl">{it.word}</b><span className="tracking-[0.6em] text-2xl">{it.options.join(' ')}</span></span>
    case 'pics': return <span className="inline-flex flex-wrap items-center gap-2">
      {it.op === '+' ? <><Fruits id={it.fruit} n={it.a} size={size - 6} /> <b>+</b> <Fruits id={it.fruit} n={it.b} size={size - 6} /></> : <Fruits id={it.fruit} n={it.a} faded={it.b} size={size - 6} />}
      <b dir="ltr" className="text-xl">{it.a} {it.op === '+' ? '+' : '−'} {it.b} = ___</b>
    </span>
    case 'pick': return <span className="inline-flex items-center gap-4"><b className="text-2xl">{it.word}</b>{it.options.map(o => <SpeciesIcon key={o} id={o} size={size + 6} />)}</span>
    case 'pattern': return <span className="inline-flex items-center gap-1">{it.seq.map((f, i) => <SpeciesIcon key={i} id={f} size={size} />)}<span className="mr-2 inline-block rounded-lg border-2 border-dashed border-slate-400 px-3 py-1 text-xl">?</span></span>
    case 'fill': return <span>{it.q}</span>
    case 'words': return <span><b>{it.q}</b> ← ______________</span>
    default: return <span>{it.q}</span>
  }
}

function Section({ s, num }) {
  return <section className="mb-6 rounded-3xl border-2 border-[var(--border)] bg-white p-5 sketch-shadow-sm" aria-labelledby={s.id}>
    <h3 id={s.id} className="text-xl font-bold">{s.emoji} {num}. {s.title}</h3>
    <p className="mb-3 text-[var(--muted-foreground)]">{s.instructions}</p>
    {s.type === 'reading' && <div className="mb-4 space-y-2 rounded-2xl bg-[var(--postit)] p-4 text-lg leading-relaxed">{s.text.map(p => <p key={p}>{p}</p>)}</div>}
    {s.bank && <p className="mb-3 rounded-xl border-2 border-dashed border-green-600 bg-green-50 p-2 text-center font-bold">מחסן מילים: {s.bank.join(' · ')}</p>}
    <ol className="space-y-3">
      {s.items.map((it, i) => <li key={it.id} className="rounded-2xl border border-slate-200 p-3">
        <div className="flex flex-wrap items-center gap-2 text-lg leading-relaxed"><b>{i + 1}.</b> <Prompt s={s} it={it} /></div>
        <details className="mt-1"><summary className="cursor-pointer text-sm font-bold text-green-800">הצגת תשובה</summary><p className="mt-1 font-bold text-emerald-800">{tbAnswer(s, it)}</p></details>
      </li>)}
    </ol>
  </section>
}

function PrintSheets({ g }) {
  const page = { fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }
  const box = { width: '100%', marginBottom: '3mm', fontSize: 15, lineHeight: 1.6 }
  const roomy = s => ['math', 'reading'].includes(s.type)
  // Reading passages get their own page so nothing is squeezed.
  const pages = g.sections.reduce((acc, s) => {
    const last = acc[acc.length - 1]
    if (s.type === 'reading' || !last || last.some(x => x.type === 'reading') || last.length >= 2) acc.push([s]); else last.push(s)
    return acc
  }, [])
  return <>
    {pages.map((secs, p) => <article key={p} className="buga-a4" style={page}>
      <h2>🌳 ט״ו בשבט · דף עבודה {g.forLabel}{p ? ' (המשך)' : ''}</h2>
      {!p && <p style={{ fontSize: 13, margin: '0 0 6px', textAlign: 'center' }}>שם: ________________ · תאריך: __________</p>}
      {secs.map(s => <div key={s.id} style={box}>
        <h3 style={{ fontSize: 17, margin: '2mm 0 1mm' }}>{s.emoji} {g.sections.indexOf(s) + 1}. {s.title}</h3>
        <p style={{ fontSize: 13, margin: '0 0 2mm', color: '#444' }}>{s.instructions}</p>
        {s.type === 'reading' && <div style={{ border: '1px solid #ccc', borderRadius: 8, padding: '3mm', marginBottom: '3mm', fontSize: 14.5, lineHeight: 1.7 }}><b>{s.title}</b>{s.text.map(t => <p key={t} style={{ margin: '1.5mm 0' }}>{t}</p>)}</div>}
        {s.bank && <p style={{ border: '1px dashed #4a8', borderRadius: 8, padding: '1.5mm', textAlign: 'center', fontWeight: 700, margin: '0 0 2mm' }}>מחסן מילים: {s.bank.join(' · ')}</p>}
        {s.items.map((it, i) => <div key={it.id} style={{ marginBottom: roomy(s) ? '2mm' : '1.5mm', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <b>{i + 1}.</b> <Prompt s={s} it={it} print />
          {roomy(s) && <div style={{ width: '100%', minHeight: s.type === 'math' ? '12mm' : '9mm', borderBottom: '1px dashed #bbb' }} />}
        </div>)}
      </div>)}
      <footer>ugabuga.co.il{PATH} · ט״ו בשבט {g.forLabel}</footer>
    </article>)}
    <article className="buga-a4" style={page}>
      <h2>✅ תשובות · ט״ו בשבט {g.forLabel}</h2>
      {g.sections.map((s, n) => <div key={s.id} style={{ width: '100%', fontSize: 14, lineHeight: 1.6, marginBottom: '3mm' }}>
        <b>{n + 1}. {s.title}</b>
        <ol style={{ margin: '1mm 0 0', paddingInlineStart: 22 }}>{s.items.map(it => <li key={it.id}>{s.type === 'words' || s.type === 'fill' ? `${it.q} — ` : ''}<b>{tbAnswer(s, it)}</b></li>)}</ol>
      </div>)}
      <footer>ugabuga.co.il{PATH} · דף תשובות</footer>
    </article>
  </>
}

const fromHash = () => { const h = typeof location === 'undefined' ? '' : location.hash.slice(1); return tbGrade(h) ? h : TB_GRADES[1].slug }

export default function TuBishvatGrade() {
  const [slug, setSlug] = useState(fromHash)
  const [print, setPrint] = useState(false)
  useEffect(() => { const on = () => setSlug(fromHash()); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  const g = tbGrade(slug)
  const choose = s => { setSlug(s); history.replaceState(null, '', `#${s}`) }
  return (
    <HolidayShell h={TUBISHVAT_H} crumb="דפי עבודה לפי כיתה">
      <SEO title="דפי עבודה לט״ו בשבט לפי כיתה — גן עד כיתה ו׳, עם תשובות" description="דף עבודה לט״ו בשבט לכל שכבה: ספירה וצליל פותח לגן, חשבון בפירות ומילים מנוקדות לכיתה א׳, שאלות מילוליות, הבנת הנקרא על השקדייה ושבעת המינים, אחוזים וניבים לה׳–ו׳. להדפסה עם דף תשובות, בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
      <div className="mb-6 rounded-3xl border-2 border-slate-800 bg-gradient-to-b from-green-600 to-emerald-800 p-6 text-center text-white sketch-shadow">
        <p className="mb-1 text-5xl" aria-hidden="true">🌳✏️</p>
        <h1 className="mb-2 text-4xl text-white sm:text-5xl">דפי עבודה לט״ו בשבט לפי כיתה</h1>
        <p className="text-lg text-green-100">דף אחד לכל שכבה, מגן ועד כיתה ו׳ — חשבון, שפה והבנת הנקרא, עם דף תשובות</p>
        <p className="mt-1 text-sm text-green-100">{TUBISHVAT.datesText}</p>
      </div>

      <nav aria-label="בחירת שכבה" className="mb-6 flex flex-wrap justify-center gap-2">
        {TB_GRADES.map(x => <button key={x.slug} type="button" onClick={() => choose(x.slug)} aria-pressed={x.slug === slug}
          className={`min-h-[44px] rounded-full border-2 px-4 font-bold ${x.slug === slug ? 'border-slate-800 bg-green-200' : 'border-[var(--border)] bg-white'}`}>{x.emoji} {x.label}</button>)}
      </nav>

      <section aria-labelledby="tbg-sheet" className="mb-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[var(--border)] bg-green-50 p-4">
          <div>
            <h2 id="tbg-sheet" className="text-2xl font-bold">{g.emoji} ט״ו בשבט {g.forLabel}</h2>
            <p className="text-[var(--muted-foreground)]">בדף: {g.focus}</p>
          </div>
          <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-pink-600 px-6 text-xl font-bold text-white">🖨️ הדפסת הדף והתשובות</button>
        </div>
        {g.sections.map((s, n) => <Section key={s.id} s={s} num={n + 1} />)}
        <p className="rounded-2xl border-2 border-dashed border-[var(--border)] p-4 text-lg">📒 רוצים עוד? <Link to={g.booklet} className="font-bold underline">חוברת ט״ו בשבט המלאה {g.forLabel}</Link> — עוד עמודים, יצירה ודף תשובות.</p>
      </section>

      <section aria-labelledby="tbg-more" className="mb-10">
        <h2 id="tbg-more" className="mb-3 text-2xl font-bold">🌱 עוד לט״ו בשבט בכיתה ובגן</h2>
        <ul className="flex flex-wrap gap-2">
          {[['🍇', 'שבעת המינים ומשחק זיכרון', '/holidays/tu-bishvat/seven-species'], ['❓', 'חידון ט״ו בשבט', '/holidays/tu-bishvat/quiz'], ['🖍️', 'דפי צביעה', '/holidays/tu-bishvat/coloring'], ['✏️', 'דפי עבודה לגן ולכיתה א׳', '/holidays/tu-bishvat/worksheets'], ['🧮', 'חשבון של ט״ו בשבט', '/holidays/tu-bishvat/math'], ['🔎', 'תפזורת', '/holidays/tu-bishvat/word-search'], ['🔐', 'חדר בריחה', '/holidays/tu-bishvat/escape-room'], ['🍷', 'סדר ט״ו בשבט', '/holidays/tu-bishvat/seder']].map(([e, l, to]) =>
            <li key={to}><Link to={to} className="inline-flex min-h-[44px] items-center gap-1 rounded-full border-2 border-[var(--border)] bg-white px-3 font-bold hover:bg-green-100"><span aria-hidden="true">{e}</span> {l}</Link></li>)}
        </ul>
      </section>

      <SeoBody
        paragraphs={[
          'דפי העבודה לט״ו בשבט בנויים לפי שכבה: בגן סופרים פירות, מזהים צליל פותח ומשלימים דגם; בכיתה א׳ קוראים מילים מנוקדות ופותרים חיבור וחיסור עד 10 בעזרת ציורים; בכיתה ב׳ פותרים שאלות מילוליות עד 100 ומתרגלים יחיד ורבים; בכיתה ג׳ מתרגלים כפל וחילוק וקוראים קטע על השקדייה; בכיתה ד׳ פותרים שבר מכמות וקוראים על שבעת המינים; ובכיתות ה׳–ו׳ עובדים עם אחוזים, ממוצע ויחס וקוראים קטע מידע על ראש השנה לאילנות.',
          'כל דף כולל שלושה חלקים ודף תשובות נפרד. אפשר לעבוד על המסך ולפתוח את התשובה לכל שאלה, או להדפיס לכל הכיתה. כל התוכן מקורי, והציורים של שבעת המינים צוירו במיוחד לעוגה בוגה.',
        ]}
        faq={FAQ}
        related={[{ label: 'ט״ו בשבט לילדים', href: '/holidays/tu-bishvat' }, { label: 'שאלות מילוליות לפי כיתה', href: '/math/word-problems' }, { label: 'חנוכה לפי כיתה', href: '/holidays/hanukkah/grade' }]}
      />

      {print && <PrintPreview title={`ט״ו בשבט ${g.forLabel} — דף עבודה`} onClose={() => setPrint(false)}><PrintSheets g={g} /></PrintPreview>}
    </HolidayShell>
  )
}
