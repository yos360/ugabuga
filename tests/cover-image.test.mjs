import test from 'node:test'
import assert from 'node:assert/strict'
import { coverPos, coverSrc, dragCover, withCoverPos, COVER_DEFAULT } from '../src/utils/coverImage.js'
const U = 'https://x.co/a.webp'
test('framing travels with the photo address and can be removed again', () => {
  assert.deepEqual(coverPos(U), COVER_DEFAULT)
  const u = withCoverPos(U, { x: 30, y: 70.4, z: 1.25 })
  assert.equal(u, `${U}#pos=30,70,1.25`)
  assert.deepEqual(coverPos(u), { x: 30, y: 70, z: 1.25 })
  assert.equal(coverSrc(withCoverPos(u, { x: 0, y: 0, z: 9 })), U)
  assert.equal(coverPos(withCoverPos(u, { x: 0, y: 0, z: 9 })).z, 3)
})
test('dragging down shows more of the top, and a photo that fits exactly does not move', () => {
  const size = { w: 640, h: 360, nw: 1600, nh: 1067 }
  assert.ok(dragCover({ x: 50, y: 50, z: 1 }, 0, 20, size).y < 50)
  assert.equal(dragCover({ x: 50, y: 50, z: 1 }, 40, 0, size).x, 50)
  assert.equal(dragCover({ x: 50, y: 50, z: 1 }, 0, 9999, size).y, 0)
})
