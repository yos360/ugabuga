import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { VOWEL_DECKS, VOWEL_WORD_COUNT } from '../src/data/vowelCards.js'

test('every word uses only the marks of its deck, contains its vowel, and appears once', () => {
  assert.equal(VOWEL_WORD_COUNT, 96)
  const seen = new Set()
  for (const d of VOWEL_DECKS) {
    assert.equal(d.words.length, 16, d.id)
    for (const w of d.words) {
      for (const m of w.match(/[\u0591-\u05C7]/g)) assert.ok(d.marks.includes(m), `${d.id}: ${w} has U+${m.charCodeAt(0).toString(16)}`)
      assert.match(w, d.own)
      assert.ok(!seen.has(w), `repeated: ${w}`)
      seen.add(w)
    }
  }
})

test('the page is routed, searchable and in the sitemap', () => {
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8')
  assert.ok(read('../src/App.jsx').includes('path="/printables/vowel-reading-cards"'))
  assert.ok(read('../src/data/searchStatic.js').includes("to: '/printables/vowel-reading-cards'"))
  assert.equal(read('../public/sitemap-static.xml').split('<loc>https://ugabuga.co.il/printables/vowel-reading-cards</loc>').length, 2)
})
