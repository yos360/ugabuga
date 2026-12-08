import { test } from 'node:test'
import assert from 'node:assert/strict'
import { QUIZ, SWAPS, COMPOUNDS, ACTIVITIES, HLD_DATE, HLD_FAQ } from '../src/data/hebrewLanguageDay.js'

test('Hebrew Language Day 5787 is Thursday 31 December 2026 (21 Tevet)', () => {
  const d = new Date(HLD_DATE.iso + 'T12:00:00Z')
  const heb = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  assert.equal(heb, '21 Tevet 5787')
  assert.equal(d.getUTCDay(), 4)
})

test('content is complete and unique', () => {
  assert.equal(QUIZ.length, 10)
  for (const q of QUIZ) { assert.ok(q.answer >= 0 && q.answer < q.options.length); assert.equal(new Set(q.options).size, q.options.length) }
  assert.equal(SWAPS.length, 12) // the printed sheet's fixed shuffle covers 12 rows
  assert.equal(new Set(SWAPS.map(s => s.hebrew)).size, 12)
  assert.equal(new Set(ACTIVITIES.map(a => a.id)).size, ACTIVITIES.length)
  assert.ok(COMPOUNDS.every(c => c.parts.length === 2 && c.word))
  assert.ok(HLD_FAQ.length >= 5)
})
