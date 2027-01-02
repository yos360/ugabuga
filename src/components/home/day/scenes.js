// What each hour of the day looks like (engine.js draws, DayPage.jsx places). Every scene is draw(g, t, env, p): seconds and a palette.
import { GLYPHS } from './glyphs'
import { cl, lerp, seg, io, ioC, oB, oC, el, bounce, morph, bend, put, disc, oval, line, smile, box, blink, eye, zzz, DAY, NIGHT } from './engine'
const { PI, sin, cos, exp, abs, min, max, floor } = Math
const solid = c => GLYPHS[c].slice(0, 1)
const gs = (x, k) => exp(-((x * k) ** 2))

// ---------------------------------------------------------------- 08:00 to 08:04: the clock is the child. 1080 × 1130
const BT = .6, HOLD = 1.75, LEN = 3 * BT + HOLD, FREEZE = 2.66, TR = .32, CX = 540, GX = 258, Y1 = 285, Y2 = 835, EM = .74
export const heroAt = t => { const m = floor(t / LEN), r = t - m * LEN, u = r < FREEZE * BT ? r / BT : r < FREEZE * BT + HOLD ? FREEZE : (r - HOLD) / BT; return { k: m % 5, u, first: m === 0 } }
export const heroNext = t => (floor(t / LEN) + 1) * LEN + .01
export function hero(g, t, env, p = DAY) {
  const { k, u, first } = heroAt(t), D = '01234', b = t / BT, life = 1 + .012 * sin(t * 2.1), E = { p, env }
  for (const [c, s] of [['0', -1], ['8', 1]]) { const sag = k === 1 ? 18 * io(seg(u, .4, 2)) * (1 - seg(u, 2.68, 3)) : 0, hop = k === 0 ? -14 * abs(sin(PI * u)) * seg(u, .4, .6) * (1 - seg(u, 2.4, 2.66)) : 0; put(g, GLYPHS[c], { s: EM * life, x: CX + s * GX, y: Y1 + hop + sag, rot: s * 1.5 * sin(b * 1.05) }, p.ink) }
  // right: the minute, on its way from one number to the next
  let cs, x = CX + GX, y = Y2, r = 0, sx = 1, bites = []
  if (u > 3 - TR) cs = morph(D[k], D[(k + 1) % 5], el(u - (3 - TR))); else if (u < 1.2 && !(k === 0 && first)) cs = morph(D[(k + 4) % 5], D[k], el(u + TR)); else cs = GLYPHS[D[k]]
  if (k === 0 || k === 4 || (k === 3 && u > 2.68)) cs = cs.slice(0, 1)
  if (k === 1) { const f = bounce(seg(u, .55, 1.25)) * (1 - ioC(seg(u, 2.2, 2.55))), l = .1 * sin(PI * seg(u, .2, .55)) * (u < .55), si = sin(PI * seg(u, 1.45, 2.2)); cs = bend(cs, -.5 * sin(PI * seg(u, .5, 1))); r = 90 * f - 60 * l; sx = 1 + .07 * si * f; x -= 14 * f; y += 78 * f - 4 * si }
  if (k === 2) { const n = (u > 1) + (u > 1.5) + (u > 2), hide = 1 - seg(u, 2.45, 2.64); bites = [[-215, -130, 120], [-240, 140, 130], [-70, 20, 140]].slice(0, n).map(a => [a[0], a[1], a[2] * hide]); r = -3 * exp(-6 * (u % .5)) * (u > 1 && u < 2.4) }
  if (k === 3) { const h1 = gs(u - .5, 7), h3 = gs(u - 2, 7), rec = u > 1.25 ? exp(-4 * (u - 1.25)) * sin(min(PI, (u - 1.25) * 6)) : 0; x += -62 * h1 + 66 * rec - 46 * h3; r = -6 * h1 + 7 * rec - 4 * h3; sx = 1 - .07 * h1 - .05 * h3 }
  if (bites.length && bites[0][2] > 1) {
    // bitten: the bites are cut out of the number, never painted over, so any background shows through
    const cut = (env.cut ||= document.createElement('canvas')), m = g.getTransform(); if (cut.width !== g.canvas.width || cut.height !== g.canvas.height) { cut.width = g.canvas.width; cut.height = g.canvas.height }
    const q = cut.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cut.width, cut.height); q.setTransform(m); put(q, cs, { s: EM * life, x, y, rot: r }, p.ink); q.globalCompositeOperation = 'destination-out'
    for (const [a, c, s] of bites) { for (let i = 0; i < 8; i++) disc(q, x + a + s * .62 * cos(i * PI / 4), y + c + s * .62 * sin(i * PI / 4), s * .46, '#000'); disc(q, x + a, y + c, s * .97, '#000') }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cut, 0, 0); g.restore()
  } else put(g, cs, { s: EM * life, x, y, rot: r, sx }, p.ink)
  const wink = blink(t, 4.3, 2.2), open = k === 0 ? oB(seg(u, .5, .85), 1) : k === 4 ? 1 - seg(u, 2.68, 2.85) : 1
  if (k === 0 && u < 3 - TR) eye(g, x, y, 70, 118, open * wink, -.9 * io(seg(u, 1.6, 1.9)), .1, E)
  if (k === 2) [1, 1.5, 2].forEach((s, j) => { const v = u - s; if (v > 0 && v < .6) for (let i = 0; i < 6; i++) { const a = -2.7 + 2.2 * ((i * 37 + j * 11) % 10) / 10, q = 120 + 300 * ((i * 53 + j * 7) % 10) / 10; disc(g, x - 200 + cos(a) * q * v, y + [-120, 140, 20][j] + sin(a) * (q + 120) * v + 620 * v * v, (10 + (i * 5) % 14) * (1 - (v / .6) ** 3), p.ink) } })
  if (k === 3) [.5, 1.25, 2].forEach(s => { const v = u - s; if (v > 0 && v < .45) { g.globalAlpha = 1 - v / .45; for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .42; line(g, CX + cos(a) * (40 + 120 * v), Y2 - 300 + sin(a) * (10 + 120 * v), CX + cos(a) * (80 + 300 * v), Y2 - 300 + sin(a) * (50 + 300 * v), 18, p.or) } g.globalAlpha = 1 } })
  if (k === 4) { const q = oB(seg(u, .25, .6), 1.3) * (1 - seg(u, 2.68, 2.85)); if (q > .05) eye(g, x - 38, y + 8, 56 * q, 80 * q, wink, lerp(-.9, 0, io(seg(u, 1.9, 2.3))), .05, E) }
  // left: the zero that sees it all
  let lx = 0, ly = .1, op = wink, lid = 0, x0 = CX - GX, y0 = Y2, r0 = 0, mouth = 0, chew = 0
  if (k === 0) { op = open * wink; lx = .9 * io(seg(u, 1.6, 1.9)) } else if (k === 1) { const s = io(seg(u, .6, 1.8)) * (1 - io(seg(u, 2.3, 2.6))); lx = .9; ly = lerp(.1, .75, s); op = wink * lerp(1, .72, s); y0 += 14 * s }
  else if (k === 2) { let c = 0; for (const s of [1, 1.5, 2]) c = max(c, gs(u - s, 6.5)); lx = 1; x0 += 120 * c; r0 = 8 * c; mouth = seg(u, .45, .7) * (1 - seg(u, 2.3, 2.6)); chew = u > .75 && u < 2.25 ? abs(sin(2 * PI * (u - .75))) : 0 }
  else if (k === 3) { const rec = u > .5 ? exp(-4 * (u - .5)) * sin(min(PI, (u - .5) * 6)) : 0, h2 = gs(u - 1.25, 7), h3 = gs(u - 2, 7); x0 += -64 * rec + 70 * h2 + 46 * h3; r0 = -7 * rec + 6 * h2 + 4 * h3; lx = .9; lid = seg(u, .5, .62) * (1 - seg(u, 2.5, 2.8)) }
  else { lx = lerp(.9, 0, io(seg(u, 1.9, 2.2))); op = open * wink }
  put(g, solid('0'), { s: EM * life, x: x0, y: y0, rot: r0 }, p.ink); g.save(); g.translate(x0, y0); g.rotate(r0 * PI / 180)
  const E0 = { p, lid, env: { look: (a, c) => env.look(a + x0, c + y0) } }
  if (mouth > .05) { eye(g, 10, -120, 52, 60, op, lx, ly, E0); oval(g, 60, 95, 95 * mouth, 92 * mouth * (.25 + .75 * chew), p.or) } else eye(g, 0, 0, 70, 118, op, lx, ly, E0)
  g.restore()
}

// ---------------------------------------------------------------- any hour: the phone is asleep. 1000 × 760
export function phone(g, t, env, p = DAY) {
  const c = t % 11, woke = exp(-((t - env.tap) * .9)) * (t >= env.tap), down = io(seg(c, 1.6, 3.4)) * (1 - io(seg(c, 9.6, 10.2))), o = max(1 - down, woke > .25 ? 1 : 0), br = sin(t * 1.5), E = { p, env }
  g.save(); g.translate(500, 410); g.rotate((-9 + 2.5 * down * sin(t * .75)) * PI / 180); g.scale(1 + .012 * br, 1 - .012 * br)
  box(g, 0, 0, 340, 610, 66, p.ink); box(g, 0, -262, 92, 16, 8, p.eye === '#FFFFFF' ? '#4A4560' : '#D8C896')
  const E2 = { ...E, env: { look: (a, b) => env.look(500 + a, 410 + b) } }
  for (const s of [-1, 1]) { if (o > .12) eye(g, s * 74, -60, 46, 74, o * blink(t, 3.1, 1.1), .1, .25, E2); else smile(g, s * 74, -74, 48, 30, 14, p.eye) }
  smile(g, 0, 52, 34, 20 + 5 * br * down, 13, p.eye)
  g.restore()
  if (down > .9 && woke < .25) zzz(g, 690, 250, t, p.ink, .95)
}

// ---------------------------------------------------------------- 8:04: a breath, nine seconds long. 1000 × 1000
export const breathIn = t => (t % 9) < 4.2
export function breath(g, t, env, p = DAY) {
  const c = t % 9, a = c < 4 ? io(c / 4) : c < 4.4 ? 1 : 1 - io(seg(c, 4.4, 8.8)), R = lerp(190, 300, a)
  g.fillStyle = p.hi; for (let i = 4; i > 0; i--) { g.globalAlpha = p === DAY ? .2 : .07; g.beginPath(); g.arc(500, 500, R + (34 + 12 * a) * i, 0, 2 * PI); g.fill() } g.globalAlpha = 1
  disc(g, 500, 500, R, p.tq); const w = R * .052
  for (const s of [-1, 1]) smile(g, 500 + s * R * .36, 500 - R * .08, R * .17, R * .13, w, '#fff'); smile(g, 500, 500 + R * .16, R * .2, R * (.10 + .06 * a), w, '#fff', 25, 155)
}

// ---------------------------------------------------------------- 10:00: noughts and crosses, by itself or against the visitor. 900 × 900
const DEMO = [[4, 'x', .7], [0, 'o', 1.5], [2, 'x', 2.3], [8, 'o', 3.1], [6, 'x', 3.9]], S = 270
export const demoWon = t => t % 8.5 > 4.6
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
export const wonBy = b => LINES.find(l => b[l[0]] && b[l[0]].m === b[l[1]]?.m && b[l[0]].m === b[l[2]]?.m)
export function xo(g, t, env, p = DAY) {
  const mine = env.canvas?._board, u = t % 8.5; g.save(); g.translate(450, 450)
  const out = mine ? 0 : ioC(seg(u, 7.6, 8.3)); g.scale(1 - out, 1 - out); g.rotate(-50 * out * PI / 180)
  ;[[-S / 2, -1.45 * S, -S / 2, 1.45 * S], [S / 2, -1.45 * S, S / 2, 1.45 * S], [-1.45 * S, -S / 2, 1.45 * S, -S / 2], [-1.45 * S, S / 2, 1.45 * S, S / 2]].forEach(([a, b, c, d], i) => { const q = mine ? 1 : oC(seg(u, i * .12, .5 + i * .12)); if (q > 0) line(g, a, b, lerp(a, c, q), lerp(b, d, q), 30, p.ink) })
  const cells = Array(9).fill(null), now = performance.now() / 1000
  if (mine) mine.cells.forEach((c, i) => { cells[i] = c && { m: c.m, q: env.calm ? 1 : oB(seg(now - c.at, 0, .35), 2.2) } }); else DEMO.forEach(([i, m, at]) => { if (u > at) cells[i] = { m, q: env.calm ? 1 : oB(seg(u, at, at + .35), 2.2) } })
  const win = wonBy(cells), wt = mine ? now - (mine.end || now) : u - 4.5
  cells.forEach((c, i) => {
    if (!c) return
    const hop = win?.includes(i) && wt > .5 && wt < 3 && !env.calm ? -44 * abs(sin(PI * (wt - .5) * 1.4 + (i % 3))) : 0
    g.save(); g.translate((i % 3 - 1) * S, (floor(i / 3) - 1) * S + hop); g.scale(c.q, c.q)
    if (c.m === 'x') { line(g, -66, -66, 66, 66, 54, p.or); line(g, -66, 66, 66, -66, 54, p.or) } else { g.beginPath(); g.arc(0, 0, 70, 0, 2 * PI); g.lineWidth = 48; g.strokeStyle = p.tq; g.stroke() }
    g.restore()
  })
  if (win && wt > 0) { const q = oC(seg(wt, 0, .45)), at = i => [(i % 3 - 1) * S, (floor(i / 3) - 1) * S], [a, b] = at(win[0]), [c, d] = at(win[2]), e = .36, x0 = a - (c - a) * e / 2, y0 = b - (d - b) * e / 2, x1 = c + (c - a) * e / 2, y1 = d + (d - b) * e / 2; line(g, x0, y0, lerp(x0, x1, q), lerp(y0, y1, q), 20, p.hi) }
  g.restore()
}

// ---------------------------------------------------------------- 12:00: ? thinks, its dot jumps, and it knows! 1000 × 1000
export const knows = t => (t % 7.4) > 3.1 && (t % 7.4) < 6.7
export function riddle(g, t, env, p = DAY) {
  const c = t % 7.4, th = seg(c, .2, .5) * (1 - seg(c, 2.8, 3.1)), ans = c > 6.7 ? 1 - el(seg(c, 6.7, 7.4)) : el(seg(c, 3.1, 4)), s = .92 * (1 + .1 * exp(-5 * max(0, c - 3.1)) * (c > 3.1))
  if (c > 3.15 && c < 6.7) for (let i = 0; i < 12; i++) { const a = i * PI / 6 + .26, z = oC(seg(c, 3.15, 3.8)), pulse = 14 * sin(t * 4 + i); g.globalAlpha = 1 - seg(c, 6.3, 6.7); line(g, 500 + cos(a) * (310 + 60 * z), 500 + sin(a) * (350 + 60 * z), 500 + cos(a) * (330 + 130 * z + pulse), 500 + sin(a) * (370 + 110 * z + pulse), 24, p.hi) } g.globalAlpha = 1
  const cs = ans > .999 ? GLYPHS['!'] : ans < .001 ? GLYPHS['?'] : morph('?', '!', ans)
  put(g, cs.slice(0, 1), { s, x: 500, y: 490, rot: 11 * sin(PI * c * .9) * th, py: 260, sy: 1 - .08 * gs(c - 3, 8) }, p.ink); put(g, cs.slice(1), { s, x: 500, y: 490 - abs(sin(PI * c)) * th * 62 }, p.or)
}

// ---------------------------------------------------------------- 15:00: the floor is lava. Real pixels, as wide as the screen
const WORDS = [['הרצפה', 0], ['לבה!', 5]]
export function lava(g, t, env, p = DAY) {
  const { w, h } = env, big = min(w * .2, h * .36, 190), hit = t - env.tap; g.font = `900 ${big}px Rubik, Heebo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = 'rtl'
  WORDS.forEach(([s, n0], row) => {
    const L = [...s].map(c => [c, g.measureText(c).width]), all = L.reduce((a, c) => a + c[1], 0); let x = w / 2 + all / 2
    L.forEach(([c, cw], i) => {
      const k = i + n0, v = t * 1.05 - (k % 3) * .33, up = abs(sin(PI * v)), f = v - floor(v), land = exp(-9 * f), jump = hit >= 0 && hit < .9 ? sin(PI * hit / .9) * 1.2 : 0
      g.save(); g.translate(x - cw / 2, big * (1.28 + row * 1.02) - up * big * .3 - jump * big * .5); g.rotate(6 * sin(PI * v + k) * up * PI / 180); g.scale(1 + .1 * land, 1 - .13 * land); g.fillStyle = p.ink; g.fillText(c, 0, 0); g.restore(); x -= cw
    })
  })
  for (const [c, y, sp, am] of [['#FF9A3C', h - 74, 1.1, 15], [p.or, h - 34, -1.5, 13]]) { g.beginPath(); g.moveTo(-5, h + 5); g.lineTo(-5, y); for (let x = -5; x < w + 16; x += 10) g.lineTo(x, y + am * sin(x / 62 + t * 1.5 * sp) + am * .45 * sin(x / 27 - t * 1.8)); g.lineTo(w + 16, h + 5); g.closePath(); g.fillStyle = c; g.fill() }
}

// ---------------------------------------------------------------- 17:00: the first word written alone. 1000 × 820
const WR = [[[667, 690], [695, 760], [737, 880], [763, 945]], [[767, 700], [753, 770], [715, 800]], [[689, 800], [661, 860], [667, 944]], [[565, 720], [543, 700], [525, 760], [515, 860], [509, 940]], [[531, 770], [565, 712], [607, 728], [615, 820], [609, 930], [565, 936]], [[317, 694], [345, 765], [387, 880], [411, 948]], [[419, 704], [405, 772], [367, 806]], [[339, 806], [311, 866], [319, 946]]]
const HEART = [[540, 1130], [470, 1068], [452, 1020], [484, 990], [524, 1004], [540, 1040], [556, 1004], [596, 990], [628, 1020], [610, 1068], [540, 1130]]
const walk = (P, n) => { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const o = []; for (let i = 0, j = 0; i < n; i++) { const s = d.at(-1) * i / (n - 1); while (j < d.length - 2 && d[j + 1] < s) j++; const q = (s - d[j]) / (d[j + 1] - d[j] || 1); o.push([lerp(P[j][0], P[j + 1][0], q), lerp(P[j][1], P[j + 1][1], q)]) } return o }
const ST = [...WR.map(s => walk(s, 40)), walk(HEART, 70)], ALL = 8 * 40 + 70
export function pencil(g, t, env, p = DAY) {
  const c = t % 11, pr = seg(c, .6, 5.2) * ALL, fade = 1 - seg(c, 10.2, 10.8), done = oB(seg(c, 5.3, 5.7), 2); let tip = ST[0][0], acc = 0
  g.save(); g.translate(500, 430); g.rotate(-2.5 * PI / 180); g.translate(-540, -870); box(g, 540, 870, 860, 700, 44, '#fff'); for (let i = 0; i < 5; i++) line(g, 160, 660 + i * 115, 920, 660 + i * 115, 5, '#CFE6F2')
  g.globalAlpha = fade; g.lineJoin = 'round'
  for (const s of ST) { const k = floor(cl(pr - acc, 0, s.length)); acc += s.length; if (k > 1) { g.beginPath(); g.moveTo(...s[0]); for (let i = 1; i < k; i++) g.lineTo(...s[i]); const heart = s.length === 70; g.lineWidth = heart ? 26 : 34; g.lineCap = 'round'; g.strokeStyle = heart ? p.or : DAY.ink; g.stroke() } if (k) tip = s[k - 1]; if (k < s.length) break }
  if (done > 0) { const z = done * (1 + .1 * exp(-5 * ((c - 5.3) % 1))); g.save(); g.translate(540, 1060); g.scale(z, z); g.translate(-540, -1060); g.beginPath(); g.moveTo(540, 1130); g.bezierCurveTo(400, 1040, 450, 960, 540, 1030); g.bezierCurveTo(630, 960, 680, 1040, 540, 1130); g.fillStyle = p.or; g.fill(); g.restore() }
  g.globalAlpha = 1
  const away = ioC(seg(c, 5.3, 6.1)) * (1 - ioC(seg(c, 10.4, 11))), poly = (P, col) => { g.beginPath(); P.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.closePath(); g.fillStyle = col; g.fill() }
  g.translate(lerp(tip[0], 760, away), lerp(tip[1], 1120, away)); g.rotate((28 + 5 * sin(t * 12) * (pr > 0 && pr < ALL)) * PI / 180); g.scale(.95, .95)
  poly([[0, 0], [-38, -92], [38, -92]], '#F6D9AE'); poly([[0, 0], [-14, -34], [14, -34]], DAY.ink); poly([[-38, -90], [38, -90], [38, -430], [-38, -430]], p.tq); poly([[-13, -90], [13, -90], [13, -430], [-13, -430]], '#5CCBD8'); poly([[-38, -428], [38, -428], [38, -462], [-38, -462]], '#C9CCD6'); box(g, 0, -486, 76, 62, 24, p.or); g.restore()
}

// ---------------------------------------------------------------- 20:00: the same eyes close. 1080 × 910
export function night(g, t, env, p = NIGHT) {
  const c = t % 13, o1 = lerp(.66, .3, io(seg(c, 1.5, 3.4))) * (1 - io(seg(c, 3.4, 4))), since = t - env.tap, peek = max(oB(seg(c, 8.6, 9), 1) * (1 - io(seg(c, 11.4, 12))), since >= 0 && since < 2.2 ? oB(seg(since, 0, .3), 1) * (1 - io(seg(since, 1.7, 2.2))) : 0) * blink(t, 2.9, 1.3), br = 1 + .018 * sin(t * 1.4) * seg(c, 4, 4.6), dn = 6 * sin(t * 1.4)
  const my = 140 + 8 * sin(t * .6); disc(g, 868, my, 96, p.ink); g.globalCompositeOperation = 'destination-out'; disc(g, 824, my - 24, 84, '#000'); g.globalCompositeOperation = 'source-over'
  for (const s of [-1, 1]) { const x = 540 + s * 258, y = 620 + dn, o = s > 0 ? o1 : max(o1, peek); put(g, solid('0'), { s: EM, sx: 2 - br, sy: br, x, y }, p.ink); if (o > .1) eye(g, x, y, 70, 118, o, .1, c < 5 ? .3 : 0, { p, env }); else smile(g, x, y - 22, 78, 46, 20, p.eye) }
  if (c > 4.2 && c < 8.6) zzz(g, 500, 300, t, p.ink, .9)
}

// ---------------------------------------------------------------- 21:00: a hot cup, and nobody calls. 1000 × 760
export function cup(g, t, env, p = NIGHT) {
  const br = sin(t * 1.3), sip = blink(t, 5.2, 3)
  for (let i = 0; i < 3; i++) { g.beginPath(); const x = 400 + i * 78; for (let j = 0; j <= 24; j++) { const v = j / 24, y = 262 - 200 * v, X = x + 20 * sin(v * 6 - t * 1.6 + i) * (.4 + v); if (j) g.lineTo(X, y); else g.moveTo(X, y) } g.lineWidth = 17; g.lineCap = 'round'; g.strokeStyle = p.ink; g.globalAlpha = .28 + .16 * sin(t * 1.1 + i * 2); g.stroke() } g.globalAlpha = 1
  g.beginPath(); g.arc(692, 462, 92, -1.45, 1.5); g.lineWidth = 46; g.strokeStyle = p.ink; g.stroke()
  g.beginPath(); g.moveTo(268, 308); g.lineTo(692, 308); g.lineTo(672, 560); g.quadraticCurveTo(660, 660, 560, 660); g.lineTo(400, 660); g.quadraticCurveTo(300, 660, 288, 560); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = p.ink; g.stroke(); g.fillStyle = p.ink; g.fill()
  for (const s of [-1, 1]) eye(g, 480 + s * 84, 440, 46, 60, .62 * sip, .05, .15 + .1 * br, { p, env }); smile(g, 480, 530, 44, 24 + 4 * br, 15, p.eye)
  box(g, 480, 706, 520, 26, 13, p.ink)
}

// ---------------------------------------------------------------- 9:00: the house is the school. 1000 × 880
export function school(g, t, env, p = DAY) {
  const since = t - env.tap, auto = t % 9, ring = max(since >= 0 && since < 2.4 ? 1 - since / 2.4 : 0, auto > .5 && auto < 2.9 ? 1 - (auto - .5) / 2.4 : 0), swing = ring * .55 * sin(t * 17), br = 1 + .008 * sin(t * 1.9)
  // letters and numbers come out of the chimney instead of smoke
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = p.ink
  ;['א', '1', 'ב', '2', 'ג', '3'].forEach((c, i) => { const v = (t * .13 + i / 6) % 1, x = 712 + 70 * sin(v * 5 + i) * v + 60 * v, y = 250 - 235 * v; g.save(); g.globalAlpha = Math.min(1, v * 8) * (1 - v) ** .6; g.translate(x, y); g.rotate(.5 * sin(v * 7 + i * 2)); g.font = `900 ${40 + 46 * v}px Rubik, Heebo, sans-serif`; g.fillText(c, 0, 0); g.restore() })
  box(g, 712, 320, 96, 190, 14, p.ink)
  g.save(); g.translate(500, 860); g.scale(2 - br, br); g.translate(-500, -860)
  g.beginPath(); g.moveTo(500, 196); g.lineTo(872, 470); g.lineTo(128, 470); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 56; g.strokeStyle = p.ink; g.stroke(); g.fillStyle = p.ink; g.fill(); box(g, 500, 650, 600, 420, 44, p.ink)
  for (const s of [-1, 1]) eye(g, 500 + s * 142, 568, 58, 82, blink(t, 3.6, 2.9) * (ring > .25 ? 1.08 : 1), .1, ring > .1 ? -.8 : .1, { p, env })
  g.beginPath(); const op = .5 + .5 * io(seg(ring, .1, .6)); g.moveTo(420, 862); g.lineTo(420, 760); g.quadraticCurveTo(420, 690, 500, 690); g.quadraticCurveTo(580, 690, 580, 760); g.lineTo(580, 862); g.closePath(); g.fillStyle = p.or; g.fill(); g.save(); g.clip(); g.fillStyle = p.eye; g.fillRect(420, 690, 160 * (op - .5) * 1.5, 180); g.restore(); disc(g, 556, 788, 10, p.ink); g.restore()
  // the bell
  g.save(); g.translate(500, 300); g.rotate(swing); g.beginPath(); g.moveTo(-58, 88); g.quadraticCurveTo(-46, 62, -42, 30); g.quadraticCurveTo(-36, -18, 0, -18); g.quadraticCurveTo(36, -18, 42, 30); g.quadraticCurveTo(46, 62, 58, 88); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = p.or; g.stroke(); g.fillStyle = p.or; g.fill(); disc(g, 26 * sin(t * 17 - 1) * ring, 106, 17, p.or); g.restore()
  if (ring > .08) { g.globalAlpha = Math.min(1, ring * 1.6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -PI / 2 + s * (.72 + i * .34), q = 330 + 16 * sin(t * 20 + i); line(g, 500 + cos(a) * q, 340 + sin(a) * q, 500 + cos(a) * (q + 62), 340 + sin(a) * (q + 62), 22, p.hi) } g.globalAlpha = 1 }
}

// ---------------------------------------------------------------- 11:00: a lesson from home: one board, two people. 1000 × 860
const arc = (x, y, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const q = (a + (b - a) * i / n) * PI / 180; return [x + rx * cos(q), y + ry * sin(q)] })
const SUM = [[...arc(236, 176, 40, 36, 205, 440), ...arc(236, 250, 46, 40, 280, 515)], [[330, 190], [392, 252]], [[392, 190], [330, 252]], [[508, 292], [508, 140], [440, 240], [540, 240]], [[590, 200], [650, 200]], [[590, 242], [650, 242]]].map(s => walk(s, 36))
const ANS = [[[704, 176], [738, 142], [738, 292]], [...arc(820, 184, 42, 40, 190, 395), [786, 292], [870, 292]]].map(s => walk(s, 36))
const ink = (g, list, q, c) => { let left = q * list.length * 36, tip = null; g.lineJoin = 'round'; for (const s of list) { const k = floor(cl(left, 0, 36)); left -= 36; if (k > 1) { g.beginPath(); g.moveTo(...s[0]); for (let i = 1; i < k; i++) g.lineTo(...s[i]); g.lineWidth = 24; g.lineCap = 'round'; g.strokeStyle = c; g.stroke() } if (k) tip = s[k - 1]; if (k < 36) break } return q > 0 && q < 1 ? tip : null }
export function lesson(g, t, env, p = DAY) {
  const c = t % 11, a = seg(c, .5, 3.4), b = seg(c, 5, 6.8), ok = oB(seg(c, 7.2, 7.6), 2), out = 1 - seg(c, 10.2, 10.8), hop = c > 7.2 && c < 9 ? abs(sin(PI * (c - 7.2) * 1.6)) * 46 * (1 - seg(c, 8.4, 9)) : 0
  box(g, 500, 250, 920, 460, 52, p.ink); box(g, 500, 250, 860, 400, 30, '#fff'); g.globalAlpha = out
  const pen = ink(g, SUM, a, DAY.ink) || ink(g, ANS, b, p.or); g.globalAlpha = 1
  if (ok > 0) { g.save(); g.globalAlpha = out; g.translate(500, 372); g.scale(ok, ok); line(g, -44, -2, -12, 30, 24, p.tq); line(g, -12, 30, 54, -40, 24, p.tq); g.restore() }
  // the one who writes is heard; the other one looks at the board
  const talk = (x, y, s, on) => { if (on) for (let i = 0; i < 3; i++) { g.globalAlpha = .9 - i * .25; g.beginPath(); g.arc(x, y, 176 + i * 34 + 6 * sin(t * 9 + i), (s > 0 ? -24 : 156) * PI / 180, (s > 0 ? 24 : 204) * PI / 180); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = p.hi; g.stroke() } g.globalAlpha = 1 }
  const look = x => pen ? [cl((pen[0] - x) / 360, -1, 1), -.85] : [.1, -.2]
  for (const [x, col, e, on, up] of [[262, p.ink, p.eye, a > 0 && a < 1, 0], [738, p.tq, '#FFFFFF', b > 0 && b < 1, hop]]) {
    const y = 668 - up, [lx, ly] = look(x), me = x < 500, P = { ...p, eye: e, pup: me ? p.pup : DAY.ink, ink: col }; put(g, solid('0'), { s: .52, x, y: y + 4 * sin(t * 1.7 + x), sx: 1.02 }, col); for (const s of [-1, 1]) eye(g, x + s * 62, y - 40, 38, 54, blink(t + x, 3.3, 1.7), lx, ly, { p: P, env }); if (on) oval(g, x, y + 58, 34, 10 + 16 * abs(sin(t * 7)), me ? p.or : '#FFFFFF'); else smile(g, x, y + 44, 40, 24, 14, me ? e : '#FFFFFF'); talk(x, y, me ? -1 : 1, on)
  }
}

// ---------------------------------------------------------------- tomorrow: the sun peeks over the edge. 1000 × 620
export function sun(g, t, env, p = DAY) {
  const up = env.calm ? 1 : oB(seg(t, .2, 1.5), 1), y = lerp(980, 560, up) + 5 * sin(t * 1.2)
  for (let i = 0; i < 11; i++) { const a = PI + (i + .5) * PI / 11, z = 26 * sin(t * 2 + i * 1.3), q = seg(t, 1 + i * .05, 1.5 + i * .05); if (q > 0 || env.calm) line(g, 500 + cos(a) * 375, y + sin(a) * 375, 500 + cos(a) * (375 + (62 + z) * (env.calm ? 1 : q)), y + sin(a) * (375 + (62 + z) * (env.calm ? 1 : q)), 26, p.hi) }
  disc(g, 500, y, 310, p.or); for (const s of [-1, 1]) eye(g, 500 + s * 104, y - 130, 52, 78, blink(t, 3.7, 2.4), 0, -.1, { env, p: { ...DAY } }); smile(g, 500, y - 40, 60, 36, 18, DAY.ink)
}
// the last card: two zeros look up at the name. 1000 × 330
export function peek(g, t, env, p = DAY) { const up = env.calm ? 1 : oB(seg(t, .2, .9), 1.1); for (const s of [-1, 1]) { const x = 500 + s * 205, y = lerp(760, 300, up) + 7 * sin(t * 1.6 + s); put(g, solid('0'), { s: .58, x, y, rot: s * 2 }, p.ink); eye(g, x, y - 70, 56, 84, blink(t, 3.9, 2.6), -.1 * s, -.75, { p, env }) } }
