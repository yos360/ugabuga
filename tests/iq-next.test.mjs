// After a paid IQ score (owner, 29.12.2026): the report for the difference, and the brain training for 18 instead of 30. No real charge: a table in memory.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { onRequestPost } from '../functions/api/pay/index.js'
import { onRequestPost as notify } from '../functions/api/pay/notify.js'
import { onRequestGet as get } from '../functions/api/pay/index.js'
import { access } from '../functions/api/brain.js'
import { APART, BRAIN_FULL, BRAIN_IQ, FIVE_SUM, IQ_UPGRADE, PASS_SUM, SAVE } from '../src/utils/iqReport.js'
const A = 'a'.repeat(24), meta = s => JSON.stringify({ iq: 100, seed: s, a: '0'.repeat(25) })
const setup = () => {
  const db = new DatabaseSync(':memory:')
  db.exec("CREATE TABLE ug_orders (token TEXT PRIMARY KEY, ts INTEGER, pack TEXT, sum TEXT, meta TEXT, v TEXT, country TEXT, tv TEXT, status TEXT DEFAULT 'new', paid_ts INTEGER, tz_index TEXT, tz_code TEXT, asn INTEGER, email TEXT)")
  db.prepare("INSERT INTO ug_orders (token, ts, pack, sum, meta, status) VALUES (?, 1, 'iqb', '3.90', ?, 'paid')").run(A, meta('abcdef123'))
  const prepare = q => { let a = []; const st = { bind: (...x) => { a = x; return st }, first: async () => db.prepare(q).get(...a) || null, run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }) }; return st }
  return { db, env: { DB: { prepare } } }
}
const post = async (env, b) => (await onRequestPost({ request: new Request('https://ugabuga.co.il/api/pay', { method: 'POST', body: JSON.stringify(b) }), env })).json()
const row = (db, t) => db.prepare('SELECT * FROM ug_orders WHERE token = ?').get(t)

test('the report costs only the difference for the same test, and the full price otherwise', async () => {
  const { db, env } = setup(); assert.equal(IQ_UPGRADE, '6.00')
  assert.equal(row(db, (await post(env, { pack: 'iqr', meta: meta('abcdef123'), iqb: A })).order).sum, '6.00')
  assert.equal(row(db, (await post(env, { pack: 'iqr', meta: meta('zzzzzz999'), iqb: A })).order).sum, '9.90')
  assert.equal(row(db, (await post(env, { pack: 'iqr', meta: meta('abcdef123'), iqb: 'b'.repeat(24) })).order).sum, '9.90')
})
test('the brain training: 18 with a paid IQ order, 30 without, and always an email', async () => {
  const { db, env } = setup()
  assert.equal((await post(env, { pack: 'brain', meta: '', iqo: A })).error, 'email')
  const a = await post(env, { pack: 'brain', meta: '', iqo: A, email: ' Me@Example.com ' }); assert.equal(row(db, a.order).sum, BRAIN_IQ); assert.equal(row(db, a.order).email, 'me@example.com')
  assert.equal(row(db, (await post(env, { pack: 'brain', meta: '', email: 'me@example.com' })).order).sum, BRAIN_FULL)
  db.prepare("UPDATE ug_orders SET status = 'new' WHERE token = ?").run(A)
  assert.equal(row(db, (await post(env, { pack: 'brain', meta: '', iqo: A, email: 'me@example.com' })).order).sum, BRAIN_FULL, 'an unpaid order opens nothing')
  // the address typed before paying stays, also when the payment page sends another one or none
  await notify({ request: new Request(`https://ugabuga.co.il/api/pay/notify?o=${a.order}&Response=000&sum=18&currency=1`), env })
  assert.equal(row(db, a.order).status, 'paid'); assert.equal(row(db, a.order).email, 'me@example.com')
})
test('the brain page shows the same prices', () => {
  const h = fs.readFileSync(new URL('../public/brain/index.html', import.meta.url), 'utf8')
  assert.ok(h.includes(`iq:'${BRAIN_IQ}',iqs:'3.90'`)); assert.ok(h.includes(`id="pr">${BRAIN_FULL} ₪`)); assert.ok(h.includes('id="em"'))
})

test('five tests, and the brain pass: right price, only for IQ customers, five and no more', async () => {
  const { db, env } = setup(); assert.deepEqual([FIVE_SUM, PASS_SUM, APART, SAVE], ['14.90', '27.90', '32.90', '5'])
  const five = await post(env, { pack: 'iq5', meta: '' }); assert.equal(row(db, five.order).sum, FIVE_SUM)
  assert.equal((await post(env, { pack: 'brainpass', meta: '', email: 'a@b.co' })).error, 'offer'); assert.equal((await post(env, { pack: 'brainpass', meta: '', iqo: A })).error, 'email')
  const pass = await post(env, { pack: 'brainpass', meta: '', iqo: A, email: 'a@b.co' }); assert.equal(row(db, pass.order).sum, PASS_SUM)
  const see = async o => (await get({ request: new Request('https://ugabuga.co.il/api/pay?o=' + o), env })).json()
  assert.equal((await see(pass.order)).gift, undefined, 'nothing before it is paid'); assert.equal((await access(env, pass.order)).why, 'wait')
  db.prepare("UPDATE ug_orders SET status = 'paid' WHERE token IN (?, ?)").run(five.order, pass.order)
  assert.ok((await access(env, pass.order)).pass); assert.equal((await access(env, five.order)).why, 'none', 'five tests do not open the room')
  const g = await see(five.order); assert.equal(g.total, 5); assert.equal(g.used, 0); assert.equal((await see(g.gift)).left, 5)
  const paper = JSON.stringify({ iq: 100, seed: 'abcdef123', a: '0'.repeat(25) })
  for (let i = 0; i < 5; i++) assert.ok((await post(env, { gt: g.gift, meta: paper })).ok, 'test ' + (i + 1))
  assert.equal((await post(env, { gt: g.gift, meta: paper })).error, 'used'); assert.equal((await see(five.order)).used, 5)
})
