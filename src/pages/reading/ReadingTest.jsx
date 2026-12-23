import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { DIMS, BANDS, testById, testQuestions, dimPoints } from '../../data/readingTestsCommon'

// Shared page of /learn/reading/test-grade-2, -3, -4, -5 and -6 — "מבחן בהבנת הנקרא לכיתה X עם מחוון": three original tests of
// two texts each, 100 points per test, printed as a test paper and as a teacher's rubric (מחוון). Nothing is stored or sent.
// The per-grade wrappers (ReadingTestGrade2/3/4/5/6.jsx) pass the data, so each page loads only its own texts.
const GRADE = { 2: 'ב׳', 3: 'ג׳', 4: 'ד׳', 5: 'ה׳', 6: 'ו׳', 7: 'ז׳' }
const listHe = a => a.slice(0, -1).join(', ') + ' ו' + a.at(-1)
const READ_FONT = { fontFamily: '"Frank Ruhl Libre", "David Libre", Heebo, serif' }
const LETTERS = ['א', 'ב', 'ג', 'ד']
const firstNumber = (test, ti) => test.texts.slice(0, ti).reduce((s, x) => s + x.q.length, 0) + 1

function TextBody({ text, size }) {
  return <div style={{ ...READ_FONT, fontSize: size, lineHeight: text.poem ? 1.7 : 1.75 }}>
    {text.paras.map((p, i) => <p key={i} style={{ margin: '0 0 0.7em', whiteSpace: text.poem ? 'pre-line' : 'normal' }}>{p}</p>)}
  </div>
}

function ScreenTest({ test }) {
  return <>{test.texts.map((text, ti) => <section key={text.id} className="mt-6 rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-4 sm:p-6">
    <h2 className="text-center text-3xl font-black" style={READ_FONT}>{text.emoji} {text.title}</h2>
    <p className="mt-1 text-center text-sm text-slate-700">חלק {LETTERS[ti]} · {text.kind} · 50 נקודות</p>
    <div className="mt-4 rounded-2xl bg-white p-4 text-slate-900"><TextBody text={text} size="1.25rem" /></div>
    <h3 className="mt-5 text-xl font-black">שאלות</h3>
    <ol className="mt-2 space-y-4" start={firstNumber(test, ti)}>{text.q.map((q, i) => <li key={i} className="mr-5 list-decimal text-lg">
      <p className="font-bold">{q.q} <span className="whitespace-nowrap text-sm font-normal text-slate-700">({q.pts} נקודות · {q.dim})</span></p>
      {q.opts && <ul className="mt-1 space-y-1">{q.opts.map((o, k) => <li key={k}>{LETTERS[k]}. {o}</li>)}</ul>}
      <details className="mt-2 rounded-xl bg-emerald-50 p-3 text-base text-slate-900">
        <summary className="cursor-pointer font-bold">מחוון לשאלה</summary>
        {q.opts
          ? <p className="mt-2">התשובה הנכונה: {LETTERS[q.ans]}. {q.opts[q.ans]}</p>
          : <><p className="mt-2"><b>תשובה מלאה:</b> {q.full}</p><p className="mt-1"><b>תשובה חלקית:</b> {q.partial}</p></>}
      </details>
    </li>)}</ol>
  </section>)}</>
}

const flow = { fontSize: '12.5pt', lineHeight: 1.5, color: '#111' }
const cell = { border: '1.5px solid #111', padding: '5px 7px', verticalAlign: 'top' }

function PaperTest({ test, L }) {
  return <>{test.texts.map((text, ti) => <article key={text.id} className="buga-flow" dir="rtl" style={flow}>
    {ti === 0 && <>
      <h2 style={{ textAlign: 'center', margin: 0, fontSize: '19pt' }}>מבחן בהבנת הנקרא לכיתה {L} — {test.title}</h2>
      <p style={{ textAlign: 'center', margin: '6px 0' }}>שם: ________________ · כיתה: ______ · תאריך: ____________</p>
      <p style={{ margin: '0 0 10px', border: '1.5px solid #111', borderRadius: 10, padding: '6px 10px', fontSize: '11.5pt' }}>במבחן שני קטעים ו־12 שאלות, 100 נקודות. קראו כל קטע בעיון לפני שאתם עונים. בשאלות הפתוחות ענו במשפטים מלאים, והיעזרו בקטע.</p>
    </>}
    <h3 style={{ margin: '0 0 6px', fontSize: '16pt', ...READ_FONT }}>חלק {LETTERS[ti]}: {text.title} <span style={{ fontSize: '11pt', fontWeight: 400 }}>({text.kind})</span></h3>
    <TextBody text={text} size="13.5pt" />
    {text.q.map((q, i) => <div key={i} className="paper-block" style={{ marginTop: 12 }}>
      <p style={{ margin: 0, fontWeight: 700 }}>{firstNumber(test, ti) + i}. {q.q} <span style={{ fontWeight: 400, fontSize: '10.5pt' }}>({q.pts} נק׳)</span></p>
      {q.opts
        ? q.opts.map((o, k) => <p key={k} style={{ margin: '3px 14px 0 0' }}>{LETTERS[k]}. {o}</p>)
        : Array.from({ length: q.pts >= 15 ? 5 : 3 }, (_, k) => <div key={k} style={{ borderBottom: '1px solid #555', height: '9mm' }} />)}
    </div>)}
  </article>)}</>
}

function PaperRubric({ test }) {
  const dims = dimPoints(test)
  return <>
    <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '11pt' }}>
      <h2 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '18pt' }}>מחוון למורה — {test.title}</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr>{['שאלה', 'ממד', 'נק׳', 'תשובה מלאה', 'תשובה חלקית'].map(h => <th key={h} style={cell}>{h}</th>)}</tr></thead>
        <tbody>{testQuestions(test).map((q, i) => <tr key={i} className="paper-block">
          <td style={{ ...cell, textAlign: 'center' }}>{i + 1}</td>
          <td style={cell}>{q.dim}</td>
          <td style={{ ...cell, textAlign: 'center' }}>{q.pts}</td>
          <td style={cell}>{q.opts ? `${LETTERS[q.ans]}. ${q.opts[q.ans]}` : q.full}</td>
          <td style={cell}>{q.opts ? '—' : q.partial}</td>
        </tr>)}</tbody>
      </table>
    </article>
    <article className="buga-flow" dir="rtl" style={flow}>
      <h2 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '18pt' }}>דף סיכום לתלמיד — {test.title}</h2>
      <p style={{ margin: '0 0 8px' }}>שם: ________________ · תאריך: ____________</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
        <thead><tr>{['ממד', 'נקודות אפשריות', 'נקודות שהושגו'].map(h => <th key={h} style={cell}>{h}</th>)}</tr></thead>
        <tbody>
          {DIMS.map((d, i) => <tr key={d}><td style={cell}>{d}</td><td style={cell}>{dims[i]}</td><td style={{ ...cell, height: 26 }} /></tr>)}
          <tr><td style={{ ...cell, fontWeight: 700 }}>סך הכול</td><td style={cell}>100</td><td style={{ ...cell, height: 26 }} /></tr>
        </tbody>
      </table>
      <h3 style={{ margin: '14px 0 6px', fontSize: '14pt' }}>מה אומר הציון?</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>{BANDS.map((b, i) => <tr key={b.label}><td style={{ ...cell, whiteSpace: 'nowrap' }}>{i === BANDS.length - 1 ? `מתחת ל־${BANDS[i - 1].min}` : `${b.min}${i === 0 ? '–100' : `–${BANDS[i - 1].min - 1}`}`}</td><td style={{ ...cell, fontWeight: 700 }}>{b.label}</td><td style={cell}>{b.note}</td></tr>)}</tbody>
      </table>
      <p style={{ margin: '12px 0 0', fontSize: '11pt' }}>הטווחים הם הצעה לשימוש בכיתה, ולא סולם רשמי. בשאלות הפתוחות מתקבלת כל תשובה שמבוססת על הקטע, גם אם הניסוח שונה מהמחוון. שגיאות כתיב אינן מורידות נקודות בהבנת הנקרא.</p>
    </article>
  </>
}

const faqFor = (L, tests) => [
  { q: 'מה כולל המבחן?', a: `בכל מבחן שני קטעים מקוריים ו־12 שאלות: שש שאלות סגורות ושש שאלות פתוחות, 100 נקודות. ${tests.map(t => `${t.title}: ${t.texts.map(x => x.kind).join(' ו')}`).join('; ')}.` },
  { q: 'כמה זמן נמשך המבחן?', a: 'כדאי להקצות שיעור כפול, כ־90 דקות. מי שמעדיף יכול לחלק את המבחן לשני שיעורים: קטע אחד ושש שאלות בכל שיעור.' },
  { q: 'מה זה מחוון ואיך משתמשים בו?', a: 'מחוון הוא דף בדיקה למורה: לכל שאלה כתוב מה נחשב תשובה מלאה, מה נחשב תשובה חלקית וכמה נקודות נותנים. במחוון כאן יש גם דף סיכום לתלמיד, שמחלק את הנקודות לשלושה ממדים: איתור מידע, פרשנות והיסק, הערכה וביקורת.' },
  { q: 'האם זה מבחן רשמי?', a: `לא. זה מבחן תרגול שנכתב לאתר עוגה בוגה, במבנה שמקובל במבחני הבנת הנקרא בכיתה ${L}. הוא אינו מבחן של משרד החינוך, וטווחי הציונים הם הצעה בלבד.` },
  { q: `איך מתכוננים למבחן בהבנת הנקרא בכיתה ${L}?`, a: 'פותרים קטע אחד או שניים בשבוע, ומתרגלים תשובה מלאה לשאלה פתוחה: טענה, ראיה מהקטע והסבר. אחרי הבדיקה חוזרים לקטע ומסמנים איפה הייתה התשובה. מבחן אחד אפשר לפתור כתרגול, ואת השני בתנאי מבחן.' },
]

export default function ReadingTest({ g, tests, count }) {
  const L = GRADE[g], PATH = `/learn/reading/test-grade-${g}`, FAQ = faqFor(L, tests)
  const [params, setParams] = useSearchParams()
  const [printing, setPrinting] = useState(null)
  const test = testById(tests, params.get('test'))
  const dims = dimPoints(test)
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title={`מבחן בהבנת הנקרא לכיתה ${L} עם מחוון — להדפסה`} description={`שלושה מבחנים בהבנת הנקרא לכיתה ${L}: ${listHe([...new Set(tests.flatMap(t => t.texts.map(x => x.kind)))])}, 12 שאלות ו־100 נקודות בכל מבחן. מדפיסים את המבחן ואת המחוון למורה עם תשובות מלאות וחלקיות. בחינם.`} path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הבנת הנקרא', href: '/learn/reading' }, { label: `כיתה ${L}`, href: `/learn/reading/grade-${g}` }, { label: 'מבחן עם מחוון' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">📝 מבחן בהבנת הנקרא לכיתה {L} עם מחוון</h1>
    <p className="mx-auto mb-2 mt-3 max-w-2xl text-center text-lg">שלושה מבחנים מוכנים להדפסה. בכל מבחן שני קטעים, 12 שאלות ו־100 נקודות, ומחוון למורה עם תשובה מלאה ותשובה חלקית לכל שאלה.</p>
    <nav aria-label="בחירת מבחן" className="mt-4 flex flex-wrap justify-center gap-2">{tests.map(t => <button key={t.id} type="button" aria-pressed={t.id === test.id} onClick={() => setParams(t.id === tests[0].id ? {} : { test: t.id }, { replace: true })}
      className={`min-h-[48px] rounded-2xl border-2 px-4 font-bold ${t.id === test.id ? 'border-emerald-600 bg-emerald-100 text-slate-900' : 'border-slate-300 bg-white text-slate-700'}`}>{t.title}: {t.texts.map(x => x.kind).join(' + ')}</button>)}</nav>
    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
      <button type="button" onClick={() => setPrinting('test')} className="min-h-[48px] rounded-2xl bg-emerald-700 px-5 font-bold text-white">🖨️ הדפסת המבחן</button>
      <button type="button" onClick={() => setPrinting('rubric')} className="min-h-[48px] rounded-2xl border-2 border-emerald-700 bg-white px-5 font-bold text-emerald-900">📋 הדפסת המחוון למורה</button>
    </div>
    <p className="mt-4 text-center text-slate-700">חלוקת הנקודות ב{test.title}: {DIMS.map((d, i) => `${d} ${dims[i]}`).join(' · ')}</p>

    <ScreenTest test={test} />

    {printing && <PrintPreview title={printing === 'test' ? `מבחן בהבנת הנקרא לכיתה ${L} — ${test.title}` : `מחוון למורה — ${test.title}`} onClose={() => setPrinting(null)}>
      {printing === 'test' ? <PaperTest test={test} L={L} /> : <PaperRubric test={test} />}
    </PrintPreview>}

    <section className="mt-8 rounded-3xl bg-emerald-50 p-5 text-slate-900">
      <h2 className="text-2xl font-black">מה אומר הציון?</h2>
      <ul className="mt-3 space-y-2 text-lg">{BANDS.map((b, i) => <li key={b.label}><b>{i === BANDS.length - 1 ? `מתחת ל־${BANDS[i - 1].min}` : `${b.min} ומעלה`} — {b.label}:</b> {b.note}</li>)}</ul>
      <p className="mt-3">הטווחים הם הצעה לשימוש בכיתה ובבית, ולא סולם רשמי.</p>
    </section>

    {(g === 3 || g === 4) && <p className="mt-8 text-center text-lg">צריכים גם לשון, הכתבה והבעה? <Link to={`/learn/reading/language-test-grade-${g}`} className="font-bold underline">מבחן אמצע שנה בשפה לכיתה {L}</Link></p>}
    <p className="mt-8 text-center text-lg">לתרגול לפני המבחן: <Link to={`/learn/reading/grade-${g}`} className="font-bold underline">{count} קטעי הבנת הנקרא לכיתה {L}</Link> · <Link to={`/learn/adapted-tests/reading/grade-${g}`} className="font-bold underline">מבחן מותאם בהבנת הנקרא</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      `מבחן בהבנת הנקרא בכיתה ${L} בודק שלושה דברים: האם התלמיד מוצא מידע שכתוב בקטע, האם הוא מבין את מה שלא נאמר במפורש, והאם הוא יודע להביע דעה מנומקת על מה שקרא. המבחנים כאן בנויים לפי שלושת הממדים האלה, ובכל שאלה כתוב לאיזה ממד היא שייכת.`,
      'המחוון חוסך זמן בבדיקה ומאפשר לתת לכל תלמיד משוב מדויק: לא רק ציון, אלא גם באיזה ממד כדאי להתחזק. כל הקטעים מקוריים ונכתבו לאתר, כך שהתלמידים לא פגשו אותם בספר הלימוד.',
    ]} faq={FAQ} related={[{ label: `הבנת הנקרא כיתה ${L} אונליין`, href: `/learn/reading/grade-${g}` }, ...[2, 3, 4, 5, 6].filter(x => x !== g).map(x => ({ label: `מבחן בהבנת הנקרא לכיתה ${GRADE[x]} עם מחוון`, href: `/learn/reading/test-grade-${x}` })), { label: `הבנת הנקרא כיתה ${GRADE[g + 1]}`, href: `/learn/reading/grade-${g + 1}` }, { label: 'מבחנים מותאמים', href: '/learn/adapted-tests' }]} /></div>
  </div>
}
