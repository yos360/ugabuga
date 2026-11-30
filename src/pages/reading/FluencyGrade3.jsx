import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { FLUENCY_TEXTS, textById, wordCount } from '../../data/fluencyTexts'

// /learn/reading/fluency-grade-3 — "קטעי שטף קריאה לכיתה ג׳ עם מדידת זמן": pointed original texts, an on-screen
// stopwatch, an error counter, and up to three readings per text with words-correct-per-minute and a progress bar.
// Readings live only while the page is open (nothing is stored or sent).
const PATH = '/learn/reading/fluency-grade-3'
const READ_FONT = { fontFamily: '"Frank Ruhl Libre", "David Libre", Heebo, serif' }
const MAX_READINGS = 3

function formatTime(ms) {
  const total = Math.floor(ms / 1000)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function Reader() {
  const [params, setParams] = useSearchParams()
  const text = textById(params.get('text'))
  const words = wordCount(text.text)
  const [startedAt, setStartedAt] = useState(null)
  const [now, setNow] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [errors, setErrors] = useState(0)
  const [readings, setReadings] = useState({})
  const running = startedAt !== null
  const list = readings[text.id] || []
  const shown = running ? now - startedAt : elapsed

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [running])

  const choose = id => {
    setParams(id === FLUENCY_TEXTS[0].id ? {} : { text: id }, { replace: true })
    setStartedAt(null)
    setElapsed(0)
    setErrors(0)
  }
  const start = () => {
    setNow(Date.now())
    setStartedAt(Date.now())
    setErrors(0)
    setElapsed(0)
  }
  const stop = () => {
    const ms = Date.now() - startedAt
    setStartedAt(null)
    setElapsed(ms)
    if (ms < 1000 || list.length >= MAX_READINGS) return
    const correct = Math.max(0, words - errors)
    const cwpm = Math.round(correct / (ms / 60000))
    setReadings(r => ({ ...r, [text.id]: [...(r[text.id] || []), { cwpm, errors, ms }] }))
  }
  const clearReadings = () => setReadings(r => ({ ...r, [text.id]: [] }))
  const best = Math.max(1, ...list.map(x => x.cwpm))

  return <section className="mt-6 rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-4 sm:p-6" aria-label="מדידת קריאה">
    <nav aria-label="בחירת קטע" className="flex flex-wrap justify-center gap-2">{FLUENCY_TEXTS.map(t => <button key={t.id} type="button" aria-pressed={t.id === text.id} onClick={() => choose(t.id)}
      className={`min-h-[44px] rounded-2xl border-2 px-3 font-bold ${t.id === text.id ? 'border-emerald-600 bg-emerald-100 text-slate-900' : 'border-slate-300 bg-white text-slate-700'}`}>{t.emoji} {t.title}</button>)}</nav>

    <h2 className="mt-5 text-center text-3xl font-black" style={READ_FONT}>{text.emoji} {text.title}</h2>
    <p className="mt-1 text-center text-sm text-slate-700">{words} מילים בקטע</p>
    <p className="mt-4 rounded-2xl bg-white p-4 text-2xl leading-[2.1] text-slate-900" style={READ_FONT}>{text.text}</p>

    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
      <p className="rounded-2xl bg-slate-900 px-5 py-2 font-mono text-3xl font-black text-white" aria-live="off" dir="ltr">{formatTime(shown)}</p>
      {!running && <button type="button" onClick={start} className="min-h-[48px] rounded-2xl bg-emerald-600 px-5 font-bold text-white">▶️ התחלה</button>}
      {running && <button type="button" onClick={stop} className="min-h-[48px] rounded-2xl bg-red-600 px-5 font-bold text-white">⏹️ סיום הקריאה</button>}
    </div>

    <div className="mt-4 flex flex-wrap items-center justify-center gap-3" role="group" aria-label="טעויות">
      <span className="font-bold">טעויות: {errors}</span>
      <button type="button" disabled={!running} onClick={() => setErrors(e => e + 1)} className="min-h-[44px] rounded-xl border-2 border-amber-500 bg-amber-50 px-4 font-bold disabled:opacity-40">+ טעות</button>
      <button type="button" disabled={!running || errors === 0} onClick={() => setErrors(e => e - 1)} className="min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-4 font-bold disabled:opacity-40">− תיקון</button>
    </div>
    <p className="mt-2 text-center text-sm text-slate-700">מי שמקשיב מסמן טעות בכל פעם שהקורא טועה, מדלג או מחליף מילה. בסיום הקריאה נשמרות המילים הנכונות לדקה.</p>

    <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-black">📈 ההתקדמות שלי בקטע הזה</h3>
        {list.length > 0 && <button type="button" onClick={clearReadings} className="min-h-[40px] rounded-xl border-2 border-slate-400 bg-white px-3 text-sm font-bold">איפוס הקריאות</button>}
      </div>
      {list.length === 0 && <p className="mt-2">עוד לא נמדדה קריאה. לוחצים "התחלה", קוראים בקול, ולוחצים "סיום".</p>}
      <ol className="mt-3 space-y-2">{list.map((x, i) => <li key={i} className="grid grid-cols-[auto_1fr] items-center gap-3">
        <span className="min-w-[88px] text-sm font-bold">קריאה {i + 1}: {x.cwpm} מילים לדקה</span>
        <span className="h-6 overflow-hidden rounded-full bg-white"><span className="block h-full rounded-full bg-emerald-500" style={{ width: `${Math.round((x.cwpm / best) * 100)}%` }} /></span>
      </li>)}</ol>
      {list.length >= MAX_READINGS && <p className="mt-3 text-sm">מדדתם שלוש קריאות. כדי למדוד מחדש, לוחצים "איפוס הקריאות". מילים לדקה = מילים נכונות שנקראו בדקה.</p>}
      {list.length > 0 && list.length < MAX_READINGS && <p className="mt-3 text-sm">מילים לדקה = מילים נכונות שנקראו בדקה. אפשר למדוד עוד {MAX_READINGS - list.length} קריאות באותו קטע.</p>}
    </div>
  </section>
}

function PrintSheet({ text }) {
  const words = wordCount(text.text)
  return <article className="buga-a4" style={{ alignItems: 'stretch', gap: 10 }} dir="rtl">
    <h2 style={{ margin: 0, fontSize: '22pt', ...READ_FONT }}>{text.emoji} {text.title}</h2>
    <p style={{ textAlign: 'center', margin: 0, fontSize: '11.5pt' }}>שם: ______________ · תאריך: ____________ · {words} מילים</p>
    <div style={{ border: '2px solid #111', borderRadius: 14, padding: '14px 20px', fontSize: '19pt', lineHeight: 2, fontWeight: 600, ...READ_FONT }}>{text.text}</div>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12pt', textAlign: 'center' }}>
      <thead><tr>{['קריאה', 'זמן (דקות:שניות)', 'טעויות', 'מילים נכונות לדקה'].map(h => <th key={h} style={{ border: '1.5px solid #111', padding: '6px 4px' }}>{h}</th>)}</tr></thead>
      <tbody>{[1, 2, 3].map(n => <tr key={n}>{[`${n}`, '', '', ''].map((c, i) => <td key={i} style={{ border: '1.5px solid #111', padding: '12px 4px', height: 28 }}>{c}</td>)}</tr>)}</tbody>
    </table>
    <p style={{ fontSize: '12pt', margin: '4px 0 0', fontWeight: 700 }}>גרף התקדמות: צובעים עמודה לכל קריאה, לפי מספר המילים הנכונות לדקה.</p>
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, height: '70mm', borderLeft: '2px solid #111', borderBottom: '2px solid #111', padding: '0 16px', position: 'relative' }}>
      {[1, 2, 3].map(n => <div key={n} style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ border: '1.5px dashed #777', height: '52mm' }} />
        <div style={{ fontSize: '12pt', marginTop: 4 }}>קריאה {n}</div>
      </div>)}
    </div>
    <p style={{ fontSize: '11pt', margin: 'auto 0 0' }}>מילים לדקה = מילים נכונות שנקראו בדקה. ההתקדמות חשובה יותר מהמספר: השוו את הקריאה השלישית לראשונה.</p>
  </article>
}

const FAQ = [
  { q: 'מה זה שטף קריאה ולמה מודדים אותו?', a: 'שטף קריאה הוא היכולת לקרוא טקסט בקצב סביר, בדיוק ובהבעה. מודדים אותו כי ילד שמפענח מילה במאמץ מתעייף ומאבד את הכוונה של הסיפור. המדידה נותנת תמונה ברורה של ההתקדמות לאורך זמן.' },
  { q: 'איך מודדים?', a: 'בוחרים קטע, לוחצים "התחלה", והילד קורא בקול ובשקט לאט ככל שצריך. מי שמקשיב מסמן טעות בכל פעם שהקורא טועה, מדלג או מחליף מילה. בסיום לוחצים "סיום". האתר מחשב מילים נכונות לדקה: מספר המילים פחות הטעויות, חלקי הזמן בדקות.' },
  { q: 'איזה קצב נחשב טוב?', a: 'אין כאן מספר יעד רשמי, ואין טעם להשוות ילד לילדים אחרים. השוו את הילד לעצמו: קריאה שלישית על אותו קטע צריכה להיות מהירה ומדויקת מהראשונה. קריאה חוזרת היא אחד הכלים היעילים לשיפור שטף.' },
  { q: 'אפשר להדפיס?', a: 'כן. כפתור "הדפסת הקטע" מדפיס את הקטע עם טבלה לשלוש קריאות וגרף התקדמות להדפסה. ההדפסה חינמית, ובלי הרשמה.' },
]

export default function FluencyGrade3() {
  const [params] = useSearchParams()
  const [printing, setPrinting] = useState(false)
  const text = textById(params.get('text'))
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="קטעי שטף קריאה לכיתה ג׳ עם מדידת זמן — מוקלד ומנוקד" description="8 קטעי קריאה מנוקדים לכיתה ג׳, בני 80 עד 90 מילים, עם שעון עצר על המסך, טבלת מילים נכונות לדקה לשלוש קריאות וגרף התקדמות להדפסה. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הבנת הנקרא', href: '/learn/reading' }, { label: 'שטף קריאה כיתה ג׳' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">⏱️ קטעי שטף קריאה לכיתה ג׳</h1>
    <p className="mx-auto mb-2 mt-3 max-w-2xl text-center text-lg">קוראים קטע מנוקד, מודדים את הזמן, סופרים טעויות, וחוזרים על אותו קטע כדי לראות את ההתקדמות. מדפיסים את הדף או משתמשים במסך.</p>
    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
      <button type="button" onClick={() => setPrinting(true)} className="min-h-[48px] rounded-2xl bg-emerald-700 px-5 font-bold text-white">🖨️ הדפסת הקטע</button>
    </div>
    <Reader />
    {printing && <PrintPreview title={`שטף קריאה — ${text.title}`} onClose={() => setPrinting(false)}>
      <PrintSheet text={text} />
    </PrintPreview>}
    <p className="mt-8 text-center text-lg">רוצים עוד תרגול? <Link to="/learn/reading/grade-3" className="font-bold underline">הבנת הנקרא לכיתה ג׳</Link> · <Link to="/booklets/reading-fluency" className="font-bold underline">חוברת שטף קריאה לחטיבת הביניים</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'שטף קריאה הוא הגשר בין פענוח המילים להבנה. ילד בכיתה ג׳ שמפענח כל מילה לאט לא מספיק זמן כדי לחשוב על הסיפור. בתרגול שטף קוראים קטע מוכר שוב ושוב, והמילים נעשות אוטומטיות.',
      'הקטעים כאן מנוקדים במלואם ומותאמים לכיתה ג׳, ואפשר למדוד בדיוק כמה מילים נכונות נקראו בדקה בכל קריאה. ההמלצה: לקרוא את אותו קטע שלוש פעמים בשבוע, ולראות שהקריאה השלישית מהירה ומדויקת מהראשונה.',
    ]} faq={FAQ} related={[{ label: 'הבנת הנקרא כיתה ג׳ אונליין', href: '/learn/reading/grade-3' }, { label: 'חוברת שטף קריאה', href: '/booklets/reading-fluency' }, { label: 'סיפורים לראשית קריאה לפי תנועות', href: '/letters/first-reading-stories' }]} /></div>
  </div>
}
