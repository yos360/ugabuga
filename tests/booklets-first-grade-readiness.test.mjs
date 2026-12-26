import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bookletBySlug } from '../src/booklets/registry.js'
import * as D from '../src/booklets/firstGradeReadinessData.js'

const b = bookletBySlug('first-grade-readiness')

test('the page numbers in the module follow the registry list', () => {
  const src = readFileSync(new URL('../src/booklets/firstGradeReadiness.jsx', import.meta.url), 'utf8')
  const body = src.slice(src.indexOf('export default'))
  assert.equal(b.pages.length, 24)
  assert.deepEqual([...body.matchAll(/ n=\{(\d+)\}/g)].map(m => +m[1]), Array.from({ length: 22 }, (_, i) => i + 2))
  for (const [, n] of body.matchAll(/title: 'עמוד (\d+) —/g)) assert.ok(+n < 23)
})

test('first sound: exactly one option starts like the target', () => {
  for (const [[, word], options] of D.FIRST_SOUND) assert.deepEqual(options.map(([, w]) => w[0] === word[0]), [true, false, false], word)
})

test('letters, rhymes and listening shapes match their pictures', () => {
  for (const [l, , w] of D.LETTER_PICS) assert.equal(w[0], l)
  assert.equal(new Set(D.LETTER_PICS.map(p => p[0])).size, D.LETTER_PICS.length)
  const ends = D.RHYMES.map(([[, a], [, c]]) => { assert.equal(a.slice(-2), c.slice(-2)); return a.slice(-3) })
  assert.equal(new Set(ends).size, ends.length)
  const count = k => D.SHAPE_GRID.flat().filter(s => s === k).length
  assert.deepEqual(['heart', 'triangle', 'rectangle', 'star', 'circle', 'square'].map(count), [1, 1, 1, 2, 2, 2])
  assert.ok(D.SHAPE_GRID[0].includes('square') && D.SHAPE_GRID[2].includes('square'))
})

test('counting stays within 10, and more / equal both appear', () => {
  assert.ok([...D.COUNT.map(c => c[1]), ...D.COMPARE.flatMap(c => [c[1], c[2]])].every(k => k >= 1 && k <= 10))
  assert.equal(D.COMPARE.filter(([, x, y]) => x === y).length, 2)
  assert.equal(new Set(D.STORIES.flatMap(s => s[1])).size, 8)
})
