import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import { Clock } from '../pages/printables/MathVisualSheets'
import { STATION_SETS, setById, rotation } from '../data/mathStations'

// /math/learning-stations — "תחנות למידה בחשבון": per topic, six printable station cards, a student answer
// sheet, a group rotation table and a teacher's answer key. Nothing is stored or sent.
const PATH = '/math/learning-stations'
const LETTERS = ['א', 'ב', 'ג', 'ד']

function ClockPic({ t, size = 64, hands = true }) {
  return <svg viewBox="0 0 40 40" width={size} height={size} role="img" aria-label={hands ? `שעון: ${t.q}` : 'שעון ריק לציור המחוגים'}>
    <Clock cx={20} cy={20} r={19} h={t.clock[0]} m={t.clock[1]} hands={hands} />
  </svg>
}

// What the station card shows for one task: a clock picture for "read the clock", the text otherwise.
const TaskText = ({ t, size }) => t.clock && !t.draw ? <ClockPic t={t} size={size} /> : <span>{t.q}</span>

const FAQ = [
  { q: 'מה זה תחנות למידה (מרכזי למידה) בחשבון?', a: 'מחלקים את הכיתה לקבוצות קטנות, ובכל פינה בכיתה מניחים כרטיס תחנה עם משימה קצרה. כל קבוצה עובדת בתחנה כ־7–10 דקות, ובאות המורה עוברת לתחנה הבאה לפי טבלת הסבב. כך כל ילד פוגש את אותו נושא בשש דרכים שונות בשיעור אחד.' },
  { q: 'מה צריך להדפיס?', a: 'כרטיסי התחנות (עמוד אחד לכל תחנה, כדאי להדפיס בצבע ולהניח בשקית ניילון), דף תשובות אחד לכל תלמיד, טבלת סבב לתלות על הלוח, ומפתח תשובות למורה.' },
  { q: 'לאיזו כיתה זה מתאים?', a: 'תחנות החיבור והחיסור עד 100 מתאימות לכיתה ב׳. תחנות הכפל, הכסף והשעון מתאימות לסוף כיתה ב׳ ולכיתה ג׳, וגם לחזרה בתחילת כיתה ד׳.' },
  { q: 'כמה זמן לוקח סבב שלם?', a: 'שש תחנות של כ־8 דקות הן כ־50 דקות, שיעור אחד. אפשר גם לפצל: שלוש תחנות היום ושלוש מחר. בכיתה קטנה אפשר לעבוד בשלוש קבוצות ולהכפיל את הזמן בכל תחנה.' },
  { q: 'האם זה בחינם?', a: 'כן. כל הכרטיסים, הדפים והמפתח מקוריים, נכתבו לאתר עוגה בוגה, ואפשר להדפיס אותם לכיתה בלי הגבלה.' },
]

const flow = { fontSize: '13pt', lineHeight: 1.5, color: '#111' }
const cell = { border: '1.5px solid #111', padding: '6px 8px', textAlign: 'center' }

function PaperCards({ set }) {
  return <>{set.stations.map((st, i) => <article key={st.id} className="buga-flow" dir="rtl" style={flow}>
    <div style={{ border: '3px solid #111', borderRadius: 18, padding: '14px 18px' }}>
      <p style={{ margin: 0, fontSize: '13pt' }}>תחנה {i + 1} מתוך {set.stations.length} · {set.title}</p>
      <h2 style={{ margin: '4px 0 8px', fontSize: '28pt' }}>{st.emoji} {st.name}</h2>
      <p style={{ margin: '0 0 12px', fontSize: '15pt', border: '1.5px dashed #111', borderRadius: 10, padding: '8px 12px' }}>{st.how}</p>
      {st.tasks.map((t, k) => <div key={k} className="paper-block" style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '10px 0', fontSize: '19pt' }}>
        <b style={{ minWidth: 34 }}>{LETTERS[k]}.</b><TaskText t={t} size={150} />
      </div>)}
      <p style={{ margin: '14px 0 0', fontSize: '12pt' }}>כותבים את התשובות בדף התשובות, בשורה של תחנה {i + 1}. מסיימים מוקדם? בודקים עם בן הזוג.</p>
    </div>
  </article>)}</>
}

function PaperSheet({ set }) {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <h2 style={{ textAlign: 'center', margin: 0, fontSize: '19pt' }}>דף תשובות — תחנות למידה: {set.title}</h2>
    <p style={{ textAlign: 'center', margin: '6px 0 10px' }}>שם: ________________ · קבוצה: ______ · תאריך: ____________</p>
    {set.stations.map((st, i) => <div key={st.id} className="paper-block" style={{ border: '1.5px solid #111', borderRadius: 10, padding: '6px 10px', marginBottom: 8 }}>
      <b>תחנה {i + 1}: {st.emoji} {st.name}</b> <span style={{ fontSize: '11pt' }}>· עשיתי ✓ ___</span>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px', marginTop: 4 }}>
        {st.tasks.map((t, k) => <div key={k} style={{ display: 'flex', alignItems: 'flex-end', gap: 6, minHeight: t.draw ? 0 : '9mm' }}>
          <b>{LETTERS[k]}.</b>
          {t.draw ? <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ClockPic t={t} size={78} hands={false} /> {t.q}</span> : <span style={{ flex: 1, borderBottom: '1px solid #555', height: '7mm' }} />}
        </div>)}
      </div>
    </div>)}
  </article>
}

function PaperRotation({ set }) {
  const n = set.stations.length, table = rotation(n)
  return <article className="buga-flow" dir="rtl" style={flow}>
    <h2 style={{ textAlign: 'center', margin: '0 0 6px', fontSize: '20pt' }}>טבלת סבב — {set.title}</h2>
    <p style={{ textAlign: 'center', margin: '0 0 10px' }}>כל קבוצה מתחילה בתחנה שלה, ובאות עוברת לתחנה הבאה. אחרי {n} סבבים כל קבוצה עברה בכל התחנות.</p>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12pt' }}>
      <thead><tr><th style={cell}>קבוצה</th>{table.map((_, r) => <th key={r} style={cell}>סבב {r + 1}</th>)}</tr></thead>
      <tbody>{Array.from({ length: n }, (_, g) => <tr key={g}><th style={cell}>קבוצה {g + 1}<div style={{ height: 20, borderBottom: '1px dotted #555', marginTop: 4 }} /></th>{table.map((row, r) => <td key={r} style={cell}>{row[g] + 1}. {set.stations[row[g]].name}</td>)}</tr>)}</tbody>
    </table>
    <p style={{ margin: '10px 0 0', fontSize: '11pt' }}>בשורה הריקה מתחת למספר הקבוצה אפשר לכתוב את שמות הילדים. בכיתה עם פחות ילדים: שלוש קבוצות, וכל קבוצה עושה שתי תחנות צמודות בכל סבב.</p>
  </article>
}

function PaperKey({ set }) {
  return <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '12pt' }}>
    <h2 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '19pt' }}>מפתח תשובות למורה — {set.title}</h2>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>{set.stations.map((st, i) => <tr key={st.id} className="paper-block">
        <th style={{ ...cell, textAlign: 'right', whiteSpace: 'nowrap', verticalAlign: 'top' }}>{i + 1}. {st.name}</th>
        <td style={{ ...cell, textAlign: 'right' }}>{st.tasks.map((t, k) => <div key={k}><b>{LETTERS[k]}.</b> {t.a}</div>)}</td>
      </tr>)}</tbody>
    </table>
  </article>
}

const PRINTS = [
  { id: 'cards', label: '🖨️ כרטיסי התחנות', title: 'כרטיסי תחנות', Paper: PaperCards },
  { id: 'sheet', label: '📝 דף תשובות לתלמיד', title: 'דף תשובות', Paper: PaperSheet },
  { id: 'rotation', label: '🔄 טבלת סבב לקבוצות', title: 'טבלת סבב', Paper: PaperRotation },
  { id: 'key', label: '🔑 מפתח תשובות למורה', title: 'מפתח תשובות', Paper: PaperKey },
]

export default function MathStations() {
  const [params, setParams] = useSearchParams()
  const [printing, setPrinting] = useState(null)
  const set = setById(params.get('topic'))
  const pr = PRINTS.find(p => p.id === printing)
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="תחנות למידה בחשבון לכיתות ב׳–ג׳ — מרכזי למידה להדפסה" description="תחנות למידה בחשבון לכיתות ב׳–ג׳ להדפסה בחינם: חיבור וחיסור עד 100, כפל ראשון, כסף ושעון. בכל נושא 6 כרטיסי תחנה, דף תשובות לתלמיד, טבלת סבב לקבוצות ומפתח תשובות למורה." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חשבון', href: '/math' }, { label: 'תחנות למידה' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">🧮 תחנות למידה בחשבון לכיתות ב׳–ג׳</h1>
    <p className="mx-auto mb-2 mt-3 max-w-2xl text-center text-lg">מרכזי למידה מוכנים להדפסה: בוחרים נושא, מדפיסים שישה כרטיסי תחנה, דף תשובות לכל תלמיד וטבלת סבב — והכיתה עובדת בקבוצות. מפתח התשובות למורה כלול.</p>

    <nav aria-label="בחירת נושא" className="mt-4 flex flex-wrap justify-center gap-2">{STATION_SETS.map(s => <button key={s.id} type="button" aria-pressed={s.id === set.id} onClick={() => setParams(s.id === STATION_SETS[0].id ? {} : { topic: s.id }, { replace: true })}
      className={`min-h-[48px] rounded-2xl border-2 px-4 font-bold ${s.id === set.id ? 'border-emerald-600 bg-emerald-100 text-slate-900' : 'border-slate-300 bg-white text-slate-700'}`}><span aria-hidden="true">{s.emoji}</span> {s.title} · {s.grade}</button>)}</nav>
    <p className="mt-3 text-center text-slate-700">{set.intro}</p>

    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">{PRINTS.map((p, i) => <button key={p.id} type="button" onClick={() => setPrinting(p.id)}
      className={`min-h-[48px] rounded-2xl px-5 font-bold ${i === 0 ? 'bg-emerald-700 text-white' : 'border-2 border-emerald-700 bg-white text-emerald-900'}`}>{p.label}</button>)}</div>

    <section className="mt-6 grid gap-4 sm:grid-cols-2" aria-label={`התחנות בנושא ${set.title}`}>{set.stations.map((st, i) => <article key={st.id} className="rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="text-2xl font-black"><span aria-hidden="true">{st.emoji}</span> תחנה {i + 1}: {st.name}</h2>
      <p className="mt-1 text-slate-700">{st.how}</p>
      <ol className="mt-3 space-y-2 text-lg">{st.tasks.map((t, k) => <li key={k} className="flex items-center gap-2"><b>{LETTERS[k]}.</b> <TaskText t={t} size={64} /></li>)}</ol>
      <details className="mt-3 rounded-xl bg-emerald-50 p-3 text-slate-900">
        <summary className="cursor-pointer font-bold">תשובות</summary>
        <ul className="mt-2 space-y-1">{st.tasks.map((t, k) => <li key={k}><b>{LETTERS[k]}.</b> {t.a}</li>)}</ul>
      </details>
    </article>)}</section>

    {pr && <PrintPreview title={`${pr.title} — תחנות למידה: ${set.title}`} onClose={() => setPrinting(null)}><pr.Paper set={set} /></PrintPreview>}

    <section className="mt-8 rounded-3xl bg-sky-50 p-5 text-slate-900">
      <h2 className="text-2xl font-black">איך מפעילים תחנות בכיתה?</h2>
      <ol className="mt-3 list-decimal space-y-2 pr-5 text-lg">
        <li>מדפיסים את ששת כרטיסי התחנות ומניחים כל אחד בפינה אחרת בכיתה. אפשר לשים ליד תחנת הכסף כסף לתרגול, וליד תחנות השעון שעון עם מחוגים.</li>
        <li>מחלקים את הכיתה לשש קבוצות, ונותנים לכל תלמיד דף תשובות.</li>
        <li>תולים את טבלת הסבב על הלוח. כל קבוצה מתחילה בתחנה שלה ועובדת כ־8 דקות.</li>
        <li>באות (פעמון, מוזיקה או מחיאת כפיים) עוברים לתחנה הבאה לפי הטבלה.</li>
        <li>בסוף בודקים יחד עם מפתח התשובות, או אוספים את הדפים לבדיקה.</li>
      </ol>
    </section>

    <p className="mt-8 text-center text-lg">עוד לכיתה: <Link to="/classroom/math-tic-tac-toe" className="font-bold underline">איקס־עיגול חשבוני על המקרן</Link> · <Link to="/math/grade-2" className="font-bold underline">חשבון כיתה ב׳</Link> · <Link to="/math/grade-3" className="font-bold underline">חשבון כיתה ג׳</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'תחנות למידה, שנקראות גם מרכזי למידה או עבודה בתחנות, הן דרך פשוטה להכניס תנועה ועבודה בקבוצות לשיעור חשבון. במקום דף עבודה אחד ארוך, כל קבוצה פוגשת שש משימות קצרות על אותו נושא: תרגילים, ציור, משחק קנייה, בעיות מילוליות ואתגר. המורה פנויה לעבור בין הקבוצות ולעזור למי שצריך.',
      'בכל נושא כאן יש שש תחנות עם ארבע משימות בכל תחנה, דף תשובות אחד שמלווה את התלמיד לאורך כל הסבב, טבלת סבב לשש קבוצות ומפתח תשובות. הנושאים בנויים לפי תוכנית הלימודים בחשבון לכיתות ב׳–ג׳: חיבור וחיסור עד 100, כפל כקבוצות שוות ומערכים, כסף בשקלים ובאגורות וקריאת שעון בשעות, בחצאים וברבעים.',
    ]} faq={FAQ} related={[{ label: 'חשבון כיתה ב׳', href: '/math/grade-2' }, { label: 'חשבון כיתה ג׳', href: '/math/grade-3' }, { label: 'דפי עבודה בחשבון', href: '/printables/math-worksheets' }, { label: 'כסף משחק לגזירה ודפי עבודה בכסף', href: '/printables/money-worksheets' }, { label: 'דפי עבודה בשעון', href: '/printables/clock-worksheets' }, { label: 'שאלות מילוליות לפי כיתה', href: '/math/word-problems' }, { label: 'משחק לוח הכפל', href: '/learn/multiplication-game' }, { label: 'איקס־עיגול חשבוני לכיתה', href: '/classroom/math-tic-tac-toe' }]} /></div>
  </div>
}
