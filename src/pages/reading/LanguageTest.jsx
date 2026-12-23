import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { LANGUAGE_TESTS, PARTS, nextSteps, sumPts } from '../../data/languageTests'

// /learn/reading/language-test-grade-3 and -4: one mid-year test (reading, grammar, spelling, writing), a teacher's
// rubric and a blank class table. Nothing is stored or sent.
const GRADE = { 3: 'ג׳', 4: 'ד׳' }
const LETTERS = ['א', 'ב', 'ג', 'ד']
const READ_FONT = { fontFamily: '"Frank Ruhl Libre", "David Libre", Heebo, serif' }
const flow = { fontSize: '12.5pt', lineHeight: 1.5, color: '#111' }
const cell = { border: '1.5px solid #111', padding: '5px 7px', verticalAlign: 'top', overflowWrap: 'normal' }
const table = { width: '100%', borderCollapse: 'collapse' }
const ROWS_PER_PAGE = 20
const partTitle = p => `חלק ${p.letter}: ${p.label}`
const [READING, GRAMMAR, SPELLING, WRITING] = PARTS

const Lines = ({ n }) => Array.from({ length: n }, (_, i) => <div key={i} style={{ borderBottom: '1px solid #555', height: '9mm' }} />)
// Keeps the last line clear of the QR strip that PrintPreview puts at the bottom of a sheet.
const QrGap = () => <div style={{ height: '6mm' }} />
const NameLine = () => <p style={{ textAlign: 'center', margin: '6px 0' }}>שם: ________________ · כיתה: ______ · תאריך: ____________</p>
const PaperPart = ({ p }) => <h3 style={{ margin: '0 0 6px', fontSize: '16pt' }}>{partTitle(p)} <span style={{ fontSize: '11pt', fontWeight: 400 }}>({p.pts} נקודות)</span></h3>

function PaperTest({ t, L }) {
  return <>
    <article className="buga-flow" dir="rtl" style={flow}>
      <h2 style={{ textAlign: 'center', margin: 0, fontSize: '19pt' }}>מבחן אמצע שנה בשפה — כיתה {L}</h2>
      <NameLine />
      <p style={{ margin: '0 0 10px', border: '1.5px solid #111', borderRadius: 10, padding: '6px 10px', fontSize: '11.5pt' }}>במבחן ארבעה חלקים, 100 נקודות. קראו כל הוראה עד הסוף. בשאלות הפתוחות ענו במשפטים מלאים.</p>
      <PaperPart p={READING} />
      <h3 style={{ margin: '0 0 6px', fontSize: '15pt', textAlign: 'center', ...READ_FONT }}>{t.text.title}</h3>
      <div style={{ ...READ_FONT, fontSize: '13.5pt', lineHeight: 1.75 }}>{t.text.paras.map(x => <p key={x} style={{ margin: '0 0 0.6em' }}>{x}</p>)}</div>
      {t.text.q.map((q, i) => <div key={q.q} className="paper-block" style={{ marginTop: 12 }}>
        <p style={{ margin: 0, fontWeight: 700 }}>{i + 1}. {q.q} <span style={{ fontWeight: 400, fontSize: '10.5pt' }}>({q.pts} נק׳)</span></p>
        {q.opts ? q.opts.map((o, k) => <p key={o} style={{ margin: '3px 14px 0 0' }}>{LETTERS[k]}. {o}</p>) : <Lines n={q.pts >= 12 ? 5 : 3} />}
      </div>)}
      <QrGap />
    </article>
    <article className="buga-flow" dir="rtl" style={flow}>
      <PaperPart p={GRAMMAR} />
      {t.grammar.map((x, i) => <div key={x.title} className="paper-block" style={{ marginTop: 10 }}>
        <p style={{ margin: 0, fontWeight: 700 }}>{i + 1}. {x.title} <span style={{ fontWeight: 400, fontSize: '10.5pt' }}>({sumPts(x.items)} נק׳)</span></p>
        <p style={{ margin: '2px 0 4px' }}>{x.instruct}</p>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${x.cols}, 1fr)`, gap: '7px 20px' }}>{x.items.map(it => <div key={it.q} style={{ whiteSpace: 'pre-wrap' }}>{it.q}{x.copy && <Lines n={1} />}</div>)}</div>
      </div>)}
      <QrGap />
    </article>
    <article className="buga-flow" dir="rtl" style={flow}>
      <PaperPart p={SPELLING} />
      <p style={{ margin: 0 }}>הקשיבו למילים שהמורה מקריאה, וכתבו אותן.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 36px', marginBottom: 16 }}>{t.dictation.map((w, i) => <div key={w} style={{ borderBottom: '1px solid #555', height: '9mm', paddingTop: '2.5mm', boxSizing: 'border-box' }}>{i + 1}.</div>)}</div>
      <PaperPart p={WRITING} />
      <p style={{ margin: 0 }}>{t.writing.task}</p>
      <Lines n={14} />
      <QrGap />
    </article>
  </>
}

const RubricTable = ({ rows, head }) => <table style={table}>
  <thead><tr>{head.map(h => <th key={h} style={cell}>{h}</th>)}</tr></thead>
  <tbody>{rows.map((r, i) => <tr key={i} className="paper-block">{r.map((c, k) => <td key={k} style={cell}>{c}</td>)}</tr>)}</tbody>
</table>

function PaperRubric({ t, L }) {
  return <>
    <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '11pt' }}>
      <h2 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '18pt' }}>מחוון למורה — מבחן אמצע שנה בשפה, כיתה {L}</h2>
      <PaperPart p={READING} />
      <RubricTable head={['שאלה', 'ממד', 'נק׳', 'תשובה מלאה', 'תשובה חלקית']} rows={t.text.q.map((q, i) => [i + 1, q.dim, q.pts, q.opts ? `${LETTERS[q.ans]}. ${q.opts[q.ans]}` : q.full, q.opts ? '—' : q.partial])} />
      <div style={{ height: 14 }} />
      <PaperPart p={GRAMMAR} />
      <RubricTable head={['משימה', 'נק׳', 'תשובות לפי סדר השאלות']} rows={t.grammar.map((x, i) => [`${i + 1}. ${x.title}`, sumPts(x.items), <ol key="a" style={{ margin: 0, paddingInlineStart: 18, listStyle: 'decimal', columns: x.cols }}>{x.items.map(it => <li key={it.q}>{it.a} ({it.pts})</li>)}</ol>])} />
      <div style={{ height: 14 }} />
      <PaperPart p={SPELLING} />
      <p style={{ margin: '0 0 12px' }}>מקריאים כל מילה פעמיים, ואפשר לומר איתה משפט קצר. נקודה לכל מילה שנכתבה נכון: <b>{t.dictation.join(', ')}</b>.</p>
      <PaperPart p={WRITING} />
      <RubricTable head={['מה בודקים', 'נק׳', 'ניקוד מלא', 'ניקוד חלקי']} rows={t.writing.rubric.map(r => [r.label, r.pts, r.full, r.partial])} />
      <p style={{ margin: '10px 0 0' }}>בחלקים א ו־ב לא מורידים נקודות על שגיאות כתיב. הכתיב נבדק רק בחלקים ג ו־ד.</p>
      <QrGap />
    </article>
  </>
}

const COLS = [...PARTS.map(p => `${p.label} /${p.pts}`), 'סך הכול /100', 'הצעד הבא']
const PaperClass = ({ L }) => [0, 1].map(p => <article key={p} className="buga-a4" style={{ alignItems: 'stretch', gap: 6 }} dir="rtl">
  <h2 style={{ margin: 0 }}>מיפוי כיתתי — שפה, אמצע שנה, כיתה {L}</h2>
  <p style={{ margin: 0, textAlign: 'center', fontSize: '11pt' }}>כיתה: ______ · תאריך: ____________ · מסמנים בצבע כל חלק שבו הושגו פחות ממחצית הנקודות</p>
  <table style={{ ...table, fontSize: '10pt', tableLayout: 'fixed' }}>
    <thead><tr><th style={{ ...cell, width: '24%' }}>שם</th>{COLS.map((h, i) => <th key={h} style={{ ...cell, padding: '3px 1px', width: i === COLS.length - 1 ? '22%' : undefined }}>{h}</th>)}</tr></thead>
    <tbody>{Array.from({ length: ROWS_PER_PAGE }, (_, i) => <tr key={i} style={{ height: 34 }}><td style={cell}>{p * ROWS_PER_PAGE + i + 1}.</td>{COLS.map(h => <td key={h} style={cell} />)}</tr>)}</tbody>
  </table>
</article>)

const PRINTS = { test: ['🖨️ הדפסת המבחן', PaperTest], rubric: ['📋 הדפסת המחוון', PaperRubric], table: ['🧭 טבלת מיפוי כיתתית', PaperClass] }

const faqFor = (t, L) => [
  { q: `מה כולל מבחן אמצע השנה בשפה לכיתה ${L}?`, a: `ארבעה חלקים, 100 נקודות: ${PARTS.map(p => `${p.label} (${p.pts})`).join(', ')}. בחלק הלשון: ${t.topics.join(', ')}.` },
  { q: 'כמה זמן נמשך המבחן?', a: 'כדאי לחלק אותו לשני שיעורים: בשיעור הראשון הבנת הנקרא, ובשיעור השני לשון, הכתבה והבעה בכתב. ילדים שזקוקים לכך יכולים לקבל עוד זמן.' },
  { q: 'איך בודקים את ההבעה בכתב?', a: 'לפי ארבעה דברים: תוכן (8 נקודות), מבנה, משפטים ומילים, כתיב ופיסוק (4 נקודות לכל אחד). במחוון כתוב מה נחשב ניקוד מלא ומה חלקי.' },
  { q: 'מה עושים עם טבלת המיפוי?', a: 'רושמים לכל תלמיד את הנקודות בכל חלק ומסמנים בצבע מה יצא נמוך. כך רואים מי יכול לתרגל יחד, ואיזה נושא כדאי ללמד שוב את כל הכיתה.' },
  { q: 'האם זה מבחן רשמי?', a: 'לא. זה מבחן לדוגמה שנכתב לאתר עוגה בוגה, ואינו מבחן של משרד החינוך. אם נושא מסוים עוד לא נלמד בכיתה, אפשר לדלג על המשימה ולחשב את הציון בלעדיה.' },
]

export default function LanguageTest({ g }) {
  const t = LANGUAGE_TESTS[g], L = GRADE[g], other = g === 3 ? 4 : 3, FAQ = faqFor(t, L)
  const [printing, setPrinting] = useState(null)
  const Sheet = printing && PRINTS[printing][1]
  const box = 'mt-6 rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-4 sm:p-6'
  const answer = 'mt-2 rounded-xl bg-emerald-50 p-3 text-base text-slate-900'
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title={`מבחן אמצע שנה בשפה לכיתה ${L} — עם מחוון`} description={`מבחן מחצית בשפה לכיתה ${L} להדפסה בחינם: הבנת הנקרא, לשון, הכתבה והבעה בכתב, 100 נקודות. עם מחוון, תשובות וטבלת מיפוי כיתתית.`} path={`/learn/reading/language-test-grade-${g}`} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הבנת הנקרא', href: '/learn/reading' }, { label: `כיתה ${L}`, href: `/learn/reading/grade-${g}` }, { label: 'מבחן אמצע שנה בשפה' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">📝 מבחן אמצע שנה בשפה לכיתה {L}</h1>
    <p className="mx-auto mb-2 mt-3 max-w-2xl text-center text-lg">מבדק אחד שבודק הבנת הנקרא, לשון, כתיב והבעה בכתב. מדפיסים את המבחן, את המחוון עם התשובות ואת טבלת המיפוי לכל הכיתה.</p>
    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">{Object.entries(PRINTS).map(([k, [label]], i) => <button key={k} type="button" onClick={() => setPrinting(k)}
      className={`min-h-[48px] rounded-2xl px-5 font-bold ${i ? 'border-2 border-emerald-700 bg-white text-emerald-900' : 'bg-emerald-700 text-white'}`}>{label}</button>)}</div>
    <p className="mt-4 text-center text-lg">{PARTS.map(p => `${p.label} ${p.pts}`).join(' · ')}</p>

    <section className={box}>
      <h2 className="text-center text-2xl font-black">{partTitle(READING)}</h2>
      <h3 className="mt-2 text-center text-3xl font-black" style={READ_FONT}>{t.text.emoji} {t.text.title}</h3>
      <div className="mt-4 rounded-2xl bg-white p-4 text-slate-900" style={{ ...READ_FONT, fontSize: '1.25rem', lineHeight: 1.75 }}>{t.text.paras.map(x => <p key={x} className="mb-3">{x}</p>)}</div>
      <ol className="mt-4 space-y-4">{t.text.q.map(q => <li key={q.q} className="mr-5 list-decimal text-lg">
        <p className="font-bold">{q.q} <span className="whitespace-nowrap text-sm font-normal">({q.pts} נקודות · {q.dim})</span></p>
        {q.opts && <ul className="mt-1 space-y-1">{q.opts.map((o, k) => <li key={o}>{LETTERS[k]}. {o}</li>)}</ul>}
        <details className={answer}><summary className="cursor-pointer font-bold">מחוון לשאלה</summary>
          {q.opts ? <p className="mt-2">התשובה הנכונה: {LETTERS[q.ans]}. {q.opts[q.ans]}</p> : <><p className="mt-2"><b>תשובה מלאה:</b> {q.full}</p><p className="mt-1"><b>תשובה חלקית:</b> {q.partial}</p></>}
        </details>
      </li>)}</ol>
    </section>

    <section className={box}>
      <h2 className="text-center text-2xl font-black">{partTitle(GRAMMAR)}</h2>
      {t.grammar.map((x, i) => <div key={x.title} className="mt-5 text-lg">
        <h3 className="text-xl font-black">{i + 1}. {x.title} <span className="text-sm font-normal">({sumPts(x.items)} נקודות)</span></h3>
        <p>{x.instruct}</p>
        <ul className={`mt-2 grid gap-2 ${x.cols === 2 ? 'sm:grid-cols-2' : ''}`}>{x.items.map(it => <li key={it.q} className="[overflow-wrap:anywhere]">{it.q}</li>)}</ul>
        <details className={answer}><summary className="cursor-pointer font-bold">תשובות</summary><ol className="mr-5 mt-2 list-decimal">{x.items.map(it => <li key={it.q}>{it.a}</li>)}</ol></details>
      </div>)}
    </section>

    <section className={`${box} text-lg`}>
      <h2 className="text-center text-2xl font-black">{partTitle(SPELLING)}</h2>
      <p className="mt-2">הכתבה של עשר מילים, נקודה לכל מילה. המילים לא מופיעות בשאר המבחן, כדי שאי אפשר יהיה להעתיק אותן.</p>
      <details className={answer}><summary className="cursor-pointer font-bold">המילים להכתבה</summary><p className="mt-2">{t.dictation.join(', ')}</p></details>
      <h2 className="mt-8 text-center text-2xl font-black">{partTitle(WRITING)}</h2>
      <p className="mt-2">{t.writing.task}</p>
      <details className={answer}><summary className="cursor-pointer font-bold">מחוון להבעה</summary><ul className="mt-2 space-y-2">{t.writing.rubric.map(r => <li key={r.label}><b>{r.label} ({r.pts}):</b> {r.full} <span>{r.partial}</span></li>)}</ul></details>
    </section>

    <section className="mt-8 rounded-3xl bg-emerald-50 p-5 text-lg text-slate-900">
      <h2 className="text-2xl font-black">מה עושים אחרי המבחן?</h2>
      <p className="mt-2">אם בחלק מסוים הושגו פחות ממחצית הנקודות, מתחילים ממנו:</p>
      <ul className="mt-3 space-y-2">{nextSteps(g).map(s => <li key={s.label}><b>{s.label}:</b> {s.doNext} <Link to={s.to} className="font-bold underline">{s.link}</Link></li>)}</ul>
    </section>

    <div className="mt-10"><SeoBody paragraphs={[
      `מבחן מחצית בשפה עוזר לראות באמצע השנה מה תלמידי כיתה ${L} כבר יודעים ומה כדאי לחזק עד סוף השנה. בגלל שהמבחן מחולק לארבעה חלקים, רואים גם איפה הקושי: תלמיד יכול להבין היטב את מה שקרא, ועדיין להזדקק לעזרה בכתיב או בבניית תשובה כתובה.`,
      `הקטע "${t.text.title}" נכתב במיוחד לאתר, כך שהתלמידים לא פגשו אותו בספר הלימוד. גם הורים יכולים להשתמש במבחן כתרגול בבית: פותרים חלק אחד ביום, ובודקים יחד לפי המחוון.`,
    ]} faq={FAQ} related={[{ label: `מבחן אמצע שנה בשפה לכיתה ${GRADE[other]}`, href: `/learn/reading/language-test-grade-${other}` }, { label: `מבחן בהבנת הנקרא לכיתה ${L} עם מחוון`, href: `/learn/reading/test-grade-${g}` }, { label: `מבחן לשון לכיתה ${L}`, href: `/learn/lashon/grade-${g}/exam` }]} /></div>

    {Sheet && <PrintPreview title={`מבחן אמצע שנה בשפה — כיתה ${L}`} onClose={() => setPrinting(null)}><Sheet t={t} L={L} /></PrintPreview>}
  </div>
}
