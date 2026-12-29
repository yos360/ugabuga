import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { access, DAYS } from '../functions/api/brain.js'
import { PACKS } from '../functions/api/pay/_packs.js'
import { ADULT_CARDS, adultPath, pickCorner } from '../src/data/cornerCards.js'
const db = row => ({ DB: { prepare: () => ({ bind: () => ({ first: async () => row }) }) } }), o = 'a'.repeat(24)
test('the thirty days open only for a paid order, and end after them', async () => {
  assert.equal((await access(db(null), o, 100)).why, 'none'); assert.equal((await access(db({ status: 'paid', ts: 1 }), 'x', 100)).why, 'none')
  assert.equal((await access(db({ status: 'new', ts: 1 }), o, 100)).why, 'wait')
  assert.ok((await access(db({ status: 'paid', ts: 1 }), o, 100)).until); assert.equal((await access(db({ status: 'paid', ts: 1 }), o, DAYS * 86400 + 9)).why, 'over')
})
test('this public repo holds only day 1 and the beginnings', () => {
  const f = JSON.parse(fs.readFileSync(new URL('../public/brain/free.json', import.meta.url), 'utf8')), n = k => f.tx[k].blocks.length
  assert.ok(n('trick-1') > 2 && n('case-1') >= 4); for (let i = 2; i <= 30; i++) { assert.equal(n(`trick-${i}`), 1); assert.ok(n(`case-${i}`) <= 3); assert.ok(!f.tx[`case-${i}`].qs) }
  for (const b of f.lib) assert.ok(b.id === 'bayit-male-tmunot' || n(b.id) <= 2, b.id)
  const h = fs.readFileSync(new URL('../public/brain/index.html', import.meta.url), 'utf8'); assert.ok(h.includes(`<strong id="pr">${PACKS.brain.sum} ₪</strong>`)); assert.ok(h.includes('name="ugabuga-standalone" content="brain"'))
})
test('with the other cards back, the brain card comes on grown-ups’ pages only', () => {
  assert.equal(pickCorner('/tools/resume', 0, undefined, Date.now(), () => 0, false)[0].id, 'brain')
  for (const p of ['/', '/kids', '/printables/coloring', '/learn/reading/grade-3']) { assert.ok(!adultPath(p), p); for (const r of [0, .5, .9]) assert.ok(!ADULT_CARDS.includes(pickCorner(p, 0, undefined, Date.now(), () => r, false)?.[0])) }
  for (const only of [true, false]) assert.notEqual(pickCorner('/brain-training', 0, undefined, Date.now(), () => 0, only)?.[0].id, 'brain')
})
