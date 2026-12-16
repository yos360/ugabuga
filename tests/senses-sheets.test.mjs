import test from 'node:test'
import assert from 'node:assert/strict'
import { SENSES, THINGS, MATCH, WHICH, POPCORN, EXPERIMENTS, SIMPLE } from '../src/data/sensesSheets.js'

const ids = SENSES.map(s => s.id), sorted = a => [...a].sort()

test('senses sheets: every sense appears once in each matching column, never straight across', () => {
  for (const col of Object.values(MATCH)) assert.deepEqual(sorted(col), sorted(ids))
  MATCH.organs.forEach((o, i) => { assert.notEqual(o, MATCH.things[i]); assert.notEqual(o, MATCH.words[i]) })
})

test('senses sheets: every task covers all five senses with known answers', () => {
  assert.deepEqual(sorted(Object.keys(THINGS)), sorted(ids))
  assert.deepEqual(sorted(Object.keys(POPCORN)), sorted(ids))
  assert.deepEqual(EXPERIMENTS.map(e => e.id), ids)
  for (const id of ids) assert.equal(WHICH.filter(([, a]) => a === id).length, 2, id)
  assert.deepEqual(sorted(SIMPLE.map(([a]) => a)), sorted(ids))
  for (const [a, b] of SIMPLE) assert.ok(a !== b && ids.includes(b))
})
