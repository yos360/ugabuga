// Riddles on paper (/riddles/topics and every riddle page): groups, mixes and sheets.
import test from 'node:test'
import assert from 'node:assert/strict'
import { RIDDLE_PAGES } from '../src/data/content/riddles.js'
import { CARDS_ON_PAGE, PACK_SIZE, RIDDLE_GROUPS, answerSheets, cardSheets, mixRiddles, riddleShareText, riddleSheets, riddlesFor } from '../src/data/content/riddlePacks.js'

test('every riddle page is listed in exactly one group', () => {
  assert.deepEqual(RIDDLE_GROUPS.flatMap(g => g.pages).sort(), RIDDLE_PAGES.map(p => p.slug).sort())
})
test('a pack has twelve different riddles, each with a hint and an answer', () => {
  for (const g of RIDDLE_GROUPS.filter(g => g.mix)) {
    assert.ok(riddlesFor(g.id).length >= PACK_SIZE * 1.5, g.id)
    for (let i = 0; i < 30; i++) {
      const pack = mixRiddles(g.id)
      assert.equal(new Set(pack.map(r => r.q)).size, PACK_SIZE)
      assert.equal(new Set(pack.map(r => r.a)).size, PACK_SIZE)
      for (const r of pack) assert.ok(r.q && r.a && r.hint)
    }
  }
})
test('every riddle and every answer is printed once, in order', () => {
  for (const p of RIDDLE_PAGES) {
    const list = [...p.riddles, ...(p.bonus || [])], order = list.map((_, i) => i + 1)
    for (const big of [false, true]) for (const hints of [false, true]) assert.deepEqual(riddleSheets(list, { big, hints }).flat().map(x => x[1]), order)
    for (const big of [false, true]) assert.deepEqual(answerSheets(list, { big }).flat().map(x => x[1]), order)
    const cards = cardSheets(list)
    assert.deepEqual(cards.flat().map(x => x[1]), order)
    assert.ok(cards.every(c => c.length <= CARDS_ON_PAGE))
  }
})
test('a riddle sent to a friend keeps its answer on the page', () => {
  const r = RIDDLE_PAGES[0].riddles[0], text = riddleShareText(r, 'https://ugabuga.co.il/riddles/kids-easy#r1')
  assert.ok(text.includes(r.q)); assert.ok(!text.includes(r.a))
})
test('Thursday comes before Sunday only in the Hebrew dictionary', () => {
  assert.ok('חמישי'.localeCompare('ראשון', 'he') < 0)
  assert.ok(RIDDLE_PAGES.find(p => p.slug === 'family').riddles.some(r => r.q === 'איפה יום חמישי מגיע לפני יום ראשון?'))
})
