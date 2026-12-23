import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LANGUAGE_TESTS, PARTS, sumPts } from '../src/data/languageTests.js'

test('the parts add up to 100', () => assert.equal(sumPts(PARTS), 100))

for (const [g, t] of Object.entries(LANGUAGE_TESTS)) {
  test(`grade ${g}: points of every part match its items`, () => {
    const got = [sumPts(t.text.q), sumPts(t.grammar.flatMap(x => x.items)), t.dictation.length, sumPts(t.writing.rubric)]
    assert.deepEqual(got, PARTS.map(p => p.pts))
    assert.equal(t.topics.length, t.grammar.length)
  })
  test(`grade ${g}: closed questions have one valid answer, open ones a rubric`, () => {
    for (const q of t.text.q) {
      if (q.opts) assert.ok(new Set(q.opts).size === 4 && q.opts[q.ans], q.q)
      else assert.ok(q.full && q.partial, q.q)
    }
    for (const it of t.grammar.flatMap(x => x.items)) assert.ok(it.q && it.a)
  })
  test(`grade ${g}: dictation words cannot be copied from the pupil's paper`, () => {
    const paper = [t.text.title, ...t.text.paras, ...t.text.q.flatMap(q => [q.q, ...(q.opts || [])]), ...t.grammar.flatMap(x => [x.title, x.instruct, ...x.items.map(i => i.q)]), t.writing.task].join(' ')
    const words = new Set(paper.split(/[^א-ת]+/))
    assert.deepEqual(t.dictation.filter(w => words.has(w)), [])
  })
  test(`grade ${g}: page is routed, in the sitemap and in the site search`, () => {
    const path = `/learn/reading/language-test-grade-${g}`
    for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js']) assert.ok(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').includes(path), f)
  })
}
