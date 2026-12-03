import { useState, useEffect, useRef, useCallback } from 'react'

const BTN = 'wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] px-5 py-2 font-display text-lg font-bold cursor-pointer disabled:opacity-50'
const PRIMARY = `${BTN} bg-[var(--accent)] text-[var(--accent-foreground)]`
const SECOND = `${BTN} bg-[var(--card)]`
const chip = on => (on ? PRIMARY : SECOND)
const PANEL = 'wobbly border-2 border-dashed border-[var(--border)] bg-[var(--card)] p-4 mb-4'
const FIELD = 'wobbly-sm border-2 border-[var(--border)] bg-white px-3 py-2 min-h-[48px]'

const newCtx = () => new (window.AudioContext || window.webkitAudioContext)()

/* ---------- 1. White noise ---------- */

const NOISES = [['white', 'רעש לבן'], ['pink', 'רעש ורוד'], ['brown', 'רעש חום'], ['rain', 'גשם']]
const level = v => (v / 100) ** 2 * 0.6 // squared so the low end of the slider is really quiet

// shortcut: 2s loop may click faintly at the seam, upgrade to a crossfaded buffer if users notice.
function noiseBuffer(ctx, type) {
  const len = ctx.sampleRate * 2
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    if (type === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
      b6 = w * 0.115926
    } else if (type === 'brown') {
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.5
    } else d[i] = w
  }
  return buf
}

function WhiteNoise() {
  const [type, setType] = useState('white')
  const [vol, setVol] = useState(25)
  const [sleep, setSleep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [left, setLeft] = useState(0)
  const ctxRef = useRef(null)
  const gainRef = useRef(null)
  const volRef = useRef(25)
  const endRef = useRef(null)
  const fadedRef = useRef(false)

  useEffect(() => {
    volRef.current = vol
    if (gainRef.current) gainRef.current.gain.setTargetAtTime(level(vol), ctxRef.current.currentTime, 0.05)
  }, [vol])

  useEffect(() => {
    if (!playing) return
    const ctx = ctxRef.current
    const src = ctx.createBufferSource()
    src.buffer = noiseBuffer(ctx, type)
    src.loop = true
    const g = ctx.createGain()
    g.gain.value = level(volRef.current)
    gainRef.current = g
    const nodes = [src]
    let tail = src
    if (type === 'rain') {
      for (const [kind, f] of [['highpass', 500], ['lowpass', 6500]]) {
        const bq = ctx.createBiquadFilter(); bq.type = kind; bq.frequency.value = f
        tail.connect(bq); tail = bq; nodes.push(bq)
      }
    }
    tail.connect(g); g.connect(ctx.destination); nodes.push(g)
    src.start()
    return () => { try { src.stop() } catch { /* already stopped */ } nodes.forEach(n => n.disconnect()); gainRef.current = null }
  }, [playing, type])

  useEffect(() => {
    if (!playing || !endRef.current) return
    const id = setInterval(() => {
      const s = Math.ceil((endRef.current - Date.now()) / 1000)
      setLeft(Math.max(0, s))
      if (s <= 3 && !fadedRef.current && gainRef.current) {
        fadedRef.current = true
        const gp = gainRef.current.gain, t = ctxRef.current.currentTime
        gp.cancelScheduledValues(t); gp.setValueAtTime(gp.value, t); gp.linearRampToValueAtTime(0, t + Math.max(s, 1))
      }
      if (s <= 0) setPlaying(false)
    }, 1000)
    return () => clearInterval(id)
  }, [playing])

  useEffect(() => () => { ctxRef.current?.close().catch(() => {}) }, [])

  const toggle = () => {
    if (playing) { setPlaying(false); return }
    if (!ctxRef.current) ctxRef.current = newCtx()
    ctxRef.current.resume()
    fadedRef.current = false
    endRef.current = sleep ? Date.now() + sleep * 60000 : null
    setLeft(sleep * 60)
    setPlaying(true)
  }

  return (
    <div>
      <div className={PANEL}>
        <h2 className="font-display text-lg font-bold mb-2">🎚️ סוג הצליל</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="סוג הצליל">
          {NOISES.map(([k, n]) => <button key={k} onClick={() => setType(k)} aria-pressed={type === k} className={chip(type === k)}>{n}</button>)}
        </div>
      </div>
      <div className={PANEL}>
        <label className="font-display text-lg font-bold block mb-2" htmlFor="wn-vol">🔉 עוצמה: {vol}%</label>
        <input id="wn-vol" type="range" min="0" max="100" value={vol} onChange={e => setVol(+e.target.value)} className="w-full min-h-[48px]" />
        <p className="font-hand text-sm text-[var(--muted-foreground)]">מתחילים בשקט ומעלים לאט. עדיף עוצמה נמוכה.</p>
      </div>
      <div className={PANEL}>
        <h2 className="font-display text-lg font-bold mb-2">⏳ טיימר שינה</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="טיימר שינה">
          {[[15, '15 דקות'], [30, '30 דקות'], [60, '60 דקות'], [0, 'ללא']].map(([m, n]) => <button key={m} disabled={playing} onClick={() => setSleep(m)} aria-pressed={sleep === m} className={chip(sleep === m)}>{n}</button>)}
        </div>
      </div>
      <div className="text-center">
        <button onClick={toggle} className={PRIMARY + ' px-10 text-xl'}>{playing ? '⏹️ עצרו' : '▶️ הפעילו'}</button>
        <p aria-live="polite" className="font-hand text-lg mt-3 min-h-[28px]">
          {playing ? (sleep ?`נשארו ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} ואז הצליל דועך` : 'מתנגן…') : ''}
        </p>
      </div>
    </div>
  )
}

/* ---------- 2. Breathing ---------- */

// [cue, seconds, circle scale at the end of the phase]
const PATTERNS = {
  box: ['נשימת קופסה 4-4-4-4', [['שואפים', 4, 1], ['עוצרים', 4, 1], ['נושפים', 4, 0.55], ['עוצרים', 4, 0.55]]],
  '478': ['נשימה 4-7-8', [['שואפים', 4, 1], ['עוצרים', 7, 1], ['נושפים', 8, 0.55]]],
  calm: ['נשימה רגועה 4-6', [['שואפים', 4, 1], ['נושפים', 6, 0.55]]],
}

function BreathingExercise() {
  const [pat, setPat] = useState('calm')
  const [cycles, setCycles] = useState(5)
  const [s, setS] = useState({ on: false, p: 0, c: 0, n: 0, done: false })
  const [reduced] = useState(() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } })
  const phases = PATTERNS[pat][1]

  useEffect(() => {
    if (!s.on) return
    const id = setInterval(() => setS(x => {
      if (x.n > 1) return { ...x, n: x.n - 1 }
      const p = x.p + 1
      if (p < phases.length) return { ...x, p, n: phases[p][1] }
      if (x.c + 1 >= cycles) return { on: false, p: 0, c: 0, n: 0, done: true }
      return { ...x, p: 0, c: x.c + 1, n: phases[0][1] }
    }), 1000)
    return () => clearInterval(id)
  }, [s.on, phases, cycles])

  const start = () => setS({ on: true, p: 0, c: 0, n: phases[0][1], done: false })
  const stop = () => setS({ on: false, p: 0, c: 0, n: 0, done: false })
  const ph = phases[s.p]
  const cue = s.on ? ph[0] : s.done ? 'כל הכבוד! 🌟' : 'מוכנים?'

  return (
    <div>
      <div className={PANEL}>
        <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="סוג הנשימה">
          {Object.entries(PATTERNS).map(([k, [n]]) => <button key={k} disabled={s.on} onClick={() => { setPat(k); stop() }} aria-pressed={pat === k} className={chip(pat === k)}>{n}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="מספר מחזורים">
          <span className="font-display font-bold">מחזורים:</span>
          {[3, 5, 10].map(n => <button key={n} disabled={s.on} onClick={() => setCycles(n)} aria-pressed={cycles === n} className={chip(cycles === n)}>{n}</button>)}
        </div>
      </div>
      <div className="flex flex-col items-center py-4">
        <div className="w-64 h-64 flex items-center justify-center" aria-hidden="true">
          <div className="w-64 h-64 rounded-full border-[4px] border-[var(--border)] bg-[var(--accent)] shadow-[3px_3px_0_var(--border)]"
            style={reduced ? { display: 'none' } : { transform: `scale(${s.on ? ph[2] : 0.55})`, transition: s.on ? `transform ${ph[1]}s ease-in-out` : 'transform .5s' }} />
        </div>
        <p aria-live="polite" className="font-display text-4xl font-bold mt-2">{cue}</p>
        <p className="font-display text-6xl font-bold min-h-[72px]" aria-label={s.on ? `${s.n}` : undefined}>{s.on ? s.n : ''}</p>
        <p className="font-hand text-lg min-h-[28px]">{s.on ? `מחזור ${s.c + 1} מתוך ${cycles}` : ''}</p>
      </div>
      <div className="text-center">
        {s.on ? <button onClick={stop} className={SECOND}>⏹️ עצרו</button> : <button onClick={start} className={PRIMARY + ' px-10 text-xl'}>{s.done ? '🔁 עוד פעם' : '▶️ מתחילים'}</button>}
      </div>
    </div>
  )
}

/* ---------- 3. Tally counter ---------- */

const TALLY_KEY = 'ugabuga-tally'
function loadTally() {
  try {
    const a = JSON.parse(localStorage.getItem(TALLY_KEY))
    if (Array.isArray(a) && a.length && a.length <= 4) return a.map(x => ({ name: String(x.name || ''), v: Number(x.v) || 0 }))
  } catch { /* no storage or bad data */ }
  return [{ name: 'מונה 1', v: 0 }]
}

function TallyCounter() {
  const [cs, setCs] = useState(loadTally)
  const active = useRef(0)

  useEffect(() => { try { localStorage.setItem(TALLY_KEY, JSON.stringify(cs)) } catch { /* ignore */ } }, [cs])

  const bump = useCallback((i, d) => { active.current = i; setCs(c => c.map((x, j) => (j === i ? { ...x, v: Math.max(0, x.v + d) } : x))) }, [])

  useEffect(() => {
    const onKey = e => {
      if ((e.key !== ' ' && e.key !== 'Enter') || /INPUT|BUTTON|SELECT|TEXTAREA/.test(e.target.tagName)) return
      e.preventDefault()
      bump(Math.min(active.current, 3), 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bump])

  const rename = (i, name) => setCs(c => c.map((x, j) => (j === i ? { ...x, name } : x)))
  const reset = i => { if (window.confirm('לאפס את המונה?')) setCs(c => c.map((x, j) => (j === i ? { ...x, v: 0 } : x))) }
  const remove = i => setCs(c => c.filter((_, j) => j !== i))

  return (
    <div>
      <div className={`grid gap-4 mb-4 ${cs.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {cs.map((c, i) => (
          <div key={i} className={PANEL + ' !mb-0 text-center'}>
            <input value={c.name} onChange={e => rename(i, e.target.value)} aria-label={`שם המונה ${i + 1}`} maxLength={30} className={FIELD + ' w-full text-center font-display font-bold'} />
            <p aria-live="polite" aria-label={`${c.name}: ${c.v}`} className="font-display text-7xl font-bold my-3">{c.v}</p>
            <button onClick={() => bump(i, 1)} aria-label={`הוסיפו אחד ל${c.name}`} className={PRIMARY + ' w-full min-h-[96px] text-5xl'}>+</button>
            <div className="flex gap-2 mt-2">
              <button onClick={() => bump(i, -1)} aria-label={`הורידו אחד מ${c.name}`} className={SECOND + ' flex-1 text-2xl'}>−</button>
              <button onClick={() => reset(i)} className={SECOND + ' flex-1'}>איפוס</button>
              {cs.length > 1 && <button onClick={() => remove(i)} aria-label={`מחקו את ${c.name}`} className={SECOND}>🗑️</button>}
            </div>
          </div>
        ))}
      </div>
      <div className="text-center">
        {cs.length < 4 && <button onClick={() => setCs(c => [...c, { name: `מונה ${c.length + 1}`, v: 0 }])} className={SECOND}>➕ מונה נוסף</button>}
        <p className="hidden [@media(hover:hover)]:block font-hand text-sm text-[var(--muted-foreground)] mt-3">💡 במקלדת: רווח או Enter מוסיפים אחד. הספירה נשמרת במכשיר הזה.</p>
      </div>
    </div>
  )
}

/* ---------- 4. Protractor ---------- */

const CX = 200, CY = 200, RT = 150, RA = 170
const pt = (a, r) => [CX + r * Math.cos(a * Math.PI / 180), CY - r * Math.sin(a * Math.PI / 180)]
function angleKind(a) {
  if (a === 0) return 'זווית אפס'
  if (a < 90) return 'חדה'
  if (a === 90) return 'ישרה'
  if (a < 180) return 'קהה'
  if (a === 180) return 'שטוחה'
  if (a < 360) return 'קעורה — גדולה מ־180°'
  return 'זווית מלאה'
}

function Protractor() {
  const [angle, setAngle] = useState(60)
  const [full, setFull] = useState(false)
  const svgRef = useRef(null)
  const drag = useRef(false)
  const max = full ? 360 : 180

  const fromEvent = e => {
    const r = svgRef.current.getBoundingClientRect(), k = 400 / r.width
    let a = Math.atan2(CY - (e.clientY - r.top) * k, (e.clientX - r.left) * k - CX) * 180 / Math.PI
    if (a < 0) a += 360
    if (!full && a > 180) a = a > 270 ? 0 : 180
    setAngle(Math.round(a))
  }
  const onKey = e => {
    const st = e.shiftKey ? 10 : 1
    const d = { ArrowLeft: st, ArrowUp: st, ArrowRight: -st, ArrowDown: -st }[e.key]
    if (e.key === 'Home') setAngle(0)
    else if (e.key === 'End') setAngle(max)
    else if (d) setAngle(a => Math.min(max, Math.max(0, a + d)))
    else return
    e.preventDefault()
  }

  const ticks = []
  const lblStep = full ? 30 : 10
  for (let a = 0; a <= max; a += 5) {
    const [x1, y1] = pt(a, RT), [x2, y2] = pt(a, RT - (a % 10 === 0 ? 14 : 8))
    ticks.push(<line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={a % 10 === 0 ? 2 : 1} />)
    if (a % lblStep === 0 && !(full && a === 360)) { const [tx, ty] = pt(a, RT - 30); ticks.push(<text key={`t${a}`} x={tx} y={ty} fontSize="12" textAnchor="middle" dominantBaseline="middle" fill="currentColor">{a}</text>) }
  }
  const a2 = Math.min(angle, 359.99), [ex, ey] = pt(a2, 45), [hx, hy] = pt(angle, RA)

  return (
    <div>
      <div className="text-center mb-3">
        <button onClick={() => { setFull(f => !f); setAngle(a => Math.min(a, 180)) }} aria-pressed={full} className={chip(full)}>{full ? '↩️ חזרה ל־180°' : '🔄 מד זווית 360°'}</button>
      </div>
      <div dir="ltr" className="mx-auto max-w-md">
        <svg ref={svgRef} viewBox={full ? '0 0 400 400' : '0 0 400 230'} className="w-full text-[var(--border)] select-none" style={{ touchAction: 'none' }}
          onPointerDown={e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e) }}
          onPointerMove={e => drag.current && fromEvent(e)} onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}>
          {full ? <circle cx={CX} cy={CY} r={RT} fill="var(--card)" stroke="currentColor" strokeWidth="3" /> : <path d={`M ${CX - RT} ${CY} A ${RT} ${RT} 0 0 1 ${CX + RT} ${CY} Z`} fill="var(--card)" stroke="currentColor" strokeWidth="3" />}
          {ticks}
          <line x1={CX - 20} y1={CY} x2={CX + RA} y2={CY} stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
          {angle > 0 && <path d={`M ${CX} ${CY} L ${CX + 45} ${CY} A 45 45 0 ${angle > 180 ? 1 : 0} 0 ${ex} ${ey} Z`} fill="var(--accent)" opacity="0.6" />}
          <line x1={CX} y1={CY} x2={hx} y2={hy} stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx={CX} cy={CY} r="5" fill="currentColor" />
          <circle cx={hx} cy={hy} r="14" fill="var(--accent)" stroke="currentColor" strokeWidth="3" tabIndex={0} role="slider" aria-label="זרוע מד הזווית" aria-valuemin={0} aria-valuemax={max} aria-valuenow={angle} aria-valuetext={`${angle} מעלות, ${angleKind(angle)}`} onKeyDown={onKey} className="cursor-grab focus:outline focus:outline-4 focus:outline-offset-2" />
        </svg>
      </div>
      <p aria-live="polite" className="text-center font-display text-4xl font-bold mt-2">{angle}°</p>
      <p className="text-center font-display text-xl mb-4">זווית {angleKind(angle)}</p>
      <div className="flex flex-wrap justify-center gap-2 mb-3">
        {[30, 45, 90, 135, 180].map(a => <button key={a} onClick={() => setAngle(a)} className={SECOND}>{a}°</button>)}
      </div>
      <p className="text-center font-hand text-sm text-[var(--muted-foreground)]">גוררים את העיגול הצהוב או לוחצים בכל מקום. במקלדת: חיצים (עם Shift קופצים 10). גודל המד על המסך לא מכויל, והוא מיועד ללמידה ולא למדידה של חפצים אמיתיים.</p>
    </div>
  )
}

/* ---------- 5. Speed reading ---------- */

const PASSAGES = [
  {
    name: 'כיתות ב׳–ג׳',
    ref: '50–100',
    text: 'בכל בוקר, כשהשמש עלתה מעל הים, שחה דני הדג הקטן לאורך השונית. דני אהב לשאול שאלות. “למה המים כחולים?” שאל את הצב הזקן. “כי השמיים מסתכלים עלינו מלמעלה,” ענה הצב וחייך. “ולמה הכוכבית ישנה כל היום?” שאל את הסרטן. “היא לא ישנה,” צחק הסרטן, “היא פשוט נחה בין הסלעים.” יום אחד שמע דני קול חלש מתוך מערה קטנה. הוא התקרב לאט וראה דג קטן עם סנפיר שבור. “אל תפחד,” אמר דני, “אני אביא עזרה.” הוא שחה מהר אל הצב הזקן, והצב בא עם כל החברים. יחד הם הובילו את הדג הפצוע בזהירות עד לביתו. בערב חזר דני לשונית עייף ושמח. “היום למדתי דבר חדש,” אמר לעצמו, “לפעמים השאלה הכי חשובה היא: מי צריך עזרה?”',
    qs: [
      { q: 'מי ענה לדני על השאלה למה המים כחולים?', o: ['הסרטן', 'הצב הזקן', 'הכוכבית'], a: 1 },
      { q: 'מה קרה לדג שהיה במערה?', o: ['הוא איבד את הדרך הביתה', 'הוא היה רעב', 'הסנפיר שלו היה שבור'], a: 2 },
      { q: 'מה למד דני בסוף היום?', o: ['שחשוב לשאול מי צריך עזרה', 'שאסור להיכנס למערות', 'שהצבים שוחים מהר'], a: 0 },
    ],
  },
  {
    name: 'כיתות ד׳–ו׳',
    ref: '100–150',
    text: 'דבורת דבש יוצאת מהכוורת כדי לחפש פרחים עם צוף. כשהיא מוצאת שדה פורח, היא אוספת צוף וחוזרת הביתה. שם מחכה לה אתגר: איך לספר לשאר הדבורים איפה הפרחים נמצאים? הדבורה מספרת בריקוד. אם הפרחים קרובים, היא רוקדת במעגלים. אם הם רחוקים, היא רוקדת ריקוד בצורת שמונה ומנענעת את הגוף באמצע. הזווית של הריקוד ביחס לשמש מראה לאיזה כיוון לעוף, ומשך הנענוע מראה כמה רחוק זה. הדבורים שצופות בריקוד מבינות את המסר ויוצאות ישר לכיוון הנכון. מדענים פענחו את הסוד הזה לפני יותר משמונים שנה, אחרי שעקבו בסבלנות אחרי דבורים במשך ימים רבים. כדי להכין כפית אחת של דבש צריכות הרבה מאוד דבורים לעבוד יחד, ולכן הדבורה נחשבת לסמל של עבודת צוות.',
    qs: [
      { q: 'איך דבורה מספרת לחברותיה איפה הפרחים?', o: ['בזמזום חזק', 'בריקוד', 'בהשארת ריח על העלים'], a: 1 },
      { q: 'מה מראה הזווית של הריקוד?', o: ['לאיזה כיוון לעוף', 'כמה צוף יש בפרח', 'כמה דבורים צריכות לצאת'], a: 0 },
      { q: 'איך רוקדת הדבורה כשהפרחים קרובים?', o: ['בצורת שמונה', 'במעגלים', 'בקו ישר'], a: 1 },
    ],
  },
  {
    name: 'מבוגרים',
    ref: '200–250',
    text: 'בעשורים האחרונים השתנה האופן שבו אנחנו קוראים. במקום לשקוע בספר במשך שעה, רבים מאיתנו מדלגים בין כותרות, הודעות ומאמרים קצרים. חוקרים מתארים את התופעה כקריאה שטחית: העין סורקת את הדף, תופסת מילות מפתח וממשיכה הלאה. קריאה כזו יעילה כשצריך למצוא מידע במהירות, אך היא פחות מתאימה להבנה עמוקה של טיעון מורכב או של סיפור ארוך. אחת הדרכים להתמודד עם זה היא לקבוע זמן קבוע לקריאה רציפה, בלי התראות ובלי טלפון בהישג יד. גם עשרים דקות ביום יכולות לחזק את הריכוז עם הזמן. חשוב לזכור שמהירות אינה מטרה בפני עצמה: קורא טוב הוא מי שיודע להתאים את הקצב לטקסט, להאיץ בקטעים פשוטים ולהאט בקטעים קשים.',
    qs: [
      { q: 'מהי קריאה שטחית לפי הטקסט?', o: ['סריקה של הדף ותפיסת מילות מפתח', 'קריאה בקול רם', 'קריאה של ספרים קצרים בלבד'], a: 0 },
      { q: 'מתי קריאה כזו יעילה?', o: ['כשרוצים להבין סיפור ארוך', 'כשצריך למצוא מידע במהירות', 'כשרוצים לשפר ריכוז'], a: 1 },
      { q: 'מה ההצעה בטקסט להתמודדות?', o: ['לקרוא כמה שיותר מהר', 'לוותר על ספרים', 'לקבוע זמן קבוע לקריאה רציפה בלי התראות'], a: 2 },
    ],
  },
]
const wordCount = t => t.trim().split(/\s+/).length

function SpeedReadingTest() {
  const [pi, setPi] = useState(0)
  const [phase, setPhase] = useState('idle')
  const [wpm, setWpm] = useState(0)
  const [ans, setAns] = useState([-1, -1, -1])
  const t0 = useRef(0)
  const p = PASSAGES[pi]
  const score = p.qs.filter((q, i) => ans[i] === q.a).length

  const reset = () => { setPhase('idle'); setAns([-1, -1, -1]) }
  const stop = () => { setWpm(Math.round(wordCount(p.text) / (Math.max(performance.now() - t0.current, 1000) / 60000))); setPhase('quiz') }

  return (
    <div>
      <div className={PANEL}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="בחירת קטע">
          {PASSAGES.map((x, i) => <button key={i} disabled={phase !== 'idle'} onClick={() => setPi(i)} aria-pressed={pi === i} className={chip(pi === i)}>{x.name}</button>)}
        </div>
      </div>

      {phase === 'idle' && (
        <div className="text-center">
          <p className="mb-4">הקטע מכיל כ־{wordCount(p.text)} מילים. לוחצים “מתחילים”, קוראים בקצב טבעי ולוחצים “סיימתי” כשמסיימים.</p>
          <button onClick={() => { t0.current = performance.now(); setPhase('read') }} className={PRIMARY + ' px-10 text-xl'}>▶️ מתחילים</button>
        </div>
      )}

      {phase === 'read' && (
        <div>
          <p className="wobbly border-2 border-[var(--border)] bg-white p-5 text-xl leading-loose mb-4">{p.text}</p>
          <div className="text-center"><button onClick={stop} className={PRIMARY + ' px-10 text-xl'}>⏹️ סיימתי</button></div>
        </div>
      )}

      {phase === 'quiz' && (
        <div>
          <p className="text-center font-display text-lg mb-3">עכשיו כמה שאלות על מה שקראתם (הטקסט הוסתר):</p>
          {p.qs.map((q, i) => (
            <fieldset key={i} className={PANEL}>
              <legend className="font-display font-bold px-1">{i + 1}. {q.q}</legend>
              {q.o.map((o, j) => (
                <label key={j} className="flex items-center gap-3 min-h-[48px] cursor-pointer">
                  <input type="radio" name={`q${i}`} checked={ans[i] === j} onChange={() => setAns(a => a.map((v, k) => (k === i ? j : v)))} className="w-5 h-5" />{o}
                </label>
              ))}
            </fieldset>
          ))}
          <div className="text-center"><button disabled={ans.includes(-1)} onClick={() => setPhase('result')} className={PRIMARY}>לתוצאה</button></div>
        </div>
      )}

      {phase === 'result' && (
        <div className={PANEL + ' text-center'} aria-live="polite">
          <p className="font-display text-5xl font-bold">{wpm}</p>
          <p className="mb-3">מילים בדקה · הבנה: {score} מתוך 3</p>
          <p className="text-start leading-relaxed mb-2">בקטע הזה ({p.name}) טווח נפוץ הוא בערך {p.ref} מילים בדקה. הטווחים משוערים ומשתנים מאוד מאדם לאדם, לפי הטקסט, העייפות והעניין. זו לא בדיקה מקצועית ואין בה אבחון.</p>
          <p className="text-start leading-relaxed mb-4">{wpm > 500 ? 'המהירות גבוהה מאוד, ייתכן שדילגתם על חלקים. כדאי לקרוא שוב לאט יותר.' : score < 2 ? 'ההבנה נמוכה מהמהירות. נסו לקרוא קצת יותר לאט, כי הבנה חשובה ממהירות.' : 'שילוב טוב של קצב והבנה. אפשר לנסות קטע אחר או לחזור על אותו קטע בעוד שבוע.'}</p>
          <button onClick={reset} className={PRIMARY}>🔁 עוד פעם</button>
        </div>
      )}
    </div>
  )
}

/* ---------- 6. Pixel art ---------- */

const PAL = ['#000000', '#ffffff', '#9ca3af', '#ef4444', '#f97316', '#facc15', '#84cc16', '#22c55e', '#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#92400e', '#fda4af', '#14532d']

function PixelArtMaker() {
  const [n, setN] = useState(16)
  const [cells, setCells] = useState(() => Array(256).fill(null))
  const [col, setCol] = useState(PAL[3]) // null = eraser
  const [bucket, setBucket] = useState(false)
  const drag = useRef(false)

  const idx = e => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * n)))
    const y = Math.min(n - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * n)))
    return y * n + x
  }
  const paint = i => setCells(c => (c[i] === col ? c : c.map((v, k) => (k === i ? col : v))))
  const fill = i => setCells(c => {
    const from = c[i]
    if (from === col) return c
    const out = c.slice(), stack = [i]
    while (stack.length) {
      const k = stack.pop()
      if (out[k] !== from) continue
      out[k] = col
      const x = k % n
      if (x > 0) stack.push(k - 1)
      if (x < n - 1) stack.push(k + 1)
      if (k >= n) stack.push(k - n)
      if (k < n * n - n) stack.push(k + n)
    }
    return out
  })
  const resize = m => { setN(m); setCells(Array(m * m).fill(null)) }
  const download = () => {
    const s = Math.floor(512 / n), cv = document.createElement('canvas')
    cv.width = cv.height = s * n
    const g = cv.getContext('2d')
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height)
    cells.forEach((c, k) => { if (c) { g.fillStyle = c; g.fillRect((k % n) * s, Math.floor(k / n) * s, s, s) } })
    const a = document.createElement('a')
    a.href = cv.toDataURL('image/png'); a.download = 'pixel-art.png'
    document.body.appendChild(a); a.click(); a.remove()
  }

  return (
    <div>
      <div className={PANEL}>
        <div className="flex flex-wrap items-center gap-2 mb-3" role="group" aria-label="גודל הרשת">
          <span className="font-display font-bold">רשת:</span>
          {[8, 16, 24, 32].map(m => <button key={m} onClick={() => resize(m)} aria-pressed={n === m} className={chip(n === m)}>{m}×{m}</button>)}
        </div>
        <div className="grid grid-cols-8 gap-2" role="group" aria-label="צבעים">
          {PAL.map(c => <button key={c} onClick={() => setCol(c)} aria-label={`צבע ${c}`} aria-pressed={col === c} style={{ background: c }} className={`min-h-[48px] border-[3px] cursor-pointer wobbly-sm ${col === c ? 'border-[var(--border)] outline outline-4 outline-offset-1 outline-[var(--accent)]' : 'border-[var(--border)]/40'}`} />)}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <button onClick={() => setCol(null)} aria-pressed={col === null} className={chip(col === null)}>🧽 מחק</button>
          <button onClick={() => setBucket(b => !b)} aria-pressed={bucket} className={chip(bucket)}>🪣 דלי צבע</button>
          <button onClick={() => setCells(Array(n * n).fill(null))} className={SECOND}>🗑️ נקה</button>
          <button onClick={download} className={SECOND}>⬇️ הורדת PNG</button>
        </div>
      </div>
      <div dir="ltr" role="img" aria-label="לוח הציור" className="mx-auto max-w-[480px] grid gap-px bg-[#d1d5db] border-[3px] border-[var(--border)] select-none"
        style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, aspectRatio: '1', touchAction: 'none' }}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); const i = idx(e); if (bucket) fill(i); else { drag.current = true; paint(i) } }}
        onPointerMove={e => drag.current && paint(idx(e))} onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}>
        {cells.map((c, k) => <div key={k} style={{ background: c || '#fff' }} />)}
      </div>
    </div>
  )
}

/* ---------- 7. Drum kit ---------- */

const PADS = [
  ['kick', 'בס', 'KeyA', 'A', '🥁'], ['snare', 'סנר', 'KeyS', 'S', '🪘'], ['hhc', 'היי־האט סגור', 'KeyD', 'D', '🔔'], ['hho', 'היי־האט פתוח', 'KeyF', 'F', '🎶'],
  ['tom', 'טום', 'KeyJ', 'J', '🛢️'], ['crash', 'קראש', 'KeyK', 'K', '💥'], ['clap', 'מחיאת כף', 'KeyL', 'L', '👏'], ['cow', 'קאובל', 'Semicolon', ';', '🐄'],
]

function playDrum(ctx, nb, id) {
  const t = ctx.currentTime
  const env = (g, peak, dur, at) => { g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur) }
  const tone = (type, f0, f1, dur, peak) => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur)
    env(g, peak, dur, t); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05)
  }
  const noise = (kind, f, dur, peak, delay = 0) => {
    const s = ctx.createBufferSource(), bq = ctx.createBiquadFilter(), g = ctx.createGain(), at = t + delay
    s.buffer = nb; bq.type = kind; bq.frequency.value = f
    env(g, peak, dur, at); s.connect(bq); bq.connect(g); g.connect(ctx.destination); s.start(at); s.stop(at + dur + 0.05)
  }
  if (id === 'kick') tone('sine', 160, 45, 0.45, 1)
  else if (id === 'snare') { noise('highpass', 1500, 0.2, 0.6); tone('triangle', 200, 120, 0.12, 0.5) }
  else if (id === 'hhc') noise('highpass', 7000, 0.06, 0.5)
  else if (id === 'hho') noise('highpass', 7000, 0.4, 0.5)
  else if (id === 'tom') tone('sine', 220, 90, 0.35, 0.9)
  else if (id === 'crash') noise('highpass', 4500, 1.1, 0.5)
  else if (id === 'clap') { [0, 0.012, 0.024].forEach(d => noise('bandpass', 1300, 0.03, 0.7, d)); noise('bandpass', 1300, 0.18, 0.6, 0.036) }
  else { tone('square', 540, 540, 0.3, 0.2); tone('square', 800, 800, 0.3, 0.2) }
}

function DrumKit() {
  const [lit, setLit] = useState({})
  const ctxRef = useRef(null)
  const nbRef = useRef(null)
  const timers = useRef([])

  const hit = useCallback(id => {
    if (!ctxRef.current) {
      const c = newCtx(), len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
      ctxRef.current = c; nbRef.current = b
    }
    ctxRef.current.resume()
    playDrum(ctxRef.current, nbRef.current, id)
    setLit(l => ({ ...l, [id]: true }))
    timers.current.push(setTimeout(() => setLit(l => ({ ...l, [id]: false })), 120))
  }, [])

  useEffect(() => {
    const onKey = e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      const p = PADS.find(x => x[2] === e.code)
      if (p) { e.preventDefault(); hit(p[0]) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hit])

  useEffect(() => () => { timers.current.forEach(clearTimeout); ctxRef.current?.close().catch(() => {}) }, [])

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {PADS.map(([id, name, , key, emoji]) => (
          <button key={id} onPointerDown={() => hit(id)} onClick={e => e.detail === 0 && hit(id)} aria-label={`${name}, מקש ${key}`}
            className={`wobbly-md border-[3px] border-[var(--border)] min-h-[110px] flex flex-col items-center justify-center gap-1 cursor-pointer select-none shadow-[3px_3px_0_var(--border)] ${lit[id] ? 'bg-[var(--accent)] translate-y-[2px]' : 'bg-[var(--card)]'}`} style={{ touchAction: 'manipulation' }}>
            <span className="text-3xl" aria-hidden="true">{emoji}</span>
            <span className="font-display font-bold">{name}</span>
            <kbd dir="ltr" className="font-display text-sm border-2 border-[var(--border)] bg-white px-2 rounded">{key}</kbd>
          </button>
        ))}
      </div>
      <p className="text-center font-hand text-sm text-[var(--muted-foreground)]">מקישים על המשטחים או במקלדת (גם כשהמקלדת בעברית). הצליל מתחיל אחרי ההקשה הראשונה.</p>
    </div>
  )
}

/* ---------- Page copy ---------- */

export default {
  'white-noise': {
    Component: WhiteNoise,
    h1: '🌊 רעש לבן',
    title: 'רעש לבן אונליין לשינה ולריכוז — חינם',
    description: 'רעש לבן, ורוד וחום וגם צליל גשם ישר בדפדפן: בוחרים סוג, מכוונים עוצמה בשקט ומגדירים טיימר שינה עם דעיכה הדרגתית. חינם ובלי אפליקציה.',
    lead: 'רעש לבן הוא צליל אחיד שמחפה על רעשי רקע, ובדף הזה אפשר להפעיל אותו בלחיצה לשינה או לריכוז, לבחור בין רעש לבן, ורוד, חום וגשם ולקבוע טיימר שינה שמונמך לאט.',
    guide: {
      title: 'איך משתמשים ברעש לבן לשינה ולריכוז',
      intro: [
        'רעש לבן מכיל את כל התדרים בעוצמה דומה, ולכן הוא נשמע כמו שאון אחיד. הוא לא מבטל רעשים אחרים, אבל הוא מקטין את הקונטרסט ביניהם: טריקת דלת או שיחה בחדר ליד בולטות פחות על רקע צליל קבוע. רעש ורוד חלש יותר בצלילים הגבוהים וקרוב לצליל של מפל, ורעש חום עמוק עוד יותר ונשמע כמו רעם רחוק או רוח. כל הצלילים כאן נוצרים בדפדפן שלכם בזמן אמת, ללא קבצי שמע וללא הורדה.',
        'להורים: אם משתמשים בצליל ברקע לשינה של תינוק, שומרים על עוצמה נמוכה, בערך כמו שיחה שקטה, ומרחיקים את הרמקול או הטלפון מהעריסה, לא מניחים אותו לידה. אפשר להשתמש בטיימר כדי שהצליל ידעך מעצמו. הדף הזה אינו מוצר רפואי ואינו מחליף ייעוץ. בשאלות על שינה של תינוק מומלץ לפנות לאחות טיפת חלב או לרופא הילדים. בכיתה ובשעת למידה בבית, צליל שקט ברקע עוזר לחלק מהילדים להתרכז, ולאחרים הוא דווקא מפריע, ולכן כדאי לנסות ולראות מה מתאים.',
      ],
      steps: [
        'בוחרים סוג צליל: לבן, ורוד, חום או גשם. אפשר להחליף גם תוך כדי השמעה.',
        'מורידים את העוצמה לרמה נמוכה ואז לוחצים “הפעילו”. את העוצמה מעלים אחר כך לאט, רק עד שהצליל מחפה על הרעש שמפריע.',
        'לשינה בוחרים טיימר של 15, 30 או 60 דקות. בשלוש השניות האחרונות הצליל דועך בהדרגה.',
        'להפסקה לוחצים “עצרו”. הטיימר נבחר לפני ההפעלה.',
      ],
      ideasTitle: 'מתי כדאי להשתמש',
      ideas: [
        ['שינה בבית', 'צליל שקט ברקע בחדר שבו יש רעש מהרחוב או מהמטבח. מרחיקים את הרמקול מהמיטה.'],
        ['שיעורי בית', 'רעש חום או גשם בעוצמה נמוכה יכול להקל על ריכוז כשיש רעש בבית.'],
        ['שעת קריאה בכיתה', 'מפעילים צליל שקט לכמה דקות של קריאה שקטה, ומכבים כשמסיימים.'],
        ['הרגעה אחרי הפסקה', 'שתי דקות של צליל אחיד יחד עם תרגיל נשימה עוזרות לחזור לאווירת לימוד.'],
      ],
      tips: ['אם הצליל מרגיש חד מדי, עוברים מלבן לוורוד או לחום.', 'אפשר לשים אוזניות בעוצמה נמוכה מאוד בלבד, ולא לישון איתן בעוצמה גבוהה.'],
      faq: [
        { q: 'מה ההבדל בין רעש לבן, ורוד וחום?', a: 'רעש לבן חד ובהיר כי יש בו הרבה צלילים גבוהים. רעש ורוד רך יותר, ורעש חום עמוק וחלש בגבוהים. זה עניין של טעם, ואין סוג אחד נכון לכולם.' },
        { q: 'באיזו עוצמה מפעילים רעש לבן לתינוק?', a: 'בעוצמה נמוכה, בערך כמו שיחה שקטה, ורחוק מהעריסה. אין כאן ייעוץ רפואי. בשאלות על שינה של תינוק, פנו לאחות טיפת חלב או לרופא הילדים.' },
        { q: 'האם רעש לבן עוזר להתרכז?', a: 'חלק מהאנשים מרגישים שצליל אחיד מחפה על הפרעות ועוזר להם להתרכז, ואחרים לא. הדרך הפשוטה היא לנסות עשר דקות ולהחליט.' },
        { q: 'האם צריך להוריד אפליקציה?', a: 'לא. הצליל נוצר ישר בדפדפן. הוא מתחיל רק אחרי לחיצה, וכשסוגרים את הדף הוא נעצר. אם המכשיר במצב שקט, ייתכן שתצטרכו להגביר גם את עוצמת המכשיר.' },
      ],
      related: [
        ['טיימר ספירה לאחור', '/tools/countdown-timer', 'שעת שקט מוגבלת בזמן'],
        ['טיימר', '/tools/timer', 'לזמן עבודה והפסקה'],
        ['מטרונום', '/music/metronome', 'לתרגול קצב במוזיקה'],
      ],
    },
  },

  'breathing-exercise': {
    Component: BreathingExercise,
    h1: '🫁 תרגיל נשימה',
    title: 'תרגיל נשימה לילדים — עיגול מונפש לנשימה רגועה',
    description: 'תרגיל נשימה לילדים ולכיתה: עיגול שמתרחב ומתכווץ עם הנחיה במילים ובספירה. שלושה סוגי נשימה ובחירת מספר מחזורים. חינם ובלי הרשמה.',
    lead: 'תרגיל נשימה הוא דרך פשוטה להאט לכמה דקות, ובדף הזה עיגול מונפש מנחה אתכם “שואפים, עוצרים, נושפים” עם ספירה, בשלושה קצבי נשימה שמתאימים לילדים ולכיתה.',
    guide: {
      title: 'איך עושים תרגיל נשימה עם הילדים',
      intro: [
        'כשילד נרגש, לחוץ לפני מבחן או עצבני אחרי הפסקה, קשה להגיד לו “תירגע”. תרגיל נשימה נותן לו משהו לעשות: לעקוב אחרי עיגול ולספור. הנשימה האיטית והמונחית מאפשרת עצירה קצרה, ורבים מרגישים אחריה רגועים יותר. זו פעילות שגרתית ופשוטה, ולא טיפול, והיא לא מחליפה עזרה מקצועית כשיש קושי מתמשך.',
        'שלושה קצבים לבחירה. “נשימה רגועה 4-6” היא הקלה ביותר ומתאימה לכל גיל: שואפים ארבע שניות ונושפים שש. “נשימת קופסה 4-4-4-4” מוסיפה עצירות ויוצרת ריבוע של זמן, והיא אהובה בכיתות גדולות. “4-7-8” כוללת עצירה ארוכה יותר, ולכן מתאימה לילדים גדולים ולמבוגרים. מי שמרגיש חוסר נוחות, מוותר או עובר לקצב קל יותר.',
      ],
      steps: [
        'בוחרים קצב ומספר מחזורים. לגיל צעיר מתחילים עם “נשימה רגועה” וחמישה מחזורים.',
        'יושבים בנוחות עם גב ישר, ולוחצים “מתחילים”.',
        'שואפים דרך האף כשהעיגול גדל, עוצרים כשכתוב “עוצרים”, ונושפים לאט כשהוא קטן.',
        'בסוף מופיע “כל הכבוד”. אפשר לחזור על התרגיל.',
      ],
      ideasTitle: 'מתי כדאי להשתמש',
      ideas: [
        ['לפני מבחן', 'שלושה מחזורים לפני שמחלקים את הדפים, כדי להתחיל במקום רגוע.'],
        ['אחרי הפסקה', 'כל הכיתה נושמת יחד חמש פעמים, וחוזרים ללמוד.'],
        ['לפני השינה', 'קצב רגוע של 4-6 עם אורות עמומים, כחלק משגרת ערב.'],
        ['ריב בין חברים', 'כל אחד נושם שלושה מחזורים לפני שמדברים על מה שקרה.'],
      ],
      tips: ['אם יש בעיה בנשימה או סחרחורת, מפסיקים ופונים להורה או למורה.', 'מי שרגיש לתנועה: כשמערכת ההפעלה מוגדרת להפחתת תנועה, הדף מציג רק טקסט וספירה, בלי העיגול.'],
      faq: [
        { q: 'מהי נשימת קופסה?', a: 'שואפים ארבע שניות, עוצרים ארבע, נושפים ארבע ועוצרים ארבע. הסדר חוזר ונראה כמו ארבע צלעות של ריבוע.' },
        { q: 'איך מלמדים ילד לנשום כדי להירגע?', a: 'מתחילים בקצב קל כמו 4-6 ומתרגלים ביחד כשהוא רגוע, ולא רק בזמן סערה. כך קל יותר להשתמש בזה כשצריך.' },
        { q: 'כמה זמן עושים את התרגיל?', a: 'שלושה עד חמישה מחזורים מספיקים לילדים לרוב, שזה פחות מדקה וחצי. אפשר להאריך לעשרה מחזורים.' },
        { q: 'האם תרגיל נשימה מחליף טיפול?', a: 'לא. זה כלי יומיומי ופשוט. אם ילד חווה חרדה או מצוקה מתמשכת, כדאי לפנות ליועצת בית הספר, לרופא או למטפל מוסמך.' },
      ],
      related: [
        ['טיימר ספירה לאחור', '/tools/countdown-timer', 'דקה של שקט מתוזמנת'],
        ['טיימר', '/tools/timer', 'מוגבל בזמן'],
        ['קריאה', '/reading', 'סיפורים שקטים לפני השינה'],
      ],
    },
  },

  'tally-counter': {
    Component: TallyCounter,
    h1: '🔘 מונה לחיצות',
    title: 'מונה לחיצות אונליין — מונה גדול עם שמירה',
    description: 'מונה לחיצות גדול וקל ללחיצה: פלוס, מינוס ואיפוס, עד ארבעה מונחים עם שמות, והספירה נשמרת במכשיר. מתאים לספירת תלמידים, הקפות וציפורים.',
    lead: 'מונה לחיצות הוא כלי שסופר בשבילכם אחד אחד בלחיצה, ובדף הזה יש כפתור פלוס ענק, מינוס, איפוס ועד ארבעה מונים עם שם, והערך נשמר גם אחרי רענון הדף.',
    guide: {
      title: 'איך משתמשים במונה לחיצות',
      intro: [
        'ספירה ביד מתבלבלת מהר: אתם סופרים ציפורים, הקפות בריצה או ילדים שנכנסים לכיתה, ומישהו מדבר ואתם מאבדים את המספר. המונה כאן מחליף את הקליקר הפיזי. הכפתור גדול כדי שקל לפגוע בו גם בלי להסתכל, והמספר מוצג בגדול שגם מי שיושב רחוק רואה אותו.',
        'אפשר להוסיף עד ארבעה מונים ולתת לכל אחד שם, למשל “בנות” ו“בנים”, או “אדומות” ו“כחולות”. הספירה נשמרת בדפדפן במכשיר הזה, ולכן סגירת הדף בטעות לא מוחקת אותה. איפוס מבקש אישור כדי שלא תמחקו בלחיצה אחת. במחשב אפשר גם ללחוץ על רווח או Enter.',
      ],
      steps: [
        'כותבים שם למונה אם רוצים, למשל “הקפות”.',
        'לוחצים על הפלוס הגדול בכל פעם שיש עוד אחד. אם טעיתם, לוחצים על מינוס.',
        'להוספת קטגוריה לוחצים “מונה נוסף”, עד ארבעה.',
        'בסוף רושמים את התוצאה ומאפסים באישור.',
      ],
      ideasTitle: 'לספור מה?',
      ideas: [
        ['נוכחות', 'סופרים כמה תלמידים עולים לאוטובוס, כדי לוודא שכולם עלו.'],
        ['הקפות', 'כל הקפה בריצה בשיעור ספורט נספרת בלחיצה אחת.'],
        ['ציפורים וחרקים', 'בטיול או בחצר סופרים כמה ציפורים עברו ב־10 דקות, ומשווים בין ימים.'],
        ['משחקים', 'כמה פעמים הצלחת לקלוע, לקפוץ בחבל או לתפוס כדור.'],
      ],
      tips: ['אפשר לשתף מכשיר: נותנים לכל ילד מונה משלו, ובסוף משווים.'],
      faq: [
        { q: 'האם הספירה נשמרת כשסוגרים את הדף?', a: 'כן, בדרך כלל. היא נשמרת בדפדפן במכשיר הזה. אם הדפדפן במצב פרטי או שהנתונים נמחקו, המונה יתחיל מאפס.' },
        { q: 'כמה מונים אפשר להפעיל יחד?', a: 'עד ארבעה, וכל אחד עם שם משלו.' },
        { q: 'אפשר לספור בלי עכבר?', a: 'כן. במחשב, כשאף כפתור לא מסומן, רווח או Enter מוסיפים אחד. בטלפון פשוט לוחצים על הכפתור הגדול.' },
        { q: 'איך מורידים מספר אם טעיתי?', a: 'לוחצים על המינוס. המונה לא יורד מתחת לאפס.' },
      ],
      related: [
        ['לוח תוצאות', '/tools/scoreboard', 'ניקוד לקבוצות במשחק'],
        ['סטופר', '/tools/stopwatch', 'מודדים זמן לצד הספירה'],
        ['טיימר ספירה לאחור', '/tools/countdown-timer', 'כמה הקפות בדקה?'],
      ],
    },
  },

  'online-protractor': {
    Component: Protractor,
    h1: '📐 מד זווית',
    title: 'מד זווית אונליין — מודדים זווית וגוררים',
    description: 'מד זווית אונליין מ־0 עד 180 ואפשר גם עד 360 מעלות: גוררים את הזרוע ורואים את הזווית במעלות ואת סוגה: חדה, ישרה, קהה או שטוחה. חינם.',
    lead: 'מד זווית אונליין מראה כמה מעלות יש בזווית, ובדף הזה גוררים זרוע על חצי עיגול של 0 עד 180 (או עיגול מלא של 360) ורואים בזמן אמת את המספר ואת סוג הזווית.',
    guide: {
      title: 'מד זווית אונליין: איך לומדים סוגי זוויות',
      intro: [
        'זווית נמדדת במעלות. זווית ישרה היא 90° (פינה של דף או של שולחן), זווית חדה קטנה מ־90°, זווית קהה גדולה מ־90° וקטנה מ־180°, וזווית שטוחה היא בדיוק 180°, כלומר קו ישר. זווית גדולה מ־180° נקראת קעורה, וסיבוב שלם הוא 360°. את הכללים האלה לומדים בכיתות ד׳–ו׳, ואפשר לראות אותם כאן ברגע שגוררים.',
        'שימו לב: גודל המד על המסך משתנה בין מכשירים והוא לא מכויל, כך שאי אפשר למדוד איתו חפץ אמיתי או לצייר במדויק על דף. הוא נועד ללמידה: להבין איך נראית זווית של 30°, 90° או 135°, ולבדוק הערכות. למדידה אמיתית השתמשו במד זווית פיזי.',
      ],
      steps: [
        'גוררים את העיגול הצהוב סביב הקשת, או לוחצים במקום כלשהו על המד.',
        'קוראים את הזווית במעלות מתחת למד, ואת הסוג שלה.',
        'לדיוק של מעלה אחת, מסמנים את העיגול ולוחצים על החצים במקלדת. עם Shift קופצים 10 מעלות.',
        'לזוויות גדולות מ־180° לוחצים על “מד זווית 360°”.',
      ],
      ideasTitle: 'משחקים בכיתה',
      ideas: [
        ['נחשו את הזווית', 'אחד מכוון זווית והשאר מנחשים לפני שהמספר נחשף: חדה, קהה, ישרה?'],
        ['זוויות בשעון', 'מה הזווית בין המחוגים בשעה 3:00? ובשעה 6:00? בודקים כאן.'],
        ['חפשו בכיתה', 'ילדים מחפשים פינות חדות, ישרות וקהות בחדר ומתארים אותן במעלות.'],
        ['כמה מעלות הסתובבתי?', 'סיבוב חצי הוא 180° וסיבוב רבע הוא 90°, כדי לחבר בין תנועה למספר.'],
      ],
      tips: ['אפשר להחזיק דף נייר מול המסך ולהשוות פינה ישרה ל־90°.'],
      faq: [
        { q: 'איך קוראים מד זווית?', a: 'מניחים את קצה אחד על הקו האפס ורואים איפה הקו השני פוגש את הסקאלה. כאן הזרוע מציגה את המספר ישירות מתחת למד.' },
        { q: 'מה ההבדל בין זווית חדה לקהה?', a: 'חדה קטנה מ־90°, קהה גדולה מ־90° אבל קטנה מ־180°. ב־90° בדיוק היא נקראת ישרה.' },
        { q: 'האם המד מדויק לשימוש במדידה אמיתית?', a: 'לא. גודל המד על המסך אינו מכויל, והוא נועד להמחשה וללמידה. למדידה אמיתית משתמשים במד זווית פיזי.' },
        { q: 'כמה מעלות יש בעיגול שלם?', a: '360 מעלות. חצי עיגול הוא 180° ורבע עיגול הוא 90°.' },
      ],
      related: [
        ['נייר גרפים', '/printables/graph-paper', 'לצייר זוויות על דף משבצות'],
        ['סטופר', '/tools/stopwatch', 'מדידות אחרות בכיתה'],
        ['קריאה', '/reading', 'עוד חומרי לימוד'],
      ],
    },
  },

  'speed-reading-test': {
    Component: SpeedReadingTest,
    h1: '📖 מבחן קריאה מהירה',
    title: 'מבחן קריאה מהירה בעברית — מילים בדקה והבנה',
    description: 'מבחן קריאה מהירה בעברית עם קטעים לכיתות ב׳–ג׳, ד׳–ו׳ ולמבוגרים: קוראים, לוחצים סיימתי, ורואים מילים בדקה וציון הבנה. חינם ובלי הרשמה.',
    lead: 'מבחן קריאה מהירה מודד כמה מילים בדקה אתם קוראים, ובדף הזה בוחרים קטע בעברית, קוראים ולוחצים “סיימתי”, ואז עונים על שלוש שאלות הבנה ורואים מילים בדקה יחד עם הציון.',
    guide: {
      title: 'איך בודקים מהירות קריאה בעברית',
      intro: [
        'קצב קריאה נמדד במילים בדקה, אבל מספר לבדו לא אומר הרבה: אם קראתם מהר ולא הבנתם, זו לא קריאה טובה. לכן אחרי כל קטע יש שלוש שאלות הבנה. המטרה היא שילוב: קצב נוח, והבנה גבוהה. הקטעים כאן נכתבו במיוחד לדף, בשלוש רמות: כיתות ב׳–ג׳, כיתות ד׳–ו׳ ומבוגרים.',
        'הטווחים הנפוצים משוערים בלבד, וקצב הקריאה משתנה מאוד לפי הטקסט, הניקוד, העייפות והעניין. ילדים בכיתות ב׳–ג׳ קוראים לרוב בערך 50–100 מילים בדקה, בכיתות ד׳–ו׳ בערך 100–150, ומבוגרים בערך 200–250 בעברית. מי שלמעלה או למטה אינו “חריג”. המבחן אינו כלי אבחון: אם יש חשש לקושי בקריאה, פנו למורה או לאנשי מקצוע.',
      ],
      steps: [
        'בוחרים את הקטע שמתאים לגיל.',
        'לוחצים “מתחילים” וקוראים בשקט, בקצב רגיל, בלי למהר.',
        'כשסיימתם, לוחצים “סיימתי”. הטקסט נעלם.',
        'עונים על שלוש שאלות הבנה ולוחצים “לתוצאה”.',
      ],
      ideasTitle: 'מה עושים עם התוצאה',
      ideas: [
        ['מתחרים בעצמנו', 'חוזרים על המבחן אחרי שבוע של קריאה יומית ורואים אם הקצב והציון השתנו.'],
        ['שיחה בכיתה', 'אחרי הקריאה כל אחד מספר במילים שלו על מה היה הקטע, וזה מחזק הבנה.'],
        ['זוגות', 'ילד קורא והשני מודד זמן, ואז מחליפים.'],
        ['קריאה יומית', 'עשר דקות קריאה בכל יום משפרות קצב והבנה יותר מכל טריק.'],
      ],
      tips: ['קראו כמו שאתם קוראים בדרך כלל, כי דילוג על מילים משבש את התוצאה.'],
      faq: [
        { q: 'כמה מילים בדקה זה קצב קריאה תקין?', a: 'אין מספר אחד. בכיתות ב׳–ג׳ נפוץ בערך 50–100, בכיתות ד׳–ו׳ בערך 100–150, ובמבוגרים בערך 200–250 מילים בדקה. הטווחים משוערים בלבד.' },
        { q: 'איך מחשבים מילים בדקה?', a: 'מספר המילים בקטע מחולק בזמן הקריאה בדקות. למשל קטע של 120 מילים שנקרא ב־60 שניות נותן 120 מילים בדקה.' },
        { q: 'האם זה מבחן אבחון לקשיי קריאה?', a: 'לא. זה כלי תרגול והתעניינות. אם יש חשש לקושי בקריאה, פנו למורה או לאנשי מקצוע.' },
        { q: 'איך משפרים את קצב הקריאה?', a: 'קוראים הרבה, בטקסטים שמתאימים לרמה ומעניינים, ומתרגלים קריאה בלי להחזיר את העין אחורה. הבנה חשובה יותר ממהירות.' },
      ],
      related: [
        ['קריאה', '/reading', 'סיפורים וחומרי קריאה'],
        ['סטופר', '/tools/stopwatch', 'מדידת זמן קריאה בקול'],
        ['טיימר', '/tools/timer', 'קריאה שקטה מוגבלת בזמן'],
      ],
    },
  },

  'pixel-art-maker': {
    Component: PixelArtMaker,
    h1: '👾 ציור פיקסלים',
    title: 'ציור פיקסלים אונליין — פיקסל ארט והורדת PNG',
    description: 'צרו פיקסל ארט אונליין: רשת של 8, 16, 24 או 32, שש־עשרה צבעים, מחק, דלי צבע והורדת התמונה כקובץ PNG. חינם, בלי הרשמה ובלי הורדת תוכנה.',
    lead: 'ציור פיקסלים הוא ציור על רשת של ריבועים קטנים, ובדף הזה בוחרים גודל רשת וצבע, מציירים בגרירה, ממלאים עם דלי ומורידים את היצירה כקובץ PNG.',
    guide: {
      title: 'פיקסל ארט: איך מציירים ומה עושים עם זה',
      intro: [
        'פיקסל ארט הוא ציור שבנוי מריבועים קטנים, כמו משחקי המחשב הישנים. כל ריבוע הוא צבע אחד, ולכן אין צורך ביד חזקה: מחליטים איזה ריבוע לצבוע ומרכיבים תמונה. אפשר להתחיל מרשת קטנה של 8×8 לילדים צעירים, ולעבור ל־32×32 לפרטים עדינים. שינוי גודל הרשת מנקה את הלוח.',
        'הכלי מתאים גם ללמידה: ציור סימטרי מלמד על ציר סימטריה, ומשימות עם קואורדינטות (“צבעו את המשבצת שורה 3, עמודה 5”) מתרגלות מערכת צירים. בסוף הורדת PNG נותנת תמונה שאפשר להדפיס, לשלוח או להדביק במצגת. הציור לא נשמר בדף אחרי רענון, ולכן כדאי להוריד אותו לפני שיוצאים.',
      ],
      steps: [
        'בוחרים גודל רשת: 8, 16, 24 או 32.',
        'לוחצים על צבע בפלטה וגוררים על הרשת כדי לצבוע, בעכבר או באצבע.',
        'לשטח גדול, לוחצים “דלי צבע” ואז על אזור. לתיקון לוחצים “מחק”.',
        'מסיימים ולוחצים “הורדת PNG”. רקע התמונה לבן.',
      ],
      ideasTitle: 'רעיונות לציור',
      ideas: [
        ['אימוג׳י בפיקסלים', 'מציירים לב, פרצוף מחייך או כוכב על רשת של 16.'],
        ['סימטריה', 'מציירים חצי פרפר, וחבר משלים את החצי השני כמראה.'],
        ['קואורדינטות', 'מכתיבים “שורה 2, עמודה 4” כדי לשחזר ציור, כמו במשחק ספינות.'],
        ['שם בפיקסלים', 'כותבים אות או שם על רשת 24 ומקשטים סביבו.'],
      ],
      tips: ['מתחילים בקווי המתאר ורק אחר כך ממלאים בצבע.'],
      faq: [
        { q: 'מהו פיקסל ארט?', a: 'ציור שבנוי מריבועים קטנים בצבע אחד כל אחד, בסגנון דומה למשחקי מחשב ישנים.' },
        { q: 'איך מורידים את הציור?', a: 'לוחצים על “הורדת PNG” והקובץ נשמר במכשיר, עם רקע לבן.' },
        { q: 'כמה צבעים אפשר להשתמש?', a: 'בפלטה יש 16 צבעים בסיסיים ועוד מחק. אפשר לשלב ביניהם ליצירת תמונות שלמות.' },
        { q: 'האם הציור נשמר כשסוגרים את הדף?', a: 'לא. כדי לשמור אותו, הורידו אותו כקובץ PNG לפני שיוצאים.' },
      ],
      related: [
        ['נייר גרפים', '/printables/graph-paper', 'לתכנן ציור על דף משבצות'],
        ['סטופר', '/tools/stopwatch', 'אתגר ציור מוגבל בזמן'],
        ['טיימר', '/tools/timer', 'מי מצייר הכי יפה בחמש דקות?'],
      ],
    },
  },

  'drum-kit': {
    Component: DrumKit,
    h1: '🥁 תופים',
    title: 'תופים אונליין — מערכת תופים בדפדפן עם מקלדת',
    description: 'מערכת תופים אונליין עם שמונה כלים: בס, סנר, היי־האט, טום, קראש, מחיאת כף וקאובל. מנגנים במקלדת או במגע, בלי הורדה ובלי הרשמה. חינם.',
    lead: 'תופים אונליין היא מערכת תופים בדפדפן שנוצרת בלי קבצי שמע, ובה שמונה משטחים שמנגנים בלחיצה, במגע או במקשי המקלדת A S D F J K L ו־;.',
    guide: {
      title: 'איך מנגנים על תופים אונליין',
      intro: [
        'במערכת תופים אמיתית יש כמה כלים בסיסיים, וכולם כאן. הבס נותן את הפעימה העמוקה, הסנר את ה“טאק” שבאמצע, והיי־האט (סגור לצליל קצר ופתוח לצליל ארוך) מחזיק את הקצב. הטום והקראש הם לסיומים, ומחיאת כף וקאובל מוסיפים צבע. כל הצלילים מסונתזים בדפדפן ולכן אינם מושלמים כמו הקלטה, אבל הם מגיבים מיד.',
        'במחשב מנגנים עם שמונה מקשים בשורה האמצעית: A S D F ביד שמאל ו־J K L ו־; ביד ימין, ואפשר גם כשהמקלדת מוגדרת לעברית. בטלפון נוגעים במשטחים, ואפשר להשתמש בכמה אצבעות. הצליל מתחיל אחרי ההקשה הראשונה, כי דפדפנים מאפשרים שמע רק אחרי פעולה של המשתמש. אם אין צליל, בדקו את עוצמת המכשיר ושהוא לא במצב שקט.',
      ],
      steps: [
        'לוחצים על משטח כלשהו, או על אחד המקשים A S D F J K L ;. ההקשה הראשונה מפעילה את הצליל.',
        'מתחילים בקצב פשוט: בס, סנר, בס, סנר.',
        'מוסיפים היי־האט בין המכות כדי לקבל קצב רוק בסיסי.',
        'מנסים קראש בסוף קטע, וטום לתופף בין חלקים.',
      ],
      ideasTitle: 'רעיונות לנגינה',
      ideas: [
        ['קצב רוק', 'בס, היי־האט, סנר, היי־האט, וחוזרים. שמונה פעמים.', ],
        ['הד קצב', 'מתופפים קצב ואחר מנסה לחזור עליו, כמו משחק זיכרון.'],
        ['שיר בכיתה', 'ילד מתופף ברקע ללווי שיר של הכיתה.'],
        ['תרגול קצב', 'מתופפים יחד עם מטרונום כדי להרגיש קצב קבוע.'],
      ],
      tips: ['אם יש השהיה במכשיר, נסו לסגור לשוניות אחרות ולהשתמש בדפדפן עדכני.'],
      faq: [
        { q: 'האם אפשר לנגן בתופים אונליין בלי הורדה?', a: 'כן. הצלילים נוצרים ישר בדפדפן, בלי קבצים ובלי תוכנה.' },
        { q: 'איזה מקשים מנגנים?', a: 'A S D F J K L ו־; מנגנים את שמונת המשטחים משמאל לימין. זה עובד גם כשהמקלדת בעברית.' },
        { q: 'למה אין צליל?', a: 'ודאו שהגדרת עוצמת המכשיר גבוהה ושאינו במצב שקט, והקישו על משטח, כי הצליל מתחיל אחרי הקשה ראשונה.' },
        { q: 'אפשר לנגן בכמה אצבעות בטלפון?', a: 'כן, בדרך כלל. כל נגיעה על משטח מנגנת את הצליל שלו.' },
      ],
      related: [
        ['מטרונום', '/music/metronome', 'לשמור על קצב קבוע'],
        ['פסנתר', '/music/piano', 'משלבים לחן עם התיפוף'],
        ['סטופר', '/tools/stopwatch', 'כמה מכות תצליחו בדקה?'],
      ],
    },
  },
}
