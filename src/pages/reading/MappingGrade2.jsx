import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { SYLLABLES, WORD_ROWS, WORDS_TOTAL, TEXTS, textWords, OPPOSITES, OPPOSITES_KEY, PLURALS, RHYMES, ORDER, PUNCTUATION, LANGUAGE_TOTAL, DICTATION, DICTATION_SENTENCE, DICTATION_TOTAL, NEXT_STEPS } from '../../data/mappingGrade2'

// /learn/reading/mapping-grade-2: a short language and reading mapping — pupil sheets, a record sheet for the
// teacher and one class table. Pupils' names typed for the class table stay in this page only.
const PATH = '/learn/reading/mapping-grade-2'
const READ_FONT = { fontFamily: '"Frank Ruhl Libre", "David Libre", Heebo, serif' }
const ROWS_PER_PAGE = 20
const A4 = { alignItems: 'stretch', gap: 10 }
const cell = { border: '1.3px solid #111', padding: '4px 6px' }
const sub = { margin: '4px 0 2px', fontSize: '13pt', fontWeight: 800 }

function NameLine() {
  return <p style={{ textAlign: 'center', margin: 0, fontSize: '11.5pt' }}>שם: __________________ · כיתה: ______ · תאריך: ____________</p>
}

function WordsSheet() {
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ margin: 0 }}>קוראים הברות ומילים</h2>
    <p style={{ margin: 0, textAlign: 'center', fontSize: '11.5pt' }}>דף לתלמיד. קוראים בקול, מימין לשמאל.</p>
    <p style={sub}>הברות</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>{SYLLABLES.map(s => <div key={s} style={{ border: '1.3px solid #111', borderRadius: 10, textAlign: 'center', fontSize: '23pt', lineHeight: 1.55, ...READ_FONT }}>{s}</div>)}</div>
    <p style={sub}>מילים</p>
    {WORD_ROWS.map(r => <div key={r.label} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderBottom: '1.3px solid #999', textAlign: 'center', fontSize: '21pt', lineHeight: 2, ...READ_FONT }}>{r.words.map(w => <span key={w}>{w}</span>)}</div>)}
  </article>
}

function TextSheet({ t }) {
  return <article className="buga-a4" style={{ ...A4, gap: 18 }} dir="rtl">
    <h2 style={{ margin: 0, fontSize: '26pt', ...READ_FONT }}>{t.emoji} {t.title}</h2>
    <NameLine />
    <div style={{ border: '2px solid #111', borderRadius: 14, padding: '16px 24px', fontSize: '23pt', lineHeight: 2.05, ...READ_FONT }}>{t.text}</div>
    {t.qa.map(([q], i) => <div key={q} style={{ fontSize: '14pt' }}><b>{i + 1}. {q}</b><div style={{ borderBottom: '1.3px solid #555', height: 34 }} /></div>)}
  </article>
}

function LanguageSheet() {
  const big = { fontSize: '16pt', ...READ_FONT }
  return <article className="buga-a4" style={{ ...A4, gap: 7 }} dir="rtl">
    <h2 style={{ margin: 0 }}>משימות שפה</h2>
    <NameLine />
    <p style={sub}>1. מותחים קו בין הפכים</p>
    {OPPOSITES.map(([a, b]) => <div key={a} style={{ display: 'flex', justifyContent: 'space-between', padding: '0 22%', ...big }}><span>{a} •</span><span>• {b}</span></div>)}
    <p style={sub}>2. כותבים ברבים. דוגמה: ילד — ילדים</p>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px' }}>{PLURALS.map(([a]) => <div key={a} style={big}>{a} — ______________</div>)}</div>
    <p style={sub}>3. מקיפים מילה שמתחרזת</p>
    {RHYMES.map(([w, options]) => <div key={w} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', ...big }}><b>{w}:</b>{options.map(o => <span key={o}>{o}</span>)}</div>)}
    <p style={sub}>4. מסדרים את המילים למשפט</p>
    {ORDER.map(([words]) => <div key={words[0]} style={big}>{words.join('  /  ')}<div style={{ borderBottom: '1.3px solid #555', height: 24 }} /></div>)}
    <p style={sub}>5. מוסיפים סימן בסוף: <span dir="ltr">. ? !</span></p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 34px' }}>{PUNCTUATION.map(([s]) => <span key={s} style={big}>{s} ____</span>)}</div>
    <p style={sub}>6. מה אתם אוהבים לעשות ביום גשום? כותבים שני משפטים</p>
    <div style={{ borderBottom: '1.3px solid #555', height: 22 }} /><div style={{ borderBottom: '1.3px solid #555', height: 26 }} />
  </article>
}

function DictationSheet() {
  return <article className="buga-a4" style={{ ...A4, gap: 16 }} dir="rtl">
    <h2 style={{ margin: 0 }}>הכתבה</h2>
    <NameLine />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px 36px', marginTop: 12 }}>{DICTATION.map((w, i) => <div key={w} style={{ fontSize: '15pt', borderBottom: '1.3px solid #555', height: 46 }}>{i + 1}.</div>)}</div>
    <p style={{ ...sub, marginTop: 18 }}>משפט</p>
    <div style={{ borderBottom: '1.3px solid #555', height: 34 }} /><div style={{ borderBottom: '1.3px solid #555', height: 40 }} />
  </article>
}

function RecordSheet() {
  const rows = [
    ['הברות', `${SYLLABLES.length}`, 'אילו תנועות או אותיות התבלבלו?'],
    ...WORD_ROWS.map(r => [r.label, `${r.words.length}`, '']),
    ...TEXTS.map(t => [`${t.title} · ${textWords(t)} מילים`, '3', 'זמן: ______  טעויות: ______']),
    ['משימות שפה 1–5', `${LANGUAGE_TOTAL}`, ''],
    ['הכתבה', `${DICTATION_TOTAL}`, 'אילו אותיות התחלפו?'],
  ]
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ margin: 0 }}>דף רישום למורה — תלמיד אחד</h2>
    <NameLine />
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12pt' }}>
      <thead><tr>{['מה בודקים', 'נכון', 'מתוך', 'הערות'].map(h => <th key={h} style={cell}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(([a, max, note]) => <tr key={a} style={{ height: 40 }}><td style={{ ...cell, width: '34%' }}>{a}</td><td style={{ ...cell, width: '10%' }} /><td style={{ ...cell, width: '10%', textAlign: 'center' }}>{max}</td><td style={{ ...cell, fontSize: '10pt', color: '#444' }}>{note}</td></tr>)}</tbody>
    </table>
    <p style={{ margin: 0, fontSize: '11.5pt' }}>בטקסטים רושמים בעמודה "נכון" את מספר התשובות הנכונות, מתוך שלוש.</p>
    <p style={sub}>איך הקריאה נשמעת? ☐ הברה אחרי הברה &nbsp; ☐ מילה אחרי מילה &nbsp; ☐ ברצף ובהבעה</p>
    <p style={sub}>החוזקה שלו או שלה: ______________________________________</p>
    <p style={sub}>הצעד הבא: ______________________________________________</p>
  </article>
}

function KeySheet() {
  const p = { margin: 0, fontSize: '12pt', lineHeight: 1.5 }
  return <article className="buga-a4" style={{ ...A4, gap: 7 }} dir="rtl">
    <h2 style={{ margin: 0 }}>תשובות והוראות למורה</h2>
    {TEXTS.map(t => <div key={t.id}><p style={sub}>{t.title}</p>{t.qa.map(([q, a]) => <p key={q} style={p}>{q} <b>{a}.</b></p>)}</div>)}
    <p style={sub}>משימות שפה — {LANGUAGE_TOTAL} נקודות</p>
    <p style={p}>הפכים: {OPPOSITES_KEY}.</p>
    <p style={p}>רבים: {PLURALS.map(x => x[1]).join(', ')}.</p>
    <p style={p}>חרוזים: {RHYMES.map(x => x[2]).join(', ')}.</p>
    <p style={p}>משפטים: {ORDER.map(x => x[1]).join(' ')} גם סדר אחר שיוצר משפט תקין נחשב נכון.</p>
    <p style={p}>סימנים: שאלה, נקודה, קריאה. במשימה 6 אין ניקוד: מתרשמים מהכתיבה.</p>
    <p style={sub}>הכתבה — {DICTATION_TOTAL} נקודות</p>
    <p style={p}>{DICTATION.join(', ')}. נקודה לכל מילה.</p>
    <p style={p}>משפט (2 נקודות): {DICTATION_SENTENCE}</p>
  </article>
}

const COLS = ['הברות /20', `מילים /${WORDS_TOTAL}`, 'טקסט 1 /3', 'טקסט 2 /3', 'טקסט 3 /3', `שפה /${LANGUAGE_TOTAL}`, `הכתבה /${DICTATION_TOTAL}`, 'הצעד הבא']
function ClassSheets({ names }) {
  const total = Math.max(ROWS_PER_PAGE * 2, names.length)
  const pages = Math.ceil(total / ROWS_PER_PAGE)
  return Array.from({ length: pages }, (_, p) => <article key={p} className="buga-a4" style={{ ...A4, gap: 6 }} dir="rtl">
    <h2 style={{ margin: 0 }}>מיפוי כיתתי — שפה וקריאה, כיתה ב׳</h2>
    <p style={{ margin: 0, textAlign: 'center', fontSize: '11pt' }}>כיתה: ______ · תאריך: ____________ · צובעים: ירוק — שולט, צהוב — בדרך, אדום — צריך חיזוק</p>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt', tableLayout: 'fixed' }}>
      <thead><tr><th style={{ ...cell, width: '22%' }}>שם</th>{COLS.map((h, i) => <th key={h} style={{ ...cell, padding: '3px 1px', width: i === COLS.length - 1 ? '18%' : undefined }}>{h}</th>)}</tr></thead>
      <tbody>{Array.from({ length: ROWS_PER_PAGE }, (_, i) => { const n = p * ROWS_PER_PAGE + i; return <tr key={n} style={{ height: 34 }}><td style={{ ...cell, overflow: 'hidden', whiteSpace: 'nowrap' }}>{n + 1}. {names[n] || ''}</td>{COLS.map(h => <td key={h} style={cell} />)}</tr> })}</tbody>
    </table>
  </article>)
}

const FAQ = [
  { q: 'כמה זמן לוקח המיפוי?', a: 'החלק האישי, קריאה בקול, לוקח בערך עשר דקות לתלמיד. משימות השפה וההכתבה נעשות עם כל הכיתה יחד, בשיעור אחד. אפשר לפרוס את הקריאה על שבוע, ארבעה או חמישה תלמידים ביום.' },
  { q: 'האם זה מבחן רשמי של משרד החינוך?', a: 'לא. זה כלי עזר שנכתב לאתר עוגה בוגה, בלי ציון ובלי נורמות. הוא עוזר לראות מה כל ילד כבר יודע ומה כדאי לתרגל. הוא לא אבחון, ולא מחליף את המבדקים שבית הספר עורך.' },
  { q: 'מה עושים אם תלמיד נתקע בהברות?', a: 'עוצרים שם. אין צורך להמשיך לטקסטים. רושמים אילו תנועות התבלבלו, מתחילים מהן, ובודקים שוב אחרי כמה שבועות.' },
  { q: 'מתי כדאי לעשות מיפוי בכיתה ב׳?', a: 'בתחילת השנה, באמצע השנה ובסופה. משתמשים באותם דפים ומשווים כל ילד לעצמו, לא לילדים אחרים.' },
  { q: 'מה קורה עם השמות שמקלידים?', a: 'הם נשארים בדף הזה בלבד, כדי להדפיס את הטבלה. הם לא נשמרים ולא נשלחים, ונמחקים כשסוגרים את הדף.' },
]

const PRINTS = {
  all: { title: 'ערכת מיפוי מלאה — כיתה ב׳', render: names => <><WordsSheet />{TEXTS.map(t => <TextSheet key={t.id} t={t} />)}<LanguageSheet /><DictationSheet /><RecordSheet /><KeySheet /><ClassSheets names={names} /></> },
  texts: { title: 'שלושה טקסטים קצרים מנוקדים', render: () => <>{TEXTS.map(t => <TextSheet key={t.id} t={t} />)}</> },
  table: { title: 'טבלת מיפוי כיתתית', render: names => <><ClassSheets names={names} /></> },
  words: { title: 'דף הברות ומילים', render: () => <WordsSheet /> },
  language: { title: 'דף משימות שפה', render: () => <LanguageSheet /> },
  dictation: { title: 'דף הכתבה', render: () => <DictationSheet /> },
  teacher: { title: 'דפים למורה: רישום ותשובות', render: () => <><RecordSheet /><KeySheet /></> },
}
const btn = 'min-h-[48px] rounded-2xl px-5 font-bold'
const miniBtn = 'mr-2 mt-1 inline-flex min-h-[44px] items-center rounded-xl border-2 border-emerald-700 bg-white px-3 text-base font-bold text-emerald-900'

export default function MappingGrade2() {
  const [printing, setPrinting] = useState(null)
  const [raw, setRaw] = useState('')
  const names = raw.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 60)
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="מיפוי שפה וקריאה לכיתה ב׳ — להדפסה, עם טקסטים מנוקדים" description="ערכת מיפוי לכיתה ב׳ להדפסה בחינם: הברות ומילים, שלושה טקסטים קצרים מנוקדים עם שאלות, משימות שפה, הכתבה, דף רישום למורה וטבלה כיתתית." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הבנת הנקרא', href: '/learn/reading' }, { label: 'כיתה ב׳', href: '/learn/reading/grade-2' }, { label: 'מיפוי שפה וקריאה' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">🧭 מיפוי שפה וקריאה לכיתה ב׳</h1>
    <p className="mx-auto mt-3 max-w-2xl text-center text-lg">ערכה מוכנה להדפסה: מה כל ילד כבר קורא, איפה הוא נתקע, ומה מתרגלים איתו מחר. בחינם.</p>
    <div className="mt-5 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setPrinting('all')} className={`${btn} bg-emerald-700 text-white`}>🖨️ הדפסת הערכה המלאה</button>
      <button type="button" onClick={() => setPrinting('texts')} className={`${btn} border-2 border-emerald-700 bg-white text-emerald-900`}>📖 רק הטקסטים המנוקדים</button>
      <button type="button" onClick={() => setPrinting('table')} className={`${btn} border-2 border-emerald-700 bg-white text-emerald-900`}>📋 רק הטבלה הכיתתית</button>
    </div>

    <h2 className="mt-10 text-2xl font-black">מה יש בערכה</h2>
    <p className="mt-2 text-base text-slate-700">צריכים רק חלק? לכל חלק יש כפתור הדפסה משלו, דף אחד או שניים.</p>
    <ol className="mt-3 list-decimal space-y-3 pr-6 text-lg">
      <li><b>הברות ומילים.</b> 20 הברות ו־20 מילים, מהמוכרות אל הארוכות. קריאה אישית בקול. <button type="button" onClick={() => setPrinting('words')} className={miniBtn}>🖨️ הדף הזה</button></li>
      <li><b>שלושה טקסטים קצרים מנוקדים.</b> בכל טקסט שלוש שאלות, והאחרונה דורשת לחשוב. <button type="button" onClick={() => setPrinting('texts')} className={miniBtn}>🖨️ שלושת הדפים</button></li>
      <li><b>משימות שפה.</b> הפכים, רבים, חרוזים, סדר מילים, סימני פיסוק וכתיבה קצרה. <button type="button" onClick={() => setPrinting('language')} className={miniBtn}>🖨️ הדף הזה</button></li>
      <li><b>הכתבה.</b> שמונה מילים ומשפט אחד. <button type="button" onClick={() => setPrinting('dictation')} className={miniBtn}>🖨️ הדף הזה</button></li>
      <li><b>דפים למורה.</b> דף רישום לכל תלמיד, תשובות וטבלה לכל הכיתה. <button type="button" onClick={() => setPrinting('teacher')} className={miniBtn}>🖨️ רישום ותשובות</button></li>
    </ol>

    <h2 className="mt-10 text-2xl font-black">הטקסטים</h2>
    <div className="mt-3 space-y-4">{TEXTS.map(t => <section key={t.id} className="rounded-3xl border-2 border-slate-200 bg-white p-5 text-slate-900">
      <h3 className="text-2xl font-black" style={READ_FONT}>{t.emoji} {t.title}</h3>
      <p className="text-sm text-slate-700">{t.level} · {textWords(t)} מילים</p>
      <p className="mt-2 text-2xl leading-[2]" style={READ_FONT}>{t.text}</p>
      <details className="mt-3"><summary className="min-h-[44px] cursor-pointer py-2 font-bold">שאלות ותשובות</summary><ol className="list-decimal space-y-1 pr-6">{t.qa.map(([q, a]) => <li key={q}>{q} <b>{a}.</b></li>)}</ol></details>
    </section>)}</div>

    <h2 className="mt-10 text-2xl font-black">טבלה עם שמות הכיתה</h2>
    <label className="mt-2 block text-lg" htmlFor="mapping-names">מקלידים או מדביקים שמות, שם אחד בכל שורה. השמות לא נשמרים.</label>
    <textarea id="mapping-names" rows={5} value={raw} onChange={e => setRaw(e.target.value)} className="mt-2 w-full rounded-2xl border-2 border-slate-300 bg-white p-3 text-lg text-slate-900" />
    <button type="button" onClick={() => setPrinting('table')} className={`${btn} mt-2 bg-emerald-700 text-white`}>🖨️ הדפסת הטבלה{names.length > 0 ? ` (${names.length} שמות)` : ''}</button>

    <h2 className="mt-10 text-2xl font-black">מה עושים עם התוצאות</h2>
    <ul className="mt-3 space-y-3">{NEXT_STEPS.map(s => <li key={s.to} className="rounded-2xl border-2 border-slate-200 bg-white p-4 text-slate-900"><b>{s.see}</b><br />{s.doNext} <Link to={s.to} className="font-bold underline">{s.label}</Link></li>)}</ul>

    {printing && <PrintPreview title={PRINTS[printing].title} onClose={() => setPrinting(null)}>{PRINTS[printing].render(names)}</PrintPreview>}
    <div className="mt-10"><SeoBody paragraphs={[
      'מיפוי בכיתה ב׳ עונה על שאלה אחת: מה הצעד הבא של כל ילד. ילד אחד עוד מתבלבל בין תנועות, ילדה אחרת קוראת מהר ולא זוכרת מה קראה, ושניהם צריכים תרגול שונה לגמרי. כשבודקים הברות, מילים, טקסט, שפה וכתיבה בנפרד, רואים איפה בדיוק הקושי.',
      'מתחילים מהקל: הברות ומילים. אם הקריאה זורמת, עוברים לטקסט הראשון וממשיכים לפי הקצב של הילד. את משימות השפה וההכתבה עושים עם כולם יחד. בסוף מעבירים את המספרים לטבלה הכיתתית, ורואים מי יכול לתרגל יחד באותה קבוצה.',
    ]} faq={FAQ} related={[{ label: 'מבחן בהבנת הנקרא לכיתה ב׳ עם מחוון', href: '/learn/reading/test-grade-2' }, { label: 'הבנת הנקרא כיתה ב׳', href: '/learn/reading/grade-2' }, { label: 'טקסטים קצרים בניקוד', href: '/booklets/nikud-short-texts' }]} /></div>
  </div>
}
