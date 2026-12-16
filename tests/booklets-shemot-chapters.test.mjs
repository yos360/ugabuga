import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import content from '../src/booklets/content/shemot-chapters-1-4.js'
import meta from '../src/booklets/meta/shemot-chapters-1-4.js'

// "חוברת עבודה לספר שמות פרקים א׳–ד׳" (/booklets/shemot-chapters-1-4): stays inside Exodus 1–4 and is listed.
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const CHAPTERS = new Set(['א', 'ב', 'ג', 'ד'])

test('shemot 1–4: every verse reference is in chapters א–ד', () => {
  const all = JSON.stringify(content.sections)
  const refs = [...all.matchAll(/\(([א-ת]), [א-ת]{1,2}(?:–[א-ת]{1,2})?\)/g)].map(m => m[1])
  assert.ok(refs.length >= 25, `only ${refs.length} references`)
  refs.forEach(c => assert.ok(CHAPTERS.has(c), `chapter ${c}`))
})

test('shemot 1–4: two reading pages per chapter, in order', () => {
  const reads = meta.pages.slice(1, 9)
  assert.deepEqual(reads.map(t => t.match(/^פרק ([א-ד]):/)[1]), ['א', 'א', 'ב', 'ב', 'ג', 'ג', 'ד', 'ד'])
  content.sections.slice(0, 8).forEach(s => assert.equal(s.type, 'read'))
})

test('shemot 1–4: registry, search, sitemap and news', () => {
  assert.equal(meta.onRequest, true)
  assert.ok(read('public/sitemap-static.xml').includes('/booklets/shemot-chapters-1-4<'))
  assert.ok(read('src/data/searchStatic.js').includes("to: '/booklets/shemot-chapters-1-4'"))
  assert.ok(read('src/data/whatsNew.js').includes("to: '/booklets/shemot-chapters-1-4'"))
})
