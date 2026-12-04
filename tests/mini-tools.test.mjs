import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MINI_TOOLS } from '../src/pages/tools/mini/index.js'

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')

test('every quick tool is wired: family entry, sitemap, search, llms.txt', () => {
  const sitemap = read('public/sitemap-static.xml'), search = read('src/data/searchStatic.js'), llms = read('public/llms.txt')
  assert.equal(new Set(MINI_TOOLS.map(t => t[0])).size, MINI_TOOLS.length, 'duplicate slug')
  for (const [slug, family] of MINI_TOOLS) {
    const src = read(`src/pages/tools/mini/${family}.jsx`)
    assert.match(src, new RegExp(`'${slug}': \\{`), `${slug} missing in ${family}.jsx`)
    for (const [name, text] of [['sitemap', sitemap], ['searchStatic', search], ['llms.txt', llms]]) assert.ok(text.includes(`/tools/${slug}`), `${slug} missing in ${name}`)
  }
})

test('quick tool SEO copy fits search snippets', () => {
  for (const family of new Set(MINI_TOOLS.map(t => t[1]))) {
    const src = read(`src/pages/tools/mini/${family}.jsx`)
    for (const [, title, description] of src.matchAll(/title: '([^']+)',\s*description: '([^']+)'/g)) {
      assert.ok(title.length <= 65, `title too long: ${title}`)
      assert.ok(description.length >= 90 && description.length <= 170, `description ${description.length} chars: ${description}`)
    }
  }
})

test('fraction ↔ decimal is exact', async () => {
  const { fractionToDecimal, formatDecimal, decimalToFraction } = await import('../src/pages/tools/mini/fractionMath.js')
  assert.equal(formatDecimal(fractionToDecimal(1, 3)), '0.(3)')
  assert.equal(formatDecimal(fractionToDecimal(3, 8)), '0.375')
  assert.equal(formatDecimal(fractionToDecimal(1, 7)), '0.(142857)')
  assert.equal(formatDecimal(fractionToDecimal(-5, 6)), '-0.8(3)')
  assert.equal(formatDecimal(fractionToDecimal(4, 2)), '2')
  assert.equal(fractionToDecimal(1, 0), null)
  assert.deepEqual(decimalToFraction('0.375'), [3n, 8n])
  assert.deepEqual(decimalToFraction('0.(3)'), [1n, 3n])
  assert.deepEqual(decimalToFraction('1.2(36)'), [68n, 55n])
  assert.deepEqual(decimalToFraction('-2.5'), [-5n, 2n])
  assert.equal(decimalToFraction('abc'), null)
})

test('App route list matches the tool registry', async () => {
  const { MINI_SLUGS } = await import('../src/pages/tools/mini/routes.js')
  assert.deepEqual(MINI_SLUGS, MINI_TOOLS.map(t => t[0]))
})
