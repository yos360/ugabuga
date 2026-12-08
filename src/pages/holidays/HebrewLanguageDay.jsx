import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { Sheet, T, Choice } from '../../components/printables/PrintableShell'
import {
  HLD_PATH as PATH, HLD_DATE, BEN_YEHUDA, QUIZ, SWAPS, COMPOUNDS, ROOTS, GRADE_FILTERS, ACTIVITIES, HLD_FAQ as FAQ,
} from '../../data/hebrewLanguageDay'

// /holidays/hebrew-language-day: Hebrew Language Day (21 Tevet) in class. A short story about
// Ben-Yehuda, an on-screen quiz, six activities and three A4 printables with an answer key.

const INK = '#1f2937', BLUE = '#1d4ed8', LINE = '#9ca3af'
const Lines = ({ x1, x2, y, n = 1, gap = 9 }) => Array.from({ length: n }, (_, i) =>
  <path key={i} d={`M${x1} ${y + i * gap} H${x2}`} stroke={LINE} strokeWidth="0.35" />)

// Fixed shuffle so the printed sheet and the key always agree.
const ORDER = [3, 7, 0, 10, 5, 1, 9, 4, 11, 2, 8, 6]

function SwapSheet({ answers }) {
  return <Sheet label="מילה עברית במקום מילה לועזית">
    <T x="100" y="16" size="10" weight="800" fill={INK}>מילה עברית במקום מילה לועזית</T>
    <T x="100" y="26" size="4.6" fill="#555">מותחים קו מכל מילה לועזית אל המילה העברית שמתאימה לה.</T>
    <T x="160" y="38" size="5.4" weight="800" fill={BLUE}>לועזית</T>
    <T x="40" y="38" size="5.4" weight="800" fill={BLUE}>עברית</T>
    {SWAPS.map((s, i) => <g key={s.foreign}>
      <rect x="132" y={44 + i * 17} width="56" height="12" rx="6" fill="#eef2ff" stroke={BLUE} strokeWidth="0.5" />
      <T x="160" y={52 + i * 17} size="5.4" weight="700">{s.foreign}</T>
      <circle cx="129" cy={50 + i * 17} r="1.4" fill={INK} />
    </g>)}
    {ORDER.map((j, i) => <g key={SWAPS[j].hebrew}>
      <rect x="12" y={44 + i * 17} width="56" height="12" rx="6" fill="#ecfdf5" stroke="#047857" strokeWidth="0.5" />
      <T x="40" y={52 + i * 17} size="5.4" weight="700">{SWAPS[j].hebrew}</T>
      <circle cx="71" cy={50 + i * 17} r="1.4" fill={INK} />
    </g>)}
    {answers && SWAPS.map((s, i) => <path key={s.foreign} d={`M129 ${50 + i * 17} L71 ${50 + ORDER.indexOf(i) * 17}`} stroke="#dc2626" strokeWidth="0.5" />)}
    <T x="190" y="257" size="4.8" weight="700" anchor="start">עוד מילה לועזית שאני אומר/ת: __________ ובעברית: __________</T>
    <T x="100" y="266" size="4" fill="#777">עוגה בוגה · יום השפה העברית{answers ? ' · דף תשובות' : ''}</T>
  </Sheet>
}

function CompoundSheet({ answers }) {
  return <Sheet label="בונים מילים חדשות">
    <T x="100" y="16" size="10" weight="800" fill={INK}>בונים מילים חדשות</T>
    <T x="100" y="26" size="4.6" fill="#555">בעברית מדביקים לפעמים שתי מילים ויוצרים מילה חדשה. כותבים את המילה שנוצרה.</T>
    {COMPOUNDS.map((c, i) => <g key={c.word}>
      <rect x="10" y={34 + i * 27} width="180" height="23" rx="5" fill={i % 2 ? '#fff' : '#fffbeb'} stroke="#d97706" strokeWidth="0.4" />
      <T x="183" y={46 + i * 27} size="6.4" weight="800" anchor="start">{`${c.parts[0]}  +  ${c.parts[1]}  =`}</T>
      {answers ? <T x="70" y={46 + i * 27} size="6.4" weight="800" fill="#dc2626">{c.word}</T> : <Lines x1={30} x2={110} y={47 + i * 27} />}
      <T x="183" y={53.5 + i * 27} size="3.8" fill="#666" anchor="start">{`רמז: ${c.meaning}`}</T>
    </g>)}
    <T x="100" y="206" size="6.4" weight="800" fill={BLUE}>עכשיו אני: מדביק/ה שתי מילים משלי</T>
    <T x="183" y="222" size="6" anchor="start">______________ + ______________ = ______________</T>
    <T x="183" y="236" size="5" anchor="start">המילה שלי אומרת:</T>
    <Lines x1={15} x2={140} y={237} />
    <Lines x1={15} x2={183} y={248} />
    <T x="100" y="266" size="4" fill="#777">עוגה בוגה · יום השפה העברית{answers ? ' · דף תשובות' : ''}</T>
  </Sheet>
}

function WordCardSheet() {
  const card = y => <g transform={`translate(5 ${y})`}>
    <rect x="0" y="0" width="190" height="127" rx="6" fill="#f0f9ff" stroke={BLUE} strokeWidth="0.8" />
    <rect x="3" y="3" width="184" height="121" rx="4" fill="none" stroke={BLUE} strokeWidth="0.3" strokeDasharray="2 1.4" />
    <T x="95" y="16" size="10" weight="800" fill={BLUE}>💡 המילה שלי</T>
    <T x="95" y="25" size="4.2" fill="#555">ממציאים מילה עברית חדשה, כמו שעשה אליעזר בן־יהודה</T>
    <T x="180" y="38" size="5.4" anchor="start">המילה: ____________________</T>
    <T x="180" y="50" size="5.4" anchor="start">מה היא אומרת: _______________________________</T>
    <T x="180" y="62" size="5.4" anchor="start">ממה בניתי אותה (שורש או שתי מילים): ______________</T>
    <rect x="10" y="70" width="170" height="48" rx="4" fill="#fff" stroke={LINE} strokeWidth="0.4" />
    <T x="95" y="96" size="4.6" fill="#b0b7c3">ציור של המילה</T>
  </g>
  return <Sheet label="כרטיס המילה שלי, שני כרטיסים בדף">
    {card(5)}{card(138)}
    <path d="M2 135 H198" stroke="#888" strokeWidth="0.3" strokeDasharray="2.5 2" />
  </Sheet>
}

const SHEET_LIST = [
  { id: 'swap', label: '🔁 עברית במקום לועזית', print: 'מילה עברית במקום מילה לועזית' },
  { id: 'compound', label: '🧩 בונים מילים', print: 'בונים מילים חדשות' },
  { id: 'card', label: '💡 המילה שלי', print: 'כרטיס המילה שלי' },
]

function Quiz() {
  const [i, setI] = useState(0), [picked, setPicked] = useState(null), [score, setScore] = useState(0)
  if (i >= QUIZ.length) return <div className="rounded-3xl border-2 border-[var(--border)] bg-white p-6 text-center">
    <p className="mb-3 text-3xl font-black">{score} מתוך {QUIZ.length} 🎉</p>
    <button type="button" onClick={() => { setI(0); setPicked(null); setScore(0) }} className="min-h-[48px] rounded-2xl bg-blue-700 px-6 text-lg font-bold text-white">משחקים שוב</button>
  </div>
  const item = QUIZ[i]
  const choose = k => { if (picked !== null) return; setPicked(k); if (k === item.answer) setScore(s => s + 1) }
  return <div className="rounded-3xl border-2 border-[var(--border)] bg-white p-5 sm:p-6">
    <p className="mb-1 text-sm font-bold text-[var(--muted-foreground)]">שאלה {i + 1} מתוך {QUIZ.length} · נקודות: {score}</p>
    <p className="mb-4 text-2xl font-bold">{item.q}</p>
    <div className="grid gap-2 sm:grid-cols-3">{item.options.map((o, k) => {
      const tone = picked === null ? 'border-[var(--border)] bg-white' : k === item.answer ? 'border-green-700 bg-green-100' : k === picked ? 'border-rose-700 bg-rose-100' : 'border-[var(--border)] bg-white opacity-60'
      return <button key={o} type="button" onClick={() => choose(k)} className={`min-h-[56px] rounded-2xl border-2 px-3 text-lg font-bold ${tone}`}>{o}</button>
    })}</div>
    {picked !== null && <div className="mt-4 flex flex-wrap items-center justify-between gap-3" role="status">
      <p className="text-xl font-bold">{picked === item.answer ? '✅ נכון!' : `❌ התשובה: ${item.options[item.answer]}`}</p>
      <button type="button" onClick={() => { setI(i + 1); setPicked(null) }} className="min-h-[48px] rounded-2xl bg-blue-700 px-6 text-lg font-bold text-white">{i + 1 < QUIZ.length ? 'לשאלה הבאה ←' : 'לתוצאה ←'}</button>
    </div>}
  </div>
}

function Tag({ children }) {
  return <span className="rounded-full bg-blue-100 px-3 py-0.5 text-sm font-bold">{children}</span>
}

export default function HebrewLanguageDay() {
  const [grade, setGrade] = useState('all'), [sheet, setSheet] = useState('swap')
  const [print, setPrint] = useState(null) // null | 'one' | 'all' | 'key'
  const nodes = { swap: <SwapSheet />, compound: <CompoundSheet />, card: <WordCardSheet /> }
  const shown = ACTIVITIES.filter(a => grade === 'all' || a.grades.includes(grade))
  const labels = { ab: 'א׳–ב׳', cd: 'ג׳–ד׳', ef: 'ה׳–ו׳' }
  const chip = on => `min-h-[44px] rounded-full border-2 px-4 font-bold ${on ? 'border-slate-800 bg-blue-200' : 'border-[var(--border)] bg-white'}`
  const pages = print === 'key' ? [{ id: 'k1', node: <SwapSheet answers /> }, { id: 'k2', node: <CompoundSheet answers /> }]
    : (print === 'all' ? SHEET_LIST : SHEET_LIST.filter(s => s.id === sheet)).map(s => ({ id: s.id, node: nodes[s.id] }))
  const printTitle = print === 'key' ? 'יום השפה העברית: דף תשובות' : print === 'all' ? 'יום השפה העברית: שלושה דפים' : SHEET_LIST.find(s => s.id === sheet).print
  return <div className="mx-auto max-w-5xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="יום השפה העברית — פעילויות לכיתה, חידון ודפי עבודה להדפסה" description="יום השפה העברית (כ״א בטבת, 31.12.2026): הסיפור של אליעזר בן־יהודה לילדים, חידון על המקרן, 6 פעילויות לכיתות א׳–ו׳ ודפי עבודה — מילה עברית במקום לועזית, בונים מילים וכרטיס ״המילה שלי״. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חגים', href: '/holidays' }, { label: 'יום השפה העברית' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🔤 יום השפה העברית בכיתה</h1>
    <p className="mx-auto mb-4 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">סיפור, חידון, משחקי מילים ודפים להדפסה ליום ההולדת של אליעזר בן־יהודה.</p>
    <p className="mx-auto mb-8 max-w-xl rounded-2xl border-2 border-[var(--border)] bg-blue-50 p-3 text-center text-lg"><b>📅 יום השפה העברית השנה:</b> {HLD_DATE.hebrew}, {HLD_DATE.gregorian}</p>

    <section className="mb-10 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5" aria-labelledby="story-h">
      <h2 id="story-h" className="mb-3 text-2xl font-bold sm:text-3xl">📖 הסיפור של אליעזר בן־יהודה, לילדים</h2>
      <div className="space-y-3 text-lg leading-relaxed sm:text-xl">{BEN_YEHUDA.map(p => <p key={p}>{p}</p>)}</div>
    </section>

    <section className="mb-10" aria-labelledby="quiz-h">
      <h2 id="quiz-h" className="mb-2 text-2xl font-bold sm:text-3xl">🏆 חידון יום השפה העברית</h2>
      <p className="mb-4 text-lg">עשר שאלות קצרות. מתאים למקרן בכיתה, בשתי קבוצות.</p>
      <Quiz />
    </section>

    <section className="mb-10" aria-labelledby="words-h">
      <h2 id="words-h" className="mb-2 text-2xl font-bold sm:text-3xl">🌱 איך נולדות מילים בעברית</h2>
      <p className="mb-4 text-lg leading-relaxed">רוב המילים החדשות נבנות משורש עברי ומשקל, כמו שבן־יהודה עשה. יש גם מילים שנוצרו מהדבקה של שתי מילים.</p>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">{ROOTS.map(r => <div key={r.root} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4">
        <h3 className="mb-1 text-xl font-bold">השורש {r.root}</h3>
        <p className="text-xl">{r.words.join(' · ')}</p>
      </div>)}</div>
      <ul className="grid gap-2 sm:grid-cols-3">{COMPOUNDS.map(c => <li key={c.word} className="rounded-2xl border-2 border-[var(--border)] bg-amber-50 p-3 text-lg"><b>{c.word}</b> = {c.parts.join(' + ')}</li>)}</ul>
    </section>

    <section className="mb-10" aria-labelledby="acts-h">
      <h2 id="acts-h" className="mb-3 text-2xl font-bold sm:text-3xl">🎨 שש פעילויות ליום השפה העברית</h2>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="סינון לפי כיתה">
        {GRADE_FILTERS.map(f => <button key={f.id} type="button" aria-pressed={grade === f.id} onClick={() => setGrade(f.id)} className={chip(grade === f.id)}>{f.label}</button>)}
      </div>
      <ul className="space-y-4">{shown.map(a => <li key={a.id} className="rounded-3xl border-2 border-[var(--border)] bg-white p-4 sm:p-5">
        <h3 className="mb-2 text-xl font-black sm:text-2xl"><span aria-hidden="true">{a.emoji} </span>{ACTIVITIES.indexOf(a) + 1}. {a.title}</h3>
        <p className="mb-3 flex flex-wrap gap-2"><Tag>⏱️ {a.time}</Tag>{a.grades.map(g => <Tag key={g}>{labels[g]}</Tag>)}</p>
        <p className="mb-2 text-base"><b>מה צריך:</b> {a.materials}</p>
        <ol className="list-decimal space-y-1.5 pr-6 text-lg leading-relaxed">{a.steps.map(s => <li key={s}>{s}</li>)}</ol>
      </li>)}</ul>
    </section>

    <section className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-blue-50 p-5" aria-labelledby="print-h">
      <h2 id="print-h" className="mb-1 text-2xl font-bold sm:text-3xl">🖨️ דפי עבודה להדפסה</h2>
      <p className="mb-4 text-lg">שלושה דפים בגודל A4, ודף תשובות למורה.</p>
      <div className="mb-4"><Choice label="בחירת דף" value={sheet} onChange={setSheet} options={SHEET_LIST.map(s => [s.id, s.label])} /></div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-4">
          {sheet === 'swap' && <p className="rounded-xl bg-white p-3 text-base">12 מילים לועזיות שילדים אומרים כל יום, ומולן המילים העבריות בסדר מעורבב. מתאים מכיתה ב׳; בכיתה א׳ קוראים יחד.</p>}
          {sheet === 'compound' && <p className="rounded-xl bg-white p-3 text-base">שש מילים שנוצרו מהדבקה של שתי מילים (רמזור, קולנוע, שמרטף…), ובסוף מקום להמציא מילה משלכם. מתאים מכיתה ג׳.</p>}
          {sheet === 'card' && <p className="rounded-xl bg-white p-3 text-base">שני כרטיסים בדף: ממציאים מילה, מסבירים ממה היא בנויה ומציירים. אפשר לתלות את כל הכרטיסים על לוח "המילון של הכיתה".</p>}
          <div className="flex flex-wrap justify-center gap-3">
            <button data-print-main type="button" onClick={() => setPrint('one')} className="min-h-[52px] rounded-2xl bg-blue-700 px-6 text-xl font-bold text-white">🖨️ הדפסת הדף הזה</button>
            <button type="button" onClick={() => setPrint('all')} className="min-h-[52px] rounded-2xl border-2 border-[var(--border)] bg-white px-6 text-lg font-bold">כל שלושת הדפים</button>
            <button type="button" onClick={() => setPrint('key')} className="min-h-[52px] rounded-2xl border-2 border-[var(--border)] bg-white px-6 text-lg font-bold">דף תשובות</button>
          </div>
        </div>
        <button type="button" onClick={() => setPrint('one')} aria-label="הדפסת הדף שנבחר" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{nodes[sheet]}</button>
      </div>
    </section>

    {print && <PrintPreview title={printTitle} onClose={() => setPrint(null)}>
      {pages.map(p => <article key={p.id} className="buga-a4"><div className="print-art">{p.node}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>)}
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד בנושא: <Link className="font-bold underline" to="/learn/gifted-test/hebrew-language">שאלות לשון ועברית</Link> · <Link className="font-bold underline" to="/classroom">כלים למורים</Link> · <Link className="font-bold underline" to="/holidays">כל החגים</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'יום השפה העברית מצוין בכ״א בטבת, יום ההולדת של אליעזר בן־יהודה, שפעל להחזיר את העברית להיות שפה מדוברת. בבתי הספר זו הזדמנות לשחק במילים, להכיר את הסיפור של תחיית השפה ולגלות איך נולדות מילים חדשות.',
      'הדף מתאים למורות ולמורים בכיתות א׳–ו׳: סיפור קצר לקריאה בקול, חידון של עשר שאלות על המקרן, הסבר על שורשים ומילות הלחם, שש פעילויות לפי כיתה ושלושה דפי עבודה להדפסה עם דף תשובות.',
    ]} faq={FAQ} related={[{ label: 'חגים', href: '/holidays' }, { label: 'מורים וגננות', href: '/classroom' }, { label: 'שאלות לשון ועברית', href: '/learn/gifted-test/hebrew-language' }, { label: 'יום המשפחה', href: '/holidays/family-day' }]} /></div>
  </div>
}
