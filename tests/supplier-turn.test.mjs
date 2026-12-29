import test from 'node:test'
import assert from 'node:assert/strict'
import { circle, nextOf, FREE_PLACE } from '../src/utils/supplierTurn.js'
import { promoName } from '../src/data/promoNames.js'
const seven = Array.from({ length: 7 }, (_, i) => ({ slug: 's-' + i, name: 'ספק ' + i }))
test('every supplier, the sponsor and the free place have their turn', () => {
  const l = circle(seven, { id: 'eureka' }), ids = l.map(x => x.id)
  for (const s of seven) assert.ok(ids.includes('supplier-' + s.slug))
  assert.ok(ids.includes('eureka')); assert.equal(ids.filter(x => x === FREE_PLACE.id).length, 2)
  const seen = new Set(l.map((_, i) => nextOf(l, i).id)); assert.equal(seen.size, 9)
})
test('a closed card gives way to the next, and nothing is shown when all were closed', () => {
  const l = circle(seven, null)
  assert.equal(nextOf(l, 0, id => id === 'supplier-s-0').id, 'supplier-s-1'); assert.equal(nextOf(l, 0, () => true), null)
})
test('the owner sees Hebrew names, never a code', () => { assert.match(promoName('supplier-free-place'), /פנוי/); assert.match(promoName('supplier-s-7ee7cbae'), /ספק/) })
