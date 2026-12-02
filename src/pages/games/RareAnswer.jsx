import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { isLocalHost } from '../../utils/liveActivity'
import { RARE_QUESTIONS } from '../../data/rareAnswers'
import { PER_DAY, SECONDS, answersOf, matchAnswer, dayNumber, questionsOfDay, square, shareText } from '../../utils/rareAnswer'

// "אף אחד לא חשב על זה" (/rare-answer): five questions a day, the same for everyone; every question has
// many correct answers and the rarest one is worth the most (owner's request, 2.12.2026).
// Players only ever see answers from our own lists, never text another player typed.
const DB = import.meta.env?.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = import.meta.env?.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
// counts the pick for future rarity numbers; a local build never writes to the live database
const countPick = (q, a) => {
  if (typeof location === 'undefined' || isLocalHost(location.hostname) || navigator.webdriver) return
  void fetch(`${DB}/rest/v1/rpc/rare_answer_pick`, { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_q: q, p_a: a }) }).catch(() => {})
}
const STORE = 'buga-rare'
const readStore = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {} } catch { return {} } }
const writeStore = patch => { try { localStorage.setItem(STORE, JSON.stringify({ ...readStore(), ...patch })) } catch { /* private mode */ } }

const FAQ = [
  { q: 'איך משחקים?', a: 'בכל יום יש חמש שאלות, אותן שאלות לכולם. לכל שאלה יש הרבה תשובות נכונות. כותבים תשובה אחת, וככל שפחות אנשים חושבים עליה, מקבלים יותר נקודות.' },
  { q: 'איך נקבע הניקוד?', a: 'התשובה שכמעט כולם חושבים עליה שווה 10 נקודות, והנדירה ביותר שווה 100. הניקוד זהה לכל השחקנים באותו יום, ואין בונוס על מהירות.' },
  { q: 'כתבתי תשובה נכונה והיא לא התקבלה. למה?', a: 'לכל שאלה יש רשימת תשובות שהכנו מראש, וייתכן שפספסנו אחת. אפשר לנסות תשובה אחרת כל עוד השעון רץ, ולכתוב לנו כדי שנוסיף אותה.' },
  { q: 'צריך להירשם?', a: 'לא. המשחק בחינם ובלי הרשמה. רצף הימים והתוצאה נשמרים רק במכשיר שלכם.' },
  { q: 'מתי יש שאלות חדשות?', a: 'בכל יום בחצות, לפי שעון ישראל.' },
]

function Dots({ results, current }) {
  return <p className="text-center text-xl tracking-widest" aria-label={`שאלה ${Math.min(current + 1, PER_DAY)} מתוך ${PER_DAY}`}>
    {Array.from({ length: PER_DAY }, (_, i) => (results[i] ? square(results[i].points) : i === current ? '🔵' : '⚪')).join('')}
  </p>
}

function Reveal({ answers, result, last, onNext }) {
  const byPop = [...answers].sort((x, y) => y.pop - x.pop)
  const rare = byPop.slice(-3).reverse()
  return <div className="space-y-3 text-center" aria-live="polite">
    {result.points
      ? <><p className="text-5xl font-black">{result.points}</p><p className="text-xl font-bold">נקודות על „{result.name}”{result.points === 100 ? ' — אף אחד לא חשב על זה! 🎉' : result.points >= 70 ? ' — תשובה נדירה! ✨' : result.points <= 20 ? ' — כמו רוב האנשים' : ''}</p></>
      : <p className="text-2xl font-bold">⏰ נגמר הזמן, 0 נקודות</p>}
    <p className="rounded-xl bg-slate-50 p-3 text-lg">רוב האנשים עונים: <b>{byPop[0].name}</b> ({byPop[0].points} נק׳)</p>
    <p className="rounded-xl bg-emerald-50 p-3 text-lg">תשובות נדירות: {rare.map((a, i) => <span key={a.name}>{i ? ', ' : ''}<b>{a.name}</b> ({a.points})</span>)}</p>
    <button type="button" onClick={onNext} className="min-h-[52px] w-full rounded-2xl bg-[var(--ink)] px-5 text-xl font-bold text-white">{last ? 'לתוצאה שלי ←' : 'לשאלה הבאה ←'}</button>
  </div>
}

export default function RareAnswer() {
  const day = useMemo(() => dayNumber(), [])
  const today = useMemo(() => questionsOfDay(RARE_QUESTIONS, day).map(x => ({ ...x, answers: answersOf(x.question) })), [day])
  const [phase, setPhase] = useState('intro') // intro | play | reveal | done
  const [results, setResults] = useState([])
  const [streak, setStreak] = useState(0)
  const [typed, setTyped] = useState('')
  const [miss, setMiss] = useState('')
  const [left, setLeft] = useState(SECONDS)
  const [copied, setCopied] = useState(false)
  const input = useRef(null)
  const index = Math.min(results.length - (phase === 'reveal' ? 1 : 0), PER_DAY - 1)
  const current = today[index]

  // today's finished game (and the streak) come back from this device
  useEffect(() => {
    const s = readStore()
    setStreak(s.lastDay === day || s.lastDay === day - 1 ? s.streak || 0 : 0)
    if (s.day === day && Array.isArray(s.results) && s.results.length === PER_DAY) { setResults(s.results); setPhase('done') }
  }, [day])

  const finish = result => {
    const next = [...results, result]
    setResults(next); setTyped(''); setMiss(''); setPhase('reveal')
    if (next.length === PER_DAY) {
      const s = readStore()
      const run = s.lastDay === day ? s.streak || 1 : s.lastDay === day - 1 ? (s.streak || 0) + 1 : 1
      const total = next.reduce((n, r) => n + r.points, 0)
      writeStore({ day, results: next, lastDay: day, streak: run, best: Math.max(s.best || 0, total) })
      setStreak(run)
    }
  }

  useEffect(() => {
    if (phase !== 'play') return
    if (left <= 0) { finish({ points: 0, name: '' }); return }
    const t = setTimeout(() => setLeft(n => n - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, left]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (phase === 'play') input.current?.focus() }, [phase, results.length])

  const start = () => { setLeft(SECONDS); setPhase('play') }
  const submit = e => {
    e.preventDefault()
    if (!typed.trim()) return
    const i = matchAnswer(current.answers, typed)
    if (i < 0) { setMiss(`„${typed.trim().slice(0, 30)}” לא ברשימה שלנו. נסו תשובה אחרת!`); setTyped(''); input.current?.focus(); return }
    countPick(current.id, i)
    finish({ points: current.answers[i].points, name: current.answers[i].name })
  }
  const next = () => { if (results.length === PER_DAY) setPhase('done'); else start() }

  const total = results.reduce((n, r) => n + r.points, 0)
  const share = shareText(day, results)
  const copy = () => navigator.clipboard?.writeText(share).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500) }).catch(() => {})

  return <div className="mx-auto max-w-2xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="אף אחד לא חשב על זה — משחק יומי בעברית" description="משחק יומי בחינם: חמש שאלות, לכל שאלה הרבה תשובות נכונות, ומי שמוצא את התשובה הנדירה ביותר מקבל הכי הרבה נקודות. לילדים ולכל המשפחה, בלי הרשמה." path="/rare-answer" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקים', href: '/games' }, { label: 'אף אחד לא חשב על זה' }]} />
    <h1 className="mb-1 text-center text-4xl sm:text-5xl"><span aria-hidden="true">💡 </span>אף אחד לא חשב על זה</h1>
    <p className="mb-5 text-center text-lg">המשחק היומי של עוגה בוגה · משחק מספר {day + 1}</p>

    <section className="rounded-3xl border-2 border-[var(--border)] bg-white p-5 shadow-[4px_4px_0_var(--border)] sm:p-7">
      {phase === 'intro' && <div className="space-y-4 text-center">
        <p className="text-xl">כולם יכולים לענות נכון. השאלה היא אם תצליחו לחשוב על תשובה ש<b>אף אחד אחר לא חשב עליה</b>.</p>
        <ul className="mx-auto max-w-md space-y-2 text-right text-lg">
          <li>🖐️ <b>{PER_DAY} שאלות ביום</b>, אותן שאלות לכולם</li>
          <li>⏱️ <b>{SECONDS} שניות</b> לכל שאלה, בלי בונוס על מהירות</li>
          <li>💯 התשובה שכולם אומרים שווה <b>10</b>, הנדירה ביותר <b>100</b></li>
        </ul>
        {streak > 0 && <p className="font-bold">🔥 רצף של {streak} ימים. אל תשברו אותו!</p>}
        <button type="button" onClick={start} className="min-h-[56px] w-full rounded-2xl bg-[var(--ink)] px-5 text-2xl font-bold text-white">מתחילים ←</button>
      </div>}

      {(phase === 'play' || phase === 'reveal') && <div className="space-y-4">
        <Dots results={results} current={phase === 'play' ? results.length : -1} />
        <p className="text-center text-sm font-bold text-slate-500">שאלה {index + 1} מתוך {PER_DAY}</p>
        <h2 className="text-center text-3xl font-black leading-snug">{current.question.q}</h2>
        {phase === 'play' ? <form onSubmit={submit} className="space-y-3">
          <div className="h-3 overflow-hidden rounded-full bg-slate-100" role="timer" aria-label={`נשארו ${left} שניות`}>
            <div className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${left <= 10 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${(left / SECONDS) * 100}%` }} />
          </div>
          <p className="text-center font-bold" aria-hidden="true">{left} שניות</p>
          <label htmlFor="rare-input" className="sr-only">התשובה שלכם</label>
          <input id="rare-input" ref={input} value={typed} onChange={e => setTyped(e.target.value)} maxLength={30} autoComplete="off" autoCapitalize="off" enterKeyHint="send" placeholder="כתבו תשובה נדירה…"
            className="min-h-[56px] w-full rounded-2xl border-2 border-[var(--border)] px-4 text-center text-2xl" />
          {miss && <p role="alert" className="rounded-xl bg-amber-50 p-2 text-center font-bold text-amber-900">{miss}</p>}
          <button type="submit" className="min-h-[52px] w-full rounded-2xl bg-[var(--ink)] px-5 text-xl font-bold text-white">זו התשובה שלי</button>
        </form> : <Reveal answers={current.answers} result={results[results.length - 1]} last={results.length === PER_DAY} onNext={next} />}
      </div>}

      {phase === 'done' && <div className="space-y-4 text-center">
        <p className="text-6xl font-black">{total}<span className="text-2xl font-bold text-slate-500"> / {PER_DAY * 100}</span></p>
        <p className="text-3xl tracking-widest" aria-hidden="true">{results.map(r => square(r.points)).join('')}</p>
        <ul className="space-y-1 text-right text-lg">{today.map((x, i) => <li key={x.id} className="flex justify-between gap-3 border-b border-slate-100 py-1"><span>{x.question.q}: <b>{results[i]?.name || '—'}</b></span><b>{results[i]?.points || 0}</b></li>)}</ul>
        {streak > 0 && <p className="text-xl font-bold">🔥 רצף של {streak} {streak === 1 ? 'יום' : 'ימים'}</p>}
        <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener" className="flex min-h-[52px] items-center justify-center rounded-2xl bg-[#25d366] px-5 text-xl font-bold text-white">📲 לשתף את התוצאה בוואטסאפ</a>
        <button type="button" onClick={copy} className="min-h-[48px] w-full rounded-2xl border-2 border-[var(--border)] px-5 text-lg font-bold">{copied ? 'הועתק ✓' : '📋 להעתיק את התוצאה'}</button>
        <p className="text-slate-600">השיתוף לא מגלה את התשובות. שאלות חדשות מחכות מחר, אחרי חצות.</p>
        <p className="text-lg">רוצים עוד אתגר? <Link to="/iq-test" className="font-bold underline">מבחן ה־IQ שלנו</Link> · <Link to="/riddles" className="font-bold underline">חידות</Link></p>
      </div>}
    </section>

    <div className="mt-10"><SeoBody faq={FAQ} paragraphs={[
      '„אף אחד לא חשב על זה” הוא משחק חשיבה יומי בעברית לילדים ולכל המשפחה. בכל שאלה יש קטגוריה פשוטה, כמו חיה שמתחילה באות מסוימת או משהו שיש בקלמר, והרבה תשובות נכונות. לא מנצח מי שיודע הכי הרבה, אלא מי שחושב אחרת מכולם.',
      'אפשר לשחק יחד מול מסך אחד בבית או בכיתה: קוראים את השאלה בקול, מחליטים יחד על תשובה, ורואים כמה היא נדירה.',
    ]} /></div>
  </div>
}
