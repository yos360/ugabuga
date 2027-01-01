// Memory Movie engine (three.js). Every picture is a function of the time t, so any frame can be drawn alone: the preview and the file are the same movie.
import { pen } from './pen.js'
import * as THREE from 'three'
import { at, CROSS } from './timeline.js'
import { paintPrint, clipPrint, paintWords, decode, soft, gray } from './prints.js'
import { rnd, clamp, ease, lerp, out, FOV, cnv, tex, basic, hdr, quad, sheet, motes, beamArt, written, Post } from './look.js'
import { KIND, VIG, buildScene, drawScene } from './scenes.js'
import { buildLive, drawLive, cutOf } from './live.js'
import { schoolPage } from './school.js'
import { Lyrics, bandOf } from './lyrics.js'
import { OPEN3D, buildOpening, drawOpening, sharpen } from './openings.js'
import { PLATES } from './plates.js'
const TINT = { rope: '#fff8f0', carousel: '#f6f6ff', table: '#fff6ea', wall: '#fff8ee', film: '#ffeeda', hall: '#fff5e6' }

export class Movie {
  constructor(canvas, { width = 1280, height = 720 } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
    this.r.setPixelRatio(1); this.r.setSize(width, height, false); this.r.autoClear = false; this.post = new Post(this.r); this.hh = height
    this.cam = new THREE.PerspectiveCamera(FOV, width / height, 0.05, 200); this.aspect = width / height
    this.photos = []; this.pics = []; this.scenes = new Map(); this.hi = new Map(); this.lo = new Map(); this.loading = new Map(); this.moving = new Map()
    this.art = {
      glow: tex(cnv(128, 128, (g, w) => { const d = g.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const q = Math.max(0, 1 - Math.hypot(x - 63.5, y - 63.5) / 63); d.data.set([255, 255, 255, 255 * (q * q * 0.75 + q ** 7 * 0.25)], (y * w + x) * 4) } g.putImageData(d, 0, 0) })),
      ball: tex(cnv(64, 64, g => { const r = g.createRadialGradient(32, 32, 8, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(0.75, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) })),
      disc: tex(cnv(128, 128, g => { const r = g.createRadialGradient(64, 64, 40, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(0.85, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill() })),
      shadow: tex(cnv(256, 256, g => { g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 42; g.shadowOffsetX = 400; g.fillStyle = '#000'; g.fillRect(-354, 46, 164, 164) })), beam: beamArt(),
    }
    this.front = new THREE.Scene(); this.fcam = new THREE.OrthographicCamera(-this.aspect, this.aspect, 1, -1, -10, 10); this.letters = new THREE.Scene()
    const plane = (to, map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); to.add(m); return m }
    this.text = plane(this.letters, null, 1, 1); this.sub = plane(this.letters, null, 1, 1)
    // the line at the bottom of a free movie, from its first second to the last (owner, 26.12.2026); a paid movie does not have it
    this.mark = plane(this.front, tex(cnv(1024, 96, g => { g.font = '700 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = 'נוצר בחינם ב־ugabuga.co.il/movie', w = Math.min(1016, g.measureText(s).width + 52); g.fillStyle = 'rgba(12,8,5,.5)'; g.beginPath(); g.roundRect(512 - w / 2, 8, w, 80, 40); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillText(s, 512, 50, 960) })), 1, 0.094)
    this.mark.position.y = -0.94; this.watermark = true; this.words = {}
    // the whole movie before paying (owner, 1.1.2027): big words across every frame, so people watch all of it and then decide
    const wide = tex(cnv(1024, 512, g => { g.font = '800 58px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.4)'; g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, y] of [[512, 128], [0, 384], [1024, 384]]) { g.strokeText('תצוגה · ugabuga.co.il/movie', x, y, 940); g.fillText('תצוגה · ugabuga.co.il/movie', x, y, 940) } })); wide.wrapS = wide.wrapT = THREE.RepeatWrapping; wide.repeat.set(8 / 1.5, 8 / 0.75)
    this.bigMark = plane(this.front, wide, 8, 8); this.bigMark.rotation.z = 0.4; this.bigMark.visible = false; this.heavy = false
  }
  H() { return this.hh }
  // The words of the song (lyrics.js), or null. They take a strip under the picture, so the picture gets its own, wider shape.
  setLyrics(L) {
    const { x, y } = this.r.getSize(new THREE.Vector2()), band = L ? bandOf(x / y) : 0; if (L) { this.lyr ||= new Lyrics(); this.lyr.set(L) } this.sung = Boolean(L); if (band === (this.post.band || 0)) return
    this.post.band = band; this.aspect = x / y / (1 - band); this.cam.aspect = this.aspect; this.cam.updateProjectionMatrix(); this.fcam.left = -this.aspect; this.fcam.right = this.aspect; this.fcam.updateProjectionMatrix(); this.mark.position.x = Math.max(0, this.fcam.right - 0.52); this.mark.position.y = band ? -1 + 2 * band + 0.06 : -0.94; this.key = ''; this.dropScenes()
  }
  // slides: the project's slides, each with its photo in .p; words: title, subtitle, end, endSub and the font of the titles.
  set(slides, tl, words) {
    const bw = Boolean(words.bw), list = slides.map(s => { const f = s.font || words.font; return s.p ? { ...s.p, bw, small: bw ? (s.p.smallGray ||= gray(s.p.small, s.p.small.width, s.p.small.height)) : s.p.small, id: [bw, s.p.id, s.layout === 'full' || s.layout === 'live' ? '' : s.text, f].join('|'), pid: bw + s.p.id, caption: s.text || '', font: f, s: { ...s, font: f } } : { id: 'text', s: { ...s, font: f } } })
    const key = JSON.stringify([list.map(p => [p.id, p.s.layout, p.s.text, p.s.fit, p.s.focus, p.s.size, p.s.pos, p.s.color, p.s.bg, p.s.hold]), tl.scenes, tl.opening, tl.ending, tl.quiet, words])
    if (key === this.key) return
    this.key = key; this.dropScenes(); this.dropMoving(); this.photos = list; this.tl = tl; this.words = words; this.pics = list.filter(p => p.blob)
    this.hero = Boolean(OPEN3D.includes(tl.opening) && tl.start > 4 && tl.scenes[0]?.from === 0 && list[0]?.blob && !list[0].clip && /^(rope|carousel|table|wall|hall)$/.test(tl.scenes[0].layout)) // the opening ends in the first photo, and the movie comes out of it
    const ids = new Set(list.map(p => p.id)); for (const m of [this.hi, this.lo]) for (const [k, x] of m) if (!ids.has(x.id)) { x.map.dispose(); m.delete(k) }
    this.wordTex?.forEach(x => x?.map.dispose()); this.wordTex = [words.title, words.subtitle, words.end, words.endSub].map((s, i) => s ? this.words3(s, i % 2 === 0, words.font) : null)
  }
  words3(s, big, face) {
    const size = big ? 200 : 92, font = big ? `700 ${size}px "${face || 'KtavYad'}", cursive` : `600 ${size}px "${/Karantina|Fredoka|Suez One|Suez One|Permanent/.test(face || '') ? 'Fredoka Variable' : 'Frank Ruhl Libre'}", Georgia, serif`
    const probe = cnv(8, 8, () => {}).getContext('2d'); probe.font = font
    const lines = []; let cur = ''; for (const w of s.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (probe.measureText(n).width > 1800 && cur) { lines.push(cur); cur = w } else cur = n } lines.push(cur)
    const lh = size * 1.25, W = Math.min(2040, Math.ceil(Math.max(...lines.map(l => probe.measureText(l).width))) + 160), H = Math.ceil(lines.length * lh + size * 0.5)
    const c = cnv(W, H, g => { g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26; g.shadowOffsetY = 6; lines.forEach((l, i) => { const y = size * 0.25 + lh * (i + 0.5); if (big) { const q = g.createLinearGradient(0, y - size * 0.45, 0, y + size * 0.45); ['#fffbe8', '#ffe09a', '#dfa544', '#ffeab4', '#c98a34'].forEach((c, j) => q.addColorStop([0, 0.4, 0.56, 0.74, 1][j], c)); g.fillStyle = q } else g.fillStyle = '#ffe9c4'; g.fillText(l, W / 2, y) }) })
    const k = big ? Math.min(0.0021, 1.7 * this.aspect / W) : Math.min(0.00125, 1.5 * this.aspect / W); return { map: tex(c), w: W * k, h: H * k }
  }
  // ---- textures: a small print is always there, the sharp one is made just before it is needed ----
  low(p, kind) { const k = p.id + kind; let x = this.lo.get(k); if (!x) { x = { id: p.id, map: tex(paintPrint(p, kind, p.small, 300)) }; this.lo.set(k, x) } return x.map }
  want(p, kind) {
    if (!p?.blob) return null
    const k = p.id + kind; if (this.hi.has(k)) { const x = this.hi.get(k); this.hi.delete(k); this.hi.set(k, x); return null }
    if (this.loading.has(k)) return this.loading.get(k)
    const job = decode(p).then(b => {
      const c = paintPrint(p, kind, b); b.close?.(); this.loading.delete(k); if (this.dead) return
      const map = tex(c); this.r.initTexture(map); this.hi.set(k, { id: p.id, map })
      while (this.hi.size > 9) { const [o, x] = this.hi.entries().next().value; x.map.dispose(); this.hi.delete(o) }
    }).catch(() => { this.loading.delete(k) })
    this.loading.set(k, job); return job
  }
  // A slide that is a video clip: its print is painted again with every new frame. frameOf comes from the player (clips.js).
  clipMap(p, kind, i) {
    const f = this.frameOf?.(i); if (!f) return null; const k = i + p.id + kind; let x = this.moving.get(k)
    if (!x) { x = clipPrint(p, kind, p.small); x.map = tex(x.c); x.map.generateMipmaps = false; x.map.minFilter = THREE.LinearFilter; this.moving.set(k, x); if (this.moving.size > 4) { const [o, y] = this.moving.entries().next().value; y.map.dispose(); this.moving.delete(o) } }
    if (x.stamp !== f.stamp) { x.stamp = f.stamp; x.put(f.img); x.map.needsUpdate = true } return x.map
  }
  mapOf(p, kind, i, sharp) { return (sharp && p.clip && this.clipMap(p, kind, i)) || (sharp && this.hi.get(p.id + kind)?.map) || this.low(p, kind) }
  kindAt(i) { const sc = this.tl.scenes.find(x => i >= x.from && i < x.from + x.size); return sc && KIND[sc.layout] }
  layoutAt(i) { return this.tl.scenes.find(x => i >= x.from && i < x.from + x.size)?.layout }
  need(t) { const s = at(this.tl, t), i = s.part === 'scene' ? s.i : s.part === 'intro' ? 0 : this.tl.count - 1; return [0, 1, -1, 2].flatMap(d => { const k = this.kindAt(i + d), p = this.photos[i + d]; return k ? [this.want(p, k), p?.blob && !p.clip && this.layoutAt(i + d) === 'live' ? cutOf(p).job : null] : null }) }
  async ready(t) { await Promise.all(this.need(t)); if (this.hero && !PLATES[this.tl.opening] && t < this.tl.start + 1) await this.want(this.photos[0], 'raw'); if (this.tl?.opening === 'book' && t < this.tl.start) await sharpen(this, this.keep('openbook0', () => buildOpening(this, 'book', 0))); else if (PLATES[this.tl?.opening] && t < this.tl.start) await this.keep('open' + this.tl.opening + 0, () => buildOpening(this, this.tl.opening, 0)).wait }

  // ---- scenes ----
  dropMoving() { for (const x of this.moving.values()) x.map.dispose(); this.moving.clear() }
  dropScenes() { for (const s of this.scenes.values()) this.free(s); this.scenes.clear() }
  free(s) { s.scene.traverse(o => { if (o.geometry && o.geometry !== quad && o.geometry !== sheet) o.geometry.dispose(); o.material?.dispose?.() }); s.own.forEach(t => t.dispose()) }
  keep(k, make) { let s = this.scenes.get(k); if (!s) { s = make(); this.scenes.set(k, s); if (this.scenes.size > 4) { const [o, x] = this.scenes.entries().next().value; this.free(x); this.scenes.delete(o) } } return s }
  drawScene(sc, ts) { const S = this.keep(sc.from + sc.layout + (sc.style || ''), () => sc.layout === 'live' && this.photos[sc.from].blob ? buildLive(this, sc) : sc.layout === 'full' || sc.layout === 'live' ? this.buildFull(sc) : buildScene(this, sc)); if (S.live) drawLive(this, S, ts); else if (S.full) this.drawFull(S, ts); else drawScene(this, S, ts) }
  open(kind, t, L, i) { const S = this.keep('open' + kind + i, () => buildOpening(this, kind, i)); sharpen(this, S); drawOpening(this, S, kind, t, L, i) }
  // One slide on the whole screen: a photo (whole on a soft background, or filling the screen), words, or both.
  page(style, add, A, S) { // the paper of a classic page
    const bg = tex(cnv(Math.round(720 * Math.max(1, A)), Math.round(720 / Math.min(1, A)), (g, w, h) => {
      if (style === 'chalk' || style === 'crayon') schoolPage(g, w, h, style, S.sc?.seed || 3, !S.sc)
      else if (style === 'white') { const q = g.createRadialGradient(w / 2, h * 0.45, h * 0.1, w / 2, h / 2, Math.hypot(w, h) * 0.55); q.addColorStop(0, '#f1ede5'); q.addColorStop(1, '#ddd5c8'); g.fillStyle = q; g.fillRect(0, 0, w, h) }
      else { const q = g.createRadialGradient(w / 2, h * 0.45, h * 0.05, w / 2, h / 2, Math.hypot(w, h) * 0.55); q.addColorStop(0, '#1b1815'); q.addColorStop(1, '#080706'); g.fillStyle = q; g.fillRect(0, 0, w, h) }
    })); S.own.push(bg); return add(bg, 2 * A * 1.12, 2.24)
  }
  // One line of small, wide-set letters under a photo.
  line(text, font, color, bold) {
    const F = `${bold ? 700 : 500} ${bold ? 118 : 92}px "${font || 'Frank Ruhl Libre'}", Georgia, serif`, pr = pen(cnv(8, 8)); pr.font = F; const w = Math.min(3000, Math.ceil(pr.measureText(text).width) + 60)
    return cnv(w, 150, g => { g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, w / 2, 78, w - 20) })
  }
  buildPage(sc) {
    const p = this.photos[sc.from], s = p.s, A = this.aspect, S = { scene: new THREE.Scene(), own: [], sc, full: true, p, layout: 'full', classic: sc.style }, white = sc.style === 'white' || sc.style === 'crayon', school = sc.style === 'chalk' || sc.style === 'crayon', tall = A < 0.9
    const add = (map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = S.scene.children.length; S.scene.add(m); return m }
    S.bg = this.page(sc.style, add, A, S)
    if (!p.blob) {
      const c = paintWords(s.text, { font: s.font, color: s.color || (white ? '#2b2622' : '#f4dfae'), size: s.size || 's', aspect: A, strip: false, plain: white }), map = tex(c); S.own.push(map); const h = 2 * A * c.height / c.width; S.ty = s.pos === 'top' ? 0.93 - h / 2 : s.pos === 'bottom' ? -0.93 + h / 2 : 0; S.text = add(map, 2 * A, h); return S
    }
    const a = p.w / p.h, words = (s.text || '').replace(/\s+/g, ' ').trim(), H = words ? 1.5 : 1.68, W = 2 * A * (school && !tall ? 0.7 : tall ? 0.88 : 0.84), h = Math.min(H, W / a), w = h * a; S.w = w; S.h = h; S.y = words ? 0.1 : 0; S.slack = [0, 0]
    S.sh = add(this.art.shadow, w * 1.4, h * 1.4, { opacity: white ? 0.34 : 0.7 }); S.edge = white ? 0.05 : 0.07
    S.tilt = school ? (sc.seed % 2 ? 1 : -1) * (0.012 + 0.012 * (sc.seed % 3)) : 0; if (white || school) S.line = add(null, w + S.edge, h + S.edge, { color: 0xfbf9f4 }); else { S.line = add(null, w + S.edge, h + S.edge, { color: 0xc9a45c }); S.line2 = add(null, w + S.edge - 0.012, h + S.edge - 0.012, { color: 0x0d0b0a }) }
    S.photo = add(this.low(p, 'raw'), w, h)
    if (school) S.tape = [-1, 1].map(d => { const m = add(null, 0.24, 0.07, { color: [0xf7d154, 0x8ed0f5, 0xf59ab5, 0xa6dc8b][(sc.seed + (d > 0)) % 4], opacity: 0.86 }); m.userData = d; return m })
    if (words) { const c = this.line(words, s.font, s.color && s.color !== '#ffffff' ? s.color : white ? '#3a332c' : school ? '#ffffff' : '#ecd49a', school), map = tex(c); S.own.push(map); const k = Math.min((school ? 0.17 : 0.135) / c.height, 2 * A * 0.9 / c.width); S.text = add(map, c.width * k, c.height * k); written(S.text); S.ty = S.y - h / 2 - 0.045 - c.height * k * 0.62 }
    return S
  }
  buildFull(sc) {
    if (sc.style && sc.style !== 'cinema') return this.buildPage(sc)
    const p = this.photos[sc.from], s = p.s, A = this.aspect, S = { scene: new THREE.Scene(), own: [], sc, full: true, p, layout: 'full' }, r = rnd(sc.seed)
    const add = (map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = S.scene.children.length; S.scene.add(m); return m }
    const near = p.blob ? p : [1, -1, 2, -2, 3, -3].map(d => this.photos[sc.from + d]).find(x => x?.blob)
    const grad = { night: ['#0b1030', '#2b1f5c'], rose: ['#5b1c3f', '#c96a7f'], forest: ['#0f2f2a', '#4d8a6a'], gold: ['#4a2b10', '#c08a3e'], paper: ['#f6efe0', '#e4d6bb'] }[s.bg]
    const bg = tex(cnv(320, Math.round(320 / A), (g, w, h) => { if (near && (p.blob || !grad)) { const k = Math.max(w / near.small.width, h / near.small.height) * 1.15; g.imageSmoothingQuality = 'high'; g.drawImage(soft(near.small, near.small.width, near.small.height, p.blob ? 0.45 : 0.55), w / 2 - near.small.width * k / 2, h / 2 - near.small.height * k / 2, near.small.width * k, near.small.height * k) } else { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, (grad || ['#0b1030'])[0]); q.addColorStop(1, (grad || [0, '#2b1f5c'])[1]); g.fillStyle = q; g.fillRect(0, 0, w, h) } })); S.own.push(bg)
    S.bg = add(bg, 2 * A * 1.12, 2.24)
    if (p.blob) {
      const a = p.w / p.h, fill = s.fit === 'fill'; S.fill = fill
      const h = fill ? Math.max(2, 2 * A / a) : Math.min(1.9, 1.9 * A / a), w = h * a
      if (!fill) { S.sh = add(this.art.shadow, w * 1.52, h * 1.52, { opacity: 0.85 }); S.line = add(null, w + 0.03, h + 0.03, { color: 0xfffaf0 }) }
      S.photo = add(this.low(p, 'raw'), w, h); S.w = w; S.h = h
      S.slack = [Math.max(0, w - 2 * A) / 2, Math.max(0, h - 2) / 2]
    } else S.dots = Array.from({ length: 26 }, (_, i) => { const q = 0.1 + r() * 0.35, m = add(i % 2 ? this.art.disc : this.art.glow, q, q, { color: s.bg === 'paper' ? 0xd0a860 : 0xffd9a0, opacity: 0.1 + r() * 0.16, blending: THREE.AdditiveBlending }); m.userData = { x: (r() * 2 - 1) * A, y: r() * 2 - 1, p: r() * 6 }; return m })
    if (s.text) {
      const strip = Boolean(p.blob), c = paintWords(s.text, { font: s.font, color: s.color || (s.bg === 'paper' && !strip ? '#1d2440' : '#ffffff'), size: s.size, aspect: A, strip }), map = tex(c); S.own.push(map)
      const h = 2 * A * c.height / c.width, pos = s.pos || (strip ? 'bottom' : 'middle'); S.ty = pos === 'top' ? 0.93 - h / 2 : pos === 'bottom' ? -0.93 + h / 2 : 0
      if (strip) { S.veil = add(this.art.shadow, 2 * A * 1.7, h * 2.6, { opacity: 0.8 }); S.veil.position.y = S.ty }
      S.text = add(map, 2 * A, h); written(S.text)
    }
    return S
  }
  drawFull(S, ts) {
    const D = S.sc.t1 - S.sc.t0, u = clamp(ts / D, 0, 1.3), dir = S.sc.from % 2 ? 1 : -1
    if (S.classic) {
      if (S.photo) { S.photo.material.map = this.mapOf(S.p, 'raw', S.sc.from, true); const z = lerp(0.955, 1, u), e = S.edge; for (const [m, w, h] of [[S.sh, S.w * 1.4, S.h * 1.4], [S.line, S.w + e, S.h + e], [S.line2, S.w + e - 0.012, S.h + e - 0.012], [S.photo, S.w, S.h]]) if (m) { m.scale.set(w * z, h * z, 1); m.position.set(0, S.y - (m === S.sh ? 0.03 : 0), 0); m.rotation.z = S.tilt || 0 }
        S.tape?.forEach(m => { const d = m.userData, c = Math.cos(S.tilt), q = Math.sin(S.tilt), x = d * S.w * z * 0.47, y = S.h * z * 0.5; m.position.set(x * c - y * q, S.y + x * q + y * c, 0); m.rotation.z = S.tilt - d * 0.6 }) }
      if (S.text) { const e = ease((ts - 0.4) / 1); S.text.position.y = S.ty - (1 - e) * 0.03; S.text.material.opacity = Math.min(1, e * 4); if (S.text.userData.w) S.text.userData.w.value = ease((ts - 0.4) / 1.3) } this.r.render(S.scene, this.fcam); return
    }
    S.bg.position.x = dir * lerp(-0.05, 0.05, u)
    if (S.photo) {
      const map = this.mapOf(S.p, 'raw', S.sc.from, true); S.photo.material.map = map
      const z = S.fill ? lerp(1.0, 1.07, dir > 0 ? u : 1 - Math.min(1, u)) : lerp(0.965, 1, u), f = (S.p.s.focus ?? 38) / 100
      const x = S.fill ? (0.5 - (S.slack[0] > 0 ? f : 0.5)) * 2 * S.slack[0] + dir * lerp(-0.012, 0.012, u) : 0, y = S.fill ? (S.slack[1] > 0 ? (f - 0.5) * 2 * S.slack[1] : 0) : 0
      for (const [m, w, h] of [[S.sh, S.w * 1.52, S.h * 1.52], [S.line, S.w + 0.03, S.h + 0.03], [S.photo, S.w, S.h]]) if (m) { m.scale.set(w * z, h * z, 1); m.position.set(x, y - (m === S.sh ? 0.03 : 0), 0) }
    }
    S.dots?.forEach(m => { const q = m.userData; m.position.set(q.x + Math.sin(ts * 0.2 + q.p) * 0.1, q.y + Math.sin(ts * 0.33 + q.p) * 0.09, 0) })
    if (S.text) { const e = ease((ts - 0.35) / 0.9); S.text.position.y = S.ty - (1 - e) * 0.09; S.text.material.opacity = Math.min(1, e * 4); S.text.userData.w.value = ease((ts - 0.35) / 1.25); if (S.veil) S.veil.material.opacity = 0.8 * e }
    S.air?.userData.tick(ts, this.H()); this.r.render(S.scene, this.fcam)
  }

  // A candle in a dark room, with the name above it. a, b: which two lines of words.
  candle(ts, L, a, b) {
    let S = this.scenes.get('candle' + a); const A = this.aspect
    if (!S) {
      S = { scene: new THREE.Scene(), own: [] }; const add = (map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = S.scene.children.length; S.scene.add(m); return m }, glow = { blending: THREE.AdditiveBlending }
      const bg = tex(cnv(256, 256, (g, w, h) => { const q = g.createRadialGradient(w / 2, h * 0.72, 4, w / 2, h * 0.72, h * 0.85); q.addColorStop(0, '#4c2f1b'); q.addColorStop(0.45, '#20151a'); q.addColorStop(1, '#0a0a12'); g.fillStyle = q; g.fillRect(0, 0, w, h) }))
      const wax = tex(cnv(128, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#b99b78'); q.addColorStop(0.4, '#fff3dc'); q.addColorStop(1, '#9c7c5b'); g.fillStyle = q; g.beginPath(); g.roundRect(8, 26, w - 16, h, 12); g.fill(); g.beginPath(); g.ellipse(w / 2, 28, w / 2 - 8, 11, 0, 0, 7); g.fillStyle = '#ffe2ac'; g.fill(); const f = g.createLinearGradient(0, 30, 0, h * 0.7); f.addColorStop(0, 'rgba(255,170,70,.55)'); f.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = f; g.fillRect(8, 30, w - 16, h * 0.7); g.strokeStyle = '#3a2618'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 28); g.quadraticCurveTo(w / 2 + 3, 16, w / 2 + 1, 4); g.stroke() }))
      const fire = tex(cnv(128, 256, (g, w, h) => { const drop = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(w / 2, h * (0.94 - 0.88 * k)); g.bezierCurveTo(w / 2 + 34 * k, h * (0.94 - 0.5 * k), w / 2 + 52 * k, h * 0.93, w / 2, h * 0.95); g.bezierCurveTo(w / 2 - 52 * k, h * 0.93, w / 2 - 34 * k, h * (0.94 - 0.5 * k), w / 2, h * (0.94 - 0.88 * k)); g.fill() }; g.shadowColor = '#ff9a2e'; g.shadowBlur = 18; drop(1, '#ffb347'); g.shadowBlur = 8; g.shadowColor = '#ffe9a8'; drop(0.76, '#ffdf86'); drop(0.5, '#fffbe6') }))
      S.own.push(bg, wax, fire); add(bg, 2 * A, 2); S.dots = Array.from({ length: 22 }, (_, i) => { const r = rnd(i + 31), m = add(this.art.glow, 0.03 + r() * 0.05, 0.03 + r() * 0.05, { color: hdr('#ffc98a', 2), ...glow }); m.userData = [(r() * 2 - 1) * A, r(), r() * 6, 0.02 + r() * 0.03]; return m })
      S.halo = add(this.art.glow, 2.2, 2.2, { color: 0xff9a3c, ...glow }); S.wax = add(wax, 0.24, 0.52); S.wax.position.y = -0.76; S.core = add(this.art.glow, 0.5, 0.5, { color: 0xffd28a, ...glow }); S.fire = add(fire, 0.11, 0.24); S.fire.material.color.setScalar(2.6); this.scenes.set('candle' + a, S)
    }
    const fl = 1 + 0.05 * Math.sin(ts * 7.3) + 0.035 * Math.sin(ts * 12.7 + 1) + 0.03 * Math.sin(ts * 3.1), sw = 0.035 * Math.sin(ts * 2.3) + 0.02 * Math.sin(ts * 5.9), on = ease((ts - 0.1) / 1.4)
    S.fire.scale.set(0.11, 0.24 * fl * on + 0.001, 1); S.fire.rotation.z = sw; S.fire.position.set(-sw * 0.1, -0.52 + 0.12 * fl * on - 0.02, 0); S.core.position.y = S.halo.position.y = -0.41; S.core.material.opacity = 0.8 * on * fl; S.halo.material.opacity = 0.34 * on * fl
    S.dots.forEach(m => { const [x, y, p, v] = m.userData, q = (y + ts * v) % 1; m.position.set(x + Math.sin(ts * 0.4 + p) * 0.05, q * 2 - 1, 0); m.material.opacity = 0.5 * on * Math.sin(Math.PI * q) })
    this.r.render(S.scene, this.fcam); const w = ease((ts - 1) / 1.6) * (1 - clamp((ts - L + 0.9) / 0.8)); this.put(this.text, a, 0.38, w, lerp(0.97, 1.02, ts / L)); this.put(this.sub, b, -0.02, w * ease((ts - 2) / 1.2))
  }
  // The classic title: two thin lines that open from the middle, the name, and a small line under it.
  card(ts, L, end) {
    const A = this.aspect, style = this.tl.page, white = style === 'white' || style === 'crayon', W = this.words, S = this.keep('card' + end + style, () => {
      const S = { scene: new THREE.Scene(), own: [] }, add = (map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = S.scene.children.length; S.scene.add(m); return m }
      const near = this.pics[end ? this.pics.length - 1 : 0]
      if (style === 'cinema' && near) { const s = near.small, k = Math.max(480 * A / s.width, 480 / s.height) * 1.12, bg = tex(cnv(Math.round(480 * A), 480, (g, w, h) => { g.drawImage(soft(s, s.width, s.height, 0.32), w / 2 - s.width * k / 2, h / 2 - s.height * k / 2, s.width * k, s.height * k) })); S.own.push(bg); S.bg = add(bg, 2 * A * 1.1, 2.2) } else S.bg = this.page(style === 'cinema' ? 'black' : style, add, A, S)
      const title = (end ? W.end : W.title) || '', sub = (end ? W.endSub : W.subtitle) || '', ink = white ? '#2b2622' : style === 'chalk' ? '#ffffff' : '#f3dca6', F = `600 150px "${W.font || 'Frank Ruhl Libre'}", Georgia, serif`, pr = pen(cnv(8, 8)); pr.font = F
      const rows = []; let cur = ''; for (const w of title.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (cur && pr.measureText(n).width > (A > 1.2 ? 1500 : 760)) { rows.push(cur); cur = w } else cur = n } if (cur) rows.push(cur)
      if (rows.length) { const w = Math.ceil(Math.max(...rows.map(x => pr.measureText(x).width))) + 80, h = rows.length * 180 + 40, map = tex(cnv(w, h, g => { g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; rows.forEach((x, i) => g.fillText(x, w / 2, 20 + 180 * (i + 0.5))) })), k = Math.min(0.0021, 2 * A * (/chalk|crayon/.test(style) && A > 1 ? 0.62 : 0.86) / w); S.own.push(map); S.t = add(map, w * k, h * k); S.th = h * k } else S.th = 0
      if (sub) { const c = this.line(sub, 'Frank Ruhl Libre', white ? '#6b6056' : '#d8cdb8'), map = tex(c), k = Math.min(0.00115, 2 * A * 0.8 / c.width); S.own.push(map); S.s = add(map, c.width * k, c.height * k) }
      S.a = add(null, 1, 0.004, { color: white ? 0x9a8a6c : 0xc9a45c }); S.b = add(null, 1, 0.004, { color: white ? 0x9a8a6c : 0xc9a45c }); return S
    })
    const o = ease((ts - 0.2) / 1.3), a = ease((ts - 0.8) / 1.1), gap = S.th / 2 + 0.07, y = S.s ? 0.07 : 0, len = Math.min(1.5 * A, 1.9) * 0.62; S.bg.scale.set(2 * A * (1.12 + 0.03 * ts / L), 2.24 * (1 + 0.03 * ts / L), 1)
    S.a.scale.x = S.b.scale.x = Math.max(0.001, len * o); S.a.position.y = y + gap; S.b.position.y = y - gap; if (S.t) { S.t.position.y = y; S.t.material.opacity = a } if (S.s) { S.s.position.y = y - gap - 0.12; S.s.material.opacity = ease((ts - 1.5) / 1) } this.r.render(S.scene, this.fcam)
  }
  // Red curtain that opens on the first scene; and the 3-2-1 leader of an old film.
  flat(kind) {
    let S = this.scenes.get(kind); if (S) return S; S = { scene: new THREE.Scene(), own: [] }; const A = this.aspect
    const add = (map, w, h, o = {}) => { const m = new THREE.Mesh(quad, basic({ map, transparent: true, depthTest: false, depthWrite: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = S.scene.children.length; S.scene.add(m); S.own.push(map); return m }
    if (kind === 'curtain') {
      const cl = tex(cnv(1024, 512, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 0.52 + 0.3 * Math.sin(x / 1024 * 6.283 * 9) + 0.12 * Math.sin(x / 1024 * 6.283 * 23 + 1); g.fillStyle = `rgb(${40 + 170 * v | 0},${4 + 22 * v | 0},${12 + 30 * v | 0})`; g.fillRect(x, 0, 1, h) } const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(0.25, 'rgba(0,0,0,0)'); q.addColorStop(0.8, 'rgba(0,0,0,.1)'); q.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a441'; g.fillRect(0, h - 26, w, 8); for (let x = 0; x < w; x += 10) g.fillRect(x, h - 20, 5, 20) }))
      S.l = add(cl, A * 1.08, 2.1); S.r = add(cl, A * 1.08, 2.1); S.spot = add(this.art.glow, 2.6 * Math.min(1.4, A), 2.4, { color: 0xffd9a0, blending: THREE.AdditiveBlending }); S.own.pop()
    } else { S.c = cnv(Math.round(720 * Math.max(1, A)), Math.round(720 / Math.min(1, A)), () => {}); S.map = tex(S.c); add(S.map, 2 * A, 2) }
    this.scenes.set(kind, S); return S
  }
  drawIntro(ts) {
    const kind = this.tl.opening, L = this.tl.start, A = this.aspect; if (OPEN3D.includes(kind)) { this.open(kind, ts, L, 0); return }
    if (kind === 'curtain') {
      const S = this.flat(kind), o = ease((ts - L + 1.9) / 1.9); if (o > 0 && this.tl.scenes[0]) { this.drawScene(this.tl.scenes[0], 0); this.r.clearDepth() } S.l.position.x = -A / 2 - o * A * 1.06; S.r.position.x = A / 2 + o * A * 1.06; S.l.scale.x = S.r.scale.x = A * 1.08 * (1 - o * 0.25); const sway = Math.sin(ts * 1.3) * 0.006; S.l.position.x += sway; S.r.position.x -= sway
      const a = ease((ts - 0.5) / 1.2) * (1 - clamp((ts - L + 2) / 0.6)); S.spot.material.opacity = 0.42 * a; this.r.autoClear = false; this.r.render(S.scene, this.fcam); this.put(this.text, 0, 0.1, a, lerp(0.95, 1.04, ts / L)); this.put(this.sub, 1, -0.32, a * ease((ts - 1.3) / 0.9)); return
    }
    if (kind === 'candle') { this.candle(ts, L, 0, 1); return }
    if (kind === 'simple') { this.card(ts, L, 0); return }
    const S = this.flat('film'), g = pen(S.c), w = S.c.width, h = S.c.height, one = 0.85, count = ts < one * 3, r = rnd(Math.floor(ts * 24) + 1), jy = (r() - 0.5) * 3
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = count ? '#d8cbb0' : '#1c130c'; g.fillRect(0, 0, w, h); g.translate(0, jy)
    if (count) { const u = (ts % one) / one, m = Math.min(w, h); g.fillStyle = 'rgba(60,45,30,.35)'; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, w + h, -Math.PI / 2, -Math.PI / 2 + u * 6.2832); g.fill(); g.strokeStyle = '#33261a'; g.lineWidth = 5; for (const q of [0.34, 0.4]) { g.beginPath(); g.arc(w / 2, h / 2, m * q, 0, 7); g.stroke() } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.fillStyle = '#261a10'; g.font = `700 ${m * 0.46}px "Secular One", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(3 - Math.floor(ts / one)), w / 2, h / 2 + m * 0.03) }
    else { const q = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.6); q.addColorStop(0, '#5a3d22'); q.addColorStop(1, '#130c07'); g.fillStyle = q; g.fillRect(0, -5, w, h + 10) }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${count ? '40,28,16' : '255,235,200'},${0.15 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 4) } for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(${count ? '50,35,20' : '255,235,200'},.25)`; g.fillRect(r() * w, 0, 1.4, h) }
    S.map.needsUpdate = true; this.r.render(S.scene, this.fcam); const a = ease((ts - one * 3 - 0.1) / 0.8); this.put(this.text, 0, 0.1, a, lerp(0.97, 1.03, ts / L)); this.put(this.sub, 1, -0.32, a * ease((ts - one * 3 - 0.8) / 0.8))
  }
  // Words over the picture, drawn at once so that they glow and cross-fade with it.
  put(mesh, x, y, a, s = 1) {
    const w = this.wordTex?.[x]; if (!w || a <= 0.003) return; if (mesh.material.map !== w.map) { mesh.material.map = w.map; mesh.material.needsUpdate = true }
    mesh.scale.set(w.w * s, w.h * s, 1); if (mesh === this.text) this.foot = y - w.h * s * 0.4; else if (this.foot != null && x % 2) { y = Math.max(-1 + w.h * 0.36, Math.min(y, this.foot - w.h * 0.3)); this.foot = null } mesh.position.y = y; mesh.material.opacity = a; this.text.visible = mesh === this.text; this.sub.visible = mesh === this.sub; this.r.clearDepth(); this.r.render(this.letters, this.fcam)
  }
  // Where the words of slide i are on the screen now (0..1), so they can be typed right there.
  spot(i, t) { const o = this.spotIn(i, t), k = 1 - (this.post.band || 0); return o && { ...o, y: o.y * k, h: o.h * k } }
  spotIn(i, t) {
    const s = at(this.tl, t); if (s.part !== 'scene' || s.i !== i) return null; const S = this.scenes.get(s.scene.from + s.scene.layout + (s.scene.style || '')), A = this.aspect; if (!S) return null
    const flat = (x, y, w, h, on) => ({ x: (x / A + 1) / 2, y: (1 - y) / 2, w: w / A / 2, h: h / 2, r: 0, on })
    if (S.live) return S.behind && S.c && !S.u.fr.value ? flat(0, (S.u.wd.value.y - 0.5) * S.h, S.w * 0.9, 0.24, 'dark') : flat(0, S.ty ?? -0.8, Math.min(1.5 * A, 2.4), 0.17, 'dark')
    if (S.full) return S.classic ? flat(0, S.photo ? S.ty ?? S.y - S.h / 2 - 0.12 : S.ty || 0, Math.min(1.5 * A, 1.7), 0.14, S.classic === 'black' || S.classic === 'chalk' ? 'dark' : 'light') : flat(0, S.ty ?? -0.8, Math.min(1.6 * A, 2.6), 0.17, 'dark')
    const o = S.items?.[i - s.scene.from]; if (!o) return null; o.g.updateWorldMatrix(true, false); const film = o.kind === 'film', h = film ? o.s.h * 0.17 : 0.15, y = film ? -o.s.h * 0.33 : o.s.cap ? -o.s.h / 2 + o.s.cap / 2 : -o.s.h / 2 + 0.1, p = (a, b) => { const v = new THREE.Vector3(a, b, 0.01).applyMatrix4(o.g.matrixWorld).project(this.cam); return [(v.x + 1) / 2, (1 - v.y) / 2] }
    const [x0, y0] = p(-o.s.w * 0.46, y), [x1, y1] = p(o.s.w * 0.46, y), [xa, ya] = p(0, y + h / 2), [xb, yb] = p(0, y - h / 2); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.hypot(x1 - x0, (y1 - y0) / A), h: Math.hypot(yb - ya, (xb - xa) * A), r: Math.atan2((y1 - y0) / A, x1 - x0) * 57.3, on: o.kind === 'white' ? 'light' : 'dark' }
  }
  // The scene q (-1 = the opening) at a time that may be a little after its end: used under a cross-fade.
  part(q, t) { if (q < 0) { this.drawIntro(t); return } const sc = this.tl.scenes[q]; this.drawScene(sc, t - sc.t0) }
  draw(t) {
    const r = this.r, v = r.getSize(new THREE.Vector2()), P = this.post; r.setRenderTarget(null); r.setClearColor(0x05060f, 1); r.clear(); if (!this.pics.length || !this.tl) return
    P.resize(v.x, v.y); this.hh = v.y; this.need(t); const s = at(this.tl, t), tl = this.tl; let mix = 0, q = -2, dark = 0, flash = 0; const layout = s.part === 'scene' ? s.scene.layout : ''
    if (s.part === 'scene') { q = s.q - 1; if ((q >= 0 || tl.start > 0) && !(q < 0 && tl.opening === 'curtain')) mix = 1 - ease(s.t / (this.hero && q < 0 ? 0.45 : CROSS)) } else if (s.part === 'outro') { q = tl.scenes.length - 1; mix = 1 - ease(s.t / CROSS) }
    if (mix > 0.002) { r.setRenderTarget(P.b); r.clear(); this.flash = 0; this.part(q, t); flash = this.flash * mix } else mix = 0
    r.setRenderTarget(P.a); r.clear(); this.flash = 0; const n = this.shutter || 0, near = s.part === 'scene' && Math.min(t - tl.times[s.i], tl.times[s.i + 1] - t) < 1.3
    if (n > 1 && (near || s.part === 'intro')) { // the open shutter of a film camera: several moments in one frame
      for (let k = 0; k < n; k++) { r.setRenderTarget(P.a); r.clear(); const tk = t + (k / (n - 1) - 0.5) * 0.014; if (s.part === 'intro') this.drawIntro(Math.max(0, tk)); else this.part(s.q, tk); P.gather(k, n) } P.scatter(); if (s.part === 'intro') dark = 1 - out(t / 0.8); else { if (tl.end === tl.body) dark = ease((t - tl.end + 0.8) / 0.75); if (!tl.start) dark = Math.max(dark, 1 - out(t / 0.7)) }
    } else if (s.part === 'intro') { this.drawIntro(t); dark = 1 - out(t / 0.8) }
    else if (s.part === 'outro') { const L = tl.end - tl.body; if (tl.ending === 'candle') this.candle(s.t, L, 2, 3); else if (tl.ending === 'simple') this.card(s.t, L, 1); else this.open(tl.ending, s.t, L, 1); dark = ease((s.t - L + 1.2) / 1.1) }
    else { this.part(s.q, t); if (tl.end === tl.body) dark = ease((t - tl.end + 0.8) / 0.75); if (!tl.start) dark = Math.max(dark, 1 - out(t / 0.7)) }
    P.finish({ mix, plain: this.hero && q < 0, t, vig: (s.part === 'scene' ? /white|chalk|crayon/.test(s.scene.style) : /white|chalk|crayon/.test(tl.page) && (s.part === 'intro' ? tl.opening : tl.ending) === 'simple') ? 0.08 : VIG[layout] ?? 0.6, dark: clamp(dark), tint: TINT[layout], flash: Math.max(flash, this.flash) }); this.flash = 0
    if (this.sung) this.lyr.draw(r, this.fcam, t, v.x, v.y, P.band, dark)
    this.mark.visible = !!this.watermark; this.bigMark.visible = !!this.heavy; if (this.watermark || this.heavy) { r.clearDepth(); r.render(this.front, this.fcam) }
  }
  // How long one frame of the finished movie takes on this device (ms). A weak device gets the light mode.
  async measure(w, h) {
    const back = this.r.getSize(new THREE.Vector2()), gl = this.r.getContext(), px = new Uint8Array(4), n = 7; this.size(w, h); const one = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let ms = 0
    for (let pass = 0; pass < 2; pass++) { for (let i = 0; i <= n; i++) { const t = this.tl.end * (i + 0.5) / (n + 1); await this.ready(t); this.draw(t); one(); const t0 = performance.now(); this.draw(t + 0.03); one(); if (i) ms += performance.now() - t0; await new Promise(r => setTimeout(r)) } ms /= n; if (ms < 110 || this.post.light) break; this.post.light = true; this.post.w = 0; ms = 0 }
    this.size(back.x, back.y); return ms
  }
  size(w, h) { this.r.setSize(w, h, false) }
  dispose() { this.dead = true; this.lyr?.dispose(); this.post.dispose(); this.dropScenes(); this.dropMoving(); for (const m of [this.hi, this.lo]) for (const x of m.values()) x.map.dispose(); Object.values(this.art).forEach(x => x.dispose()); this.r.dispose(); this.r.forceContextLoss?.() }
}
