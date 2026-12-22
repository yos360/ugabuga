// Video studio renderer: drawProject(g, project, t, env) paints the exact frame at time t. The preview and the exported
// file both use it. env = { media(key, src) → something drawable or null, icons: { name: path }, watermark, rtl }.
import { FORMATS, at, sceneDur, totalDur } from './model.js'
import { SITE } from './site.js'
import { SHAPES, GRAPHICS, EFFECTS, drawLine, drawBackground, ease, back, clamp } from './graphics.js'

export const FONTS = [
  ['Rubik', 'Bold & modern', 800], ['Fredoka Variable', 'Round & fun', 700], ['Nunito Variable', 'Clean', 800], ['Karantina', 'Tall poster', 700], ['Amatic SC', 'Handwritten', 700], ['Secular One', 'Strong', 400], ['Suez One', 'Classic heavy', 400],
  ['Anton', 'Headline', 400], ['Bebas Neue', 'Tall caps', 400], ['Bangers', 'Comic', 400], ['Righteous', 'Retro', 400], ['Lobster', 'Sign script', 400], ['Pacifico', 'Brush script', 400], ['Dancing Script', 'Wedding script', 700], ['Caveat', 'Pen note', 700], ['Permanent Marker', 'Marker pen', 400],
  ['Playfair Display', 'Magazine serif', 700], ['Abril Fatface', 'Heavy serif', 400], ['Special Elite', 'Typewriter', 400], ['Varela Round', 'Soft', 400], ['Assistant', 'Simple', 700], ['Frank Ruhl Libre', 'Elegant serif', 700], ['David Libre', 'Book serif', 700], ['Bellefair', 'Thin & fancy', 400],
].filter(f => !SITE.hideFonts.includes(f[0]))
export const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
const fontOf = l => `${l.italic ? 'italic ' : ''}${l.weight || 700} ${l.size}px "${l.font || 'Rubik'}", Rubik, "Nunito Variable", Arial, sans-serif, ${EMOJI_FONT}`
export const ANIM_IN = { none: 'None', fade: 'Fade', up: 'Slide up', down: 'Slide down', left: 'From the right', right: 'From the left', pop: 'Pop', zoom: 'Zoom out', drop: 'Drop & bounce', spin: 'Spin in', wipe: 'Wipe', flip: 'Flip', type: 'Typewriter', words: 'Word by word', letters: 'Letter wave' }
export const ANIM_OUT = { none: 'None', fade: 'Fade', up: 'Slide up', down: 'Slide down', left: 'To the left', right: 'To the right', pop: 'Shrink', zoom: 'Zoom in', spin: 'Spin out' }
export const ANIM_LOOP = { none: 'None', pulse: 'Pulse', float: 'Float', swing: 'Swing', wiggle: 'Wiggle', spin: 'Spin', bounce: 'Bounce', shake: 'Shake', blink: 'Blink' }
export const TRANSITIONS = { none: 'Cut', fade: 'Fade', black: 'Through black', white: 'Flash', slide: 'Slide left', slideup: 'Slide up', push: 'Push', cover: 'Cover', wipe: 'Wipe', circle: 'Circle', zoom: 'Zoom', spin: 'Spin', blinds: 'Blinds', blocks: 'Blocks', diagonal: 'Diagonal', doors: 'Doors' }
export const TEXT_STYLES = { plain: 'Plain', shadow: 'Shadow', outline: 'Outline', box: 'Box', boxes: 'Box per line', highlight: 'Marker', neon: 'Neon', pop3d: '3D', hollow: 'Hollow', karaoke: 'Karaoke' }
export const FILTERS = {
  none: ['Original', ''], bright: ['Bright', 'brightness(1.12) contrast(1.05) saturate(1.1)'], vivid: ['Vivid', 'saturate(1.55) contrast(1.08)'], warm: ['Warm', 'saturate(1.15) brightness(1.03)', '#ff8c0026'], cool: ['Cool', 'saturate(1.02)', '#0077ff22'], bw: ['Black & white', 'grayscale(1) contrast(1.1)'],
  noir: ['Dramatic B&W', 'grayscale(1) contrast(1.55) brightness(.92)'], sepia: ['Old photo', 'sepia(.75) contrast(.95)'], fade: ['Faded', 'contrast(.82) brightness(1.1) saturate(.8)', '#ffffff14'], film: ['Film', 'contrast(1.1) saturate(.85)', '#1b3a4b22'], sunset: ['Sunset', 'saturate(1.25) contrast(1.05)', '#ff4d0030'], dream: ['Dreamy', 'brightness(1.1) saturate(.9) blur(1.2px)', '#ff8fab22'], night: ['Night', 'brightness(.65) saturate(.8)', '#00184a40'], dark: ['Darker', 'brightness(.6)', '#00000030'], blur: ['Blurred', 'blur(18px) brightness(.95)'],
}
const size = m => [m?.displayWidth || m?.videoWidth || m?.width || 1, m?.displayHeight || m?.videoHeight || m?.height || 1]

function drawMedia(g, img, x, y, w, h, o = {}) {
  const [iw, ih] = size(img), f = FILTERS[o.filter] || FILTERS.none
  const s = (o.fit === 'contain' ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih)) * (o.zoom || 1), dw = iw * s, dh = ih * s
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  if (f[1]) g.filter = f[1]
  g.translate(x + w / 2 + (o.px || 0) * Math.max(0, Math.abs(dw - w)) / 2, y + h / 2 + (o.py || 0) * Math.max(0, Math.abs(dh - h)) / 2)
  if (o.flip) g.scale(-1, 1)
  g.drawImage(img, -dw / 2, -dh / 2, dw, dh); g.restore()
  if (f[2]) { g.fillStyle = f[2]; g.fillRect(x, y, w, h) }
}
// An empty photo/video place in a template
const missing = (g, x, y, w, h) => {
  const q = g.createLinearGradient(x, y, x + w, y + h), k = Math.min(w, h) * 0.2, cx = x + w / 2, cy = y + h / 2; q.addColorStop(0, '#b8c4d6'); q.addColorStop(1, '#8492ab'); g.fillStyle = q; g.fillRect(x, y, w, h)
  g.fillStyle = '#ffffffd9'; g.beginPath(); g.roundRect(cx - k * 0.7, cy - k * 0.75, k * 1.4, k * 1.05, k * 0.14); g.fill(); g.fillStyle = '#8492ab'; g.beginPath(); g.arc(cx + k * 0.36, cy - k * 0.45, k * 0.12, 0, 7); g.moveTo(cx - k * 0.58, cy + k * 0.18); g.lineTo(cx - k * 0.2, cy - k * 0.36); g.lineTo(cx + k * 0.1, cy); g.lineTo(cx + k * 0.24, cy - k * 0.14); g.lineTo(cx + k * 0.58, cy + k * 0.18); g.fill()
  g.fillStyle = '#ffffff'; g.font = `700 ${k * 0.27}px Rubik, "Nunito Variable", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(missingText.t, cx, cy + k * 0.62)
}
export const missingText = { t: 'Your photo or video' }

// ── text ─────────────
export function wrapText(g, l) {
  g.font = fontOf(l); const out = []
  for (const para of String(l.text ?? '').split('\n')) {
    let cur = ''
    for (const w of para.split(' ')) { const n = cur ? cur + ' ' + w : w; if (cur && g.measureText(n).width > l.w) { out.push(cur); cur = w } else cur = n }
    out.push(cur)
  }
  return out
}
const upper = l => (l.caps ? { ...l, text: String(l.text).toUpperCase() } : l)
export function textBox(g, l0) { const l = upper(l0), rows = wrapText(g, l); return [Math.max(40, ...rows.map(r => g.measureText(r).width)), rows.length * l.size * (l.lh || 1.15), rows] }

function drawText(g, l0, t, life, env) {
  const l = upper(l0), [bw, bh, rows] = textBox(g, l), lh = l.size * (l.lh || 1.15), st = l.style || 'plain', al = l.align || 'center', pad = l.size * 0.32, c2 = l.color2 || '#000000'
  g.font = fontOf(l); g.textBaseline = 'middle'; g.direction = env.rtl || /[\u0590-\u08ff]/.test(l.text) ? 'rtl' : 'ltr'; g.lineJoin = 'round'
  const W = al === 'center' ? bw : l.w, left = -W / 2, xs = r => { const w = g.measureText(r).width; return al === 'center' ? -w / 2 : al === 'left' ? left : left + W - w }
  if (st === 'box') { g.fillStyle = c2; g.beginPath(); g.roundRect(-W / 2 - pad * 1.2, -bh / 2 - pad * 0.7, W + pad * 2.4, bh + pad * 1.4, l.size * (l.radius ?? 0.28)); g.fill() }
  if (st === 'boxes') rows.forEach((r, i) => { if (!r) return; const w = g.measureText(r).width; g.fillStyle = c2; g.beginPath(); g.roundRect(xs(r) - pad * 0.8, -bh / 2 + i * lh - lh * 0.02, w + pad * 1.6, lh * 1.04, l.size * 0.16); g.fill() })
  if (st === 'highlight') rows.forEach((r, i) => { if (!r) return; const w = g.measureText(r).width, u = ease((t - 0.25 - i * 0.18) / 0.5); g.fillStyle = c2; g.fillRect(xs(r) - pad * 0.3, -bh / 2 + i * lh + lh * 0.44, (w + pad * 0.6) * u, lh * 0.42) })
  // which part is shown (typewriter / word by word), and karaoke timing
  const an = l.anim?.in, total = rows.join(' ').length || 1
  const shown = an === 'type' ? Math.floor(t / Math.min(0.06, (life * 0.6) / total)) : Infinity
  const words = rows.join(' ').split(/\s+/).filter(Boolean).length || 1, wStep = Math.min(0.28, (life * 0.6) / words)
  const kara = st === 'karaoke', kLens = kara ? rows.join(' ').split(/\s+/).filter(Boolean).map(w => w.length + 2) : [], kTot = kLens.reduce((a, b) => a + b, 0) || 1, kLife = Math.max(0.3, life - 0.15)
  let ci = 0, wi = 0, acc = 0
  rows.forEach((row, ri) => {
    const y = -bh / 2 + lh * (ri + 0.5) + l.size * 0.04
    const paint = (s, x, col) => {
      if (st === 'shadow') { g.save(); g.shadowColor = c2 + (c2.length === 7 ? 'b0' : ''); g.shadowBlur = l.size * 0.22; g.shadowOffsetY = l.size * 0.06; g.fillStyle = col; g.fillText(s, x, y); g.restore() } else if (st === 'outline' || kara) { g.strokeStyle = c2; g.lineWidth = l.size * (kara ? 0.2 : 0.16); g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y) } else if (st === 'hollow') { g.strokeStyle = col; g.lineWidth = Math.max(3, l.size * 0.045); g.strokeText(s, x, y) } else if (st === 'pop3d') { g.fillStyle = c2; for (let k = 8; k > 0; k--) g.fillText(s, x + k * l.size * 0.011, y + k * l.size * 0.011); g.fillStyle = col; g.fillText(s, x, y) } else if (st === 'neon') { g.save(); g.shadowColor = c2; g.fillStyle = col; for (const b of [0.6, 0.3, 0.12]) { g.shadowBlur = l.size * b; g.fillText(s, x, y) } g.restore() } else { g.fillStyle = col; g.fillText(s, x, y) }
    }
    const byWord = an === 'words' || an === 'letters' || kara, rtl = g.direction === 'rtl'
    if (!byWord) { const s = shown === Infinity ? row : [...row].slice(0, Math.max(0, shown - ci)).join(''); ci += row.length + 1; if (s) { g.textAlign = 'left'; const x = rtl && shown !== Infinity ? xs(row) + g.measureText(row).width - g.measureText(s).width : xs(row); const d = g.direction; g.direction = d; g.textAlign = 'left'; paint(s, x, l.color) } return }
    g.textAlign = 'left'
    let x = rtl ? xs(row) + g.measureText(row).width : xs(row)
    for (const w of row.split(' ')) {
      const ww = g.measureText(w).width, sp = g.measureText(' ').width, X = rtl ? x - ww : x
      if (w) {
        let col = l.color, sc = 1, a = 1, dy = 0
        if (kara) { const s0 = acc / kTot * kLife, s1 = (acc + kLens[wi]) / kTot * kLife; if (t >= s0) col = l.hi || '#ffe600'; if (t >= s0 && t < s1) sc = 1 + 0.12 * Math.sin(clamp((t - s0) / 0.25) * Math.PI); acc += kLens[wi] }
        if (an === 'words') { const u = (t - wi * wStep) / 0.28; a = clamp(u * 2); sc *= u < 1 ? 0.4 + 0.6 * back(u) : 1 }
        if (an === 'letters' && !kara) { let lx = X; for (const chr of rtl ? [w] : [...w]) { const u = clamp((t - ci * Math.min(0.035, life * 0.5 / total)) / 0.35), q = g.measureText(chr).width; g.save(); g.globalAlpha *= u; g.translate(0, (1 - back(u)) * l.size * 0.6); paint(chr, lx, col); g.restore(); lx += q; ci++ } } else if (a > 0) { g.save(); g.globalAlpha *= a; g.translate(X + ww / 2, y + dy); g.scale(sc, sc); g.translate(-X - ww / 2, -y); paint(w, X, col); g.restore() }
        wi++
      }
      x += (rtl ? -1 : 1) * (ww + sp)
    }
  })
}

// ── one layer ─────────────
export function layerSize(g, l) {
  if (l.type === 'text') { const [w, h] = textBox(g, l), p = l.style === 'box' ? l.size * 0.4 : 0; return [(l.align && l.align !== 'center' ? l.w : w) + p * 2, h + p] }
  if (l.type === 'icon' || l.type === 'emoji') return [l.size, l.size]
  return [l.w || 300, l.h || 300]
}
const paths = new Map()
const iconPath = d => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p }
function body(g, l, t, life, env, x) {
  if (l.type === 'text') return drawText(g, l, t, life, env)
  if (l.type === 'emoji') { g.font = `${l.size * 0.86}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(l.ch, 0, l.size * 0.05); return }
  if (l.type === 'icon') {
    const d = env.icons?.[l.icon]; if (l.badge && l.badge !== 'none') { (SHAPES[l.badge] || SHAPES.circle)(g, l.size, l.size); g.fillStyle = l.color2 || '#ffffff'; g.fill() }
    if (!d) return
    const s = (l.badge && l.badge !== 'none' ? 0.56 : 0.92) * l.size / 24; g.scale(s, s); g.translate(-12, -12); g.lineCap = g.lineJoin = 'round'; g.lineWidth = l.stroke || 2; g.strokeStyle = l.color
    const p = iconPath(d); if (l.solid) { g.globalAlpha *= 1; g.fillStyle = l.color + '55'; g.fill(p) } g.stroke(p); return
  }
  if (l.type === 'shape') {
    if (l.line) return drawLine(g, l.line, l.w, l.h, l.stroke || 14, l.color, l.anim?.in === 'none' ? 1 : t / 0.7)
    ;(SHAPES[l.shape] || SHAPES.rect)(g, l.w, l.h)
    if (l.color2 && l.gradient) { const q = g.createLinearGradient(-l.w / 2, -l.h / 2, l.w / 2, l.h / 2); q.addColorStop(0, l.color); q.addColorStop(1, l.color2); g.fillStyle = q } else g.fillStyle = l.color
    if (l.hollow) { g.lineWidth = l.stroke || 14; g.lineJoin = 'round'; g.strokeStyle = l.color; g.stroke() } else if (l.shadow) { g.save(); g.shadowColor = '#00000055'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fill('evenodd'); g.restore() } else g.fill(['ring', 'frame'].includes(l.shape) ? 'evenodd' : 'nonzero')
    return
  }
  if (l.type === 'graphic') { const d = GRAPHICS[l.graphic]; if (l.flipX) g.scale(-1, 1); if (d) d[5](g, l.w, l.h, l.c || d[4], t, l, x); return }
  if (l.type === 'media') {
    const img = l.src ? env.media(l.id, l.src) : null, mask = SHAPES[l.mask || 'rounded'] || SHAPES.rounded
    if (l.border) { g.save(); if (l.shadow !== false) { g.shadowColor = '#00000055'; g.shadowBlur = 36; g.shadowOffsetY = 12 } mask(g, l.w + l.border * 2, l.h + l.border * 2); g.fillStyle = l.borderColor || '#ffffff'; g.fill(); g.restore() }
    g.save(); mask(g, l.w, l.h); g.clip(); if (img) drawMedia(g, img, -l.w / 2, -l.h / 2, l.w, l.h, l); else missing(g, -l.w / 2, -l.h / 2, l.w, l.h); g.restore()
  }
}
const IN = 0.55, OUT = 0.4
function drawLayer(g, l, t, dur, W, H, env, x) {
  const end = l.t1 == null ? dur : Math.min(l.t1, dur), start = Math.min(l.t0 || 0, Math.max(0, dur - 0.1))
  if (l.hidden || t < start || t > end + 1e-4) return
  const lt = t - start, life = end - start, a = l.anim || {}
  g.save(); g.globalAlpha *= l.op ?? 1
  if (l.type === 'effect') { const e = EFFECTS[l.effect]; if (e) e[2](g, W, H, lt, l.c || e[1], l.density ?? 0.7, l); g.restore(); return }
  let dx = 0, dy = 0, sc = 1, sx = 1, rot = 0, al = 1, clip = 1
  const L = l.full ? { ...l, w: l.fw * W, h: l.fh * H } : l
  const go = (k, u, out) => { // u: 0 hidden → 1 in place
    const e = ease(u), q = 1 - e
    if (k === 'fade') al *= e
    if (k === 'up') { dy += q * H * (out ? -0.12 : 0.12); al *= e } if (k === 'down') { dy += q * H * (out ? 0.12 : -0.12); al *= e }
    if (k === 'left') { dx += q * W * (out ? -0.6 : 0.6); al *= clamp(u * 3) } if (k === 'right') { dx += q * W * (out ? 0.6 : -0.6); al *= clamp(u * 3) }
    if (k === 'pop') { sc *= Math.max(0.001, out ? e : back(u)); al *= clamp(u * 4) } if (k === 'zoom') { sc *= 1 + q * 0.9; al *= e }
    if (k === 'drop') { const b = u < 0.6 ? 1 - (u / 0.6) ** 2 : u < 0.85 ? 0.09 * Math.sin((u - 0.6) / 0.25 * Math.PI) : 0; dy -= b * H * 0.5; al *= clamp(u * 5) }
    if (k === 'spin') { rot += q * -3.2; sc *= Math.max(0.001, e); al *= e } if (k === 'wipe') clip = Math.min(clip, e) ; if (k === 'flip') sx *= Math.max(0.001, Math.sin(clamp(u) * Math.PI / 2))
  }
  const inD = Math.min(IN * (a.in === 'drop' ? 1.5 : 1), life / 2), outD = Math.min(OUT, life / 2)
  if (a.in && a.in !== 'none' && lt < inD) go(a.in, lt / inD, false)
  if (a.out && a.out !== 'none' && life - lt < outD) go(a.out, (life - lt) / outD, true)
  switch (a.loop) {
    case 'pulse': sc *= 1 + 0.06 * Math.sin(lt * 5); break; case 'float': dy += Math.sin(lt * 2) * 16; break; case 'swing': rot += Math.sin(lt * 2.4) * 0.12; break
    case 'wiggle': rot += Math.sin(lt * 9) * 0.05; break; case 'spin': rot += lt * 1.4; break; case 'bounce': dy -= Math.abs(Math.sin(lt * 3.6)) * 44; break
    case 'shake': dx += Math.sin(lt * 34) * 7 * (lt % 1.4 < 0.5 ? 1 : 0); break; case 'blink': al *= lt % 1 < 0.62 ? 1 : 0.15; break
  }
  g.globalAlpha *= clamp(al)
  g.translate(l.x * W + dx, l.y * H + dy); g.rotate(((l.rot || 0) * Math.PI) / 180 + rot); g.scale(sc * sx, sc)
  if (clip < 1) { const [w, h] = layerSize(g, L); g.beginPath(); g.rect(-w / 2 - 20, -h, (w + 40) * clip, h * 2); g.clip() }
  body(g, L, lt, life, env, x); g.restore()
}

function drawScene(g, p, i, local, W, H, env, time, total) {
  const s = p.scenes[i], d = sceneDur(s)
  g.save(); drawBackground(g, W, H, s.bg, local)
  if (s.media) {
    const img = env.media(s.id, s.media.src), k = s.media.kind === 'image' ? { zoomin: 1 + 0.14 * local / d, zoomout: 1.14 - 0.14 * local / d }[s.media.move] || 1 : 1
    const pan = s.media.kind === 'image' && s.media.move === 'pan' ? { zoom: (s.media.zoom || 1) * 1.16, px: -1 + 2 * local / d } : { zoom: (s.media.zoom || 1) * k }
    if (img) { if (s.media.fit === 'contain' && s.media.blurbg !== false) { drawMedia(g, img, 0, 0, W, H, { filter: 'blur', zoom: 1.15 }) } drawMedia(g, img, 0, 0, W, H, { ...s.media, ...pan }) } else missing(g, 0, 0, W, H)
  }
  const x = { time, total, dur: d }
  for (const l of s.layers) drawLayer(g, l, local, d, W, H, env, x)
  g.restore()
}

const buf = new WeakMap()
function scratch(g, W, H) { let c = buf.get(g); if (!c) buf.set(g, c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H } const o = c.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); return [c, o] }
// The previous scene stays frozen on its last frame while the new one comes in, so nothing is cut from either clip.
export const transLen = (p, i) => { const tr = p.scenes[i]?.trans; return i && tr && tr.type !== 'none' ? Math.min(tr.dur ?? 0.5, sceneDur(p.scenes[i]) * 0.5) : 0 }

export function drawProject(g, p, t, env) {
  const { w: W, h: H } = FORMATS[p.format], total = totalDur(p), n = at(p, t); if (!n) return
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip()
  const T = transLen(p, n.i)
  if (T && n.local < T) {
    const u = n.local / T, e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, prev = o => drawScene(o, p, n.i - 1, sceneDur(p.scenes[n.i - 1]) - 0.0005, W, H, env, t, total), next = o => drawScene(o, p, n.i, n.local, W, H, env, t, total)
    const type = n.scene.trans.type, [c, o] = scratch(g, W, H)
    if (type === 'black' || type === 'white') { (u < 0.5 ? prev : next)(g); g.globalAlpha = 1 - Math.abs(u - 0.5) * 2; g.fillStyle = type === 'black' ? '#000' : '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1 } else {
      if (type === 'push' || type === 'slide') { g.save(); g.translate(type === 'push' ? -W * e : -W * 0.3 * e, 0); prev(g); g.restore() } else if (type === 'zoom') { g.save(); g.translate(W / 2, H / 2); g.scale(1 + e * 0.6, 1 + e * 0.6); g.translate(-W / 2, -H / 2); prev(g); g.restore() } else prev(g)
      next(o); g.save()
      if (type === 'fade') g.globalAlpha = e
      if (type === 'zoom') { g.globalAlpha = e }
      if (type === 'slide' || type === 'push') g.translate(W * (1 - e), 0)
      if (type === 'slideup' || type === 'cover') g.translate(0, H * (1 - e) * (type === 'cover' ? -1 : 1))
      if (type === 'spin') { g.globalAlpha = clamp(u * 3); g.translate(W / 2, H / 2); g.rotate((1 - e) * 1.6); g.scale(Math.max(0.01, e), Math.max(0.01, e)); g.translate(-W / 2, -H / 2) }
      g.beginPath()
      if (type === 'wipe') g.rect(0, 0, W * e, H); else if (type === 'circle') g.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * e, 0, 7); else if (type === 'blinds') for (let k = 0; k < 10; k++) g.rect(0, k * H / 10, W, H / 10 * e + 0.5); else if (type === 'diagonal') { const q = (W + H) * e; g.moveTo(0, 0); g.lineTo(q, 0); g.lineTo(q - H, H); g.lineTo(0, H); g.closePath() } else if (type === 'doors') g.rect(W / 2 * (1 - e), 0, W * e, H); else if (type === 'blocks') { const N = 8, M = Math.round(N * H / W); for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) if ((((x * 7 + y * 13) % 17) / 17) < e * 1.05) g.rect(x * W / N, y * H / M, W / N + 1, H / M + 1) } else g.rect(0, 0, W, H)
      g.clip(); g.drawImage(c, 0, 0, W, H); g.restore()
    }
  } else drawScene(g, p, n.i, n.local, W, H, env, t, total)
  for (const l of p.layers) drawLayer(g, l, t, total, W, H, env, { time: t, total, dur: total })
  if (env.watermark) {
    g.save(); g.globalAlpha = 0.3; g.translate(W / 2, H / 2); g.rotate(-0.42); g.font = `800 ${Math.min(W, H) * 0.062}px Rubik, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = '#00000066'; g.lineWidth = 3
    for (let y = -2; y <= 2; y++) { g.strokeText(env.watermark, 0, y * H * 0.22); g.fillText(env.watermark, 0, y * H * 0.22) } g.restore()
  }
  g.restore()
}
// Media frames the picture needs at time t: [{ key, src, kind, time, scene }]
export function needs(p, t) {
  const n = at(p, t), out = []; if (!n) return out
  const add = (i, local, still) => {
    const s = p.scenes[i], m = s.media
    if (m) out.push({ key: s.id, src: m.src, kind: m.kind, time: m.kind === 'video' ? Math.min(m.out - 0.01, m.in + local * (m.speed || 1)) : 0, speed: m.speed || 1, scene: i, still })
    for (const l of s.layers) if (l.type === 'media' && l.src) out.push({ key: l.id, src: l.src, kind: l.kind, time: l.kind === 'video' ? Math.min((l.out || 1e9) - 0.01, (l.in || 0) + Math.max(0, local - l.t0)) : 0, speed: 1, scene: i, still })
  }
  if (n.i && n.local < transLen(p, n.i)) add(n.i - 1, sceneDur(p.scenes[n.i - 1]) - 0.02, true)
  add(n.i, n.local)
  for (const l of p.layers) if (l.type === 'media' && l.src) out.push({ key: l.id, src: l.src, kind: l.kind, time: l.kind === 'video' ? Math.min((l.out || 1e9) - 0.01, (l.in || 0) + Math.max(0, t - l.t0)) : 0, speed: 1, scene: -1 })
  return out
}
