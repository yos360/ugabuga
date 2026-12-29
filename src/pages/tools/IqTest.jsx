import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import IqWarmup, { trackIqEntry } from '../../components/ui/IqWarmup'
import IqGuide from './IqGuide'
import FreePaid from '../../components/ui/FreePaid'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { isLocalHost } from '../../utils/liveActivity'
import { nextQuestion, replayTest, N_QUESTIONS, scoreTest, iqTitle, randomNick, nickText, clock, TEST_SECONDS, KIND_NAMES, DOMAIN_NAMES, newSeed } from '../../utils/iqTest'
import { payVisitor } from '../../utils/payVisitor'
import { fromOrder, orderMeta } from '../../utils/iqOrder'
import { logMovie as logStep } from '../../tools/memorymovie/log'
import IqTiers from '../../components/ui/IqTiers'
import IqReveal from '../../components/ui/IqReveal'
import { IQ_TIERS, IQ_PACK_RE, areasOf, freeRange, hasReport, IQ_UPGRADE, BRAIN_FULL, BRAIN_IQ, BRAIN_KEY } from '../../utils/iqReport'

// The hard IQ test (/iq-test): 25 adaptive questions (since 16.12.2026, like Thinkabara; was 30 fixed), 17 minutes, a score of 60–160 and a leaderboard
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
const LAST_KEY = 'ug-iq-last'
// Owner 27.12.2026: two things for the same price, the score with every mistake explained and one more test with its own
// score. The paid order's code waits here until the second test is done (functions/api/pay/index.js checks it).
const RETEST_KEY = 'ug-iq-retest'
const readRetest = () => { try { const o = localStorage.getItem(RETEST_KEY) || ''; return /^[a-f0-9]{24}$/.test(o) ? o : '' } catch { return '' } }
const writeRetest = o => { try { if (o) localStorage.setItem(RETEST_KEY, o); else localStorage.removeItem(RETEST_KEY) } catch { /* private mode */ } }
function Compare({ first, second }) {
  const pct = (r, k) => Math.round(r.domains[k].got * 100 / r.domains[k].all)
  const bar = (label, v, show, color) => <div className="flex items-center gap-2 text-sm"><span className="w-24 shrink-0">{label}</span><span className="h-3 flex-1 overflow-hidden rounded-full border border-slate-800 bg-white"><span className="block h-full" style={{ width: `${Math.max(4, v)}%`, background: color }} /></span><b className="w-12 shrink-0 text-left">{show}</b></div>
  const row = (name, a, b, sa, sb) => <div key={name} className="mt-3"><p className="font-black">{name}</p>{bar('מבחן ראשון', a, sa, '#94a3b8')}{bar('מבחן חוזר', b, sb, '#15803d')}</div>
  return <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-slate-800 bg-white p-4 text-right">
    <h2 className="text-center text-xl font-black">🔁 המבחן הראשון מול המבחן החוזר</h2>
    {row('הציון', first.iq - 60, second.iq - 60, first.iq, second.iq)}
    {Object.keys(DOMAIN_NAMES).filter(k => first.domains[k] && second.domains[k]).map(k => row(DOMAIN_NAMES[k], pct(first, k), pct(second, k), pct(first, k) + '%', pct(second, k) + '%'))}
    <p className="mt-3 text-sm text-slate-700">בין מבחן למבחן הציון זז בכמה נקודות, לכן שינוי קטן למעלה או למטה הוא רגיל.</p>
  </div>
}
const GIFT_KEY = 'ug-iq-gift'
const lo = iq => freeRange(iq)[0]
// After a paid score: the brain training, with its real price and the price for IQ customers side by side (owner, 29.12.2026).
function BrainOffer({ order }) {
  const [busy, setBusy] = useState(false), [bad, setBad] = useState(false)
  const [mail, setMail] = useState('')
  const buy = async e => {
    e.preventDefault(); setBusy(true); setBad(false); logStep('iq-pay', { c: 'brain' })
    try { const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: 'brain', meta: '', iqo: order, email: mail }) })).json(); if (j?.url) { location.href = j.url; return } } catch { /* below */ }
    setBad(true); setBusy(false)
  }
  return <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-slate-800 bg-white p-4">
    <h2 className="text-2xl font-black">🧠 ועכשיו מאמנים אותו</h2>
    <p className="mt-1"><b>שכל חד</b>: טריק לזיכרון, חמישה משחקים קצרים ופרק בתעלומה, עשר דקות ביום במשך 30 יום.</p>
    <p className="mt-3 text-lg">המחיר הרגיל <s>{BRAIN_FULL} ₪</s></p>
    <p className="text-4xl font-black">{BRAIN_IQ} ₪</p>
    <p className="font-bold">בשבילכם, כי עשיתם את מבחן ה־IQ</p>
    <form onSubmit={buy}><label className="mt-3 block font-bold">המייל שלכם, לקישור האישי<input type="email" required maxLength={120} autoComplete="email" dir="ltr" value={mail} onChange={e => setMail(e.target.value)} className="mt-1 w-full rounded-xl border-2 border-slate-800 bg-white px-3 py-3 text-lg text-slate-900" /></label>
    <button type="submit" disabled={busy} className="mt-3 w-full rounded-xl border-2 border-slate-800 bg-orange-700 px-5 py-3 text-xl font-black text-white">{busy ? 'פותח תשלום…' : 'לפתוח את כל 30 הימים'}</button></form>
    {bad && <p role="alert" className="mt-2 font-bold">לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע.</p>}
    <p className="mt-2"><a href="/brain/" className="underline">קודם לנסות את היום הראשון, בחינם</a></p>
    <p className="mt-1 text-xs text-slate-600">תשלום אחד, בלי מנוי.</p>
  </div>
}
// After buying the exact score: the personality test (owner 16.12.2026).
function PersonalityOffer() {
  return <div className="mt-5 rounded-2xl border-2 border-slate-800 bg-white p-4">
    <p className="text-xl font-black">🧩 ועכשיו: מבחן האישיות</p>
    <p className="mt-1">50 משפטים קצרים, בערך 7 דקות, ומגלים את חמש התכונות הגדולות של האישיות שלכם.</p>
    <Link to="/personality-test" className="mt-3 inline-block rounded-xl border-2 border-slate-800 bg-violet-600 px-5 py-3 text-lg font-black text-white">למבחן האישיות ←</Link>
  </div>
}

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

export function Stem({ q }) {
  const d = q.data
  if (q.kind === 'series') return <p dir="ltr" className="flex flex-wrap justify-center gap-2">{d.terms.map((t, i) => <Box key={i}>{t}</Box>)}<Box>?</Box></p>
  if (q.kind === 'letters') return <p className="flex flex-wrap justify-center gap-2">{d.terms.map((t, i) => <Box key={i}>{t}</Box>)}<Box>?</Box></p>
  if (q.kind === 'matrix') return <div dir="ltr" className="mx-auto grid w-fit grid-cols-3 gap-1 rounded-2xl border-2 border-slate-800 bg-white p-2">{d.cells.map((c, i) => <span key={i} className="rounded-lg border border-slate-300"><Shape cell={c} /></span>)}<Missing /></div>
  if (q.kind === 'grid') return <div dir="ltr" className="mx-auto w-fit space-y-2">{d.rows.map((row, r) => <p key={r} className="flex items-center gap-2 text-2xl font-black text-slate-700">
    <Board cells={bits(row[0], d.side)} side={d.side} px={68} /><span>+</span><Board cells={bits(row[1], d.side)} side={d.side} px={68} /><span>=</span>{row.length > 2 ? <Board cells={bits(row[2], d.side)} side={d.side} px={68} /> : <Missing px={68} />}
  </p>)}</div>
  if (q.kind === 'rotation') return <div className="text-center"><p className="mb-1 font-bold text-slate-700">הצורה המקורית</p><span className="inline-block"><Board cells={d.grid} side={d.side} px={120} /></span></div>
  if (q.kind === 'order') return <ul className="mx-auto w-fit space-y-1 text-right text-xl font-bold text-slate-900">{d.facts.map(f => <li key={f}>• {f}</li>)}</ul>
  if (q.kind === 'numgrid') return <div dir="ltr" className="mx-auto grid w-fit grid-cols-3 gap-2">{d.rows.flat().map((v, i) => <Box key={i}>{v}</Box>)}<Box>?</Box></div>
  if (q.kind === 'scales') return <div dir="ltr" className="mx-auto w-fit space-y-1 text-center text-2xl font-black text-slate-900">{d.lines.map(l => <p key={l}>{l}</p>)}<p className="rounded-xl bg-amber-100 px-3 py-1">{d.ask} = ?</p></div>
  if (q.kind === 'shapeseq') return <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">{d.frames.map((f, i) => <Board key={i} cells={f} side={d.side} px={64} />)}<Missing px={64} /></div>
  if (q.kind === 'analogy') return <p className="flex flex-wrap items-center justify-center gap-2 text-2xl font-black text-slate-900"><Box>{d.a}</Box><span>:</span><Box>{d.b}</Box><span className="px-2">=</span><Box>{d.c}</Box><span>:</span><Box>?</Box></p>
  if (q.kind === 'oddone') return null
  return <div dir="ltr" className="mx-auto w-fit space-y-1 text-center text-2xl font-black text-slate-900">
    {d.examples.map(([show, out]) => <p key={show}>{show} {d.arrow ? '→' : '='} {out}</p>)}
    <p className="rounded-xl bg-amber-100 px-3 py-1">{d.ask} {d.arrow ? '→' : '='} ?</p>
  </div>
}
export function Option({ q, value }) {
  if (q.kind === 'matrix') return <Shape cell={value} px={70} />
  if (q.kind === 'grid') return <Board cells={bits(value, q.data.side)} side={q.data.side} px={70} />
  if (q.kind === 'rotation' || q.kind === 'shapeseq') return <Board cells={value} side={q.data.side} px={78} />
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

// A square picture of the result, to save and share.
function saveCertificate(result, name) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080
  const x = c.getContext('2d')
  x.fillStyle = '#fff7d6'; x.fillRect(0, 0, 1080, 1080)
  x.strokeStyle = '#0f172a'; x.lineWidth = 14; x.strokeRect(40, 40, 1000, 1000); x.lineWidth = 4; x.strokeRect(66, 66, 948, 948)
  x.fillStyle = '#0f172a'; x.textAlign = 'center'; x.direction = 'rtl'
  x.font = '900 64px Arial, sans-serif'; x.fillText('מבחן ה־IQ הקשה של עוגה בוגה', 540, 190)
  x.font = '900 330px Arial, sans-serif'; x.fillText(String(result.iq), 540, 560)
  x.font = '900 96px Arial, sans-serif'; x.fillText(iqTitle(result.iq), 540, 690)
  x.font = '700 48px Arial, sans-serif'; x.fillText(`${result.correct} תשובות נכונות מתוך ${result.total} · זמן ${clock(result.seconds)}`, 540, 790)
  if (name) x.fillText(name, 540, 860)
  x.font = '700 40px Arial, sans-serif'; x.fillStyle = '#475569'
  x.fillText(`${new Date().toLocaleDateString('he-IL')} · ugabuga.co.il/iq-test`, 540, 960)
  c.toBlob(blob => { if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `iq-${result.iq}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }, 'image/png')
}

const FAQ = [
  { q: 'כמה שאלות יש במבחן וכמה זמן הוא נמשך?', a: '25 שאלות ב־17 דקות. המבחן מתאים את עצמו אליכם: כשעונים נכון השאלה הבאה קשה יותר, וכשטועים היא קלה יותר. יש בו סדרות מספרים, מטריצות צורות, לוגיקה של לוחות, סיבוב צורות בדמיון, הסקה, פעולות סודיות וסדרות אותיות.' },
  { q: 'איך מחושב הציון?', a: 'הציון מחושב כמו במבחנים מותאמים: לא רק כמה תשובות נכונות, אלא גם כמה קשות היו השאלות שפתרתם. הציון נע בין 60 ל־160. בשוויון ציונים מנצח מי שסיים מהר יותר.' },
  { q: 'כמה זה עולה?', a: 'המבחן עצמו בחינם, וגם טווח הציון והתחום החזק ביותר שלכם. הציון המשוער המלא, עם כניסה ללוח השיאים, עולה 3.90 ₪. הציון עם דוח מורחב עולה 9.90 ₪: ניתוח של חמישה תחומי חשיבה, הסבר לכל שאלה, המלצות אישיות לשיפור ותעודה. תשלום חד־פעמי ומאובטח, בלי מנוי.' },
  { q: 'האם זה מבחן IQ רשמי?', a: 'לא. זה מבחן חשיבה בסגנון מבחני IQ, להנאה ולאתגר. הציון אינו אבחון מקצועי ואינו מחליף מבחן שמעביר פסיכולוג. מבחן IQ רשמי נעשה רק אצל איש מקצוע.' },
  { q: 'איך נכנסים ללוח השיאים?', a: 'בסוף המבחן מקבלים כינוי מוגרל (למשל "ינשוף חכם 42") ולוחצים על "הכניסו אותי ללוח". לא מקלידים שם ולא נשמר שום פרט אישי. יש לוח יומי, לוח שבועי ולוח של כל הזמנים.' },
  { q: 'האם רואים את התשובות הנכונות?', a: 'בחמש הדוגמאות שבעמוד הזה, כן, בחינם. התשובות וההסברים לשאלות של המבחן עצמו נפתחים בדוח המורחב, ב־9.90 ₪: לכל שאלה רואים מה עניתם, מה התשובה הנכונה ומה הכלל שמאחוריה.' },
  { q: 'איך מאתגרים חבר?', a: 'בסוף המבחן לוחצים על "אתגרו חברים בוואטסאפ". החבר מקבל קישור למבחן לאותו אתגר ורואה את הציון שלכם. השאלות מתאימות את עצמן לתשובות של כל משתתף. מבחן אתגר לא נכנס ללוח השיאים.' },
  { q: 'מה נחשב ציון IQ טוב?', a: 'הממוצע הוא 100, ובערך חצי מהאנשים מקבלים בין 90 ל־109. ציון 115 גבוה מהציון של 84% מהאנשים, ול־130 ומעלה מגיעים בערך 2 מכל 100.' },
  { q: 'אפשר לעשות את המבחן שוב?', a: 'כן, כמה פעמים שרוצים. בכל פעם נוצר מבחן חדש עם שאלות אחרות, ובלוח נשמרת התוצאה הטובה ביותר שלכם.' },
  { q: 'לאיזה גיל המבחן מתאים?', a: 'המבחן קשה ומיועד בעיקר לנוער ולמבוגרים. ילדים מכיתה ה׳ ומעלה יכולים לנסות, אבל רוב השאלות האחרונות קשות גם למבוגרים.' },
]

export default function IqTest() {
  const { state: routeState } = useLocation()
  const source = routeState?.iqWarmupSource
  const warmupFrom = ['home', 'riddles', 'riddles_topic', 'sudoku', 'sudoku_level', 'sudoku_daily'].includes(source) ? source : null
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
  const [challenge, setChallenge] = useState(null) // a friend's link: the same paper and the friend's score
  const [seed, setSeed] = useState('')
  const [ranked, setRanked] = useState(true)
  // Exact score, certificate and leaderboard are UGABUGA Pro (owner 16.12.2026). Since 29.12.2026: free range, then 3.90 for the score or 9.90 with the report (utils/iqReport.js).
  const [paid, setPaid] = useState(false), [pack, setPack] = useState(''), [paying, setPaying] = useState(false), [ask, setAsk] = useState(null), [askMsg, setAskMsg] = useState('')
  // The paid order: 'open' = the second test still waits. first / second = the other test, for the comparison.
  const [credit, setCredit] = useState(''), [other, setOther] = useState(null), [claiming, setClaiming] = useState(false), [claimMsg, setClaimMsg] = useState('')
  const isRetest = useRef(false)
  // Ten tests: the buyer's link for nine more (mine), or the link somebody sent me (gift).
  const [mine, setMine] = useState(null), [gift, setGift] = useState(null), [copied, setCopied] = useState(false)
  useEffect(() => {
    let g = new URLSearchParams(location.search).get('gift') || ''
    try { if (g) localStorage.setItem(GIFT_KEY, g); else g = localStorage.getItem(GIFT_KEY) || '' } catch { /* private mode */ }
    if (!/^[a-f0-9]{24}$/.test(g)) return
    fetch('/api/pay?o=' + g).then(x => x.json()).then(j => { if (j?.pack === 'iqg' && j.left > 0) setGift({ g, left: j.left }); else if (j?.pack === 'iqg') { try { localStorage.removeItem(GIFT_KEY) } catch { /* ignore */ } } }).catch(() => {})
  }, [])
  const started = useRef(0)
  const top = useRef(null)

  useEffect(() => {
    const p0 = new URLSearchParams(location.search), o = p0.get('paid') || ''
    if (!/^[a-f0-9]{24}$/.test(o)) return
    let last = null
    try { last = JSON.parse(localStorage.getItem(LAST_KEY) || 'null') } catch { /* none */ }
    fetch(`/api/pay?o=${o}`).then(r => r.json()).then(j => {
      if (!j?.ok || !IQ_PACK_RE.test(j.pack) || j.status !== 'paid') return
      // The order keeps the answers, so the page opens on any device; older orders open from this device only.
      const kept = fromOrder(j.meta) || (last?.seed ? { ...last, questions: replayTest(last.seed, last.answers) } : null)
      if (!kept) return
      setSeed(kept.seed); setRanked(true); setQuestions(kept.questions); setAnswers(kept.answers); setResult(kept.result); setPhase('done'); setPaid(true)
      paidOrder(o, j)
    }).catch(() => {})
  }, [])
  useEffect(() => {
    const s = readStore(); if (s.id) setMe(s.id); if (s.best) setBest(s.best); if (s.nick) setNick(s.nick)
    const p = new URLSearchParams(location.search), c = p.get('c') || '', n = Number(p.get('s'))
    if (/^[a-z0-9]{6,16}$/.test(c)) setChallenge({ seed: c, score: n >= 60 && n <= 160 ? Math.round(n) : null })
  }, [])

  // After a payment: the second test that came with it, or the two results side by side.
  const [paidWith, setPaidWith] = useState('')
  const paidOrder = (o, j) => {
    setPaidWith(o)
    try { localStorage.setItem(BRAIN_KEY, o) } catch { /* the full price shows */ }
    setPack(j.pack)
    setMine(j.gift ? { link: `${location.origin}/iq-test?gift=${j.gift}`, used: j.used } : null)
    if (j.retest === 'open') { writeRetest(o); setCredit(o) } else if (j.retest && readRetest() === o) { writeRetest(''); setCredit('') }
    const x = j.first ? fromOrder(j.first) : j.retest?.meta ? fromOrder(j.retest.meta) : null
    setOther(x ? { result: x.result, second: !j.first, order: j.retest?.order || '' } : null)
  }
  useEffect(() => { setCredit(readRetest()) }, [])
  // The second test is done: open its score with the order that paid for it.
  const claim = async (o, sd, given, r, k = 'rt') => {
    setClaiming(true); setClaimMsg('')
    try {
      const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ [k]: o, meta: orderMeta(sd, given, r) }) })).json()
      if (k === 'gt') { setGift(null); try { localStorage.removeItem(GIFT_KEY) } catch { /* ignore */ } }
      if (j.ok) {
        writeRetest(''); setCredit(''); setPaid(true); setRanked(true)
        try { history.replaceState(null, '', '/iq-test?paid=' + j.order) } catch { /* the page still shows it */ }
        const p = await fetch('/api/pay?o=' + j.order).then(x => x.json()).catch(() => null)
        if (p?.ok) paidOrder(j.order, p)
      } else if (j.error === 'used' || j.error === 'order') { if (k === 'gt') setClaimMsg('כל המבחנים בקישור הזה כבר נוצלו.'); else { writeRetest(''); setCredit(''); setClaimMsg('המבחן החוזר כבר נוצל.') } } else setClaimMsg('לא הצלחנו לפתוח את הציון. נסו שוב בעוד רגע.')
    } catch { setClaimMsg('לא הצלחנו לפתוח את הציון. בדקו את החיבור ונסו שוב.') }
    setClaiming(false)
  }
  const finish = given => {
    const seconds = Math.max(1, Math.min(TEST_SECONDS, Math.round((Date.now() - started.current) / 1000)))
    // Time up before the end: the questions not reached count as wrong (the paper is rebuilt to its full 25).
    given = [...given, ...Array(Math.max(0, N_QUESTIONS - given.length)).fill(null)].slice(0, N_QUESTIONS)
    const qs = replayTest(seed, given)
    setQuestions(qs); setAnswers(given)
    const r = { ...scoreTest(qs, given), seconds }
    setResult(r); setPhase('reveal'); setSaved(null); setPaid(false); setPaidWith(''); setOther(null); setAsk(null)
    if (isRetest.current && credit) claim(credit, seed, given, r)
    else if (gift) claim(gift.g, seed, given, r, 'gt')
    isRetest.current = false
    try { localStorage.setItem(LAST_KEY, JSON.stringify({ seed, answers: given, result: r })) } catch { /* private mode */ }
    const old = readStore().best
    if (!old || r.iq > old.iq || (r.iq === old.iq && r.seconds < old.seconds)) { writeStore({ best: { iq: r.iq, seconds: r.seconds } }); setBest({ iq: r.iq, seconds: r.seconds }) }
    logStep('iq-done', { c: 'test' })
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

  // A paper opened from a friend's link is the same paper the friend got, so it stays off the leaderboard.
  const start = (fromFriend, surface = 'test') => {
    isRetest.current = surface === 'retest'; setClaimMsg('')
    trackIqEntry('iq_test_start', surface)
    const mine = typeof fromFriend === 'string' ? fromFriend : newSeed()
    setSeed(mine); setRanked(typeof fromFriend !== 'string')
    setQuestions([nextQuestion(mine, 0)]); setAnswers([]); setAt(0); setLeft(TEST_SECONDS); setResult(null)
    started.current = Date.now(); setPhase('run')
    top.current?.scrollIntoView({ block: 'start' })
  }
  // Adaptive (owner 16.12.2026, like Thinkabara): the next question is made from the answers so far.
  const answer = choice => {
    const next = [...answers.slice(0, at), choice]
    setAnswers(next)
    if (at + 1 >= N_QUESTIONS) { finish(next); return }
    setQuestions(qs => [...qs.slice(0, at + 1), nextQuestion(seed, at + 1, qs.slice(0, at + 1), next)]); setAt(at + 1)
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

  const order = async pack => {
    try { const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack, meta: orderMeta(seed, answers, result), ...(paidWith ? { iqb: paidWith } : {}) }) })).json(); return j?.url ? j : null } catch { return null }
  }
  const buy = async pack => {
    setPaying(true)
    logStep('iq-pay', { c: pack === 'iqr' ? 'report' : 'score' })
    try { window.gtag?.('event', 'iq_buy_click', { pack, tier: pack === 'iqr' ? 'report' : 'score' }) } catch { /* ignore */ }
    const j = await order(pack)
    if (j) { location.href = j.url; return }
    setPaying(false); alert('לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע.')
  }
  // "No card? Ask a parent or a friend" (like Thinkabara): the order is made here, the link goes to someone with a
  // card, and this screen opens the score by itself once the order is paid.
  const askParent = async pack => {
    setPaying(true)
    logStep('iq-ask', { c: pack === 'iqr' ? 'report' : 'score' })
    try { window.gtag?.('event', 'iq_ask_click', { pack }) } catch { /* ignore */ }
    const j = await order(pack); setPaying(false)
    const o = j && (j.token || new URL(j.url, location.origin).searchParams.get('o'))
    if (j) setAsk({ url: new URL(j.url, location.origin).href, o, sum: IQ_TIERS[pack].sum }); else setAskMsg('לא הצלחנו ליצור קישור. נסו שוב בעוד רגע.')
  }
  useEffect(() => {
    if (!ask?.o || paid) return
    const t = setInterval(() => fetch(`/api/pay?o=${ask.o}`).then(r => r.json()).then(j => { if (j?.ok && j.status === 'paid') { setPaid(true); paidOrder(ask.o, j) } }).catch(() => {}), 5000)
    return () => clearInterval(t)
  }, [ask, paid])
  const q = questions[at]
  const full = paid && hasReport(pack) // the 3.90 order opens the score only
  const areas = phase === 'done' && result ? areasOf(questions, answers) : []
  // Sharing is free for everyone (owner 16.12.2026: bring people to the test): before paying it shows the free range.
  const shareScore = result ? (paid ? String(result.iq) : `בין ${lo(result.iq)} ל־${lo(result.iq) + 20}`) : ''
  const share = result ? `https://wa.me/?text=${encodeURIComponent(`קיבלתי ${shareScore} במבחן ה־IQ הקשה של עוגה בוגה 🧠\nנראה אתכם עוקפים אותי באותו מבחן בדיוק:\nhttps://ugabuga.co.il/iq-test?c=${seed}${paid ? `&s=${result.iq}` : ''}`)}` : ''

  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl" ref={top}>
    <SEO title="מבחן IQ חינם בעברית, אונליין, לנוער ולמבוגרים: 25 שאלות בלי הרשמה" description="מבחן IQ (מבחן אינטליגנציה) בעברית: 25 שאלות חשיבה ב־17 דקות, בחינם ובלי הרשמה. בעמוד יש גם דוגמאות עם פתרון וטבלה שמסבירה מה נחשב ציון טוב. הציון בסוף המבחן בתשלום." path="/iq-test" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקי חשיבה', href: '/online-games' }, { label: 'מבחן IQ' }]} />

    {phase === 'intro' && <>
      <h1 className="mb-2 text-center text-4xl font-black">🧠 מבחן IQ בעברית: 25 שאלות חשיבה</h1>
      <p className="mb-6 text-center text-lg text-[var(--muted-foreground)]">עד 17 דקות. מתחילים בחינם, בלי הרשמה.</p>
      {!challenge && !warmupFrom && <IqWarmup surface="test" onStart={() => start(undefined, 'test_warmup')} />}
      <FreePaid id="iq" />
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-5 text-slate-900 sketch-shadow">
        {challenge && <p className="mb-4 rounded-xl border-2 border-slate-800 bg-white px-3 py-3 text-center text-lg font-black">🥊 חבר אתגר אתכם!{challenge.score ? ` הוא קיבל ${challenge.score}.` : ''} מתחילים מאותו אתגר, והשאלות מותאמות לתשובות שלכם.</p>}
        <ul className="space-y-2 text-lg font-bold">
          <li>⏱️ 17 דקות לכל המבחן, השעון לא עוצר</li>
          <li>📈 המבחן מתאים את עצמו: עונים נכון, השאלות מתקשות</li>
          <li>🎯 ציון מ־60 עד 160, לפי כמה קשות השאלות שפתרתם</li>
          <li>↩️ אין חזרה אחורה. אפשר לדלג, אבל דילוג הוא טעות</li>
          <li>🏆 עם הציון שלכם (עוגה בוגה פרו) נכנסים ללוח השיאים עם כינוי מוגרל</li>
        </ul>
        {gift && !credit && <p className="mt-4 rounded-xl border-2 border-green-700 bg-green-50 px-3 py-3 text-center text-lg font-black">🎁 קיבלתם מבחן במתנה. הציון בסוף כבר שולם.</p>}
        {credit && <button type="button" onClick={() => start(undefined, 'retest')} className="mt-4 w-full rounded-2xl border-2 border-slate-800 bg-green-700 px-4 py-3 text-xl font-black text-white">🔁 המבחן החוזר שלכם מחכה, הציון כבר שולם ←</button>}
        {best && <p className="mt-4 rounded-xl bg-white px-3 py-2 text-center font-black">השיא שלכם: {best.iq} · {clock(best.seconds)}. מוכנים לשבור אותו?</p>}
        <button type="button" onClick={() => start(challenge?.seed, challenge ? 'challenge' : warmupFrom ? warmupFrom + '_warmup' : 'test')} className="mt-5 w-full rounded-2xl border-2 border-slate-800 bg-slate-900 px-6 py-4 text-2xl font-black text-white">מתחילים את המבחן בחינם ←</button>
        <p className="mt-3 text-center text-slate-800">המבחן בחינם. טווח הציון והתחום החזק שלכם בחינם. <b>💵 הציון המשוער המלא עולה {IQ_TIERS.iqb.sum} ₪, ועם דוח מורחב {IQ_TIERS.iqr.sum} ₪</b> (תשלום חד־פעמי, בלי מנוי). אומדן להתנסות, לא אבחון מקצועי.</p>
      </div>
      <div className="mx-auto mt-5 grid max-w-xl gap-3 sm:grid-cols-2">
        <Link to="/iq-test/quest" className="rounded-2xl border-2 border-slate-800 bg-sky-100 p-3 text-center text-slate-900"><b className="block text-lg">✨ מסע ה־IQ של בוגה</b><span className="text-sm">אותן שאלות, כהרפתקה מונפשת ובלי שעון</span></Link>
        <Link to="/iq-test/motion" className="rounded-2xl border-2 border-slate-800 bg-amber-100 p-3 text-center text-slate-900"><b className="block text-lg">🏁 מירוצי תנועה</b><span className="text-sm">מי יגיע ראשון? חידות מהירות וזמן</span></Link>
        <Link to="/personality-test" className="rounded-2xl border-2 border-slate-800 bg-violet-100 p-3 text-center text-slate-900 sm:col-span-2"><b className="block text-lg">🧩 מבחן אישיות</b><span className="text-sm">חמש התכונות הגדולות, 50 משפטים</span></Link>
      </div>
      <Leaderboard me={me} refresh={refresh} />
    </>}

    {phase === 'run' && q && <div aria-live="polite">
      <div className="mb-3 flex items-center justify-between gap-3 text-lg font-black">
        <span>שאלה {at + 1} מתוך {N_QUESTIONS}</span>
        <span aria-label={`רמת קושי ${q.level} מתוך 5`}>{'★'.repeat(q.level)}<span className="text-slate-300">{'★'.repeat(5 - q.level)}</span></span>
        <span dir="ltr" className={`rounded-xl border-2 border-slate-800 px-3 py-1 ${left <= 60 ? 'bg-red-600 text-white' : 'bg-white text-slate-900'}`}>{clock(left)}</span>
      </div>
      {/* Owner 20.12.2026: a little life in the test (a bouncing bone walks along the bar, questions slide in); the puzzles themselves never move. */}
      <div className="relative h-2 rounded-full bg-slate-200"><div className="relative h-full rounded-full bg-slate-900 transition-[width] duration-300" style={{ width: `${(at / N_QUESTIONS) * 100}%` }}><span aria-hidden="true" className="ug-iq-hop absolute -top-3 -left-3 text-xl">🦴</span></div></div>
      <div key={at} className="ug-iq-in mt-4 rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-4 text-slate-900 sketch-shadow">
        <p className="mb-1 text-center text-sm font-bold text-slate-600">{KIND_NAMES[q.kind]}</p>
        <h2 className="mb-4 text-center text-xl font-black">{q.prompt}</h2>
        <Stem q={q} />
      </div>
      <div key={'o' + at} className="mt-4 flex flex-wrap justify-center gap-3">
        {q.options.map((o, i) => <button key={i} type="button" onClick={() => answer(i)} aria-label={`תשובה ${i + 1}`} className="ug-iq-in flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 border-slate-800 bg-white p-1 text-slate-900 transition-transform hover:-translate-y-0.5 hover:bg-amber-100 focus-visible:bg-amber-100 active:scale-95 active:bg-amber-300">
          <Option q={q} value={o} />
        </button>)}
      </div>
      <p className="mt-5 text-center"><button type="button" onClick={() => answer(null)} className="rounded-xl border-2 border-slate-400 px-4 py-2 font-bold">דלגו על השאלה</button></p>
    </div>}

    {phase === 'reveal' && result && <IqReveal onDone={() => setPhase('done')} />}

    {phase === 'done' && result && <>
      <h1 className="mb-4 text-center text-3xl font-black">התוצאה שלכם</h1>
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-5 text-center text-slate-900 sketch-shadow">
        {paid ? <>
          <p className="inline-block rounded-full bg-amber-300 px-3 py-1 text-sm font-black">⭐ עוגה בוגה פרו</p>
          <p className="mt-2 font-bold">הציון המשוער שלכם</p>
          <p className="text-7xl font-black">{result.iq}</p>
          <p className="mt-1 text-2xl font-black">{iqTitle(result.iq)}</p>
          <p className="mt-2 text-lg font-bold">{full && <>{result.correct} תשובות נכונות מתוך {result.total} · </>}זמן {clock(result.seconds)}</p>
          <p className="mt-1 text-sm">אומדן לצורכי התנסות, לא אבחון מקצועי.</p>
        </> : (() => {
          const [low, high] = freeRange(result.iq)
          return <>
          <p className="text-lg font-black">✅ סיימתם! התוצאה המשוערת שלכם מוכנה.</p>
          {claiming && <p role="status" className="mt-2 font-black">פותחים את הציון של המבחן החוזר…</p>}
          {claimMsg && <p role="alert" className="mt-2 font-bold">{claimMsg}</p>}
          {credit && !claiming && <div className="mt-3 rounded-2xl border-2 border-green-700 bg-green-50 p-4">
            <p className="font-black">🔁 המבחן החוזר שלכם כבר שולם.</p>
            <button type="button" onClick={() => claim(credit, seed, answers, result)} className="mt-2 rounded-xl border-2 border-slate-800 bg-green-700 px-6 py-3 text-xl font-black text-white">לפתוח איתו את הציון הזה</button>
          </div>}
          {/* Owner 29.12.2026: free = the score range and the strongest area; then two clear one-time choices. */}
          <p className="mt-2 font-bold">בחינם: הציון המשוער שלכם נמצא בטווח</p>
          <p className="text-6xl font-black" dir="ltr">{low}–{high}</p>
          {areas[0] && <p className="mt-1 text-lg">💪 התחום החזק ביותר שלכם: <b>{areas[0].name}</b></p>}
          <div className="mt-3 rounded-2xl border-2 border-slate-800 bg-amber-50 p-4">
            <p className="font-bold">עניתם על {result.total} שאלות ב־{clock(result.seconds)}. רוצים את התמונה המלאה? בוחרים אחת משתיים:</p>
            <IqTiers buy={buy} busy={paying} />
          </div>
          <div className="mt-3 rounded-2xl border-2 border-dashed border-slate-500 p-3">
            {!ask ? <><p className="font-bold">אין כרטיס? בקשו מהורה או מחבר לפתוח לכם.</p>
              <p className="mt-2 flex flex-wrap justify-center gap-2">{Object.entries(IQ_TIERS).map(([k, t]) => <button key={k} type="button" onClick={() => askParent(k)} disabled={paying} className="rounded-xl border-2 border-slate-800 bg-white px-4 py-2 font-black">📲 {t.name} · {t.sum} ₪</button>)}</p>
              {askMsg && <p role="alert" className="mt-1 text-sm">{askMsg}</p>}</>
              : <><p>✅ הקישור מוכן. כשישלמו, הציון ייפתח <b>כאן</b>, במסך הזה.</p>
              <p className="mt-2 flex flex-wrap justify-center gap-2">
                <a href={`https://wa.me/?text=${encodeURIComponent(`אפשר לפתוח לי את התוצאה במבחן ה־IQ? זה עולה ${ask.sum} ₪: ${ask.url}`)}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border-2 border-slate-800 bg-green-600 px-5 py-2 font-black text-white">וואטסאפ</a>
                <button type="button" onClick={() => { try { navigator.clipboard.writeText(ask.url); setAskMsg('הקישור הועתק.') } catch { /* ignore */ } }} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-2 font-black">העתקת הקישור</button>
              </p>{askMsg && <p className="mt-1 text-sm">{askMsg}</p>}</>}
          </div>
          <p className="mt-2 text-xs text-slate-600">תשלום חד־פעמי בכרטיס אשראי, Google Pay או Apple Pay. בלי מנוי. הציון הוא אומדן לצורכי התנסות, לא אבחון מקצועי.</p>
        </>
        })()}
        {full && <div className="mx-auto mt-4 max-w-md space-y-3 text-right">
          <h2 className="text-center text-xl font-black">📊 חמשת תחומי החשיבה שלכם</h2>
          {areas.map(a => <div key={a.id}><p className="flex justify-between text-sm font-bold"><span>{a.name}</span><span>{a.right} מתוך {a.total} · {a.pct}%</span></p><div className="h-3 overflow-hidden rounded-full border border-slate-800 bg-white"><div className="h-full bg-slate-900" style={{ width: `${a.pct}%` }} /></div></div>)}
          <p className="text-xs text-slate-700">האחוז נותן משקל גדול יותר לשאלות קשות, כמו הציון עצמו.</p>
          <div className="rounded-xl bg-white p-3 text-sm"><h3 className="text-base font-black">💡 ההמלצות שלכם, מהתחום החלש לחזק</h3>
            <ol className="mt-2 list-decimal space-y-2 ps-5">{[...areas].reverse().map(a => <li key={a.id}><b>{a.name}:</b> {a.tip}</li>)}</ol></div>
        </div>}
        {paid && !full && <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-slate-800 bg-white p-4 text-right">
          <h2 className="text-xl font-black">📄 להוסיף את הדוח המורחב</h2>
          <ul className="mt-2 space-y-1">{IQ_TIERS.iqr.list.slice(1).map(x => <li key={x}>✓ {x}</li>)}</ul>
          <button type="button" onClick={() => buy('iqr')} disabled={paying} className="mt-3 w-full rounded-xl border-2 border-slate-800 bg-orange-700 px-5 py-3 text-lg font-black text-white">{paying ? 'פותח תשלום…' : `להשלים לדוח · ${IQ_UPGRADE} ₪`}</button>
          <p className="mt-1 text-xs text-slate-600">על הציון כבר שילמתם, אז משלימים רק את ההפרש. תשלום אחד, בלי מנוי.</p>
        </div>}

        {!paid ? null : !ranked ? <div className="mt-5 rounded-2xl border-2 border-slate-800 bg-white p-4 font-bold">
          {challenge?.score ? <p className="text-xl font-black">{result.iq > challenge.score ? `ניצחתם! ${result.iq} מול ${challenge.score} 🏆` : result.iq === challenge.score ? `תיקו: ${result.iq} מול ${challenge.score}` : `הפעם החבר ניצח: ${challenge.score} מול ${result.iq}`}</p> : <p className="text-xl font-black">סיימתם את מבחן האתגר</p>}
          <p className="mt-1 text-sm">מבחן אתגר הוא אותו מבחן שהחבר קיבל, ולכן הוא לא נכנס ללוח השיאים. עשו מבחן חדש כדי להיכנס ללוח.</p>
        </div> : !saved || saved === 'saving' ? <div className="mt-5 rounded-2xl border-2 border-slate-800 bg-white p-4">
          <p className="font-bold">הכינוי שלכם בלוח השיאים:</p>
          <p className="mt-1 text-2xl font-black">{nickText(nick)}</p>
          <p className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setNick(randomNick())} disabled={saved === 'saving'} className="rounded-xl border-2 border-slate-400 px-4 py-2 font-bold">🎲 כינוי אחר</button>
            <button type="button" onClick={save} disabled={saved === 'saving'} className="rounded-xl border-2 border-slate-800 bg-slate-900 px-5 py-2 font-black text-white">{saved === 'saving' ? 'שומר…' : 'הכניסו אותי ללוח 🏆'}</button>
          </p>
        </div> : saved === 'error' ? <p className="mt-5 rounded-xl bg-white px-3 py-2 font-bold">לא הצלחנו לשמור את התוצאה כרגע. נסו שוב בעוד רגע.</p>
          : <div className="mt-5 rounded-2xl border-2 border-slate-800 bg-white p-4 font-bold">
            {saved.me ? <p className="text-xl font-black">אתם במקום {saved.me.pos} מתוך {saved.total} 🎉</p> : <p>התוצאה נשמרה.</p>}
            {saved.me && saved.total > 4 && <p className="mt-1">עקפתם {Math.round((saved.total - saved.me.pos) * 100 / (saved.total - 1))}% מהנבחנים.</p>}
            {saved.me && saved.me.score > result.iq && <p className="mt-1 text-sm">בלוח נשאר השיא הקודם שלכם ({saved.me.score}), כי הוא גבוה יותר.</p>}
            {saved.next && <p className="mt-2">מעליכם: <b>{saved.next.nick}</b> עם {saved.next.score}. {saved.next.score > (saved.me?.score || 0) ? `חסרות לכם ${saved.next.score - saved.me.score} נקודות כדי לעקוף.` : 'אותו ציון, רק מהר יותר. סיימו מהר יותר ותעקפו.'}</p>}
            {saved.me?.pos === 1 && <p className="mt-2">אתם בראש הלוח. עכשיו כולם רודפים אחריכם.</p>}
          </div>}

        {paid && credit && <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-green-700 bg-green-50 p-4">
          <h2 className="text-xl font-black">🔁 המבחן החוזר שלכם כלול במחיר</h2>
          <p className="mt-1">עברו קודם על הטעויות למטה, ואז עשו מבחן חדש עם שאלות חדשות. הציון נפתח בסוף, בלי תשלום נוסף.</p>
          <button type="button" onClick={() => start(undefined, 'retest')} className="mt-3 rounded-xl border-2 border-slate-800 bg-green-700 px-6 py-3 text-xl font-black text-white">מתחילים את המבחן החוזר ←</button>
        </div>}
        {paid && mine && <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-green-700 bg-green-50 p-4">
          <h2 className="text-xl font-black">🎁 עוד {9 - mine.used} מבחנים לתת לאחרים</h2>
          <p className="mt-1">שלחו את הקישור למשפחה, לחברים או לצוות. כל אחד עושה מבחן ורואה את הציון שלו, בלי לשלם.</p>
          <p className="mt-2 break-all text-sm font-bold" dir="ltr">{mine.link}</p>
          <p className="mt-3 flex flex-wrap justify-center gap-2"><a href={`https://wa.me/?text=${encodeURIComponent(`יש לכם ממני מבחן IQ במתנה 🎁 הציון בסוף כבר שולם:\n${mine.link}`)}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border-2 border-slate-800 bg-green-700 px-5 py-2 font-black text-white">שליחה בוואטסאפ</a><button type="button" onClick={() => { try { navigator.clipboard.writeText(mine.link); setCopied(true) } catch { /* ignore */ } }} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-2 font-black">{copied ? 'הועתק ✓' : 'העתקת הקישור'}</button></p>
          <p className="mt-2 text-sm">כדאי לשמור את העמוד הזה: הכתובת שלו פותחת את הציון ואת הקישור בכל מכשיר.</p>
        </div>}
        {paid && other && <Compare first={other.second ? result : other.result} second={other.second ? other.result : result} />}
        <p className="mt-5 flex flex-wrap justify-center gap-2">
          {full && <a href="#iq-review-h" className="rounded-xl border-2 border-slate-800 bg-amber-300 px-5 py-3 text-lg font-black text-slate-900">📖 איפה טעיתי?</a>}
          {!(paid && credit) && <button type="button" onClick={() => start()} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-3 text-lg font-black">🔁 מבחן חדש</button>}
          {full && <button type="button" onClick={() => saveCertificate(result, saved?.me ? nickText(nick) : '')} className="rounded-xl border-2 border-slate-800 bg-white px-5 py-3 text-lg font-black">🏅 תעודה להורדה</button>}
          {<a href={share} target="_blank" rel="noopener noreferrer" className="rounded-xl border-2 border-slate-800 bg-green-600 px-5 py-3 text-lg font-black text-white">אתגרו חברים בוואטסאפ</a>}
        </p>
        {paid && <BrainOffer order={paidWith} />}
        {paid && <PersonalityOffer />}
        <p className="mt-3 text-sm text-slate-700">מבחן חשיבה להנאה ולאתגר. הציון הוא אומדן, לא אבחון מקצועי.</p>
      </div>
      {full && <Review key={result.seconds + '-' + result.points} questions={questions} answers={answers} />}
      <Leaderboard me={me} refresh={refresh} />
    </>}

    {phase === 'intro' && <IqGuide Stem={Stem} Option={Option} />}

    {phase !== 'run' && <>
      <p className="mt-8 text-center"><Link to="/online-games/buga-iq" className="underline">בוגה IQ: 500 אתגרי מוח</Link> · <Link to="/tools/riddles" className="underline">חידות</Link></p>
      <div className="mt-10"><SeoBody paragraphs={[
        'מבחן ה־IQ של עוגה בוגה הוא מבחן חשיבה קשה בעברית, בחינם ובלי הרשמה. יש בו 25 שאלות מ־13 סוגים בארבעה תחומים: חשיבה כמותית (סדרות, טבלאות מספרים, פעולות סודיות), תפיסה חזותית (מטריצות צורות כמו במבחני רייבן, סיבוב צורות, סדרות לוחות), היגיון וסדר, וחשיבה מילולית (יחסי מילים ויוצא דופן). בסוף מקבלים בחינם את טווח הציון ואת התחום החזק ביותר. הציון המשוער המלא עולה 3.90 ₪, ועם דוח מורחב (חמישה תחומי חשיבה, הסבר לכל שאלה והמלצות אישיות) 9.90 ₪, בתשלום חד־פעמי.',
        'בכל ניסיון המבחן נבנה מחדש, כך שאי אפשר ללמוד את התשובות בעל פה. השאלות הראשונות קלות יחסית, והאחרונות קשות גם למבוגרים. הציון נע בין 60 ל־160, ובלוח השיאים רואים מי הגיע הכי גבוה היום, השבוע ובכל הזמנים.',
        'חשוב לדעת: זה מבחן להנאה ולאתגר. הוא לא מחליף מבחן IQ רשמי שמעביר פסיכולוג, והציון אינו אבחון.',
      ]} faq={FAQ} /></div>
    </>}
  </div>
}
