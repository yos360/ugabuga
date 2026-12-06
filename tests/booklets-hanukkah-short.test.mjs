import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// "חוברת חנוכה קצרה לכיתות ג׳–ה׳" (/booklets/hanukkah-short-grades-3-5): the puzzles and the answer key must agree.
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const src = read('src/booklets/hanukkahShort.jsx')
const grab = name => {
  const start = src.indexOf(`\nconst ${name} = `)
  assert.ok(start >= 0, name)
  const from = src.indexOf('=', start) + 1, eol = src.indexOf('\n', from)
  const end = src.slice(from, eol).trim().endsWith(']') ? eol : src.indexOf('\n]\n', from) + 2
  return Function(`return ${src.slice(from, end)}`)()
}

test('hanukkah short: hidden word column spells מודיעין', () => {
  const hidden = grab('HIDDEN')
  assert.equal(hidden.map(([, w, pos]) => w[pos]).join(''), 'מודיעין')
  assert.match(src, /HIDDEN_WORD = 'מודיעין'/)
})

test('hanukkah short: word search words fit a 10×10 grid', () => {
  const words = grab('SEARCH_WORDS')
  assert.equal(words.length, 10)
  words.forEach(w => assert.ok(/^[א-ת]+$/.test(w) && w.length <= 10, w))
})

test('hanukkah short: true/false has both answers and every false one has a correction', () => {
  const tf = grab('TRUE_FALSE')
  assert.ok(tf.some(x => x[1]) && tf.some(x => !x[1]))
  tf.forEach(([s, v, fix]) => assert.ok(v || fix, s))
})

test('hanukkah short: math answers', () => {
  const tonight = k => k + 1, total = k => Array.from({ length: k }, (_, i) => tonight(i + 1)).reduce((a, b) => a + b, 0)
  assert.equal(total(8), 44)
  assert.equal(50 - 6 * 4, 26)
  assert.equal(5 * 6 - 13, 17)
  assert.equal(3 * 44 / 44, 3)
  let sum = 0, night = 0
  while (sum <= 20) sum += ++night
  assert.equal(night, 6)
  const p = grab('PROBLEMS')
  assert.match(p[0][1], /26/); assert.match(p[1][1], /17/); assert.match(p[2][1], /3 קופסאות/); assert.match(p[3][1], /17:55/); assert.match(p[4][1], /השישי/)
})

test('hanukkah short: registry, search, sitemap and news', () => {
  const reg = read('src/booklets/registry.js')
  const entry = reg.slice(reg.indexOf("slug: 'hanukkah-short-grades-3-5'"))
  assert.match(entry.slice(0, 200), /onRequest: true/)
  const pages = entry.slice(entry.indexOf('pages: ['), entry.indexOf('],', entry.indexOf('pages: ['))).match(/'[^']+'/g).map(p => p.slice(1, -1))
  assert.equal(pages.length, 10)
  assert.ok(read('public/sitemap-static.xml').includes('/booklets/hanukkah-short-grades-3-5<'))
  assert.ok(read('src/data/searchStatic.js').includes("to: '/booklets/hanukkah-short-grades-3-5'"))
  assert.ok(read('src/data/whatsNew.js').includes("to: '/booklets/hanukkah-short-grades-3-5'"))
})
