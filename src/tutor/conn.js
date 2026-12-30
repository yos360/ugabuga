// The lesson room's connection: one WebSocket to the lesson-room worker (ugabuga repo, workers/tutor) that comes back
// by itself after a locked phone or a lost network. localStorage 'tutor-ws' points a test page at a local worker.
import { useCallback, useEffect, useRef, useState } from 'react'
const WS = () => { try { return localStorage.getItem('tutor-ws') || 'wss://buga-tutor.7772930.workers.dev' } catch { return 'wss://buga-tutor.7772930.workers.dev' } }
const FINAL = ['ended', 'closed', 'out', 'replaced', 'done']

export function connect(room, hello, { onMessage, onStatus }) {
  let ws = null, stopped = false, tries = 0, timer = 0, ping = 0
  const open = () => {
    if (stopped) return
    try { ws = new WebSocket(`${WS()}/tutor/${room}`) } catch { return again() }
    ws.onopen = () => { tries = 0; onStatus('open'); ws.send(JSON.stringify(hello)); clearInterval(ping); ping = setInterval(() => { if (ws.readyState === 1) ws.send('ping') }, 25000) }
    ws.onmessage = e => { if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data) } catch { return } if (FINAL.includes(m.t) || (m.t === 'error' && m.code === 'not_host')) stopped = true; onMessage(m) }
    ws.onclose = () => { clearInterval(ping); if (!stopped) again() }
  }
  const again = () => { tries++; onStatus(tries > 4 ? 'failed' : 'lost'); clearTimeout(timer); timer = setTimeout(open, Math.min(8000, 500 * 2 ** Math.min(tries, 4))) }
  const wake = () => { if (!stopped && document.visibilityState === 'visible' && (!ws || ws.readyState > 1)) { clearTimeout(timer); open() } }
  document.addEventListener('visibilitychange', wake); window.addEventListener('online', wake); open()
  return { send: m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)) }, stop: () => { stopped = true; clearTimeout(timer); clearInterval(ping); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', wake); try { ws?.close() } catch { /* closed */ } } }
}

// The room as React state. The board's strokes are kept in a ref (they change many times a second); `paint` is called when they do.
export function useRoom(room, hello, onEnd) {
  const [state, setState] = useState(null), [status, setStatus] = useState('connecting'), [over, setOver] = useState(''), [wait, setWait] = useState(null), [typing, setTyping] = useState({})
  const link = useRef(null), board = useRef({ list: [], live: {} }), paint = useRef(() => {}), end = useRef(onEnd)
  useEffect(() => { end.current = onEnd })
  const key = hello && JSON.stringify(hello)
  useEffect(() => {
    if (!room || !key) return
    const b = board.current
    link.current = connect(room, JSON.parse(key), { onStatus: setStatus, onMessage: m => {
      if (m.t === 'room') { const { board: strokes, ...rest } = m; if (strokes) { b.list = strokes; b.live = {}; paint.current() } setWait(null); setState(rest) }
      else if (m.t === 'wait') setWait(m)
      else if (m.t === 'ans') { setState(s => s && ({ ...s, kids: s.kids.map(k => k.pid === m.pid ? { ...k, ans: { ...k.ans, [m.i]: m.r } } : k) })); setTyping(t => ({ ...t, [`${m.pid}:${m.i}`]: '' })) }
      else if (m.t === 'typing') setTyping(t => ({ ...t, [`${m.pid}:${m.i}`]: m.v }))
      else if (m.t === 'live') { b.live[m.s.id] = m.s; paint.current() }
      else if (m.t === 'draw') { delete b.live[m.s.id]; b.list.push(m.s); paint.current() }
      else if (m.t === 'undo') { b.list = b.list.filter(s => s.id !== m.id); paint.current() }
      else if (m.t === 'clear') { b.list = []; b.live = {}; paint.current() }
      else if (m.t === 'done') end.current?.(m.acts)
      else if (FINAL.includes(m.t)) setOver(m.t)
      else if (m.t === 'error' && m.code === 'not_host') setStatus('failed')
    } })
    return () => link.current?.stop()
  }, [room, key])
  const send = useCallback(m => link.current?.send(m), [])
  return { state, status, over, wait, typing, send, board, paint }
}
