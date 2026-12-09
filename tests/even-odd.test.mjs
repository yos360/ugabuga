import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isEven, parityWord, DOT_GROUPS, SORT_NUMBERS, BIG_NUMBERS, SUMS, SEQUENCES, GAME_NUMBERS } from '../src/data/evenOdd.js'

test('parity helpers', () => {
  assert.equal(parityWord(0), 'זוגי')
  assert.equal(parityWord(381), 'אי־זוגי')
})

test('every list mixes evens and odds and has no repeats', () => {
  for (const [name, list] of Object.entries({ DOT_GROUPS, SORT_NUMBERS, BIG_NUMBERS, GAME_NUMBERS })) {
    assert.equal(new Set(list).size, list.length, name)
    assert.ok(list.some(isEven) && list.some(n => !isEven(n)), name)
  }
  assert.ok(SUMS.some(([a, b]) => isEven(a + b)) && SUMS.some(([a, b]) => !isEven(a + b)))
})

test('sequences step by two', () => {
  for (const s of SEQUENCES) s.forEach((n, i) => i && assert.equal(n - s[i - 1], 2))
})
