// Pages for the class: a chalkboard and a drawing with crayons. Everything is drawn here, every page a little different.
import { rnd } from './look.js'
const D = { // small drawings in a box of -1..1; each is a list of lines
  sun: r => [[...Array(25)].map((_, i) => [Math.cos(i / 24 * 6.283) * 0.45, Math.sin(i / 24 * 6.283) * 0.45]), ...[...Array(9)].map((_, i) => { const a = i / 9 * 6.283; return [[Math.cos(a) * 0.6, Math.sin(a) * 0.6], [Math.cos(a) * 0.95, Math.sin(a) * 0.95]] })],
  star: () => [[...Array(11)].map((_, i) => { const a = i / 10 * 6.283 - 1.571, q = i % 2 ? 0.42 : 0.95; return [Math.cos(a) * q, Math.sin(a) * q] })],
  heart: () => [[...Array(31)].map((_, i) => { const t = i / 30 * 6.283; return [0.055 * 16 * Math.sin(t) ** 3, -0.055 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] })],
  apple: () => [[...Array(31)].map((_, i) => { const t = i / 30 * 6.283 - 1.571, q = 0.72 - 0.16 * Math.exp(-((Math.abs(t + 1.571) % 6.283) ** 2) * 9) - 0.16 * Math.exp(-((t - 4.712) ** 2) * 9); return [Math.cos(t) * q, Math.sin(t) * q + 0.18] }), [[0, -0.42], [0.06, -0.7], [0.14, -0.92]], [[0.1, -0.7], [0.36, -0.95], [0.56, -0.78], [0.3, -0.62], [0.1, -0.7]]],
  house: () => [[[-0.7, 0.9], [-0.7, -0.1], [0.7, -0.1], [0.7, 0.9], [-0.7, 0.9]], [[-0.9, -0.05], [0, -0.9], [0.9, -0.05]], [[-0.15, 0.9], [-0.15, 0.35], [0.2, 0.35], [0.2, 0.9]], [[0.35, 0.1], [0.6, 0.1], [0.6, 0.35], [0.35, 0.35], [0.35, 0.1]]],
  flower: () => [...[...Array(6)].map((_, i) => { const a = i / 6 * 6.283; return [...Array(13)].map((_, j) => { const t = j / 12 * 6.283; return [Math.cos(a) * 0.34 + Math.cos(t) * 0.19, -0.35 + Math.sin(a) * 0.34 + Math.sin(t) * 0.19] }) }), [[0, 0.05], [0.04, 0.5], [0, 0.95]], [[0.03, 0.6], [0.3, 0.38], [0.42, 0.42], [0.03, 0.66]]],
  pencil: () => [[[-0.9, 0.55], [-0.55, 0.9], [0.75, -0.4], [0.4, -0.75], [-0.9, 0.55]], [[0.4, -0.75], [0.92, -0.92], [0.75, -0.4]], [[-0.7, 0.36], [-0.36, 0.7]]],
  kite: () => [[[0, -0.95], [0.5, -0.35], [0, 0.35], [-0.5, -0.35], [0, -0.95], [0, 0.35]], [[-0.5, -0.35], [0.5, -0.35]], [[0, 0.35], [0.18, 0.55], [-0.12, 0.7], [0.12, 0.95]]],
  cloud: () => [[...Array(41)].map((_, i) => { const t = i / 40 * 6.283, q = 0.62 + 0.14 * Math.abs(Math.sin(t * 2.5)); return [Math.cos(t) * q * 1.3, Math.sin(t) * q * 0.62] })],
}
const COL = ['#e4483b', '#f29422', '#f2c21a', '#48a653', '#2f86d1', '#8a55b8', '#e6679f']
function draw(g, name, x, y, s, r, color, chalk) {
  const turn = (r() - 0.5) * 0.5; g.save(); g.translate(x, y); g.rotate(turn); g.lineCap = g.lineJoin = 'round'
  for (const line of D[name](r)) for (let k = 0; k < (chalk ? 3 : 5); k++) { g.strokeStyle = color; g.globalAlpha = chalk ? 0.34 : 0.3; g.lineWidth = s * (chalk ? 0.045 : 0.085) * (0.6 + r() * 0.6); g.beginPath(); line.forEach(([a, b], i) => { const u = a * s + (r() - 0.5) * s * 0.05, v = b * s + (r() - 0.5) * s * 0.05; if (i) g.lineTo(u, v); else g.moveTo(u, v) }); g.stroke() }
  g.restore()
}
export function schoolPage(g, w, h, style, seed, card) {
  const r = rnd(seed * 31 + 7), chalk = style === 'chalk', m = Math.min(w, h), land = w > h
  if (chalk) {
    const q = g.createRadialGradient(w / 2, h * 0.45, m * 0.1, w / 2, h / 2, Math.hypot(w, h) * 0.6); q.addColorStop(0, '#3b5a4c'); q.addColorStop(1, '#22382f'); g.fillStyle = q; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 38; i++) { const x = r() * w, y = r() * h, L = m * (0.2 + r() * 0.5), a = -0.4 + r() * 0.8; g.strokeStyle = `rgba(255,255,255,${0.008 + r() * 0.02})`; g.lineWidth = m * (0.03 + r() * 0.07); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - L * 0.2, x + L * Math.cos(a), y + L * Math.sin(a)); g.stroke() }
  } else { g.fillStyle = '#fdf8ea'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(150,120,80,${0.02 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2) }
    COL.forEach((c, i) => { for (let k = 0; k < 4; k++) { g.strokeStyle = c; g.globalAlpha = 0.3; g.lineWidth = m * 0.02; g.beginPath(); g.arc(seed % 2 ? w * 0.96 : w * 0.04, h * 0.985, m * (0.42 - i * 0.026) + (r() - 0.5) * 3, Math.PI, Math.PI * 2); g.stroke() } }); g.globalAlpha = 1 }
  const names = chalk ? ['star', 'apple', 'pencil', 'sun', 'heart', 'flower', 'kite'] : ['sun', 'flower', 'house', 'cloud', 'heart', 'star', 'kite'], n = names.length
  const spots = land ? [[0.135, 0.2], [0.865, 0.2], [0.125, 0.5], [0.875, 0.5], [0.135, 0.8], [0.865, 0.8]] : [[0.19, 0.12], [0.5, 0.11], [0.81, 0.12], [0.19, 0.88], [0.5, 0.89], [0.81, 0.88]]
  spots.forEach(([x, y], i) => { if (card && (land ? i === 2 || i === 3 : i === 1 || i === 4)) return; if (!chalk && i === (land ? (seed % 2 ? 5 : 4) : 3)) return; draw(g, names[(i + seed * 2) % n], w * x + (r() - 0.5) * m * 0.02, h * y + (r() - 0.5) * m * 0.03, m * (0.085 + r() * 0.025), r, chalk ? ['#ffffff', '#ffe58a', '#ffb9cf', '#a9dcff'][(i + seed) % 4] : COL[(i * 3 + seed) % 7], chalk) }); g.globalAlpha = 1
  if (chalk) { const e = m * 0.028, ox = w * 0.054, oy = h * 0.054; g.save(); g.translate(ox, oy); w -= 2 * ox; h -= 2 * oy; g.strokeStyle = '#8a5a30'; g.lineWidth = e; g.strokeRect(e / 2, e / 2, w - e, h - e); g.strokeStyle = 'rgba(255,225,180,.35)'; g.lineWidth = e * 0.14; g.strokeRect(e * 0.22, e * 0.22, w - e * 0.44, h - e * 0.44); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(e, e, w - 2 * e, h - 2 * e); g.restore() }
}
