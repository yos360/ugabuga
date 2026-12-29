import FreePaid from '../../../components/ui/FreePaid'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../../components/ui/SEO'
import Breadcrumbs from '../../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../../components/ui/SeoBody'
import { nextQuestion, scoreTest, newSeed, clock, KIND_NAMES } from '../../../utils/iqTest'
import { payVisitor } from '../../../utils/payVisitor'
import { orderMeta } from '../../../utils/iqOrder'
import { logMovie as logStep } from '../../../tools/memorymovie/log'
import IqTiers from '../../../components/ui/IqTiers'
import IqReveal from '../../../components/ui/IqReveal'
import { areasOf, freeRange } from '../../../utils/iqReport'
import { Stem, Option } from '../IqTest'
import { createQuestScene, WORLD_COLORS } from './questScene'
import './quest.css'

// מסע ה־IQ של בוגה (/iq-test/quest, owner 16.12.2026): the same 25 adaptive questions and scoring as /iq-test, played as a
// journey through five 3D worlds (ported from Thinkabara's Capy IQ Quest, with UGABUGA's own texts and guide).
// The exact score is UGABUGA Pro (3.90 or 9.90, src/utils/iqReport.js): the result is kept like /iq-test keeps it, so after paying the
// visitor lands on /iq-test with the exact score open. No timer, no right/wrong during the quest.
const N = 25, PER = 5, LAST_KEY = 'ug-iq-last'
const WORLDS = [
  { name: 'גבעות החימום', line: 'מתחילים בקלות. עוד לא מתאמצים.' },
  { name: 'מפל המספרים', line: 'כל מספר מסתיר חוק.' },
  { name: 'יער הצורות', line: 'מה מסתתר בתוך הדוגמה?' },
  { name: 'תחנת הסיבובים', line: 'כאן כבר צריך להתרכז.' },
  { name: 'פסגת הגאונים', line: 'האתגרים האחרונים. מי מגיע לקריסטל?' },
]
const hex = n => '#' + n.toString(16).padStart(6, '0')
const lo = iq => freeRange(iq)[0]
const FAQ = [
  { q: 'מה ההבדל בין המסע למבחן ה־IQ הרגיל?', a: 'השאלות והציון זהים: 25 שאלות חשיבה מ־13 סוגים, שמתאימות את עצמן אליכם. במסע עוברים חמישה עולמות מונפשים עם בוגה, אוספים יהלומים, ואין שעון שלוחץ.' },
  { q: 'כמה זה עולה?', a: 'המסע בחינם, וגם טווח הציון בסוף. הציון המשוער המלא עולה 3.90 ₪, ועם דוח מורחב 9.90 ₪, בתשלום חד־פעמי.' },
  { q: 'האם זה מבחן IQ רשמי?', a: 'לא. זה מבחן חשיבה להנאה ולאתגר, ולא אבחון של פסיכולוג.' },
]

export default function IqQuest() {
  const host = useRef(null), sc = useRef(null), t0 = useRef(0), top = useRef(null)
  const [phase, setPhase] = useState('intro'), [seed, setSeed] = useState(''), [qs, setQs] = useState([])
  const [answers, setAnswers] = useState([]), [secs, setSecs] = useState(0), [banner, setBanner] = useState(null)
  const [result, setResult] = useState(null), [paying, setPaying] = useState(false)

  useEffect(() => {
    let s = null
    try { s = createQuestScene(host.current); sc.current = s } catch { /* no WebGL: the quest still works without the 3D world */ }
    return () => { s && s.dispose(); sc.current = null }
  }, [])
  useEffect(() => { if (phase !== 'q') return; const id = setInterval(() => setSecs(Math.round((Date.now() - t0.current) / 1000)), 1000); return () => clearInterval(id) }, [phase])

  const showWorld = w => { sc.current && sc.current.world(w); setBanner(w); setTimeout(() => setBanner(b => (b === w ? null : b)), 2300) }
  const start = () => {
    const sd = newSeed()
    setSeed(sd); setQs([nextQuestion(sd, 0)]); setAnswers([]); setResult(null); setSecs(0); t0.current = Date.now()
    sc.current && sc.current.reset(); setPhase('q'); showWorld(0)
    try { window.gtag?.('event', 'iq_quest_start') } catch { /* ignore */ }
    setTimeout(() => top.current && top.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }
  const answer = pick => {
    const k = answers.length, a = [...answers, pick]
    setAnswers(a)
    if (sc.current) { sc.current.hop(); sc.current.gem(Math.floor(k / PER)) }
    if (a.length >= N) {
      const r = { ...scoreTest(qs, a), seconds: Math.round((Date.now() - t0.current) / 1000) }
      setResult(r); setPhase('reveal'); sc.current && sc.current.finale()
      try { localStorage.setItem(LAST_KEY, JSON.stringify({ seed, answers: a, result: r })) } catch { /* private mode */ }
      logStep('iq-done', { c: 'quest' })
      try { window.gtag?.('event', 'iq_quest_done') } catch { /* ignore */ }
      return
    }
    setQs(list => [...list, nextQuestion(seed, a.length, list, a)])
    if (a.length % PER === 0) showWorld(a.length / PER)
  }
  const buy = async pack => {
    setPaying(true)
    logStep('iq-pay', { c: pack === 'iqr' ? 'report' : 'score' })
    try { window.gtag?.('event', 'iq_buy_click', { pack, tier: pack === 'iqr' ? 'report' : 'score', from: 'quest' }) } catch { /* ignore */ }
    try {
      const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack, meta: orderMeta(seed, answers, result, { g: 'quest' }) }) })).json()
      if (j?.url) { location.href = j.url; return }
    } catch { /* below */ }
    setPaying(false); alert('לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע.')
  }

  let ui
  if (phase === 'intro') {
    ui = <div className="cq-intro">
      <p className="cq-kicker">הרפתקת IQ מונפשת</p>
      <h1 className="cq-title" aria-label="מסע ה־IQ של בוגה">{'מסע ה־IQ של בוגה'.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${i * 120}ms` }}>{w}&nbsp;</span>)}</h1>
      <p className="cq-sub">יוצאים עם בוגה לחמישה עולמות מרחפים. פותרים <b>25 אתגרי חשיבה</b>, אוספים יהלומים ומגיעים לקריסטל הזהב.</p>
      <div className="cq-chips"><span>🧠 אותן שאלות כמו מבחן ה־IQ</span><span>🎯 מתאים את עצמו אליכם</span><span>⏳ בלי שעון</span><span>💎 יהלום על כל שאלה</span></div>
      <div className="cq-worlds">{WORLDS.map((w, i) => <span key={w.name} style={{ '--c': hex(WORLD_COLORS[i].gem) }}>{w.name}</span>)}</div>
      <button type="button" className="cq-go" onClick={start}>יוצאים למסע ✨</button>
      <FreePaid id="iq" />
      <p className="cq-fine">בערך 15–20 דקות. בחינם. טווח הציון בחינם; הציון המשוער המלא 3.90 ₪, ועם דוח מורחב 9.90 ₪. לא מבחן IQ רשמי.</p>
    </div>
  } else if (phase === 'q') {
    const k = answers.length, q = qs[k], w = Math.floor(k / PER)
    ui = <div className="cq-play">
      <div className="cq-hud">
        <span className="cq-world" style={{ '--c': hex(WORLD_COLORS[w].gem) }}>{WORLDS[w].name}</span>
        <span className="cq-map" dir="ltr" aria-label={`אתגר ${k + 1} מתוך ${N}`}>{WORLDS.map((x, i) => <i key={i} className={i < w ? 'done' : i === w ? 'now' : ''} style={{ '--c': hex(WORLD_COLORS[i].gem) }}>{Array.from({ length: PER }, (_, j) => <b key={j} className={i * PER + j < k ? 'got' : ''} />)}</i>)}</span>
        <span className="cq-time" dir="ltr">⏱ {clock(secs)}</span>
      </div>
      <div className="cq-card text-slate-900" key={k}>
        <p className="cq-step">אתגר {k + 1} מתוך {N} · {KIND_NAMES[q.kind]}</p>
        <h2 className="mb-3 text-center text-xl font-black">{q.prompt}</h2>
        <Stem q={q} />
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {q.options.map((o, i) => <button key={i} type="button" onClick={() => answer(i)} aria-label={`תשובה ${i + 1}`} className="flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-2 border-slate-800 bg-white p-1 text-slate-900 transition hover:-translate-y-1 hover:bg-amber-100"><Option q={q} value={o} /></button>)}
        </div>
        <p className="mt-3 text-center"><button type="button" onClick={() => answer(null)} className="rounded-xl border-2 border-slate-400 px-4 py-1.5 font-bold">דלגו</button></p>
      </div>
      {banner != null && <div className="cq-banner" style={{ '--c': hex(WORLD_COLORS[banner].gem) }}><small>עולם {banner + 1} מתוך 5</small><b>{WORLDS[banner].name}</b><span>{WORLDS[banner].line}</span></div>}
    </div>
  } else if (phase === 'reveal') {
    ui = <div className="cq-play"><IqReveal onDone={() => setPhase('done')} /></div>
  } else {
    const strong = areasOf(qs, answers)[0]
    ui = <div className="cq-play"><div className="cq-card cq-done text-slate-900">
      <p className="cq-kicker">🏆 המסע הושלם!</p>
      <h2 className="text-2xl font-black">הגעתם לקריסטל הזהב</h2>
      <p className="mt-2 text-lg font-bold">בחינם: הציון המשוער שלכם נמצא בטווח</p>
      <p className="text-5xl font-black">{lo(result.iq)}–{lo(result.iq) + 20}</p>
      {strong && <p className="mt-2 text-lg">💪 התחום החזק ביותר שלכם: <b>{strong.name}</b></p>}
      <p className="mt-2">25 אתגרים ב־{clock(result.seconds)}.</p>
      <div className="mx-auto mt-3 max-w-xl rounded-2xl border-2 border-slate-800 bg-amber-50 p-4">
        <p className="font-bold">רוצים את התמונה המלאה? בוחרים אחת משתיים:</p>
        <IqTiers buy={buy} busy={paying} />
        <p className="mt-2 text-xs text-slate-600">תשלום חד־פעמי ומאובטח, בלי מנוי. הציון הוא אומדן לצורכי התנסות, לא אבחון מקצועי.</p>
      </div>
      <p className="mt-4 flex flex-wrap justify-center gap-2"><button type="button" onClick={start} className="rounded-xl border-2 border-slate-800 bg-white px-4 py-2 font-black">🔄 מסע חדש, שאלות חדשות</button><Link to="/iq-test/motion" className="rounded-xl border-2 border-slate-800 bg-white px-4 py-2 font-black">🏁 מירוצי תנועה</Link></p>
    </div></div>
  }
  return <div dir="rtl" className="mx-auto max-w-5xl px-3 py-6">
    <SEO title="מסע ה־IQ של בוגה: מבחן IQ כהרפתקה מונפשת" description="מבחן IQ בעברית כהרפתקה בתלת־ממד: 25 אתגרי חשיבה בחמישה עולמות, אוספים יהלומים ומגיעים לקריסטל. בחינם, בלי שעון ובלי הרשמה." path="/iq-test/quest" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'מבחן IQ', href: '/iq-test' }, { label: 'מסע ה־IQ' }]} />
    <div className={'cq cq-' + phase} ref={top}>
      <div className="cq-gl" ref={host} aria-hidden="true" />
      <div className="cq-ui">{ui}</div>
    </div>
    <p className="text-center"><Link to="/iq-test" className="underline">למבחן ה־IQ הרגיל, עם שעון</Link> · <Link to="/iq-test/motion" className="underline">מירוצי תנועה</Link> · <Link to="/personality-test" className="underline">מבחן אישיות</Link></p>
    <div className="mt-8"><SeoBody paragraphs={[
      'מסע ה־IQ של בוגה הוא מבחן ה־IQ של עוגה בוגה בגרסת הרפתקה: אותן 25 שאלות חשיבה, מסדרות מספרים ומטריצות צורות ועד סיבוב בדמיון ויחסי מילים, מחולקות לחמישה עולמות מונפשים.',
      'בכל עולם חמישה אתגרים, והם מתאימים את עצמם אליכם: כשפותרים נכון, האתגר הבא קשה יותר. אין שעון ואין תשובה נכונה או לא נכונה באמצע הדרך: רק בסוף רואים את טווח הציון.',
    ]} faq={FAQ} /></div>
  </div>
}
