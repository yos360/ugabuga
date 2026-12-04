import { useEffect, useRef, useState } from 'react'
import { BTN, ON, OFF } from './text.jsx'

// ---------- shared helpers ----------
const load = k => { try { return Number(localStorage.getItem(k)) || 0 } catch { return 0 } }
const save = (k, v) => { try { localStorage.setItem(k, String(v)) } catch { /* private mode: best score just is not kept */ } }
const getDpr = () => Math.min(window.devicePixelRatio || 1, 2)
const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const CARD = 'wobbly border-[3px] border-[var(--border)] bg-[var(--card)] p-3 text-center'
const FRAME = 'block w-full touch-none select-none wobbly border-[3px] border-[var(--border)] bg-[var(--card)]'
const GO = `${BTN} ${ON} w-full text-xl`

const circle = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const ell = (c, x, y, rx, ry, fill, rot = 0) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill() }
const rr = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill() }
const star = (c, x, y, r, rot, fill) => {
  c.fillStyle = fill; c.beginPath()
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) }
  c.closePath(); c.fill()
}
const hills = (c, off, color, W, floor, h, amp, period) => {
  c.fillStyle = color; c.beginPath(); c.moveTo(0, floor)
  for (let x = 0; x <= W; x += 10) c.lineTo(x, floor - h - amp * Math.sin((x + off) / period * 6.283))
  c.lineTo(W, floor); c.closePath(); c.fill()
}
// Space / arrows must not scroll the page while the game wrapper has focus.
const keyGate = (keys, fn) => e => { if (keys.includes(e.code)) { e.preventDefault(); if (!e.repeat) fn(e.code) } }

// ---------- 1. dinosaur runner ----------
const DW = 600, DH = 240, GROUND = 196
const freshDino = () => ({ phase: 'idle', paused: false, y: 0, vy: 0, speed: 260, dist: 0, stars: 0, obs: [], bonus: [], next: 380, t: 0, shake: 0, score: 0 })
const OBST = [{ k: 'rock', w: 36, h: 30 }, { k: 'log', w: 60, h: 26 }, { k: 'lava', w: 54, h: 14 }, { k: 'rock', w: 50, h: 40 }]

function drawDino(c, s) {
  c.save()
  if (s.shake > 0) c.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8)
  const sky = c.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(1, '#ffe9b8')
  c.fillStyle = sky; c.fillRect(-10, -10, DW + 20, DH + 20)
  circle(c, 510, 48, 26, '#ffd23f')
  hills(c, s.dist * 0.1, '#b9e3a1', DW, GROUND, 70, 24, 260)
  hills(c, s.dist * 0.25, '#8bcf7a', DW, GROUND, 36, 16, 170)
  c.fillStyle = '#c98f4f'; c.fillRect(-10, GROUND, DW + 20, DH - GROUND + 10)
  c.fillStyle = '#6cbf4a'; c.fillRect(-10, GROUND, DW + 20, 8)
  for (let i = 0; i < 9; i++) circle(c, ((i * 97 - s.dist * 0.9) % (DW + 40) + DW + 40) % (DW + 40) - 20, GROUND + 22 + (i % 3) * 10, 2.5, '#a9733d')
  for (const o of s.obs) {
    if (o.k === 'rock') { ell(c, o.x + o.w / 2, GROUND - o.h * 0.45, o.w / 2, o.h * 0.55, '#8d99ae'); ell(c, o.x + o.w * 0.4, GROUND - o.h * 0.6, o.w * 0.2, o.h * 0.18, '#b8c0d0') }
    else if (o.k === 'log') {
      rr(c, o.x, GROUND - o.h, o.w, o.h, 8, '#8a5a33'); ell(c, o.x + o.w - 4, GROUND - o.h / 2, 7, o.h / 2, '#d9a066'); ell(c, o.x + o.w - 4, GROUND - o.h / 2, 3, 5, '#8a5a33')
      c.strokeStyle = '#6b4423'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x + 10, GROUND - 16); c.lineTo(o.x + 30, GROUND - 16); c.stroke()
    } else {
      ell(c, o.x + o.w / 2, GROUND - 2, o.w / 2, 8, '#ff5a1f'); ell(c, o.x + o.w / 2, GROUND - 3, o.w / 2 - 8, 5, '#ffb703')
      for (let k = 0; k < 3; k++) circle(c, o.x + 12 + k * 15, GROUND - 6 - (s.t * 22 + k * 7) % 14, 3, '#ffd166')
    }
  }
  for (const b of s.bonus) star(c, b.x, b.y + Math.sin(s.t * 5 + b.x) * 3, 13, s.t * 2, '#ffd23f')
  c.translate(80, GROUND + s.y)
  const air = s.y < 0, ph = s.t * 14
  circle(c, -24, -22, 9, '#3fa85c')
  circle(c, 0, -26, 22, '#4cc26b'); ell(c, 5, -22, 13, 15, '#c9f2a8')
  rr(c, -28, -42, 15, 24, 5, '#ff6b6b'); rr(c, -26, -38, 11, 5, 2, '#ffd166')
  ell(c, -4 + (air ? 6 : Math.sin(ph) * 6), -3 - (air ? 6 : 0), 9, 5, '#3fa85c'); ell(c, 8 + (air ? -2 : -Math.sin(ph) * 6), -3 - (air ? 6 : 0), 9, 5, '#3fa85c')
  circle(c, 14, -50, 16, '#4cc26b'); circle(c, 24, -46, 5, '#4cc26b')
  for (let k = 0; k < 3; k++) circle(c, 2 + k * 9, -66 + (k === 1 ? -2 : 0), 4, '#ffa94d')
  circle(c, 18, -54, 5, '#fff')
  if (s.phase === 'over') { c.strokeStyle = '#2b2d42'; c.lineWidth = 2; c.beginPath(); c.moveTo(15, -57); c.lineTo(21, -51); c.moveTo(21, -57); c.lineTo(15, -51); c.stroke() } else circle(c, 19.5, -54, 2.5, '#2b2d42')
  circle(c, 22, -45, 3, '#ff9eb5')
  c.strokeStyle = '#2b2d42'; c.lineWidth = 2; c.beginPath(); c.arc(24, -45, 6, 0.3, 1.9); c.stroke()
  c.restore()
}

function Dino() {
  const cv = useRef(null), wrap = useRef(null), g = useRef(freshDino()), act = useRef(() => {})
  const [phase, setPhase] = useState('idle'), [paused, setPaused] = useState(false)
  const [score, setScore] = useState(0), [stars, setStars] = useState(0), [best, setBest] = useState(() => load('dino-best'))
  const [dpr] = useState(getDpr)

  useEffect(() => {
    const c = cv.current.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0)
    const reduce = calm()
    let raf = 0, last = performance.now()
    const die = s => {
      s.phase = 'over'; s.shake = reduce ? 0 : 0.3; setPhase('over')
      if (s.score > load('dino-best')) { save('dino-best', s.score); setBest(s.score) }
    }
    const step = (s, dt) => {
      s.t += dt; s.speed = Math.min(560, s.speed + 7 * dt); s.dist += s.speed * dt
      s.vy += 1900 * dt; s.y += s.vy * dt; if (s.y >= 0) { s.y = 0; s.vy = 0 }
      s.next -= s.speed * dt
      if (s.next <= 0) {
        const o = { ...OBST[Math.floor(Math.random() * OBST.length)], x: DW + 40 }
        s.obs.push(o)
        const gap = Math.max(300, s.speed * (0.75 + Math.random() * 0.7))
        if (Math.random() < 0.5) s.bonus.push({ x: o.x + gap / 2, y: GROUND - (Math.random() < 0.5 ? 70 : 115) })
        s.next = gap
      }
      for (const o of s.obs) o.x -= s.speed * dt
      for (const b of s.bonus) b.x -= s.speed * dt
      s.obs = s.obs.filter(o => o.x > -80); s.bonus = s.bonus.filter(b => b.x > -30)
      const top = GROUND + s.y - 48, bottom = GROUND + s.y - 4
      for (const o of s.obs) if (66 < o.x + o.w - 5 && 98 > o.x + 5 && bottom > GROUND - o.h + 4 && top < GROUND) { die(s); break }
      const dy = GROUND + s.y - 26
      s.bonus = s.bonus.filter(b => { if (Math.hypot(b.x - 82, b.y - dy) < 30) { s.stars++; setStars(s.stars); return false } return true })
      const sc = Math.floor(s.dist / 12) + s.stars * 10
      if (sc !== s.score) { s.score = sc; setScore(sc) }
    }
    const frame = now => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now
      const s = g.current
      if (s.phase === 'play' && !s.paused) step(s, dt)
      else if (s.phase === 'idle') s.t += dt
      if (s.shake > 0) s.shake -= dt
      drawDino(c, s)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const vis = () => { const s = g.current; if (document.hidden && s.phase === 'play') { s.paused = true; setPaused(true) } }
    document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis) }
  }, [dpr])

  act.current = () => {
    const s = g.current
    if (s.phase !== 'play') { g.current = { ...freshDino(), phase: 'play', t: 0 }; setPhase('play'); setPaused(false); setScore(0); setStars(0); wrap.current?.focus({ preventScroll: true }); return }
    if (s.paused) { s.paused = false; setPaused(false); return }
    if (s.y === 0) s.vy = -640
  }
  const label = phase === 'idle' ? '▶ מתחילים' : phase === 'over' ? '🔁 שוב' : paused ? '▶ ממשיכים' : '⬆ קפיצה'
  return (
    <div ref={wrap} tabIndex={0} onKeyDown={keyGate(['Space', 'ArrowUp', 'KeyW'], () => act.current())} className="outline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[var(--accent)] mb-6">
      <div className="flex justify-between font-display text-xl font-bold mb-2" aria-hidden="true">
        <span>⭐ {stars}</span><span>ניקוד: {score}</span><span>🏆 {best}</span>
      </div>
      <canvas ref={cv} width={DW * dpr} height={DH * dpr} onPointerDown={() => act.current()} className={FRAME} style={{ aspectRatio: `${DW} / ${DH}` }}
        role="img" aria-label="משחק ריצה: הדינוזאור רץ בעמק. קופצים עם רווח, חץ למעלה, לחיצה או נגיעה, כדי לעבור סלעים, גזעים וביצות לבה ולאסוף כוכבים." />
      <button type="button" onClick={() => act.current()} className={`${GO} mt-3`}>{label}</button>
      <p className="mt-3 text-center text-lg" aria-live="polite">
        {phase === 'over' ? `המשחק נגמר! ניקוד: ${score}, כוכבים: ${stars}${score && score >= best ? '. שיא חדש!' : ''}` : paused ? 'המשחק מושהה.' : 'רווח, חץ למעלה או נגיעה במסך כדי לקפוץ.'}
      </p>
    </div>
  )
}

// ---------- 2. flying parrot ----------
const BW = 360, BH = 520, VINE = 56, BX = 100, BR = 14
const MODES = { easy: { label: 'קל', gap: 205, min: 165, speed: 105 }, normal: { label: 'רגיל', gap: 175, min: 125, speed: 130 } }
const freshBird = () => ({ phase: 'idle', y: BH / 2, vy: 0, obs: [], next: 60, score: 0, t: 0, lastY: BH / 2 })

function drawBird(c, s) {
  const sky = c.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, '#7cc8ff'); sky.addColorStop(1, '#d9f2ff')
  c.fillStyle = sky; c.fillRect(0, 0, BW, BH)
  for (let i = 0; i < 4; i++) { const x = ((i * 130 - s.t * 12) % (BW + 120) + BW + 120) % (BW + 120) - 60, y = 60 + i * 95; ell(c, x, y, 36, 12, 'rgba(255,255,255,.55)'); ell(c, x + 18, y - 8, 22, 12, 'rgba(255,255,255,.55)') }
  for (const o of s.obs) {
    const gTop = o.gy - o.gap / 2, gBot = o.gy + o.gap / 2, cx = o.x + VINE / 2
    c.strokeStyle = '#2f9e44'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, -10); c.lineTo(cx, gTop - 14); c.stroke()
    for (let y = 30; y < gTop - 30; y += 46) { ell(c, cx - 14, y, 14, 6, '#51cf66', -0.5); ell(c, cx + 14, y + 20, 14, 6, '#51cf66', 0.5) }
    circle(c, cx, gTop - 14, 17, '#ff8fab'); circle(c, cx, gTop - 14, 7, '#ffd23f')
    rr(c, o.x + 3, gBot + 18, VINE - 6, BH - gBot, 6, '#f4f1ff')
    for (const dx of [14, 28, 42]) circle(c, o.x + dx, gBot + 20 + (dx === 28 ? -6 : 0), 17, '#ffffff')
    c.strokeStyle = '#cbc3e8'; c.lineWidth = 2; c.beginPath(); c.arc(o.x + 28, gBot + 24, 12, 0.2, 2.9); c.stroke()
  }
  c.fillStyle = '#5db85c'; c.fillRect(0, BH - 16, BW, 16); c.fillStyle = '#3d9a47'; c.fillRect(0, BH - 16, BW, 4)
  c.save(); c.translate(BX, s.y); c.rotate(Math.max(-0.5, Math.min(1, s.vy / 500)))
  ell(c, -18, 4, 14, 5, '#1c7ed6', 0.4); ell(c, -20, 9, 13, 4, '#ff6b6b', 0.7)
  ell(c, 0, 0, 20, 15, '#339af0'); ell(c, 4, 5, 12, 8, '#a5d8ff')
  circle(c, 10, -10, 4, '#ffd23f'); circle(c, 6, -13, 4, '#ff6b6b')
  const fl = Math.sin(s.t * 18) * 8
  ell(c, -4, 0 + fl * 0.3, 11, 7 + Math.abs(fl) * 0.4, '#1971c2', -0.3)
  circle(c, 12, -4, 5, '#fff'); circle(c, 13.5, -4, 2.5, '#2b2d42')
  c.fillStyle = '#ffa94d'; c.beginPath(); c.moveTo(16, 0); c.quadraticCurveTo(30, 2, 22, 11); c.quadraticCurveTo(18, 8, 16, 7); c.fill()
  c.restore()
}

function Bird() {
  const cv = useRef(null), wrap = useRef(null), g = useRef(freshBird()), act = useRef(() => {})
  const [phase, setPhase] = useState('idle'), [score, setScore] = useState(0)
  const [mode, setMode] = useState(() => { try { return localStorage.getItem('bird-mode') === 'normal' ? 'normal' : 'easy' } catch { return 'easy' } })
  const [bests, setBests] = useState(() => ({ easy: load('bird-best-easy'), normal: load('bird-best-normal') }))
  const [dpr] = useState(getDpr)
  const modeRef = useRef(mode); modeRef.current = mode

  useEffect(() => {
    const c = cv.current.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0)
    let raf = 0, last = performance.now()
    const die = s => {
      s.phase = 'over'; setPhase('over')
      const k = `bird-best-${modeRef.current}`
      if (s.score > load(k)) { save(k, s.score); setBests(b => ({ ...b, [modeRef.current]: s.score })) }
    }
    const step = (s, dt) => {
      const m = MODES[modeRef.current]
      s.t += dt; s.vy += 1100 * dt; s.y += s.vy * dt
      if (s.y < BR) { s.y = BR; s.vy = 0 }
      s.next -= m.speed * dt
      if (s.next <= 0) {
        const gap = Math.max(m.min, m.gap - s.score * 3)
        const lo = gap / 2 + 50, hi = BH - 70 - gap / 2
        const gy = Math.max(lo, Math.min(hi, s.lastY + (Math.random() - 0.5) * 300)); s.lastY = gy
        s.obs.push({ x: BW + 10, gy, gap, done: false }); s.next = 200
      }
      for (const o of s.obs) {
        o.x -= m.speed * dt
        if (BX + BR > o.x && BX - BR < o.x + VINE && (s.y - BR < o.gy - o.gap / 2 || s.y + BR > o.gy + o.gap / 2)) die(s)
        if (!o.done && o.x + VINE < BX - BR) { o.done = true; s.score++; setScore(s.score) }
      }
      s.obs = s.obs.filter(o => o.x > -VINE - 10)
      if (s.y + BR > BH - 16) die(s)
    }
    const frame = now => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now
      const s = g.current
      if (s.phase === 'play') step(s, dt)
      else { s.t += dt; if (s.phase === 'idle') s.y = BH / 2 + Math.sin(s.t * 4) * 8 }
      drawBird(c, s)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const vis = () => { if (document.hidden && g.current.phase === 'play') { g.current.phase = 'over'; setPhase('over') } }
    document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis) }
  }, [dpr])

  act.current = () => {
    const s = g.current
    if (s.phase === 'over') { g.current = freshBird(); setPhase('idle'); setScore(0); return }
    if (s.phase === 'idle') { s.phase = 'play'; setPhase('play'); wrap.current?.focus({ preventScroll: true }) }
    g.current.vy = -330
  }
  const pick = k => { try { localStorage.setItem('bird-mode', k) } catch { /* ignore */ } setMode(k); g.current = freshBird(); setPhase('idle'); setScore(0) }
  return (
    <div ref={wrap} tabIndex={0} onKeyDown={keyGate(['Space', 'ArrowUp', 'KeyW'], () => act.current())} className="outline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[var(--accent)] mb-6 mx-auto max-w-sm">
      <div role="group" aria-label="רמת קושי" className="flex justify-center gap-2 mb-3">
        {Object.entries(MODES).map(([k, m]) => (
          <button key={k} type="button" aria-pressed={mode === k} disabled={phase === 'play'} onClick={() => pick(k)} className={`${BTN} text-lg disabled:opacity-50 ${mode === k ? ON : OFF}`}>{m.label}</button>
        ))}
      </div>
      <div className="flex justify-between font-display text-xl font-bold mb-2" aria-hidden="true"><span>ניקוד: {score}</span><span>🏆 {bests[mode]}</span></div>
      <canvas ref={cv} width={BW * dpr} height={BH * dpr} onPointerDown={() => act.current()} className={FRAME} style={{ aspectRatio: `${BW} / ${BH}` }}
        role="img" aria-label="משחק תעופה: התוכי הכחול עף בין גפנים תלויות וענני כרית. מנפנפים בכנפיים עם רווח, לחיצה או נגיעה כדי לעבור דרך הפתחים." />
      <button type="button" onClick={() => act.current()} className={`${GO} mt-3`}>{phase === 'idle' ? '▶ מתחילים לעוף' : phase === 'over' ? '🔁 עוד פעם' : '🪽 ניפנוף'}</button>
      <p className="mt-3 text-center text-lg" aria-live="polite">
        {phase === 'over' ? `התוכי נחת! עברתם ${score} פתחים${score && score >= bests[mode] ? '. שיא חדש!' : ''}` : 'רווח, לחיצה או נגיעה במסך כדי לנפנף.'}
      </p>
    </div>
  )
}

// ---------- 3. maze ----------
const SIZES = { 8: 'קטן 8×8', 12: 'בינוני 12×12', 18: 'גדול 18×18' }
const MS = 360, STARS = 5
const DIRS = { up: [0, -1, 1, 4], right: [1, 0, 2, 8], down: [0, 1, 4, 1], left: [-1, 0, 8, 2] } // dx, dy, wall bit, opposite bit

function genMaze(n) {
  const cells = Array(n * n).fill(15), seen = Array(n * n).fill(false), st = [0]
  seen[0] = true
  while (st.length) {
    const i = st[st.length - 1], x = i % n, y = (i / n) | 0
    const opts = Object.values(DIRS).filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx] })
    if (!opts.length) { st.pop(); continue }
    const [dx, dy, b, ob] = opts[Math.floor(Math.random() * opts.length)], j = (y + dy) * n + x + dx
    cells[i] &= ~b; cells[j] &= ~ob; seen[j] = true; st.push(j)
  }
  const free = Array.from({ length: n * n - 2 }, (_, k) => k + 1).sort(() => Math.random() - 0.5)
  return { n, cells, pos: 0, stars: free.slice(0, STARS), moves: 0, t0: 0, done: 0, won: false }
}
function stepMaze(m, dir) {
  if (m.won) return m
  const [dx, dy, bit] = DIRS[dir], { n } = m, x = m.pos % n, y = (m.pos / n) | 0
  if (m.cells[m.pos] & bit) return m
  const pos = (y + dy) * n + x + dx, stars = m.stars.filter(s => s !== pos), now = Date.now()
  const won = pos === n * n - 1 && !stars.length
  return { ...m, pos, stars, moves: m.moves + 1, t0: m.t0 || now, won, done: won ? now - (m.t0 || now) : 0 }
}
function drawMaze(c, m, tick) {
  const { n, cells } = m, k = MS / n, open = !m.stars.length
  c.fillStyle = '#fff8e7'; c.fillRect(0, 0, MS, MS)
  c.fillStyle = 'rgba(76,194,107,.25)'; c.fillRect(0, 0, k, k)
  const ex = (n - 1) * k, ey = (n - 1) * k
  rr(c, ex + k * 0.18, ey + k * 0.1, k * 0.64, k * 0.8, k * 0.2, open ? '#2f9e44' : '#8a5a33')
  circle(c, ex + k * 0.68, ey + k * 0.52, k * 0.06, '#ffd23f')
  for (const s of m.stars) star(c, (s % n + 0.5) * k, (((s / n) | 0) + 0.5) * k, k * 0.32, tick * 0.8, '#ffd23f')
  c.strokeStyle = '#3b2f2f'; c.lineWidth = Math.max(2, k * 0.1); c.lineCap = 'round'; c.beginPath()
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * k, y = ((i / n) | 0) * k, w = cells[i]
    if (w & 1) { c.moveTo(x, y); c.lineTo(x + k, y) }
    if (w & 8) { c.moveTo(x, y); c.lineTo(x, y + k) }
    if ((w & 4) && (i / n | 0) === n - 1) { c.moveTo(x, y + k); c.lineTo(x + k, y + k) }
    if ((w & 2) && i % n === n - 1) { c.moveTo(x + k, y); c.lineTo(x + k, y + k) }
  }
  c.stroke()
  c.font = `${k * 0.72}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillText('🎂', (m.pos % n + 0.5) * k, ((m.pos / n | 0) + 0.5) * k + k * 0.04)
}
const fmt = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

function Maze() {
  const cv = useRef(null), wrap = useRef(null), sw = useRef(null)
  const [size, setSize] = useState(8)
  const [m, setM] = useState(() => genMaze(8))
  const [now, setNow] = useState(0)
  const [bests, setBests] = useState(() => ({ 8: load('maze-best-8'), 12: load('maze-best-12'), 18: load('maze-best-18') }))
  const [dpr] = useState(getDpr)
  const fresh = n => { setSize(n); setM(genMaze(n)); setNow(0); wrap.current?.focus({ preventScroll: true }) }
  const move = d => setM(p => stepMaze(p, d))

  useEffect(() => { const c = cv.current.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); drawMaze(c, m, 0) }, [m, dpr])
  useEffect(() => {
    if (!m.t0 || m.won) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [m.t0, m.won])
  useEffect(() => {
    if (m.won && (!bests[size] || m.done < bests[size])) { save(`maze-best-${size}`, m.done); setBests(b => ({ ...b, [size]: m.done })) }
  }, [m.won]) // eslint-disable-line react-hooks/exhaustive-deps

  const keys = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }
  const onKey = e => { const d = keys[e.code]; if (d) { e.preventDefault(); move(d) } }
  const down = e => { sw.current = [e.clientX, e.clientY]; wrap.current?.focus({ preventScroll: true }) }
  const up = e => {
    if (!sw.current) return
    const dx = e.clientX - sw.current[0], dy = e.clientY - sw.current[1]; sw.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'))
  }
  const left = m.stars.length, atExit = m.pos === m.n * m.n - 1
  const elapsed = m.won ? m.done : m.t0 ? Math.max(0, (now || Date.now()) - m.t0) : 0
  const status = m.won ? `כל הכבוד! יצאתם מהמבוך תוך ${fmt(m.done)} ו-${m.moves} צעדים${bests[size] === m.done ? '. שיא חדש!' : ''}`
    : atExit ? `הדלת עוד סגורה, חסרים ${left} כוכבים.` : left ? `נאספו ${STARS - left} מתוך ${STARS} כוכבים` : 'כל הכוכבים אצלכם! רצים אל הדלת.'
  const pad = 'wobbly-md sketch-press min-h-[56px] min-w-[56px] border-[3px] border-[var(--border)] bg-[var(--card)] text-2xl cursor-pointer'
  return (
    <div ref={wrap} tabIndex={0} onKeyDown={onKey} className="outline-offset-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-[var(--accent)] mb-6 mx-auto max-w-md">
      <div role="group" aria-label="גודל המבוך" className="flex flex-wrap justify-center gap-2 mb-3">
        {Object.entries(SIZES).map(([k, t]) => (
          <button key={k} type="button" aria-pressed={size === Number(k)} onClick={() => fresh(Number(k))} className={`${BTN} text-lg ${size === Number(k) ? ON : OFF}`}>{t}</button>
        ))}
      </div>
      <div className="flex justify-between font-display text-lg font-bold mb-2" aria-hidden="true">
        <span>⭐ {STARS - left}/{STARS}</span><span>⏱ {fmt(elapsed)}</span><span>👣 {m.moves}</span>{bests[size] ? <span>🏆 {fmt(bests[size])}</span> : null}
      </div>
      <canvas ref={cv} width={MS * dpr} height={MS * dpr} onPointerDown={down} onPointerUp={up} className={FRAME} style={{ aspectRatio: '1 / 1' }}
        role="img" aria-label="מבוך: מזיזים את העוגה עם החצים, WASD, הכפתורים או החלקת אצבע, אוספים חמישה כוכבים ויוצאים בדלת." />
      <div dir="ltr" className="grid grid-cols-3 gap-2 w-fit mx-auto my-3" role="group" aria-label="חצי תנועה">
        <span /><button type="button" aria-label="למעלה" onClick={() => move('up')} className={pad}>⬆️</button><span />
        <button type="button" aria-label="שמאלה" onClick={() => move('left')} className={pad}>⬅️</button>
        <button type="button" aria-label="למטה" onClick={() => move('down')} className={pad}>⬇️</button>
        <button type="button" aria-label="ימינה" onClick={() => move('right')} className={pad}>➡️</button>
      </div>
      <button type="button" onClick={() => fresh(size)} className={GO}>🔄 מבוך חדש</button>
      <p className={`${CARD} mt-3 text-lg`} aria-live="polite">{status}</p>
    </div>
  )
}

export default {
  'dinosaur-game': {
    Component: Dino,
    h1: '🦖 משחק הדינוזאור',
    title: 'משחק הדינוזאור אונליין: ריצה אינסופית בחינם',
    description: 'משחק דינוזאור אונליין לילדים: הדינוזאור הירוק רץ בעמק, קופצים מעל סלעים וגזעים ואוספים כוכבים. בלי הורדה, עם שיא אישי.',
    lead: 'כאן הדינוזאור הירוק רץ בעמק קדום, ואתם קופצים מעל סלעים, גזעים וביצות לבה ואוספים כוכבים כדי להגיע לשיא חדש.',
    guide: {
      title: 'משחק ריצה אינסופית: איך משיגים שיא חדש',
      intro: [
        'זה משחק ריצה אינסופית: הדינוזאור רץ קדימה לבד, והמשימה שלכם אחת בלבד, לקפוץ בזמן. מכשולים מגיעים מהצד: סלעים, גזעי עצים וביצות לבה קטנות. מי שמתנגש מסיים את הסיבוב. בדרך מרחפים כוכבים, וכל כוכב מוסיף לניקוד עשר נקודות, ולכן לפעמים כדאי לקפוץ גבוה גם כשאין מכשול.',
        'המשחק מאיץ לאט ככל שהזמן עובר, כך שהתחלה קלה והמשך מאתגר. השיא האישי נשמר בדפדפן שלכם בלבד, בלי הרשמה ובלי שליחת מידע. אם עוברים לכרטיסייה אחרת, המשחק מושהה אוטומטית וממשיך בלחיצה. המשחק עובד במחשב עם מקלדת ובטלפון עם נגיעה.',
      ],
      steps: ['לוחצים על "מתחילים".', 'קופצים עם רווח, חץ למעלה, לחיצה בעכבר או נגיעה בלוח המשחק.', 'עוברים מעל סלעים, גזעים וביצות לבה, ואוספים כוכבים.', 'בסוף הסיבוב לוחצים "שוב" ומנסים לשבור את השיא.'],
      ideasTitle: 'רעיונות לשחק יחד',
      ideas: [
        ['תחרות משפחתית', 'כל אחד משחק שלושה סיבובים, ומשווים את הניקוד הגבוה ביותר.'],
        ['משחק שותפים', 'אחד קופץ והשני סופר בקול את הכוכבים שנאספו.'],
        ['הפסקת תנועה', 'משחק קצר של דקה בין משימות, כדי להפעיל את הריכוז ותיאום העין והיד.'],
        ['בלי מקלדת', 'בטלפון או בטאבלט נוגעים בכל מקום בלוח כדי לקפוץ.'],
      ],
      faq: [
        { q: 'איך קופצים במשחק הדינוזאור?', a: 'במחשב לוחצים על רווח או על חץ למעלה, ובטלפון נוגעים בלוח המשחק או בכפתור הקפיצה.' },
        { q: 'האם המשחק בחינם ובלי הורדה?', a: 'כן. המשחק רץ ישירות בדפדפן, ללא התקנה וללא הרשמה.' },
        { q: 'איפה נשמר השיא שלי?', a: 'בדפדפן שלכם בלבד. אם מוחקים את נתוני האתר, השיא יתאפס.' },
        { q: 'איך שומרים על ריכוז ועל קצב?', a: 'מסתכלים קדימה ולא על הדינוזאור, וקופצים רגע לפני המכשול ולא ממש לידו.' },
      ],
      related: [['משחקים אונליין', '/online-games', 'עוד משחקים לילדים'], ['משחק הנחש', '/online-games/snake', 'משחק מהיר נוסף'], ['אימון כיוון', '/tools/aim-trainer', 'מהירות תגובה'], ['התוכי המעופף', '/tools/flying-bird-game', 'משחק תעופה']],
    },
  },

  'flying-bird-game': {
    Component: Bird,
    h1: '🦜 התוכי המעופף',
    title: 'משחק ציפור עפה: התוכי המעופף אונליין בחינם',
    description: 'משחק ציפור עפה אונליין לילדים: מנפנפים בכנפיים ועוברים בין גפנים וענני כרית. רמת קל ורגיל, שיא אישי, בלי הורדה.',
    lead: 'כאן תוכי כחול עף קדימה, ואתם מנפנפים בכנפיים כדי לעבור דרך הפתחים בין הגפנים התלויות לענני הכרית, בלי להתנגש.',
    guide: {
      title: 'התוכי המעופף: משחק ניפנוף בקצב שלכם',
      intro: [
        'התוכי נופל כל הזמן בגלל כוח המשיכה, וכל לחיצה או נגיעה מנפנפת אותו למעלה. צריך לעבור בין גפן ירוקה שתלויה מלמעלה לבין ענן כרית שעולה מלמטה. על כל פתח שעברתם מקבלים נקודה, והמטרה היא ללכת רחוק ככל האפשר.',
        'כדי שהמשחק יתאים לגילאים שונים יש שתי רמות. ברמה "קל" הפתחים רחבים והמהירות נמוכה, ברמה "רגיל" הם צרים יותר והתוכי מהיר יותר. בשתי הרמות הפתחים מצטמצמים לאט ככל שצוברים נקודות. לכל רמה יש שיא אישי נפרד, והוא נשמר בדפדפן שלכם בלבד.',
      ],
      steps: ['בוחרים רמה: קל או רגיל.', 'לוחצים "מתחילים לעוף" או נוגעים בלוח.', 'מנפנפים בקצב קבוע עם רווח, עכבר או נגיעה, ומכוונים אל הפתח.', 'כשהתוכי נוחת, לוחצים "עוד פעם".'],
      ideasTitle: 'טיפים לשיא',
      ideas: [
        ['ניפנוף קטן וקבוע', 'לחיצות קצרות ורגועות עובדות טוב יותר מניפנוף מהיר ועצבני.'],
        ['מסתכלים על הפתח הבא', 'מכוונים לגובה של הפתח עוד לפני שמגיעים אליו.'],
        ['מתחילים בקל', 'ילדים צעירים מתרגלים קודם ברמה קלה ועוברים לרגיל כשמרגישים בטוחים.'],
        ['משחק תורות', 'כל שחקן מקבל סיבוב אחד, ומי שעבר הכי הרבה פתחים מנצח.'],
      ],
      faq: [
        { q: 'איך מנפנפים בכנפיים?', a: 'לוחצים על רווח, על העכבר או נוגעים בלוח המשחק. כל לחיצה מעיפה את התוכי מעט למעלה.' },
        { q: 'מה ההבדל בין קל לרגיל?', a: 'ברמה קלה הפתחים רחבים והתוכי איטי יותר. ברמה רגילה הפתחים צרים והמשחק מהיר יותר.' },
        { q: 'האם המשחק מתאים לילדים קטנים?', a: 'כן, במיוחד ברמה הקלה. אין אלימות, אין פרסומות בתוך המשחק ואין צורך להירשם.' },
        { q: 'למה התוכי מתרסק בקרקע?', a: 'כוח המשיכה מושך אותו למטה כל הזמן, ולכן צריך לנפנף שוב ושוב כדי לשמור על גובה.' },
      ],
      related: [['משחקים אונליין', '/online-games', 'עוד משחקים לילדים'], ['זיכרון צבעים', '/tools/color-memory-game', 'משחק זיכרון'], ['אימון כיוון', '/tools/aim-trainer', 'תגובה מהירה'], ['משחק הדינוזאור', '/tools/dinosaur-game', 'משחק ריצה']],
    },
  },

  'maze-muncher': {
    Component: Maze,
    h1: '🌀 מבוך אונליין',
    title: 'מבוך אונליין: משחק מבוך עם כוכבים ושעון',
    description: 'מבוך אונליין חדש בכל פעם: מזיזים עוגה עם חצים או החלקה, אוספים חמישה כוכבים ויוצאים בדלת. שלושה גדלים, שעון וצעדים.',
    lead: 'כאן מקבלים מבוך חדש בכל לחיצה: מזיזים את העוגה, אוספים חמישה כוכבים ויוצאים דרך הדלת מהר ככל האפשר.',
    guide: {
      title: 'מבוך אונליין: איך פותרים מבוך מהר',
      intro: [
        'כל מבוך נוצר מחדש באופן אקראי, ויש בו תמיד דרך אחת בלבד בין כל שתי נקודות, בלי מעגלים. מתחילים בפינה הימנית או השמאלית העליונה, אוספים חמישה כוכבים שמפוזרים במבוך, ואז יוצאים בדלת בפינה הנגדית. הדלת נפתחת רק אחרי שנאספו כל הכוכבים. אין אויבים, רק מבוך ושעון.',
        'אפשר לבחור מבוך קטן 8×8 לילדים צעירים, בינוני 12×12 או גדול 18×18 למי שרוצה אתגר. השעון והצעדים עוזרים לשפר ביצועים, והזמן הטוב ביותר בכל גודל נשמר בדפדפן שלכם. מזיזים עם חצים או WASD במחשב, ועם הכפתורים או החלקת אצבע בטלפון. מי שמעדיף נייר יכול להדפיס מבוך מוכן מהאתר.',
      ],
      steps: ['בוחרים גודל מבוך.', 'מזיזים את העוגה עם החצים, WASD, הכפתורים על המסך או החלקה.', 'אוספים את חמשת הכוכבים, והדלת תתחלף לירוקה.', 'יוצאים בדלת ולוחצים "מבוך חדש" כדי לנסות לשפר.'],
      ideasTitle: 'טיפים לפתרון מהיר',
      ideas: [
        ['יד אחת על הקיר', 'בכל מבוך כזה אפשר לצעוד תמיד לאורך אותו קיר ולהגיע לכל מקום.'],
        ['מסמנים בראש', 'מקומות שכבר היו בהם ואין בהם כלום הם מבוי סתום, לא חוזרים אליהם.'],
        ['מתחרים על זמן', 'כל אחד מקבל מבוך חדש באותו גודל, ומי שמסיים מהר יותר מנצח.'],
        ['גם על נייר', 'אחרי שמתרגלים כאן, אפשר להדפיס מבוכים ולפתור בעפרון.'],
      ],
      faq: [
        { q: 'האם תמיד יש פתרון למבוך?', a: 'כן. המבוך נוצר כך שיש בו דרך אחת בלבד בין כל שתי נקודות, ולכן אפשר להגיע לכל כוכב ולדלת.' },
        { q: 'איך מזיזים את העוגה בטלפון?', a: 'מחליקים אצבע על המבוך לכיוון הרצוי, או לוחצים על כפתורי החצים שמתחת.' },
        { q: 'למה הדלת לא נפתחת?', a: 'הדלת נפתחת רק אחרי שאספתם את כל חמשת הכוכבים. הכוכבים שנשארו מופיעים בלוח.' },
        { q: 'האם אפשר להדפיס מבוך?', a: 'כן, בעמוד המבוכים להדפסה יש מבוכים מוכנים בכמה רמות קושי.' },
      ],
      related: [['מבוכים להדפסה', '/printables/mazes', 'מבוכים על נייר'], ['משחקים אונליין', '/online-games', 'עוד משחקים'], ['משחק הנחש', '/online-games/snake', 'משחק מהיר'], ['זיכרון צבעים', '/tools/color-memory-game', 'משחק זיכרון']],
    },
  },
}
