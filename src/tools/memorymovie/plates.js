// Filmed openings (owner, 26.12.2026): a projector that lights up in an attic, a box of memories.
// The films are our own (made for us, no stock and no template). Their frames are packed in public/tools/movie/plates/<id>.bin (tools/movie-plates.py),
// so the movie stays a pure function of time. The customer's title and photos are painted on the screen, on the card or on the wall,
// through the perspective of the film (q = the four corners of that place, in parts of the picture: left-top, right-top, right-bottom, left-bottom).
import { pen } from './pen.js'
import * as THREE from 'three'
import { decode, gray } from './prints.js'
import { rnd, clamp, lerp, ease, out, cnv, tex, hdr, quad, TAN, ADD, basic, motes, V } from './look.js'

export const PLATES = {
  sand: { n: 60, len: 5, speed: 0.95, wait: 2.2, q: [[0, 0], [1, 0], [1, 1], [0, 1]], w: 1600, h: 900, ink: 0.9, ref: 0.4, focus: [[0.5, 0.5], [0.5, 0.5]], tall: 0, wash: true },
  projector: { n: 60, len: 5, speed: 0.72, wait: 1.1, q: [[0.543, 0.148], [0.948, 0.037], [0.957, 0.845], [0.546, 0.768]], w: 1100, h: 1150, ink: 0.3, ref: 0.42, focus: [[0.3, 0.45], [0.752, 0.45]], tall: 0.62 },
  memories: { n: 60, len: 5, speed: 1.2, q: [[0.329, 0.37], [0.671, 0.37], [0.681, 0.758], [0.32, 0.758]], w: 1440, h: 920, ink: 1, ref: 0.72, focus: [[0.5, 0.5], [0.5, 0.52]], tall: 0.56 },
}
// The matrix that takes a point of the film to a point of the painted canvas (both 0..1, y down).
export function homography(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d
  return new THREE.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1).invert()
}
const FRAG = `uniform sampler2D a, b, c; uniform float mx, ink, ref, show, fade, dim, wash; uniform sampler2D z, hp; uniform float now, rev; uniform vec4 view, crop; uniform mat3 H; varying vec2 vUv;
  void main(){ vec3 p = mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, mx); vec3 q = H * vec3(vUv.x, 1. - vUv.y, 1.); q.xy /= q.z; vec3 o = p * dim;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec4 k = texture2D(c, vec2(q.x, 1. - q.y)); float l = clamp(dot(p, vec3(.3, .6, .1)) / ref, .25, 1.7); float al = clamp(k.a, 0., 1.) * show; if (wash > .5) al *= smoothstep(1.2, 2.8, texture2D(z, vUv).r * 63.75 - now); o = mix(o, k.rgb * mix(1., l, ink) , al); }
    if (rev > 0.) { float m = clamp(dot(p, vec3(.33)) * 1.5, 0., 1.); vec2 s = (vUv - view.xy) / view.zw + (m - .35) * .05 * (1. - rev) * vec2(.6, 1.); s = clamp(mix(vec2(.5), s, .92 + .08 * rev), 0., 1.); vec3 f = texture2D(hp, mix(crop.xy, crop.zw, s)).rgb; o = mix(o, f, smoothstep(0., .4, rev * 1.42 - m)); }
    float e = fade > 0. ? smoothstep(0., fade, vUv.y) * smoothstep(0., fade, 1. - vUv.y) : 1.; gl_FragColor = vec4(o, e); }`

const pics = new Map() // the frames of one film, decoded once
const film = id => { let f = pics.get(id); if (!f) { f = { im: [], ok: null }; f.ok = fetch(`/tools/movie/plates/${id}.bin`).then(r => { if (!r.ok) throw new Error('film'); return r.arrayBuffer() }).then(b => { const n = new DataView(b).getUint32(0, true), sizes = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let at = 4 + n; return Promise.all(sizes.map((z, i) => new Promise(done => { const u = URL.createObjectURL(new Blob([new Uint8Array(b, at, z)], { type: 'image/webp' })), im = new Image(); at += z; im.onload = () => { f.im[i] = im; done() }; im.onerror = done; im.src = u }))) }).catch(() => { pics.delete(id) }); pics.set(id, f) } return f }
const nearest = (f, i) => { for (let d = 0; d < 60; d++) { if (f.im[i - d]) return i - d; if (f.im[i + d]) return i + d } return -1 }

export function buildPlate(E, id) {
  const P = PLATES[id], S = { scene: new THREE.Scene(), own: [], id, P, film: film(id), c: cnv(P.w, P.h) }, blank = () => { const t = tex(cnv(1280, 720, g => { g.fillStyle = '#050404'; g.fillRect(0, 0, 1280, 720) })); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; S.own.push(t); return t }
  // the few photos of the opening are seen from near, so they are decoded in full
  S.big = []; S.wait = Promise.all([S.film.ok, ...E.pics.slice(0, 4).map((p, i) => decode(p).then(b => { const k = Math.min(1, 1500 / Math.max(b.width, b.height)), c = cnv(b.width * k, b.height * k, (g, w, h) => g.drawImage(b, 0, 0, w, h)); b.close?.(); S.big[i] = p.bw ? gray(c, c.width, c.height) : c }).catch(() => {}))]); S.a = blank(); S.b = blank(); S.at = [-1, -1]; S.map = tex(S.c); S.own.push(S.map); S.g = pen(S.c)
  S.mesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({ toneMapped: false, transparent: true, depthWrite: false, uniforms: { a: { value: S.a }, b: { value: S.b }, c: { value: S.map }, mx: { value: 0 }, ink: { value: P.ink }, ref: { value: P.ref }, show: { value: 1 }, fade: { value: 0 }, dim: { value: 1 }, wash: { value: P.wash ? 1 : 0 }, z: { value: null }, hp: { value: null }, now: { value: 0 }, rev: { value: 0 }, view: { value: new THREE.Vector4(0, 0, 1, 1) }, crop: { value: new THREE.Vector4(0, 0, 1, 1) }, H: { value: homography(P.q) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: FRAG })); S.mesh.scale.set(32 / 9, 2, 1); S.scene.add(S.mesh); S.bc = cnv(48, 27); S.bt = tex(S.bc); S.own.push(S.bt); S.back0 = new THREE.Mesh(quad, basic({ map: S.bt, color: hdr('#ffffff', 0.42), depthWrite: false })); S.back0.renderOrder = -5; S.scene.add(S.back0)
   S.scene.background = new THREE.Color(0x000000)
  S.glow = new THREE.Mesh(quad, basic({ map: E.art.glow, ...ADD, depthTest: false })); S.glow.renderOrder = 5; S.scene.add(S.glow); S.glow.visible = false
  if (!P.wash) { S.air = motes(140, { color: '#ffdca0', k: 1.7, size: 0.008, box: [1.8, 1, 0.35], drift: [0.02, 0.014, 0.01], seed: 33 }); S.scene.add(S.air) }
  S.hero = growing(S); S.words = (E.words.title || 'הזיכרונות שלנו').trim(); S.small = (E.words.subtitle || '').trim(); S.face = E.words.font;
  return S
}
// The photo in the shape it has, inside w x h (cover = fill it all).
// The way into the movie: the first photo leaves its place on the screen or on the card and grows until it fills the picture.
// from / to = four corners in the world (left-top, right-top, right-bottom, left-bottom); uv = the part of the photo we see [x0, y0, x1, y1], y down.
const HN = 10, lastFirst = a => a.length > 1 ? [...a.slice(1), a[0]] : a
function growing(S) { const g = new THREE.PlaneGeometry(1, 1, HN, HN), m = new THREE.Mesh(g, basic({ transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 60; m.visible = false; m.frustumCulled = false; S.scene.add(m); S.own.push(g); return m }
const cover = (pw, ph, a, top) => { const k = Math.min(pw, ph * a), h = k / a, x = (pw - k) / 2 / pw, y = (ph - h) * top / ph; return [x, y, x + k / pw, y + h / ph] }
function grow(m, from, to, uvA, uvB, k) {
  const p = m.geometry.attributes.position, t = m.geometry.attributes.uv, c = from.map((q, i) => [lerp(q[0], to[i][0], k), lerp(q[1], to[i][1], k)]), v = uvA.map((q, i) => lerp(q, uvB[i], k)); let n = 0
  for (let j = 0; j <= HN; j++) for (let i = 0; i <= HN; i++, n++) { const a = i / HN, b = j / HN, x = lerp(lerp(c[0][0], c[1][0], a), lerp(c[3][0], c[2][0], a), b), y = lerp(lerp(c[0][1], c[1][1], a), lerp(c[3][1], c[2][1], a), b); p.setXYZ(n, x, y, 0.05); t.setXY(n, lerp(v[0], v[2], a), 1 - lerp(v[1], v[3], b)) } p.needsUpdate = t.needsUpdate = true
}
const photo = (g, s, x, y, w, h, cover, top = 0.2) => { const k = cover ? Math.max(w / s.width, h / s.height) : Math.min(w / s.width, h / s.height), pw = w / k, ph = h / k; g.drawImage(s, cover ? (s.width - pw) / 2 : 0, cover ? (s.height - ph) * top : 0, cover ? pw : s.width, cover ? ph : s.height, cover ? x : x + (w - s.width * k) / 2, cover ? y : y + (h - s.height * k) / 2, cover ? w : s.width * k, cover ? h : s.height * k) }
// Rows and size that fill a place well.
export function rowsIn(g, text, font, w, h, most, gap = 1.12) {
  const ws = text.split(/\s+/); let best = null
  for (let n = 1; n <= Math.min(4, ws.length); n++) { // every way to cut into n rows, by the longest row
    const cut = (i, k) => k === 1 ? [[ws.slice(i).join(' ')]] : Array.from({ length: ws.length - i - k + 1 }, (_, j) => cut(i + j + 1, k - 1).map(r => [ws.slice(i, i + j + 1).join(' '), ...r])).flat()
    for (const r of ws.length > 12 ? [ws.reduce((a, x) => { const i = Math.min(n - 1, Math.floor(a.join(' ').length / (text.length / n))); a[i] = a[i] ? a[i] + ' ' + x : x; return a }, []).filter(Boolean)] : cut(0, n)) { g.font = font(100); const px = Math.min(most, 100 * w / Math.max(...r.map(x => g.measureText(x).width)), h / (r.length * gap)); if (!best || px > best.px * 1.02) best = { rows: r, px } }
  }
  return best
}

const INK = {
  // The title is drawn in wet sand with a stick: a dark groove, a soft edge that catches the sun. The wave takes it away.
  sand(E, S, t) {
    const g = S.g, { w, h } = S.P; if (!S.cut) {
      const room = Math.min(w * 0.84, h * E.aspect * 0.86), font = z => `700 ${z}px "KtavYad", "${S.face}", cursive`, b = rowsIn(g, S.words, font, room, h * (S.small ? 0.42 : 0.54), 330, 0.92), Y = h * (S.small ? 0.35 : 0.42), z = Math.min(120, b.px * 0.46), rows = b.rows.map((x, i) => [x, Y + (i - (b.rows.length - 1) / 2) * b.px * 0.92, font(b.px), b.px]); if (S.small) { let q = z; g.font = font(100); q = Math.min(q, 100 * room * 0.9 / g.measureText(S.small).width); rows.push([S.small, Math.min(h * 0.72, Y + b.rows.length * b.px * 0.46 + q * 0.85), font(q), q]) }
      const letters = (c, dx, dy, fat) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round'; for (const [x, y, f, q] of rows) { c.font = f; if (fat) { c.lineWidth = q * fat; c.strokeText(x, w / 2 + dx, y + dy) } c.fillText(x, w / 2 + dx, y + dy) } }, r = rnd(9)
      const groove = cnv(w, h, c => { c.fillStyle = c.strokeStyle = '#000'; letters(c, 0, 0, 0.035) }), edge = (col, dx, dy, fat, blur) => cnv(w, h, c => { c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetX = w * 2; c.fillStyle = c.strokeStyle = col; c.translate(-w * 2, 0); letters(c, dx, dy, fat); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = 'transparent'; c.globalCompositeOperation = 'destination-out'; c.drawImage(groove, 0, 0) })
      const inside = cnv(w, h, c => { c.fillStyle = '#5a3a1e'; c.fillRect(0, 0, w, h); c.globalAlpha = 0.95; c.shadowColor = '#1c0d04'; c.shadowBlur = 9; c.shadowOffsetX = w * 2 + 5; c.shadowOffsetY = 6; c.fillStyle = '#000'; c.translate(-w * 2, 0); const out = cnv(w, h, k => { k.fillStyle = '#000'; k.fillRect(0, 0, w, h); k.globalCompositeOperation = 'destination-out'; k.drawImage(groove, 0, 0) }); c.drawImage(out, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = 'transparent'; c.globalAlpha = 1; for (let i = 0; i < 9000; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,220,170,.16)' : 'rgba(20,8,0,.18)'; c.fillRect(r() * w, r() * h, 1.6, 1.6) } c.globalCompositeOperation = 'destination-in'; c.drawImage(groove, 0, 0) })
      S.cut = cnv(w, h, c => { c.globalAlpha = 0.75; c.drawImage(edge('#fff0d2', 5, 6, 0.075, 5), 0, 0); c.globalAlpha = 0.5; c.drawImage(edge('#3a2412', -4, -5, 0.07, 6), 0, 0); c.globalAlpha = 0.8; c.drawImage(inside, 0, 0) }); S.rows = rows.map(([x, y, f, q]) => { g.font = f; return [y, q, g.measureText(x).width] })
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); const all = S.rows.reduce((a, r) => a + r[2], 0); let from = 0
    for (const [y, q, tw] of S.rows) { const u = clamp(((t - 0.35) / 1.75 * all - from) / tw); from += tw; if (u <= 0) break; g.save(); g.beginPath(); g.rect(w / 2 + tw / 2 + q * 0.25 - (tw + q * 0.5) * u, y - q * 0.56, (tw + q * 0.5) * u, q * 1.12); g.clip(); g.drawImage(S.cut, 0, 0); g.restore() }
  },
  // A countdown, the title and the first photos on the screen.
  projector(E, S, t, L) {
    const g = S.g, { w, h } = S.P, on = 1.65, step = 0.62, q = t - on, n = Math.floor(q / step), r = rnd(Math.floor(t * 12) + 3); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); S.lit = clamp(q / 0.3); if (q < 0) return
    const card = (a, b) => { const k = g.createRadialGradient(w / 2, h * 0.46, h * 0.1, w / 2, h / 2, h * 0.8); k.addColorStop(0, a); k.addColorStop(1, b); g.fillStyle = k; g.fillRect(0, 0, w, h) }; const jump = Math.sin(t * 31) * 2.2 + (r() < 0.12 ? 7 : 0); g.translate(0, jump)
    const T0 = on + 3 * step, T1 = T0 + 2.3, pics = lastFirst(E.pics.slice(0, 3).map((p, i) => S.big[i] || p.small)), each = (L - 0.4 - T1) / Math.max(1, pics.length)
    if (n < 3) { card('#f3e2bd', '#b98d4d'); const u = q / step - n, X = w / 2, Y = h * 0.47, R = w * 0.33; g.fillStyle = 'rgba(70,40,10,.28)'; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, w, -Math.PI / 2, -Math.PI / 2 + u * 6.2832); g.closePath(); g.fill(); g.strokeStyle = 'rgba(50,26,6,.85)'; g.lineWidth = 7; for (const k of [1, 0.86]) { g.beginPath(); g.arc(X, Y, R * k, 0, 7); g.stroke() } g.lineWidth = 4; g.beginPath(); g.moveTo(0, Y); g.lineTo(w, Y); g.moveTo(X, 0); g.lineTo(X, h); g.stroke(); g.fillStyle = '#2c1505'; g.font = '700 430px "Secular One", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(3 - n), X, Y + 24) }
    else if (t < T1) { card('#4a2c17', '#150a04'); const u = ease((t - T0) / 0.5), font = z => `700 ${z}px "${S.face}", Georgia, serif`, b = rowsIn(g, S.words, font, w * 0.8, h * 0.46, 230); g.globalAlpha = u; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffeccb'; g.shadowColor = 'rgba(255,190,110,.75)'; g.shadowBlur = 34; g.font = font(b.px); const Y = h * (S.small ? 0.42 : 0.48); b.rows.forEach((x, i) => g.fillText(x, w / 2, Y + (i - (b.rows.length - 1) / 2) * b.px * 1.12)); g.shadowBlur = 0; const y = Y + b.rows.length * b.px * 0.56 + 58; g.strokeStyle = 'rgba(255,214,150,.75)'; g.lineWidth = 4; const k = ease((t - T0 - 0.4) / 0.8) * w * 0.2; g.beginPath(); g.moveTo(w / 2 - k, y); g.lineTo(w / 2 + k, y); g.stroke(); if (S.small) { let z = 78; do { z -= 2; g.font = `600 ${z}px "Frank Ruhl Libre", Georgia, serif` } while (z > 26 && g.measureText(S.small).width > w * 0.78); g.globalAlpha = ease((t - T0 - 0.6) / 0.7); g.fillText(S.small, w / 2, y + 74) } g.globalAlpha = 1 }
    else { const i = Math.min(pics.length - 1, Math.floor((t - T1) / each)), u = (t - T1) / each - i; g.fillStyle = '#120a05'; g.fillRect(0, 0, w, h); const draw = (p, a, k) => { if (!p) return; g.globalAlpha = a; g.save(); g.translate(w / 2, h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2); photo(g, p, 0, 0, w, h, true); g.restore(); g.globalAlpha = 1 }; if (i) draw(pics[i - 1], 1, 1.07); draw(pics[i], i ? clamp(u / 0.25) : clamp(u / 0.2), 1.02 + 0.05 * u); g.fillStyle = `rgba(255,190,110,${lerp(0.2, 0.05, ease((t - T1) / (L - T1)))})`; g.fillRect(0, 0, w, h) }
    // old film: scratches, dust, soft corners
    g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(255,240,210,.16)'; g.lineWidth = 2; for (let i = 0; i < 2; i++) if (r() < 0.6) { const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + r() * 8 - 4, h); g.stroke() } g.fillStyle = 'rgba(20,8,0,.5)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); g.fill() }
    const v = g.createRadialGradient(w / 2, h / 2, h * 0.36, w / 2, h / 2, h * 0.76); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(12,4,0,.5)'); g.fillStyle = v; g.fillRect(0, 0, w, h)
  },
  // A letter in ink, then prints that fall on it.
  memories(E, S, t, L) {
    const g = S.g, { w, h } = S.P, r = rnd(12), T0 = 2.05, T1 = L - 3.3; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); if (t < T0) return
    const font = z => `700 ${z}px "${S.face}", cursive`, b = S.fit ||= rowsIn(g, S.words, font, w * 0.84, h * (S.small ? 0.6 : 0.7), 290), Y = h * (S.small ? 0.42 : 0.5); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#3a2413'
    const total = S.words.length, dur = Math.min(1.9, 0.5 + total * 0.09); let gone = 0; g.font = font(b.px); b.rows.forEach((x, i) => { const tw = g.measureText(x).width, y = Y + (i - (b.rows.length - 1) / 2) * b.px * 1.12, u = clamp(((t - T0) / dur * total - gone) / x.length); gone += x.length; if (u <= 0) return; g.save(); if (u < 1) { g.beginPath(); g.moveTo(w, y - b.px); g.lineTo(w / 2 + tw / 2 + b.px * 0.3 - (tw + b.px * 0.6) * u - b.px * 0.16, y - b.px); g.lineTo(w / 2 + tw / 2 + b.px * 0.3 - (tw + b.px * 0.6) * u + b.px * 0.16, y + b.px); g.lineTo(w, y + b.px); g.clip() } g.fillText(x, w / 2 - tw / 2, y); g.restore() })
    if (S.small) { let z = 84; do { z -= 2; g.font = `600 ${z}px "Frank Ruhl Libre", Georgia, serif` } while (z > 30 && g.measureText(S.small).width > w * 0.8); g.textAlign = 'center'; g.globalAlpha = ease((t - T0 - dur) / 0.6) * 0.86 * (1 - clamp((t - T1) / 0.5)); g.fillStyle = '#6a4526'; g.fillText(S.small, w / 2, Math.min(h * 0.86, Y + b.rows.length * b.px * 0.56 + 76)); g.globalAlpha = 1 }
    const list = lastFirst(E.pics.slice(0, 4).map((p, i) => S.big[i] || p.small)), m = list.length; list.forEach((s, i) => { const last = i === m - 1, a = r(), bb = r(), u = out((t - T1 - i * 0.42) / 0.5); if (t < T1 + i * 0.42) return; const k = Math.min(w * (last ? 0.84 : 0.6) / s.width, h * (last ? 0.84 : 0.66) / s.height), pw = s.width * k, ph = s.height * k, x = last ? w / 2 : w * (0.33 + 0.34 * ((i * 0.62 + 0.1) % 1)), y = last ? h / 2 : h * (0.4 + 0.2 * bb); g.save(); g.translate(x, y - (1 - u) * 80); g.rotate((last ? 0 : (a - 0.5) * 0.36) + (1 - u) * 0.2); g.scale(lerp(1.35, 1, u), lerp(1.35, 1, u)); g.globalAlpha = clamp(u * 2.4); g.shadowColor = `rgba(40,22,8,${0.62 * u})`; g.shadowBlur = lerp(80, 26, u); g.shadowOffsetY = lerp(70, 10, u); g.fillStyle = '#fffdf7'; g.fillRect(-pw / 2 - 18, -ph / 2 - 18, pw + 36, ph + 36); g.shadowColor = 'transparent'; g.drawImage(s, -pw / 2, -ph / 2, pw, ph); g.restore() })
  },
}

export function drawPlate(E, S, t, L) {
  const { P, id } = S, U = S.mesh.material.uniforms, A = E.aspect, f = clamp(Math.max(0, t - (P.wait || 0)) * P.speed / P.len) * (P.n - 1), i = Math.floor(f), ia = nearest(S.film, i), ib = nearest(S.film, Math.min(P.n - 1, i + 1))
  for (const [k, T, n] of [[0, S.a, ia], [1, S.b, ib]]) if (n >= 0 && S.at[k] !== n) { T.image = S.film.im[n]; T.needsUpdate = true; S.at[k] = n } U.mx.value = f - i
  INK[id](E, S, t, L); S.map.needsUpdate = true; if (id === 'memories') U.show.value = ease((t - 2) / 0.3)
  // the last picture of the sand film says, for every place, when the wave gets there: from then on nothing is written there
  if (P.wash) { if (!S.z && S.film.im[P.n]) { S.z = tex(cnv(320, 180, g => g.drawImage(S.film.im[P.n], 0, 0, 320, 180))); S.z.colorSpace = THREE.NoColorSpace; S.z.generateMipmaps = false; S.z.minFilter = THREE.LinearFilter; S.own.push(S.z) } U.z.value = S.z || null; U.now.value = S.z ? f : -99 }
  // the camera: a slow walk through the picture, and at the end into the photo (or into the cloud of paint)
  const wide = 32 / 9, vh = Math.min(2, wide * 0.985 / A), tall = wide * P.tall / A, base = A < 1.3 ? Math.max(vh, tall) : vh, [cx, cy] = P.q.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]), qw = P.q[1][0] - P.q[0][0], qh = P.q[2][1] - P.q[0][1], dive = P.wash ? 0 : ease((t - L + 1.9) / 2.1), move = ease((t - 0.8) / (L * 0.45)), into = id === 'projector' ? Math.min(2, Math.max(qh * 2 * 0.98, qw * wide * 0.98 / A)) : Math.max(qh * 2 * 0.86, qw * wide * 0.86 / A)
  const H = lerp(base * lerp(1, 0.955, t / L), into, dive), pan = [lerp(P.focus[0][0], P.focus[1][0], move), lerp(P.focus[0][1], P.focus[1][1], move)]; let x = (lerp(pan[0], cx, dive) - 0.5) * wide, y = (0.5 - lerp(pan[1], cy, dive)) * 2; const mxX = Math.max(0, wide / 2 - H * A / 2), mxY = Math.max(0, 1 - H / 2); x = clamp(x, -mxX, mxX); y = clamp(y, -mxY, mxY)
  S.back0.visible = H > 2; if (S.back0.visible && ia >= 0) { S.back0.position.set(x, y, -0.02); S.back0.scale.set(H * 1.1 * Math.max(A, 1), H * 1.1, 1); if (S.bn !== ia) { S.bn = ia; const g = pen(S.bc), I = S.film.im[ia]; g.filter = 'blur(3px)'; g.drawImage(I, 1280 * 0.25, 0, 720, 720, -4, -4, 56, 35); g.filter = 'none'; S.bt.needsUpdate = true } }
  U.fade.value = H > 1.98 && base > 2 ? 0.14 * clamp((H - 1.8) / 0.3) : 0; E.cam.up.set(0, 1, 0); E.cam.position.set(x, y, H / (2 * TAN)); E.cam.lookAt(x, y, 0)
  U.dim.value = id === 'projector' ? (S.lit > 0 ? 0.93 + 0.07 * Math.sin(t * 43) * Math.sin(t * 17) : 1) : 1
  if (id === 'projector') { S.glow.visible = S.lit > 0; S.glow.material.color.copy(hdr('#ffc27a', 0.3 * S.lit * (1 - dive) * (0.9 + 0.1 * Math.sin(t * 43)))); S.glow.position.set((0.392 - 0.5) * wide, (0.5 - 0.5) * 2, 0.01); S.glow.scale.set(0.75, 0.75, 1) }
  const G = P.wash ? clamp((t - L + 2.05) / 1.95) : clamp((t - L + 1.45) / 1.4), I = S.big[0]; S.hero.visible = G > 0 && Boolean(I); if (P.wash) U.rev.value = I ? G : 0
  if (S.hero.visible) {
    if (!S.heroMap) { S.heroMap = tex(I); S.own.push(S.heroMap); S.hero.material.map = S.heroMap; S.hero.material.needsUpdate = true }
    const vw = H * A, W3 = ([u, v]) => [(u - 0.5) * wide, (0.5 - v) * 2], Q = P.q.map(W3), in4 = (a, b) => { const l = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; return l(l(Q[0], Q[1], a), l(Q[3], Q[2], a), b) }, to = [[x - vw / 2, y + H / 2], [x + vw / 2, y + H / 2], [x + vw / 2, y - H / 2], [x - vw / 2, y - H / 2]]
    let from = Q, uv = cover(I.width, I.height, P.w / P.h, 0.2); if (id === 'memories') { const k = Math.min(P.w * 0.84 / I.width, P.h * 0.84 / I.height), a = I.width * k / P.w / 2, b = I.height * k / P.h / 2; from = [in4(0.5 - a, 0.5 - b), in4(0.5 + a, 0.5 - b), in4(0.5 + a, 0.5 + b), in4(0.5 - a, 0.5 + b)]; uv = [0, 0, 1, 1] }
    const end = cover(I.width, I.height, A, 0.3); if (P.wash) { from = to; uv = end; U.hp.value = S.heroMap; U.view.value.set(0.5 + (x - vw / 2) / wide, 0.5 + (y - H / 2) / 2, vw / wide, H / 2); U.crop.value.set(end[0], 1 - end[3], end[2], 1 - end[1]) } grow(S.hero, from, to, uv, end, ease(G)); S.hero.material.opacity = P.wash ? (G >= 1 ? 1 : 0) : clamp(G * 6)
  }
  if (S.air) { S.air.visible = dive < 0.6; S.air.userData.tick(t, E.H(), V(id === 'projector' ? 0.5 : 0, 0, 0.3)) }
}
