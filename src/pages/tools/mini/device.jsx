import { useCallback, useEffect, useRef, useState } from 'react'

const BTN = 'wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] px-5 py-2 font-display font-bold cursor-pointer'
const ON = 'bg-[var(--accent)] text-[var(--accent-foreground)]'
const OFF = 'bg-[var(--card)]'
const BOX = 'wobbly-sm border-[3px] border-[var(--border)] bg-[var(--card)] p-3'
const ERR = 'mt-3 text-center text-[var(--destructive,#b91c1c)]'

function Choice({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2 justify-center my-3">
      {options.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={`${BTN} ${value === id ? ON : OFF}`}>{name}</button>)}
    </div>
  )
}

/* ---------- מסך מלא ---------- */
function useFullscreen(ref) {
  const [fs, setFs] = useState(false)
  useEffect(() => {
    const h = () => setFs(document.fullscreenElement === ref.current)
    document.addEventListener('fullscreenchange', h)
    return () => document.removeEventListener('fullscreenchange', h)
  }, [ref])
  const can = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
  const toggle = () => { if (document.fullscreenElement) document.exitFullscreen(); else ref.current?.requestFullscreen?.().catch(() => {}) }
  return { fs, can, toggle }
}

function Screen({ bg, label, controls, caption, onNext, onPrev, hint }) {
  const ref = useRef(null)
  const { fs, can, toggle } = useFullscreen(ref)
  const key = e => {
    if (onNext && ['ArrowRight', 'ArrowDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); onNext() }
    if (onPrev && ['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); onPrev() }
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2 justify-center mb-3">
        {controls}
        <button type="button" onClick={toggle} disabled={!can} aria-label={fs ? 'יציאה ממסך מלא' : 'מעבר למסך מלא'} className={`${BTN} ${ON} disabled:opacity-50`}>{fs ? 'יציאה ממסך מלא' : '⛶ מסך מלא'}</button>
      </div>
      {!can && <p className="text-center text-sm mb-3 text-[var(--muted-foreground)]">הדפדפן הזה לא תומך במסך מלא (למשל אייפון). האזור הגדול למטה עדיין עובד, ואפשר להגביר את הבהירות ולהסתיר את שורת הכתובת בגלילה.</p>}
      <div ref={ref} tabIndex={0} role={onNext ? 'button' : 'img'} aria-label={label} onClick={onNext} onKeyDown={key} className="relative wobbly-sm border-[3px] border-[var(--border)] min-h-[60vh] w-full cursor-pointer select-none outline-offset-4" style={{ background: bg }}>
        <span className="absolute bottom-2 start-3 text-sm font-bold pointer-events-none" style={{ color: '#fff', mixBlendMode: 'difference' }}>{hint}{fs ? ' · Esc ליציאה' : ''}</span>
      </div>
      <p aria-live="polite" className="mt-2 text-center font-bold">{caption}</p>
      <p className="mt-1 text-center text-sm text-[var(--muted-foreground)]">כדי לקבל את מלוא העוצמה: מגבירים את בהירות המסך בהגדרות המכשיר.</p>
    </div>
  )
}

function Plain({ presets, name }) {
  const [id, setId] = useState(presets[0][0])
  const cur = presets.find(p => p[0] === id)
  return <Screen bg={cur[2]} label={`${name}: ${cur[1]}`} caption={cur[1]} hint={name} controls={<Choice label="גוון המסך" value={id} onChange={setId} options={presets.map(p => [p[0], p[1]])} />} />
}

const WHITES = [['w', 'לבן', '#ffffff'], ['warm', 'צהוב חם', '#ffe9a8'], ['ring', 'תאורת טבעת', 'radial-gradient(circle at center, #111 0 24%, #ffffff 25%)']]
const BLACKS = [['b', 'שחור', '#000000'], ['dark', 'אפור כהה', '#111111'], ['night', 'אדום כהה (לילה)', '#1c0000']]
const WhiteScreen = () => <Plain presets={WHITES} name="מסך לבן" />
const BlackScreen = () => <Plain presets={BLACKS} name="מסך שחור" />

/* ---------- בדיקת מסך ---------- */
const SCREENS = [['אדום', '#ff0000'], ['ירוק', '#00ff00'], ['כחול', '#0000ff'], ['לבן', '#ffffff'], ['שחור', '#000000'], ['אפור', '#808080'], ['מעבר צבע (שחור ללבן)', 'linear-gradient(to right, #000, #fff)'], ['קשת', 'linear-gradient(to right, red, orange, yellow, lime, cyan, blue, violet)']]

function ScreenTest() {
  const [i, setI] = useState(0)
  const n = SCREENS.length
  return <Screen bg={SCREENS[i][1]} label={`צבע ${SCREENS[i][0]}, לחצו למעבר לצבע הבא`} caption={`${SCREENS[i][0]} (${i + 1} מתוך ${n})`} hint="לחיצה או חיצים: צבע הבא" onNext={() => setI((i + 1) % n)} onPrev={() => setI((i + n - 1) % n)} />
}

/* ---------- בדיקת מקלדת ---------- */
const HE = { KeyQ: '/', KeyW: "'", KeyE: 'ק', KeyR: 'ר', KeyT: 'א', KeyY: 'ט', KeyU: 'ו', KeyI: 'ן', KeyO: 'ם', KeyP: 'פ', KeyA: 'ש', KeyS: 'ד', KeyD: 'ג', KeyF: 'כ', KeyG: 'ע', KeyH: 'י', KeyJ: 'ח', KeyK: 'ל', KeyL: 'ך', KeyZ: 'ז', KeyX: 'ס', KeyC: 'ב', KeyV: 'ה', KeyB: 'נ', KeyN: 'מ', KeyM: 'צ', Semicolon: 'ף', Comma: 'ת', Period: 'ץ', Slash: '.', Backquote: ';' }
const letters = s => [...s].map(c => [`Key${c}`, c])
const KEYROWS = [
  [['Backquote', '`'], ...[...'1234567890'].map(c => [`Digit${c}`, c]), ['Minus', '-'], ['Equal', '='], ['Backspace', '⌫', 2]],
  [['Tab', 'Tab', 1.5], ...letters('QWERTYUIOP'), ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\', 1.5]],
  [['CapsLock', 'Caps', 1.8], ...letters('ASDFGHJKL'), ['Semicolon', ';'], ['Quote', "'"], ['Enter', 'Enter', 2.2]],
  [['ShiftLeft', 'Shift', 2.3], ...letters('ZXCVBNM'), ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 2.7]],
  [['ControlLeft', 'Ctrl', 1.4], ['MetaLeft', 'Win', 1.4], ['AltLeft', 'Alt', 1.4], ['Space', 'רווח', 6], ['AltRight', 'Alt', 1.4], ['ControlRight', 'Ctrl', 1.4], ['ArrowLeft', '←'], ['ArrowUp', '↑'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
]
const TOTAL = KEYROWS.flat().length
const SCROLLERS = [' ', 'Tab', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

function KeyboardTest() {
  const [seen, setSeen] = useState(() => new Set())
  const [down, setDown] = useState(() => new Set())
  const [log, setLog] = useState([])
  const press = e => {
    if (SCROLLERS.includes(e.key)) e.preventDefault()
    if (e.key === 'Escape') e.currentTarget.blur()
    if (e.repeat) return
    setSeen(s => new Set(s).add(e.code))
    setDown(s => new Set(s).add(e.code))
    setLog(l => [[e.key === ' ' ? '␣' : e.key, e.code], ...l].slice(0, 8))
  }
  const release = e => setDown(s => { const t = new Set(s); t.delete(e.code); return t })
  const reset = () => { setSeen(new Set()); setDown(new Set()); setLog([]) }
  return (
    <div>
      <div tabIndex={0} aria-label="אזור בדיקת המקלדת. לחצו על מקשים כדי לראות אותם נדלקים. Esc ליציאה מהאזור" onKeyDown={press} onKeyUp={release} onBlur={() => setDown(new Set())} className={`${BOX} outline-offset-4 focus:border-[var(--accent)]`}>
        <p className="text-center font-bold mb-2">לחצו כאן ואז הקישו על המקשים (Esc יוצא מהאזור)</p>
        <div className="overflow-x-auto" dir="ltr">
          <div className="min-w-[560px] space-y-1">
            {KEYROWS.map((row, r) => (
              <div key={r} className="flex gap-1">
                {row.map(([code, label, w = 1]) => (
                  <div key={code} style={{ flex: `${w} 1 0` }} className={`h-11 flex flex-col items-center justify-center border-2 border-[var(--border)] rounded text-xs font-bold leading-none ${down.has(code) ? ON : seen.has(code) ? 'bg-green-200 text-black' : OFF}`}>
                    <span>{label}</span>
                    {HE[code] && <span className="mt-0.5 text-[10px] opacity-70">{HE[code]}</span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p aria-live="polite" className="mt-3 text-center font-bold">נבדקו {seen.size} מתוך {TOTAL} מקשים</p>
      <ul aria-label="המקשים האחרונים שנלחצו" className="mt-2 flex flex-wrap gap-2 justify-center" dir="ltr">
        {log.map(([k, c], i) => <li key={i} className="border-2 border-[var(--border)] rounded px-2 py-1 text-sm bg-[var(--card)]">{k} · {c}</li>)}
      </ul>
      <p className="mt-3 text-center text-sm text-[var(--muted-foreground)]">המקשים מזוהים לפי מיקום פיזי, כך שהבדיקה זהה בעברית ובאנגלית. מקשי Fn, Print Screen וחלק ממקשי המולטימדיה עשויים לא להתדלק.</p>
      <div className="mt-3 text-center"><button type="button" onClick={reset} className={`${BTN} ${OFF}`}>↺ איפוס</button></div>
    </div>
  )
}

/* ---------- בדיקת עכבר ---------- */
function MouseTest() {
  const [n, setN] = useState([0, 0, 0])
  const [down, setDown] = useState([false, false, false])
  const [wheel, setWheel] = useState([0, 0])
  const [dbl, setDbl] = useState('')
  const [cps, setCps] = useState({ state: 'idle', clicks: 0 })
  const area = useRef(null)
  const last = useRef(0)
  const gap = useRef(0)
  const timer = useRef(0)
  const idx = b => (b === 0 ? 0 : b === 1 ? 1 : b === 2 ? 2 : -1)
  useEffect(() => {
    const el = area.current
    const h = e => { e.preventDefault(); setWheel(w => (e.deltaY < 0 ? [w[0] + 1, w[1]] : [w[0], w[1] + 1])) }
    el.addEventListener('wheel', h, { passive: false })
    return () => el.removeEventListener('wheel', h)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  const mark = (b, v) => { const i = idx(b); if (i >= 0) setDown(d => d.map((x, k) => (k === i ? v : x))) }
  const onDown = e => {
    e.preventDefault()
    mark(e.button, true)
    const i = idx(e.button)
    if (i < 0) return
    setN(c => c.map((x, k) => (k === i ? x + 1 : x)))
    if (i === 0) { const t = performance.now(); gap.current = Math.round(t - last.current); last.current = t }
  }
  const cpsClick = () => {
    if (cps.state === 'done') return
    if (cps.state === 'idle') { timer.current = setTimeout(() => setCps(c => ({ ...c, state: 'done' })), 5000); setCps({ state: 'run', clicks: 1 }) } else setCps(c => ({ ...c, clicks: c.clicks + 1 }))
  }
  const reset = () => { clearTimeout(timer.current); setN([0, 0, 0]); setWheel([0, 0]); setDbl(''); setCps({ state: 'idle', clicks: 0 }) }
  const names = ['שמאלי', 'אמצעי (גלגלת)', 'ימני']
  return (
    <div>
      <div ref={area} onMouseDown={onDown} onMouseUp={e => mark(e.button, false)} onMouseLeave={() => setDown([false, false, false])} onContextMenu={e => e.preventDefault()} onDoubleClick={() => setDbl(`זוהה קליק כפול. המרווח בין הלחיצות: ${gap.current} אלפיות שנייה`)} aria-label="אזור בדיקת העכבר. לחצו, לחצו פעמיים וגללו בתוכו" className={`${BOX} min-h-[200px] select-none cursor-pointer touch-none flex flex-col items-center justify-center gap-3`}>
        <p className="font-bold">לחצו וגללו בתוך המסגרת</p>
        <div className="flex gap-2 justify-center flex-wrap">
          {names.map((nm, i) => <div key={nm} className={`border-[3px] border-[var(--border)] rounded-lg px-3 py-3 text-center min-w-[88px] ${down[i] ? ON : OFF}`}><div className="text-sm font-bold">{nm}</div><div className="text-3xl font-display">{n[i]}</div></div>)}
        </div>
        <p className="font-bold">גלגלת: למעלה {wheel[0]} · למטה {wheel[1]}</p>
      </div>
      <p aria-live="polite" className="mt-3 text-center min-h-[1.5em] font-bold">{dbl || 'קליק כפול: לחצו פעמיים מהר על האזור'}</p>
      <div className={`${BOX} mt-4 text-center`}>
        <h2 className="text-xl mb-2">מדידת מהירות קליקים</h2>
        <button type="button" onClick={cpsClick} disabled={cps.state === 'done'} className={`${BTN} ${ON} w-full max-w-sm text-xl disabled:opacity-60`}>{cps.state === 'idle' ? 'לחצו כאן כדי להתחיל (5 שניות)' : cps.state === 'run' ? `קליקים: ${cps.clicks}` : `${cps.clicks} קליקים`}</button>
        <p aria-live="polite" className="mt-2 font-bold">{cps.state === 'run' && 'ממשיכים ללחוץ!'}{cps.state === 'done' && `${(cps.clicks / 5).toFixed(1)} קליקים בשנייה`}</p>
      </div>
      <div className="mt-3 text-center"><button type="button" onClick={reset} className={`${BTN} ${OFF}`}>↺ איפוס</button></div>
    </div>
  )
}

/* ---------- מדיה: מיקרופון ומצלמה ---------- */
function streamError(e, kind) {
  const n = e?.name
  if (n === 'NotAllowedError' || n === 'SecurityError') return `ההרשאה ל${kind} נדחתה. לוחצים על סמל המנעול ליד כתובת האתר, מאפשרים ${kind} ומנסים שוב.`
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return `לא נמצא ${kind === 'מצלמה' ? 'מצלמה' : 'מיקרופון'} במכשיר. בודקים שהוא מחובר ושאינו מושבת בהגדרות.`
  if (n === 'NotReadableError') return `ה${kind} בשימוש של תוכנה אחרת (למשל שיחת וידאו). סוגרים אותה ומנסים שוב.`
  return `לא הצלחנו לפתוח את ה${kind}. אפשר לרענן את הדף ולנסות שוב.`
}

function useStream() {
  const stream = useRef(null)
  const alive = useRef(true)
  const [err, setErr] = useState('')
  const stop = useCallback(() => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null }, [])
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop() } }, [stop])
  const open = async (constraints, kind) => {
    stop(); setErr('')
    if (!navigator.mediaDevices?.getUserMedia) { setErr(`הדפדפן לא מאפשר גישה ל${kind}. הבדיקה עובדת רק בדפדפן עדכני ובחיבור מאובטח (https).`); return null }
    try {
      const s = await navigator.mediaDevices.getUserMedia(constraints)
      if (!alive.current) { s.getTracks().forEach(t => t.stop()); return null }
      stream.current = s
      return s
    } catch (e) { if (alive.current) setErr(streamError(e, kind)); return null }
  }
  return { stream, err, open, stop }
}

function MicTest() {
  const { stream, err, open, stop } = useStream()
  const [live, setLive] = useState(false)
  const [level, setLevel] = useState(0)
  const [left, setLeft] = useState(0)
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const r = useRef({})
  useEffect(() => () => {
    const x = r.current
    cancelAnimationFrame(x.raf); clearInterval(x.timer)
    if (x.rec) { x.rec.onstop = null; if (x.rec.state === 'recording') x.rec.stop() }
    x.ctx?.close().catch(() => {})
  }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const start = async () => {
    const s = await open({ audio: true }, 'מיקרופון')
    if (!s) return
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const an = ctx.createAnalyser(); an.fftSize = 1024
    ctx.createMediaStreamSource(s).connect(an)
    const buf = new Uint8Array(an.fftSize)
    const tick = () => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); setLevel(Math.min(100, Math.round((m / 128) * 140))); r.current.raf = requestAnimationFrame(tick) }
    r.current = { ctx }
    tick(); setLive(true); setNote('')
  }
  const halt = () => {
    const x = r.current
    cancelAnimationFrame(x.raf); clearInterval(x.timer)
    if (x.rec?.state === 'recording') x.rec.stop()
    x.ctx?.close().catch(() => {})
    r.current = {}; stop(); setLive(false); setLevel(0); setLeft(0)
  }
  const record = () => {
    if (typeof MediaRecorder === 'undefined') { setNote('הדפדפן הזה לא תומך בהקלטה. מד העוצמה עדיין עובד.'); return }
    const rec = new MediaRecorder(stream.current), chunks = []
    rec.ondataavailable = e => chunks.push(e.data)
    rec.onstop = () => setUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })))
    rec.start(); r.current.rec = rec
    let n = 5; setLeft(n); setUrl('')
    r.current.timer = setInterval(() => { n -= 1; setLeft(n); if (n <= 0) { clearInterval(r.current.timer); rec.stop() } }, 1000)
  }
  return (
    <div className="text-center">
      <div className="flex flex-wrap gap-2 justify-center">
        {!live ? <button type="button" onClick={start} className={`${BTN} ${ON}`}>🎙️ הפעלת המיקרופון</button> : <>
          <button type="button" onClick={record} disabled={left > 0} className={`${BTN} ${ON} disabled:opacity-60`}>{left > 0 ? `מקליט… ${left}` : '⏺️ הקלטה של 5 שניות'}</button>
          <button type="button" onClick={halt} className={`${BTN} ${OFF}`}>⏹ כיבוי</button>
        </>}
      </div>
      {err && <p role="alert" className={ERR}>{err}</p>}
      {note && <p role="status" className="mt-3">{note}</p>}
      {live && (
        <div className="mt-4">
          <p className="font-bold mb-1">דברו או מחאו כפיים: הפס אמור לזוז</p>
          <div role="meter" aria-label="עוצמת הקול מהמיקרופון" aria-valuemin={0} aria-valuemax={100} aria-valuenow={level} className="h-6 border-[3px] border-[var(--border)] rounded-full overflow-hidden bg-[var(--card)]" dir="ltr">
            <div className="h-full bg-green-500" style={{ width: `${level}%` }} />
          </div>
        </div>
      )}
      {url && <div className="mt-4"><p className="font-bold mb-1">ההקלטה שלכם:</p><audio controls src={url} className="mx-auto w-full max-w-sm" /></div>}
      <p className="mt-4 text-sm text-[var(--muted-foreground)]">🔒 הצליל נשאר במכשיר שלכם: שום דבר לא נשלח או נשמר באתר, וההקלטה נמחקת כשסוגרים את הדף.</p>
    </div>
  )
}

function WebcamTest() {
  const { err, open, stop } = useStream()
  const vid = useRef(null)
  const cv = useRef(null)
  const [live, setLive] = useState(false)
  const [devs, setDevs] = useState([])
  const [devId, setDevId] = useState('')
  const [mirror, setMirror] = useState(true)
  const [info, setInfo] = useState('')
  const [shot, setShot] = useState('')
  const start = async (id = '') => {
    const s = await open({ video: id ? { deviceId: { exact: id } } : true }, 'מצלמה')
    if (!s) return
    vid.current.srcObject = s
    const st = s.getVideoTracks()[0].getSettings()
    setInfo(`${st.width}×${st.height}${st.frameRate ? ` · ${Math.round(st.frameRate)} פריימים לשנייה` : ''}`)
    setDevId(st.deviceId || id); setLive(true)
    try { setDevs((await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput')) } catch { /* the list is optional */ }
  }
  const halt = () => { stop(); if (vid.current) vid.current.srcObject = null; setLive(false); setInfo('') }
  const snap = () => {
    const v = vid.current, c = cv.current
    if (!v.videoWidth) return
    c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    setShot(c.toDataURL('image/png'))
  }
  return (
    <div className="text-center">
      <div className="flex flex-wrap gap-2 justify-center">
        {!live ? <button type="button" onClick={() => start()} className={`${BTN} ${ON}`}>📷 הפעלת המצלמה</button> : <>
          <button type="button" onClick={snap} className={`${BTN} ${ON}`}>📸 צילום תמונה</button>
          <button type="button" onClick={halt} className={`${BTN} ${OFF}`}>⏹ כיבוי</button>
        </>}
      </div>
      {err && <p role="alert" className={ERR}>{err}</p>}
      <video ref={vid} autoPlay playsInline muted aria-label="תצוגה חיה מהמצלמה" className={`mx-auto mt-4 w-full max-w-xl wobbly-sm border-[3px] border-[var(--border)] bg-black ${live ? '' : 'hidden'}`} style={{ transform: mirror ? 'scaleX(-1)' : 'none' }} />
      {live && (
        <div className="mt-3 space-y-3">
          <p aria-live="polite" className="font-bold" dir="ltr">{info}</p>
          <label className="inline-flex items-center gap-2 min-h-[48px] cursor-pointer font-bold"><input type="checkbox" className="w-5 h-5" checked={mirror} onChange={e => setMirror(e.target.checked)} /> תצוגת מראה</label>
          {devs.length > 1 && (
            <div><label htmlFor="cam-sel" className="font-bold me-2">בחירת מצלמה</label>
              <select id="cam-sel" value={devId} onChange={e => start(e.target.value)} className={`${BOX} min-h-[48px] py-1`}>{devs.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `מצלמה ${i + 1}`}</option>)}</select></div>
          )}
        </div>
      )}
      <canvas ref={cv} className="hidden" />
      {shot && <div className="mt-4"><img src={shot} alt="התמונה שצולמה" className="mx-auto max-w-xs w-full wobbly-sm border-[3px] border-[var(--border)]" /><a href={shot} download="תמונה-מהמצלמה.png" className={`${BTN} ${OFF} inline-flex items-center mt-3`}>⬇️ שמירת התמונה</a></div>}
      <p className="mt-4 text-sm text-[var(--muted-foreground)]">🔒 התמונה נשארת במכשיר שלכם: שום דבר לא נשלח או נשמר באתר. המצלמה נכבית כשסוגרים את הדף.</p>
    </div>
  )
}

/* ---------- בדיקת רמקולים ---------- */
function SpeakerTest() {
  const [freq, setFreq] = useState(1000)
  const [status, setStatus] = useState('')
  const ctxRef = useRef(null)
  const timer = useRef(0)
  useEffect(() => () => { clearTimeout(timer.current); ctxRef.current?.close().catch(() => {}) }, [])
  const tone = (f, pan, at, dur) => {
    const ctx = ctxRef.current
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = f
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.15, at + 0.03); g.gain.setValueAtTime(0.15, at + dur - 0.05); g.gain.linearRampToValueAtTime(0, at + dur)
    o.connect(g)
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(ctx.destination) } else g.connect(ctx.destination)
    o.start(at); o.stop(at + dur + 0.05)
  }
  const play = (parts, name) => {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) { setStatus('הדפדפן הזה לא תומך בצליל.'); return }
    ctxRef.current ??= new AC()
    ctxRef.current.resume()
    const t = ctxRef.current.currentTime + 0.05
    parts.forEach(([f, pan, at, dur]) => tone(f, pan, t + at, dur))
    const total = Math.max(...parts.map(p => p[2] + p[3]))
    setStatus(`מנגן: ${name}`)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus(''), total * 1000 + 200)
  }
  return (
    <div className="text-center">
      <p className={`${BOX} font-bold`}>⚠️ לפני שמתחילים: מנמיכים את עוצמת הקול במכשיר, ומעלים אותה לאט עד שהצליל נעים.</p>
      <Choice label="תדר הצליל" value={freq} onChange={setFreq} options={[[250, 'נמוך (250 הרץ)'], [1000, 'בינוני (1000 הרץ)'], [4000, 'גבוה (4000 הרץ)']]} />
      <div className="flex flex-wrap gap-2 justify-center">
        <button type="button" onClick={() => play([[freq, -1, 0, 1]], 'רמקול שמאלי')} className={`${BTN} ${ON}`}>◀ שמאל</button>
        <button type="button" onClick={() => play([[freq, 0, 0, 1]], 'שני הרמקולים')} className={`${BTN} ${ON}`}>שניהם</button>
        <button type="button" onClick={() => play([[freq, 1, 0, 1]], 'רמקול ימני')} className={`${BTN} ${ON}`}>ימין ▶</button>
      </div>
      <div className="mt-3"><button type="button" onClick={() => play([[1000, -1, 0, 0.7], [1000, 1, 0.9, 0.7], [1000, 0, 1.8, 0.7]], 'בדיקת סטריאו: שמאל, ימין, שניהם')} className={`${BTN} ${OFF}`}>🎧 בדיקת סטריאו: שמאל, ימין, שניהם</button></div>
      <p aria-live="polite" className="mt-3 min-h-[1.5em] font-bold">{status}</p>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">הצלילים נוצרים בדפדפן ולא נשלח דבר. בדיקת "שמאל" ו"ימין" רלוונטית לאוזניות או לרמקולים חיצוניים בסטריאו.</p>
    </div>
  )
}

const L = {
  stopwatch: ['שעון עצר', '/tools/stopwatch', 'למדוד זמן בדיוק'],
  timer: ['טיימר ספירה לאחור', '/tools/countdown-timer', 'להגדיר זמן ולהתחיל'],
  clock: ['שעון מתהפך', '/tools/flip-clock', 'שעון גדול על מסך מלא'],
}

export default {
  'white-screen': {
    Component: WhiteScreen,
    h1: '⬜ מסך לבן',
    title: 'מסך לבן מלא — תאורה לשיחת וידאו, ניקוי מסך וציור',
    description: 'מסך לבן במסך מלא בלחיצה אחת, עם גוון חם ותאורת טבעת. שימושי כתאורה בשיחת וידאו, לניקוי המסך, להעתקת ציור ולבדיקת כתמים. בחינם ובלי הרשמה.',
    lead: 'כאן אפשר להפוך את המסך כולו ללבן בלחיצה אחת, כדי לקבל תאורה רכה לשיחת וידאו, לראות אבק על המסך או להעתיק ציור על דף שקוף.',
    guide: {
      title: 'למה צריך מסך לבן ואיך מפיקים ממנו את המירב',
      intro: [
        'מסך לבן הוא מקור אור פשוט שנמצא בכל מכשיר. בשיחת וידאו בחושך הוא מאיר את הפנים באור אחיד, ואם מעבירים לגוון צהוב חם האור נעים יותר לעיניים ופחות "קר". תאורת הטבעת משאירה מרכז כהה ומסגרת בהירה, ויוצרת את הניצוץ העגול שרואים בעיניים בצילומי סלפי.',
        'למסך לבן יש גם שימושים יומיומיים: בדרך כלל ניקוי מסך מתבצע ברקע לבן, כי אז רואים כל טביעת אצבע, כתם ושריטה. אפשר גם להניח דף שקוף על המסך ולהעתיק ציור או אות, כמו על שולחן אור. כדי שהאור יהיה חזק, מגבירים את הבהירות בהגדרות המכשיר.',
      ],
      steps: ['בוחרים גוון: לבן, צהוב חם או תאורת טבעת.', 'לוחצים "מסך מלא" כדי להסתיר את שאר הדף.', 'מגבירים את בהירות המסך בהגדרות המכשיר.', 'יוצאים עם המקש Esc, או בלחיצה על "יציאה ממסך מלא".'],
      ideasTitle: 'מתי זה שימושי',
      ideas: [['שיחת וידאו בערב', 'מניחים מסך לבן על מסך שני מול הפנים, בגוון חם, כדי שהמצלמה תראה אתכם בבירור.'], ['ניקוי המסך', 'מכבים את המסך הלבן, מנגבים בסמרטוט רך, ומחפשים טביעות על הרקע הבהיר.'], ['העתקת ציור', 'מניחים נייר דק על מסך הטאבלט הלבן ומעתיקים בעיפרון את הצורה שמתחת.']],
      tips: ['בהירות מקסימלית מתאימה לטלפון בטעינה: כך הוא לא מתחמם בקלות.', 'לא נשארים עם בהירות מלאה זמן ארוך בחושך, כי היא מעייפת את העיניים.'],
      faq: [
        { q: 'איך עושים מסך לבן במחשב?', a: 'פותחים את הדף הזה ולוחצים "מסך מלא". כל המסך הופך ללבן, ואפשר לצאת עם Esc.' },
        { q: 'אפשר להשתמש במסך לבן כתאורה לשיחת וידאו?', a: 'כן. מסך לבן או צהוב חם מאיר את הפנים באור רך. כדאי להניח אותו מול הפנים ולהגביר את הבהירות.' },
        { q: 'למה כפתור המסך המלא לא עובד באייפון?', a: 'ב־Safari באייפון אין תמיכה במסך מלא לרכיבים בדף. האזור הלבן הגדול עדיין עובד, ואפשר להוסיף את האתר למסך הבית לתצוגה גדולה יותר.' },
        { q: 'האם מסך לבן מזיק למסך?', a: 'לא. בתצוגות LCD ו־OLED שימוש רגיל בלבן בטוח. כדאי רק לא להשאיר אותו הרבה שעות בבהירות מלאה.' },
      ],
      related: [L.clock, L.timer],
    },
  },
  'black-screen': {
    Component: BlackScreen,
    h1: '⬛ מסך שחור',
    title: 'מסך שחור מלא — למיקוד, מצגות ובדיקת דליפת אור',
    description: 'מסך שחור במסך מלא בלחיצה אחת, עם אפור כהה ואדום כהה ללילה. מתאים למיקוד, להפסקת מסך במצגת, לבדיקת דליפת אור בתצוגה ולהרגעת העיניים בחושך.',
    lead: 'כאן אפשר להפוך את המסך כולו לשחור בלחיצה אחת, כדי להתרכז, להסתיר מצגת לרגע או לבדוק אם המסך מדליף אור בחושך.',
    guide: {
      title: 'מה עושים עם מסך שחור',
      intro: [
        'מסך שחור מסיר כל הסחת דעת. בכיתה אפשר להשחיר את המסך באמצע מצגת כדי שכולם יסתכלו על המורה, ובבית הוא עוזר להתרכז לפני משימה. בגוון אדום כהה העיניים מסתגלות לחושך טוב יותר, ולכן הוא נוח לקריאה קצרה בלילה.',
        'בתצוגות OLED שחור אמיתי כבוי לגמרי, ולכן אפשר להשתמש בו כדי "לתת מנוחה" לפיקסלים. בתצוגות LCD אפשר לבדוק בחדר חשוך דליפת אור: אם בפינות או בקצוות רואים זוהר חלש ולא אחיד, זו תופעה נפוצה של תאורה אחורית. היא לא בהכרח תקלה, אבל טוב לדעת אותה לפני קניית מסך.',
      ],
      steps: ['בוחרים גוון: שחור, אפור כהה או אדום כהה ללילה.', 'לוחצים "מסך מלא".', 'מעמעמים את האור בחדר ומסתכלים על הקצוות אם בודקים דליפת אור.', 'יוצאים עם Esc.'],
      ideasTitle: 'רעיונות לשימוש',
      ideas: [['הפסקה במצגת', 'לפני שמדברים על משהו חשוב, מציגים מסך שחור. הכיתה מרימה מבט מהמסך.'], ['בדיקת דליפת אור', 'בחדר חשוך, בבהירות גבוהה, מחפשים כתמים בהירים בפינות המסך.'], ['שתי דקות שקט', 'מציגים מסך שחור ומשתתקים: תרגיל קצר של ריכוז או הקשבה לצלילים.']],
      tips: ['מסך שחור לא חוסך סוללה בכל המסכים, אבל ב־OLED חוסך משמעותית.', 'דליפת אור קלה מופיעה בכמעט כל מסך LCD.'],
      faq: [
        { q: 'איך עושים מסך שחור במחשב?', a: 'לוחצים "מסך מלא" בדף הזה. המסך הופך לשחור, ויוצאים בלחיצה על Esc.' },
        { q: 'האם מסך שחור חוסך סוללה?', a: 'בתצוגות OLED כן, כי פיקסל שחור כבוי. בתצוגות LCD החיסכון קטן, כי התאורה האחורית ממשיכה לעבוד.' },
        { q: 'איך בודקים דליפת אור במסך?', a: 'מציגים מסך שחור במסך מלא בחדר חשוך ובבהירות גבוהה, ומחפשים אזורים בהירים בקצוות או בפינות.' },
        { q: 'למה יש גוון אדום כהה?', a: 'אור אדום מפריע פחות להסתגלות העיניים לחושך, ולכן הוא נוח כשצריך אור חלש בלילה.' },
      ],
      related: [L.clock, L.stopwatch],
    },
  },
  'screen-test': {
    Component: ScreenTest,
    h1: '🖥️ בדיקת מסך',
    title: 'בדיקת מסך ופיקסלים מתים — צבעים מלאים ומעבר צבע',
    description: 'בודקים מסך, טלפון או טלוויזיה: צבעים מלאים באדום, ירוק, כחול, לבן, שחור ואפור ומעבר צבע, כדי לאתר פיקסלים מתים, תקועים וכתמים. בחינם.',
    lead: 'כאן מציגים על כל המסך צבע אחד אחרי השני כדי לחפש פיקסלים מתים, פיקסלים תקועים וכתמים, ואפשר לעבור בין הצבעים בלחיצה או בחצים.',
    guide: {
      title: 'איך בודקים מסך ומה הכוונה בפיקסל מת',
      intro: [
        'כל מסך בנוי ממיליוני נקודות קטנות, פיקסלים, ובכל אחת שלוש נקודות משנה: אדום, ירוק וכחול. פיקסל מת הוא נקודה שחורה שלא נדלקת אף פעם, ופיקסל תקוע הוא נקודה צבעונית שנשארת באותו צבע, למשל ירוק או אדום, בכל תמונה. מבדילים ביניהם בעזרת צבעים מלאים: נקודה שחורה על רקע לבן היא פיקסל מת, ונקודה צבעונית על רקע שחור היא פיקסל תקוע.',
        'הבדיקה הנכונה היא להציג כל צבע במסך מלא, לנקות את המסך מאבק ולהתקרב. אדום, ירוק וכחול חושפים פיקסלים בודדים, שחור חושף דליפת אור, ולבן ואפור חושפים כתמים או גוון לא אחיד. מעבר הצבע מראה פסים וקפיצות בגוונים. הכלי רק מציג צבעים ואינו מתקן פיקסלים. אם מצאתם פיקסלים פגומים בצג חדש, כדאי לבדוק את מדיניות האחריות של היצרן.',
      ],
      steps: ['לוחצים "מסך מלא" כדי שהצבע יכסה את כל המסך.', 'לוחצים על המסך או על החצים במקלדת כדי לעבור לצבע הבא.', 'בכל צבע מסתכלים מקרוב וסורקים את המסך מקצה לקצה.', 'יוצאים עם Esc, ורושמים באיזה צבע ובאיזה מקום ראיתם נקודה חריגה.'],
      ideasTitle: 'מה בודקים בכל צבע',
      ideas: [['אדום, ירוק וכחול', 'נקודות שחורות או בהירות בצבע אחר מצביעות על פיקסל מת או תקוע.'], ['שחור', 'כתמים בהירים בקצוות או בפינות הם דליפת אור של התאורה האחורית.'], ['לבן ואפור', 'חפשו כתמים צהבהבים, כהים או גוון שמשתנה מצד לצד.'], ['מעבר צבע', 'פסים בולטים במקום מעבר חלק יכולים להצביע על בעיה בהגדרות התצוגה.']],
      tips: ['מנקים את המסך בסמרטוט יבש לפני הבדיקה, כי אבק נראה כמו פיקסל מת.', 'מסתכלים בחדר מעומעם, במיוחד בצבע שחור.'],
      faq: [
        { q: 'מה ההבדל בין פיקסל מת לפיקסל תקוע?', a: 'פיקסל מת תמיד שחור ולא נדלק. פיקסל תקוע תמיד דולק בצבע אחד, והוא בולט בעיקר על רקע שחור.' },
        { q: 'איך מוצאים פיקסלים מתים במסך?', a: 'מציגים צבעים מלאים במסך מלא, אחד אחרי השני, ומסתכלים מקרוב על כל המסך. נקודה שנראית רק בצבע מסוים היא חשודה.' },
        { q: 'האם הכלי מתקן פיקסלים תקועים?', a: 'לא. הכלי רק מציג צבעים כדי לאתר את הבעיה. אנחנו לא מבטיחים תיקון, ובצג באחריות עדיף לפנות ליצרן או לחנות.' },
        { q: 'אפשר לבדוק גם טלפון וטלוויזיה?', a: 'כן. פותחים את הדף בדפדפן של המכשיר, לוחצים "מסך מלא" ועוברים בין הצבעים בלחיצה על המסך.' },
      ],
      related: [['בדיקת מצלמה', '/tools/webcam-test', 'לבדוק גם את המצלמה'], L.timer],
    },
  },
  'keyboard-test': {
    Component: KeyboardTest,
    h1: '⌨️ בדיקת מקלדת',
    title: 'בדיקת מקלדת אונליין — בודקים שכל מקש עובד',
    description: 'בדיקת מקלדת בעברית: לוחצים על המקשים ורואים אותם נדלקים על מקלדת וירטואלית, עם האותיות העבריות וקוד כל מקש. בלי התקנה ובלי איסוף מידע.',
    lead: 'כאן לוחצים על כל מקש במקלדת ורואים אותו נדלק על מקלדת וירטואלית עם האותיות בעברית, כדי לגלות מקשים שלא עובדים.',
    guide: {
      title: 'איך בודקים שהמקלדת תקינה',
      intro: [
        'הבדיקה פשוטה: מקישים על כל מקש, והמקש המתאים נדלק. מקש שנלחץ ולא נדלק עלול להיות תקול, מלוכלך או חסום, ואז כדאי לנסות לנקות מתחתיו באוויר דחוס. רשימת המקשים האחרונים מראה לכם גם את התו וגם את קוד המקש, למשל KeyA או Space.',
        'הכלי מזהה מקשים לפי מיקומם הפיזי במקלדת, ולכן אותו מקש נדלק בין אם המקלדת במצב עברית ובין אם באנגלית. מתחת לכל אות באנגלית מופיעה האות העברית שנמצאת באותו מקש במקלדת הישראלית הסטנדרטית. מקשי Fn, Print Screen וכמה מקשי מולטימדיה נשלטים על ידי המכשיר ולא תמיד מגיעים לדפדפן, ולכן ייתכן שלא יידלקו.',
      ],
      steps: ['לוחצים על המסגרת של המקלדת הוירטואלית כדי להתחיל.', 'מקישים על כל המקשים אחד אחרי השני. מקש שנבדק נשאר ירוק.', 'עוקבים אחרי הספירה: נבדקו כמה מקשים מתוך כמה.', 'לוחצים Esc כדי לצאת מהאזור, ו"איפוס" כדי להתחיל מחדש.'],
      ideasTitle: 'מתי כדאי לבדוק',
      ideas: [['לפני קניית מחשב נייד משומש', 'עוברים על כל המקשים בחנות או בדירה של המוכר.'], ['אחרי שפיכת משקה', 'בודקים אילו מקשים נתקעו או הפסיקו להגיב.'], ['מקש שמקליד פעמיים', 'לוחצים עליו כמה פעמים ומסתכלים ברשימה אם נרשמו לחיצות כפולות.']],
      tips: ['בזמן הבדיקה הדף לא יגלול כשלוחצים על רווח וחיצים, כדי שלא יקפוץ ממקומו.', 'במקלדת עם מקשי Alt Gr בצד ימין, בדקו אותו בנפרד.'],
      faq: [
        { q: 'איך בודקים אם מקש במקלדת מקולקל?', a: 'לוחצים עליו בדף הזה. אם הוא לא נדלק במקלדת הוירטואלית ולא מופיע ברשימה, המקש כנראה תקול או לא מחובר.' },
        { q: 'למה אותו מקש נדלק גם בעברית וגם באנגלית?', a: 'הכלי קורא את מיקום המקש הפיזי ולא את התו שהוא כותב, ולכן ההחלפה בין שפות לא משפיעה.' },
        { q: 'מה זה קוד המקש שמופיע ברשימה?', a: 'זה שם פנימי של המקש לפי מיקומו, למשל KeyQ או Digit1. מתכנתים משתמשים בו כדי לזהות מקשים בכל שפת מקלדת.' },
        { q: 'למה Print Screen או Fn לא נדלקים?', a: 'מערכת ההפעלה או הקושחה של המקלדת תופסות אותם לפני שהם מגיעים לדפדפן, ולכן אי אפשר לבדוק אותם כאן.' },
      ],
      related: [['בדיקת עכבר', '/tools/mouse-test', 'לבדוק גם את העכבר'], ['בדיקת רמקולים', '/tools/speaker-test', 'לבדוק גם את השמע']],
    },
  },
  'mouse-test': {
    Component: MouseTest,
    h1: '🖱️ בדיקת עכבר',
    title: 'בדיקת עכבר אונליין — קליקים, קליק כפול וגלגלת',
    description: 'בדיקת עכבר בחינם: מזהים לחיצה שמאלית, אמצעית וימנית, קליק כפול עם מרווח באלפיות שנייה, גלגלת, ומודדים כמה קליקים בשנייה אתם מבצעים.',
    lead: 'כאן לוחצים וגוללים בתוך אזור הבדיקה ורואים אילו כפתורי עכבר עובדים, כמה מהיר הקליק הכפול, ומודדים כמה קליקים בשנייה אתם מצליחים.',
    guide: {
      title: 'איך בודקים עכבר ומה אפשר ללמוד מהתוצאות',
      intro: [
        'בודקים עכבר בשלושה צעדים: לוחצים על כל אחד מהכפתורים, מגלגלים את הגלגלת למעלה ולמטה, ומנסים קליק כפול. כל כפתור שעובד נדלק ומונה את הלחיצות. בתוך אזור הבדיקה תפריט הקליק הימני לא נפתח וגלגול הדף נעצר, כדי שאפשר יהיה לבדוק בנוחות. מחוץ לאזור הכול חוזר להתנהג כרגיל.',
        'קליק כפול נחשב כששתי לחיצות מגיעות במרווח קצר, בדרך כלל פחות מחצי שנייה, והכלי מציג את המרווח באלפיות שנייה. אם עכבר רושם קליק כפול כשלחצתם פעם אחת, כנראה המתג בו התבלה. מדידת הקליקים בשנייה (CPS) מציגה כמה קליקים הצלחתם ב־5 שניות, וזה תרגיל כיפי גם למשחקים.',
      ],
      steps: ['לוחצים בתוך המסגרת בכל כפתור: שמאל, אמצע וימין.', 'מגלגלים את הגלגלת למעלה ולמטה ומסתכלים על הספירה.', 'לוחצים פעמיים מהר כדי לראות את מרווח הקליק הכפול.', 'במדידת הקליקים לוחצים על הכפתור הגדול ומקליקים כמה שיותר במשך 5 שניות.'],
      ideasTitle: 'רעיונות לשימוש',
      ideas: [['תחרות משפחתית', 'כל אחד עושה מדידת קליקים של 5 שניות, ומי שמקליק הכי הרבה מנצח.'], ['בדיקת עכבר משומש', 'עוברים על שלושת הכפתורים והגלגלת לפני הקנייה.'], ['איתור קליק כפול שגוי', 'לוחצים לחיצה אחת ומוודאים שנרשמה רק לחיצה אחת.']],
      tips: ['על לוח מגע בלפטופ הכפתורים נבדקים לפי לחיצה באזורים הימני והשמאלי.', 'בטלפון ובטאבלט אין כפתורים נפרדים, ולכן אפשר לבדוק רק מגע.'],
      faq: [
        { q: 'איך בודקים אם הכפתור הימני בעכבר עובד?', a: 'לוחצים עליו בתוך אזור הבדיקה. אם הכפתור הימני עובד, תיבת "ימני" נדלקת והמונה עולה.' },
        { q: 'מה זה קליק כפול ואיך מודדים אותו?', a: 'שתי לחיצות מהירות על אותו כפתור. הכלי מציג את המרווח ביניהן באלפיות שנייה. בדרך כלל מערכות הפעלה מזהות קליק כפול עד כחצי שנייה.' },
        { q: 'מה זה CPS?', a: 'קיצור של Clicks Per Second, כלומר קליקים בשנייה. הכלי סופר את הקליקים במשך 5 שניות ומחלק ב־5.' },
        { q: 'למה העכבר לוחץ פעמיים כשלחצתי פעם אחת?', a: 'לרוב המתג בתוך העכבר נשחק. בדקו כאן, ואם הבעיה חוזרת כדאי להחליף עכבר.' },
      ],
      related: [L.stopwatch, L.timer],
    },
  },
  'mic-test': {
    Component: MicTest,
    h1: '🎙️ בדיקת מיקרופון',
    title: 'בדיקת מיקרופון אונליין — מד עוצמה והקלטה קצרה',
    description: 'בודקים מיקרופון בדפדפן: מד עוצמה חי והקלטה של 5 שניות להשמעה חוזרת. שום דבר לא נשלח לשרת. מתאים לפני שיחת זום, משחק או שיעור אונליין.',
    lead: 'כאן מפעילים את המיקרופון, רואים מד עוצמה חי ומקליטים 5 שניות כדי לשמוע איך אתם נשמעים, והכול נשאר רק במכשיר שלכם.',
    guide: {
      title: 'איך בודקים מיקרופון לפני שיחה או שיעור',
      intro: [
        'לוחצים "הפעלת המיקרופון" והדפדפן שואל אם לאפשר גישה. אחרי האישור מופיע מד עוצמה: כשמדברים הפס זז, וכשמשתתקים הוא חוזר למטה. אם הפס לא זז, כנראה נבחר התקן שגוי, המיקרופון מושתק בחומרה או שהרשאה חסומה. כדי לשמוע איך אתם נשמעים בפועל, מקליטים 5 שניות ומשמיעים אותן מיד.',
        'הפרטיות חשובה: המיקרופון נפתח רק אחרי לחיצה שלכם, הצליל מעובד בדפדפן, וההקלטה נשמרת רק בזיכרון המכשיר ונעלמת כשסוגרים את הדף. הכלי לא שולח כלום לאף שרת. כשלוחצים "כיבוי" או עוזבים את הדף, המיקרופון נסגר.',
      ],
      steps: ['לוחצים "הפעלת המיקרופון" ומאשרים בדפדפן.', 'מדברים בקול רגיל ומסתכלים אם מד העוצמה זז.', 'לוחצים "הקלטה של 5 שניות", אומרים משפט, ומאזינים להקלטה.', 'לוחצים "כיבוי" כשמסיימים.'],
      ideasTitle: 'מתי כדאי לבדוק',
      ideas: [['לפני שיעור בזום', 'בודקים שהמורה והתלמידים נשמעים לפני שמתחילים.'], ['אוזניות חדשות', 'מקליטים משפט ומשווים לבין המיקרופון המובנה במחשב.'], ['מרחק מהפה', 'מקליטים פעם קרוב ופעם רחוק כדי לראות איזה מרחק נשמע הכי טוב.']],
      tips: ['אם יש כמה מיקרופונים, אפשר לבחור את הנכון בהגדרות הצליל של מערכת ההפעלה או של הדפדפן.', 'רעש רקע בולט בהקלטה, ולכן כדאי לבדוק בחדר שקט.'],
      faq: [
        { q: 'איך בודקים אם המיקרופון עובד?', a: 'לוחצים "הפעלת המיקרופון", מאשרים גישה ומדברים. אם מד העוצמה זז, המיקרופון עובד.' },
        { q: 'מה עושים אם הדפדפן חסם את המיקרופון?', a: 'לוחצים על סמל המנעול ליד כתובת האתר, מאפשרים מיקרופון ומרעננים את הדף.' },
        { q: 'האם ההקלטה נשלחת לאתר?', a: 'לא. ההקלטה נשארת במכשיר שלכם, ואף חלק ממנה לא נשלח או נשמר בשרת.' },
        { q: 'למה כתוב שלא נמצא מיקרופון?', a: 'ייתכן שהמיקרופון לא מחובר, מושבת בהגדרות או שאפליקציה אחרת משתמשת בו. מחברים אותו או סוגרים את האפליקציה ומנסים שוב.' },
      ],
      related: [['בדיקת מצלמה', '/tools/webcam-test', 'לבדוק גם את התמונה'], ['בדיקת רמקולים', '/tools/speaker-test', 'לבדוק גם את השמע']],
    },
  },
  'webcam-test': {
    Component: WebcamTest,
    h1: '📷 בדיקת מצלמה',
    title: 'בדיקת מצלמה אונליין — תצוגה חיה, רזולוציה וצילום',
    description: 'בדיקת מצלמת רשת בדפדפן: תצוגה חיה, תצוגת מראה, רזולוציה, בחירה בין כמה מצלמות וצילום תמונה. הכול נשאר במכשיר שלכם, בלי העלאה לשרת.',
    lead: 'כאן מפעילים את המצלמה, רואים תצוגה חיה עם הרזולוציה שלה, בוחרים בין מצלמות ומצלמים תמונה, והכול נשאר רק במכשיר שלכם.',
    guide: {
      title: 'איך בודקים מצלמה לפני שיחת וידאו',
      intro: [
        'לוחצים "הפעלת המצלמה" והדפדפן מבקש רשות. אחרי האישור מופיעה תמונה חיה, ומתחתיה הרזולוציה האמיתית שהמצלמה שולחת, למשל 1280×720. כך אפשר לדעת אם המצלמה חדה מספיק לשיעור או לשיחה. אם למחשב יש כמה מצלמות, מופיעה רשימה לבחירה, ואפשר להחליף בין מצלמה קדמית לאחורית בטלפון.',
        'תצוגת מראה גורמת לתמונה להיראות כמו במראה, וזה נוח יותר לבדיקה, אבל המצלמה עצמה שולחת תמונה רגילה ללא היפוך. צילום תמונה שומר את מה שרואים כקובץ שאפשר להוריד. המצלמה נפתחת רק אחרי לחיצה, התמונה לא נשלחת לשום מקום, והמצלמה נכבית כשלוחצים "כיבוי" או עוזבים את הדף.',
      ],
      steps: ['לוחצים "הפעלת המצלמה" ומאשרים בדפדפן.', 'בודקים את התמונה, את התאורה ואת הרזולוציה שמוצגת.', 'אם יש כמה מצלמות, בוחרים מהרשימה.', 'לוחצים "צילום תמונה" ואז "שמירת התמונה", או "כיבוי" כשמסיימים.'],
      ideasTitle: 'מתי כדאי לבדוק',
      ideas: [['לפני שיעור או ראיון', 'בודקים שהתמונה ברורה, שהפנים מואר ושהרקע מסודר.'], ['מצלמה חיצונית חדשה', 'בודקים את הרזולוציה שהמחשב מקבל בפועל.'], ['תאורה', 'מזיזים מנורה ורואים בזמן אמת איך התמונה משתפרת.']],
      tips: ['אם התמונה כהה, מאירים את הפנים מקדימה, לא מאחור.', 'אפליקציות אחרות שמשתמשות במצלמה חוסמות אותה, ולכן סוגרים אותן לפני הבדיקה.'],
      faq: [
        { q: 'איך בודקים אם המצלמה עובדת?', a: 'לוחצים "הפעלת המצלמה" ומאשרים. אם מופיעה תמונה חיה, המצלמה עובדת.' },
        { q: 'למה המצלמה לא נפתחת?', a: 'ייתכן שההרשאה חסומה, שאפליקציה אחרת משתמשת במצלמה או שהיא מושבתת. בודקים את המנעול ליד הכתובת וסוגרים אפליקציות אחרות.' },
        { q: 'איך יודעים מה הרזולוציה של המצלמה?', a: 'אחרי ההפעלה הרזולוציה מוצגת מעל לתמונה, למשל 1920×1080.' },
        { q: 'האם התמונה מועלית לאתר?', a: 'לא. התמונה והווידאו נשארים במכשיר שלכם, והצילום נשמר רק אם אתם מורידים אותו.' },
      ],
      related: [['בדיקת מיקרופון', '/tools/mic-test', 'לבדוק גם את הקול'], ['בדיקת רמקולים', '/tools/speaker-test', 'לבדוק גם את השמע']],
    },
  },
  'speaker-test': {
    Component: SpeakerTest,
    h1: '🔊 בדיקת רמקולים',
    title: 'בדיקת רמקולים ואוזניות — שמאל, ימין וסטריאו',
    description: 'בודקים רמקולים ואוזניות: צליל בשמאל, בימין ובשניהם, בשלושה תדרים וגם בדיקת סטריאו קצרה. הצלילים בעוצמה מתונה, ואין הורדות או הרשמה.',
    lead: 'כאן מנגנים צליל בצד שמאל, בצד ימין או בשניהם, בתדר נמוך, בינוני או גבוה, כדי לוודא שהרמקולים והאוזניות עובדים נכון.',
    guide: {
      title: 'איך בודקים רמקולים ואוזניות',
      intro: [
        'לפני שלוחצים, מנמיכים את עוצמת הקול במכשיר. אחר כך מנגנים צליל בצד שמאל: אם הוא נשמע רק משמאל, ואז בצד ימין רק מימין, הסטריאו מחובר נכון. בדיקת סטריאו קצרה מנגנת שמאל, ימין ואז שניהם ברצף, וכך אפשר לגלות אוזניות שהוחלפו בין הצדדים או חוט שנפגע.',
        'שלושת התדרים בודקים טווחים שונים: 250 הרץ הוא צליל עמוק שבודק את הבס, 1000 הרץ הוא צליל אמצע שקל לשמוע, ו־4000 הרץ הוא צליל חד שבודק צלילים גבוהים. אם צליל נשמע מרוסק, מזמזם או נעלם בתדר מסוים, ייתכן שהרמקול פגום. הצלילים נוצרים בדפדפן בעוצמה מתונה, ואין צורך להוריד דבר.',
      ],
      steps: ['מנמיכים את עוצמת הקול במכשיר.', 'בוחרים תדר: נמוך, בינוני או גבוה.', 'לוחצים שמאל, ימין או שניהם ומקשיבים מאיזה צד יוצא הצליל.', 'מעלים את העוצמה לאט, ומנסים גם את בדיקת הסטריאו.'],
      ideasTitle: 'מתי כדאי לבדוק',
      ideas: [['אוזניות חדשות', 'בודקים ששני הצדדים עובדים ושלא הוחלפו שמאל וימין.'], ['רמקולים בחדר', 'בודקים איזה רמקול מתחבר לצד איזה, ומשנים את מיקומם.'], ['תקלה בשמע', 'אם אין צליל כלל, בודקים אם הבעיה בדפדפן, בחיבור או בהגדרות הצליל.']],
      tips: ['אם אין צליל בכלל, בודקים שהמכשיר לא מושתק ושהפלט הנכון נבחר.', 'אל תקרבו אוזניות לאוזן לפני שהנמכתם את העוצמה.'],
      faq: [
        { q: 'איך בודקים אם הרמקולים עובדים?', a: 'מנמיכים עוצמה, לוחצים "שניהם" ומעלים לאט. אם אתם שומעים צליל, הרמקולים עובדים.' },
        { q: 'איך יודעים שאוזנית אחת לא עובדת?', a: 'מנגנים צליל "שמאל" ואז "ימין". אם באחת האוזניות אין צליל, הבעיה בה או בחיבור שלה.' },
        { q: 'למה יש תדרים שונים?', a: 'כל תדר בודק חלק אחר של הרמקול: בס, אמצע או צלילים גבוהים. כך מגלים תקלה שמופיעה רק בטווח מסוים.' },
        { q: 'האם הצליל יכול לפגוע בשמיעה?', a: 'הצלילים שהכלי מנגן בעוצמה מתונה, אבל עוצמת המכשיר קובעת. לכן מתחילים בעוצמה נמוכה ומעלים בהדרגה.' },
      ],
      related: [['בדיקת מיקרופון', '/tools/mic-test', 'לבדוק גם את הקלט'], ['בדיקת מצלמה', '/tools/webcam-test', 'לבדוק גם את התמונה']],
    },
  },
}
