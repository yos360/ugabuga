import test from 'node:test'
import assert from 'node:assert/strict'
import { CHOLAM_MALE, CHOLAM_CHASER, CHOLAM_SORT, CHOLAM_PAIRS } from '../src/booklets/nikudData.js'

const male = w => /וֹ/.test(w)
const chaser = w => /[^ו][ּׁׂ]*ֹ/.test(w) && !male(w)

test('cholam words are in the right group, wrong spelling differs', () => {
  for (const [w, , wrong] of CHOLAM_MALE) { assert.ok(male(w), w); assert.ok(!male(wrong) && wrong !== w, wrong) }
  for (const [w, , wrong] of CHOLAM_CHASER) { assert.ok(chaser(w), w); assert.ok(male(wrong), wrong) }
})

test('sort bank: every word has exactly one kind of cholam, both kinds present, no repeats', () => {
  assert.equal(new Set(CHOLAM_SORT).size, CHOLAM_SORT.length)
  for (const w of CHOLAM_SORT) assert.ok(male(w) !== chaser(w), w)
  assert.equal(CHOLAM_SORT.filter(male).length, CHOLAM_SORT.length / 2)
})

test('each reading pair is male | chaser', () => {
  for (const [a, b] of CHOLAM_PAIRS) { assert.ok(male(a), a); assert.ok(chaser(b), b) }
})
