import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { isLocalHost } from '../../utils/liveActivity'
import { buildTest, scoreTest, iqTitle, randomNick, nickText, clock, TEST_SECONDS, KIND_NAMES } from '../../utils/iqTest'

// The hard IQ test (/iq-test): 30 generated questions, 20 minutes, a score of 60–160 and a leaderboard
// (owner's request, 1.12.2026: very hard, with scores, so people want to beat whoever came before them).
// Nicknames on the board are drawn, never typed. A local build never writes to the live database.
const DB = import.meta.env?.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = import.meta.env?.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
const call = (fn, body) => fetch(`${DB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => (r.ok ? r.json() : null)).catch(() => null)
const STORE = 'buga-iq'
const readStore = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {} } catch { return {} } }
const writeStore = patch => { try { localStorage.setItem(STORE, JSON.stringify({ ...readStore(), ...patch })) } catch { /* private mode */ } }
const local = () => typeof location !== 'undefined' && isLocalHost(location.hostname)

const INK = '#0f172a'
const FILLS = ['#ffffff', '#94a3b8', INK]
function Shape({ cell, px = 76 }) {
  const { shape, fill, count, size } = cell
  const r = [20, 14, 9.5][count - 1] * [0.6, 0.8, 1][size], gap = [0, 30, 24][count - 1]
  const one = (cx, i) => {
    const p = { fill: FILLS[fill], stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }
    if (shape === 0) return <circle key={i} cx={cx} cy={40} r={r} {...p} />
    if (shape === 1) return <rect key={i} x={cx - r} y={40 - r} width={2 * r} height={2 * r} {...p} />
    if (shape === 2) return <polygon key={i} points={`${cx},${40 - r} ${cx + r},${40 + r} ${cx - r},${40 + r}`} {...p} />
    if (shape === 3) return <polygon key={i} points={`${cx},${40 - r} ${cx + r},40 ${cx},${40 + r} ${cx - r},40`} {...p} />
    const t = r / 3
    return <polygon key={i} points={`${cx - t},${40 - r} ${cx + t},${40 - r} ${cx + t},${40 - t} ${cx + r},${40 - t} ${cx + r},${40 + t} ${cx + t},${40 + t} ${cx + t},${40 + r} ${cx - t},${40 + r} ${cx - t},${40 + t} ${cx - r},${40 + t} ${cx - r},${40 - t} ${cx - t},${40 - t}`} {...p} />
  }
  return <svg viewBox="0 0 80 80" width={px} height={px} aria-hidden="true">{Array.from({ length: count }, (_, i) => one(40 + (i - (count - 1) / 2) * gap, i))}</svg>
}
function Board({ cells, side, px = 76 }) {
  const u = 72 / side
  return <svg viewBox="0 0 80 80" width={px} height={px} aria-hidden="true">
    {cells.map((on, i) => <rect key={i} x={4 + (i % side) * u} y={4 + Math.floor(i / side) * u} width={u} height={u} fill={on ? INK : '#ffffff'} stroke="#94a3b8" strokeWidth="1" />)}
    <rect x="4" y="4" width="72" height="72" fill="none" stroke={INK} strokeWidth="2.5" />
  </svg>
}
const bits = (value, side) => Array.from({ length: side * side }, (_, i) => (value >> i) & 1)
const Missing = ({ px = 76 }) => <span className="flex items-center justify-center rounded-xl border-2 border-dashed border-slate-500 bg-amber-50 text-4xl font-black text-slate-700" style={{ width: px, height: px }}>?</span>
const Box = ({ children }) => <span className="flex min-w-12 items-center justify-center rounded-xl border-2 border-slate-800 bg-white px-3 py-2 text-2xl font-black text-slate-900">{children}</span>

function Stem({ q }) {
  const d = q.data
  if (q.kind === 'series') return <p dir="ltr" className="flex flex-wrap justify-center gap-2">{d.terms.map((t, i) => <Box key={i}>{t}</Box>)}<Box>?</Box></p>
  if (q.kind === 'letters') return <p className="flex flex-wrap justify-center gap-2">{d.terms.map((t, i) => <Box key={i}>{t}</Box>)}<Box>?</Box></p>
  if (q.kind === 'matrix') return <div dir="ltr" className="mx-auto grid w-fit grid-cols-3 gap-1 rounded-2xl border-2 border-slate-800 bg-white p-2">{d.cells.map((c, i) => <span key={i} className="rounded-lg border border-slate-300"><Shape cell={c} /></span>)}<Missing /></div>
  if (q.kind === 'grid') return <div dir="ltr" className="mx-auto w-fit space-y-2">{d.rows.map((row, r) => <p key={r} className="flex items-center gap-2 text-2xl font-black text-slate-700">
    <Board cells={bits(row[0], d.side)} side={d.side} px={68} /><span>+</span><Board cells={bits(row[1], d.side)} side={d.side} px={68} /><span>=</span>{row.length > 2 ? <Board cells={bits(row[2], d.side)} side={d.side} px={68} /> : <Missing px={68} />}
  </p>)}</div>
  if (q.kind === 'rotation') return <div className="text-center"><p className="mb-1 font-bold text-slate-700">הצורה המקורית</p><span className="inline-block"><Board cells={d.grid} side={d.side} px={120} /></span></div>
  if (q.kind === 'order') return <ul className="mx-auto w-fit space-y-1 text-right text-xl font-bold text-slate-900">{d.facts.map(f => <li key={f}>• {f}</li>)}</ul>
  return <div dir="ltr" className="mx-auto w-fit space-y-1 text-center text-2xl font-black text-slate-900">
    {d.examples.map(([show, out]) => <p key={show}>{show} {d.arrow ? '→' : '='} {out}</p>)}
    <p className="rounded-xl bg-amber-100 px-3 py-1">{d.ask} {d.arrow ? '→' : '='} ?</p>
  </div>
}
function Option({ q, value }) {
  if (q.kind === 'matrix') return <Shape cell={value} px={70} />
  if (q.kind === 'grid') return <Board cells={bits(value, q.data.side)} side={q.data.side} px={70} />
  if (q.kind === 'rotation') return <Board cells={value} side={q.data.side} px={78} />
  return <span className="px-3 text-2xl font-black">{value}</span>
}

// After the test: every question again, with the visitor's answer, the right one and why.
function Review({ questions, answers }) {
  return <section className="mx-auto mt-8 max-w-xl" aria-labelledby="iq-review-h">
    <h2 id="iq-review-h" className="mb-1 text-center text-2xl font-black">📖 התשובות וההסברים</h2>
    <p className="mb-3 text-center text-[var(--muted-foreground)]">השאלות שטעיתם בהן פתוחות, עם התשובה הנכונה וההסבר. שאלות שצדקתם בהן נפתחות בלחיצה.</p>
    <div className="space-y-2">{questions.map((q, i) => {
      const mine = answers[i], ok = mine === q.answer
      return <details key={i} open={!ok} className="rounded-2xl border-2 border-slate-800 bg-white p-3 text-slate-900">
        <summary className="cursor-pointer font-black">{ok ? '✅' : mine === null ? '⏭️' : '❌'} שאלה {i + 1} · {KIND_NAMES[q.kind]} · {'★'.repeat(q.level)}</summary>
        <p className="mb-3 mt-3 text-center font-bold">{q.prompt}</p>
        <Stem q={q} />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 font-bold">
          <span className="flex items-center gap-2">התשובה הנכונה: <span className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-green-700 bg-green-50 p-1"><Option q={q} value={q.options[q.answer]} /></span></span>
          {!ok && <span className="flex items-center gap-2">{mine === null ? 'דילגתם על השאלה' : <>עניתם: <span className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-red-600 bg-red-50 p-1"><Option q={q} value={q.options[mine]} /></span></>}</span>}
        </div>
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-right"><b>ההסבר:</b> {q.why}</p>
      </details>
    })}</div>
  </section>
}

function Leaderboard({ me, refresh }) {
  const [days, setDays] = useState(0)
  const [data, setData] = useState(null)
  useEffect(() => {
    if (local()) return
    let on = true
    call('iq_board', { p_days: days, p_visitor: me || null }).then(d => { if (on) setData(d || { top: [], total: 0 }) })
    return () => { on = false }
  }, [days, me, refresh])
  return <section className="mx-auto mt-8 max-w-xl rounded-3xl border-2 border-slate-800 bg-white p-4 text-slate-900" aria-labelledby="iq-board-h">
    <h2 id="iq-board-h" className="text-center text-2xl font-black">🏆 לוח השיאים</h2>
    <p className="mt-2 flex justify-center gap-2">{[[1, 'היום'], [7, 'השבוע'], [0, 'כל הזמנים']].map(([d, label]) => <button key={d} type="button" onClick={() => { setData(null); setDays(d) }} aria-pressed={days === d} className={`rounded-full border-2 border-slate-800 px-4 py-1 font-bold ${days === d ? 'bg-slate-900 text-white' : 'bg-white'}`}>{label}</button>)}</p>
    {local() ? <p className="mt-4 text-center text-slate-600">לוח השיאים נטען רק באתר החי.</p>
      : !data ? <p className="mt-4 text-center text-slate-600">טוען…</p>
      : data.top.length === 0 ? <p className="mt-4 text-center text-lg font-bold">עדיין אין כאן אף אחד. המקום הראשון מחכה לכם.</p>
      : <>
        <ol className="mt-4 space-y-1">{data.top.map(r => <li key={r.pos} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${r.me ? 'bg-amber-200 font-black' : r.pos <= 3 ? 'bg-amber-50' : 'bg-slate-50'}`}>
          <span className="w-8 text-center text-lg font-black">{['🥇', '🥈', '🥉'][r.pos - 1] || r.pos}</span>
          <span className="flex-1 font-bold">{r.nick}{r.me ? ' (אתם)' : ''}</span>
          <span className="text-sm text-slate-600" dir="ltr">{clock(r.seconds)}</span>
          <span className="w-12 text-left text-xl font-black">{r.score}</span>
        </li>)}</ol>
        {data.me && data.me.pos > 20 && <p className="mt-2 rounded-xl bg-amber-200 px-3 py-2 text-center font-black">המקום שלכם: {data.me.pos} מתוך {data.total} · ציון {data.me.score}</p>}
        <p className="mt-3 text-center text-sm text-slate-600">{data.total} נבחנים בלוח · בשוויון ציונים מנצח מי שסיים מהר יותר</p>
      </>}
  </section>
}

const FAQ = [
  { q: 'כמה שאלות יש במבחן וכמה זמן הוא נמשך?', a: '30 שאלות ב־20 דקות. עשר הראשונות קלות, עשר האמצעיות בינוניות ועשר האחרונות קשות מאוד: סדרות מספרים, מטריצות צורות, לוגיקה של לוחות, סיבוב צורות בדמיון, הסקה, פעולות סודיות וסדרות אותיות.' },
  { q: 'איך מחושב הציון?', a: 'שאלה קשה שווה יותר משאלה קלה. הציון נע בין 60 ל־160: מי שלא ענה נכון על אף שאלה מקבל 60, ומי שפתר את כל 30 השאלות מקבל 160. בשוויון ציונים מנצח מי שסיים מהר יותר.' },
  { q: 'האם זה מבחן IQ רשמי?', a: 'לא. זה מבחן חשיבה בסגנון מבחני IQ, להנאה ולאתגר. הציון אינו אבחון מקצועי ואינו מחליף מבחן שמעביר פסיכולוג. מבחן IQ רשמי נעשה רק אצל איש מקצוע.' },
  { q: 'איך נכנסים ללוח השיאים?', a: 'בסוף המבחן מקבלים כינוי מוגרל (למשל "ינשוף חכם 42") ולוחצים על "הכניסו אותי ללוח". לא מקלידים שם ולא נשמר שום פרט אישי. יש לוח יומי, לוח שבועי ולוח של כל הזמנים.' },
  { q: 'האם רואים את התשובות הנכונות?', a: 'כן. בסוף המבחן, מתחת לציון, מופיע החלק "התשובות וההסברים": לכל שאלה רואים מה עניתם, מה התשובה הנכונה ומה הכלל שמאחוריה.' },
  { q: 'אפשר לעשות את המבחן שוב?', a: 'כן, כמה פעמים שרוצים. בכל פעם נוצר מבחן חדש עם שאלות אחרות, ובלוח נשמרת התוצאה הטובה ביותר שלכם.' },
  { q: 'לאיזה גיל המבחן מתאים?', a: 'המבחן קשה ומיועד בעיקר לנוער ולמבוגרים. ילדים מכיתה ה׳ ומעלה יכולים לנסות, אבל רוב השאלות האחרונות קשות גם למבוגרים.' },
]

export default function IqTest() {
  const [phase, setPhase] = useState('intro')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState([])
  const [at, setAt] = useState(0)
  const [left, setLeft] = useState(TEST_SECONDS)
  const [result, setResult] = useState(null)
  const [nick, setNick] = useState(() => randomNick())
  const [saved, setSaved] = useState(null)
  const [refresh, setRefresh] = useState(0)
  const [me, setMe] = useState(null)
  const [best, setBest] = useState(null)
  const started = useRef(0)
  const top = useRef(null)

  useEffect(() => { const s = readStore(); if (s.id) setMe(s.id); if (s.best) setBest(s.best); if (s.nick) setNick(s.nick) }, [])

  const finish = given => {
    const seconds = Math.max(1, Math.min(TEST_SECONDS, Math.round((Date.now() - started.current) / 1000)))
    const r = { ...scoreTest(questions, given), seconds }
    setResult(r); setPhase('done'); setSaved(null)
    const old = readStore().best
    if (!old || r.iq > old.iq || (r.iq === old.iq && r.seconds < old.seconds)) { writeStore({ best: { iq: r.iq, seconds: r.seconds } }); setBest({ iq: r.iq, seconds: r.seconds }) }
    try { window.gtag?.('event', 'iq_test_done', { score: r.iq, correct: r.correct }) } catch { /* ignore */ }
  }
  const finishRef = useRef(finish)
  useEffect(() => { finishRef.current = finish })
  const answersRef = useRef(answers)
  useEffect(() => { answersRef.current = answers }, [answers])

  useEffect(() => {
    if (phase !== 'run') return
    const t = setInterval(() => {
      const rest = TEST_SECONDS - Math.round((Date.now() - started.current) / 1000)
      setLeft(Math.max(0, rest))
      if (rest <= 0) finishRef.current(answersRef.current)
    }, 500)
    return () => clearInterval(t)
  }, [phase])

  const start = () => {
    const qs = buildTest(`${Date.now()}-${Math.random()}`)
    setQuestions(qs); setAnswers(qs.map(() => null)); setAt(0); setLeft(TEST_SECONDS); setResult(null)
    started.current = Date.now(); setPhase('run')
    top.current?.scrollIntoView({ block: 'start' })
  }
  const answer = choice => {
    const next = answers.map((a, i) => (i === at ? choice : a))
    setAnswers(next)
    if (at + 1 >= questions.length) finish(next); else setAt(at + 1)
  }
  const save = () => {
    if (!result || saved) return
    let id = readStore().id
    if (!id) { id = crypto.randomUUID(); writeStore({ id }) }
    writeStore({ nick }); setMe(id); setSaved('saving')
    if (local()) { setSaved({ me: { pos: 1, score: result.iq }, total: 1 }); return }
    call('iq_submit', { p_a: nick.a, p_b: nick.b, p_n: nick.n, p_points: result.points, p_correct: result.correct, p_seconds: result.seconds, p_visitor: id })
      .then(d => { setSaved(d || 'error'); setRefresh(x => x + 1) })
  }

  const q = questions[at]
  const share = result ? `https://wa.me/?text=${encodeURIComponent(`קיבלתי ${result.iq} במבחן ה־IQ הקשה של עוגה בוגה 🧠\nמצליחים לעקוף אותי?\nhttps://ugabuga.co.il/iq-test?utm_source=whatsapp&utm_medium=share&utm_campaign=iq-test`)}` : ''

  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl" ref={top}>
    <SEO title="מבחן IQ חינם בעברית — מבחן איי קיו קשה עם ציון ולוח שיאים" description="מבחן IQ קשה במיוחד, בחינם ובעברית: 30 שאלות חשיבה ב־20 דקות, ציון מ־60 עד 160 ולוח שיאים יומי, שבועי וכללי. בכל ניסיון מבחן חדש. בלי הרשמה." path="/iq-test" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקי חשיבה', href: '/online-games' }, { label: 'מבחן IQ' }]} />

    {phase === 'intro' && <>
      <h1 className="mb-2 text-center text-4xl font-black">🧠 מבחן IQ קשה במיוחד</h1>
      <p className="mb-6 text-center text-lg text-[var(--muted-foreground)]">30 שאלות. 20 דקות. רוב האנשים לא עוברים את 110. ואתם?</p>
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-5 text-slate-900 sketch-shadow">
        <ul className="space-y-2 text-lg font-bold">
          <li>⏱️ 20 דקות לכל המבחן, השעון לא עוצר</li>
          <li>📈 10 שאלות קלות, 10 בינוניות ו־10 שרק מעטים פותרים</li>
          <li>🎯 ציון מ־60 עד 160, שאלה קשה שווה יותר</li>
          <li>↩️ אין חזרה אחורה. אפשר לדלג, אבל דילוג הוא טעות</li>
          <li>🏆 בסוף נכנסים ללוח השיאים עם כינוי מוגרל</li>
        </ul>
        {best && <p className="mt-4 rounded-xl bg-white px-3 py-2 text-center font-black">השיא שלכם: {best.iq} · {clock(best.seconds)}. מוכנים לשבור אותו?</p>}
        <button type="button" onClick={start} className="mt-5 w-full rounded-2xl border-2 border-slate-800 bg-slate-900 px-6 py-4 text-2xl font-black text-white">מתחילים את המבחן ←</button>
        <p className="mt-3 text-center text-sm text-slate-700">מבחן חשיבה להנאה ולאתגר. הציון אינו אבחון מקצועי.</p>
      </div>
      <Leaderboard me={me} refresh={refresh} />
    </>}

    {phase === 'run' && q && <div aria-live="polite">
      <div className="mb-3 flex items-center justify-between gap-3 text-lg font-black">
        <span>שאלה {at + 1} מתוך {questions.length}</span>
        <span aria-label={`רמת קושי ${q.level} מתוך 5`}>{'★'.repeat(q.level)}<span className="text-slate-300">{'★'.repeat(5 - q.level)}</span></span>
        <span dir="ltr" className={`rounded-xl border-2 border-slate-800 px-3 py-1 ${left <= 60 ? 'bg-red-600 text-white' : 'bg-white text-slate-900'}`}>{clock(left)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-slate-900" style={{ width: `${(at / questions.length) * 100}%` }} /></div>
      <div className="mt-4 rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-4 text-slate-900 sketch-shadow">
        <p className="mb-1 text-center text-sm font-bold text-slate-600">{KIND_NAMES[q.kind]}</p>
        <h2 className="mb-4 text-center text-xl font-black">{q.prompt}</h2>
        <Stem q={q} />
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {q.options.map((o, i) => <button key={i} type="button" onClick={() => answer(i)} aria-label={`תשובה ${i + 1}`} className="flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 border-slate-800 bg-white p-1 text-slate-900 hover:bg-amber-100 focus-visible:bg-amber-100">
          <Option q={q} value={o} />
        </button>)}
      </div>
      <p className="mt-5 text-center"><button type="button" onClick={() => answer(null)} className="rounded-xl border-2 border-slate-400 px-4 py-2 font-bold">דלגו על השאלה</button></p>
    </div>}

    {phase === 'done' && result && <>
      <h1 className="mb-4 text-center text-3xl font-black">התוצאה שלכם</h1>
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-5 text-center text-slate-900 sketch-shadow">
        <p className="text-7xl font-black">{result.iq}</p>
        <p className="mt-1 text-2xl font-black">{iqTitle(result.iq)}</p>
        <p className="mt-2 text-lg font-bold">{result.correct} תשובות נכונות מתוך {result.total} · זמן {clock(result.seconds)}</p>
        <ul className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-2 text-sm font-bold">{Object.entries(result.kinds).map(([k, v]) => <li key={k} className="rounded-lg bg-white px-2 py-1">{KIND_NAMES[k]}: {v.right}/{v.total}</li>)}</ul>

        {!saved || saved === 'saving' ? <div className="mt-5 rounded-2xl border-2 border-slate-800 bg-white p-4">
          <p className="font-bold">הכינוי שלכם בלוח השיאים:</p>
          <p className="mt-1 text-2xl font-black">{nickText(nick)}</p>
          <p className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setNick(randomNick())} disabled={saved === 'saving'} className="rounded-xl border-2 border-slate-400 px-4 py-2 font-bold">🎲 כינוי אחר</button>
            <button type="button" onClick={save} disabled={saved === 'saving'} className="rounded-xl border-2 border-slate-800 bg-slate-900 px-5 py-2 font-black text-white">{saved === 'saving' ? 'שומר…' : 'הכניסו אותי ללוח 🏆'}</button>
          </p>
        </div> : saved === 'error' ? <p className="mt-5 rounded-xl bg-white px-3 py-2 font-bold">לא הצלחנו לשמור את התוצאה כרגע. נסו שוב בעוד רגע.</p>
          : <div className="mt-5 rounded-2xl border-2 border-slate-800 bg-white p-4 font-bold">
            {saved.me ? <p className="text-xl font-black">אתם במקום {saved.me.pos} מתוך {saved.total} 🎉</p> : <p>התוצאה נשמרה.</p>}
            {saved.me && saved.me.score > result.iq && <p className="mt-1 text-sm">בלוח נשאר השיא הקודם שלכם ({saved.me.score}), כי הוא גבוה יותר.</p>}
            {saved.next && <p className="mt-2">מעליכם: <b>{saved.next.nick}</b> עם {saved.next.score}. {saved.next.score > (saved.me?.score || 0) ? `חסרות לכם ${saved.next.score - saved.me.score} נקודות כדי לעקוף.` : 'אותו ציון, רק מהר יותר. סיימו מהר יותר ותעקפו.'}</p>}
            {saved.me?.pos === 1 && <p className="mt-2">אתם בראש הלוח. עכשיו כולם רודפים אחריכם.</p>}
          </div>}

        <p className="mt-5 flex flex-wrap justify-center gap-2">
          <a href="#iq-review-h" className="rounded-xl border-2 border-slate-800 bg-amber-300 px-5 py-3 text-lg font-black text-slate-900">📖 איפה טעיתי?</a>
          <button type="button" onClick={start} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-3 text-lg font-black">🔁 מבחן חדש</button>
          <a href={share} target="_blank" rel="noopener noreferrer" className="rounded-xl border-2 border-slate-800 bg-green-600 px-5 py-3 text-lg font-black text-white">אתגרו חברים בוואטסאפ</a>
        </p>
        <p className="mt-3 text-sm text-slate-700">מבחן חשיבה להנאה ולאתגר. הציון אינו אבחון מקצועי.</p>
      </div>
      <Review key={result.seconds + '-' + result.points} questions={questions} answers={answers} />
      <Leaderboard me={me} refresh={refresh} />
    </>}

    {phase !== 'run' && <>
      <p className="mt-8 text-center"><Link to="/online-games/buga-iq" className="underline">בוגה IQ: 500 אתגרי מוח</Link> · <Link to="/tools/riddles" className="underline">חידות</Link></p>
      <div className="mt-10"><SeoBody paragraphs={[
        'מבחן ה־IQ של עוגה בוגה הוא מבחן חשיבה קשה בעברית, בחינם ובלי הרשמה. יש בו 30 שאלות משמונה סוגים: סדרות מספרים, מטריצות צורות כמו במבחני רייבן, לוגיקה של לוחות, סיבוב צורות בדמיון, הסקה וסדר, פעולות סודיות, מכונות מספרים וסדרות אותיות.',
        'בכל ניסיון המבחן נבנה מחדש, כך שאי אפשר ללמוד את התשובות בעל פה. השאלות הראשונות קלות יחסית, והאחרונות קשות גם למבוגרים. הציון נע בין 60 ל־160, ובלוח השיאים רואים מי הגיע הכי גבוה היום, השבוע ובכל הזמנים.',
        'חשוב לדעת: זה מבחן להנאה ולאתגר. הוא לא מחליף מבחן IQ רשמי שמעביר פסיכולוג, והציון אינו אבחון.',
      ]} faq={FAQ} /></div>
    </>}
  </div>
}
