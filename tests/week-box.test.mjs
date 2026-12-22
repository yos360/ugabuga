import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { AGES, BOXES, bannerLetters, boxPages, boxQuiz, cleanNames } from '../src/data/weekBox.js'
const all = readFileSync('src/data/searchStatic.js', 'utf8'), app = readFileSync('src/App.jsx', 'utf8') + readFileSync('public/sitemap-static.xml', 'utf8'), has = p => all.includes(`to: '${p}'`) || app.includes(`path="${p}"`) || app.includes(`ugabuga.co.il${p}<`)
test('every box leads to real pages and has a quiz for each age', () => {
  for (const [id, b] of Object.entries(BOXES)) {
    for (const p of [b.hub, b.game[1], ...b.extra.map(x => x[1]), ...Object.values(b.page).map(x => x[1])]) assert.ok(has(p), `${id}: ${p}`)
    for (const [a] of AGES) { assert.equal(boxQuiz(b, [a]).length, 5); assert.equal(boxPages(b, [a]).length, 1) }
    assert.equal(boxQuiz(b, ['gan', 'hv']).length, 10); assert.ok(bannerLetters(b.word).length <= 12)
  }
})
test('names are cleaned and limited', () => {
  assert.deepEqual(cleanNames(' נועה ,  איתי\n\nליאור  כהן'), ['נועה', 'איתי', 'ליאור כהן'])
  assert.equal(cleanNames(Array(60).fill('א').join(',')).length, 40)
})
