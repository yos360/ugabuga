// The ending of every free movie (owner, 26.12.2026): a few quiet seconds that lead the family to the movie maker (a code to scan and a short address). A paid movie does not have it.
// Calm on purpose, because the same tool makes memorial movies.
import QRCode from 'qrcode'
export const OUTRO = 5, LINK = 'ugabuga.co.il/movie' // public/_redirects sends it to the movie maker
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
export async function outro(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { alpha: false }), u = Math.min(w, h * 1.1) / 100
  await Promise.all(['700 40px "Frank Ruhl Libre"'].map(f => document.fonts.load(f, 'עוגה'))).catch(() => {})
  const q = document.createElement('canvas'); await QRCode.toCanvas(q, `https://${LINK}`, { margin: 2, scale: 12, color: { dark: '#2a180c', light: '#fff8ec' } })
  return { canvas: c, draw(t) {
    const all = ease(t / 0.6) * (1 - ease((t - OUTRO + 0.45) / 0.4)), y = h / 2; g.globalAlpha = 1; g.fillStyle = '#0d0906'; g.fillRect(0, 0, w, h); g.globalAlpha = all
    const k = g.createRadialGradient(w / 2, y, 0, w / 2, y, Math.max(w, h) * 0.6); k.addColorStop(0, '#3a2616'); k.addColorStop(1, '#0d0906'); g.fillStyle = k; g.fillRect(0, 0, w, h)
    g.textAlign = 'center'; g.textBaseline = 'middle'; const line = (s, size, top, color, from) => { g.globalAlpha = all * ease((t - from) / 0.5); g.fillStyle = color; g.font = `700 ${size * u}px "Frank Ruhl Libre", Georgia, serif`; g.fillText(s, w / 2, y + top * u) }
    line('נוצר בעוגה בוגה', 5.6, -27, '#fff4e0', 0.1); line('סרט כזה מכינים בחינם', 7, -17, '#ffc76b', 0.25)
    const d = 32 * u; g.globalAlpha = all * ease((t - 0.3) / 0.4); g.imageSmoothingEnabled = false; g.beginPath(); g.roundRect(w / 2 - d / 2, y - 7.5 * u, d, d, 2.4 * u); g.save(); g.clip(); g.drawImage(q, w / 2 - d / 2, y - 7.5 * u, d, d); g.restore(); g.imageSmoothingEnabled = true
    line(LINK, 6.4, 32, '#fff4e0', 0.4)
  } }
}
// The sound of the movie, then a soft chord under the ending.
export function withOutro(a) {
  const R = a.sampleRate, n = a.length, m = Math.round(OUTRO * R), o = new AudioBuffer({ length: n + m, numberOfChannels: 2, sampleRate: R }), chord = new Float32Array(m)
  for (let i = 0; i < m; i++) { const t = i / R; let v = 0; [220, 277.18, 329.63, 440].forEach((f, j) => { const s = t - 0.15 - j * 0.09; if (s > 0) v += Math.sin(6.2832 * f * s) * Math.exp(-s * 1.5) * Math.min(1, s / 0.02) }); chord[i] = v * 0.07 * Math.min(1, (OUTRO - t) / 0.5) }
  for (let c = 0; c < 2; c++) { o.copyToChannel(a.getChannelData(Math.min(c, a.numberOfChannels - 1)), c, 0); o.copyToChannel(chord, c, n) } return o
}
