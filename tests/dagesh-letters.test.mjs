import test from 'node:test'
import assert from 'node:assert/strict'
import { DAGESH_PAIRS, DAGESH_WORDS, withoutDot } from '../src/data/dageshLetters.js'

const hasDot = (word, letter) => new RegExp(letter + '[\\u05B0-\\u05C7]*').exec(word)[0].includes('ּ')

test('every word is spelled the way its answer says, and the question hides the dot', () => {
  for (const w of DAGESH_WORDS) {
    assert.equal(hasDot(w.word, w.letter), w.dot, w.word)
    assert.equal(hasDot(withoutDot(w), w.letter), false, w.word)
    assert.equal(w.word === withoutDot(w), !w.dot, w.word)
  }
})

test('pairs show the dotted letter first', () => {
  for (const { hard, soft } of DAGESH_PAIRS) {
    assert.ok(hasDot(hard.word, soft.letter), hard.word)
    assert.ok(!hasDot(soft.word, soft.letter), soft.word)
  }
})
