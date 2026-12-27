// Photo prints as textures: the whole photo (never cropped, so no head is cut), a border and the caption written under it.
import { pen } from './pen.js'
const face = f => `"${f || 'KtavYad'}", "KtavYad", cursive`
export async function readPhoto(file, turn = 0) {
  const src = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1920 / Math.max(src.width, src.height))
  const w0 = Math.round(src.width * k), h0 = Math.round(src.height * k), side = turn % 2, w = side ? h0 : w0, h = side ? w0 : h0, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), q = pen(c)
  q.translate(w / 2, h / 2); q.rotate(turn * Math.PI / 2); q.drawImage(src, -w0 / 2, -h0 / 2, w0, h0); src.close?.()
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)), s = 320 / Math.max(w, h), tc = Object.assign(document.createElement('canvas'), { width: Math.max(2, Math.round(w * s)), height: Math.max(2, Math.round(h * s)) })
  pen(tc).drawImage(c, 0, 0, tc.width, tc.height)
  return { taken: file.lastModified || 0, id: Math.random().toString(36).slice(2), name: file.name || 'photo', w, h, blob, small: tc, thumb: tc.toDataURL('image/jpeg', 0.8) }
}
// Size of a print in world units and the place of the photo inside it.
export function printSize(p, kind, caption = p.caption) {
  if (kind === 'film') return { w: 1.8, h: 1.2, b: 0, cap: caption ? 0.13 : 0 }
  const a = p.w / p.h, h = a >= 1 ? Math.min(1, 1.55 / a) : 1.12, w = h * a, b = kind === 'neon' || kind === 'gold' ? 0.012 : 0.05, cap = caption ? 0.15 : kind === 'neon' || kind === 'gold' ? 0 : 0.03
  return { w: w + 2 * b, h: h + 2 * b + cap, b, cap, pw: w, ph: h }
}
// Soft and grey copies without canvas filters (Safari has none).
export function soft(img, w, h, dark = 0.5) {
  let c = null; for (const n of [96, 24, 10, 40, 160]) { const k = n / Math.max(w, h), d = Object.assign(document.createElement('canvas'), { width: Math.max(2, Math.round(w * k)), height: Math.max(2, Math.round(h * k)) }), g = pen(d); g.imageSmoothingQuality = 'high'; g.drawImage(c || img, 0, 0, d.width, d.height); c = d }
  const g = pen(c); g.fillStyle = `rgba(6,6,16,${dark})`; g.fillRect(0, 0, c.width, c.height); return c
}
export function gray(img, w, h) { const k = Math.min(1, (img.width || w) / w), c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }), g = pen(c); g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); return c }
function fit(g, text, max, size, f) { do { g.font = `700 ${size}px ${face(f)}`; if (g.measureText(text).width <= max) return size; size -= 2 } while (size > 16); return size }
// The canvas of a video clip: the print once, and a function that puts the current frame in its place.
export function clipPrint(p, kind, poster) {
  if (kind === 'raw') { const k = Math.min(1, 1600 / Math.max(p.w, p.h)), c = Object.assign(document.createElement('canvas'), { width: Math.round(p.w * k), height: Math.round(p.h * k) }), g = pen(c); return { c, put: img => { g.drawImage(img, 0, 0, c.width, c.height); if (p.bw) grayOver(g, 0, 0, c.width, c.height) } } }
  const c = paintPrint({ ...p, bw: false }, kind, poster, 1200), g = pen(c), W = c.width, H = c.height, s = printSize(p, kind); let x, y, w, h, over = null
  if (kind === 'film') { const top = H * 0.105, fh = H - 2 * top, fw = W - 2 * W * 0.018, k = p.w / p.h > fw / fh ? fw / p.w : fh / p.h; w = p.w * k; h = p.h * k; x = (W - w) / 2; y = (H - h) / 2; if (p.caption) { over = Object.assign(document.createElement('canvas'), { width: W, height: H }); filmWords(pen(over), p, W, H, top, fw) } }
  else { const px = 1200 / Math.max(s.w, s.h); x = y = s.b * px; w = s.pw * px; h = s.ph * px }
  return { c, put: img => { g.drawImage(img, x, y, w, h); if (p.bw) grayOver(g, x, y, w, h); if (over) g.drawImage(over, 0, 0) } }
}
const grayOver = (g, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(x, y, w, h); g.restore() }
function filmWords(g, p, W, H, top, fw) { const m = W * 0.018, gr = g.createLinearGradient(0, H - top - H * 0.24, 0, H - top); gr.addColorStop(0, 'rgba(10,6,3,0)'); gr.addColorStop(1, 'rgba(10,6,3,.82)'); g.fillStyle = gr; g.fillRect(m, H - top - H * 0.24, fw, H * 0.24); g.fillStyle = '#ffeccb'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, p.caption, fw * 0.9, H * 0.082, p.font); g.fillText(p.caption, W / 2, H - top - H * 0.068) }
export function paintPrint(p, kind, img, long = 1400) {
  if (p.bw) img = gray(img, p.w, p.h)
  if (kind === 'raw') { const k = Math.min(1, (long > 1000 ? 1920 : 300) / Math.max(p.w, p.h)), c = Object.assign(document.createElement('canvas'), { width: Math.round(p.w * k), height: Math.round(p.h * k) }); pen(c).drawImage(img, 0, 0, c.width, c.height); return c }
  const s = printSize(p, kind), px = long / Math.max(s.w, s.h), W = Math.round(s.w * px), H = Math.round(s.h * px)
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = pen(c)
  g.imageSmoothingQuality = 'high'
  if (kind === 'film') {
    g.fillStyle = '#17110d'; g.fillRect(0, 0, W, H)
    const top = H * 0.105, fh = H - 2 * top, m = W * 0.018, fw = W - 2 * m, r = p.w / p.h
    g.save(); g.beginPath(); g.roundRect(m, top, fw, fh, 14); g.clip()
    const k0 = Math.max(fw / p.w, fh / p.h) * 1.1; g.drawImage(soft(img, p.w, p.h, 0.45), W / 2 - p.w * k0 / 2, H / 2 - p.h * k0 / 2, p.w * k0, p.h * k0)
    const k = r > fw / fh ? fw / p.w : fh / p.h; g.drawImage(img, W / 2 - p.w * k / 2, H / 2 - p.h * k / 2, p.w * k, p.h * k)
    g.fillStyle = 'rgba(196,140,70,.13)'; g.fillRect(m, top, fw, fh)
    if (p.caption) filmWords(g, p, W, H, top, fw)
    g.restore(); g.fillStyle = '#f1dfc0'
    for (let i = 0; i < 12; i++) for (const y of [top * 0.25, H - top * 0.75]) { g.beginPath(); g.roundRect((i + 0.27) * W / 12, y, W / 12 * 0.46, top * 0.5, 6); g.fill() }
    return c
  }
  const b = s.b * px, ph = s.ph * px, pw = s.pw * px, gold = kind === 'gold', neon = kind === 'neon' || gold
  g.fillStyle = gold ? '#1c1008' : neon ? '#0d1230' : '#fffdf8'; g.fillRect(0, 0, W, H); g.drawImage(img, b, b, pw, ph)
  if (!neon) { g.strokeStyle = 'rgba(60,40,20,.16)'; g.lineWidth = 2; g.strokeRect(b, b, pw, ph) }
  if (p.caption) { g.fillStyle = neon ? '#ffe9b8' : '#2c3550'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, p.caption, W * 0.92, s.cap * px * 0.66, p.font); g.fillText(p.caption, W / 2, b + ph + (H - b - ph) / 2) }
  return c
}
export const decode = p => createImageBitmap(p.blob)

export const COLORS = [['#ffffff', 'White'], ['#ffe2a8', 'Gold'], ['#ffb3cf', 'Pink'], ['#a9e3ff', 'Blue'], ['#1d2440', 'Dark']]
// Words on the whole screen, as one transparent picture. scale = the screen's width / height.
export function paintWords(text, { font, color = '#ffffff', size = 'm', aspect = 16 / 9, strip = false, plain = false }) {
  const W = 1920, k = { s: 0.7, m: 1, l: 1.45 }[size] || 1, base = (strip ? 92 : 150) * k * (aspect < 1.2 ? 1.35 : 1), g0 = pen(document.createElement('canvas')); let px = base, lines
  const wrap = () => { g0.font = `700 ${px}px ${face(font)}`; lines = []; for (const row of text.split('\n')) { let cur = ''; for (const w of row.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (cur && g0.measureText(n).width > W * 0.84) { lines.push(cur); cur = w } else cur = n } lines.push(cur) } return Math.max(...lines.map(l => g0.measureText(l).width)) > W * 0.92 || lines.length * px * 1.25 > W / aspect * (strip ? 0.4 : 0.84) }
  while (wrap() && px > 30) px *= 0.92
  const lh = px * 1.25, H = Math.ceil(lines.length * lh + px * 0.8), c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = pen(c), dark = color === '#1d2440'
  g.font = g0.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = plain ? 'transparent' : dark ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.65)'; g.shadowBlur = px * 0.16; g.shadowOffsetY = px * 0.03; g.fillStyle = color
  lines.forEach((l, i) => g.fillText(l, W / 2, px * 0.4 + lh * (i + 0.5))); return c
}
// A photo that comes back from the browser's storage.
export async function revive(x) { const b = await createImageBitmap(x.blob), k = 320 / Math.max(x.w, x.h), c = Object.assign(document.createElement('canvas'), { width: Math.max(2, Math.round(x.w * k)), height: Math.max(2, Math.round(x.h * k)) }); pen(c).drawImage(b, 0, 0, c.width, c.height); b.close?.(); return { ...x, small: c, thumb: c.toDataURL('image/jpeg', 0.8) } }
// The day the photo was taken (written inside the file by the camera), or the date of the file.
export async function takenAt(file) { try { const s = new TextDecoder('latin1').decode(await file.slice(0, 131072).arrayBuffer()), m = s.match(/((?:19|20)\d\d):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/); if (m) { file.camera = true; return +new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) } } catch { /* no date inside */ } return file.lastModified || 0 }
