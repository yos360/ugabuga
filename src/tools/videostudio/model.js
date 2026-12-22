// Video studio: the project model. A project is plain JSON (media files are kept beside it by id), and a template is
// simply a ready project. Preview and export both call drawProject() of draw.js on this model, so they are the same frames.
//
// project = { v, name, format, scenes: [scene], layers: [layer] (shown over the whole video), music: { id|src, vol, duck }, voices: [{ src, at, vol }] }
// scene   = { id, dur, bg, media: null | { src, kind, in, out, speed, vol, fit, zoom, px, py, flip, filter }, trans: { type, dur }, layers }
// layer   = { id, type: text|icon|emoji|shape|graphic|media|effect, x, y (0..1), rot, op, t0, t1 (null = to the end), anim: { in, out, loop } , … }
// Sizes are pixels on a canvas whose short side is 1080, so a layer looks the same in every format.
export const FORMATS = {
  '9:16': { w: 1080, h: 1920, name: 'Vertical', hint: 'Reels, Shorts, TikTok' },
  '1:1': { w: 1080, h: 1080, name: 'Square', hint: 'Feed posts' },
  '4:5': { w: 1080, h: 1350, name: 'Portrait', hint: 'Feed posts' },
  '16:9': { w: 1920, h: 1080, name: 'Wide', hint: 'YouTube, screens' },
}
export const MAX_SECONDS = 600
let n = 0
export const uid = () => Date.now().toString(36).slice(-5) + (n++).toString(36) + Math.random().toString(36).slice(2, 5)

export const newLayer = l => ({ x: 0.5, y: 0.5, rot: 0, op: 1, t0: 0, t1: null, ...l, id: uid(), anim: { in: 'fade', out: 'none', loop: 'none', ...(l.anim || {}) } })
export const newScene = s => ({ dur: 4, bg: { type: 'solid', c: ['#ffffff'] }, media: null, ...s, id: uid(), trans: { type: 'fade', dur: 0.5, ...(s?.trans || {}) }, layers: (s?.layers || []).map(newLayer) })
export const newProject = p => ({ v: 1, name: 'My video', format: '9:16', music: { id: 'none', vol: 0.5, duck: true }, voices: [], ...p, scenes: (p?.scenes || [{}]).map(newScene), layers: (p?.layers || []).map(newLayer) })

export const mediaLen = m => (m.out - m.in) / (m.speed || 1)
export const sceneDur = s => s.media?.kind === 'video' ? Math.max(0.1, mediaLen(s.media)) : s.dur
export const totalDur = p => p.scenes.reduce((a, s) => a + sceneDur(s), 0)
export function sceneStarts(p) { let t = 0; return p.scenes.map(s => { const a = t; t += sceneDur(s); return a }) }
// Where is time t? → { i, scene, local, start }
export function at(p, t) {
  let start = 0
  for (let i = 0; i < p.scenes.length; i++) {
    const d = sceneDur(p.scenes[i])
    if (t < start + d || i === p.scenes.length - 1) return { i, scene: p.scenes[i], start, local: Math.min(d - 0.0001, Math.max(0, t - start)), dur: d }
    start += d
  }
}

// Split a scene at a local time. Layers stay with the part they are seen in.
export function splitScene(p, i, local) {
  const s = p.scenes[i], d = sceneDur(s)
  if (local < 0.15 || local > d - 0.15) return p
  const a = structuredClone(s), b = structuredClone(s)
  b.id = uid(); b.trans = { type: 'none', dur: 0 }
  if (s.media?.kind === 'video') { const cut = s.media.in + local * (s.media.speed || 1); a.media.out = cut; b.media.in = cut } else { a.dur = local; b.dur = d - local }
  a.layers = s.layers.filter(l => l.t0 < local).map(l => ({ ...structuredClone(l), t1: l.t1 != null && l.t1 < local ? l.t1 : null }))
  b.layers = s.layers.filter(l => l.t1 == null || l.t1 > local).map(l => ({ ...structuredClone(l), id: uid(), t0: Math.max(0, l.t0 - local), t1: l.t1 == null ? null : l.t1 - local, anim: l.t0 < local ? { ...l.anim, in: 'none' } : l.anim }))
  return { ...p, scenes: [...p.scenes.slice(0, i), a, b, ...p.scenes.slice(i + 1)] }
}

// Change the format: sizes scale with the height, positions spread out a little on a wide screen.
const FIT = { '9:16': 1, '4:5': 0.74, '1:1': 0.6, '16:9': 0.6 }
const SIZE = ['size', 'w', 'h', 'stroke']
export function reformat(p, format) {
  if (p.format === format) return p
  const f = FIT[format] / FIT[p.format], W0 = FORMATS[p.format].w, W1 = FORMATS[format].w
  const sx = Math.min(1, f * W0 / W1 * (format === '16:9' ? 1.35 : 1) / (p.format === '16:9' ? 1.35 : 1))
  const fix = l => {
    if (l.type === 'effect' || l.full) return l
    const o = { ...l, x: W0 === W1 ? l.x : 0.5 + (l.x - 0.5) * (W1 > W0 ? sx : 1 / Math.max(0.4, FIT[p.format] / FIT[format] * W1 / W0 * 1.35)) }
    for (const k of SIZE) if (typeof l[k] === 'number') o[k] = Math.round(l[k] * f * 100) / 100
    if (l.type === 'text' && format === '16:9') o.w = Math.round(l.w * f * 1.3)
    return o
  }
  return { ...p, format, scenes: p.scenes.map(s => ({ ...s, layers: s.layers.map(fix) })), layers: p.layers.map(fix) }
}

// Scenes with the silent parts of a talking video cut out (loudness only, no AI). keep = [[from, to]] in source seconds.
export function keepParts(p, i, keep) {
  const s = p.scenes[i]
  const parts = keep.map(([a, b], k) => ({ ...structuredClone(s), id: uid(), trans: k ? { type: 'none', dur: 0 } : s.trans, media: { ...s.media, in: a, out: b }, layers: k ? [] : s.layers }))
  return parts.length ? { ...p, scenes: [...p.scenes.slice(0, i), ...parts, ...p.scenes.slice(i + 1)] } : p
}
export function loudParts(samples, rate, from, to, { gap = 0.55, pad = 0.12 } = {}) {
  const win = Math.round(rate * 0.03), lv = []
  for (let i = 0; i + win <= samples.length; i += win) { let e = 0; for (let k = i; k < i + win; k++) e += samples[k] * samples[k]; lv.push(Math.sqrt(e / win)) }
  if (!lv.length) return [[from, to]]
  const sorted = [...lv].sort((a, b) => a - b), floor = sorted[Math.floor(lv.length * 0.1)], top = sorted[Math.floor(lv.length * 0.95)]
  if (top < 0.004) return [[from, to]]
  const th = Math.max(floor * 1.8, top * 0.09), out = []
  lv.forEach((v, i) => { if (v < th) return; const a = i * 0.03, b = a + 0.03, last = out[out.length - 1]; if (last && a - last[1] < gap) last[1] = b; else out.push([a, b]) })
  return out.filter(([a, b]) => b - a > 0.15).map(([a, b]) => [Math.max(from, from + a - pad), Math.min(to, from + b + pad)])
}
