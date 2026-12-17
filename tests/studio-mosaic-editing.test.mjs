import assert from 'node:assert/strict'
import test from 'node:test'
import { mosaicTileAt, replaceMosaicPhoto } from '../src/studio/mosaicEditing.js'

const base = { type: 'mosaic', x: 10, y: 20, w: 100, h: 60, gap: 2 }
const cells = [{ x: .5, y: 0, w: .5, h: .5 }, { x: 0, y: 0, w: .5, h: .5 }]

test('hit testing respects model order, page offset, gaps and empty mask area', () => {
  assert.equal(mosaicTileAt(base, { x: 85, y: 35 }, cells), 0)
  assert.equal(mosaicTileAt(base, { x: 35, y: 35 }, cells), 1)
  for (const p of [{ x: 60, y: 35 }, { x: 85, y: 55 }, { x: 0, y: 35 }, { x: 35, y: NaN }]) {
    assert.equal(mosaicTileAt(base, p, cells), null)
  }
  assert.equal(mosaicTileAt({ ...base, gap: 50 }, { x: 85, y: 35 }, cells), null)
})

test('hit testing inverts rotation around the item centre', () => {
  for (const rot of [90, -90, 17]) {
    const r = rot * Math.PI / 180
    // Before rotation the first tile centre is (85,35): (+25,-15) relative to (60,50).
    const x = 60 + 25 * Math.cos(r) + 15 * Math.sin(r)
    const y = 50 + 25 * Math.sin(r) - 15 * Math.cos(r)
    assert.equal(mosaicTileAt({ ...base, rot }, { x, y }, cells), 0)
  }
})

test('rounded-away corners do not select an image', () => {
  assert.equal(mosaicTileAt({ ...base, radius: 30 }, { x: 61.1, y: 21.1 }, cells), null)
  assert.equal(mosaicTileAt({ ...base, radius: 30 }, { x: 85, y: 35 }, cells), 0)
})

test('replacing one repeated mosaic photo preserves other visual occurrences', () => {
  const item = { ...base, photos: Object.freeze(['a', 'b']) }
  const next = replaceMosaicPhoto(item, 2, 'c', 5)
  assert.deepEqual(next.photos, ['a', 'b', 'c', 'b', 'a'])
  assert.deepEqual(item.photos, ['a', 'b'])
  assert.equal(next.gap, item.gap)
  assert.equal(replaceMosaicPhoto(next, 2, 'c', 5), next)
  assert.equal(replaceMosaicPhoto(item, 5, 'c', 5), item)
  assert.deepEqual(replaceMosaicPhoto(base, 1, 'c', 4).photos, [null, 'c', null, null])
  assert.deepEqual(replaceMosaicPhoto({ ...base, photos: ['a', 'b', 'c'] }, 0, 'd', 2).photos, ['d', 'b', 'c'])
})

test('heart tiles respect the renderer’s clip and clamped gap', () => {
  const heart = { ...base, shape: 'heart', gap: 100 }
  const point = { x: 85, y: 35 }
  assert.equal(mosaicTileAt(heart, point, cells), 0)
  const tileGap = (it, w, h, k) => {
    assert.equal(it, heart)
    assert.deepEqual([w, h, k], [50, 30, 1])
    return 8.4
  }
  assert.equal(mosaicTileAt(heart, point, cells, { tileGap, heartContains: (...args) => {
    assert.deepEqual(args, [100, 60, 75, 15])
    return true
  } }), 0)
  assert.equal(mosaicTileAt(heart, point, cells, { tileGap, heartContains: () => false }), null)
})
