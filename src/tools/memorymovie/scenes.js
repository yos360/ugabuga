// The places where the photos live: garden at dusk, neon carousel, wooden table, evening gallery, old cinema, golden hall.
import * as THREE from 'three'
import { rnd, clamp, lerp, ease, out, V, TAN, cnv, tex, basic, hdr, quad, sheet, ADD, paper, motes, beamArt, dusk, wood, leaves, panes, damask, cup, sprig, stars } from './look.js'
import { printSize } from './prints.js'
export const KIND = { rope: 'white', carousel: 'neon', table: 'white', film: 'film', wall: 'white', hall: 'gold', full: 'raw', live: 'raw' }
export const VIG = { rope: 0.62, carousel: 0.7, table: 0.8, wall: 0.72, film: 0.85, hall: 0.7, full: 0.35, live: 0.5 }

const mesh = (S, m, w, h, x = 0, y = 0, z = 0, to = S.scene) => { const q = new THREE.Mesh(quad, m); q.scale.set(w, h, 1); q.position.set(x, y, z); to.add(q); return q }
function print(E, S, i, kind) {
  const p = E.photos[i], s = printSize(p, kind), m = new THREE.Mesh(kind === 'white' ? sheet : quad, paper(E.low(p, kind))); m.scale.set(s.w, s.h, 1)
  const g = new THREE.Group(); g.add(m); let sh = null
  if (kind === 'white') sh = mesh(S, basic({ map: E.art.shadow, transparent: true, opacity: 0.8, depthWrite: false }), s.w * 1.52, s.h * 1.52, 0.03, -0.05, -0.03, g)
  S.scene.add(g); return { g, m, sh, s, i, p, kind, u: m.material.userData.u }
}
const air = (S, o, n) => { const m = motes(n, o); S.scene.add(m); (S.air ||= []).push(m); return m }
// The room and its reflection in a dark shiny floor.
function mirror(S, W, y, alpha, color) { const M = W.clone(); M.scale.y = -1; M.position.y = 2 * y; S.scene.add(M); const f = new THREE.Mesh(quad, basic({ color, transparent: true, opacity: alpha, depthWrite: false })); f.scale.set(90, 90, 1); f.rotation.x = -Math.PI / 2; f.position.y = y; f.renderOrder = 2; S.scene.add(f) }

const BUILD = {
  rope(E, S, I, r, quiet) {
    let x = 0; I.forEach((o, k) => { x += k ? (I[k - 1].s.w + o.s.w) / 2 + 0.36 : 0; o.x = x; o.y = -0.1 * Math.sin(k * 1.9) - 0.04; o.top = o.y + o.s.h / 2 + 0.07; o.ph = r() * 6; o.u.curl.value = 0.022 + r() * 0.02 })
    const sky = dusk(quiet); S.own.push(sky); S.sky = mesh(S, basic({ map: sky, depthWrite: false }), 16 * Math.max(1.05, E.aspect / 1.6), 8.6, 0, 0.1, -7); S.sky.renderOrder = -5
    const pts = [V(-4, 1.15, -0.03), ...I.map(o => V(o.x, o.top, -0.03)), V(x + 4, 1.15, -0.03)], curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const tw = tex(cnv(64, 32, (g, w, h) => { g.fillStyle = '#c9a26c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d5a30'; g.lineWidth = 7; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 21, 0); g.lineTo(i * 21 + 30, h); g.stroke() } g.strokeStyle = 'rgba(255,236,196,.5)'; g.lineWidth = 3; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 21 + 9, 0); g.lineTo(i * 21 + 39, h); g.stroke() } })); tw.wrapS = tw.wrapT = THREE.RepeatWrapping; tw.repeat.set(curve.getLength() * 11, 1); S.own.push(tw)
    S.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40 * pts.length, 0.0125, 8), basic({ map: tw })))
    const pin = tex(cnv(48, 160, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#8a5a2c'); q.addColorStop(0.3, '#e3b377'); q.addColorStop(0.7, '#c58f52'); q.addColorStop(1, '#6d431d'); g.fillStyle = q; g.beginPath(); g.roundRect(4, 2, w - 8, h - 4, 9); g.fill(); g.strokeStyle = 'rgba(70,38,12,.4)'; g.lineWidth = 1.4; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(9 + i * 5, 6); g.lineTo(8 + i * 5.2, h - 8); g.stroke() } g.fillStyle = '#5b5f66'; g.fillRect(2, h * 0.42, w - 4, 11); g.fillStyle = '#d5dae2'; g.fillRect(2, h * 0.42 + 2, w - 4, 3) })); S.own.push(pin)
    for (const o of I) for (const d of o.s.w > 0.9 ? [-0.3, 0.3] : [0]) { mesh(S, basic({ map: E.art.shadow, transparent: true, opacity: 0.6, depthWrite: false }), 0.1, 0.24, d * o.s.w + 0.012, o.s.h / 2 - 0.035, 0.012, o.g); mesh(S, basic({ map: pin, transparent: true }), 0.042, 0.145, d * o.s.w, o.s.h / 2 - 0.012, 0.018, o.g) }
    S.bulbs = []; for (const [z, y, a, sz] of [[-1.5, 1.02, 0.2, 0.42], [-3.2, 1.55, 0.3, 0.5]]) { // strings of light bulbs
      const b0 = [V(-7, y + 0.4, z)]; for (let q = -5; q < x + 9; q += 2.6) b0.push(V(q, y - a, z), V(q + 1.3, y + a, z)); const wire = new THREE.CatmullRomCurve3(b0); S.scene.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 24 * b0.length, 0.007, 5), basic({ color: 0x1b1626 })))
      const nb = Math.round((x + 15) * 1.7); for (let q = 0; q < nb; q++) { const p = wire.getPointAt(q / nb), core = mesh(S, new THREE.MeshBasicMaterial({ map: E.art.ball, color: hdr('#ffc46b', quiet ? 1.5 : 3.4), toneMapped: false, transparent: true, depthWrite: false }), 0.062, 0.078, p.x, p.y - 0.055, z + 0.01), halo = mesh(S, basic({ map: E.art.glow, color: 0xffa648, opacity: quiet ? 0.12 : 0.3, ...ADD }), sz, sz, p.x, p.y - 0.05, z); core.userData = { p: r() * 6, h: halo, c: core.material.color.clone(), a: halo.material.opacity }; S.bulbs.push(core) }
    }
    air(S, { color: '#ffd98a', k: quiet ? 1.1 : 4, size: 0.026, box: [5, 1.9, 3], drift: [0.03, 0.05, 0.01], seed: 2 }, 70)
    air(S, { color: quiet ? '#f4efe6' : '#ffb3c0', k: 0.85, size: 0.036, box: [4.5, 2.4, 2], drift: [-0.13, -0.17, 0.02], kind: 1, seed: 4 }, quiet ? 14 : 30)
  },
  carousel(E, S, I, r) {
    const total = I.reduce((q, o) => q + o.s.w + 0.42, 0); S.R = Math.max(1.75, total / (2 * Math.PI)); let a = 0; const W = new THREE.Group(), cols = ['#38b6ff', '#ff4fb4', '#ffb52e', '#8b5cff']
    I.forEach((o, k) => { const w = (o.s.w + 0.42) / total * 2 * Math.PI; a += k ? w / 2 : 0; o.a = a; a += w / 2; if (!k) a = w / 2 })
    I.forEach((o, k) => {
      const c = cols[k % 4], t = 0.013; for (const [w, h, x, y] of [[o.s.w + t * 2, t, 0, o.s.h / 2 + t / 2], [o.s.w + t * 2, t, 0, -o.s.h / 2 - t / 2], [t, o.s.h, -o.s.w / 2 - t / 2, 0], [t, o.s.h, o.s.w / 2 + t / 2, 0]]) mesh(S, basic({ color: hdr(c, 3.6), side: THREE.DoubleSide }), w, h, x, y, 0.002, o.g)
      const b = mesh(S, basic({ color: 0x0b1030 }), o.s.w, o.s.h, 0, 0, -0.012, o.g); b.rotation.y = Math.PI; mesh(S, basic({ map: E.art.glow, color: hdr(c, 0.5), ...ADD, side: THREE.DoubleSide }), o.s.w * 1.9, o.s.h * 1.9, 0, 0, -0.03, o.g)
      o.g.position.set(Math.sin(o.a) * S.R, 0, Math.cos(o.a) * S.R); o.g.rotation.y = o.a; W.add(o.g)
    })
    for (const [y, c, q, k] of [[0.84, '#7f6bff', S.R, 2.6], [0.9, '#33c3ff', S.R + 0.09, 2.2], [-0.76, '#ff5fc0', S.R + 0.05, 2.4]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(q, 0.008, 8, 160), basic({ color: hdr(c, k) })); t.rotation.x = Math.PI / 2; t.position.y = y; W.add(t) }
    const st = stars(); S.own.push(st); st.wrapS = THREE.RepeatWrapping; st.repeat.set(3, 1); const dome = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 15, 40, 1, true), basic({ map: st, side: THREE.BackSide, color: 0xb9b9ff })); dome.position.y = 2.5; W.add(dome)
    const bm = E.art.beam; S.beams = Array.from({ length: 7 }, (_, i) => { const m = mesh(S, basic({ map: bm, color: hdr(cols[i % 4], 0.55), ...ADD, side: THREE.DoubleSide }), 1.5, 5.2, 0, 0.8, 0, W); m.userData.a = i / 7 * 6.283; return m })
    S.scene.add(W); mirror(S, W, -0.8, 0.8, 0x05071c); air(S, { color: '#cfd8ff', k: 2.4, size: 0.02, box: [5, 2, 5], drift: [0.02, 0.06, 0.02], seed: 6 }, 120)
  },
  table(E, S, I, r) {
    let x = 0; I.forEach((o, k) => { x += k ? (I[k - 1].s.w + o.s.w) / 2 * 0.88 : 0; o.x = x; o.y = (k % 2 ? 0.4 : -0.4) + (r() - 0.5) * 0.2; o.rz = (r() - 0.5) * 0.26; o.z = 0.05 * k + 0.02; o.from = [(r() - 0.5) * 1.6, 1.5 + r(), (r() - 0.5) * 1.8]; o.u.curl.value = 0.018 + r() * 0.03 })
    const wd = wood(); S.own.push(wd); wd.repeat.set((x + 12) / 5, 2); mesh(S, basic({ map: wd, color: 0xffe9d2 }), x + 12, 10, x / 2, 0, -0.03); S.scene.background = new THREE.Color(0x0d0703)
    const c = cup(), a = sprig(['#a9b98c', '#64784f']), b = sprig(['#c9a08a', '#8d5f4c']); S.own.push(c, a, b)
    for (let q = -1.3, i = 0; q < x + 2; q += 1.75 + r() * 0.5, i++) { const up = i % 2 ? 1 : -1, t = i % 4 === 1 ? c : i % 2 ? b : a, big = t === c, m = mesh(S, basic({ map: t, transparent: true, depthWrite: false }), big ? 0.92 : 1.3, big ? 0.92 : 0.65, q, up * (big ? 1.32 : 1.2), -0.012); m.rotation.z = big ? r() * 6 : (r() - 0.5) * 1.6 }
    const lf = leaves(); S.own.push(lf); lf.colorSpace = THREE.NoColorSpace; S.gobo = mesh(S, basic({ map: lf, transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, depthTest: false }), 9, 7, 0, 0, 0.4); S.gobo.renderOrder = 30
    S.sun = mesh(S, basic({ map: E.art.glow, color: hdr('#ffbf73', 0.34), ...ADD, depthTest: false }), 7, 6, 0, 0, 0.45); S.sun.renderOrder = 31; air(S, { color: '#ffe2b4', k: 1.7, size: 0.012, box: [3.5, 2, 1], drift: [0.03, 0.02, 0.02], seed: 9 }, 90)
  },
  wall(E, S, I, r, quiet) {
    const n = I.length, rows = n > 9 ? 3 : 2, cols = Math.ceil(n / rows), wl = damask(quiet ? '#6d655c' : '#1f4650'); wl.repeat.set((cols * 1.95 + 14) / 2.2, (rows * 1.55 + 9) / 2.2); S.own.push(wl)
    mesh(S, basic({ map: wl }), cols * 1.95 + 14, rows * 1.55 + 9, (cols - 1) * 0.975, -(rows - 1) * 0.775, -0.08)
    I.forEach((o, k) => {
      const c = Math.floor(k / rows), q = k % rows; o.x = c * 1.95 + (r() - 0.5) * 0.12; o.y = -(c % 2 ? rows - 1 - q : q) * 1.55 + (r() - 0.5) * 0.1; o.rz = (r() - 0.5) * 0.03
      mesh(S, basic({ map: E.art.glow, color: hdr('#ffc27a', quiet ? 0.26 : 0.42), ...ADD }), o.s.w * 2.1, o.s.h * 2.3, 0, 0.2, -0.06, o.g)
      o.sh.scale.set(o.s.w * 1.66, o.s.h * 1.66, 1); o.sh.position.set(0.04, -0.09, -0.05)
      const F = [['#f0c878', '#b07a2c', '#7d5015'], ['#6d4a30', '#43291a', '#21130b'], ['#f7f1e4', '#cfc6b4', '#978d7b']][k % 3], b = 0.06, w = o.s.w, h = o.s.h
      for (const [bw, bh, x, y, col] of [[w + b * 2, b, 0, h / 2 + b / 2, F[0]], [w + b * 2, b, 0, -h / 2 - b / 2, F[2]], [b, h, -w / 2 - b / 2, 0, F[1]], [b, h, w / 2 + b / 2, 0, F[1]]]) { mesh(S, basic({ color: col }), bw, bh, x, y, 0.02, o.g); mesh(S, basic({ color: hdr(F[0], col === F[2] ? 0.5 : 1.1) }), bw > bh ? w : 0.009, bw > bh ? 0.009 : h, x + (bw > bh ? 0 : -Math.sign(x) * b * 0.42), y - (bw > bh ? Math.sign(y) * b * 0.42 : 0), 0.024, o.g) }
      o.g.position.set(o.x, o.y, 0); o.g.rotation.z = o.rz
    })
    const pn = panes(); S.own.push(pn); S.window = mesh(S, basic({ map: pn, color: hdr('#ffb46a', 0.2), ...ADD }), 4.6, 4.2, 0, 0, -0.055); S.window.renderOrder = 1; air(S, { color: '#ffe0b0', k: 1.5, size: 0.012, box: [3.5, 2, 1.2], drift: [0.03, 0.03, 0.02], seed: 12 }, 80)
  },
  film(E, S, I, r) {
    const P = (u, d = 1) => V(u * 1.77, 0.24 * Math.sin(u * 0.8) * d, 0.42 * Math.sin(u * 0.62 + 0.6) * d), band = (u, y0, z0, dim, map, to) => {
      const N = 16, g = new THREE.BufferGeometry(), pos = [], uv = [], col = [], ix = []; for (let i = 0; i <= N; i++) { const p = P(u - 0.5 + i / N), a = P(u - 0.5 + i / N + 0.01), nz = V(a.x - p.x, a.y - p.y, a.z - p.z).normalize(), up = V(-nz.y, nz.x, 0).normalize().multiplyScalar(0.6), l = dim * (0.82 - nz.z * 0.75); for (const s of [-1, 1]) { pos.push(p.x + up.x * s, p.y + up.y * s + y0, p.z + z0); uv.push(i / N, s < 0 ? 0 : 1); col.push(l, l, l) } if (i < N) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3) }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, Object.assign(map.isMaterial ? map : basic({ map, vertexColors: true }))); to.add(m); return m }
    const n = I.length; I.forEach((o, k) => { const p = P(k), a = P(k + 0.02), t = V(a.x - p.x, a.y - p.y, a.z - p.z).normalize(); o.c = p; o.nx = V(-t.z, 0, t.x).normalize(); o.rz = Math.atan2(t.y, t.x); o.g.remove(o.m); o.m.material.dispose(); o.m = band(k, 0, 0, 1, basic({ map: E.low(o.p, 'film'), vertexColors: true }), S.scene); o.u = null })
    for (let k = -4; k < n + 4; k++) if (k < 0 || k >= n) band(k, 0, 0, 0.62, E.low(I[((k % n) + n) % n].p, 'film'), S.scene)
    S.ghost = [-1, 1].map(d => { const g = new THREE.Group(); for (let k = -4; k < n + 4; k++) band(k, 0, 0, 0.17, E.low(I[((k % n) + n) % n].p, 'film'), g); g.position.set(0, d * 1.85, -2.4); g.rotation.z = d * 0.07; g.scale.setScalar(1.15); S.scene.add(g); return g })
    const bg = tex(cnv(256, 144, (g, w, h) => { const q = g.createRadialGradient(w * 0.6, h * 0.4, 4, w / 2, h / 2, w * 0.62); q.addColorStop(0, '#8a4a1c'); q.addColorStop(0.4, '#3d1e0e'); q.addColorStop(1, '#0a0503'); g.fillStyle = q; g.fillRect(0, 0, w, h) })); S.own.push(bg); S.scene.background = bg
    const reel = tex(cnv(256, 256, g => { g.fillStyle = '#2a150a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.arc(128, 128, 16, 0, 7, true); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.moveTo(128 + Math.cos(a) * 70 + 33, 128 + Math.sin(a) * 70); g.arc(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70, 33, 0, 7, true) } g.fill(); g.strokeStyle = 'rgba(255,180,100,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.stroke() })); S.own.push(reel); S.reels = [[-2.6, 0.9, 3.4], [2.9, -0.7, 4.4]].map(([x, y, s]) => { const m = mesh(S, basic({ map: reel, transparent: true, depthWrite: false, opacity: 0.8 }), s, s, x, y, -3.6); m.userData = [x, y]; return m })
    S.beams = [0, 1, 2].map(i => { const m = mesh(S, basic({ map: E.art.beam, color: hdr('#ffbe74', 0.13), ...ADD, depthTest: false, side: THREE.DoubleSide }), 2.6 + i, 6, 0, 0, 0.7); m.renderOrder = 28; return m }); air(S, { color: '#ffd9a0', k: 2.6, size: 0.014, box: [3.6, 2, 2], drift: [0.05, 0.03, 0.03], seed: 14 }, 150)
  },
  hall(E, S, I, r) {
    const W = new THREE.Group(), n = I.length, D = 2.35, fy = -0.78; S.scene.fog = new THREE.Fog(0x0b0603, 3, 15); S.scene.background = new THREE.Color(0x0b0603)
    const mb = tex(cnv(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#120a06'); q.addColorStop(0.5, '#3a2412'); q.addColorStop(1, '#1c1009'); g.fillStyle = q; g.fillRect(0, 0, w, h); const R = rnd(3); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,205,140,${0.03 + R() * 0.08})`; g.lineWidth = 0.6 + R() * 2; g.beginPath(); let x = R() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 24) { x += (R() - 0.5) * 24; g.lineTo(x, y) } g.stroke() } })); S.own.push(mb); mb.wrapS = mb.wrapT = THREE.RepeatWrapping; mb.repeat.set(n * 1.6 + 6, 1)
    const len = n * D + 20; for (const s of [-1, 1]) { const w = mesh(S, basic({ map: mb }), len, 4.4, s * 2.35, 1.42, -len / 2 + 6, W); w.rotation.y = -s * Math.PI / 2 }
    I.forEach((o, k) => {
      const s = k % 2 ? 1 : -1; o.g.position.set(s * 1.32, 0.06, -k * D); o.g.rotation.y = -s * 0.62; o.n = V(-s * Math.sin(0.62), 0, Math.cos(0.62)); W.add(o.g); const b = 0.045, w = o.s.w, h = o.s.h
      for (const [bw, bh, x, y, c] of [[w + b * 2, b, 0, h / 2 + b / 2, '#ffdc92'], [w + b * 2, b, 0, -h / 2 - b / 2, '#8a5715'], [b, h, -w / 2 - b / 2, 0, '#d79b3c'], [b, h, w / 2 + b / 2, 0, '#b67a25']]) mesh(S, basic({ color: c }), bw, bh, x, y, 0.004, o.g)
      mesh(S, basic({ map: E.art.glow, color: hdr('#ffae52', 0.8), ...ADD, side: THREE.DoubleSide }), w * 1.9, h * 2, 0, 0, -0.03, o.g); const bk = mesh(S, basic({ color: 0x140b05 }), w + b * 2, h + b * 2, 0, 0, -0.01, o.g); bk.rotation.y = Math.PI
      mesh(S, basic({ map: E.art.beam, color: hdr('#ffc982', 0.5), ...ADD, side: THREE.DoubleSide }), w * 1.6, 2.4, 0, 0.95, 0.03, o.g)
    })
    for (let k = -3; k < n + 5; k++) for (const s of [-1, 1]) { mesh(S, basic({ color: hdr('#ffb14d', 3) }), 0.028, 3.6, s * 2.25, 1.02, -k * D - D / 2, W).rotation.y = -s * 0.9; mesh(S, basic({ map: E.art.glow, color: hdr('#ff9a3c', 0.55), ...ADD, side: THREE.DoubleSide }), 1.5, 4.2, s * 2.22, 1, -k * D - D / 2, W).rotation.y = -s * 0.9 }
    S.scene.add(W); mirror(S, W, fy, 0.76, 0x080402); mesh(S, basic({ map: E.art.glow, color: hdr('#ffcf8c', 1.6), ...ADD, fog: false }), 5, 5, 0, 0.5, -len + 9); air(S, { color: '#ffcf88', k: 3, size: 0.018, box: [2.2, 1.6, 4], drift: [0.02, 0.05, 0.03], seed: 16 }, 150)
  },
}
export function buildScene(E, sc) {
  const S = { scene: new THREE.Scene(), own: [], sc, layout: sc.layout }, r = rnd(sc.seed + sc.from); S.items = Array.from({ length: sc.size }, (_, k) => print(E, S, sc.from + k, KIND[sc.layout])); BUILD[sc.layout](E, S, S.items, r, E.tl.quiet); return S
}
// Where the camera stands (x y z), where it looks (a b c) and how it leans, when photo k is the one we look at. u: how far the look has gone.
function pose(E, S, k, u, near = 0) {
  const o = S.items[k], L = S.layout, fill = L === 'film' ? 0.96 : L === 'carousel' || L === 'hall' ? 0.78 : 0.86, d1 = Math.max(o.s.h / fill, o.s.w / fill / E.aspect) / (2 * TAN) * lerp(1.09, 0.985, u) , side = (k % 2 ? 1 : -1) * lerp(-0.055, 0.055, u) * (1 - near), d = lerp(d1, heroView(o.s.pw || o.s.w, o.s.ph || o.s.h, E.aspect).h / (2 * TAN), near)
  if (L === 'carousel') return { q: o.a + side * 0.75, y: 0.02, d: S.R + d }
  if (L === 'hall') { const g = o.g.position, t = V(o.n.z, 0, -o.n.x); return { x: g.x + o.n.x * d + t.x * side * d * 0.8, y: g.y + 0.03, z: g.z + o.n.z * d + t.z * side * d * 0.8, a: g.x, b: g.y - 0.01, c: g.z, r: 0 } }
  if (L === 'film') return { x: o.c.x + o.nx.x * d + side * d * 0.6, y: o.c.y + 0.02, z: o.c.z + o.nx.z * d, a: o.c.x, b: o.c.y, c: o.c.z, r: o.rz * 0.5 }
  return { x: o.x + side * d * 0.6, y: o.y + 0.03, z: d + (o.z || 0), a: o.x, b: o.y, c: o.z || 0, r: L === 'table' || L === 'wall' ? (o.rz || 0) * 0.55 : 0 }
}
// The part of a photo that covers the whole screen: its height in the units of the photo, and how far its middle is above the middle of the photo.
export function heroView(pw, ph, A) { const h = Math.min(ph, pw / A); return { h, dy: (ph - h) * 0.2 } }
export function drawScene(E, S, ts) {
  const sc = S.sc, T = E.tl.times, abs = sc.t0 + ts, I = S.items, cam = E.cam, L = S.layout; let k = 0; while (k < sc.size - 1 && T[sc.from + k + 1] <= abs + 1e-6) k++
  const local = Math.max(0, abs - T[sc.from + k]), slot = T[sc.from + k + 1] - T[sc.from + k], hold = clamp(local / slot), mv = Math.min(1.35, slot * 0.44), first = k === 0, hero = first && sc.from === 0 && E.hero, near = hero ? 1 - ease((local - 0.35) / 2.1) : 0, far = 1 - near
  const A = pose(E, S, Math.max(0, k - 1), 1), B = pose(E, S, k, hold, near), q = first ? ease(local / (mv * 1.45)) : ease(local / mv), hop = hero ? 0 : first ? (1 - q) * (L === 'hall' ? 2.6 : 1.8) : Math.sin(Math.PI * q) * (L === 'wall' ? 0.8 : L === 'film' ? 0.3 : L === 'hall' ? 0.5 : 0.55), P = first ? B : Object.fromEntries(Object.keys(B).map(z => [z, lerp(A[z], B[z], q)]))
  const hx = far * (0.008 * Math.sin(abs * 0.63) + 0.004 * Math.sin(abs * 1.37 + 1)), hy = far * (0.007 * Math.sin(abs * 0.51 + 2) + 0.004 * Math.sin(abs * 1.13)), bank = first ? 0 : Math.sin(Math.PI * q) * Math.sign(B.x - A.x || 0) * -0.03
  if (hero) { const s = I[0].s, up = near * (s.cap / 2 + heroView(s.pw || s.w, s.ph || s.h, E.aspect).dy); if (L !== 'carousel') { const c = (L === 'hall' ? I[0].g.position.y : L === 'film' ? I[0].c.y : I[0].y), a = L === 'table' || L === 'wall' ? I[0].rz || 0 : 0; P.y = lerp(c, P.y, far) + up * Math.cos(a); P.b = lerp(c, P.b, far) + up * Math.cos(a); P.x -= up * Math.sin(a); P.a -= up * Math.sin(a); if (a) P.r = lerp(P.r, a, near) } else P.y = lerp(0, P.y, far) + up }
  if (L === 'carousel') { const d = P.d + hop * 0.8; cam.position.set(Math.sin(P.q) * d + hx, P.y + 0.13 * far + hop * 0.34 + hy, Math.cos(P.q) * d); cam.up.set(0, 1, 0); cam.lookAt(0, P.y - 0.01 * far, 0) }
  else { cam.position.set(P.x + hx, P.y + hy - (L === 'table' ? 0.42 * (0.5 + hop) * far : 0) + (L === 'hall' ? hop * 0.12 : 0), P.z + hop); const ro = P.r + bank; cam.up.set(-Math.sin(ro), Math.cos(ro), 0); cam.lookAt(P.a, P.b, P.c) }
  I.forEach((o, j) => {
    const map = E.mapOf(o.p, o.kind, o.i, Math.abs(j - k) <= 2); if (o.m.material.map !== map) o.m.material.map = map
    if (o.u) o.u.shine.value = j === k ? lerp(-0.5, 2.1, clamp((local - mv * 0.75) / 1.5)) : -9
    if (hero && o.u && j === 0) { o.curl0 ??= o.u.curl.value; o.u.curl.value = o.curl0 * far }
    if (L === 'rope') { const by = clamp(1 - Math.abs(j - k)), still = hero && j === 0 ? far : 1, sw = still * Math.sin(ts * 1.25 + o.ph) * lerp(0.035, 0.012, by) + (j === k && !first ? Math.sin(local * 4.2) * 0.05 * Math.exp(-local * 1.7) : 0); o.g.position.set(o.x + Math.sin(sw) * o.s.h / 2, o.top - 0.07 - Math.cos(sw) * o.s.h / 2, 0); o.g.rotation.set(Math.sin(ts * 0.8 + o.ph) * 0.03 * still, Math.sin(ts * 0.9 + o.ph * 2) * lerp(0.12, 0.03, by) * still, sw) }
    else if (L === 'table') { const t0 = T[sc.from + j] - sc.t0 - 0.1, f = j === 0 ? hero ? 1 : out((ts + 0.5) / 0.9) : clamp((ts - t0) / 0.8), e = f >= 1 ? 1 : 1 - (1 - f) ** 3, h = (1 - e) * 2.6; o.g.visible = f > 0; o.g.position.set(o.x + o.from[0] * (1 - e), o.y + o.from[1] * (1 - e), o.z + h); o.g.rotation.set((1 - e) * -0.8, (1 - e) * 0.6, o.rz + o.from[2] * (1 - e)); o.sh.position.set(0.035 + h * 0.2, -0.06 - h * 0.3, -0.016 - h * 0.98); o.sh.material.opacity = 0.85 * (1 - clamp(h / 2.4) * 0.7) }
  })
  const c = cam.position
  if (S.sky) S.sky.position.x = c.x * 0.9; S.bulbs?.forEach(b => { const u = b.userData, f = 0.82 + 0.18 * Math.sin(ts * 1.9 + u.p); b.material.color.copy(u.c).multiplyScalar(f); u.h.material.opacity = u.a * f })
  if (L === 'film') { const fl = 0.86 + 0.1 * Math.sin(ts * 9.1) + 0.06 * Math.sin(ts * 23.7); S.ghost.forEach((g, i) => { g.position.x = c.x * 0.3 + (i ? -1 : 1) * ts * 0.14 - 3 }); S.reels.forEach((m, i) => { m.position.x = m.userData[0] + c.x; m.rotation.z = ts * (i ? -0.5 : 0.7) }); S.beams.forEach((m, i) => { m.position.set(c.x + 1.5, c.y + 0.5, c.z - 2.3); m.rotation.z = -0.95 + (i - 1) * 0.13 + 0.03 * Math.sin(ts * 0.7 + i); m.material.opacity = fl * (0.7 - i * 0.15) }) }
  if (L === 'carousel') S.beams.forEach((m, i) => { const a = m.userData.a + ts * 0.16; m.position.set(Math.sin(a) * (S.R + 2.2), 1.5, Math.cos(a) * (S.R + 2.2)); m.rotation.y = P.q; m.material.opacity = 0.5 + 0.4 * Math.sin(ts * 0.9 + i * 2) })
  if (S.gobo) { S.gobo.position.set(c.x * 0.94 + 0.16 * Math.sin(ts * 0.5), 0.1 + 0.09 * Math.sin(ts * 0.37), 0.4); S.gobo.rotation.z = 0.035 * Math.sin(ts * 0.6); S.sun.position.set(c.x - 1.7, 1.5, 0.45) }
  if (S.window) S.window.position.set(c.x * 0.86 + 0.5 + ts * 0.02, c.y * 0.86, -0.055)
  const h = E.H(); S.air?.forEach(m => m.userData.tick(abs, h, V(c.x, L === 'table' ? c.y : c.y * 0.6, L === 'hall' ? c.z - 3 : L === 'carousel' ? 0 : 0.4))); E.r.render(S.scene, cam)
}
