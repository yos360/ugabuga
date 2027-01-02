// "פתוח לכולם" until 31.1.2027 (src/data/openNow.js, functions/api/open-pass.js, functions/api/tutor.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { OPEN_UNTIL, OPEN_PACKS, openNow, openPack } from '../src/data/openNow.js'
import { onRequestPost, DAILY } from '../functions/api/open-pass.js'
import { PACKS } from '../functions/api/pay/_packs.js'

function db(count = 0) {
  const rows = []
  return { rows, prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q }, async first() { return { n: count } }, async run() { if (sql.startsWith('INSERT')) rows.push({ sql, a }); return {} } }; return q } }
}
const post = (pack, DB) => onRequestPost({ request: new Request('https://ugabuga.co.il/api/open-pass', { method: 'POST', headers: { 'cf-connecting-ip': '1.2.3.4' }, body: JSON.stringify({ pack }) }), env: { DB } })

test('only the chosen packs are open, they exist in the checkout, and the date ends it', () => {
  for (const p of OPEN_PACKS) assert.ok(PACKS[p], p)
  for (const p of ['iq', 'course_cw', 'movie30', 'videostudio', 'tutor']) assert.equal(OPEN_PACKS.includes(p), false, p)
  assert.equal(openNow(OPEN_UNTIL - 1), true); assert.equal(openNow(OPEN_UNTIL), false)
  assert.equal(openPack('brain', OPEN_UNTIL + 1), false)
})
test('a free pass is a paid order of 0 shekels, and it opens the right page', async t => {
  if (!openNow()) return t.skip('the free period is over')
  const DB = db(), j = await (await post('course_word', DB)).json()
  assert.match(j.url, /^https:\/\/ugabuga\.co\.il\/courses\/word\?paid=[a-f0-9]{24}$/)
  assert.match(DB.rows[0].sql, /'0', '', 'open'.*'paid'/)
  assert.match((await (await post('brain', db())).json()).url, /\/brain\/\?paid=[a-f0-9]{24}$/)
  assert.equal((await post('iq', db())).status, 409)
  assert.equal((await post('course_cw', db())).status, 409)
  assert.equal((await post('brain', db(DAILY))).status, 429)
})
test('the lesson desk opens every pass until the date and sends no ending mail for it', () => {
  const s = readFileSync(new URL('../functions/api/tutor.js', import.meta.url), 'utf8')
  assert.match(s, /if \(openNow\(\)\)/)
  assert.match(s, /SET until = \?, warned = \? WHERE site = 'ug' AND until < \?/)
})
