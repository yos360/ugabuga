// UGABUGA classroom board widgets (16.12.2026).
// Components get { d, set, say, kb } — d = this widget's saved data, set(patch) saves it, say(text) makes Buga talk.
import { useEffect, useRef, useState } from 'react'
import FlipCounter from '../../components/ui/FlipCounter.jsx'
import { loadLists, saveLists, parseNames, rand, shuffle, tone, noise } from './classList.js'
const kbd = f => ({ role: 'button', tabIndex: 0, onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } } })

const pad = n => String(n).padStart(2, '0')
const mmss = s => `${s < 0 ? '-' : ''}${Math.floor(Math.abs(s) / 60)}:${pad(Math.abs(s) % 60)}`
export const chime = () => { tone(880, 0, 0.5); tone(1175, 0.18, 0.6); tone(1568, 0.36, 0.9) }
const buzz = () => tone(140, 0, 0.6, 'sawtooth', 0.2)
const pop = () => tone(660, 0, 0.12, 'triangle', 0.18)
const useTick = (on, ms = 250) => { const [, f] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => f(x => x + 1), ms); return () => clearInterval(t) }, [on, ms]) }
const Btn = ({ children, ...p }) => <button type="button" className="cc-b" {...p}>{children}</button>
const Edit = ({ v, on, ph, rows }) => rows ? <textarea className="cc-in" value={v} placeholder={ph} aria-label={ph} rows={rows} onChange={e => on(e.target.value)} /> : <input className="cc-in" value={v} placeholder={ph} aria-label={ph} onChange={e => on(e.target.value)} />
const useNames = () => { const [db, setDb] = useState(() => loadLists()); const list = db.lists[db.cur] || db.lists[0]; return { db, list, names: parseNames(list.names), save: v => { setDb(v); saveLists(v) } } }

// ---------- time ----------
function Timer({ d, set, say, kb }) {
  const left = d.run ? Math.round((d.end - Date.now()) / 1000) : d.left
  useTick(d.run)
  useEffect(() => { if (d.run && left <= 0 && !d.rang) { chime(); say('⏰ נגמר הזמן!'); set({ rang: 1 }) } }, [left, d.run])
  useEffect(() => { const h = () => toggle(); kb.on('space', h); return () => kb.off('space', h) })
  const toggle = () => d.run ? set({ run: 0, left: Math.max(0, left) }) : set({ run: 1, end: Date.now() + Math.max(1, d.left) * 1000, rang: 0 })
  const add = s => d.run ? set({ end: d.end + s * 1000, rang: 0 }) : set({ left: Math.max(0, d.left + s) })
  const pct = Math.max(0, Math.min(1, left / Math.max(1, d.total || d.left)))
  return <div className={'cc-timer' + (left <= 0 && d.run ? ' done' : left <= 10 && d.run ? ' low' : '')}>
    <div className="cc-big">{mmss(Math.max(0, left))}</div>
    <div className="cc-bar"><i style={{ width: pct * 100 + '%' }} /></div>
    <div className="cc-row"><Btn onClick={() => add(-60)}>−1m</Btn><Btn className="cc-b go" onClick={toggle}>{d.run ? '⏸' : '▶'}</Btn><Btn onClick={() => add(60)}>+1m</Btn><Btn onClick={() => set({ run: 0, left: d.total || 300 })}>↺</Btn></div>
    <div className="cc-row sm">{[1, 2, 3, 5, 10, 15].map(m => <Btn key={m} onClick={() => set({ run: 0, left: m * 60, total: m * 60 })}>{m}m</Btn>)}</div>
  </div>
}
function VisualTimer({ d, set, say }) {
  const left = d.run ? Math.max(0, (d.end - Date.now()) / 1000) : d.left
  useTick(d.run, 200)
  useEffect(() => { if (d.run && left <= 0 && !d.rang) { chime(); say('🍊 סיימנו!'); set({ rang: 1, run: 0, left: 0 }) } }, [left, d.run])
  const p = Math.max(0, Math.min(1, left / Math.max(1, d.total))), a = p * 2 * Math.PI
  const x = 50 + 45 * Math.sin(a), y = 50 - 45 * Math.cos(a)
  return <div className="cc-col">
    <svg viewBox="0 0 100 100" className="cc-pie"><circle cx="50" cy="50" r="46" className="cc-pie-bg" />{p > 0.999 ? <circle cx="50" cy="50" r="45" className="cc-pie-fg" /> : p > 0 && <path d={`M50 50 L50 5 A45 45 0 ${p > 0.5 ? 1 : 0} 1 ${x} ${y} Z`} className="cc-pie-fg" />}<text x="50" y="57" textAnchor="middle" className="cc-pie-t">{mmss(Math.ceil(left))}</text></svg>
    <div className="cc-row sm">{[1, 3, 5, 10, 20].map(m => <Btn key={m} onClick={() => set({ run: 0, left: m * 60, total: m * 60 })}>{m}m</Btn>)}<Btn className="cc-b go" onClick={() => d.run ? set({ run: 0, left }) : set({ run: 1, end: Date.now() + left * 1000, rang: 0 })}>{d.run ? '⏸' : '▶'}</Btn></div>
  </div>
}
function Stopwatch({ d, set }) {
  useTick(d.run, 100)
  const ms = d.run ? d.acc + Date.now() - d.start : d.acc
  return <div className="cc-col"><div className="cc-big">{mmss(Math.floor(ms / 1000))}<small>.{Math.floor(ms % 1000 / 100)}</small></div>
    <div className="cc-row"><Btn className="cc-b go" onClick={() => d.run ? set({ run: 0, acc: ms }) : set({ run: 1, start: Date.now() })}>{d.run ? '⏸' : '▶'}</Btn><Btn onClick={() => set({ laps: [ms, ...(d.laps || [])].slice(0, 5) })}>הקפה</Btn><Btn onClick={() => set({ run: 0, acc: 0, laps: [] })}>↺</Btn></div>
    {d.laps?.length > 0 && <div className="cc-small">{d.laps.map((l, i) => <span key={i}>{mmss(Math.floor(l / 1000))}</span>)}</div>}</div>
}
// Clock (owner 16.12.2026): several looks — digital, flip cards like UGABUGA's counters, classic dial, vintage dial —
// and one tap to fill the whole board.
const CLOCKS = [['digital', '🔢', 'דיגיטלי'], ['flip', '🎴', 'כרטיסים מתהפכים'], ['analog', '🕐', 'קלאסי'], ['vintage', '🕰️', 'וינטג׳']]
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
function Dial({ n, vintage }) {
  const h = n.getHours() % 12, m = n.getMinutes(), sec = n.getSeconds() + n.getMilliseconds() / 1000
  const ha = (h + m / 60) * 30, ma = (m + sec / 60) * 6, sa = sec * 6
  const at = (i, r) => [100 + r * Math.sin(i * Math.PI / 6), 100 - r * Math.cos(i * Math.PI / 6)]
  return <svg className={'cc-dial' + (vintage ? ' vin' : '')} viewBox="0 0 200 200" role="img" aria-label={n.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}>
    <defs>
      <radialGradient id="ccFace" cx="45%" cy="40%" r="70%"><stop offset="0" stopColor={vintage ? '#fbf1d6' : '#ffffff'} /><stop offset="1" stopColor={vintage ? '#e6cf9c' : '#fff3e3'} /></radialGradient>
      <linearGradient id="ccRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={vintage ? '#d9b25c' : '#ffb266'} /><stop offset=".5" stopColor={vintage ? '#8a6420' : '#f28c28'} /><stop offset="1" stopColor={vintage ? '#e8c977' : '#ffb266'} /></linearGradient>
    </defs>
    <circle cx="100" cy="100" r="97" fill="url(#ccRim)" />
    <circle cx="100" cy="100" r="88" fill="url(#ccFace)" stroke={vintage ? '#7a5a1c' : '#c96a10'} strokeWidth={vintage ? 1.5 : 0} />
    {vintage && <circle cx="100" cy="100" r="80" fill="none" stroke="#7a5a1c" strokeWidth=".8" />}
    {Array.from({ length: 60 }, (_, i) => { const big = i % 5 === 0, [x1, y1] = at(i / 5, big ? 72 : 77), [x2, y2] = at(i / 5, 82); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={vintage ? '#4a3510' : '#5b3416'} strokeWidth={big ? 3 : 1.2} strokeLinecap="round" /> })}
    {Array.from({ length: 12 }, (_, i) => { const [x, y] = at(i, vintage ? 60 : 59); return <text key={i} x={x} y={y} dy=".35em" textAnchor="middle" className="cc-dialn">{vintage ? ROMAN[i] : i || 12}</text> })}
    {vintage && <text x="100" y="140" textAnchor="middle" className="cc-dialb">עוגה בוגה</text>}
    <g strokeLinecap="round">
      <line x1="100" y1="112" x2="100" y2="52" stroke={vintage ? '#2b1d08' : '#2a1d12'} strokeWidth="7" transform={`rotate(${ha} 100 100)`} />
      <line x1="100" y1="114" x2="100" y2="30" stroke={vintage ? '#2b1d08' : '#2a1d12'} strokeWidth="4.5" transform={`rotate(${ma} 100 100)`} />
      <g transform={`rotate(${sa} 100 100)`}><line x1="100" y1="122" x2="100" y2="24" stroke={vintage ? '#9c2b14' : '#f28c28'} strokeWidth="2" />{!vintage && <circle cx="100" cy="30" r="5" fill="#f28c28" />}</g>
    </g>
    <circle cx="100" cy="100" r="6" fill={vintage ? '#8a6420' : '#f28c28'} stroke="#fff" strokeWidth="2" />
  </svg>
}
function Clock({ d, set, big, isMax }) {
  const st = d.st || 'digital'
  useTick(true, st === 'analog' || st === 'vintage' ? 200 : 1000)
  const n = new Date(), h = n.getHours(), m = n.getMinutes(), hh = d.h24 ? pad(h % 12 || 12) : pad(h)
  return <div className={'cc-col cc-clock st-' + st} onDoubleClick={() => set({ h24: !d.h24 })} title="לחיצה כפולה: 12/24 שעות">
    {st === 'digital' && <div className="cc-big">{hh}:{pad(m)}<small className="cc-secs">:{pad(n.getSeconds())}</small></div>}
    {st === 'flip' && <div className="cc-flipclock" dir="ltr"><FlipCounter value={hh} /><b>:</b><FlipCounter value={pad(m)} /><b>:</b><FlipCounter value={pad(n.getSeconds())} /></div>}
    {(st === 'analog' || st === 'vintage') && <Dial n={n} vintage={st === 'vintage'} />}
    {st !== 'analog' && st !== 'vintage' && <div className="cc-sub">{n.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })}</div>}
    <div className="cc-clockbar" onDoubleClick={e => e.stopPropagation()}>{CLOCKS.map(([k, e, t]) => <button key={k} type="button" className={st === k ? 'on' : ''} onClick={() => set({ st: k })} title={t} aria-label={'שעון ' + t}>{e}</button>)}
      {big && <button type="button" onClick={big} title={isMax ? 'חזרה לגודל רגיל' : 'שעון על כל הלוח'} aria-label={isMax ? 'חזרה לגודל רגיל' : 'שעון על כל הלוח'}>{isMax ? '🗗' : '⛶'}</button>}</div></div>
}
function DateW() {
  useTick(true, 60000)
  const n = new Date()
  let heb = ''
  try { heb = n.toLocaleDateString('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }) } catch {}
  return <div className="cc-col cc-date"><div className="cc-dateday">{n.toLocaleDateString('he-IL', { weekday: 'long' })}</div>
    <div className="cc-datenum">{n.getDate()}</div>
    <div className="cc-sub">{n.toLocaleDateString('he-IL', { month: 'long', year: 'numeric' })}</div>
    {heb && <div className="cc-sub heb">{heb}</div>}</div>
}
function Calendar({ d, set }) {
  const now = new Date(), base = new Date(now.getFullYear(), now.getMonth() + (d.off || 0), 1)
  const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(), lead = base.getDay()
  const cells = [...Array(lead).fill(''), ...Array.from({ length: days }, (_, i) => i + 1)]
  const today = d.off ? 0 : now.getDate()
  return <div className="cc-cal"><div className="cc-row"><Btn onClick={() => set({ off: (d.off || 0) - 1 })}>‹</Btn><b>{base.toLocaleDateString('he-IL', { month: 'long', year: 'numeric' })}</b><Btn onClick={() => set({ off: (d.off || 0) + 1 })}>›</Btn></div>
    <div className="cc-calg">{'אבגדהוש'.split('').map((x, i) => <i key={'h' + i}>{x}</i>)}{cells.map((c, i) => <span key={i} className={c === today ? 'on' : ''}>{c}</span>)}</div></div>
}
function Countdown({ d, set }) {
  const t = new Date(d.date + 'T00:00:00'), days = Math.ceil((t - new Date(new Date().toDateString())) / 864e5)
  return <div className="cc-col"><Edit v={d.what} on={v => set({ what: v })} ph="טיול שנתי" /><div className="cc-big">{isNaN(days) ? '—' : Math.max(0, days)}</div><div className="cc-sub">{days === 0 ? 'זה היום! 🎉' : days === 1 ? 'יום נשאר' : 'ימים נשארו'}</div><input type="date" className="cc-in" value={d.date} onChange={e => set({ date: e.target.value })} /></div>
}
function Schedule({ d, set }) {
  useTick(true, 30000)
  const now = new Date(), cur = pad(now.getHours()) + ':' + pad(now.getMinutes())
  const rows = d.rows, idx = rows.reduce((a, r, i) => r.t && r.t <= cur ? i : a, -1)
  const up = (i, p) => set({ rows: rows.map((r, j) => j === i ? { ...r, ...p } : r) })
  return <div className="cc-list">{rows.map((r, i) => <div key={i} className={'cc-li' + (i === idx ? ' on' : '')}><input type="time" className="cc-in t" value={r.t} onChange={e => up(i, { t: e.target.value })} /><input className="cc-in" value={r.x} onChange={e => up(i, { x: e.target.value })} /><button className="cc-x" onClick={() => set({ rows: rows.filter((_, j) => j !== i) })}>×</button></div>)}
    <Btn onClick={() => set({ rows: [...rows, { t: '', x: '' }] })}>+ הוספה</Btn></div>
}

// ---------- words ----------
const TextW = ({ d, set }) => <textarea className="cc-text" style={{ textAlign: d.c ? 'center' : 'start' }} value={d.t} onChange={e => set({ t: e.target.value })} onDoubleClick={() => set({ c: !d.c })} />
function DoNow({ d, set }) {
  return <div className="cc-col l"><div className="cc-tag">✏️ משימת פתיחה</div><textarea className="cc-text b" value={d.q} onChange={e => set({ q: e.target.value })} /><textarea className="cc-text s" value={d.h} onChange={e => set({ h: e.target.value })} /></div>
}
function Objective({ d, set }) {
  return <div className="cc-col l"><div className="cc-tag">🎯 היום אני יכול/ה…</div><textarea className="cc-text b" value={d.o} onChange={e => set({ o: e.target.value })} /><div className="cc-tag g">✅ אדע שהצלחתי כשאוכל…</div><textarea className="cc-text s" value={d.s} onChange={e => set({ s: e.target.value })} /></div>
}
const Question = ({ d, set }) => <div className="cc-col"><div className="cc-tag">❓ השאלה הגדולה</div><textarea className="cc-text b c" value={d.q} onChange={e => set({ q: e.target.value })} /></div>
function Checklist({ d, set, say }) {
  const up = (i, p) => { const items = d.items.map((r, j) => j === i ? { ...r, ...p } : r); set({ items }); if (p.ok && items.every(x => x.ok)) { chime(); say('🎉 הכול בוצע!') } else if (p.ok) pop() }
  return <div className="cc-list">{d.items.map((r, i) => <label key={i} className={'cc-li ck' + (r.ok ? ' ok' : '')}><input type="checkbox" checked={!!r.ok} onChange={e => up(i, { ok: e.target.checked })} /><input className="cc-in" value={r.x} onChange={e => up(i, { x: e.target.value })} /><button className="cc-x" onClick={e => { e.preventDefault(); set({ items: d.items.filter((_, j) => j !== i) }) }}>×</button></label>)}
    <div className="cc-row"><Btn onClick={() => set({ items: [...d.items, { x: '' }] })}>+ הוספה</Btn><Btn onClick={() => set({ items: d.items.map(x => ({ ...x, ok: false })) })}>↺</Btn></div></div>
}
const STICKY = ['#ffe58a', '#ffc6a8', '#c8f0d4', '#c9e3ff', '#f2c9ff']
const Sticky = ({ d, set }) => <textarea className="cc-sticky" style={{ background: STICKY[d.c % STICKY.length] }} value={d.t} onChange={e => set({ t: e.target.value })} onDoubleClick={() => set({ c: d.c + 1 })} title="לחיצה כפולה מחליפה צבע" />
function Reveal({ d, set, say }) {
  return <div className="cc-col"><textarea className="cc-text b c" value={d.q} onChange={e => set({ q: e.target.value })} />
    {d.open ? <div className="cc-ans" onClick={() => set({ open: 0 })}><textarea className="cc-text c" value={d.a} onChange={e => set({ a: e.target.value })} onClick={e => e.stopPropagation()} /></div>
      : <Btn className="cc-b go" onClick={() => { set({ open: 1 }); say('🥁 Ta-da!'); tone(523, 0, 0.15); tone(784, 0.12, 0.4) }}>לחשוף את התשובה</Btn>}</div>
}
const Vocab = ({ d, set }) => <div className="cc-col"><div className="cc-tag">📖 המילה היומית</div><input className="cc-in big" value={d.w} onChange={e => set({ w: e.target.value })} /><textarea className="cc-text s c" value={d.m} onChange={e => set({ m: e.target.value })} /><textarea className="cc-text s c i" value={d.ex} onChange={e => set({ ex: e.target.value })} /></div>
const Exit = ({ d, set }) => <div className="cc-col l"><div className="cc-tag">🚪 כרטיס יציאה</div><textarea className="cc-text b" value={d.q} onChange={e => set({ q: e.target.value })} /><div className="cc-sub">כתבו את התשובה על פתק והדביקו על הדלת ביציאה.</div></div>
const Banner = ({ d, set }) => <div className="cc-banner" onDoubleClick={() => set({ c: (d.c + 1) % 4 })} data-c={d.c}><input className="cc-in big" value={d.t} onChange={e => set({ t: e.target.value })} /></div>

// ---------- class ----------
const MODES = [['🤫', 'עבודה שקטה', 'כל אחד לבד'], ['👥', 'בזוגות', 'עובדים עם בן זוג'], ['🧩', 'קבוצות', 'עובדים בקבוצה'], ['🙋', 'כל הכיתה', 'עיניים לדובר'], ['🎧', 'תחנות', 'מחליפים כשהטיימר מצלצל']]
const WorkMode = ({ d, set }) => { const m = MODES[d.m % MODES.length]; return <div className="cc-col" {...kbd(() => set({ m: d.m + 1 }))} onClick={() => set({ m: d.m + 1 })} title="לחצו כדי להחליף"><div className="cc-emo">{m[0]}</div><div className="cc-mid">{m[1]}</div><div className="cc-sub">{m[2]}</div></div> }
const VOICES = [['0', 'שקט', '#4a5bd6'], ['1', 'לחישה', '#11806b'], ['2', 'קול של זוג', '#7aa62a'], ['3', 'קול של קבוצה', '#f28c28'], ['4', 'מציג', '#d0453b']]
// Microphone level 0–100 (smoothed). Nothing is recorded or sent: only the loudness is read, in the browser.
function useMicLevel() {
  const [lv, setLv] = useState(0), [on, setOn] = useState(false), st = useRef({})
  useEffect(() => () => { st.current.stop?.() }, [])
  const start = async () => {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true }), a = new (window.AudioContext || window.webkitAudioContext)(), an = a.createAnalyser()
    a.createMediaStreamSource(s).connect(an); an.fftSize = 512; const buf = new Uint8Array(an.fftSize); let raf, sm = 0, t = 0
    const loop = () => { an.getByteTimeDomainData(buf); let sum = 0; for (const v of buf) sum += (v - 128) ** 2; const r = Math.min(100, Math.sqrt(sum / buf.length) * 3.2)
      sm = r > sm ? sm * 0.6 + r * 0.4 : sm * 0.92 + r * 0.08 // rises fast, falls slowly, so it moves smoothly
      const now = performance.now(); if (now - t > 50) { t = now; setLv(sm) } raf = requestAnimationFrame(loop) }
    loop(); st.current.stop = () => { cancelAnimationFrame(raf); s.getTracks().forEach(x => x.stop()); a.close(); setOn(false); setLv(0) }; setOn(true)
  }
  return { lv, on, start, stop: () => st.current.stop?.() }
}
// Voice level (owner 16.12.2026: "it has to move: when I raise my voice it should go to the right place"). The teacher picks
// the allowed level; with the microphone on, the live marker moves up and down the five levels with the room's loudness,
// each row fills as the sound reaches it, and above the allowed level the board turns red and Buga asks for quiet.
const VOICE_STEPS = [0, 7, 18, 34, 55] // where each level starts on the 0–100 meter, at sensitivity 1
function Voice({ d, set, say }) {
  const mic = useMicLevel(), last = useRef(0), sens = d.s || 1
  const lvl = Math.min(100, mic.lv * sens)
  const live = mic.on ? VOICE_STEPS.reduce((k, v, i) => (lvl >= v ? i : k), 0) : -1
  const over = mic.on && live > d.l
  useEffect(() => {
    if (over && Date.now() - last.current > 5000) { last.current = Date.now(); buzz(); say(`🤫 ${VOICES[d.l][1]} בבקשה!`) }
  }, [over, d.l, say])
  const fill = i => { if (!mic.on) return 0; const a = VOICE_STEPS[i], b = VOICE_STEPS[i + 1] ?? 100; return Math.max(0, Math.min(1, (lvl - a) / (b - a))) }
  const listen = async () => { try { await mic.start() } catch { say('🎤 צריך את המיקרופון כדי להקשיב.') } }
  return <div className={'cc-voice' + (mic.on ? ' listening' : '') + (over ? ' over' : '')}>
    {[...VOICES.keys()].reverse().map(i => { const v = VOICES[i]; return <button key={i} className={(d.l === i ? 'on' : '') + (live === i ? ' live' : '') + (mic.on && i <= live ? ' lit' : '')} style={{ '--c': v[2], '--f': fill(i) }} onClick={() => set({ l: i })} title="לחיצה קובעת את הרמה המותרת עכשיו">
      <b>{v[0]}</b><span>{v[1]}</span>{d.l === i && <em>✓ מותר</em>}{live === i && <i aria-hidden="true">◀</i>}
    </button> })}
    <div className="cc-voice-bar">{mic.on
      ? <><Btn onClick={mic.stop}>⏹ להפסיק להקשיב</Btn><label className="cc-small">רגישות <input type="range" min="0.4" max="3" step="0.1" value={sens} onChange={e => set({ s: +e.target.value })} aria-label="רגישות המיקרופון" /></label><span className="cc-small">{over ? '🙉 חזק מדי' : '😌 בסדר'}</span></>
      : <><Btn className="cc-b go" onClick={listen}>🎤 להקשיב לכיתה</Btn><span className="cc-small">הסמן זז לפי עוצמת הקול. שום דבר לא מוקלט ולא נשלח.</span></>}</div>
  </div>
}
const Light = ({ d, set }) => <div className="cc-light">{['r', 'y', 'g'].map((c, i) => <button key={c} className={'l' + c + (d.l === i ? ' on' : '')} onClick={() => set({ l: i })} aria-label={['עצור', 'המתן', 'קדימה'][i]} />)}<div className="cc-sub">{['עוצרים ומקשיבים', 'קולות שקטים', 'אפשר להתחיל'][d.l]}</div></div>
function Noise({ d, set, say }) {
  const [lv, setLv] = useState(0), [on, setOn] = useState(false), st = useRef({})
  useEffect(() => () => { st.current.stop?.() }, [])
  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }), a = new (window.AudioContext || window.webkitAudioContext)(), an = a.createAnalyser()
      a.createMediaStreamSource(s).connect(an); an.fftSize = 512; const buf = new Uint8Array(an.fftSize); let raf, sm = 0, last = 0
      const loop = () => { an.getByteTimeDomainData(buf); let sum = 0; for (const v of buf) sum += (v - 128) ** 2; const r = Math.min(100, Math.sqrt(sum / buf.length) * 3.2); sm = sm * 0.85 + r * 0.15; setLv(sm)
        if (sm > d.max && Date.now() - last > 4000) { last = Date.now(); buzz(); say('🙉 רועש מדי! בואו נוריד את הקול.') } raf = requestAnimationFrame(loop) }
      loop(); st.current.stop = () => { cancelAnimationFrame(raf); s.getTracks().forEach(t => t.stop()); a.close() }; setOn(true)
    } catch { say('🎤 צריך את המיקרופון כדי להקשיב.') }
  }
  const c = lv > d.max ? '#d0453b' : lv > d.max * 0.7 ? '#f28c28' : '#11806b'
  return <div className="cc-col">{on ? <><div className="cc-meter"><i style={{ height: lv + '%', background: c }} /><b style={{ bottom: d.max + '%' }} /></div><div className="cc-sub">{lv > d.max ? '🙉 רועש מדי' : lv > d.max * 0.7 ? '😬 מתחיל להיות רועש' : '😌 בדיוק טוב'}</div>
    <input type="range" min="15" max="95" value={d.max} onChange={e => set({ max: +e.target.value })} aria-label="סף" /></> : <><div className="cc-emo">🎤</div><Btn className="cc-b go" onClick={start}>להתחיל להקשיב</Btn><div className="cc-small">שום דבר לא מוקלט ולא נשלח.</div></>}</div>
}
const BREAKS = ['עומדים ונמתחים לשמיים 10 שניות 🙆', '10 קפיצות פיסוק 🤸', 'קופאים כמו פסל עד שהמורה סופרת עד 5 🗿', 'ספרו לשכן על החיה האהובה עליכם ולמה 🦁', '3 נשימות איטיות כמו בלון 🎈', 'מציירים צורה באוויר עם המרפק ✍️', 'הולכים במקום כמו פינגווין 15 שניות 🐧', 'נוגעים במשהו כחול ואז במשהו עגול 🔵', 'כיף לשלושה חברים (גם באוויר נחשב!) ✋', 'עומדים על רגל אחת וסופרים עד 10 🦩', 'מריעים לעצמכם בשקט: ידיים למעלה, בלי קול 🙌', 'מנערים ידיים ורגליים 10 שניות 💃', 'אמרו 3 דברים שאתם שומעים עכשיו 👂', 'מזיזים אצבעות כמו טיפות גשם 🌧️', 'ריצה בהילוך איטי 10 שניות 🏃', 'עושים את הפרצוף הכי מצחיק ואז פרצוף רגוע 😜']
function BrainBreak({ d, set, say }) { return <div className="cc-col"><div className="cc-mid c">{BREAKS[d.i % BREAKS.length]}</div><Btn className="cc-b go" onClick={() => { const i = Math.floor(rand() * BREAKS.length); set({ i }); pop(); say('🤸 הפסקת תנועה!') }}>🎲 הפסקה חדשה</Btn></div> }
const SIGNALS = [['✋', 'שאלה'], ['✌️', 'שירותים'], ['🤞', 'מים'], ['👍', 'מסכים'], ['🤟', 'צריך עזרה'], ['✊', 'סיימתי']]
const Signals = () => <div className="cc-grid3">{SIGNALS.map(s => <div key={s[1]}><b>{s[0]}</b><span>{s[1]}</span></div>)}</div>
function Expect({ d, set }) { return <div className="cc-list">{d.items.map((x, i) => <div key={i} className="cc-li"><b>{i + 1}.</b><input className="cc-in" value={x} onChange={e => set({ items: d.items.map((y, j) => j === i ? e.target.value : y) })} /></div>)}<Btn onClick={() => set({ items: [...d.items, ''] })}>+ הוספה</Btn></div> }

// ---------- random ----------
function Names({ d, set, say, kb }) {
  const { db, list, names, save } = useNames(), [spin, setSpin] = useState(''), [edit, setEdit] = useState(false)
  const pick = () => {
    const pool = names.filter(n => !(d.used || []).includes(n)), src = pool.length ? pool : names
    if (!src.length) return; let k = 0
    const t = setInterval(() => { setSpin(src[Math.floor(rand() * src.length)]); tone(400 + k * 30, 0, 0.05, 'square', 0.08); if (++k > 14) { clearInterval(t); const w = src[Math.floor(rand() * src.length)]; setSpin(''); set({ cur: w, used: pool.length ? [...(d.used || []), w] : [w] }); chime(); say(`🌟 ${w}, זה את/ה!`) } }, 70)
  }
  useEffect(() => { kb.on('n', pick); return () => kb.off('n', pick) })
  if (edit) return <div className="cc-col"><textarea className="cc-text s" rows={6} value={list.names} onChange={e => save({ ...db, lists: db.lists.map((l, i) => i === db.cur ? { ...l, names: e.target.value, sample: false } : l) })} placeholder="שם אחד בכל שורה" /><Btn className="cc-b go" onClick={() => setEdit(false)}>Done ({names.length})</Btn></div>
  return <div className="cc-col"><div className="cc-big name">{spin || d.cur || '?'}</div><div className="cc-row"><Btn className="cc-b go" onClick={pick}>🎯 בחירה</Btn><Btn onClick={() => setEdit(true)}>✏️ הכיתה</Btn><Btn onClick={() => set({ used: [], cur: '' })}>↺</Btn></div>
    <div className="cc-small">{(d.used || []).length}/{names.length} נבחרו · בלי חזרות</div></div>
}
function Groups({ d, set, say }) {
  const { names } = useNames()
  const make = () => { const s = shuffle(names), g = Array.from({ length: Math.max(1, Math.min(d.n, s.length)) }, () => []); s.forEach((x, i) => g[i % g.length].push(x)); set({ g }); chime(); say(`🧩 ${g.length} קבוצות מוכנות!`) }
  return <div className="cc-col"><div className="cc-row sm"><Btn onClick={() => set({ n: Math.max(2, d.n - 1) })}>−</Btn><b>{d.n} groups</b><Btn onClick={() => set({ n: Math.min(12, d.n + 1) })}>+</Btn><Btn className="cc-b go" onClick={make}>🔀 חלוקה</Btn></div>
    <div className="cc-groups">{(d.g || []).map((g, i) => <div key={i}><b>Group {i + 1}</b>{g.map(n => <span key={n}>{n}</span>)}</div>)}</div></div>
}
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }
function Dice({ d, set, say }) {
  const [roll, setRoll] = useState(false)
  const go = () => { setRoll(true); noise(0, 0.4, 0.12, 2500); setTimeout(() => { const v = Array.from({ length: d.n }, () => 1 + Math.floor(rand() * 6)); setRoll(false); set({ v }); say(`🎲 ${v.reduce((a, b) => a + b, 0)}!`) }, 450) }
  return <div className="cc-col"><div className="cc-dice">{(d.v || [1]).slice(0, d.n).concat(Array(Math.max(0, d.n - (d.v || [1]).length)).fill(1)).map((v, i) => <div key={i} className={'cc-die' + (roll ? ' roll' : '')}>{Array.from({ length: 9 }, (_, k) => <i key={k} className={PIPS[v].includes(k) ? 'p' : ''} />)}</div>)}</div>
    <div className="cc-row"><Btn onClick={() => set({ n: Math.max(1, d.n - 1) })}>−</Btn><Btn className="cc-b go" onClick={go}>הטלה</Btn><Btn onClick={() => set({ n: Math.min(4, d.n + 1) })}>+</Btn></div></div>
}
function Coin({ d, set, say }) {
  const [f, setF] = useState(false)
  const go = () => { setF(true); tone(1200, 0, 0.08, 'triangle'); setTimeout(() => { const h = rand() < 0.5; setF(false); set({ h }); say(h ? '🪙 עץ!' : '🪙 פלי!') }, 700) }
  return <div className="cc-col"><div className={'cc-coin' + (f ? ' flip' : '')}>{d.h ? '🎂' : '🍊'}</div><div className="cc-sub">{f ? '…' : d.h ? 'עץ' : 'פלי'}</div><Btn className="cc-b go" onClick={go}>הטלה</Btn></div>
}
const WCOL = ['#f28c28', '#11806b', '#5b3416', '#4a5bd6', '#d0453b', '#7aa62a', '#c9568f', '#2a8fbf']
function Spinner({ d, set, say }) {
  const opts = d.o.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 16), n = Math.max(1, opts.length), [edit, setEdit] = useState(false)
  const go = () => { const k = Math.floor(rand() * n), rot = (d.rot || 0) + 1440 + (360 - (k + 0.5) * 360 / n) - ((d.rot || 0) % 360); set({ rot, w: '' }); for (let i = 0; i < 18; i++) tone(500, i * 0.12 * (1 + i / 12), 0.03, 'square', 0.06); setTimeout(() => { set({ w: opts[k] }); chime(); say(`🎡 ${opts[k]}!`) }, 3200) }
  if (edit) return <div className="cc-col"><textarea className="cc-text s" rows={6} value={d.o} onChange={e => set({ o: e.target.value })} /><Btn className="cc-b go" onClick={() => setEdit(false)}>סיום</Btn></div>
  return <div className="cc-col"><div className="cc-wheel"><svg viewBox="-50 -50 100 100" style={{ transform: `rotate(${d.rot || 0}deg)` }}>{opts.map((o, i) => { const a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI, m = (a0 + a1) / 2; return <g key={i}><path d={n === 1 ? 'M0 -48 A48 48 0 1 1 -0.01 -48 Z' : `M0 0 L${48 * Math.sin(a0)} ${-48 * Math.cos(a0)} A48 48 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${48 * Math.sin(a1)} ${-48 * Math.cos(a1)} Z`} fill={WCOL[i % WCOL.length]} /><text transform={`rotate(${m * 180 / Math.PI}) translate(0 -30)`} textAnchor="middle" fontSize={n > 10 ? 5 : 7} fill="#fff">{o.slice(0, 12)}</text></g> })}</svg><b className="cc-pointer">▼</b></div>
    <div className="cc-row"><Btn className="cc-b go" onClick={go}>סיבוב</Btn><Btn onClick={() => setEdit(true)}>✏️</Btn></div>{d.w && <div className="cc-mid">{d.w}</div>}</div>
}
function RandNum({ d, set, say }) {
  return <div className="cc-col"><div className="cc-big">{d.v ?? '?'}</div><div className="cc-row sm"><input className="cc-in n" type="number" value={d.a} onChange={e => set({ a: +e.target.value })} />עד<input className="cc-in n" type="number" value={d.b} onChange={e => set({ b: +e.target.value })} /></div>
    <Btn className="cc-b go" onClick={() => { const lo = Math.min(d.a, d.b), hi = Math.max(d.a, d.b), v = lo + Math.floor(rand() * (hi - lo + 1)); set({ v }); pop(); say(`🔢 ${v}`) }}>הגרלת מספר</Btn></div>
}

// ---------- game ----------
function Score({ d, set, say }) {
  const up = (i, p) => set({ t: d.t.map((t, j) => j === i ? { ...t, ...p } : t) })
  const add = (i, v) => { up(i, { s: d.t[i].s + v }); if (v > 0) { tone(784, 0, 0.12); tone(1047, 0.1, 0.2); say(`⭐ +${v} ל${d.t[i].n}!`) } }
  const top = Math.max(...d.t.map(t => t.s))
  return <div className="cc-score">{d.t.map((t, i) => <div key={i} style={{ '--c': WCOL[i % WCOL.length] }} className={t.s === top && top > 0 ? 'lead' : ''}><input className="cc-in" value={t.n} onChange={e => up(i, { n: e.target.value })} /><b>{t.s}</b><div className="cc-row sm"><Btn onClick={() => add(i, -1)}>−</Btn><Btn className="cc-b go" onClick={() => add(i, 1)}>+1</Btn><Btn onClick={() => add(i, 5)}>+5</Btn></div></div>)}
    <div className="cc-row sm"><Btn onClick={() => set({ t: [...d.t, { n: 'קבוצה ' + (d.t.length + 1), s: 0 }].slice(0, 8) })}>+ קבוצה</Btn><Btn onClick={() => set({ t: d.t.slice(0, Math.max(2, d.t.length - 1)) })}>− קבוצה</Btn><Btn onClick={() => set({ t: d.t.map(t => ({ ...t, s: 0 })) })}>↺</Btn></div></div>
}
function Buzzer({ d, set, say }) {
  const hit = i => { if (d.w != null) return; set({ w: i }); buzz(); tone(880, 0.25, 0.3); say(`🚨 ${d.teams[i]} לחצו ראשונים!`) }
  useEffect(() => { const k = e => { const i = '1234'.indexOf(e.key); if (i >= 0 && i < d.teams.length && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) hit(i) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) })
  return <div className="cc-col"><div className="cc-buzz">{d.teams.map((t, i) => <button key={i} className={d.w === i ? 'win' : d.w != null ? 'lose' : ''} style={{ '--c': WCOL[i] }} onClick={() => hit(i)}><b>{i + 1}</b>{t}</button>)}</div><Btn onClick={() => set({ w: null })}>↺ איפוס באזרים</Btn><div className="cc-small">Keys 1–{d.teams.length} work too</div></div>
}

// ---------- media ----------
function Qr({ d, set }) {
  const [svg, setSvg] = useState('')
  useEffect(() => { let live = true; if (!d.u) { setSvg(''); return } import('qrcode').then(({ default: Q }) => Q.toString(d.u, { type: 'svg', margin: 1 })).then(s => { if (live) setSvg(s) }).catch(() => {}); return () => { live = false } }, [d.u])
  return <div className="cc-col">{svg ? <div className="cc-qr" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="cc-emo">🔗</div>}<input className="cc-in" value={d.u} placeholder="הדביקו קישור" aria-label="הדביקו קישור" onChange={e => set({ u: e.target.value.trim() })} /></div>
}
const okUrl = u => /^https:\/\/[^\s"'<>]+$/i.test(u || '')
const Img = ({ d, set }) => <div className="cc-col">{okUrl(d.u) ? <img className="cc-img" src={d.u} alt="" referrerPolicy="no-referrer" /> : <div className="cc-emo">🖼️</div>}<input className="cc-in" value={d.u} placeholder="קישור לתמונה (https://…)" aria-label="קישור לתמונה (https://…)" onChange={e => set({ u: e.target.value.trim() })} /></div>
const ytId = u => (String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1]
const Video = ({ d, set }) => { const id = ytId(d.u); return <div className="cc-col">{id ? <iframe className="cc-img" src={`https://www.youtube-nocookie.com/embed/${id}`} title="סרטון" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> : <div className="cc-emo">🎬</div>}<input className="cc-in" value={d.u} placeholder="קישור ליוטיוב" aria-label="קישור ליוטיוב" onChange={e => set({ u: e.target.value.trim() })} /></div> }
const LinkW = ({ d, set }) => <div className="cc-col"><input className="cc-in" value={d.t} placeholder="כותרת" aria-label="כותרת" onChange={e => set({ t: e.target.value })} /><input className="cc-in" value={d.u} placeholder="https://…" aria-label="https://…" onChange={e => set({ u: e.target.value.trim() })} />{okUrl(d.u) && <a className="cc-b go" href={d.u} target="_blank" rel="noopener">פתיחה ↗</a>}</div>

// ---------- math & check-ins ----------
function Calc({ d, set }) {
  const press = k => { let x = d.x || ''; if (k === 'C') x = ''; else if (k === '⌫') x = x.slice(0, -1); else if (k === '=') { try { const s = x.replace(/×/g, '*').replace(/÷/g, '/'); x = /^[\d.+\-*/() ]+$/.test(s) ? String(+Function('return (' + s + ')')().toFixed(8)) : 'שגיאה' } catch { x = 'שגיאה' } } else x = (x === 'שגיאה' ? '' : x) + k; set({ x }) }
  return <div className="cc-calc"><div className="cc-mid r">{d.x || '0'}</div><div className="cc-keys">{['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '⌫', '='].map(k => <button key={k} onClick={() => press(k)} className={/[=÷×+\-]/.test(k) ? 'op' : ''}>{k}</button>)}</div></div>
}
function NumberLine({ d, set }) {
  const n = Math.max(2, Math.min(20, (d.b - d.a) / (d.s || 1))), ticks = Array.from({ length: Math.floor(n) + 1 }, (_, i) => +(d.a + i * (d.s || 1)).toFixed(4))
  return <div className="cc-col"><svg viewBox="0 0 220 50" className="cc-nl"><line x1="8" y1="25" x2="212" y2="25" />{ticks.map((t, i) => { const x = 10 + i * 200 / (ticks.length - 1); return <g key={i} onClick={() => set({ m: d.m === t ? null : t })} style={{ cursor: 'pointer' }}><line x1={x} y1="19" x2={x} y2="31" /><text x={x} y="44" textAnchor="middle">{t}</text>{d.m === t && <circle cx={x} cy="25" r="5" className="m" />}</g> })}</svg>
    <div className="cc-row sm"><input className="cc-in n" type="number" value={d.a} onChange={e => set({ a: +e.target.value })} />עד<input className="cc-in n" type="number" value={d.b} onChange={e => set({ b: +e.target.value })} />קפיצה<input className="cc-in n" type="number" value={d.s} step="0.5" onChange={e => set({ s: Math.max(0.1, +e.target.value) })} /></div></div>
}
function Poll({ d, set }) {
  const tot = d.o.reduce((a, o) => a + o.v, 0) || 1
  return <div className="cc-list"><input className="cc-in b" value={d.q} onChange={e => set({ q: e.target.value })} />{d.o.map((o, i) => <div key={i} className="cc-poll" onClick={() => { set({ o: d.o.map((x, j) => j === i ? { ...x, v: x.v + 1 } : x) }); pop() }}><i style={{ width: o.v / tot * 100 + '%', background: WCOL[i % WCOL.length] }} /><input className="cc-in" value={o.t} onClick={e => e.stopPropagation()} onChange={e => set({ o: d.o.map((x, j) => j === i ? { ...x, t: e.target.value } : x) })} /><b>{o.v}</b></div>)}
    <div className="cc-row sm"><Btn onClick={() => set({ o: [...d.o, { t: 'אפשרות', v: 0 }] })}>+ אפשרות</Btn><Btn onClick={() => set({ o: d.o.map(x => ({ ...x, v: 0 })) })}>↺</Btn></div><div className="cc-small">לוחצים על עמודה כדי להוסיף קול</div></div>
}
const MOODS = ['😄', '🙂', '😐', '😟', '😴', '🤩']
const Mood = ({ d, set }) => <div className="cc-col"><div className="cc-sub">איך אתם מרגישים?</div><div className="cc-moods">{MOODS.map((m, i) => <button key={m} onClick={() => { set({ v: d.v.map((x, j) => j === i ? x + 1 : x) }); pop() }}>{m}<b>{d.v[i] || ''}</b></button>)}</div><Btn onClick={() => set({ v: MOODS.map(() => 0) })}>↺</Btn></div>
function Sketch({ d, set }) {
  const cv = useRef(null), dr = useRef(null)
  useEffect(() => { const c = cv.current, x = c.getContext('2d'); if (d.img) { const im = new Image(); im.onload = () => x.drawImage(im, 0, 0); im.src = d.img } }, [])
  const pos = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * cv.current.width / r.width, (e.clientY - r.top) * cv.current.height / r.height] }
  return <div className="cc-col"><canvas ref={cv} width="600" height="400" className="cc-sketch" onPointerDown={e => { e.stopPropagation(); cv.current.setPointerCapture(e.pointerId); dr.current = pos(e) }}
    onPointerMove={e => { if (!dr.current) return; const x = cv.current.getContext('2d'), p = pos(e); x.strokeStyle = d.c; x.lineWidth = d.c === '#ffffff' ? 22 : 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...dr.current); x.lineTo(...p); x.stroke(); dr.current = p }}
    onPointerUp={() => { dr.current = null; try { set({ img: cv.current.toDataURL('image/webp', 0.6) }) } catch {} }} />
    <div className="cc-row sm">{['#2a1d12', '#f28c28', '#11806b', '#d0453b', '#4a5bd6', '#ffffff'].map(c => <button key={c} className={'cc-sw' + (d.c === c ? ' on' : '')} style={{ background: c }} onClick={() => set({ c })} aria-label={c === '#ffffff' ? 'מחק' : 'צבע'} />)}<Btn onClick={() => { cv.current.getContext('2d').clearRect(0, 0, 600, 400); set({ img: '' }) }}>🗑</Btn></div></div>
}

export const W = {
  timer: { e: '⏱️', n: 'טיימר', cat: 'זמן', w: 24, h: 36, d: { left: 300, total: 300 }, R: Timer },
  vtimer: { e: '🥧', n: 'טיימר עוגה', cat: 'זמן', w: 22, h: 40, d: { left: 180, total: 180 }, R: VisualTimer },
  stopwatch: { e: '⏲️', n: 'שעון עצר', cat: 'זמן', w: 22, h: 28, d: { acc: 0 }, R: Stopwatch },
  clock: { e: '🕐', n: 'שעון', cat: 'זמן', w: 24, h: 34, d: { st: 'digital' }, R: Clock },
  date: { e: '📅', n: 'התאריך היום', cat: 'זמן', w: 20, h: 30, d: {}, R: DateW },
  calendar: { e: '🗓️', n: 'לוח שנה', cat: 'זמן', w: 24, h: 40, d: {}, R: Calendar },
  countdown: { e: '⏳', n: 'ימים עד…', cat: 'זמן', w: 20, h: 34, d: { what: 'חופשת חנוכה', date: '' }, R: Countdown },
  schedule: { e: '🗒️', n: 'מערכת שעות', cat: 'זמן', w: 26, h: 44, d: { rows: [{ t: '08:30', x: 'מפגש בוקר' }, { t: '09:00', x: 'קריאה' }, { t: '10:15', x: 'הפסקה' }, { t: '10:30', x: 'חשבון' }] }, R: Schedule },
  text: { e: '📝', n: 'טקסט', cat: 'מילים', w: 30, h: 30, d: { t: 'היום:\n1. חימום\n2. קריאה בזוגות\n3. כרטיס יציאה' }, R: TextW },
  donow: { e: '✏️', n: 'משימת פתיחה', cat: 'מילים', w: 32, h: 34, d: { q: 'כתבו 3 דברים שאתם זוכרים מהשיעור של אתמול.', h: 'עבודה שקטה · 5 דקות' }, R: DoNow },
  objective: { e: '🎯', n: 'מטרת השיעור', cat: 'מילים', w: 32, h: 36, d: { o: 'להסביר איך צמחים מייצרים לעצמם מזון.', s: '…אני יכול/ה לצייר ולתייג את השלבים.' }, R: Objective },
  question: { e: '❓', n: 'שאלה גדולה', cat: 'מילים', w: 30, h: 26, d: { q: 'למה יש עונות בשנה?' }, R: Question },
  checklist: { e: '✅', n: 'רשימת משימות', cat: 'מילים', w: 26, h: 38, d: { items: [{ x: 'שם על הדף' }, { x: 'לקרוא את השאלה פעמיים' }, { x: 'לבדוק את העבודה' }] }, R: Checklist },
  sticky: { e: '🟨', n: 'פתק דביק', cat: 'מילים', w: 18, h: 26, d: { t: 'תזכורת: להחזיר ספרי ספרייה ביום שישי!', c: 0 }, R: Sticky },
  reveal: { e: '🎁', n: 'חשיפת תשובה', cat: 'מילים', w: 28, h: 32, d: { q: 'כמה זה 7 × 8?', a: '56', open: 0 }, R: Reveal },
  vocab: { e: '📖', n: 'המילה היומית', cat: 'מילים', w: 28, h: 34, d: { w: 'סקרן', m: 'רוצה לדעת או ללמוד משהו', ex: 'הילדה הסקרנית פתחה את הקופסה.' }, R: Vocab },
  exit: { e: '🚪', n: 'כרטיס יציאה', cat: 'מילים', w: 28, h: 30, d: { q: 'דבר אחד שלמדתי היום הוא…' }, R: Exit },
  banner: { e: '📣', n: 'כרזה', cat: 'מילים', w: 60, h: 14, d: { t: 'ברוכים השבים, כוכבים! 🌟', c: 0 }, R: Banner },
  workmode: { e: '🤝', n: 'מצב עבודה', cat: 'כיתה', w: 20, h: 28, d: { m: 0 }, R: WorkMode },
  voice: { e: '🔊', n: 'עוצמת קול', cat: 'כיתה', w: 22, h: 44, d: { l: 1, s: 1 }, R: Voice },
  light: { e: '🚦', n: 'רמזור', cat: 'כיתה', w: 14, h: 44, d: { l: 2 }, R: Light },
  noise: { e: '🎤', n: 'מד רעש', cat: 'כיתה', w: 18, h: 44, d: { max: 60 }, R: Noise },
  brain: { e: '🤸', n: 'הפסקת תנועה', cat: 'כיתה', w: 26, h: 28, d: { i: 0 }, R: BrainBreak },
  signals: { e: '✋', n: 'סימני ידיים', cat: 'כיתה', w: 26, h: 32, d: {}, R: Signals },
  expect: { e: '📋', n: 'כללי הכיתה', cat: 'כיתה', w: 26, h: 34, d: { items: ['מקשיבים כשאחרים מדברים', 'מנסים כמיטב יכולתנו', 'נחמדים זה לזה'] }, R: Expect },
  mood: { e: '😊', n: 'איך אני מרגיש/ה', cat: 'כיתה', w: 30, h: 26, d: { v: [0, 0, 0, 0, 0, 0] }, R: Mood },
  names: { e: '🎯', n: 'בוחר שמות', cat: 'הגרלה', w: 24, h: 30, d: { used: [], cur: '' }, R: Names },
  groups: { e: '🧩', n: 'יוצר קבוצות', cat: 'הגרלה', w: 34, h: 40, d: { n: 4 }, R: Groups },
  dice: { e: '🎲', n: 'קובייה', cat: 'הגרלה', w: 20, h: 28, d: { n: 2, v: [3, 5] }, R: Dice },
  coin: { e: '🪙', n: 'הטלת מטבע', cat: 'הגרלה', w: 16, h: 30, d: { h: true }, R: Coin },
  spinner: { e: '🎡', n: 'גלגל מזל', cat: 'הגרלה', w: 24, h: 46, d: { o: 'קריאה בקול\nשיתוף בזוג\nלצייר את זה\nלהציג את זה\nכתיבה מהירה\nללמד מישהו אחר' }, R: Spinner },
  number: { e: '🔢', n: 'מספר אקראי', cat: 'הגרלה', w: 18, h: 30, d: { a: 1, b: 30 }, R: RandNum },
  score: { e: '🏆', n: 'לוח ניקוד', cat: 'משחק', w: 40, h: 34, d: { t: [{ n: 'עוגות', s: 0 }, { n: 'תפוזים', s: 0 }] }, R: Score },
  buzzer: { e: '🚨', n: 'באזרים', cat: 'משחק', w: 34, h: 30, d: { teams: ['קבוצה 1', 'קבוצה 2', 'קבוצה 3', 'קבוצה 4'], w: null }, R: Buzzer },
  poll: { e: '📊', n: 'סקר מהיר', cat: 'משחק', w: 28, h: 36, d: { q: 'לאיזה כוכב לכת הייתם טסים?', o: [{ t: 'מאדים', v: 0 }, { t: 'שבתאי', v: 0 }, { t: 'צדק', v: 0 }] }, R: Poll },
  qr: { e: '🔳', n: 'קוד QR', cat: 'מדיה', w: 18, h: 38, d: { u: 'https://thinkabara.com' }, R: Qr },
  image: { e: '🖼️', n: 'תמונה', cat: 'מדיה', w: 26, h: 36, d: { u: '' }, R: Img },
  video: { e: '🎬', n: 'סרטון', cat: 'מדיה', w: 34, h: 40, d: { u: '' }, R: Video },
  link: { e: '🔗', n: 'קישור', cat: 'מדיה', w: 22, h: 24, d: { t: 'המשחק של היום', u: 'https://thinkabara.com/live' }, R: LinkW },
  calc: { e: '🧮', n: 'מחשבון', cat: 'חשבון', w: 20, h: 46, d: {}, R: Calc },
  numline: { e: '📏', n: 'ישר מספרים', cat: 'חשבון', w: 40, h: 26, d: { a: 0, b: 10, s: 1, m: null }, R: NumberLine },
  sketch: { e: '🖍️', n: 'לוח מחיק קטן', cat: 'חשבון', w: 30, h: 40, d: { c: '#2a1d12', img: '' }, R: Sketch },
}
export const CATS = ['זמן', 'מילים', 'כיתה', 'הגרלה', 'משחק', 'מדיה', 'חשבון']
