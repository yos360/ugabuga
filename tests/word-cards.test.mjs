import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { WORD_TOPICS, WORD_COUNT, wordText, matchOrder } from '../src/data/wordCards.js'

const plain = t => t.replace(/[֑-ׇ]/g, '')

test('10 topics of 8 words; pointed and plain spellings are the same word', () => {
  assert.equal(WORD_TOPICS.length, 10)
  assert.equal(WORD_COUNT, 80)
  assert.equal(new Set(WORD_TOPICS.map(t => t.id)).size, 10)
  const seen = new Set(), pictures = new Set()
  for (const t of WORD_TOPICS) {
    assert.equal(t.words.length, 8, t.id)
    for (const x of t.words) {
      assert.ok(x.emoji && /[֑-ׇ]/.test(x.n) && !/[֑-ׇ]/.test(x.p), x.n)
      // Full spelling may add a י or ו (כִּסֵּא / כיסא), never other letters.
      assert.equal(plain(x.n).replace(/[יו]/g, ''), x.p.replace(/[יו]/g, ''), `${x.n} vs ${x.p}`)
      assert.ok(!seen.has(x.p) && !pictures.has(x.emoji), `repeated: ${x.p}`)
      seen.add(x.p); pictures.add(x.emoji)
      assert.equal(wordText(x, true), x.n)
      assert.equal(wordText(x, false), x.p)
    }
  }
})

test('matching worksheet: every picture appears once and none sits across from its word', () => {
  WORD_TOPICS.forEach((t, i) => {
    const order = matchOrder(i)
    assert.deepEqual([...order].sort(), [0, 1, 2, 3, 4, 5, 6, 7], t.id)
    order.forEach((w, row) => assert.notEqual(w, row, t.id))
  })
  assert.notDeepEqual(matchOrder(0), matchOrder(1))
})

test('the page is routed, searchable and in the sitemap', () => {
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8')
  assert.ok(read('../src/App.jsx').includes('path="/printables/word-cards"'))
  assert.ok(read('../src/data/searchStatic.js').includes("to: '/printables/word-cards'"))
  assert.equal(read('../public/sitemap-static.xml').split('<loc>https://ugabuga.co.il/printables/word-cards</loc>').length, 2)
})
