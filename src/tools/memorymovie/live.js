// Living photos: the people are lifted off the background (on this device, MediaPipe selfie segmentation, Apache 2.0), so the camera can move
// between them, the background can go soft like in a film, and words can stand behind the people.
import * as THREE from 'three'
import { rnd, clamp, ease, lerp, cnv, tex, basic, hdr, quad, written } from './look.js'
import { paintWords, soft } from './prints.js'

const DIR = '/tools/movie/seg/'
let net, queue = Promise.resolve(); const cuts = new WeakMap()
const load = () => net ||= (async () => {
  if (!globalThis.SelfieSegmentation) await new Promise((ok, no) => { const s = Object.assign(document.createElement('script'), { src: DIR + 'selfie_segmentation.js', onload: ok, onerror: no }); document.head.append(s) })
  const s = new globalThis.SelfieSegmentation({ locateFile: f => DIR + f }); s.setOptions({ modelSelection: 0 }); let give; s.onResults(r => give?.(r.segmentationMask)); await s.initialize()
  return img => new Promise((ok, no) => { give = m => { const c = cnv(256, 256, g => g.drawImage(m, 0, 0, 256, 256)); ok(c) }; s.send({ image: img }).catch(no) })
})().catch(e => { net = null; throw e })
const box = (a, W, H, r) => { const n = W * H, o = new Float32Array(n), q = new Float32Array(n); for (let y = 0; y < H; y++) { let s = 0, k = 0; for (let x = -r; x < W; x++) { if (x + r < W) { s += a[y * W + x + r]; k++ } if (x - r - 1 >= 0) { s -= a[y * W + x - r - 1]; k-- } if (x >= 0) q[y * W + x] = s / k } } for (let x = 0; x < W; x++) { let s = 0, k = 0; for (let y = -r; y < H; y++) { if (y + r < H) { s += q[(y + r) * W + x]; k++ } if (y - r - 1 >= 0) { s -= q[(y - r - 1) * W + x]; k-- } if (y >= 0) o[y * W + x] = s / k } } return o }
async function cut(p) {
  const find = await load(), img = await createImageBitmap(p.blob), k = 512 / Math.max(p.w, p.h), W = Math.round(p.w * k), H = Math.round(p.h * k), n = W * H, src = cnv(W, H, g => { g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H) }); img.close?.()
  const small = await find(src), M = cnv(W, H, g => g.drawImage(small, 0, 0, W, H)).getContext('2d').getImageData(0, 0, W, H).data, I = src.getContext('2d').getImageData(0, 0, W, H).data
  // the rough mask takes the edges of the picture itself (guided filter)
  const a = new Float32Array(n), L = new Float32Array(n), mul = (x, y) => x.map((v, i) => v * y[i]); for (let i = 0; i < n; i++) { a[i] = M[i * 4 + 3] / 255; L[i] = (I[i * 4] * 0.3 + I[i * 4 + 1] * 0.59 + I[i * 4 + 2] * 0.11) / 255 }
  const r = 8, mI = box(L, W, H, r), mP = box(a, W, H, r), cI = box(mul(L, L), W, H, r), cP = box(mul(L, a), W, H, r), A = new Float32Array(n), B = new Float32Array(n); for (let i = 0; i < n; i++) { A[i] = (cP[i] - mI[i] * mP[i]) / (cI[i] - mI[i] * mI[i] + 1e-3); B[i] = mP[i] - A[i] * mI[i] }
  const A2 = box(A, W, H, r), B2 = box(B, W, H, r), m = new Float32Array(n), row = new Float32Array(H), col = new Float32Array(W); let area = 0
  for (let i = 0; i < n; i++) { const v = clamp((clamp(A2[i] * L[i] + B2[i]) - 0.16) / 0.4); m[i] = v; area += v; if (v > 0.6) { row[i / W | 0]++; col[i % W]++ } } area /= n
  if (area < 0.035 || area > 0.93) return { none: true }
  const span = (q, len) => { let i = 0, j = q.length - 1; while (i < j && q[i] < len * 0.035) i++; while (j > i && q[j] < len * 0.035) j--; return [i / q.length, (j + 1) / q.length] }, [y0, y1] = span(row, W), [x0, x1] = span(col, H)
  const mask = cnv(W, H, g => { const d = g.createImageData(W, H); for (let i = 0; i < n; i++) { const v = m[i] * 255; d.data.set([v, v, v, 255], i * 4) } g.putImageData(d, 0, 0) })
  // the background without the people: the hole is filled from its edges inwards
  const wide = box(m, W, H, 6), open = cnv(W, H, g => { const d = g.createImageData(W, H); for (let i = 0; i < n; i++) d.data.set([I[i * 4], I[i * 4 + 1], I[i * 4 + 2], wide[i] > 0.02 ? 0 : 255], i * 4); g.putImageData(d, 0, 0) }), down = [open]
  for (let w = W, h = H; w > 3 && h > 3;) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); const last = down[down.length - 1]; down.push(cnv(w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(last, 0, 0, w, h) })) }
  let full = null; for (let i = down.length - 1; i >= 0; i--) { const c = down[i], f = full; full = cnv(c.width, c.height, g => { g.imageSmoothingQuality = 'high'; if (f) g.drawImage(f, 0, 0, c.width, c.height); for (let q = 0; q < (i > 2 ? 3 : 1); q++) g.drawImage(c, 0, 0) }) }
  const lens = cnv(W / 3.2, H / 3.2, g => { g.imageSmoothingQuality = 'high'; g.drawImage(full, 0, 0, W / 3.2, H / 3.2) }), back = cnv(W, H, g => { g.imageSmoothingQuality = 'high'; g.drawImage(lens, 0, 0, W, H); g.globalAlpha = 0.12; g.drawImage(full, 0, 0) })
  const cover = (u0, u1, v0, v1) => { let t = 0, q = 0; for (let y = Math.max(0, v0 * H | 0); y < v1 * H && y < H; y += 3) for (let x = Math.max(0, u0 * W | 0); x < u1 * W && x < W; x += 3) { t += m[y * W + x]; q++ } return q ? t / q : 1 }
  return { mask, back, area, x0, x1, y0, y1, cover }
}
// One photo at a time; the answer is kept as long as the photo is.
export function cutOf(p) { let x = cuts.get(p.blob); if (!x) { x = { v: null }; x.job = queue = queue.then(() => cut(p)).catch(() => ({ none: true })).then(v => { x.v = v }); cuts.set(p.blob, x) } return x }

const FRAG = `uniform sampler2D map, back, mask, words; uniform float has, bw, ta, on, dim, fr; uniform vec4 crop, F, B, wd; uniform vec2 piv; varying vec2 vUv;
  vec2 mv(vec2 p, vec4 k){ return (p - piv) / k.z + piv - k.xy; }
  vec3 write(vec3 K){ vec2 w = (vUv - wd.xy) / wd.zw + .5; if (ta < .001 || w.x < 0. || w.x > 1. || w.y < 0. || w.y > 1.) return K; vec4 t = texture2D(words, w); float e = ta * 1.4 - .2, on = smoothstep(e + .1, e - .1, w.x), g = exp(-pow((w.x - e) * 9., 2.)) * step(ta, .999); return mix(K, t.rgb / max(t.a, .001) + vec3(1., .75, .4) * g * 1.5, t.a * on); }
  void main(){ vec2 q = crop.xy + vUv * crop.zw, f = mv(q, F), b = mv(q, B); vec3 P = texture2D(map, f).rgb; vec3 c = P;
    if (has > .001) { float m = texture2D(mask, f).g; vec2 e = smoothstep(vec2(-.002), vec2(.004), f) * smoothstep(vec2(-.002), vec2(.004), 1. - f); m *= e.x * e.y; m = smoothstep(.04, .8, m);
      vec3 K = texture2D(back, b).rgb; if (bw > .5) K = vec3(dot(K, vec3(.3, .59, .11))); float sh = texture2D(mask, f + vec2(-.012, .016), 4.5).g; K *= 1. - .34 * sh; K *= dim;
      if (fr < .5) K = write(K); c = mix(P, mix(K, P * 1.03, m), has); }
    if (fr > .5) c = write(c);
    gl_FragColor = vec4(c, on); }`
export function buildLive(E, sc) {
  const p = E.photos[sc.from], s = p.s, A = E.aspect, S = { scene: new THREE.Scene(), own: [], sc, live: true, p, r: rnd(sc.seed * 3 + sc.from) }
  const add = (map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = S.scene.children.length; S.scene.add(m); return m }
  const sm = p.small, bg = tex(cnv(320, Math.round(320 / A), (g, w, h) => { const k = Math.max(w / sm.width, h / sm.height) * 1.15; g.imageSmoothingQuality = 'high'; g.drawImage(soft(sm, sm.width, sm.height, 0.4), w / 2 - sm.width * k / 2, h / 2 - sm.height * k / 2, sm.width * k, sm.height * k) })); S.own.push(bg)
  S.bg = add(bg, 2 * A * 1.12, 2.24); S.sh = add(E.art.shadow, 1, 1, { opacity: 0.85 }); S.edge = add(null, 1, 1, { color: 0xfffaf0 }); S.behind = s.pos === 'behind' && Boolean(s.text)
  const u = S.u = { map: { value: null }, back: { value: null }, mask: { value: null }, words: { value: null }, has: { value: 0 }, bw: { value: p.bw ? 1 : 0 }, ta: { value: 0 }, fr: { value: 0 }, on: { value: 1 }, dim: { value: 0.94 }, crop: { value: new THREE.Vector4(0, 0, 1, 1) }, F: { value: new THREE.Vector4(0, 0, 1, 1) }, B: { value: new THREE.Vector4(0, 0, 1, 1) }, wd: { value: new THREE.Vector4(0.5, 0.7, 1, 0.3) }, piv: { value: new THREE.Vector2(0.5, 0) } }
  S.pic = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); S.pic.renderOrder = S.scene.children.length; S.scene.add(S.pic)
  S.dots = Array.from({ length: 16 }, (_, i) => { const q = (i < 4 ? 0.34 : 0.05) + S.r() * (i < 4 ? 0.4 : 0.13), m = add(E.art.glow, q, q, { color: hdr(['#ffd9a0', '#ffe9c8', '#ffc9b0'][i % 3], 1.1), blending: THREE.AdditiveBlending, opacity: 0 }); m.userData = { x: (S.r() * 2 - 1) * A, y: S.r() * 2 - 1, p: S.r() * 6, a: i < 4 ? 0.07 : 0.16 + S.r() * 0.2, v: 0.02 + S.r() * 0.05 }; return m })
  S.ray = add(E.art.glow, 2.6, 3.4, { color: 0xffc98a, blending: THREE.AdditiveBlending, opacity: 0.1 })
  if (s.text) {
    const c = paintWords(s.text, { font: s.font, color: s.color || '#ffffff', size: S.behind ? 'l' : s.size, aspect: A, strip: !S.behind }), map = tex(c); S.own.push(map); const h = 2 * A * c.height / c.width
    if (S.behind) { map.premultiplyAlpha = true; u.words.value = map; S.wa = c.width / c.height } else { const pos = s.pos || 'bottom'; S.ty = pos === 'top' ? 0.93 - h / 2 : pos === 'middle' ? 0 : -0.93 + h / 2; S.veil = add(E.art.shadow, 2 * A * 1.7, h * 2.6, { opacity: 0.8 }); S.veil.position.y = S.ty; S.text = add(map, 2 * A, h); written(S.text) }
  }
  frame(S, A, null); return S
}
// How much of the photo is shown: the whole screen when no head is lost, otherwise a panel on a soft background.
function frame(S, A, c) {
  const p = S.p, a = p.w / p.h, bw = c ? c.x1 - c.x0 : 1, bh = c ? c.y1 - c.y0 : 1, lose = c ? 0.32 : 0.18, minW = Math.max(c ? 0.42 : 1 - lose, Math.min(1, bw + 0.05)), minH = 1 - lose, T = clamp(A, a * minW, a / minH), cw = Math.min(1, T / a), ch = Math.min(1, a / T)
  const cx = clamp(c ? (c.x0 + c.x1) / 2 : 0.5, cw / 2, 1 - cw / 2), top = clamp(c ? c.y0 - Math.max(0.03, (ch - bh) * 0.4) : (1 - ch) * 0.35, 0, 1 - ch); S.u.crop.value.set(cx - cw / 2, 1 - top - ch, cw, ch)
  const full = Math.abs(T - A) < 0.01 * A, h = full ? 2 : Math.min(1.88, 1.9 * A / T), w = h * T; S.w = w; S.h = h; S.full2 = full; S.edge.visible = S.sh.visible = !full; S.pic.scale.set(w, h, 1)
  S.u.piv.value.set(c ? (c.x0 + c.x1) / 2 : 0.5, c ? 1 - c.y0 - bh * 0.28 : 0.5); S.c = c
  if (S.behind) { const W = Math.min(0.96, 1.1 * Math.min(1, S.wa / 3.2) + 0.2), H = W * T / S.wa; let y = 0.74, best = 9
    if (c) for (let q = 1 - H * 0.36; q > 0.5; q -= 0.03) { const x0 = cx - cw / 2, v = c.cover(x0 + cw * (0.5 - W * 0.4), x0 + cw * (0.5 + W * 0.4), top + ch * (1 - q - H * 0.3), top + ch * (1 - q + H * 0.3)), d = Math.abs(v - 0.13); if (d < best) { best = d; y = q } }
    S.u.fr.value = c && best < 0.26 ? 0 : 1; S.u.wd.value.set(0.5, c && best < 0.26 ? y : 0.2, W, H) }
}
export function drawLive(E, S, ts) {
  const D = S.sc.t1 - S.sc.t0, u = clamp(ts / D, 0, 1.3), k = (S.sc.from * 7 + S.sc.seed) % 4, U = S.u, e = cutOf(S.p).v, clip = Boolean(S.p.clip)
  if (e && !e.none && !clip && S.c !== e) { for (const [n, c] of [['back', e.back], ['mask', e.mask]]) { const t = e['t' + n] ||= n === 'mask' ? Object.assign(new THREE.CanvasTexture(c), { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }) : tex(c); U[n].value = t } frame(S, E.aspect, e); U.has.value = 1 }
  U.map.value = E.mapOf(S.p, 'raw', S.sc.from, true)
  // the camera: in, sideways, out, sideways; near things move more than far ones. Fast at the cuts, slow in the middle.
  const go = 0.18 * Math.max(0, 1 - ts / 0.55) ** 3, off = 0.26 * clamp((ts - D + 0.5) / 1.2) ** 2, side = k === 1 ? 1 : k === 3 ? -1 : 0, z = k === 2 ? 1 - u : u, cut = U.has.value
  const f = 1.012 + 0.07 * z + (side ? 0.03 : 0) + go + off, b = (cut ? 1.07 + 0.018 * z : f) + (cut ? go * 0.35 + off * 0.3 : 0), dx = side * lerp(-0.02, 0.02, u)
  U.F.value.set(dx, 0, f, 0); U.B.value.set(cut ? -dx * 0.55 : dx, 0, b, 0)
  S.bg.position.x = lerp(-0.05, 0.05, u); if (!S.full2) { const q = lerp(0.97, 1, u); S.pic.scale.set(S.w * q, S.h * q, 1); S.edge.scale.set((S.w + 0.03) * q, (S.h + 0.03) * q, 1); S.sh.scale.set(S.w * 1.5 * q, S.h * 1.5 * q, 1); S.sh.position.y = -0.03 }
  for (const m of S.dots) { const q = m.userData, y = ((q.y + 1 + ts * q.v) % 2.4) - 1.2; m.position.set(q.x + Math.sin(ts * 0.3 + q.p) * 0.06 + dx * 6 * m.scale.x, y, 0); m.material.opacity = q.a * (0.55 + 0.45 * Math.sin(ts * 0.9 + q.p)) }
  S.ray.position.set(lerp(-1.25, -0.7, u) * E.aspect * (k % 2 ? -1 : 1), 0.75, 0); S.ray.material.opacity = 0.1 + 0.05 * Math.sin(ts * 0.7)
  U.ta.value = S.behind ? ease((ts - 0.25) / 1.3) : 0; if (S.text) { const q = ease((ts - 0.35) / 0.9); S.text.position.y = S.ty - (1 - q) * 0.09; S.text.material.opacity = Math.min(1, q * 4); S.text.userData.w.value = ease((ts - 0.35) / 1.25); S.veil.material.opacity = 0.8 * q }
  E.r.render(S.scene, E.fcam)
}
