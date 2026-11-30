import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FLUENCY_TEXTS, wordCount } from '../src/data/fluencyTexts.js'

// Any Hebrew vowel or dagesh/shin-dot mark (U+05B0–U+05BC, U+05C1–U+05C2).
const POINT = /[ְ-ּׁׂ]/

test('8–10 texts with unique ids', () => {
  assert.ok(FLUENCY_TEXTS.length >= 8 && FLUENCY_TEXTS.length <= 10)
  const ids = FLUENCY_TEXTS.map(t => t.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('every text is 80–150 words', () => {
  for (const t of FLUENCY_TEXTS) {
    const n = wordCount(t.text)
    assert.ok(n >= 80 && n <= 150, `${t.id}: ${n} words`)
  }
})

test('every Hebrew word is fully pointed (has at least one vowel mark)', () => {
  for (const t of FLUENCY_TEXTS) {
    const words = t.text.split(/\s+/).filter(Boolean)
    const bare = words.filter(w => /[א-ת]/.test(w) && !POINT.test(w))
    assert.deepEqual(bare, [], t.id)
  }
})

test('titles and emoji are present', () => {
  for (const t of FLUENCY_TEXTS) {
    assert.ok(t.title && t.emoji, t.id)
  }
})
