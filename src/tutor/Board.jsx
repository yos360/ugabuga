// The shared board: pen, eraser, text and undo on a 1600 × 1000 sheet, the same on every screen size.
import { useCallback, useEffect, useRef, useState } from 'react'
const W = 1600, H = 1000, COLORS = ['#1d2a44', '#d62828', '#1b7f4d', '#2563eb', '#e07a00']
const newId = () => Math.random().toString(36).slice(2, 12)

function drawStroke(c, s) {
  if (s.t !== undefined) {
    c.globalCompositeOperation = 'source-over'; c.fillStyle = s.c; c.font = `700 ${s.z || 40}px Heebo, Nunito, Arial, sans-serif`; c.textBaseline = 'top'
    const rtl = /[\u0590-\u05ff]/.test(s.t)
    c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = rtl ? 'right' : 'left'
    const max = Math.max(200, rtl ? s.x - 30 : W - s.x - 30)
    let y = s.y
    for (const para of s.t.split('\n')) { let l = ''; for (const w of para.split(' ')) { const n = l ? `${l} ${w}` : w; if (l && c.measureText(n).width > max) { c.fillText(l, s.x, y); y += (s.z || 40) * 1.3; l = w } else l = n } c.fillText(l, s.x, y); y += (s.z || 40) * 1.3 }
    return
  }
  c.globalCompositeOperation = s.e ? 'destination-out' : 'source-over'
  c.strokeStyle = c.fillStyle = s.c; c.lineWidth = s.w; c.lineCap = c.lineJoin = 'round'
  const p = s.p
  c.beginPath()
  if (p.length < 5) { c.arc(p[0], p[1], s.w / 2, 0, 7); c.fill(); return }
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2)
  c.lineTo(p.at(-2), p.at(-1)); c.stroke()
}

export default function Board({ T, room, can, host }) {
  const { board, paint, send } = room, ref = useRef(null), own = useRef([]), now = useRef(null), frame = useRef(0), sent = useRef(0)
  const [tool, setTool] = useState('pen'), [color, setColor] = useState(COLORS[0]), [text, setText] = useState(null)
  const redraw = useCallback(() => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const el = ref.current
      if (!el) return
      const k = Math.min(2, window.devicePixelRatio || 1) * el.clientWidth / W, w = Math.round(W * k), h = Math.round(H * k)
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h }
      const c = el.getContext('2d')
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, el.width, el.height); c.setTransform(k, 0, 0, k, 0, 0)
      for (const s of board.current.list) drawStroke(c, s)
      for (const s of Object.values(board.current.live)) drawStroke(c, s)
      if (now.current) drawStroke(c, now.current)
    })
  }, [board])
  useEffect(() => { paint.current = redraw; redraw(); const o = new ResizeObserver(redraw); o.observe(ref.current); return () => { paint.current = () => {}; o.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0 } }, [paint, redraw])
  const at = e => { const r = ref.current.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)] }
  const down = e => {
    if (!can || (e.pointerType === 'mouse' && e.button)) return
    if (tool === 'text') { e.preventDefault(); const [x, y] = at(e); return setText({ x, y, v: '' }) }
    ref.current.setPointerCapture(e.pointerId)
    now.current = { id: newId(), c: color, w: tool === 'erase' ? 48 : 6, p: at(e), ...(tool === 'erase' ? { e: 1 } : {}) }; redraw()
  }
  const move = e => {
    const s = now.current
    if (!s) return
    for (const x of e.nativeEvent.getCoalescedEvents?.() || [e]) { const [a, b] = at(x), n = s.p.length; if (Math.hypot(a - s.p[n - 2], b - s.p[n - 1]) > 3) s.p.push(a, b) }
    if (Date.now() - sent.current > 90 && s.p.length < 500) { sent.current = Date.now(); send({ t: 'live', s }) }
    if (s.p.length > 1150) { up(); now.current = { ...s, id: newId(), p: s.p.slice(-2) } }
    redraw()
  }
  const put = s => { board.current.list.push(s); own.current.push(s.id); send({ t: 'draw', s }); redraw() }
  const up = () => { const s = now.current; now.current = null; if (s) put(s) }
  const write = () => { if (text?.v.trim()) { const rtl = /[\u0590-\u05ff]/.test(text.v); put({ id: newId(), c: color, t: text.v.trim(), x: rtl ? Math.max(260, text.x) : Math.min(1340, text.x), y: text.y, z: 44 }) } setText(null) }
  const undo = () => { const id = own.current.pop(); if (id) { board.current.list = board.current.list.filter(s => s.id !== id); send({ t: 'undo', id }); redraw() } }
  return <div className="tu-board">
    {can && <div className="tu-tools" role="toolbar" aria-label={T.room.board}>
      {[['pen', '✏️', T.room.draw], ['text', '🔤', T.room.text], ['erase', '🧽', T.room.erase]].map(([id, e, l]) => <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)}><span aria-hidden="true">{e}</span> {l}</button>)}
      <span className="tu-colors">{COLORS.map((c, i) => <button key={c} type="button" className="tu-color" style={{ '--c': c }} aria-pressed={color === c} aria-label={`${T.room.draw} ${i + 1}`} onClick={() => { setColor(c); if (tool === 'erase') setTool('pen') }} />)}</span>
      <button type="button" onClick={undo}>↩ {T.room.undo}</button>
      {host && <button type="button" onClick={() => { board.current.list = []; own.current = []; send({ t: 'clear' }); redraw() }}>{T.room.clear}</button>}
    </div>}
    <div className="tu-sheet">
      <canvas ref={ref} className={can ? `is-${tool}` : ''} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={T.room.board} />
      {text && <form className="tu-type" style={{ left: `${Math.min(62, text.x / W * 100)}%`, top: `${Math.min(80, text.y / H * 100)}%` }} onSubmit={e => { e.preventDefault(); write() }}><input autoFocus dir="auto" maxLength={200} value={text.v} onChange={e => setText({ ...text, v: e.target.value })} onBlur={write} style={{ color }} aria-label={T.room.text} /></form>}
    </div>
  </div>
}
export const textStroke = q => ({ id: newId(), c: COLORS[0], t: q.replace(/__/g, ' ____ '), x: /[\u0590-\u05ff]/.test(q) ? 1540 : 60, y: 50, z: 54 })
