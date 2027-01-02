// The moving pictures of the front page (owner, 2.1.2027: "הבסיס הוא הגרפיקה שיש בסרטון"). The same letters that flow, droop and
// get bitten in the film (branch reels-daily, examples/at-home-clock), drawn on a canvas. A picture moves only while it is on the
// screen, and stands still for people who asked their device for less motion or pressed the stop button (setStill).
import { GLYPHS } from './glyphs'
const { PI, sin, cos, exp, abs, min, max, floor, hypot, atan2 } = Math
export const DAY = { ink: '#1E1B2E', eye: '#FFFFFF', pup: '#1E1B2E', or: '#FF6B2C', tq: '#16B3C6', hi: '#FFFFFF' }
export const NIGHT = { ink: '#FFEFC2', eye: '#262250', pup: '#FFEFC2', or: '#FF6B2C', tq: '#16B3C6', hi: '#FFFFFF' }
export const cl = (x, a = 0, b = 1) => max(a, min(b, x))
export const lerp = (a, b, q) => a + (b - a) * q
export const seg = (u, a, b) => cl((u - a) / (b - a))
export const io = x => { x = cl(x); return x * x * (3 - 2 * x) }
export const ioC = x => { x = cl(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2 }
export const oB = (x, s = 1.7) => { x = cl(x); return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2 }
export const oC = x => 1 - (1 - cl(x)) ** 3
export const el = x => { x = cl(x); return x >= 1 ? 1 : x <= 0 ? 0 : 1 - exp(-7 * x) * cos(x * 9) }
export const bounce = x => {
  x = cl(x); if (x < 1 / 2.75) return 7.5625 * x * x
  if (x < 2 / 2.75) { x -= 1.5 / 2.75; return 7.5625 * x * x + .75 }
  if (x < 2.5 / 2.75) { x -= 2.25 / 2.75; return 7.5625 * x * x + .9375 }
  x -= 2.625 / 2.75; return 7.5625 * x * x + .984375
}
const N = 256
const mid = a => { let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1] } return [x / N, y / N] }
function align(a, b) {
  const [ax, ay] = mid(a), [bx, by] = mid(b); let best = 0, low = Infinity
  for (let k = 0; k < N; k += 2) { let d = 0; for (let i = 0; i < N; i += 4) { const j = (i + k) % N; d += (a[2 * i] - ax - b[2 * j] + bx) ** 2 + (a[2 * i + 1] - ay - b[2 * j + 1] + by) ** 2 } if (d < low) { low = d; best = k } }
  const o = new Float32Array(2 * N); for (let i = 0; i < N; i++) { const j = (i + best) % N; o[2 * i] = b[2 * j]; o[2 * i + 1] = b[2 * j + 1] } return o
}
const dot = a => { const [x, y] = mid(a), o = new Float32Array(2 * N); for (let i = 0; i < N; i++) { o[2 * i] = x * .6; o[2 * i + 1] = y * .6 } return o }
const pairs = {}
function pair(x, y) {
  if (pairs[x + y]) return pairs[x + y]
  const a = GLYPHS[x], b = GLYPHS[y], A = [], B = []
  for (let i = 0; i < max(a.length, b.length); i++) { if (a[i] && b[i]) { A.push(a[i]); B.push(align(a[i], b[i])) } else if (a[i]) { A.push(a[i]); B.push(dot(a[i])) } else { A.push(dot(b[i])); B.push(b[i]) } }
  return (pairs[x + y] = [A, B])
}
/** One letter on its way to another. q may pass 1 a little: the outline overshoots, the holes do not. */
export function morph(x, y, q) {
  if (q <= 0) return GLYPHS[x]; if (q === 1) return GLYPHS[y]
  const [A, B] = pair(x, y); return A.map((a, i) => { const k = i ? cl(q) : q, o = new Float32Array(a.length); for (let j = 0; j < a.length; j++) o[j] = a[j] + (B[i][j] - a[j]) * k; return o })
}
/** The shape droops like a stalk: its foot stays, its top curls by A radians. */
export function bend(cs, A) {
  if (abs(A) < 1e-3) return cs
  let y0 = Infinity, y1 = -Infinity; for (const c of cs) for (let i = 1; i < c.length; i += 2) { y0 = min(y0, c[i]); y1 = max(y1, c[i]) }
  const h = y1 - y0, n = 40, X = [0], Y = [0]; for (let i = 1; i <= n; i++) { const t = A * ((i - .5) / n) ** 2; X[i] = X[i - 1] + sin(t) / n * h; Y[i] = Y[i - 1] + cos(t) / n * h }
  return cs.map(c => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i += 2) { const v = cl((y1 - c[i + 1]) / h), f = v * n, k = min(n - 1, floor(f)), w = f - k, th = A * v * v; o[i] = lerp(X[k], X[k + 1], w) + c[i] * cos(th); o[i + 1] = y1 - lerp(Y[k], Y[k + 1], w) + c[i] * sin(th) } return o })
}
export function trace(g, cs) { g.beginPath(); for (const c of cs) { g.moveTo(c[0], c[1]); for (let i = 2; i < c.length; i += 2) g.lineTo(c[i], c[i + 1]); g.closePath() } }
export function put(g, cs, { x = 0, y = 0, s = 1, sx = 1, sy = 1, rot = 0, py = 0 }, color) { g.save(); g.translate(x, y + py); g.rotate(rot * PI / 180); g.translate(0, -py); g.scale(s * sx, s * sy); trace(g, cs); g.restore(); g.fillStyle = color; g.fill() }
export const disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, max(0, r), 0, 2 * PI); g.fillStyle = c; g.fill() }
export const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, max(0, rx), max(0, ry), 0, 0, 2 * PI); g.fillStyle = c; g.fill() }
export const line = (g, x0, y0, x1, y1, w, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = c; g.stroke() }
/** A curved line: a sleeping eye or a small smile. */
export const smile = (g, x, y, rx, ry, w, c, a = 20, b = 160) => { g.beginPath(); g.ellipse(x, y, rx, max(1, ry), 0, a * PI / 180, b * PI / 180); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = c; g.stroke() }
export const box = (g, x, y, w, h, r, c) => { g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, y - h / 2, w, h, r); else g.rect(x - w / 2, y - h / 2, w, h); g.fillStyle = c; g.fill() }
export const blink = (t, every = 3.4, at = 2.1) => 1 - exp(-((((t % every) - at) * 11) ** 2))
/** An eye. op is how far it is open; lid > 0 is an angry lid, lid < 0 a worried one. It looks at the finger or the mouse when one is near. */
export function eye(g, x, y, w, h, op, lx, ly, { lid = 0, p = DAY, env } = {}) {
  if (op < .1) return line(g, x - w * .8, y + h * .1, x + w * .8, y + h * .1, w * .2, p.eye)
  if (env) { const k = env.look(x, y); lx = lerp(lx, k[0], k[2]); ly = lerp(ly, k[1], k[2]) }
  const hh = h * max(.03, op); g.save(); g.beginPath(); g.ellipse(x, y, w, hh, 0, 0, 2 * PI); g.fillStyle = p.eye; g.fill(); g.clip()
  const cx = x + lx * w * .45, cy = y + ly * h * .5; disc(g, cx, cy, w * .62, p.pup); disc(g, cx - w * .18, cy - w * .2, w * .16, p.eye); g.restore()
  if (lid) { const s = lid > 0; g.beginPath(); g.moveTo(x - w * 1.3, y - h * 1.3); g.lineTo(x + w * 1.3, y - h * 1.3); g.lineTo(x + w * 1.3, y - h * (s ? .15 : .95)); g.lineTo(x - w * 1.3, y - h * (s ? .95 : .15)); g.closePath(); g.fillStyle = p.ink; g.fill() }
}
/** Sleeping letters that float up: z z z */
export function zzz(g, x, y, t, c, k = 1) { for (let i = 0; i < 3; i++) { const v = (t * .32 + i / 3) % 1; g.globalAlpha = sin(PI * v); put(g, GLYPHS.z, { s: (.10 + .15 * v) * k, x: x + (80 * v + 20 * sin(v * 7)) * k, y: y - 300 * v * k, rot: -10 + 12 * sin(v * 6) }, c) } g.globalAlpha = 1 }

// ---------------------------------------------------------------- one clock for all the pictures
const live = new Set(); let raf = 0, still = false, px = 0, py = 0, pt = -1e9
const calm = () => still || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
export const isCalm = calm
export function setStill(v) { still = v; live.forEach(s => s.seen && s.paint(0)); kick() }
function tick(now) { raf = 0; if (!calm()) { live.forEach(s => s.seen && s.paint(now)); kick() } }
function kick() { if (!raf && !calm() && [...live].some(s => s.seen)) raf = requestAnimationFrame(tick) }
const point = e => { px = e.clientX; py = e.clientY; pt = performance.now() }
/** draw(g, t, env): t is seconds on the screen. W×H are the picture's own units; W = 0 means real pixels and a free size. */
export function mount(canvas, draw, W, H, rest = 2) {
  const g = canvas.getContext('2d'); if (!g) return () => {}
  let k = 1, w = W, h = H, last = 0, t = 0, r = null
  const env = { w, h, canvas, tap: -1e9, get calm() { return calm() }, look(x, y) { const a = cl(1.6 - (performance.now() - pt) / 1500); if (!a || !r) return [0, 0, 0]; const dx = px - r.left - x * k, dy = py - r.top - y * k, d = hypot(dx, dy) || 1, f = min(1, d / 90), q = atan2(dy, dx); return [cos(q) * f * .95, sin(q) * f * .7, a] } }
  const s = {
    seen: false,
    paint(now) {
      if (!k || !canvas.isConnected) return
      if (now) { t += last ? min(.05, (now - last) / 1000) : 0; last = now } else last = 0
      r = canvas.getBoundingClientRect(); const d = canvas.width / (r.width || 1); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(d * k, 0, 0, d * k, 0, 0); env.w = w; env.h = h; canvas._t = t; draw(g, calm() ? rest : t, env)
    },
  }
  const size = () => { const b = canvas.getBoundingClientRect(), d = min(2, window.devicePixelRatio || 1); if (!b.width) return; k = W ? b.width / W : 1; w = W || b.width; h = H || b.height; canvas.width = Math.round(b.width * d); canvas.height = Math.round(b.height * d); last = 0; s.paint(0) }
  const ro = new ResizeObserver(size); ro.observe(canvas)
  const see = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; last = 0; kick() }, { rootMargin: '60px' }); see.observe(canvas)
  if (!live.size) { addEventListener('pointermove', point, { passive: true }); addEventListener('pointerdown', point, { passive: true }) }
  live.add(s); if (!window.__PRERENDER__) canvas.dataset.on = ''; canvas._tap = () => { env.tap = t; pt = -1e9 }
  return () => { live.delete(s); ro.disconnect(); see.disconnect(); if (!live.size) { removeEventListener('pointermove', point); removeEventListener('pointerdown', point) } }
}
