import { useEffect, useRef, useState } from 'react'

const BOX = 'w-full wobbly-sm border-[3px] border-[var(--border)] bg-[var(--card)] p-3 text-lg leading-relaxed'
const BTN = 'wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] px-5 py-2 font-display font-bold cursor-pointer disabled:opacity-50'
const ON = 'bg-[var(--accent)] text-[var(--accent-foreground)]'
const OFF = 'bg-[var(--card)]'
const WARN = 'mt-3 wobbly-sm border-[3px] border-[var(--border)] bg-[var(--card)] p-3 text-center'

const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const hhmmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${mmss(s % 3600)}` }
function save(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* ---------- מקליט קול ---------- */
function VoiceRecorder() {
  const [state, setState] = useState('idle') // idle | rec | paused
  const [secs, setSecs] = useState(0)
  const [items, setItems] = useState([])
  const [err, setErr] = useState('')
  const rec = useRef(null), stream = useRef(null), chunks = useRef([]), secsRef = useRef(0), urls = useRef([])
  const supported = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

  useEffect(() => {
    if (state !== 'rec') return
    const id = setInterval(() => { secsRef.current += 1; setSecs(secsRef.current) }, 1000)
    return () => clearInterval(id)
  }, [state])

  useEffect(() => () => {
    const r = rec.current
    if (r && r.state !== 'inactive') { r.onstop = null; r.stop() }
    stream.current?.getTracks().forEach(t => t.stop())
    urls.current.forEach(u => URL.revokeObjectURL(u))
  }, [])

  const start = async () => {
    setErr('')
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (e) {
      setErr(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'אין הרשאה למיקרופון. לחצו על סמל המנעול ליד כתובת האתר, אפשרו מיקרופון ונסו שוב.' : 'לא נמצא מיקרופון במכשיר הזה.')
      return
    }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported(t))
    const r = new MediaRecorder(stream.current, type ? { mimeType: type } : undefined)
    chunks.current = []; secsRef.current = 0; setSecs(0)
    r.ondataavailable = e => { if (e.data.size) chunks.current.push(e.data) }
    r.onstop = () => {
      const mime = r.mimeType || type || 'audio/webm'
      const blob = new Blob(chunks.current, { type: mime })
      const url = URL.createObjectURL(blob)
      urls.current.push(url)
      const ext = mime.includes('ogg') ? 'ogg' : mime.includes('mp4') ? 'm4a' : 'webm'
      setItems(list => [{ id: url, url, blob, ext, len: secsRef.current, at: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }) }, ...list])
      stream.current?.getTracks().forEach(t => t.stop())
      setState('idle')
    }
    r.start()
    rec.current = r
    setState('rec')
  }
  const toggle = () => {
    const r = rec.current
    if (state === 'rec') { r.pause(); setState('paused') } else { r.resume(); setState('rec') }
  }
  const remove = it => { URL.revokeObjectURL(it.url); setItems(l => l.filter(x => x.id !== it.id)) }

  if (!supported) return <p className={WARN}>הדפדפן הזה לא תומך בהקלטה. נסו כרום, אדג׳ או פיירפוקס עדכניים.</p>
  return (
    <div className="text-center">
      <p aria-live="polite" className="font-display text-6xl tabular-nums my-4" dir="ltr">{mmss(secs)}</p>
      <p aria-live="polite" className="mb-3 text-[var(--muted-foreground)]">{state === 'rec' ? '🔴 מקליטים...' : state === 'paused' ? '⏸️ בהפסקה' : 'מוכנים להקלטה'}</p>
      <div className="flex flex-wrap gap-2 justify-center">
        {state === 'idle'
          ? <button type="button" onClick={start} className={`${BTN} ${ON}`}>⏺️ התחלת הקלטה</button>
          : <>
            <button type="button" onClick={toggle} className={`${BTN} ${OFF}`}>{state === 'rec' ? '⏸️ הפסקה' : '▶️ המשך'}</button>
            <button type="button" onClick={() => rec.current.stop()} className={`${BTN} ${ON}`}>⏹️ עצירה ושמירה</button>
          </>}
      </div>
      {err && <p role="alert" className={WARN}>{err}</p>}
      <p className="mt-3 text-sm text-[var(--muted-foreground)]">ההקלטות נשארות בדפדפן בלבד, לא נשלחות לשום מקום ונעלמות כשסוגרים את הדף. הורידו כל הקלטה שרוצים לשמור.</p>
      <ul className="mt-4 space-y-3 text-start" aria-label="ההקלטות שלכם">
        {items.map((it, i) => (
          <li key={it.id} className={BOX}>
            <p className="font-bold mb-2">הקלטה {items.length - i} · {it.at} · {mmss(it.len)}</p>
            <audio controls src={it.url} className="w-full" />
            <div className="flex flex-wrap gap-2 mt-2">
              <button type="button" onClick={() => save(it.blob, `recording-${items.length - i}.${it.ext}`)} className={`${BTN} ${OFF}`}>⬇️ הורדה ({it.ext})</button>
              <button type="button" onClick={() => remove(it)} className={`${BTN} ${OFF}`} aria-label={`מחיקת הקלטה ${items.length - i}`}>🗑️ מחיקה</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- פנקס רשימות ---------- */
const NOTE_KEY = 'ugabuga-notepad'

function Notepad() {
  const [text, setText] = useState(() => { try { return localStorage.getItem(NOTE_KEY) || '' } catch { return '' } })
  const [size, setSize] = useState(18)
  useEffect(() => {
    const id = setTimeout(() => { try { localStorage.setItem(NOTE_KEY, text) } catch { /* storage blocked: the note stays on screen only */ } }, 400)
    return () => clearTimeout(id)
  }, [text])
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const clear = () => { if (text && window.confirm('למחוק את כל הרשימה? אי אפשר לשחזר.')) setText('') }
  return (
    <div>
      <label htmlFor="np-in" className="block font-bold mb-1">הרשימות שלכם</label>
      <textarea id="np-in" className={`${BOX} min-h-[280px]`} style={{ fontSize: size }} value={text} onChange={e => setText(e.target.value)} placeholder="כתבו כאן. הכול נשמר אוטומטית." />
      <p aria-live="polite" className="mt-2 text-center text-[var(--muted-foreground)]">{words} מילים · {text.length} תווים</p>
      <div className="flex flex-wrap gap-2 justify-center mt-3">
        <button type="button" onClick={() => setSize(s => Math.max(12, s - 2))} className={`${BTN} ${OFF}`} aria-label="הקטנת הגופן">א−</button>
        <button type="button" onClick={() => setSize(s => Math.min(40, s + 2))} className={`${BTN} ${OFF}`} aria-label="הגדלת הגופן">א+</button>
        <button type="button" onClick={() => save(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'notes.txt')} disabled={!text} className={`${BTN} ${OFF}`}>⬇️ הורדה כקובץ txt</button>
        <button type="button" onClick={clear} disabled={!text} className={`${BTN} ${OFF}`}>🗑️ ניקוי</button>
      </div>
      <p className="mt-3 text-sm text-center text-[var(--muted-foreground)]">הטקסט נשמר רק במכשיר ובדפדפן הזה. בדפדפן אחר, במכשיר אחר או אחרי ניקוי נתוני האתר הוא לא יופיע. לשמירה בטוחה הורידו קובץ.</p>
    </div>
  )
}

/* ---------- שעון מעורר ---------- */
const PATTERNS = {
  classic: [[880, 0, 0.15], [880, 0.25, 0.15], [880, 0.5, 0.15]],
  melody: [[523, 0, 0.2], [659, 0.25, 0.2], [784, 0.5, 0.35]],
  siren: [[600, 0, 0.3], [900, 0.3, 0.3], [600, 0.6, 0.3], [900, 0.9, 0.3]],
}
const SOUND_NAMES = [['classic', 'צפצוף'], ['melody', 'מנגינה'], ['siren', 'סירנה']]

function AlarmClock() {
  const [time, setTime] = useState('07:00')
  const [sound, setSound] = useState('classic')
  const [target, setTarget] = useState(null)
  const [ringing, setRinging] = useState(false)
  const [now, setNow] = useState(Date.now())
  const ctx = useRef(null)

  const play = () => {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx.current ||= new AC()
    const c = ctx.current
    c.resume?.()
    PATTERNS[sound].forEach(([f, at, d]) => {
      const o = c.createOscillator(), g = c.createGain()
      o.type = sound === 'melody' ? 'sine' : 'square'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, c.currentTime + at)
      g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + at + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + d)
      o.connect(g).connect(c.destination)
      o.start(c.currentTime + at); o.stop(c.currentTime + at + d + 0.05)
    })
  }

  useEffect(() => {
    const id = setInterval(() => { const t = Date.now(); setNow(t); if (target && !ringing && t >= target) setRinging(true) }, 1000)
    return () => clearInterval(id)
  }, [target, ringing])

  useEffect(() => {
    if (!ringing) return
    play()
    const id = setInterval(play, 2500)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ringing, sound])

  useEffect(() => {
    const orig = document.title
    if (ringing) document.title = '⏰ הגיע הזמן!'
    else if (target) document.title = `⏰ ${hhmmss(target - now)}`
    return () => { document.title = orig }
  }, [ringing, target, now])

  useEffect(() => () => { ctx.current?.close?.() }, [])

  const arm = () => {
    const [h, m] = time.split(':').map(Number)
    const d = new Date(); d.setHours(h, m, 0, 0)
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1)
    play() // unlocks audio inside the click, and lets the user hear the volume
    setTarget(d.getTime()); setRinging(false)
  }
  const stop = () => { setTarget(null); setRinging(false) }
  const snooze = () => { setTarget(Date.now() + 5 * 60000); setRinging(false) }

  return (
    <div className="text-center">
      <p className="font-display text-6xl tabular-nums my-4" dir="ltr" aria-label="השעה עכשיו">{new Date(now).toLocaleTimeString('he-IL', { hour12: false })}</p>
      <div className="flex flex-wrap gap-3 justify-center items-end">
        <label className="font-bold">שעת הצלצול<input type="time" value={time} onChange={e => setTime(e.target.value)} disabled={!!target} className={`${BOX} block mt-1 min-h-[48px] text-center`} dir="ltr" /></label>
      </div>
      <div role="radiogroup" aria-label="צליל" className="flex flex-wrap gap-2 justify-center my-3">
        {SOUND_NAMES.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={sound === id} onClick={() => setSound(id)} className={`${BTN} ${sound === id ? ON : OFF}`}>{name}</button>)}
        <button type="button" onClick={play} className={`${BTN} ${OFF}`}>🔈 שמיעה</button>
      </div>
      {ringing ? (
        <div role="alert" className="flex flex-wrap gap-2 justify-center">
          <button type="button" onClick={stop} className={`${BTN} ${ON}`}>⏹️ עצירה</button>
          <button type="button" onClick={snooze} className={`${BTN} ${OFF}`}>😴 נודניק 5 דקות</button>
        </div>
      ) : target ? (
        <div>
          <p aria-live="polite" className="text-xl mb-2">מצלצל בעוד <b dir="ltr">{hhmmss(target - now)}</b></p>
          <button type="button" onClick={stop} className={`${BTN} ${OFF}`}>ביטול השעון</button>
        </div>
      ) : <button type="button" onClick={arm} className={`${BTN} ${ON}`}>⏰ הפעלת שעון</button>}
      <p className={WARN}><b>חשוב:</b> השעון עובד רק כשהלשונית נשארת פתוחה, המכשיר ער (לא ננעל ולא נכבה) והשמע לא מושתק. לא להסתמך עליו להשכמה חשובה, כמו טיסה או בחינה.</p>
    </div>
  )
}

/* ---------- חיישני כיוון (מצפן ופלס) ---------- */
function useOrientation(events, onData) {
  const [status, setStatus] = useState('idle') // idle | wait | ok | denied | none
  const [on, setOn] = useState(false)
  const cb = useRef(onData)
  useEffect(() => { cb.current = onData })
  useEffect(() => {
    if (!on) return
    const h = e => { if (cb.current(e)) setStatus('ok') }
    events.forEach(n => window.addEventListener(n, h))
    const t = setTimeout(() => setStatus(s => (s === 'wait' ? 'none' : s)), 2500)
    return () => { events.forEach(n => window.removeEventListener(n, h)); clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on])
  const start = async () => {
    setStatus('wait')
    try {
      const D = window.DeviceOrientationEvent
      if (D && typeof D.requestPermission === 'function' && (await D.requestPermission()) !== 'granted') { setStatus('denied'); return }
    } catch { setStatus('denied'); return }
    setOn(true)
  }
  return [status, start]
}

function SensorNotice({ status }) {
  if (status === 'denied') return <p role="alert" className={WARN}>לא ניתנה הרשאה לחיישנים. באייפון: הגדרות ← Safari ← תנועה וכיוון, ואז רעננו את הדף.</p>
  if (status === 'none') return <p role="alert" className={WARN}>לא התקבל מידע מחיישן. צריך טלפון או טאבלט עם חיישן כיוון. במחשב נייח זה לא יעבוד.</p>
  return null
}

/* ---------- מצפן ---------- */
const DIRS = ['צפון', 'צפון־מזרח', 'מזרח', 'דרום־מזרח', 'דרום', 'דרום־מערב', 'מערב', 'צפון־מערב']
const CARDINAL = [['צפון', 0], ['מזרח', 90], ['דרום', 180], ['מערב', 270]]

function Compass() {
  const [heading, setHeading] = useState(0)
  const [status, start] = useOrientation(['deviceorientationabsolute', 'deviceorientation'], e => {
    let h = e.webkitCompassHeading
    if (h == null) {
      if (e.alpha == null || !(e.absolute || e.type === 'deviceorientationabsolute')) return false
      h = (360 - e.alpha) % 360
    }
    setHeading(h)
    return true
  })
  const h = Math.round(heading) % 360
  const polar = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)]
  return (
    <div className="text-center">
      {status !== 'ok' && <button type="button" onClick={start} disabled={status === 'wait'} className={`${BTN} ${ON}`}>{status === 'wait' ? 'מחכים לחיישן...' : '🧭 הפעלת מצפן'}</button>}
      <SensorNotice status={status} />
      <svg viewBox="0 0 200 200" className="mx-auto my-4 w-full max-w-[320px]" role="img" aria-label={`מצפן, הכיוון ${h} מעלות`}>
        <polygon points="100,2 94,16 106,16" fill="#e4572e" />
        <g transform={`rotate(${-heading} 100 100)`}>
          <circle cx="100" cy="100" r="84" fill="var(--card)" stroke="var(--border)" strokeWidth="4" />
          {Array.from({ length: 36 }, (_, i) => { const [x1, y1] = polar(i * 10, 84), [x2, y2] = polar(i * 10, i % 9 ? 77 : 70); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--border)" strokeWidth={i % 9 ? 1 : 2.5} /> })}
          <polygon points="100,28 92,100 108,100" fill="#e4572e" />
          <polygon points="100,172 92,100 108,100" fill="var(--border)" opacity="0.35" />
          {CARDINAL.map(([name, a]) => { const [x, y] = polar(a, 56); return <text key={name} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="800" fill={a ? 'var(--foreground)' : '#e4572e'} transform={`rotate(${heading} ${x} ${y})`}>{name}</text> })}
        </g>
        <circle cx="100" cy="100" r="5" fill="var(--border)" />
      </svg>
      {status === 'ok' && <p aria-live="polite" className="font-display text-4xl" dir="ltr">{h}° <span dir="rtl">{DIRS[Math.round(heading / 45) % 8]}</span></p>}
      {status === 'idle' && <p className="text-[var(--muted-foreground)]">צריך טלפון עם חיישן. לחצו על הכפתור ואשרו גישה לחיישני תנועה.</p>}
      <p className="mt-3 text-sm text-[var(--muted-foreground)]">המצפן בדפדפן משוער בלבד ואינו מתאים לניווט אמיתי. החזיקו את הטלפון ישר, והרחיקו אותו ממגנטים, מכסה מגנטי ומתכת. אם הכיוון נראה לא נכון, כיילו: הזיזו את הטלפון באוויר בתנועת ספרה 8 כמה פעמים.</p>
    </div>
  )
}

/* ---------- פלס ---------- */
const R = 90, MAX_TILT = 20 // the bubble reaches the edge at 20° of tilt

function Level() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const raw = useRef({ x: 0, y: 0 })
  const [status, start] = useOrientation(['deviceorientation'], e => {
    if (e.beta == null || e.gamma == null) return false
    raw.current = { x: e.gamma, y: e.beta }
    setTilt(raw.current)
    return true
  })
  const dx = tilt.x - offset.x, dy = tilt.y - offset.y
  const len = Math.hypot(dx, dy)
  const k = Math.min(1, len / MAX_TILT) * (R - 18) / (len || 1)
  const bx = -dx * k, by = -dy * k // the bubble floats to the high side
  const flat = Math.abs(dx) <= 1 && Math.abs(dy) <= 1
  return (
    <div className="text-center">
      {status !== 'ok' && <button type="button" onClick={start} disabled={status === 'wait'} className={`${BTN} ${ON}`}>{status === 'wait' ? 'מחכים לחיישן...' : '🫧 הפעלת פלס'}</button>}
      <SensorNotice status={status} />
      <svg viewBox="-100 -100 200 200" className="mx-auto my-4 w-full max-w-[300px]" role="img" aria-label="פלס עגול">
        <circle r={R} fill={flat && status === 'ok' ? '#76b041' : 'var(--card)'} stroke="var(--border)" strokeWidth="4" />
        <circle r="30" fill="none" stroke="var(--border)" strokeWidth="2" />
        <line x1="-R" x2={R} stroke="var(--border)" strokeWidth="1" opacity="0.4" />
        <line y1="-R" y2={R} stroke="var(--border)" strokeWidth="1" opacity="0.4" />
        <circle cx={bx} cy={by} r="16" fill="#ffc914" stroke="var(--border)" strokeWidth="3" />
      </svg>
      {status === 'ok' ? (
        <div aria-live="polite">
          <p className="font-display text-4xl">{flat ? 'ישר! ✅' : '↔ לא ישר'}</p>
          <p className="mt-2 text-xl" dir="ltr">X: {dx.toFixed(1)}° · Y: {dy.toFixed(1)}°</p>
          <div className="flex flex-wrap gap-2 justify-center mt-3">
            <button type="button" onClick={() => setOffset({ ...raw.current })} className={`${BTN} ${OFF}`}>🎯 כיול (הניחו על משטח ישר)</button>
            <button type="button" onClick={() => setOffset({ x: 0, y: 0 })} className={`${BTN} ${OFF}`}>איפוס כיול</button>
          </div>
        </div>
      ) : status === 'idle' && <p className="text-[var(--muted-foreground)]">צריך טלפון עם חיישן. הניחו אותו שטוח על המשטח שרוצים לבדוק.</p>}
      <p className="mt-3 text-sm text-[var(--muted-foreground)]">הדיוק משוער, בערך מעלה אחת. כדי לכייל, הניחו את הטלפון על משטח שיודעים שהוא ישר ולחצו על כיול.</p>
    </div>
  )
}

/* ---------- סרגל ---------- */
const RULER_KEY = 'ugabuga-ruler-pxmm', DEFAULT_PXMM = 96 / 25.4, CARD_MM = [85.6, 53.98]
const CM = 30

function Ruler() {
  const [saved, setSaved] = useState(() => { try { return +localStorage.getItem(RULER_KEY) || 0 } catch { return 0 } })
  const [pxmm, setPxmm] = useState(saved || DEFAULT_PXMM)
  const change = v => { setPxmm(v); try { localStorage.setItem(RULER_KEY, String(v)) } catch { /* not saved: still works this visit */ } setSaved(v) }
  const reset = () => { setPxmm(DEFAULT_PXMM); setSaved(0); try { localStorage.removeItem(RULER_KEY) } catch { /* nothing to clear */ } }
  const w = CM * 10 * pxmm
  const inches = Math.floor(CM / 2.54)
  const cmPath = Array.from({ length: CM * 10 + 1 }, (_, i) => { const x = i * pxmm, l = i % 10 ? (i % 5 ? 12 : 20) : 30; return `M${x} 0v${l}` }).join('')
  const inPath = Array.from({ length: inches * 8 + 1 }, (_, i) => { const x = i * 25.4 / 8 * pxmm, l = i % 8 ? (i % 4 ? 10 : i % 2 ? 14 : 18) : 30; return `M${x} 130v${-l}` }).join('')
  return (
    <div>
      <div className="overflow-x-auto wobbly-sm border-[3px] border-[var(--border)] bg-[#fff8d6]" dir="ltr" tabIndex={0} aria-label="סרגל, אפשר לגלול הצידה">
        <svg width={w + 20} height="130" viewBox={`-10 0 ${w + 20} 130`} role="img" aria-label="סרגל בסנטימטרים ובאינצ׳ים">
          <g stroke="#2e282a" strokeWidth="1">
            <path d={cmPath} />
            <path d={inPath} />
          </g>
          <g fontSize="12" fill="#2e282a" fontFamily="sans-serif">
            {Array.from({ length: CM + 1 }, (_, i) => <text key={i} x={i * 10 * pxmm + 3} y="44">{i}</text>)}
            {Array.from({ length: inches + 1 }, (_, i) => <text key={i} x={i * 25.4 * pxmm + 3} y="92">{i}</text>)}
            <text x="6" y="64" fontSize="11">ס״מ ↑</text>
            <text x="6" y="110" fontSize="11">אינץ׳ ↓</text>
          </g>
        </svg>
      </div>
      <h2 className="text-xl font-bold mt-6 mb-2 text-center">כיול לפי כרטיס אשראי</h2>
      <p className="text-center mb-2">הניחו כרטיס אשראי על המסך והזיזו את המחוון עד שהמסגרת מתאימה בדיוק לגודל הכרטיס (8.56 ס״מ על 5.4 ס״מ).</p>
      <div className="mx-auto my-3 border-[3px] border-dashed border-[var(--border)]" style={{ width: CARD_MM[0] * pxmm, height: CARD_MM[1] * pxmm, borderRadius: 3.2 * pxmm, maxWidth: 'none' }} aria-hidden="true" />
      <div className="flex items-center gap-3 justify-center">
        <label htmlFor="rl-s" className="font-bold">קטן</label>
        <input id="rl-s" type="range" min="2" max="10" step="0.01" value={pxmm} onChange={e => change(+e.target.value)} className="flex-1 max-w-sm min-h-[48px]" aria-label="התאמת גודל הסרגל לכרטיס" />
        <span className="font-bold">גדול</span>
      </div>
      <div className="text-center mt-3"><button type="button" onClick={reset} className={`${BTN} ${OFF}`}>איפוס</button></div>
      <p aria-live="polite" className="mt-3 text-sm text-center text-[var(--muted-foreground)]">{saved ? 'הסרגל מכויל וההגדרה נשמרה במכשיר הזה.' : 'לפני כיול הסרגל משוער בלבד (לפי 96 פיקסלים לאינץ׳), ובטלפונים הוא בדרך כלל לא מדויק. מומלץ לכייל.'}</p>
    </div>
  )
}

/* ---------- סורק QR ---------- */
const safeUrl = s => { try { const u = new URL(s.trim()); return /^https?:$/.test(u.protocol) ? u.href : null } catch { return null } }

function QrScanner() {
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState('')
  const [err, setErr] = useState('')
  const video = useRef(null), stream = useRef(null), raf = useRef(0), det = useRef(null)
  const supported = typeof window !== 'undefined' && 'BarcodeDetector' in window

  const stopCam = () => {
    cancelAnimationFrame(raf.current)
    stream.current?.getTracks().forEach(t => t.stop())
    stream.current = null
    setRunning(false)
  }
  useEffect(() => stopCam, [])

  const found = text => { stopCam(); setResult(text); setErr('') }
  const detector = () => (det.current ||= new window.BarcodeDetector({ formats: ['qr_code'] }))

  const startCam = async () => {
    setErr(''); setResult('')
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
    } catch (e) {
      setErr(e?.name === 'NotAllowedError' ? 'אין הרשאה למצלמה. אפשרו מצלמה בהגדרות הדפדפן ונסו שוב, או סרקו מקובץ תמונה.' : 'לא נמצאה מצלמה. אפשר לסרוק מקובץ תמונה.')
      return
    }
    const v = video.current
    v.srcObject = stream.current
    await v.play().catch(() => {})
    setRunning(true)
    const tick = async () => {
      if (!stream.current) return
      if (v.readyState >= 2) {
        try { const c = await detector().detect(v); if (c[0]?.rawValue) return found(c[0].rawValue) } catch { /* frame not ready: try the next one */ }
      }
      if (stream.current) raf.current = requestAnimationFrame(tick)
    }
    tick()
  }

  const fromFile = async e => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setErr(''); setResult('')
    try {
      const bmp = await createImageBitmap(f)
      const c = await detector().detect(bmp)
      bmp.close?.()
      if (c[0]?.rawValue) found(c[0].rawValue); else setErr('לא נמצא קוד QR בתמונה. נסו תמונה חדה יותר, שבה הקוד גדול וממלא את רוב התמונה.')
    } catch { setErr('אי אפשר לקרוא את הקובץ הזה. נסו תמונה בפורמט jpg או png.') }
  }

  if (!supported) return <p role="alert" className={WARN}>הדפדפן הזה (למשל ספארי באייפון או פיירפוקס) לא תומך בסריקת QR באתר. הדרך הכי קלה: פתחו את אפליקציית המצלמה של הטלפון וכוונו אל הקוד. היא תציג קישור ללחיצה.</p>
  const url = result && safeUrl(result)
  return (
    <div className="text-center">
      <video ref={video} playsInline muted aria-label="תצוגת מצלמה" className={`mx-auto w-full max-w-sm wobbly-sm border-[3px] border-[var(--border)] ${running ? '' : 'hidden'}`} />
      <div className="flex flex-wrap gap-2 justify-center my-3">
        {running
          ? <button type="button" onClick={stopCam} className={`${BTN} ${OFF}`}>⏹️ עצירת מצלמה</button>
          : <button type="button" onClick={startCam} className={`${BTN} ${ON}`}>📷 סריקה במצלמה</button>}
        <label className={`${BTN} ${OFF} inline-flex items-center`}>🖼️ סריקה מקובץ תמונה<input type="file" accept="image/*" onChange={fromFile} className="sr-only" /></label>
      </div>
      {running && <p aria-live="polite" className="text-[var(--muted-foreground)]">מכוונים את המצלמה אל קוד QR...</p>}
      {err && <p role="alert" className={WARN}>{err}</p>}
      {result && (
        <div aria-live="polite" className="mt-4">
          <p className="font-bold mb-1">נמצא קוד:</p>
          <output dir="auto" className={`${BOX} block break-all whitespace-pre-wrap`}>{result}</output>
          {url && (
            <>
              <p className={WARN}>⚠️ לפני שפותחים: בדקו שהכתובת מוכרת ובטוחה. קישורים בקודי QR יכולים להוביל לאתרים מזויפים.</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className={`${BTN} ${OFF} inline-flex items-center mt-3`}>🔗 פתיחת הקישור</a>
            </>
          )}
        </div>
      )}
      <p className="mt-4 text-sm text-[var(--muted-foreground)]">התמונה מהמצלמה נשארת במכשיר ולא נשלחת לשום מקום.</p>
    </div>
  )
}

const SEN = '/tools/world-clock'

export default {
  'voice-recorder': {
    Component: VoiceRecorder,
    h1: '⏺️ מקליט קול',
    title: 'מקליט קול אונליין — הקלטת שמע בחינם מהדפדפן',
    description: 'מקליטים קול ישר מהדפדפן, עם הפסקה והמשך, שומעים את ההקלטה ומורידים אותה כקובץ. בלי התקנה ובלי הרשמה, וההקלטה לא נשלחת לשום שרת.',
    lead: 'כאן מקליטים קול במיקרופון של המכשיר, מקשיבים להקלטה ומורידים אותה כקובץ, בלי להעלות אותה לשום מקום.',
    guide: {
      title: 'איך מקליטים קול בדפדפן',
      intro: [
        'המקליט משתמש במיקרופון של המחשב או הטלפון, אחרי שאתם מאשרים לדפדפן גישה אליו. ההקלטה נשמרת בזיכרון הדפדפן בלבד: היא לא עוברת לשרת של האתר ולא נשמרת אחרי סגירת הדף, ולכן כדאי להוריד כל הקלטה שחשובה לכם.',
        'פורמט הקובץ תלוי בדפדפן: כרום ואדג׳ שומרים webm, פיירפוקס שומר ogg וספארי שומר m4a. כל הפורמטים האלה נפתחים בנגנים נפוצים בטלפון ובמחשב. שימושי להקלטת קריאה בקול, תרגול הגייה, רעיון לשיר או הודעה קולית.',
      ],
      steps: ['לוחצים "התחלת הקלטה" ומאשרים גישה למיקרופון.', 'אפשר להפסיק רגע ולהמשיך באותה הקלטה.', 'לוחצים "עצירה ושמירה", ההקלטה מופיעה ברשימה.', 'מקשיבים, ואם מרוצים, מורידים. הקלטה שלא צריך אפשר למחוק.'],
      ideasTitle: 'רעיונות לשימוש',
      ideas: [['קוראים ומקשיבים', 'ילד מקליט את עצמו קורא פסקה, מקשיב ומזהה איפה אפשר לקרוא חלק יותר.'], ['תרגול אנגלית', 'מקליטים משפט באנגלית ומשווים להגייה של הדובר בשיעור.'], ['סיפור בהמשכים', 'כל ילד מקליט פרק קצר מהסיפור המשותף של הכיתה.']],
      tips: ['הקליטו בחדר שקט ובמרחק של כעשרה סנטימטרים מהמיקרופון.', 'אם אין צליל, בדקו במסך ההרשאות של הדפדפן שהמיקרופון מאושר.'],
      faq: [
        { q: 'איך מקליטים קול במחשב בלי תוכנה?', a: 'פותחים את המקליט בדפדפן, לוחצים התחלת הקלטה ומאשרים גישה למיקרופון. בסיום לוחצים עצירה ומורידים את הקובץ.' },
        { q: 'איפה נשמרת ההקלטה?', a: 'רק בזיכרון הדפדפן שלכם, והיא נעלמת כשסוגרים את הדף. כדי לשמור אותה צריך ללחוץ על הורדה.' },
        { q: 'למה הדפדפן לא מבקש גישה למיקרופון?', a: 'ייתכן שחסמתם את ההרשאה בעבר. לוחצים על סמל המנעול ליד כתובת האתר, מאפשרים מיקרופון ומרעננים את הדף.' },
        { q: 'באיזה פורמט מורידים את ההקלטה?', a: 'webm בכרום ובאדג׳, ogg בפיירפוקס ו־m4a בספארי. כולם נפתחים ברוב הנגנים.' },
      ],
      related: [['פנקס רשימות', '/tools/online-notepad', 'כותבים במקום להקליט'], ['שעון עצר', '/tools/stopwatch', 'מודדים כמה זמן הקלטתם']],
    },
  },
  'online-notepad': {
    Component: Notepad,
    h1: '🗒️ פנקס רשימות',
    title: 'פנקס רשימות אונליין — כותבים ושומרים אוטומטית',
    description: 'פנקס רשימות פשוט בדפדפן: הטקסט נשמר אוטומטית במכשיר, יש ספירת מילים ותווים, הגדלת גופן והורדה כקובץ txt. בלי הרשמה ובלי שרת.',
    lead: 'כאן כותבים רשימות, רעיונות וטיוטות, והטקסט נשמר אוטומטית במכשיר שלכם, עם ספירת מילים והורדה כקובץ.',
    guide: {
      title: 'איך עובד פנקס הרשימות',
      intro: [
        'כל מה שכתבתם נשמר אוטומטית באחסון המקומי של הדפדפן, מעט אחרי כל הקלדה. כשחוזרים לדף באותו מכשיר ובאותו דפדפן, הטקסט מחכה. שום דבר לא נשלח לשרת ולכן אין צורך בהרשמה, אבל גם אין גיבוי בענן.',
        'מכאן נובע הכלל החשוב: בדפדפן אחר, במכשיר אחר, בגלישה פרטית או אחרי ניקוי נתוני האתר, הפנקס יהיה ריק. טקסט שחשוב לכם, הורידו כקובץ txt. הספירה מראה כמה מילים ותווים יש, ושימושית לחיבורים עם הגבלת אורך.',
      ],
      steps: ['כותבים בתיבה. השמירה אוטומטית.', 'משנים את גודל הגופן עם א+ ו־א−.', 'מורידים כקובץ txt לגיבוי, או מנקים כדי להתחיל מחדש.'],
      ideasTitle: 'לכתוב בו',
      ideas: [['רשימת קניות', 'כותבים בטלפון בדרך לסופר, והרשימה נשארת גם אחרי סגירת הדפדפן.'], ['טיוטת חיבור', 'כותבים ומעקבים אחרי מספר המילים מול הדרישה.'], ['רעיונות לסיפור', 'מתעדים רעיונות כשהם צצים ואוספים אותם אחר כך.']],
      tips: ['אל תכתבו כאן סיסמאות או מידע אישי רגיש.', 'בדפדפן במצב פרטי הטקסט לא יישמר אחרי סגירת הלשונית.'],
      faq: [
        { q: 'האם הרשימות שלי נשמרות?', a: 'כן, באופן אוטומטי בדפדפן ובמכשיר שבהם כתבתם. הן לא נשמרות בענן ולא עוברות למכשירים אחרים.' },
        { q: 'למה הפנקס התרוקן?', a: 'כנראה ניקיתם נתוני אתרים, עברתם לדפדפן אחר או גלשתם במצב פרטי. מומלץ להוריד קובץ txt מדי פעם.' },
        { q: 'איך מורידים את הרשימה?', a: 'לוחצים "הורדה כקובץ txt" והדפדפן שומר קובץ טקסט שנפתח בכל מכשיר.' },
        { q: 'האם מישהו יכול לקרוא את מה שכתבתי?', a: 'הטקסט נשמר רק אצלכם בדפדפן ולא נשלח לשרת של האתר. מי שמשתמש באותו מכשיר ובאותו פרופיל יכול לראות אותו.' },
      ],
      related: [['מקליט קול', '/tools/voice-recorder', 'מקליטים במקום לכתוב'], ['שעון עצר', '/tools/stopwatch', 'מודדים זמן כתיבה'], ['טיימר', '/tools/countdown-timer', 'כותבים עד שהזמן נגמר']],
    },
  },
  'alarm-clock': {
    Component: AlarmClock,
    h1: '⏰ שעון מעורר',
    title: 'שעון מעורר אונליין — מגדירים שעה וצליל בדפדפן',
    description: 'שעון מעורר בדפדפן: בוחרים שעה ואחד משלושה צלילים, דוחים ב־5 דקות ורואים ספירה לאחור בשם הלשונית. שימו לב: הלשונית צריכה להישאר פתוחה.',
    lead: 'כאן מגדירים שעת צלצול, בוחרים צליל ומקבלים התראה בדפדפן, בתנאי שהלשונית פתוחה והמכשיר ער.',
    guide: {
      title: 'איך משתמשים בשעון המעורר בדפדפן',
      intro: [
        'השעון בודק פעם בשנייה אם הגיעה השעה, ומנגן צליל שנוצר בדפדפן עצמו, בלי קבצים ובלי שרת. הספירה לאחור מופיעה גם בשם הלשונית, כך שאפשר לראות כמה זמן נשאר גם כשעוברים ללשונית אחרת.',
        'יש לזה מגבלה אמיתית: דפדפן לא יכול להעיר מכשיר ישן או נעול. כדי שהצלצול ישמע, הלשונית צריכה להישאר פתוחה, המסך לא ננעל, המכשיר לא נכנס למצב שינה והשמע לא מושתק. בטלפון הדפדפן מאט לשוניות ברקע, ולכן לשימוש חשוב מומלץ שעון מעורר רגיל של הטלפון.',
      ],
      steps: ['בוחרים שעה ואחד משלושת הצלילים, ולוחצים "שמיעה" כדי לבדוק את העוצמה.', 'לוחצים "הפעלת שעון" ומשאירים את הלשונית פתוחה.', 'כשהשעון מצלצל אפשר לעצור או לדחות בחמש דקות.'],
      ideasTitle: 'מתי זה שימושי',
      ideas: [['תזכורת קצרה', 'מוציאים עוגיות מהתנור או מסיימים שיעורי בית בעוד חצי שעה.'], ['שעון לכיתה', 'צלצול לסיום הפעילות על מחשב המורה.'], ['שנת צהריים', 'ננעלים על שעה שבה צריך לקום, כשהמחשב ער.']],
      tips: ['בדקו את הצליל לפני שאתם סומכים על השעון.', 'אל תשתמשו בו להשכמה לטיסה, לבחינה או לתרופה.'],
      faq: [
        { q: 'האם השעון המעורר יצלצל כשהדפדפן ברקע?', a: 'ברוב המחשבים כן, כל עוד הלשונית פתוחה. בטלפון הדפדפן עלול להשהות לשוניות ברקע, ולכן אין להסתמך על זה.' },
        { q: 'למה אין צלצול כשהמסך נעול?', a: 'כשהמכשיר ננעל או נרדם, הדפדפן נעצר ואין מי שיפעיל את הצליל. השאירו את המסך דלוק.' },
        { q: 'איך דוחים את הצלצול?', a: 'בזמן הצלצול לוחצים "נודניק 5 דקות", והשעון יצלצל שוב אחרי חמש דקות.' },
        { q: 'מה אם הצליל לא נשמע?', a: 'בדקו שהמכשיר לא מושתק, שהעוצמה גבוהה, ולחצו על "שמיעה". דפדפנים מאפשרים צליל רק אחרי לחיצה בדף.' },
      ],
      related: [['טיימר', '/tools/countdown-timer', 'ספירה לאחור'], ['שעון עצר', '/tools/stopwatch', 'מודדים זמן'], ['שעון עולמי', SEN, 'מה השעה בעולם']],
    },
  },
  'online-compass': {
    Component: Compass,
    h1: '🧭 מצפן',
    title: 'מצפן אונליין — מצפן בטלפון עם כיוונים בעברית',
    description: 'מצפן בדפדפן של הטלפון: מראה צפון, מזרח, דרום ומערב ואת הכיוון במעלות. עובד עם חיישן המכשיר ואינו שולח מידע. שימו לב, הדיוק משוער בלבד.',
    lead: 'כאן הופכים את הטלפון למצפן: פותחים את הדף ורואים לאן פונה הטלפון בצפון, מזרח, דרום או מערב ובכמה מעלות.',
    guide: {
      title: 'איך המצפן בדפדפן עובד',
      intro: [
        'בטלפונים יש חיישן מגנטי שמזהה את השדה המגנטי של כדור הארץ, והדפדפן יכול לקרוא ממנו כיוון. המצפן מסובב רוז רוחות על המסך כך שהצפון תמיד מצביע לצפון האמיתי של המגנט, ומציג את הכיוון במעלות: 0 הוא צפון, 90 מזרח, 180 דרום ו־270 מערב.',
        'באייפון צריך לאשר גישה לחיישני תנועה כשלוחצים על הכפתור. במחשב נייח אין חיישן ולכן המצפן לא יעבוד. הדיוק משוער: ברזל, מגנטים, כיסוי מגנטי ואפילו רכב משבשים את החיישן. לטיולים וניווט אמיתיים השתמשו במצפן מקצועי.',
      ],
      steps: ['פותחים את הדף בטלפון ולוחצים "הפעלת מצפן".', 'באייפון מאשרים גישה לחיישני תנועה.', 'מחזיקים את הטלפון שטוח וקוראים את הכיוון.', 'אם נראה שגוי, מכיילים בתנועת ספרה 8 באוויר.'],
      ideasTitle: 'פעילויות',
      ideas: [['חיפוש אוצר', 'מסתירים חפץ ונותנים הוראות כמו "לכו 10 צעדים לכיוון מערב".'], ['לאן פונה הכיתה?', 'בודקים לאיזה כיוון פונים החלון והלוח, ומשווים למפה.'], ['חמש רוחות', 'מצאו חפצים בבית שפונים לכל אחד מארבעת הכיוונים.']],
      tips: ['התרחקו ממגנטים, רמקולים וחפצי מתכת גדולים.', 'בתוך מבנה ורכב הקריאה פחות מדויקת, צאו החוצה אם אפשר.'],
      faq: [
        { q: 'איך משתמשים במצפן בטלפון?', a: 'פותחים את הדף בדפדפן ולוחצים על הכפתור, ובאייפון מאשרים גישה לחיישנים. מחזיקים את הטלפון שטוח וקוראים את הכיוון.' },
        { q: 'למה המצפן לא עובד במחשב?', a: 'במחשבים נייחים ובמרבית הניידים אין חיישן מגנטי. הכלי מיועד לטלפונים וטאבלטים.' },
        { q: 'למה הכיוון לא מדויק?', a: 'השדה המגנטי מושפע ממתכת ומגנטים. כיילו בתנועת ספרה 8, התרחקו מחפצים כאלה והחזיקו את הטלפון ישר.' },
        { q: 'האם אפשר לנווט עם זה?', a: 'לא לניווט אמיתי. הכלי להמחשה וללמידה, ובשטח צריך מצפן ייעודי ומפה.' },
      ],
      related: [['מצפן — שיעור על כיווני השמיים', '/learn/geography/compass', 'איך המצפן עובד'], ['פלס', '/tools/bubble-level', 'בודקים אם משטח ישר'], ['שעון עולמי', SEN, 'מה השעה בעולם']],
    },
  },
  'bubble-level': {
    Component: Level,
    h1: '🫧 פלס',
    title: 'פלס אונליין — בדיקת משטח ישר בעזרת הטלפון',
    description: 'פלס עגול בטלפון: בועה זזה לפי הטיית המכשיר, מעלות לכל ציר והודעת "ישר!" כשהמשטח מאוזן. כולל כיול. בלי התקנה, והדיוק משוער.',
    lead: 'כאן הופכים את הטלפון לפלס: מניחים אותו על משטח ורואים בבועה ובמעלות אם המשטח ישר.',
    guide: {
      title: 'איך פלס בטלפון עובד',
      intro: [
        'בטלפון יש חיישן שמודד את ההטיה שלו בשני צירים. הפלס מציג אותה כבועה בתוך עיגול: כשהבועה במרכז המשטח ישר, וככל שהיא קרובה לקצה ההטיה גדולה יותר. מתחת מופיעות המעלות של כל ציר, וכשהסטייה לא עוברת מעלה אחת מופיעה ההודעה "ישר!".',
        'הדיוק מוגבל: חיישן הטלפון אינו מכויל כמו כלי עבודה, ולכן יש הבדלים של מעלה או שתיים. אם הקריאה לא מתאפסת על משטח שאתם יודעים שהוא ישר, לחצו על כיול. לתליית מדף או לעבודה מדויקת השתמשו בפלס אמיתי.',
      ],
      steps: ['פותחים בטלפון ולוחצים "הפעלת פלס" (באייפון מאשרים גישה לחיישנים).', 'מניחים את הטלפון שטוח על המשטח לבדיקה.', 'קוראים את הבועה והמעלות. "ישר!" אומר שהסטייה עד מעלה אחת.', 'לכיול מניחים על משטח ישר ולוחצים "כיול".'],
      ideasTitle: 'לבדוק',
      ideas: [['שולחן ומדף', 'בודקים אם שולחן ההכנות לשיעורי בית מאוזן.'], ['תמונה על הקיר', 'מניחים את הקצה של הטלפון על המסגרת ומיישרים.'], ['משחק איזון', 'מי מחזיק את הבועה במרכז הכי הרבה זמן?']],
      tips: ['הניחו על הצד הארוך של הטלפון בלי כיסוי עבה.', 'כיול מחדש אחרי שמחליפים כיסוי.'],
      faq: [
        { q: 'איך משתמשים בפלס בטלפון?', a: 'פותחים את הדף, מפעילים ומניחים את הטלפון שטוח על המשטח. כשהבועה במרכז ומופיע "ישר!" המשטח מאוזן.' },
        { q: 'כמה הפלס בטלפון מדויק?', a: 'בערך בטווח של מעלה אחת עד שתיים אחרי כיול. לעבודות בנייה מומלץ פלס ייעודי.' },
        { q: 'מה זה כיול?', a: 'מניחים את הטלפון על משטח שידוע שהוא ישר, והכלי זוכר את הקריאה הנוכחית כאפס כדי לתקן סטייה של החיישן.' },
        { q: 'למה הפלס לא עובד במחשב?', a: 'במחשב אין חיישן הטיה. הכלי עובד בטלפונים ובטאבלטים.' },
      ],
      related: [['מצפן', '/tools/online-compass', 'כיוון הטלפון'], ['סרגל', '/tools/online-ruler', 'מודדים אורך'], ['מצפן — שיעור', '/learn/geography/compass', 'איך מצפן עובד']],
    },
  },
  'online-ruler': {
    Component: Ruler,
    h1: '📏 סרגל',
    title: 'סרגל אונליין — סרגל בסנטימטרים ואינצ׳ים על המסך',
    description: 'סרגל על המסך עם ס״מ, מילימטרים ואינצ׳ים. מכיילים אותו מול כרטיס אשראי לגודל אמיתי, וההגדרה נשמרת במכשיר. בלי התקנה ובחינם.',
    lead: 'כאן מקבלים סרגל על המסך בסנטימטרים ובאינצ׳ים, ומכיילים אותו מול כרטיס אשראי כדי שיימדוד באמת.',
    guide: {
      title: 'איך מכיילים סרגל על המסך',
      intro: [
        'מסך לא יודע כמה גדול הוא באמת: הדפדפן רק יודע שפיקסל אחד הוא כ־1/96 אינץ׳, וזה נכון בערך. בטלפונים ובמסכים חדשים ההפרש יכול להיות גדול, ולכן בלי כיול הסרגל משוער בלבד.',
        'הדרך הפשוטה לכייל: כרטיס אשראי הוא בגודל סטנדרטי, 85.6 מ״מ על 54 מ״מ. מניחים כרטיס על המסך ומזיזים את המחוון עד שהמסגרת המקווקוות זהה לכרטיס. מאותו רגע המילימטרים מדויקים למסך הזה, וההגדרה נשמרת בדפדפן.',
      ],
      steps: ['מניחים כרטיס אשראי על המסגרת המקווקוות.', 'מזיזים את המחוון עד שהמסגרת וגודל הכרטיס זהים.', 'משתמשים בסרגל למעלה, בס״מ או באינצ׳ים. ההגדרה נשמרת.'],
      ideasTitle: 'למדוד',
      ideas: [['חפצים קטנים', 'מודדים עיפרון, מחק או עלה מהגינה.'], ['הערכה ובדיקה', 'מנחשים אורך של חפץ, ואז מודדים ובודקים כמה טעינו.'], ['המרה', 'מוצאים כמה סנטימטרים יש באינץ׳ אחד (2.54).']],
      tips: ['כייל בנפרד בכל מכשיר, כי כל מסך שונה.', 'אחרי שינוי זום או רזולוציה, כיילו שוב.'],
      faq: [
        { q: 'האם סרגל על המסך מדויק?', a: 'רק אחרי כיול. בלי כיול הסרגל מבוסס על 96 פיקסלים לאינץ׳ וההפרש עלול להיות משמעותי, במיוחד בטלפונים.' },
        { q: 'איך מכיילים סרגל לפי כרטיס אשראי?', a: 'מניחים כרטיס על המסך ומזיזים את המחוון עד שהמסגרת תואמת. הכרטיס הסטנדרטי רחב 85.6 מ״מ.' },
        { q: 'כמה סנטימטרים יש באינץ׳?', a: '2.54 סנטימטרים, כלומר 25.4 מילימטרים.' },
        { q: 'למה צריך לכייל מחדש?', a: 'כל מסך ומכשיר שונה, וגם שינוי זום בדפדפן משנה את הגודל. אחרי שינוי כזה כיילו שוב.' },
      ],
      related: [['יוצר QR', '/tools/qr-code', 'קוד לכל קישור'], ['פלס', '/tools/bubble-level', 'בודקים ישרות'], ['מצפן', '/tools/online-compass', 'מודדים כיוון']],
    },
  },
  'qr-code-scanner': {
    Component: QrScanner,
    h1: '🔍 סורק QR',
    title: 'סורק QR אונליין — קוראים קוד QR במצלמה או מתמונה',
    description: 'סורקים קוד QR במצלמה של המכשיר או מקובץ תמונה ורואים את הטקסט או הכתובת שבו. הסריקה נעשית בדפדפן ולא נשלחת לשום מקום.',
    lead: 'כאן סורקים קוד QR במצלמה או מקובץ תמונה, ורואים מה כתוב בו לפני שפותחים משהו.',
    guide: {
      title: 'איך סורקים קוד QR בדפדפן',
      intro: [
        'קוד QR הוא ריבוע של נקודות שמסתיר טקסט, לרוב כתובת אתר. הסורק משתמש ביכולת מובנית של הדפדפן לזהות קודים, ולכן התמונה לא נשלחת לשרת. כרום באנדרואיד ובמחשב תומך בזה, אבל ספארי באייפון ופיירפוקס לא, ושם הכי פשוט להשתמש באפליקציית המצלמה של הטלפון.',
        'כשנמצא קוד, מוצג הטקסט שבו. אם זו כתובת אתר, מופיע גם כפתור פתיחה, ואיתו אזהרה: לא כל קוד QR בטוח, ואפשר להדביק מדבקה מזויפת על קוד אמיתי. תמיד בודקים שהכתובת מוכרת לפני שפותחים, ולא מזינים סיסמאות או פרטי כרטיס אשראי באתר שהגעתם אליו מקוד לא מוכר.',
      ],
      steps: ['לוחצים "סריקה במצלמה" ומאשרים גישה למצלמה.', 'מכוונים את המצלמה אל הקוד עד שהוא מזוהה.', 'קוראים את הטקסט, ואם זו כתובת, בודקים אותה ואז פותחים.', 'אין מצלמה? בוחרים "סריקה מקובץ תמונה".'],
      ideasTitle: 'מתי זה שימושי',
      ideas: [['קוד מצילום מסך', 'קיבלתם קוד QR בהודעה? סרקו אותו מקובץ התמונה.'], ['בדיקת קוד שיצרתם', 'יצרתם קוד באתר ורוצים לוודא שהוא קורא את מה שצריך.'], ['חיפוש אוצר', 'מחביאים קודים עם רמזים וסורקים אותם.']],
      tips: ['אל תפתחו קודים מדבקות לא מוכרות במקומות ציבוריים.', 'באור חלש הקוד קשה לזיהוי. הדליקו אור או התקרבו.'],
      faq: [
        { q: 'איך סורקים קוד QR בלי אפליקציה?', a: 'במכשיר שתומך, לוחצים סריקה במצלמה ומכוונים אל הקוד. באייפון הכי פשוט להשתמש באפליקציית המצלמה הרגילה.' },
        { q: 'למה הסורק לא עובד באייפון?', a: 'ספארי עדיין לא תומך בזיהוי קודים בדפדפן. פתחו את אפליקציית המצלמה וכוונו אל הקוד.' },
        { q: 'האם בטוח לפתוח קישור מקוד QR?', a: 'לא תמיד. בדקו שהכתובת מוכרת, ואל תזינו סיסמאות או פרטי תשלום באתר שהגעתם אליו מקוד לא מוכר.' },
        { q: 'האם התמונה נשלחת לאתר?', a: 'לא. הזיהוי נעשה בדפדפן שלכם והתמונה נשארת במכשיר.' },
      ],
      related: [['יוצר QR', '/tools/qr-code', 'יוצרים קוד משלכם'], ['מקליט קול', '/tools/voice-recorder', 'עוד כלי מהמכשיר'], ['פנקס רשימות', '/tools/online-notepad', 'שומרים מה שמצאתם']],
    },
  },
}
