// /gan/lines-and-shapes: the sorting cards are the shapes they claim to be, and the page is registered.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PATH, STEPS, CARDS } from '../src/data/linesShapes.js'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const isSquare = p => p.length === 4 && p.every((a, i) => {
  const b = p[(i + 1) % 4], c = p[(i + 2) % 4], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]
  return u[0] * v[0] + u[1] * v[1] === 0 && Math.hypot(...u) === Math.hypot(...v)
})

test('three cards of every kind, and each one is what it claims', () => {
  assert.deepEqual(STEPS.map(s => s.id), ['line', 'circle', 'triangle', 'square'])
  for (const kind of ['circle', 'triangle', 'square', 'other']) assert.equal(CARDS.filter(c => c.kind === kind).length, 3, kind)
  for (const c of CARDS) {
    if (c.kind === 'circle') assert.ok(c.r)
    if (c.kind === 'triangle') assert.equal(c.points.length, 3)
    if (c.points) assert.equal(isSquare(c.points), c.kind === 'square', c.id)
  }
})
test('the page has a route, sitemap, search, hub and news entries', () => {
  for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js', 'src/data/whatsNew.js', 'src/data/ganHubs.js']) assert.ok(read(f).includes(PATH), f)
})
