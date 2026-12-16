// Photo video engine (owner 16.12.2026): photos change on the music's beat over a designed background, with photo
// shapes, cut-paper letters, stickers and looping decorations. Everything is drawn on one canvas as a pure function
// of time, so the preview and the downloaded video are the same frames. Photos never leave the browser.
export const W = 1080, H = 1920

// ── looks ─────────────────────────────────────────────
export const BACKGROUNDS = ['solid', 'diagonal', 'split4', 'stripes', 'mosaic', 'emoji', 'letters']
export const SHAPES = ['full', 'rounded', 'circle', 'polaroid']
export const DECOR = ['none', 'hearts', 'ring', 'arrows', 'stars', 'film']
export const PALETTES = {
  candy: ['#ff8fab', '#ffd166', '#8ecae6', '#b8f2a6', '#cdb4db'],
  love: ['#ffe5ec', '#ffc2d1', '#ff8fab', '#fb6f92', '#fff0f3'],
  vintage: ['#f2e8cf', '#e9c46a', '#d4a373', '#a3b18a', '#bc6c25'],
  party: ['#3a0ca3', '#f72585', '#4cc9f0', '#ffbe0b', '#7209b7'],
  sea: ['#caf0f8', '#90e0ef', '#00b4d8', '#0077b6', '#f1faee'],
  mono: ['#ffffff', '#f1f1f1', '#d9d9d9', '#222222', '#888888'],
}
export const EMOJI = ['🎉', '🎂', '🎈', '💖', '⭐', '🌸', '🦋', '🌈', '🍭', '🎁', '✨', '🥳', '🌻', '🐣', '💐', '🎵']

// A small seeded random, so every frame (and every export) draws the same pattern.
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

function cover(ctx, img, x, y, w, h, zoom = 1, panX = 0, panY = 0, focus = { x: 0.5, y: 0.5 }) {
  const s = Math.max(w / img.width, h / img.height) * zoom
  const iw = img.width * s, ih = img.height * s
  const ox = x + (w - iw) * focus.x + panX * (iw - w) * 0.5, oy = y + (h - ih) * focus.y + panY * (ih - h) * 0.5
  ctx.drawImage(img, ox, oy, iw, ih)
}
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h) }

// ── backgrounds (drawn once per design into a cached canvas) ─────────────
const bgCache = new Map()
export function background(design) {
  const key = `${design.bg}|${design.palette}|${design.bgEmoji || ''}|${design.title || ''}`
  if (bgCache.has(key)) return bgCache.get(key)
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d'), P = PALETTES[design.palette] || PALETTES.candy, r = rnd(7)
  g.fillStyle = P[0]; g.fillRect(0, 0, W, H)
  if (design.bg === 'diagonal') { g.fillStyle = P[1]; g.beginPath(); g.moveTo(W, 0); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill() }
  if (design.bg === 'split4') [[0, 0, P[0]], [W / 2, 0, P[1]], [0, H / 2, P[2]], [W / 2, H / 2, P[3]]].forEach(([x, y, f]) => { g.fillStyle = f; g.fillRect(x, y, W / 2, H / 2) })
  if (design.bg === 'stripes') for (let i = 0; i < 10; i++) { g.fillStyle = P[i % P.length]; g.fillRect(0, i * H / 10, W, H / 10 + 1) }
  if (design.bg === 'mosaic') for (let y = 0; y < H; y += 60) for (let x = 0; x < W; x += 60) { g.fillStyle = P[Math.floor(r() * P.length)]; g.fillRect(x, y, 60, 60) }
  if (design.bg === 'emoji') {
    g.font = '76px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.55
    const set = design.bgEmoji ? [design.bgEmoji] : EMOJI
    for (let y = 70, row = 0; y < H + 80; y += 150, row++) for (let x = (row % 2) * 75; x < W + 80; x += 150) {
      g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.6); g.fillText(set[Math.floor(r() * set.length)], 0, 0); g.restore()
    }
    g.globalAlpha = 1
  }
  if (design.bg === 'letters') {
    const chars = (design.title || 'ABCDEFG').replace(/\s/g, '') || 'ABC'
    for (let y = 60, k = 0; y < H + 80; y += 140) for (let x = 50; x < W + 60; x += 130, k++) paperLetter(g, chars[k % chars.length], x, y, 64, P[(k + 1) % P.length], (r() - 0.5) * 0.5, 0.45)
  }
  bgCache.set(key, c); if (bgCache.size > 12) bgCache.delete(bgCache.keys().next().value)
  return c
}

// One cut-paper letter: a slightly uneven paper card with a soft shadow and the letter on it.
export function paperLetter(g, ch, x, y, size, color, rot = 0, alpha = 1) {
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot)
  const w = size * 1.05, h = size * 1.25
  g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = size * 0.12; g.shadowOffsetY = size * 0.06
  g.fillStyle = color; g.beginPath()
  g.moveTo(-w / 2, -h / 2 + 3); g.lineTo(w / 2 - 2, -h / 2); g.lineTo(w / 2, h / 2 - 4); g.lineTo(-w / 2 + 3, h / 2); g.closePath(); g.fill()
  g.shadowColor = 'transparent'
  g.fillStyle = luminance(color) > 0.6 ? '#1f2937' : '#ffffff'
  g.font = `900 ${size}px "Heebo", "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(ch, 0, size * 0.04)
  g.restore()
}
function luminance(hex) { const n = parseInt(hex.slice(1), 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) / 255 }

// A word laid out as paper letters, right-to-left for Hebrew. Returns its width so the editor can hit-test it.
export function paperWord(g, text, cx, cy, size, P, rtl) {
  const chars = [...text], step = size * 1.12, total = chars.length * step
  chars.forEach((ch, i) => {
    if (ch === ' ') return
    const k = rtl ? chars.length - 1 - i : i
    const x = cx - total / 2 + step * (k + 0.5)
    paperLetter(g, ch, x, cy + ((i % 2) ? -size * 0.06 : size * 0.06), size, P[(i + 1) % P.length], (((i * 37) % 9) - 4) * 0.025)
  })
  return total
}

// ── a photo in its shape ─────────────────────────────
function drawPhoto(g, img, shape, u, k, sepia) {
  const zoom = 1.04 + 0.08 * u, pan = (k % 2 ? 1 : -1) * (u - 0.5) * 0.3
  if (sepia) g.filter = 'sepia(.55) contrast(1.05) saturate(.9)'
  if (shape === 'full') { cover(g, img, 0, 0, W, H, zoom, pan, 0); g.filter = 'none'; return }
  g.save()
  if (shape === 'circle') {
    const R = W * 0.4, cx = W / 2, cy = H * 0.47
    g.beginPath(); g.arc(cx, cy, R + 14, 0, Math.PI * 2); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; g.fill(); g.shadowColor = 'transparent'
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip(); cover(g, img, cx - R, cy - R, R * 2, R * 2, zoom, pan, 0)
  } else if (shape === 'polaroid') {
    const w = W * 0.78, h = w * 1.18, rot = ((k % 3) - 1) * 0.06
    g.translate(W / 2, H * 0.47); g.rotate(rot)
    g.fillStyle = '#fffdf6'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 36; g.shadowOffsetY = 14; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent'
    const pw = w - 60, ph = pw
    g.beginPath(); g.rect(-pw / 2, -h / 2 + 30, pw, ph); g.clip(); cover(g, img, -pw / 2, -h / 2 + 30, pw, ph, zoom, pan, 0)
  } else {
    const w = W * 0.84, h = H * 0.62, x = (W - w) / 2, y = H * 0.47 - h / 2
    rr(g, x - 14, y - 14, w + 28, h + 28, 56); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; g.fill(); g.shadowColor = 'transparent'
    rr(g, x, y, w, h, 44); g.clip(); cover(g, img, x, y, w, h, zoom, pan, 0)
  }
  g.restore(); g.filter = 'none'
}

// ── looping decorations ──────────────────────────────
function decor(g, kind, t, beat, P) {
  const pulse = 1 + 0.18 * Math.exp(-((t % beat) / beat) * 6)
  g.save()
  if (kind === 'hearts') {
    g.font = '110px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    ;[[140, 260, 0], [W - 140, 330, 1], [170, H - 300, 2], [W - 170, H - 240, 3]].forEach(([x, y, i]) => {
      const s = i % 2 ? pulse : 2 - pulse * 0.9
      g.save(); g.translate(x, y + Math.sin(t * 2 + i) * 14); g.scale(s, s); g.fillText(['💖', '❤️', '💗', '💕'][i], 0, 0); g.restore()
    })
  }
  if (kind === 'ring') {
    g.translate(W / 2, H * 0.47); g.rotate(t * 0.6)
    g.lineWidth = 16; g.setLineDash([40, 30]); g.strokeStyle = P[3] || '#fff'
    g.beginPath(); g.arc(0, 0, W * 0.46, 0, Math.PI * 2); g.stroke()
    g.rotate(-t * 1.4); g.setLineDash([10, 26]); g.lineWidth = 10; g.strokeStyle = P[1] || '#fff'
    g.beginPath(); g.arc(0, 0, W * 0.49, 0, Math.PI * 2); g.stroke()
  }
  if (kind === 'arrows') {
    g.fillStyle = P[4] || '#fff'; g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    const d = Math.sin(t * 4) * 18
    g.fillText('➜', 120 + d, H * 0.47); g.save(); g.translate(W - 120 - d, H * 0.47); g.rotate(Math.PI); g.fillText('➜', 0, 0); g.restore()
    g.fillText('⬇', W / 2, 150 + Math.abs(d))
  }
  if (kind === 'stars') {
    const r = rnd(3)
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, ph = r() * 6, s = 0.5 + 0.5 * Math.sin(t * 3 + ph)
      g.globalAlpha = s; g.font = `${30 + r() * 40}px serif`; g.fillText('✨', x, y)
    }
  }
  if (kind === 'film') {
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7)
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,20,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H)
    const r = rnd(1 + Math.floor(t * 12))
    g.fillStyle = 'rgba(255,255,255,.18)'
    for (let i = 0; i < 40; i++) g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3)
    if (r() > 0.6) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(r() * W, 0, 3, H) }
    g.fillStyle = '#111'; for (let y = 0; y < H; y += 90) { g.fillRect(0, y, 34, 50); g.fillRect(W - 34, y, 34, 50) }
  }
  g.restore()
}

// ── one frame ────────────────────────────────────────
// design: { bg, palette, shape, decor, title, titleStyle, titleY, stickers:[{ch,x,y,s}], sepia, transition }
// photos: [ImageBitmap]; timing: { slide (seconds per photo), beat (seconds), dur }
export function drawFrame(g, t, design, photos, timing, opts = {}) {
  const P = PALETTES[design.palette] || PALETTES.candy
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'
  g.drawImage(background(design), 0, 0)
  const n = photos.length
  if (n) {
    const i = clamp(Math.floor(t / timing.slide), 0, n - 1), u = clamp((t - i * timing.slide) / timing.slide, 0, 1)
    const tr = Math.min(0.4, timing.slide * 0.35), inU = clamp((t - i * timing.slide) / tr, 0, 1)
    if (i > 0 && inU < 1) { drawPhoto(g, photos[i - 1], design.shape, 1, i - 1, design.sepia) }
    g.save()
    if (i > 0 && inU < 1) {
      const e = ease(inU)
      if (design.transition === 'slide') g.translate((1 - e) * W * (opts.rtl ? -1 : 1), 0)
      else if (design.transition === 'zoom') { g.globalAlpha = e; g.translate(W / 2, H / 2); g.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); g.translate(-W / 2, -H / 2) }
      else if (design.transition === 'pop') { const s = 0.4 + 0.6 * e + Math.sin(e * Math.PI) * 0.08; g.translate(W / 2, H * 0.47); g.scale(s, s); g.translate(-W / 2, -H * 0.47) }
      else g.globalAlpha = e
    }
    drawPhoto(g, photos[i], design.shape, u, i, design.sepia)
    g.restore()
  }
  if (design.decor && design.decor !== 'none') decor(g, design.decor, t, timing.beat, P)
  // stickers and the title, which the editor can drag
  g.textAlign = 'center'; g.textBaseline = 'middle'
  for (const s of design.stickers || []) { g.font = `${Math.round(140 * (s.s || 1))}px serif`; g.fillText(s.ch, s.x * W, s.y * H) }
  if (design.title) {
    const y = (design.titleY ?? 0.12) * H, size = Math.min(130, (W * 0.86) / Math.max(4, [...design.title].length * 1.12))
    if (design.titleStyle === 'plain') {
      g.font = `900 ${size * 1.1}px "Heebo", "Arial Black", sans-serif`; g.lineWidth = size * 0.16; g.strokeStyle = '#fff'
      g.strokeText(design.title, W / 2, y); g.fillStyle = P[3] === '#ffffff' ? '#222' : (P[3] || '#222'); g.fillText(design.title, W / 2, y)
    } else paperWord(g, design.title, W / 2, y, size, P, opts.rtl)
  }
  // captions of the narration (voice starts at VOICE_AT seconds): one line at a time, at the bottom
  const cap = (design.captions || []).find(c => t - VOICE_AT >= c.t0 && t - VOICE_AT <= c.t1 + 0.25)
  if (cap?.text) caption(g, cap.text, opts.rtl)
  // closing fade on the last half second
  if (timing.dur && t > timing.dur - 0.6) { g.globalAlpha = clamp((t - (timing.dur - 0.6)) / 0.6, 0, 1); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
  if (opts.watermark) watermark(g, opts.watermark)
}

export const VOICE_AT = 0.6
// A caption box near the bottom: wrapped to two lines at most, white on a soft dark box.
function caption(g, text, rtl) {
  g.save(); g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'
  const size = 58; g.font = `800 ${size}px "Heebo", "Arial", sans-serif`
  const words = text.split(/\s+/), lines = ['']
  for (const w of words) { const tryL = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (g.measureText(tryL).width > W * 0.84 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL }
  const show = lines.slice(-2), lh = size * 1.25, boxW = Math.min(W * 0.92, Math.max(...show.map(l => g.measureText(l).width)) + 60), boxH = show.length * lh + 36, y0 = H * 0.86 - boxH / 2
  g.fillStyle = 'rgba(15,15,25,.62)'; rr(g, (W - boxW) / 2, y0, boxW, boxH, 28); g.fill()
  g.fillStyle = '#fff'; show.forEach((l, i) => g.fillText(l, W / 2, y0 + 18 + lh * (i + 0.5)))
  g.restore()
}

// Captions for typed narration: the text split into sentences, timed by length over the voice's duration.
export function captionsFromText(text, dur) {
  const parts = text.split(/(?<=[.!?…])\s+|\n+/).map(x => x.trim()).filter(Boolean)
  const total = parts.reduce((n, p) => n + p.length, 0) || 1; let t = 0
  return parts.map(p => { const d = dur * p.length / total, c = { t0: t, t1: t + d, text: p }; t += d; return c })
}

// Live captions while recording, with the browser's own speech recognition (Chrome; free, no service of ours).
// Returns { stop() → captions } or null when the browser has none.
export function startCaptions(lang) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SR) return null
  const r = new SR(), t0 = performance.now(), caps = [], open = {}
  r.lang = lang; r.continuous = true; r.interimResults = true
  r.onresult = e => {
    const now = (performance.now() - t0) / 1000
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (open[i] == null) open[i] = Math.max(0, now - 0.8)
      if (e.results[i].isFinal) { const text = e.results[i][0].transcript.trim(); if (text) caps.push({ t0: open[i], t1: now, text }); open[i] = undefined; delete open[i] }
    }
  }
  let alive = true
  r.onend = () => { if (alive) try { r.start() } catch { /* already running */ } }
  try { r.start() } catch { return null }
  return { stop: () => new Promise(res => { alive = false; r.onend = () => res(caps); try { r.stop() } catch { res(caps) } setTimeout(() => res(caps), 1500) }) }
}

function watermark(g, text) {
  g.save(); g.globalAlpha = 0.28; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 4
  g.font = '900 64px "Heebo", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.translate(W / 2, H / 2); g.rotate(-0.5)
  for (let y = -H; y <= H; y += 260) { g.strokeText(text, 0, y); g.fillText(text, 0, y) }
  g.restore()
}

// Photos as bitmaps no bigger than needed (keeps phones fast).
export async function loadPhoto(blob) {
  const bmp = await createImageBitmap(blob)
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  if (s === 1) return bmp
  const c = new OffscreenCanvas(Math.round(bmp.width * s), Math.round(bmp.height * s))
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.()
  return c.transferToImageBitmap()
}

// Hit test for dragging: which sticker (or the title) is under a point (0..1 coordinates).
export function hitTest(design, x, y) {
  const list = design.stickers || []
  for (let i = list.length - 1; i >= 0; i--) { const s = list[i], r = 0.07 * (s.s || 1); if (Math.abs(s.x - x) < r && Math.abs(s.y - y) < r * W / H) return { kind: 'sticker', i } }
  if (design.title && Math.abs(y - (design.titleY ?? 0.12)) < 0.05) return { kind: 'title' }
  return null
}
