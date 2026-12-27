import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import booklet from '../src/booklets/content/powers-order-triangles-grade-7.js'

// Every value in the powers / order of operations / triangles booklet is worked out again here, and every
// drawing is measured: a labelled angle, height or area must be the one that is really drawn.
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const PATH = '/booklets/powers-order-triangles-grade-7'
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const num = v => Number(String(v).replace(/−/g, '-').replace(/[,°]/g, ''))
function value(expr) {
  let e = expr.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d),(?=\d{3})/g, '$1')
  for (let m; (m = /[⁰¹²³⁴-⁹]+/.exec(e));) {
    const n = [...m[0]].map(c => SUP.indexOf(c)).join('')
    let i = m.index - 1
    if (e[i] === ')') { for (let d = 0; ; i--) { if (e[i] === ')') d++; if (e[i] === '(' && !--d) break } while (/\w/.test(e[i - 1] || '')) i-- } else while (/\d/.test(e[i - 1] || '')) i--
    e = `${e.slice(0, i)}Math.pow(${e.slice(i, m.index)},${n})${e.slice(m.index + m[0].length)}`
  }
  assert.match(e, /^[\d\s+\-*/().,Mathpow]+$/, expr)
  return Function(`return (${e})`)()
}
const sections = type => booklet.sections.filter(s => s.type === type)
const angle = (p, s) => {
  const [a, v, b] = [...s].map(k => p[k]), u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]
  return Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI
}
const area = ({ A, B, C }) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2
const dist = (p, s) => Math.hypot(p[s[0]][0] - p[s[1]][0], p[s[0]][1] - p[s[1]][1])
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} / ${b}`)

test('powers and order of operations: every answer is right', () => {
  assert.equal(value('−3²'), -9)
  assert.equal(value('(−3)²'), 9)
  assert.equal(value('10 − 2 × (3 − (−1)²)²'), 2)
  for (const s of sections('problems')) for (const [e, a] of s.items) near(value(e), num(a), e)
  for (const s of sections('truefalse')) for (const [t, v] of s.items) if (t.includes('=')) assert.equal(Math.abs(value(t.split('=')[0]) - value(t.split('=')[1])) < 1e-9, v, t)
  for (const s of sections('explain')) for (const r of s.rows) {
    if (s.rows[0][0] === 'סוגריים') { const [l, z] = r[1].split('='); near(value(l), value(z), r[1]); near(value(r[2]), -6, r[2]) }
    else near(value(r[0]), num(r.at(-1)), r[0])
  }
})

test('drawings: labels match what is drawn, and answers match the drawing', () => {
  const drawn = [...sections('figures').flatMap(s => s.items), ...sections('proof').flatMap(s => s.proofs)].filter(x => x.fig && !x.fig.grid)
  assert.ok(drawn.length >= 26)
  for (const { fig, q = '', a } of drawn) {
    for (const [s, label] of fig.ang || []) {
      const real = angle(fig.pts, s)
      if (/^\d+°$/.test(label)) near(real, num(label), `${s} ${label}`)
      else if (label === '?' && a) near(real, num(a), `${s} ?`)
      else if (label !== '?') near(real, Function('x', `return ${label.replace(/(\d)x/, '$1*x').replace('°', '')}`)(num(a)), `${s} ${label}`)
    }
    for (const s of fig.right || []) near(angle(fig.pts, s), 90, s)
    const t = Object.keys(fig.ticks || {})
    t.forEach(s => near(dist(fig.pts, s), dist(fig.pts, t[0]), `equal sides ${s}`))
    if (q.includes('סמ״ר')) {
      const given = /השטח (\d+)/.exec(q)
      near(area(fig.pts), given ? num(given[1]) : a, q)
      const base = /BC = (\d+)/.exec(q)
      if (base) near(dist(fig.pts, 'BC'), num(base[1]), q)
      if (q.includes('הצלע BC')) near(dist(fig.pts, 'BC'), a, q)
      for (const [s, l] of Object.entries(fig.len)) near(dist(fig.pts, s), l === '?' ? a : num(l), `${s} in ${q}`)
    }
  }
})

test('coordinate plane: points and areas', () => {
  const grids = sections('figures').filter(s => s.fig || s.items[0].fig.grid)
  assert.equal(grids.length, 3)
  const text = ([x, y]) => `(${x}, ${y})`.replace(/-/g, '−')
  Object.values(grids[0].fig.pts).forEach((p, i) => assert.equal(grids[0].items[i].a, text(p)))
  for (const it of grids[1].items) {
    const p = Object.fromEntries([...it.q.matchAll(/([ABC])\((−?\d), (−?\d)\)/g)].map(m => [m[1], [num(m[2]), num(m[3])]]))
    near(area(p), num(/\d+$/.exec(it.a)[0]), it.q)
    const angles = ['BAC', 'ABC', 'ACB'].map(s => angle(p, s)), sides = ['AB', 'BC', 'CA'].map(s => dist(p, s).toFixed(6))
    assert.equal(angles.some(x => Math.abs(x - 90) < 1e-6), it.a.includes('ישר זווית'), it.q)
    assert.equal(angles.some(x => x > 90.001), it.a.includes('קהה'), it.q)
    assert.equal(new Set(sides).size < 3, it.a.includes('שווה שוקיים'), it.q)
  }
  for (const it of grids[2].items) near(area(it.fig.pts), it.a, it.q)
})

test('the reason bank holds every missing reason, and the booklet is listed on the site', () => {
  const [first] = sections('proof')
  for (const p of first.proofs) for (const r of p.rows) if (r[2]) assert.ok(first.bank.includes(r[1]), r[1])
  for (const f of ['src/data/searchStatic.js', 'src/data/whatsNew.js', 'public/sitemap-static.xml']) assert.ok(read(f).includes(PATH), f)
})
