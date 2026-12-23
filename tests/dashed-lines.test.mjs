import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

test('dashed writing paper is routed, searchable and listed in the sitemap', () => {
  assert.match(read('src/App.jsx'), /path="\/printables\/dashed-lines" element={<WritingPaper key="dashed-lines" kind="dashed-lines"/)
  assert.match(read('src/data/searchStatic.js'), /to: '\/printables\/dashed-lines'/)
  assert.match(read('public/sitemap-static.xml'), /ugabuga\.co\.il\/printables\/dashed-lines</)
})

test('dashed writing paper opens with 10 lines', () => {
  const page = read('src/pages/printables/WritingPaper.jsx')
  const block = page.slice(page.indexOf("'dashed-lines': {"), page.indexOf("'grid-paper': {"))
  assert.match(block, /\['10', '10 שורות'\]/)
  assert.match(block, /def: '10'/)
})
