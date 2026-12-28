import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { CORNER_CARDS, cornerQuiet, nextCorner } from '../src/data/cornerCards.js'
import { actionText, adName, ads } from '../functions/api/dash.js'

test('every corner card leads to a real page and has its own id', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8'), map = fs.readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')
  assert.equal(new Set(CORNER_CARDS.map(c => c.id)).size, CORNER_CARDS.length)
  for (const c of CORNER_CARDS) assert.ok(app.includes(`path="${c.to}"`) || map.includes(`ugabuga.co.il${c.to}<`), c.to)
})
test('another card each time, never one about the page itself or a closed one', () => {
  const seen = []; let i = 0
  for (let k = 0; k < CORNER_CARDS.length; k++) { const [c, at] = nextCorner('/printables/coloring', i, undefined, Date.parse('2026-12-28')); seen.push(c.id); i = at + 1 }
  assert.equal(new Set(seen).size, CORNER_CARDS.length)
  assert.notEqual(nextCorner('/printables/calendar-2027', 1)[0].id, 'calendar')
  assert.notEqual(nextCorner('/', 0, id => id === 'iq')[0].id, 'iq')
  assert.equal(nextCorner('/', 0, () => true), null)
  assert.notEqual(nextCorner('/', 1, undefined, Date.parse('2027-03-01'))[0].id, 'calendar')
})
test('no pop-up in games, tests, event forms and pages without ads', () => {
  for (const p of ['/online-games', '/online-games/matchsticks', '/adults/my-time', '/kids', '/iq-test', '/rsvp/wedding', '/admin/board', '/tools/memory-movie']) assert.ok(cornerQuiet(p), p)
  for (const p of ['/', '/printables/coloring', '/learn/reading/grade-3', '/unseen/english/grade-7']) assert.ok(!cornerQuiet(p), p)
})
test('the numbers page says what was seen and pressed in words', () => {
  assert.deepEqual(actionText({ category: 'sponsor:pop-show', action: 'use' }), ['💬 ראו', 'פופ־אפ'])
  assert.match(adName('pop-rsvp'), /פופ־אפ: יש אירוע/)
  assert.deepEqual(ads([['pop-show', 9, 7], ['pop-iq', 2, 2]]), { seen: 7, list: [[adName('pop-iq'), 2]] })
  assert.equal(ads(null), null)
})
