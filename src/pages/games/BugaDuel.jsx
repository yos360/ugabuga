import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { LIVE_QUIZ_DIFFICULTIES, LIVE_QUIZ_TOPICS } from '../../data/liveQuizPacks.js'
import { RULES, cleanDuelCode, duelQuestions, hideWrong, newDuelCode, rivalDeadlineMs, settle } from '../../utils/duelLogic.js'

// דו-קרב בוגה: two players, the same questions at the same moment. Answering fast earns stars (which buy
// lifelines) and takes seconds from the rival (which buy extra time). A friend joins by link; the two
// phones talk over a broadcast channel and nothing is stored. Without a friend, the rival is the computer.
// Players pick a ready-made nickname: this is a children's site, so there is no free text between players.
const PLAYERS = [['🦁', 'אריה'], ['🐯', 'נמר'], ['🦉', 'ינשוף'], ['🐬', 'דולפין'], ['🦊', 'שועל'], ['🐼', 'פנדה'], ['🦅', 'נשר'], ['🦔', 'קיפוד']]
const BOT = ['🤖', 'בוגה (מחשב)']
const TOPICS = LIVE_QUIZ_TOPICS.filter(t => t.id !== 'riddles')
const BOT_SKILL = { easy: 0.7, medium: 0.62, hard: 0.55 }
const REVEAL_MS = 4200
const START = { phase: 'home', mode: null, me: 0, rival: null, cfg: { topic: 'mixed', diff: 'easy', seed: '' }, qs: [], i: 0, mine: null, theirs: null, score: [0, 0], stars: RULES.startStars, bank: 0, hidden: [], ext: 0, startedAt: 0, last: null, away: 0, code: '', copied: false, asked: false, netError: false }
const BIG = 'min-h-14 rounded-2xl px-6 text-xl font-black disabled:opacity-40'
const CHIP = on => 'min-h-12 rounded-xl border-[3px] px-4 text-lg font-bold ' + (on ? 'border-violet-700 bg-violet-100' : 'border-slate-300 bg-white')

export default function BugaDuel() {
  const joinCode = cleanDuelCode(useParams().code)
  const [st, setSt] = useState({ ...START, phase: joinCode ? 'join' : 'home', code: joinCode })
  const [now, setNow] = useState(0)
  const ref = useRef(st)
  const net = useRef(null)
  const timers = useRef({})
  const api = useRef({})
  const set = patch => { ref.current = { ...ref.current, ...patch }; setSt(ref.current) }
  const later = (name, ms, fn) => { clearTimeout(timers.current[name]); timers.current[name] = setTimeout(fn, ms) }
  const stop = (...names) => names.forEach(n => { clearTimeout(timers.current[n]); clearInterval(timers.current[n]) })
  const send = m => net.current?.send(m)

  const startQuestion = i => {
    const s = ref.current
    stop('next', 'count')
    set({ phase: 'question', i, mine: null, theirs: null, hidden: [], ext: 0, startedAt: Date.now(), last: null })
    setNow(Date.now())
    later('rival', rivalDeadlineMs(), () => api.current.heard({ ok: false, ms: rivalDeadlineMs(), away: true }))
    if (s.mode === 'bot') { const ms = 2500 + Math.random() * 8500; later('bot', ms, () => api.current.heard({ ok: Math.random() < (BOT_SKILL[s.cfg.diff] || 0.6), ms })) }
  }
  const countIn = () => { set({ phase: 'count' }); later('count', 3000, () => startQuestion(0)) }
  const begin = (cfg, rival) => { stop('rival', 'bot', 'next', 'hello'); set({ cfg, rival, qs: duelQuestions(cfg), i: 0, score: [0, 0], stars: RULES.startStars, bank: 0, away: 0, asked: false, last: null }) }
  const finish = () => {
    const s = ref.current
    if (!s.mine || !s.theirs || s.phase !== 'question') return
    stop('rival', 'bot')
    const r = settle(s.mine, s.theirs, s.i === s.qs.length - 1)
    set({ phase: 'reveal', last: r, score: [s.score[0] + r.me, s.score[1] + r.rival], stars: s.stars + (r.star ? 1 : 0), bank: s.bank + r.bank })
    if (s.mode !== 'bot' && ref.current.away >= 2) return set({ phase: 'gone' })
    const last = s.i + 1 >= s.qs.length
    if (s.mode === 'guest') return later('next', REVEAL_MS + 15000, () => set({ phase: last ? 'end' : 'gone' }))
    later('next', REVEAL_MS, () => { if (last) { send({ t: 'end' }); set({ phase: 'end' }) } else { send({ t: 'go', i: s.i + 1 }); startQuestion(s.i + 1) } })
  }
  const heard = a => { const s = ref.current; if (s.phase !== 'question' || s.theirs) return; set({ theirs: a, away: a.away ? s.away + 1 : 0 }); finish() }
  const answer = (pick, timedOut) => {
    const s = ref.current
    if (s.phase !== 'question' || s.mine) return
    const ms = timedOut ? (RULES.seconds + s.ext * RULES.extraSeconds) * 1000 : Date.now() - s.startedAt
    const ok = pick === s.qs[s.i].correct
    set({ mine: { pick, ok, ms } }); send({ t: 'ans', i: s.i, ok, ms }); finish()
  }
  const onMessage = m => {
    const s = ref.current
    if (!m || typeof m !== 'object') return
    if (m.t === 'hello' && s.mode === 'host' && (s.phase === 'wait' || s.phase === 'count')) {
      const rival = PLAYERS[m.p] ? m.p : 0
      if (s.phase === 'wait') { begin(s.cfg, rival); countIn() }
      send({ t: 'welcome', p: s.me, cfg: ref.current.cfg }); send({ t: 'go', i: 0 })
    } else if (m.t === 'welcome' && s.mode === 'guest' && (s.phase === 'joining' || s.phase === 'end' || s.cfg.seed !== m.cfg?.seed)) {
      if (!TOPICS.some(t => t.id === m.cfg?.topic)) return
      begin({ topic: m.cfg.topic, diff: String(m.cfg.diff), seed: String(m.cfg.seed) }, PLAYERS[m.p] ? m.p : 0); set({ phase: 'ready' })
    } else if (m.t === 'go' && s.mode === 'guest' && s.qs.length) {
      if (m.i === 0 && s.phase === 'ready') countIn()
      else if (m.i === s.i + 1 && s.phase === 'reveal') startQuestion(m.i)
    } else if (m.t === 'ans' && m.i === s.i) heard({ ok: !!m.ok, ms: Math.max(0, Number(m.ms) || 0) })
    else if (m.t === 'end' && s.mode === 'guest' && s.phase === 'reveal') { stop('next'); set({ phase: 'end' }) }
    else if (m.t === 'again' && s.mode === 'host' && s.phase === 'end') api.current.rematch()
  }
  const rematch = () => {
    const s = ref.current
    if (s.mode === 'guest') { send({ t: 'again' }); return set({ asked: true }) }
    const cfg = { ...s.cfg, seed: newDuelCode() + Date.now() }
    begin(cfg, s.rival); send({ t: 'welcome', p: s.me, cfg }); send({ t: 'go', i: 0 }); countIn()
  }
  // Timers and the channel call the newest handlers through this ref.
  useEffect(() => { api.current = { heard, onMessage, rematch } })

  const connect = (code, guest) => import('../../utils/duelChannel.js').then(({ openDuel }) => {
    net.current = openDuel(code, m => api.current.onMessage(m), status => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') set({ netError: true })
      if (status === 'SUBSCRIBED') { set({ netError: false }); if (guest) { const hi = () => ref.current.phase === 'joining' && send({ t: 'hello', p: ref.current.me }); hi(); timers.current.hello = setInterval(hi, 1500) } }
    })
  }).catch(() => set({ netError: true }))
  const invite = () => { const code = newDuelCode(); set({ mode: 'host', phase: 'wait', code, cfg: { ...ref.current.cfg, seed: code + Date.now() } }); connect(code, false) }
  const join = () => { set({ mode: 'guest', phase: 'joining' }); connect(ref.current.code, true) }
  const playBot = () => { set({ mode: 'bot' }); begin({ ...ref.current.cfg, seed: newDuelCode() + Date.now() }, -1); countIn() }

  useEffect(() => { const t = timers.current; return () => { Object.values(t).forEach(id => { clearTimeout(id); clearInterval(id) }); net.current?.close() } }, [])
  const asking = st.phase === 'question' && !st.mine
  useEffect(() => { if (!asking) return undefined; const id = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(id) }, [asking])
  const limit = RULES.seconds + st.ext * RULES.extraSeconds
  const left = asking ? Math.max(0, limit - (now - st.startedAt) / 1000) : 0
  useEffect(() => { if (asking && now && left <= 0) answer(-1, true) })

  const q = st.qs[st.i]
  const me = PLAYERS[st.me], rival = st.rival === -1 ? BOT : PLAYERS[st.rival] || ['❔', 'היריב']
  const gold = st.qs.length > 0 && st.i === st.qs.length - 1
  const link = typeof location !== 'undefined' ? `${location.origin}/duel/${st.code}` : ''
  const canHalf = asking && q?.options.length >= 4 && st.hidden.length === 0 && st.stars >= RULES.halfCost
  const canReveal = asking && q && q.options.length - st.hidden.length > 2 && st.stars >= RULES.revealCost
  const canExtra = asking && st.bank >= RULES.extraSeconds && st.ext < RULES.maxExtra
  const copy = async () => { try { await navigator.clipboard.writeText(link); set({ copied: true }) } catch { /* the link is shown on screen */ } }
  const scoreBar = <div className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-slate-900 p-3 text-white">
    <div className="text-center"><div className="text-3xl">{me[0]}</div><div className="font-bold">{me[1]} (אני)</div><div className="text-3xl font-black">{st.score[0]}</div></div>
    <div className="text-2xl font-black text-amber-300">⚔️</div>
    <div className="text-center"><div className="text-3xl">{rival[0]}</div><div className="font-bold">{rival[1]}</div><div className="text-3xl font-black">{st.score[1]}</div></div>
  </div>

  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
    <SEO title="דו-קרב בוגה — חידון אחד על אחד מול חבר" description="משחק חידון לשניים: שולחים קישור לחבר ועונים על אותן שאלות באותו רגע. מי שעונה מהר מרוויח כוכבים לגלגלי הצלה ולוקח שניות מהיריב. חינם ובלי הרשמה." path="/duel" />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקים', href: '/games' }, { label: 'דו-קרב בוגה' }]} />
    <h1 className="mb-4 text-center text-4xl font-black sm:text-5xl">⚔️ דו-קרב בוגה</h1>

    {(st.phase === 'home' || st.phase === 'join') && <>
      <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-slate-700">{st.phase === 'join' ? 'הוזמנתם לדו-קרב! בוחרים דמות ונכנסים.' : `שני שחקנים, ${RULES.rounds} שאלות, אותן שאלות באותו רגע. מי שצובר יותר נקודות מנצח.`}</p>
      <h2 className="mb-2 text-xl font-black">מי אתם?</h2>
      <div className="mb-5 grid grid-cols-4 gap-2">{PLAYERS.map(([e, n], i) => <button key={n} type="button" onClick={() => set({ me: i })} aria-pressed={st.me === i} className={CHIP(st.me === i) + ' flex flex-col items-center py-2'}><span className="text-3xl">{e}</span>{n}</button>)}</div>
      {st.phase === 'join'
        ? <div className="text-center"><button type="button" onClick={join} className={BIG + ' bg-violet-700 text-white'}>⚔️ נכנסים לדו-קרב</button></div>
        : <>
          <h2 className="mb-2 text-xl font-black">על מה השאלות?</h2>
          <div className="mb-4 flex flex-wrap gap-2">{TOPICS.map(t => <button key={t.id} type="button" onClick={() => set({ cfg: { ...st.cfg, topic: t.id } })} aria-pressed={st.cfg.topic === t.id} className={CHIP(st.cfg.topic === t.id)}>{t.icon} {t.label}</button>)}</div>
          <h2 className="mb-2 text-xl font-black">רמה</h2>
          <div className="mb-6 flex flex-wrap gap-2">{LIVE_QUIZ_DIFFICULTIES.map(d => <button key={d.id} type="button" onClick={() => set({ cfg: { ...st.cfg, diff: d.id } })} aria-pressed={st.cfg.diff === d.id} className={CHIP(st.cfg.diff === d.id)}>{d.icon} {d.label}</button>)}</div>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={invite} className={BIG + ' bg-violet-700 text-white'}>👫 להזמין חבר</button>
            <button type="button" onClick={playBot} className={BIG + ' border-[3px] border-slate-800 bg-white'}>🤖 לשחק מול בוגה</button>
          </div>
          <h2 className="mb-2 mt-8 text-xl font-black">איך משחקים</h2>
          <ul className="list-inside list-disc space-y-1 text-lg text-slate-700">
            <li>תשובה נכונה שווה 100 נקודות, ומי שענה נכון ומהר יותר מקבל עוד 50.</li>
            <li>עניתם נכון בתוך {RULES.fastMs / 1000} שניות? הרווחתם כוכב ⭐. בכוכבים קונים גלגלי הצלה: 50:50 ({RULES.halfCost} כוכבים) או חשיפה של תשובה שגויה (כוכב אחד).</li>
            <li>עניתם מהר יותר מהיריב? השניות שהרווחתם ממנו נכנסות לבנק הזמן ⏱️. {RULES.extraSeconds} שניות מהבנק קונות תוספת זמן לשאלה קשה.</li>
            <li>השאלה האחרונה היא שאלת הזהב: הנקודות בה כפולות.</li>
          </ul>
        </>}
    </>}

    {st.phase === 'wait' && <div className="rounded-2xl bg-violet-50 p-5 text-center">
      <p className="text-2xl font-black">שלחו את הקישור לחבר</p>
      <p className="my-3 break-all rounded-xl bg-white p-3 text-lg font-bold" dir="ltr">{link}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <a href={'https://wa.me/?text=' + encodeURIComponent('בואו לדו-קרב בוגה! מי יודע יותר? ' + link)} target="_blank" rel="noopener noreferrer" className={BIG + ' flex items-center bg-green-600 text-white'}>שליחה בוואטסאפ</a>
        <button type="button" onClick={copy} className={BIG + ' border-[3px] border-slate-800 bg-white'}>{st.copied ? '✅ הועתק' : '📋 העתקת הקישור'}</button>
      </div>
      <p className="mt-4 text-lg text-slate-700" role="status">⏳ מחכים שהחבר ייכנס… המשחק יתחיל לבד.</p>
    </div>}
    {(st.phase === 'joining' || st.phase === 'ready') && <p className="rounded-2xl bg-violet-50 p-6 text-center text-2xl font-black" role="status">⏳ מתחברים לדו-קרב…</p>}
    {st.netError && (st.phase === 'wait' || st.phase === 'joining') && <p className="mt-3 rounded-xl bg-red-50 p-3 text-center text-lg font-bold text-red-800" role="alert">החיבור לא הצליח. בדקו את האינטרנט ורעננו את הדף.</p>}

    {st.phase === 'count' && <>{scoreBar}<p className="rounded-2xl bg-amber-100 p-8 text-center text-3xl font-black" role="status">מתכוננים… הדו-קרב מתחיל!</p></>}

    {(st.phase === 'question' || st.phase === 'reveal') && q && <>
      {scoreBar}
      <div className="mb-2 flex items-center justify-between text-lg font-bold">
        <span>{gold ? '🏆 שאלת הזהב: נקודות כפולות' : `שאלה ${st.i + 1} מתוך ${st.qs.length}`}</span>
        <span>⭐ {st.stars} · ⏱️ {st.bank} שניות בבנק</span>
      </div>
      {st.phase === 'question' && <div className="mb-3 h-5 overflow-hidden rounded-full bg-slate-200" role="timer" aria-label={`נשארו ${Math.ceil(left)} שניות`}><div className={'h-full rounded-full ' + (left <= 5 ? 'bg-red-500' : 'bg-violet-600')} style={{ width: (st.mine ? 0 : Math.min(100, (left / limit) * 100)) + '%' }} /></div>}
      <p className="mb-4 rounded-2xl border-[3px] border-slate-800 bg-white p-5 text-center text-2xl font-black">{q.q}</p>
      <div className="grid gap-2 sm:grid-cols-2">{q.options.map((o, i) => {
        const shown = st.phase === 'reveal', hid = st.hidden.includes(i)
        const tone = shown ? (i === q.correct ? 'border-green-600 bg-green-100' : i === st.mine?.pick ? 'border-red-500 bg-red-100' : 'border-slate-200 bg-white opacity-60') : i === st.mine?.pick ? 'border-violet-700 bg-violet-100' : hid ? 'border-slate-200 bg-slate-100 opacity-30' : 'border-slate-300 bg-white hover:border-violet-500'
        return <button key={i} type="button" onClick={() => answer(i)} disabled={!asking || hid} className={'min-h-16 rounded-2xl border-[3px] p-3 text-xl font-bold ' + tone}>{o}{shown && i === q.correct ? ' ✓' : ''}</button>
      })}</div>
      {st.phase === 'question' && <>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button type="button" disabled={!canHalf} onClick={() => set({ hidden: hideWrong(q, st.hidden, 2), stars: st.stars - RULES.halfCost })} className="min-h-14 rounded-xl border-2 border-amber-500 bg-amber-50 font-bold disabled:opacity-40">50:50<small className="block">{RULES.halfCost} ⭐</small></button>
          <button type="button" disabled={!canReveal} onClick={() => set({ hidden: hideWrong(q, st.hidden, 1), stars: st.stars - RULES.revealCost })} className="min-h-14 rounded-xl border-2 border-amber-500 bg-amber-50 font-bold disabled:opacity-40">חשיפה<small className="block">{RULES.revealCost} ⭐</small></button>
          <button type="button" disabled={!canExtra} onClick={() => set({ ext: st.ext + 1, bank: st.bank - RULES.extraSeconds })} className="min-h-14 rounded-xl border-2 border-sky-500 bg-sky-50 font-bold disabled:opacity-40">+{RULES.extraSeconds} שניות<small className="block">{RULES.extraSeconds} שניות מהבנק</small></button>
        </div>
        <p className="mt-3 text-center text-lg font-bold text-slate-700" role="status">{st.mine ? `⏳ מחכים ל${rival[1]}…` : st.theirs ? `${rival[1]} כבר ענה!` : `${rival[1]} עדיין חושב…`}</p>
      </>}
      {st.phase === 'reveal' && st.last && <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-center text-lg font-bold" role="status">
        <p>{st.mine.ok ? `✅ נכון! +${st.last.me} נקודות` : st.mine.pick < 0 ? '⌛ נגמר הזמן' : '❌ לא נכון'} · {rival[1]}: {st.theirs.ok ? `נכון, +${st.last.rival}` : 'לא ענה נכון'}</p>
        {(st.last.star || st.last.bank > 0) && <p className="mt-1 text-violet-800">{st.last.star ? 'עניתם מהר: +⭐ ' : ''}{st.last.bank > 0 ? `הרווחתם ${st.last.bank} שניות מ${rival[1]} ⏱️` : ''}</p>}
      </div>}
    </>}

    {st.phase === 'end' && <div className="text-center">
      {scoreBar}
      <p className="my-4 text-4xl font-black">{st.score[0] > st.score[1] ? '🏆 ניצחתם!' : st.score[0] < st.score[1] ? `${rival[1]} ניצח הפעם` : '🤝 תיקו!'}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={rematch} disabled={st.asked} className={BIG + ' bg-violet-700 text-white'}>{st.asked ? '⏳ מחכים ליריב…' : '🔁 דו-קרב חוזר'}</button>
        <Link to="/live" className={BIG + ' flex items-center border-[3px] border-slate-800 bg-white'}>חידון לכל הכיתה</Link>
      </div>
    </div>}
    {st.phase === 'gone' && <div className="rounded-2xl bg-amber-50 p-6 text-center">
      <p className="text-2xl font-black">היריב התנתק</p>
      <p className="my-3 text-lg">התוצאה עד עכשיו: {st.score[0]} מול {st.score[1]}.</p>
      <a href="/duel" className={BIG + ' inline-flex items-center bg-violet-700 text-white'}>דו-קרב חדש</a>
    </div>}
  </div>
}
