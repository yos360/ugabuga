// The words of the song on the movie (owner, 26.12.2026): in a strip under the picture, so no photo is covered.
// The strip mirrors the movie like a polished floor (look.js), and the words follow the singing. Font, colors, size, movement and strip can all be changed.
import { pen } from './pen.js'
import * as THREE from 'three'
import { quad, basic, tex, clamp, ease, cnv } from './look.js'
export { TEMPLATES, MOVES, BACKS, template, readLines, guess, plan, windowOf } from './lyrics-time.js'
import { windowOf } from './lyrics-time.js'
export const bandOf = aspect => aspect < 0.9 ? 0.135 : aspect < 1.2 ? 0.14 : 0.165
const OVER = 1.32 // the canvas is a little higher than the strip, so the ball can jump over the edge of the picture
const PARTY = ['#ffd166', '#ff9b85', '#8ad8ff', '#a8e6a1', '#f3b0ff']

export class Lyrics {
  constructor() { this.scene = new THREE.Scene(); this.c = cnv(8, 8, () => {}); this.map = null; this.mesh = new THREE.Mesh(quad, basic({ map: null, transparent: true, depthTest: false, depthWrite: false })); this.scene.add(this.mesh); this.rows = new Map() }
  set(L) { this.L = L; this.rows.clear() }
  // the size of the letters and the place of every word of a line
  layout(line, g, W, H) {
    const k = line.i + '|' + W; if (this.rows.has(k)) return this.rows.get(k)
    const { move, font, size } = this.L, put = fs => `700 ${fs}px "${font}", system-ui, sans-serif`
    const wide = (words, fs) => { g.font = put(fs); const gap = g.measureText(' ').width * (move === 'pop' ? 1.5 : 1.15); return { gap, w: words.map(x => g.measureText(x.w).width) } }
    const total = m => m.w.reduce((a, x) => a + x, 0) + m.gap * (m.w.length - 1), room = W * 0.92; let fs = H * 0.44 * size, rows = [line.words]
    if (total(wide(line.words, fs)) > room) { // two rows, as equal as possible, when one row would be too small
      const one = fs * room / total(wide(line.words, fs)); if (one < H * 0.33 && line.words.length > 3) { let best = 1, d = 1e9; for (let q = 1; q < line.words.length; q++) { const x = Math.abs(total(wide(line.words.slice(0, q), fs)) - total(wide(line.words.slice(q), fs))); if (x < d) { d = x; best = q } } rows = [line.words.slice(0, best), line.words.slice(best)]; fs = Math.min(H * (move === 'ball' ? 0.31 : 0.35) * Math.min(1.08, size), ...rows.map(r => fs * room / total(wide(r, fs)))) } else fs = one
    }
    const out = [], lh = fs * (move === 'ball' ? 1.42 : 1.16), mid = H * (move === 'ball' ? 0.56 : 0.51); rows.forEach((r, j) => { const m = wide(r, fs); let x = (W - total(m)) / 2; r.forEach((w, q) => { out.push({ ...w, x: x + m.w[q] / 2, y: mid + (j - (rows.length - 1) / 2) * lh, w0: m.w[q] }); x += m.w[q] + m.gap }) })
    const o = { fs, font: put(fs), words: out }; this.rows.set(k, o); if (this.rows.size > 400) this.rows.clear(); return o
  }
  // t: the time in the movie; px: size of the frame; band: how much of the height the strip takes
  draw(r, cam, t, w, h, band, dark) {
    const L = this.L; if (!L) return; const s = (L.from + t) % L.dur, show = L.plan.filter(x => { const [a, b] = windowOf(L.plan, x.i); return s > a - 0.25 && s < b + 0.25 }); if ((!show.length && L.back === 'mirror') || dark > 0.98) return
    const W = Math.round(w), B = Math.round(h * band), H = Math.round(B * OVER); if (this.c.width !== W || this.c.height !== H || !this.map) { this.c.width = W; this.c.height = H; this.map?.dispose(); this.map = tex(this.c); this.map.generateMipmaps = false; this.map.minFilter = THREE.LinearFilter; this.mesh.material.map = this.map; this.mesh.material.needsUpdate = true }
    const g = pen(this.c); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.translate(0, H - B); this.back(g, W, B); g.textAlign = 'center'; g.textBaseline = 'middle'
    for (const line of show) { const [a, b] = windowOf(L.plan, line.i), on = ease((s - a) / 0.2) * (1 - ease((s - b + 0.2) / 0.18)) /* one line leaves before the next one comes */; if (on > 0.01) this.line(g, line, s, W, B, on, s < (a + b) / 2) }
    this.map.needsUpdate = true; const A = cam.right; this.mesh.scale.set(2 * A, 2 * band * OVER, 1); this.mesh.position.set(0, -1 + band * OVER, 0); this.mesh.material.opacity = 1 - clamp(dark); r.clearDepth(); r.render(this.scene, cam)
  }
  back(g, W, B) {
    const k = this.L.back; if (k === 'mirror') return
    const q = g.createLinearGradient(0, 0, 0, B), c = { dark: ['#17131a', '#0a080c'], board: ['#27433a', '#1d332c'], paper: ['#f3e9d3', '#e6d8ba'] }[k] || ['#17131a', '#0a080c']; q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(0, 0, W, B)
    g.fillStyle = k === 'paper' ? 'rgba(120,90,50,.45)' : k === 'board' ? '#8a6238' : 'rgba(255,255,255,.12)'; g.fillRect(0, 0, W, Math.max(1, B * (k === 'board' ? 0.05 : 0.012)))
  }
  line(g, line, s, W, B, on, coming) {
    const { move, color, hi, halo, back } = this.L, O = this.layout(line, g, W, B), lift = (1 - on) * B * (coming ? 0.18 : -0.12), party = hi === 'party', lit = q => party ? PARTY[(line.i + q) % 5] : hi; g.save(); g.font = O.font
    const word = (w, x, y, fill, alpha = 1, k = 1, r = 0, glow = '') => { g.save(); g.globalAlpha = on * alpha; g.translate(x, y); if (r) g.rotate(r); if (k !== 1) g.scale(k, k); if (back !== 'paper') { g.shadowColor = glow || 'rgba(0,0,0,.75)'; g.shadowBlur = O.fs * (glow ? 0.42 : 0.16); g.shadowOffsetY = glow ? 0 : O.fs * 0.04 } g.fillStyle = fill; g.fillText(w, 0, 0); if (glow) g.fillText(w, 0, 0); g.restore() }
    O.words.forEach((w, q) => {
      const u = clamp((s - w.a) / Math.max(0.12, w.b - w.a)), y = w.y + lift, sung = s >= w.a, glow = halo ? lit(q) : ''
      if (move === 'pop') { const e = clamp((s - w.a + 0.08) / 0.26), k = 1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2; if (e > 0) word(w.w, w.x, y - Math.sin(Math.PI * clamp((s - w.a) / 0.34)) * O.fs * 0.2, u < 1 ? lit(q) : color, 1, Math.max(0.01, k), ((q * 7 + line.i * 3) % 5 - 2) * 0.022, u < 1 ? glow : ''); return }
      if (move === 'rise') { const e = ease((s - w.a + 0.18) / 0.4); if (e > 0) word(w.w, w.x, y + (1 - e) * O.fs * 0.5, u < 1 ? lit(q) : color, e, 1, 0, u < 1 ? glow : ''); return }
      if (move === 'glow') { word(w.w, w.x, y, color, 0.8); if (u > 0) { g.save(); g.beginPath(); g.rect(w.x - w.w0 / 2 - (halo ? O.fs * 0.3 : 4), y - O.fs, (w.w0 + (halo ? O.fs * 0.6 : 8)) * u, O.fs * 2); g.clip(); word(w.w, w.x, y, lit(q), 1, 1, 0, glow); g.restore() } return }
      const land = sung ? Math.exp(-(s - w.a) * 9) : 0; word(w.w, w.x, y + land * O.fs * 0.12, sung ? lit(q) : color, sung ? 1 : 0.88, 1 + land * 0.05, 0, sung ? glow : '')
    })
    if (move === 'ball') this.ball(g, O, s, on, lift)
    g.restore()
  }
  ball(g, O, s, on, rise) {
    const P = O.words, R = O.fs * 0.2, top = w => w.y - O.fs * 0.47 - R + rise; let i = -1; while (i + 1 < P.length && P[i + 1].a <= s) i++
    let x, y, sq = 0; const hop = (a, b, u, h) => { x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u - 4 * h * u * (1 - u) }
    if (i < 0) { const d = P[0].a - s; if (d > 0.9) return; hop([P[0].x - O.fs * 2.2, top(P[0])], [P[0].x, top(P[0])], 1 - d / 0.9, O.fs * 0.5) }
    else if (i < P.length - 1) { const d = P[i + 1].a - P[i].a, rest = Math.max(0, d - 0.85), v = s - P[i].a; if (v < rest) { const q = (v % 0.42) / 0.42; hop([P[i].x, top(P[i])], [P[i].x, top(P[i])], q, O.fs * 0.14); sq = Math.exp(-q * 9) } else { const u = (v - rest) / (d - rest); hop([P[i].x, top(P[i])], [P[i + 1].x, top(P[i + 1])], u, O.fs * (0.24 + 0.2 * Math.min(1, d))); sq = Math.max(Math.exp(-u * 12), Math.exp(-(1 - u) * 16)) } }
    else { const v = s - P[i].a; if (v > 0.7) return; hop([P[i].x, top(P[i])], [P[i].x + O.fs * 2.4, top(P[i])], v / 0.7, O.fs * 0.55); on *= 1 - v / 0.7 }
    g.save(); g.globalAlpha = on; g.translate(x, y + sq * R * 0.35); g.scale(1 + sq * 0.28, 1 - sq * 0.28); const q = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R); q.addColorStop(0, '#fff6d8'); q.addColorStop(0.45, '#ffb648'); q.addColorStop(1, '#ea6a3c'); g.shadowColor = 'rgba(255,170,70,.75)'; g.shadowBlur = R * 1.5; g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore()
  }
  dispose() { this.map?.dispose(); this.mesh.material.dispose() }
}
