import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PAGES, FOODS, SHORT, CARDS, CONDS, NUSACH, GROUPS } from '../src/data/brachot.js'
const T = JSON.parse(readFileSync(new URL('../src/data/brachotTexts.json', import.meta.url), 'utf8'))
const map = readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')

test('every blessing page has a text or cards, a group and a sitemap line', () => {
  for (const p of PAGES) {
    assert.ok(p.cards ? CARDS[p.cards] : T[p.slug], p.slug); assert.ok(GROUPS.some(g => g[0] === p.g), p.slug)
    assert.ok(map.includes(`/blessings/${p.slug}<`), p.slug); assert.ok(p.faq.length >= 2 && p.desc.length <= 170, p.slug)
  }
  assert.ok(FOODS.length > 100 && FOODS.every(f => SHORT[f.key]))
})
test('texts: the Name is written "ה׳", every addition has a chip, no leftovers of the source', () => {
  for (const [slug, kinds] of Object.entries(T)) for (const [n, blocks] of Object.entries(kinds)) {
    assert.ok(NUSACH[n], n)
    for (const b of blocks) {
      const s = b.join(' '), c = b[0] === 's' ? b[3] : ['h', 'i', 't'].includes(b[0]) ? b[2] : null
      assert.ok(!/י[\u05b0-\u05bc]*ה[\u05b0-\u05bc]*ו[\u05b0-\u05bc]*ה(?![א-ת])/.test(s) && !/[<>{}]|undefined|tabId/.test(s), `${slug} ${s.slice(0, 60)}`)
      for (const x of c ? c.split('|') : []) assert.ok(CONDS[x] && PAGES.find(p => p.slug === slug).chips.includes(x), `${slug} ${x}`)
    }
  }
})
test('whole books: 33 verses of the manna with Targum, the chapters of Song of Songs', () => {
  assert.equal(T['parashat-haman'].all.length, 33); assert.ok(T['parashat-haman'].all.every(v => v[3].length > 10))
  const n = []; for (const b of T['shir-hashirim'].all) b[0] === 'h' ? n.push(0) : n[n.length - 1]++
  assert.deepEqual(n, [17, 17, 11, 16, 16, 12, 14, 14])
})
