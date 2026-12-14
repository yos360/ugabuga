import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SHAVUOT_QUIZ } from '../src/data/shavuot.js'

// "חוברת עבודה לשבועות" (/booklets/shavuot): data the pages and the answer key rely on.
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const src = read('src/booklets/shavuot.jsx')
const grab = name => {
  const m = src.match(new RegExp(`export const ${name} = (.+)\\n`))
  assert.ok(m, name)
  return Function(`return ${m[1]}`)()
}

test('shavuot booklet: quiz questions exist, are level 1 and have short options', () => {
  for (const id of grab('QUIZ_IDS')) {
    const q = SHAVUOT_QUIZ[id]
    assert.equal(q.level, 1, q.q)
    q.options.slice(0, 3).forEach(o => assert.ok(o.length <= 14, o))
  }
})

test('shavuot booklet: seven species, tablets and word search', () => {
  assert.equal(grab('SPECIES').length, 7)
  const letters = grab('TABLET_LETTERS'), missing = grab('MISSING')
  assert.equal(letters.join(''), 'אבגדהוזחטי')
  missing.forEach(l => assert.ok(letters.includes(l), l))
  const words = grab('WORDS')
  assert.equal(new Set(words).size, words.length)
  words.forEach(w => assert.ok(/^[א-ת]+$/.test(w) && w.length <= 10, w))
  grab('NOT_SHAVUOT').forEach(r => assert.equal(r.length, 5))
  assert.equal(7 * 7 + 1, 50)
})

test('shavuot booklet: registry, search, sitemap and news', () => {
  const reg = read('src/booklets/registry.js')
  const entry = reg.slice(reg.indexOf("slug: 'shavuot'"))
  assert.match(entry.slice(0, 120), /onRequest: true/)
  const pages = entry.slice(entry.indexOf('pages: ['), entry.indexOf('],', entry.indexOf('pages: ['))).match(/'[^']+'/g)
  assert.equal(pages.length, 16)
  assert.ok(read('public/sitemap-static.xml').includes('/booklets/shavuot<'))
  assert.ok(read('src/data/searchStatic.js').includes("to: '/booklets/shavuot'"))
  assert.ok(read('src/data/whatsNew.js').includes("to: '/booklets/shavuot'"))
})
