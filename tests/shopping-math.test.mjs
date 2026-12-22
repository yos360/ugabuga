// /printables/money-worksheets: generated prices, lists and change stay in range for each grade.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ITEMS, shoppingSet, lineTotal, shekels, sum } from '../src/data/shoppingMath.js'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const PATH = '/printables/money-worksheets'
const MAX = { 1: 20, 2: 100, 3: 250 }

test('every generated set stays in its grade range and its answers add up', () => {
  for (const level of [1, 2, 3]) for (let seed = 1; seed <= 500; seed++) {
    const s = shoppingSet(level, seed), at = `level ${level} seed ${seed}`
    assert.equal(s.shop.length, 8, at)
    for (const w of s.wallets) assert.ok(sum(w) > 0 && sum(w) <= MAX[level], `${at}: wallet ${w}`)
    for (const l of s.lists) {
      assert.ok(lineTotal(l) <= MAX[level], `${at}: list`)
      assert.equal(new Set(l.map(x => x.item.id)).size, l.length, `${at}: repeated item`)
    }
    for (const c of s.change) {
      assert.equal(c.total, c.n * c.item.price, at)
      assert.ok(c.paid && c.change > 0 && c.total + c.change === c.paid, `${at}: change`)
    }
    assert.equal(s.enough.filter(e => e.ok).length, 3, at)
    for (const e of s.enough) assert.ok(e.have > 0 && Math.abs(e.have - lineTotal(e.lines)) === e.gap && e.gap > 0 && e.ok === (e.have > e.total), `${at}: enough`)
  }
})

test('half shekels are written in agorot', () => {
  assert.equal(shekels(12), '12 ₪')
  assert.equal(shekels(107.5), '107 ₪ ו־50 אג׳')
})

test('every shop item has a drawing', () => {
  const page = read('src/pages/printables/ShoppingMath.jsx'), produce = read('src/components/winterproduce/WinterProduceArt.jsx').split('export const PRODUCE_ART')[1]
  for (const i of ITEMS.stationery) assert.match(page, new RegExp(`\\n  ${i.id}: <g`), i.id)
  for (const i of ITEMS.produce) assert.match(produce, new RegExp(`\\b${i.id}: [A-Z]`), i.id)
})

test('the page is routed, listed and linked', () => {
  assert.ok(read('src/App.jsx').includes(`path="${PATH}"`))
  assert.ok(read('public/sitemap-static.xml').includes(`${PATH}</loc>`))
  for (const f of ['src/data/searchStatic.js', 'src/data/whatsNew.js', 'src/data/printableCategories.js', 'src/math/MathPages.jsx']) assert.ok(read(f).includes(PATH), f)
})
