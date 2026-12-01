import test from 'node:test'
import assert from 'node:assert/strict'
import { GEMATRIA_GROUPS } from '../src/data/gematriaConcepts.js'
import { buildGematriaIndex, gematriaMatches } from '../src/utils/gematriaMatches.js'
import { gematriaOf } from '../src/utils/calc.js'

const index = buildGematriaIndex(GEMATRIA_GROUPS)

test('the list is clean Hebrew, and every word sits under its real value', () => {
  let count = 0
  for (const g of GEMATRIA_GROUPS) for (const text of g.items.split('|')) {
    assert.match(text, /^[א-ת" ]+$/, text); assert.equal(text, text.trim()); count++
  }
  assert.ok(count > 700, `only ${count} words`)
  for (const [value, list] of index) for (const m of list) assert.equal(gematriaOf(m.text).total, value)
})

test('known pairs: 505 is Sarah, 13 is love and one, 18 is life', () => {
  const texts = n => gematriaMatches(index, n).exact.map(m => m.text)
  assert.ok(texts(505).includes('שרה'))
  assert.ok(texts(13).includes('אהבה') && texts(13).includes('אחד'))
  assert.ok(texts(18).includes('חי'))
})

test('the typed word itself is not offered back, and a number without a match gets its neighbours', () => {
  assert.ok(!gematriaMatches(index, 505, 'שָׂרָה').exact.some(m => m.text === 'שרה'))
  let free = 300; while (index.has(free)) free++
  const got = gematriaMatches(index, free)
  assert.equal(got.exact.length, 0); assert.ok(got.near.length >= 1 && got.near[0].value < free)
  assert.deepEqual(gematriaMatches(index, 0), { exact: [], near: [] })
})

test('most everyday name values have at least one match', () => {
  let hit = 0
  for (let v = 20; v <= 700; v++) if (index.has(v)) hit++
  assert.ok(hit > 330, `only ${hit} of 681 values covered`)
})
