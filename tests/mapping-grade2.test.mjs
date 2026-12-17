import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as M from '../src/data/mappingGrade2.js'

const POINT = /[\u05B0-\u05BC\u05C1\u05C2]/
const pointed = s => s.split(/\s+/).filter(w => /[א-ת]/.test(w)).every(w => POINT.test(w))

test('scores match the items on the sheets', () => {
  assert.equal(M.SYLLABLES.length, 20)
  assert.equal(new Set(M.SYLLABLES).size, 20)
  assert.equal(M.WORDS_TOTAL, 20)
  assert.equal(M.LANGUAGE_TOTAL, 16)
  assert.equal(M.DICTATION_TOTAL, 10)
})

test('texts are short, pointed and get longer', () => {
  const n = M.TEXTS.map(M.textWords)
  assert.ok(n[0] < n[1] && n.every(x => x >= 25 && x <= 60), n.join())
  for (const t of M.TEXTS) {
    assert.ok(pointed(t.text) && pointed(t.title), t.id)
    assert.equal(t.qa.length, 3)
  }
})

test('each rhyme answer is one of its options', () => {
  const bare = s => s.replace(/[\u0591-\u05C7]/g, '')
  for (const [, options, answer] of M.RHYMES) assert.ok(options.map(bare).includes(answer))
})
