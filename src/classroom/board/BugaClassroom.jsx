// UGABUGA classroom board (owner 16.12.2026): a projector board in Hebrew, all features free for now.
// Widgets live on a 16:9 stage in percent units; saved in this browser; "Share" puts the board in the link hash.
import { useEffect, useMemo, useRef, useState } from 'react'
import { W as BASE, chime } from './widgets.jsx'
import { GAMES } from './games.jsx'
import { Library } from './library.jsx'
import { fullscreen } from './classList.js'
import './buga-classroom.css'

const W = { ...BASE, ...GAMES, lib: { e: '📚', n: 'הספרייה של עוגה בוגה', cat: 'ספרייה', w: 70, h: 84, d: {}, R: Library } }
const CATS = ['זמן', 'מילים', 'כיתה', 'הגרלה', 'משחק', 'מדיה', 'חשבון']
export const FREE = new Set(['timer', 'clock', 'date', 'text', 'checklist', 'sticky', 'names', 'dice', 'light', 'workmode'])
const KEY = 'ugabuga-classroom-v1'
const THEMES = { cream: 'קרם', orange: 'כתום', mint: 'מנטה', sky: 'שמיים', night: 'עת', chalk: 'לוח גיר', snow: 'חורף', cork: 'לוח שעם' }
const ACCENTS = ['', '#f28c28', '#11806b', '#4a5bd6', '#d0453b', '#c9568f', '#7aa62a', '#5b3416']
let uid = Date.now() % 100000
// Layout (owner 16.12.2026: a new widget must fit in with the others, not land on top of them).
const G = 1.5 // gap between widgets, % of the board
const hits = (a, b) => a.x < b.x + b.w + G && b.x < a.x + a.w + G && a.y < b.y + b.h + G && b.y < a.y + a.h + G
// First free spot for a w×h widget, scanning from the top right (the board reads right to left).
function freeSpot(ws, w, h) {
  const live = ws.filter(o => !o.max)
  for (let y = G; y + h <= 100 - G + 0.01; y += 1) for (let x = 100 - G - w; x >= G - 0.01; x -= 1) {
    const c = { x, y, w, h }
    if (!live.some(o => hits(c, o))) return c
  }
  return null
}
// Tidy every widget into an even grid (right to left, top to bottom), each in its own cell.
function tile(ws) {
  const list = ws.filter(o => !o.max), n = list.length
  if (!n) return ws
  const cols = Math.ceil(Math.sqrt(n * 1.4)), rows = Math.ceil(n / cols)
  const cw = (100 - G * (cols + 1)) / cols, ch = (100 - G * (rows + 1)) / rows
  const pos = new Map(list.map((o, i) => { const c = i % cols, r = Math.floor(i / cols); return [o.id, { x: +(100 - G - (c + 1) * cw - c * G).toFixed(2), y: +(G + r * (ch + G)).toFixed(2), w: +cw.toFixed(2), h: +ch.toFixed(2) }] }))
  return ws.map(o => pos.has(o.id) ? { ...o, ...pos.get(o.id) } : o)
}
// After a drag or resize, the widgets it now covers move aside to the nearest free spot (owner 16.12.2026: "when I bring
// the voice widget there, it should make room"). A widget that finds no spot at its size tries smaller; if none, tidy all.
function makeRoom(ws, id) {
  const me = ws.find(o => o.id === id)
  if (!me || me.max) return ws
  let out = ws
  for (const o of ws) {
    if (o.id === id || o.max || o.lock || !hits(me, o)) continue
    const rest = out.filter(x => x.id !== o.id)
    const spot = freeSpot(rest, o.w, o.h) || freeSpot(rest, o.w * 0.8, o.h * 0.8) || freeSpot(rest, o.w * 0.6, o.h * 0.6)
    if (!spot) return tile(ws)
    out = out.map(x => (x.id === o.id ? { ...x, ...spot } : x))
  }
  return out
}
// After a drag: pull the widget's edges onto the nearest edges of the others (and the board), so rows line up.
function snapEdges(w, ws) {
  const T = 2, xs = [G, 100 - G], ys = [G, 100 - G]
  for (const o of ws) if (o.id !== w.id && !o.max) { xs.push(o.x, o.x + o.w, o.x - G, o.x + o.w + G); ys.push(o.y, o.y + o.h, o.y - G, o.y + o.h + G) }
  const near = (v, list) => { let b = null; for (const t of list) if (Math.abs(t - v) <= T && (b === null || Math.abs(t - v) < Math.abs(b - v))) b = t; return b }
  let { x, y } = w
  const l = near(x, xs), r = near(x + w.w, xs), t = near(y, ys), b = near(y + w.h, ys)
  if (l !== null && (r === null || Math.abs(l - x) <= Math.abs(r - x - w.w))) x = l; else if (r !== null) x = r - w.w
  if (t !== null && (b === null || Math.abs(t - y) <= Math.abs(b - y - w.h))) y = t; else if (b !== null) y = b - w.h
  return { ...w, x: +x.toFixed(2), y: +y.toFixed(2) }
}
const mk = (type, x, y, w, h, d) => ({ id: ++uid, type, x, y, w: w ?? W[type].w, h: h ?? W[type].h, d: { ...W[type].d, ...(d || {}) } })
const TEMPLATES = {
  morning: ['☀️ מפגש בוקר', () => [mk('banner', 2, 3, 62, 13, { t: 'בוקר טוב, כוכבים! ☀️' }), mk('date', 66, 3, 32, 24), mk('schedule', 2, 19, 30, 62), mk('mood', 34, 19, 30, 30), mk('vocab', 34, 52, 30, 38), mk('clock', 66, 30, 32, 22), mk('names', 66, 55, 32, 35)]],
  donow: ['✏️ משימת פתיחה + טיימר', () => [mk('donow', 2, 4, 52, 55), mk('timer', 57, 4, 41, 55, { left: 300, total: 300 }), mk('workmode', 2, 63, 30, 33), mk('voice', 34, 63, 30, 33, { l: 0 }), mk('objective', 66, 63, 32, 33)]],
  groups: ['🧩 עבודה בקבוצות', () => [mk('text', 2, 4, 40, 42, { t: 'משימה לקבוצה:\n1. קוראים את הכרטיס\n2. מחליטים יחד\n3. אחד כותב\n4. מוכנים לשתף' }), mk('groups', 44, 4, 54, 52), mk('timer', 2, 50, 30, 46, { left: 900, total: 900 }), mk('voice', 34, 60, 30, 36, { l: 3 }), mk('names', 66, 60, 32, 36)]],
  test: ['📝 יום מבחן', () => [mk('banner', 2, 3, 96, 14, { t: 'מבחן מתקיים, בבקשה לשמור על שקט 🤫', c: 2 }), mk('timer', 2, 20, 46, 50, { left: 2400, total: 2400 }), mk('checklist', 50, 20, 48, 50, { items: [{ x: 'שם על כל דף' }, { x: 'לענות על כל שאלה' }, { x: 'לבדוק את העבודה' }, { x: 'לקרוא ספר בסיום' }] }), mk('light', 2, 73, 14, 24, { l: 0 }), mk('signals', 18, 73, 40, 24), mk('clock', 60, 73, 38, 24)]],
  game: ['🏆 שעשועון', () => [mk('quizgrid', 2, 3, 62, 94), mk('timer', 66, 3, 32, 40, { left: 30, total: 30 }), mk('buzzer', 66, 46, 32, 51, { teams: ['קבוצה 1', 'קבוצה 2', 'קבוצה 3'] })]],
  review: ['🎯 משחקי חזרה', () => [mk('score', 2, 3, 56, 34, { t: [{ n: 'עוגות', s: 0 }, { n: 'תפוזים', s: 0 }] }), mk('spinner', 60, 3, 38, 52), mk('facts', 2, 40, 28, 57), mk('scramble', 32, 40, 26, 57), mk('reveal', 60, 58, 38, 39)]],
  play: ['🎲 שישי כיפי', () => [mk('tictac', 2, 3, 30, 60), mk('four', 34, 3, 36, 64), mk('wyr', 72, 3, 26, 46), mk('mystery', 72, 52, 26, 45), mk('dice', 2, 66, 30, 31)]],
  learn: ['📚 לומדים עם האתר', () => [mk('lib', 2, 3, 70, 94), mk('timer', 74, 3, 24, 40), mk('names', 74, 46, 24, 51)]],
  brain: ['🤸 הפסקת תנועה', () => [mk('brain', 4, 6, 56, 44), mk('vtimer', 64, 6, 32, 60, { left: 120, total: 120 }), mk('dice', 4, 54, 28, 40), mk('coin', 34, 54, 26, 40)]],
  end: ['🌙 סוף היום', () => [mk('banner', 2, 3, 96, 13, { t: 'עבודה מצוינת היום! 🌟', c: 1 }), mk('checklist', 2, 19, 36, 60, { items: [{ x: 'שולחן נקי' }, { x: 'שיעורי בית בתיקייה' }, { x: 'כיסא למעלה' }, { x: 'מעיל ותיק' }] }), mk('exit', 40, 19, 32, 40), mk('mood', 40, 62, 32, 34), mk('clock', 74, 19, 24, 26), mk('sticky', 74, 48, 24, 48, { t: 'מחר: יום ספרייה 📚' })]],
}
const FREE_START = () => [mk('text', 2, 4, 46, 46), mk('timer', 51, 4, 47, 46), mk('workmode', 2, 54, 30, 42), mk('light', 34, 54, 14, 42), mk('names', 51, 54, 47, 42)]
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))))
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s))))
const SKIP = ['img', 'used', 'cur', 'g', 'run', 'end', 'acc', 'start', 'cards', 'got', 'b', 'sc', 'c', 'open']
const shareable = b => ({ theme: b.theme, ws: b.ws.map(({ type, x, y, w, h, d, t, a, z }) => ({ type, x, y, w, h, t, a, z, d: Object.fromEntries(Object.entries(d).filter(([k]) => !SKIP.includes(k))) })) })
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const fix = ws => (ws || []).filter(w => W[w.type]).map(w => ({ ...w, id: ++uid, d: { ...W[w.type].d, ...w.d } }))

function useKb() {
  const subs = useRef({})
  return useMemo(() => ({ on: (k, f) => { (subs.current[k] ||= new Set()).add(f) }, off: (k, f) => subs.current[k]?.delete(f), fire: k => { const s = subs.current[k]; if (s?.size) { [...s][0](); return true } return false } }), [])
}
export default function BugaClassroom() {
  const [dragId, setDragId] = useState(null)
  const [db, setDb] = useState(null), [menu, setMenu] = useState(''), [wb, setWb] = useState(false), [bubble, setBubble] = useState(null), [msg, setMsg] = useState('')
  const [snap, setSnap] = useState(true), [opt, setOpt] = useState(null)
  const stage = useRef(null), shell = useRef(null), kb = useKb(), saveT = useRef(0)
  useEffect(() => {
    let v = null
    try { v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && !v.boards) v = { cur: 0, boards: [{ name: 'הלוח שלי', theme: v.theme, ws: v.ws }] }; if (v) v.boards = v.boards.map(b => ({ ...b, ws: fix(b.ws) })) } catch { v = null }
    if (!v) v = { cur: 0, boards: [{ name: 'הלוח שלי', theme: 'cream', ws: FREE_START() }] }
    try { const m = location.hash.match(/#b=([^&]+)/); if (m) { const b = dec(m[1]); v.boards.push({ name: 'לוח משותף', theme: b.theme || 'cream', ws: fix(b.ws) }); v.cur = v.boards.length - 1; history.replaceState(null, '', location.pathname) } } catch {}
    const t = new URLSearchParams(location.search).get('template'); if (TEMPLATES[t]) { v.boards.push({ name: TEMPLATES[t][0], theme: 'cream', ws: TEMPLATES[t][1]() }); v.cur = v.boards.length - 1 }
    setDb(v)
  }, [])
  useEffect(() => { if (!db) return; clearTimeout(saveT.current); saveT.current = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch {} }, 400) }, [db])
  const say = t => setBubble({ t, k: Date.now() })
  useEffect(() => { if (!bubble) return; const t = setTimeout(() => setBubble(null), 3800); return () => clearTimeout(t) }, [bubble])
  const P = true // everything is free on UGABUGA for now
  const gate = () => true
  useEffect(() => {
    const k = e => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return
      if (e.key === ' ') { if (kb.fire('space')) e.preventDefault() }
      else if (e.key === 'f' || e.key === 'F') fullscreen(shell.current)
      else if (e.key === 'w' || e.key === 'W') { if (gate('wb')) setWb(x => !x) }
      else if (e.key === 'n' || e.key === 'N') kb.fire('n')
      else if (e.key === 'Escape') { setMenu(''); setOpt(null) }
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })
  if (!db) return <div className="cc-shell"><div className="cc-stage" data-theme="cream" /></div>

  const s = db.boards[db.cur] || db.boards[0]
  const setS = f => setDb(o => ({ ...o, boards: o.boards.map((b, i) => i === o.cur ? f(b) : b) }))
  const upW = (id, p) => setS(o => ({ ...o, ws: o.ws.map(w => w.id === id ? { ...w, ...p } : w) }))
  const setD = id => p => setS(o => ({ ...o, ws: o.ws.map(w => w.id === id ? { ...w, d: { ...w.d, ...p } } : w) }))
  // Bring to front with a z number, never by reordering (moving DOM nodes mid-press cancels the click).
  const front = id => setS(o => { const top = Math.max(0, ...o.ws.map(x => x.z0 || 0)), w = o.ws.find(x => x.id === id); return !w || ((w.z0 || 0) === top && top > 0) ? o : { ...o, ws: o.ws.map(x => x.id === id ? { ...x, z0: top + 1 } : x) } })
  const add = type => {
    if (!FREE.has(type) && !gate(type)) return
    const bw = W[type].w, bh = W[type].h, z0 = Math.max(0, ...s.ws.map(x => x.z0 || 0)) + 1
    const spot = freeSpot(s.ws, bw, bh) || freeSpot(s.ws, bw * 0.75, bh * 0.75) || freeSpot(s.ws, bw * 0.55, bh * 0.55)
    const w = { ...mk(type, 0, 0), z0, ...(spot || {}) }
    setS(o => ({ ...o, ws: spot ? [...o.ws, w] : tile([...o.ws, w]) })); setMenu(''); say(`${W[type].e} ${W[type].n} נוסף!`)
  }
  const arrange = () => { setS(o => ({ ...o, ws: tile(o.ws) })); say('🧩 הלוח מסודר!') }
  const sn = v => snap ? Math.round(v / 2) * 2 : v
  const drag = (e, w, mode) => {
    if (e.button !== 0 || (w.lock && mode === 'move')) return
    e.preventDefault(); front(w.id); setDragId(w.id)
    const r = stage.current.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, o = { ...w }
    const mv = ev => { const dx = (ev.clientX - sx) / r.width * 100, dy = (ev.clientY - sy) / r.height * 100
      if (mode === 'move') upW(w.id, { x: sn(clamp(o.x + dx, -o.w + 6, 94)), y: sn(clamp(o.y + dy, 0, 94)) })
      else upW(w.id, { w: sn(clamp(o.w + dx, 8, 100 - Math.max(0, o.x))), h: sn(clamp(o.h + dy, 8, 100 - o.y)) }) }
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setDragId(null); setS(o => { const ws = mode === 'move' ? o.ws.map(x => x.id === w.id && !x.max ? snapEdges(x, o.ws) : x) : o.ws; return { ...o, ws: makeRoom(ws, w.id) } }) }
    addEventListener('pointermove', mv); addEventListener('pointerup', up)
  }
  const maxi = w => upW(w.id, w.max ? { ...w.max, max: null } : { max: { x: w.x, y: w.y, w: w.w, h: w.h }, x: 0, y: 0, w: 100, h: 100, z0: 9999 })
  const share = async () => {
    const url = `${location.origin}${location.pathname}#b=${enc(shareable(s))}`
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'הלוח שלי בכיתה של בוגה', url }); else { await navigator.clipboard.writeText(url); setMsg('🔗 הקישור הועתק. פתחו אותו במחשב של הכיתה.') } } catch { setMsg(url) }
    setTimeout(() => setMsg(''), 5000)
  }
  const tpl = k => { if (!gate('templates')) return; setDb(o => ({ ...o, boards: [...o.boards, { name: TEMPLATES[k][0], theme: s.theme, ws: TEMPLATES[k][1]() }], cur: o.boards.length })); setMenu(''); chime(); say('✨ הלוח מוכן! שאר הלוחות נמצאים תחת 🗂️') }
  const newBoard = () => { if (!gate('boards')) return; setDb(o => ({ ...o, boards: [...o.boards, { name: 'לוח ' + (o.boards.length + 1), theme: 'cream', ws: [] }], cur: o.boards.length })); setMenu('') }
  const tog = m => setMenu(menu === m ? '' : m)

  return <div className="cc-shell" ref={shell} dir="rtl">
    <div className="cc-top no-print">
      <b className="cc-logo">🎒 לוח הכיתה של עוגה בוגה</b>
      <button className={'cc-t' + (menu === 'add' ? ' on' : '')} onClick={() => tog('add')}>➕ הוספה</button>
      <button className={'cc-t' + (menu === 'games' ? ' on' : '')} onClick={() => tog('games')}>🎮 משחקי כיתה</button>
      <button className="cc-t" onClick={() => add('lib')}>📚 ספרייה</button>
      <button className={'cc-t' + (menu === 'tpl' ? ' on' : '')} onClick={() => tog('tpl')}>✨ תבניות</button>
      <button className={'cc-t' + (menu === 'boards' ? ' on' : '')} onClick={() => tog('boards')}>🗂️ {s.name}</button>
      <button className={'cc-t' + (menu === 'theme' ? ' on' : '')} onClick={() => tog('theme')} title="עיצוב">🎨</button>
      <button className={'cc-t' + (wb ? ' on' : '')} onClick={() => { if (gate('wb')) setWb(!wb) }} title="לוח ציור (W)">🖊️</button>
      <button className="cc-t" onClick={share} title="שיתוף">🔗</button>
      <button className="cc-t" onClick={arrange} title="סידור כל הווידג׳טים ברשת">🧩 סידור</button>
      <button className={'cc-t' + (snap ? ' on' : '')} onClick={() => setSnap(!snap)} title="הצמדה לרשת">🧲</button>
      <button className="cc-t go" onClick={() => fullscreen(shell.current)} title="מסך מלא (F)">⛶</button>
    </div>
    {menu === 'add' && <div className="cc-menu no-print">{CATS.map(c => <div key={c}><h4>{c}</h4>{Object.entries(BASE).filter(([, v]) => v.cat === c).map(([k, v]) => <button key={k} onClick={() => add(k)}>{v.e} {v.n}{!P && !FREE.has(k) ? ' 🔒' : ''}</button>)}</div>)}</div>}
    {menu === 'games' && <div className="cc-menu no-print"><div style={{ gridColumn: '1 / -1' }}><h4>משחקים יחד על הלוח</h4></div>{Object.entries(GAMES).map(([k, v]) => <button key={k} onClick={() => add(k)}>{v.e} {v.n}{!P ? ' 🔒' : ''}</button>)}<button onClick={() => add('lib')}>📚 עוד משחקים מהספרייה{!P ? ' 🔒' : ''}</button></div>}
    {menu === 'tpl' && <div className="cc-menu tpl no-print">{Object.entries(TEMPLATES).map(([k, [n]]) => <button key={k} onClick={() => tpl(k)}>{n}{!P ? ' 🔒' : ''}</button>)}</div>}
    {menu === 'theme' && <div className="cc-menu tpl no-print">{Object.entries(THEMES).map(([k, n]) => <button key={k} className={s.theme === k ? 'on' : ''} onClick={() => { if (k === 'cream' || gate('themes')) setS(o => ({ ...o, theme: k })) }}>{n}{!P && k !== 'cream' ? ' 🔒' : ''}</button>)}</div>}
    {menu === 'boards' && <div className="cc-menu tpl no-print">{db.boards.map((b, i) => <button key={i} className={i === db.cur ? 'on' : ''} onClick={() => { setDb(o => ({ ...o, cur: i })); setMenu('') }}>{b.name}</button>)}
      <button onClick={newBoard}>➕ New board{!P ? ' 🔒' : ''}</button>
      <button onClick={() => { const n = prompt('שם הלוח', s.name); if (n) setS(o => ({ ...o, name: n.slice(0, 40) })) }}>✏️ שינוי שם</button>
      {db.boards.length > 1 && <button onClick={() => { if (confirm(`למחוק את “${s.name}”?`)) setDb(o => ({ cur: 0, boards: o.boards.filter((_, i) => i !== o.cur) })) }}>🗑 מחיקת הלוח</button>}
      <button onClick={() => { if (confirm('לנקות את כל הווידג׳טים מהלוח?')) setS(o => ({ ...o, ws: [] })); setMenu('') }}>🧹 ניקוי הלוח</button></div>}
    {msg && <div className="cc-msg">{msg}</div>}
    <div className="cc-stage" ref={stage} data-theme={s.theme} onPointerDown={() => { if (menu) setMenu(''); if (opt) setOpt(null) }}>
      {s.ws.map(w => { const R = W[w.type].R, locked = !P && !FREE.has(w.type); return <section key={w.id} className={'cc-w' + (w.max ? ' max' : '') + (dragId === w.id ? ' dragging' : '')} style={{ left: w.x + '%', top: w.y + '%', width: w.w + '%', height: w.h + '%', zIndex: (w.z0 || 0) + 1, '--o': w.a || undefined }} onPointerDown={() => front(w.id)}>
        <header onPointerDown={e => drag(e, w, 'move')} onDoubleClick={() => maxi(w)}><span>{W[w.type].e} {w.t || W[w.type].n}{w.lock ? ' 📌' : ''}</span>
          <span className="cc-hb"><button onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); setOpt(opt === w.id ? null : w.id) }} aria-label="אפשרויות">⋯</button><button onPointerDown={e => e.stopPropagation()} onClick={() => setS(o => ({ ...o, ws: o.ws.filter(x => x.id !== w.id) }))} aria-label={'הסרת ' + W[w.type].n}>×</button></span></header>
        {opt === w.id && <div className="cc-opt" onPointerDown={e => e.stopPropagation()}>
          <input className="cc-in" placeholder="כותרת" aria-label="כותרת" value={w.t || ''} onChange={e => upW(w.id, { t: e.target.value.slice(0, 40) })} />
          <div className="cc-row sm">{ACCENTS.map(c => <button key={c || 'x'} className={'cc-sw' + ((w.a || '') === c ? ' on' : '')} style={{ background: c || 'linear-gradient(135deg,#fff 45%,#d0453b 50%,#fff 55%)' }} onClick={() => upW(w.id, { a: c })} aria-label="צבע" />)}</div>
          <div className="cc-row sm"><button className="cc-b" onClick={() => upW(w.id, { z: Math.max(0.6, +((w.z || 1) - 0.1).toFixed(1)) })}>A−</button><b>{Math.round((w.z || 1) * 100)}%</b><button className="cc-b" onClick={() => upW(w.id, { z: Math.min(2, +((w.z || 1) + 0.1).toFixed(1)) })}>A+</button></div>
          <div className="cc-row sm"><button className="cc-b" onClick={() => { setS(o => ({ ...o, ws: [...o.ws, { ...w, id: ++uid, x: Math.min(90, w.x + 3), y: Math.min(90, w.y + 3), max: null, z0: (w.z0 || 0) + 1 }] })); setOpt(null) }}>⧉ העתקה</button><button className="cc-b" onClick={() => maxi(w)}>{w.max ? '🗗 שחזור' : '⛶ גדול'}</button><button className="cc-b" onClick={() => upW(w.id, { lock: !w.lock })}>{w.lock ? '🔓 שחרור' : '📌 נעיצה'}</button></div></div>}
        <div className="cc-body" style={w.z && w.z !== 1 ? { zoom: w.z } : undefined}>{locked ? <div className="cc-col"><div className="cc-emo">🔒</div></div> : <R d={w.d} set={setD(w.id)} say={say} kb={kb} big={() => maxi(w)} isMax={!!w.max} />}</div>
        <i className="cc-rs" onPointerDown={e => drag(e, w, 'size')} aria-hidden="true" />
      </section> })}
      {!s.ws.length && <div className="cc-empty"><div>🎂</div><p>הלוח ריק. לחצו <b>➕ הוספה</b>, <b>🎮 משחקי כיתה</b> או <b>✨ תבניות</b>.</p></div>}
      {wb && <Whiteboard onClose={() => setWb(false)} />}
      <div className={'cc-buga' + (bubble ? ' talk' : '')} aria-live="polite">{bubble && <span key={bubble.k} className="cc-bubble">{bubble.t}</span>}<img src="/favicon.svg" alt="" width="64" height="64" onClick={() => say(['🎂 אתם תותחים!', '🍊 איזה כיף שיש שיעור!', '🌟 עבודה מצוינת, כולם!', '🤫 בוגה בשקט. ואתם?', '📚 ללמוד זה החטיף האהוב עליי.'][Math.floor(Math.random() * 5)])} /></div>
    </div>
    <p className="cc-help no-print">גוררים ווידג׳ט מהפס העליון, משנים גודל מהפינה, לחיצה כפולה על הפס מגדילה. <b>⋯</b> = כותרת, צבע, גודל טקסט, העתקה, נעיצה. מקשים: <kbd>חלל</kbd> טיימר · <kbd>N</kbd> שם · <kbd>W</kbd> לוח ציור · <kbd>F</kbd> מסך מלא.</p>
  </div>
}

// Full-board drawing layer: pen, highlighter, eraser; backgrounds: see-through, white, lines, grid, graph with axes.
function Whiteboard({ onClose }) {
  const cv = useRef(null), last = useRef(null), hist = useRef([]), [t, setT] = useState({ c: '#d0453b', sz: 6, mode: 'pen', bg: 'clear' })
  useEffect(() => { const c = cv.current; try { const im = new Image(); im.onload = () => c.getContext('2d').drawImage(im, 0, 0); const v = localStorage.getItem(KEY + '-wb'); if (v) im.src = v } catch {} }, [])
  const pos = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * 1920 / r.width, (e.clientY - r.top) * 1080 / r.height] }
  const save = () => { try { localStorage.setItem(KEY + '-wb', cv.current.toDataURL('image/webp', 0.7)) } catch {} }
  const down = e => { e.preventDefault(); const x = cv.current.getContext('2d'); hist.current = [...hist.current.slice(-19), x.getImageData(0, 0, 1920, 1080)]; cv.current.setPointerCapture(e.pointerId); last.current = pos(e) }
  const move = e => { if (!last.current) return; const x = cv.current.getContext('2d'), p = pos(e)
    x.globalCompositeOperation = t.mode === 'erase' ? 'destination-out' : 'source-over'; x.globalAlpha = t.mode === 'hl' ? 0.3 : 1
    x.strokeStyle = t.c; x.lineWidth = t.mode === 'erase' ? 50 : t.mode === 'hl' ? 28 : t.sz; x.lineCap = x.lineJoin = 'round'
    x.beginPath(); x.moveTo(...last.current); x.lineTo(...p); x.stroke(); last.current = p }
  const up = () => { if (last.current) save(); last.current = null }
  const undo = () => { const v = hist.current.pop(); if (v) { cv.current.getContext('2d').putImageData(v, 0, 0); save() } }
  return <div className={'cc-wb bg-' + t.bg}>
    <canvas ref={cv} width="1920" height="1080" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    <div className="cc-wbbar">
      {['#2a1d12', '#f28c28', '#11806b', '#d0453b', '#4a5bd6', '#c9568f', '#ffffff'].map(c => <button key={c} className={'cc-sw' + (t.c === c && t.mode !== 'erase' ? ' on' : '')} style={{ background: c }} onClick={() => setT({ ...t, c, mode: t.mode === 'erase' ? 'pen' : t.mode })} aria-label="צבע" />)}
      <button className={t.mode === 'pen' ? 'on' : ''} onClick={() => setT({ ...t, mode: 'pen' })}>✏️</button>
      <button className={t.mode === 'hl' ? 'on' : ''} onClick={() => setT({ ...t, mode: 'hl' })}>🖍️</button>
      <button className={t.mode === 'erase' ? 'on' : ''} onClick={() => setT({ ...t, mode: 'erase' })}>🧽</button>
      <input type="range" min="2" max="24" value={t.sz} onChange={e => setT({ ...t, sz: +e.target.value })} aria-label="גודל" />
      <select value={t.bg} onChange={e => setT({ ...t, bg: e.target.value })} aria-label="רקע"><option value="clear">שקוף</option><option value="white">לבן</option><option value="lines">שורות</option><option value="grid">משבצות</option><option value="graph">גרף (x, y)</option><option value="dark">גיר</option></select>
      <button onClick={undo}>↶</button>
      <button onClick={() => { if (confirm('למחוק את הציור?')) { cv.current.getContext('2d').clearRect(0, 0, 1920, 1080); save() } }}>🗑</button>
      <button className="go" onClick={onClose}>סיום</button>
    </div>
  </div>
}
