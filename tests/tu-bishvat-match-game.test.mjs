import test from 'node:test'
import assert from 'node:assert/strict'
import { SYMBOLS, THEME } from '../src/data/tuBishvatMatchGame.js'
import { DECKS, deckCards, common } from '../src/data/hanukkahMatchGame.js'

const SPECIES = ['wheat', 'barley', 'grape', 'fig', 'pomegranate', 'olive', 'date']

test('tu bishvat symbols: 31, unique ids and words, each drawable', () => {
  assert.equal(SYMBOLS.length, 31)
  assert.equal(new Set(SYMBOLS.map(s => s.id)).size, 31)
  assert.equal(new Set(SYMBOLS.map(s => s.w)).size, 31)
  for (const s of SYMBOLS) {
    assert.ok(s.w && (s.e || s.sp), s.id)
    if (s.sp) assert.ok(SPECIES.includes(s.sp), s.id)
  }
  assert.equal(THEME.symbols, SYMBOLS)
})

test('tu bishvat decks: every two cards share exactly one symbol', () => {
  for (const d of DECKS) {
    const cards = deckCards(d.id, SYMBOLS)
    for (const c of cards) assert.ok(c.every(Boolean), d.id)
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++)
      assert.equal(common(cards[i], cards[j]).length, 1, `${d.id} ${i}/${j}`)
  }
})
