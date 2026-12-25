import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { scene, dayNo, W, H } from '../src/find/find.js'
test('day 1 is 26.12.2026, and every day has one hero and eight different things inside the picture', () => {
  assert.equal(dayNo('2026-12-26'), 1)
  const seen = new Set()
  for (const hero of ['capy', 'buga']) for (let d = 1; d <= 370; d++) {
    const s = scene(d, hero); seen.add(hero + s.hero.x + s.hero.y)
    assert.equal(new Set(s.things.map(o => o.k)).size, 8)
    for (const o of [s.hero, ...s.things]) assert.ok(o.x > 20 && o.x < W - 20 && o.y > 60 && o.y < H - 10, `${hero} ${d}`)
    for (const o of s.things) assert.ok(Math.hypot(o.x - s.hero.x, o.y - s.hero.y) > 55, `${hero} ${d}: a thing covers the hero`)
  }
  assert.ok(seen.size > 700)
})
test('the drawing engine is the same file on both sites (change both together)', () => {
  assert.equal(createHash('sha256').update(readFileSync(new URL('../src/find/find.js', import.meta.url))).digest('hex').slice(0, 16), '5e57d8a711a8e239')
})
