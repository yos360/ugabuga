import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PMK_PATH, YOUNG_ITEMS, YOUNG_OPEN, OLDER_AREAS, OLDER_SCALE, OLDER_OPEN, COMPLIMENTS, makeSlots } from '../../data/parentsMeetingKit'

// /classroom/parents-meeting-kit — printable kit for a parent–teacher meeting: student self-assessment
// (grades 1–3 and 4–6), a slot table the teacher sets on screen, a meeting summary and compliment notes.
// Nothing is stored or sent; names are written by hand on paper.

const FAQ = [
  { q: 'מתי כדאי לתת לתלמידים את דף ההערכה העצמית?', a: 'שבוע או שבועיים לפני האסיפה, בשיעור רגוע. ממלאים בכיתה ולא בבית, כדי שהתשובות יהיו של הילד. המורה מצרפת את הדף לתיק ומראה אותו להורים בפגישה.' },
  { q: 'איך משתמשים בדף בפגישה עצמה?', a: 'פותחים במה שהילד כתב על עצמו — במיוחד במה שהוא יודע לעשות טוב. אחר כך משווים למה שהמורה רואה, ובסוף כותבים יחד שתיים או שלוש מטרות בדף סיכום הפגישה, עם מי עושה מה ומתי בודקים שוב.' },
  { q: 'איך בונים לוח שעות לאסיפה?', a: 'בוחרים שעת התחלה, כמה דקות לכל פגישה, כמה פגישות ואם יש הפסקה קצרה ביניהן. הלוח נבנה לבד ומודפס עם מקום לשם התלמיד ולהערות. אפשר לשלוח להורים קישור לאישור הגעה כדי לדעת מי מגיע.' },
  { q: 'למה פתקי מחמאה?', a: 'פתק קטן עם משפט חיובי ומדויק ("שמתי לב שעזרת לחבר כש…") פותח את הפגישה ברגל ימין, וילדים שומרים אותו. אפשר לתת אותו לילד אחרי האסיפה או לשלוח איתו הביתה.' },
  { q: 'האם זה בחינם?', a: 'כן. כל הדפים מקוריים, נכתבו לאתר עוגה בוגה, ואפשר להדפיס אותם לכיתה בלי הגבלה. לא נשמר שום מידע על תלמידים.' },
]

const flow = { fontSize: '13pt', lineHeight: 1.5, color: '#111' }
const box = { border: '2px solid #111', borderRadius: 12, padding: '8px 10px' }
const lines = n => Array.from({ length: n }, (_, i) => <div key={i} style={{ borderBottom: '1.5px solid #111', height: '9mm' }} />)
const Head = ({ title, note, who = 'שם' }) => <>
  <h2 style={{ textAlign: 'center', margin: 0, fontSize: '20pt' }}>{title}</h2>
  <p style={{ textAlign: 'center', margin: '4px 0 10px' }}>{who}: ________________ · כיתה: ______ · תאריך: ____________</p>
  {note && <p style={{ margin: '0 0 10px', ...box, borderStyle: 'dashed' }}>{note}</p>}
</>

// Three simple faces to colour: happy, so-so, not yet.
function Face({ mood }) {
  const mouth = mood === 2 ? 'M8 15 Q12 19 16 15' : mood === 1 ? 'M8 16 L16 16' : 'M8 17 Q12 13 16 17'
  return <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="#111" strokeWidth="1.6" /><circle cx="8.5" cy="9.5" r="1.2" /><circle cx="15.5" cy="9.5" r="1.2" /><path d={mouth} fill="none" stroke="#111" strokeWidth="1.6" strokeLinecap="round" /></svg>
}

function PaperYoung() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="ככה אני רואה את עצמי 🌟" note="צובעים פרצוף אחד בכל שורה: 😊 כמעט תמיד · 😐 לפעמים · 🙁 עדיין לא. אין תשובה נכונה — כותבים מה שמרגישים." />
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>{YOUNG_ITEMS.map(t => <tr key={t} className="paper-block"><td style={{ border: '1.5px solid #111', padding: '3px 8px' }}>{t}</td>{[2, 1, 0].map(m => <td key={m} style={{ border: '1.5px solid #111', textAlign: 'center', width: '15mm' }}><Face mood={m} /></td>)}</tr>)}</tbody>
    </table>
    {YOUNG_OPEN.map(t => <div key={t} className="paper-block" style={{ marginTop: 8 }}><b>{t}:</b>{lines(2)}</div>)}
    <div className="paper-block" style={{ ...box, marginTop: 10, minHeight: '42mm' }}><b>ציור: אני בכיתה</b></div>
  </article>
}

function PaperOlder() {
  return <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '12pt' }}>
    <Head title="הערכה עצמית — לקראת אסיפת ההורים" note={`מסמנים מספר בכל שורה: ${OLDER_SCALE.join(' · ')}. כתבו בכנות — הדף עוזר לנו לתכנן יחד את ההמשך.`} />
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>{OLDER_AREAS.map(a => [
        <tr key={a.title}><th colSpan={5} style={{ border: '1.5px solid #111', background: '#eee', textAlign: 'right', padding: '3px 8px' }}>{a.title}</th></tr>,
        ...a.items.map(t => <tr key={t}><td style={{ border: '1.5px solid #111', padding: '3px 8px' }}>{t}</td>{[1, 2, 3, 4].map(n => <td key={n} style={{ border: '1.5px solid #111', textAlign: 'center', width: '11mm' }}>{n}</td>)}</tr>),
      ])}</tbody>
    </table>
    {OLDER_OPEN.map(t => <div key={t} className="paper-block" style={{ marginTop: 6 }}><b>{t}:</b>{lines(2)}</div>)}
    <div className="paper-block" style={{ ...box, marginTop: 10 }}><b>המטרה שלי עד סוף השנה:</b>{lines(1)}<p style={{ margin: '6px 0 0' }}>איך אדע שהצלחתי? ____________________________________________</p></div>
  </article>
}

function PaperSchedule({ slots }) {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <h2 style={{ textAlign: 'center', margin: 0, fontSize: '20pt' }}>לוח פגישות — אסיפת הורים</h2>
    <p style={{ textAlign: 'center', margin: '4px 0 10px' }}>כיתה: ______ · תאריך: ____________ · מקום: ________________</p>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead><tr>{['שעה', 'שם התלמיד/ה', 'הגיעו', 'הערות'].map(h => <th key={h} style={{ border: '1.5px solid #111', background: '#eee', padding: 4 }}>{h}</th>)}</tr></thead>
      <tbody>{slots.map(s => <tr key={s.from}><td dir="ltr" style={{ border: '1.5px solid #111', textAlign: 'center', whiteSpace: 'nowrap', padding: '0 6px', height: '9mm' }}>{s.from}–{s.to}</td><td style={{ border: '1.5px solid #111', width: '38%' }} /><td style={{ border: '1.5px solid #111', width: '10%', textAlign: 'center' }}>☐</td><td style={{ border: '1.5px solid #111' }} /></tr>)}</tbody>
    </table>
  </article>
}

function PaperSummary() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="סיכום פגישה ויעדים" who="שם התלמיד/ה" />
    <p style={{ margin: '0 0 8px' }}>השתתפו בפגישה: ☐ אמא ☐ אבא ☐ התלמיד/ה ☐ אחר: __________ · המורה: ______________</p>
    {['חוזקות — מה הולך טוב', 'מה עלה מדף ההערכה העצמית', 'במה כדאי להתמקד עכשיו'].map(t => <div key={t} className="paper-block" style={{ marginTop: 6 }}><b>{t}:</b>{lines(2)}</div>)}
    <h3 style={{ margin: '12px 0 6px' }}>יעדים שסיכמנו יחד</h3>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead><tr>{['יעד', 'מה עושה התלמיד/ה', 'מה עושים בבית', 'מה עושה המורה'].map(h => <th key={h} style={{ border: '1.5px solid #111', background: '#eee', padding: 4 }}>{h}</th>)}</tr></thead>
      <tbody>{[1, 2, 3].map(n => <tr key={n}>{[0, 1, 2, 3].map(c => <td key={c} style={{ border: '1.5px solid #111', height: '16mm' }}>{c === 0 ? `${n}.` : ''}</td>)}</tr>)}</tbody>
    </table>
    <p style={{ margin: '12px 0 0' }}>נבדוק שוב בתאריך: ____________ · דרך: ☐ שיחת טלפון ☐ פגישה ☐ הודעה</p>
    <p style={{ margin: '18px 0 0' }}>חתימת ההורים: ________________ · חתימת המורה: ________________</p>
  </article>
}

function PaperNotes() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <h2 style={{ textAlign: 'center', margin: '0 0 10px', fontSize: '20pt' }}>פתקי מחמאה ✂️</h2>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {COMPLIMENTS.map(t => <div key={t} className="paper-block" style={{ ...box, borderStyle: 'dashed', minHeight: '52mm' }}>
        <p style={{ margin: 0 }}>⭐ אל/ה: ______________</p>
        <p style={{ margin: '6px 0 0', fontWeight: 700 }}>{t}</p>
        {lines(2)}
        <p style={{ margin: '6px 0 0', textAlign: 'left' }}>באהבה, ______________</p>
      </div>)}
    </div>
  </article>
}

const PRINTS = [
  { id: 'young', label: '😊 הערכה עצמית א׳–ג׳', Paper: PaperYoung },
  { id: 'older', label: '📝 הערכה עצמית ד׳–ו׳', Paper: PaperOlder },
  { id: 'schedule', label: '🕒 לוח פגישות למורה', Paper: PaperSchedule },
  { id: 'summary', label: '🎯 סיכום פגישה ויעדים', Paper: PaperSummary },
  { id: 'notes', label: '⭐ פתקי מחמאה', Paper: PaperNotes },
]

const field = 'min-h-[44px] rounded-xl border-2 border-[var(--border)] bg-white px-3'

export default function ParentsMeetingKit() {
  const [printing, setPrinting] = useState(null)
  const [start, setStart] = useState('16:00'), [length, setLength] = useState(10), [count, setCount] = useState(16), [gap, setGap] = useState(0)
  const slots = makeSlots(start || '16:00', length, count, gap)
  const pr = PRINTS.find(p => p.id === printing)
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="אסיפת הורים — דף הערכה עצמית לתלמיד ודפי הכנה להדפסה" description="ערכה לאסיפת הורים בחינם: דף הערכה עצמית לתלמיד לכיתות א׳–ג׳ ולכיתות ד׳–ו׳, לוח פגישות למורה לפי שעות, דף סיכום פגישה ויעדים ופתקי מחמאה — להדפסה." path={PMK_PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לכיתה', href: '/classroom' }, { label: 'ערכה לאסיפת הורים' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">🗣️ ערכה לאסיפת הורים</h1>
    <p className="mx-auto mb-2 mt-3 max-w-2xl text-center text-lg">דף הערכה עצמית שהתלמידים ממלאים לפני האסיפה, לוח פגישות, סיכום פגישה עם יעדים ופתקי מחמאה — מדפיסים ומגיעים מוכנים.</p>

    <section className="mt-6 rounded-3xl bg-sky-50 p-5 text-slate-900">
      <h2 className="text-2xl font-black">איך משתמשים בערכה</h2>
      <ol className="mt-2 list-decimal space-y-1 pr-6 text-lg">
        <li><b>שבוע לפני:</b> התלמידים ממלאים בכיתה את דף ההערכה העצמית — א׳–ג׳ עם פרצופים לצביעה, ד׳–ו׳ עם סולם 1–4 ושאלות פתוחות.</li>
        <li><b>מתכננים את הערב:</b> בונים כאן לוח פגישות לפי שעות, או נותנים לכל הורה <Link to="/tools/sign-up?t=parents" className="font-bold underline">לבחור שעה בעצמו בקישור</Link>, ושולחים להורים <Link to="/rsvp/parents-meeting" className="font-bold underline">אישור הגעה לאסיפת הורים</Link>.</li>
        <li><b>בפגישה:</b> פותחים במה שהילד כתב על עצמו, ממשיכים למה שהמורה רואה, וכותבים יחד שתיים־שלוש מטרות בדף הסיכום.</li>
        <li><b>אחרי:</b> כל ילד מקבל פתק מחמאה אישי, ובתאריך שנקבע בודקים איך מתקדמים היעדים.</li>
      </ol>
    </section>

    <section className="mt-6 rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-5" aria-labelledby="pmk-slots">
      <h2 id="pmk-slots" className="text-2xl font-black">🕒 בונים לוח פגישות</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <label className="flex flex-col font-bold">שעת התחלה<input type="time" value={start} onChange={e => setStart(e.target.value)} className={field} /></label>
        <label className="flex flex-col font-bold">דקות לפגישה<select value={length} onChange={e => setLength(+e.target.value)} className={field}>{[5, 7, 10, 12, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        <label className="flex flex-col font-bold">מספר פגישות<input type="number" min="1" max="40" value={count} onChange={e => setCount(Math.min(40, Math.max(1, +e.target.value || 1)))} className={field} /></label>
        <label className="flex flex-col font-bold">הפסקה בין פגישות<select value={gap} onChange={e => setGap(+e.target.value)} className={field}>{[0, 2, 3, 5].map(n => <option key={n} value={n}>{n ? `${n} דק׳` : 'בלי'}</option>)}</select></label>
      </div>
      <p className="mt-3 text-lg" aria-live="polite">{count} פגישות, מ־<b>{slots[0].from}</b> עד <b>{slots[slots.length - 1].to}</b>.</p>
      <button type="button" onClick={() => setPrinting('schedule')} className="mt-3 min-h-[48px] rounded-2xl bg-emerald-700 px-5 font-bold text-white">🖨️ הדפסת לוח הפגישות</button>
    </section>

    <section className="mt-6" aria-labelledby="pmk-print">
      <h2 id="pmk-print" className="text-center text-2xl font-black">דפים להדפסה</h2>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        {PRINTS.map(p => <button key={p.id} type="button" onClick={() => setPrinting(p.id)} className="min-h-[48px] rounded-2xl border-2 border-emerald-700 bg-white px-5 font-bold text-emerald-900">{p.label}</button>)}
      </div>
    </section>

    {pr && <PrintPreview title={`אסיפת הורים — ${pr.label.replace(/^\S+ /, '')}`} onClose={() => setPrinting(null)}><pr.Paper slots={slots} /></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לקראת האסיפה: <Link to="/classroom/report-card" className="font-bold underline">תעודות הערכה לכל הכיתה</Link>, <Link to="/classroom/report-card-comments" className="font-bold underline">הערכה מילולית בתעודה</Link> · <Link to="/printables/teacher-templates" className="font-bold underline">קבצים לרכזות ולכיתה</Link> · <Link to="/classroom/feelings-corner" className="font-bold underline">פינת רגשות</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'אסיפת הורים טובה מתחילה לפני הערב עצמו. כשהתלמיד ממלא קודם דף הערכה עצמית, ההורים שומעים בפגישה גם את קולו: במה הוא מרגיש חזק, במה הוא מתאמץ ומה הוא רוצה לשפר. השיחה נעשית פחות "ציונים והתנהגות" ויותר תכנון משותף.',
      'בערכה שני דפי הערכה עצמית: לכיתות א׳–ג׳ משפטים קצרים עם פרצופים לצביעה, שלוש שאלות פתוחות ומקום לציור; לכיתות ד׳–ו׳ סולם 1–4 בלמידה, בהרגלים ובחברה, שאלות פתוחות ומטרה אישית. בנוסף יש לוח פגישות שנבנה לפי שעת ההתחלה ואורך הפגישה, דף סיכום עם יעדים — מה עושה התלמיד, מה עושים בבית ומה עושה המורה — ופתקי מחמאה לגזירה.',
    ]} faq={FAQ} related={[{ label: 'רשימת הרשמה לשיחות הורים', href: '/tools/sign-up' }, { label: 'אישור הגעה לאסיפת הורים', href: '/rsvp/parents-meeting' }, { label: 'הערכה מילולית בתעודה', href: '/classroom/report-card-comments' }, { label: 'קבצים לרכזות ולכיתה', href: '/printables/teacher-templates' }, { label: 'פינת רגשות ופינת שקט', href: '/classroom/feelings-corner' }, { label: 'חומרים לפי כיתה', href: '/classroom/by-grade' }]} /></div>
  </div>
}
