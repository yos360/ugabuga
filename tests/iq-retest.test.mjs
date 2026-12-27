// "שני דברים באותו מחיר" (owner 27.12.2026): a paid IQ score brings exactly one more test with its own score.
import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { onRequestGet, onRequestPost } from '../functions/api/pay/index.js'
import { PACKS } from '../functions/api/pay/_packs.js'
import { fromOrder, orderMeta } from '../src/utils/iqOrder.js'
import { replayTest, scoreTest } from '../src/utils/iqTest.js'

function env() {
  const db = new DatabaseSync(':memory:')
  db.exec("CREATE TABLE ug_orders (token TEXT PRIMARY KEY, ts INTEGER, pack TEXT, sum TEXT, meta TEXT, v TEXT, country TEXT, tv TEXT, status TEXT DEFAULT 'new', paid_ts INTEGER, email TEXT)")
  const stmt = (sql, args = []) => ({ bind: (...a) => stmt(sql, a), first: async () => db.prepare(sql).get(...args) ?? null, run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }) })
  return { db, DB: { prepare: sql => stmt(sql) } }
}
const req = (body, o = '') => ({ url: 'https://x/api/pay' + (o && '?o=' + o), cf: { country: 'IL' }, headers: new Headers({ 'cf-connecting-ip': '203.0.113.7' }), json: async () => body })
const post = async (E, b) => { const r = await onRequestPost({ request: req(b), env: E }); return { status: r.status, ...(await r.json()) } }
const get = async (E, o) => (await onRequestGet({ request: req(null, o), env: E })).json()
const paper = seed => { const a = Array.from({ length: 25 }, (_, i) => (i % 6 === 5 ? null : i % 4)), q = replayTest(seed, a); return { a, r: { ...scoreTest(q, a), seconds: 300 }, meta: orderMeta(seed, a, { ...scoreTest(q, a), seconds: 300 }) } }

test('the order rebuilds the same score on any device', () => {
  const p = paper('abc123'), k = fromOrder(p.meta)
  assert.ok(PACKS.iq.meta(p.meta))
  assert.deepEqual(k.answers, p.a); assert.deepEqual(k.result, p.r)
  assert.equal(fromOrder('{"iq":100,"seed":"x"}'), null); assert.equal(fromOrder('no'), null)
})
test('one payment, one second test, no third', async () => {
  const E = env(), one = paper('first'), two = paper('second')
  const o = (await post(E, { pack: 'iq2', meta: one.meta })).order
  assert.equal((await post(E, { rt: o, meta: two.meta })).status, 404, 'not before the payment')
  E.db.prepare("UPDATE ug_orders SET status = 'paid' WHERE token = ?").run(o)
  assert.equal((await get(E, o)).retest, 'open')
  assert.equal((await post(E, { rt: o, meta: 'x' })).status, 400)
  const got = await Promise.all([1, 2, 3].map(() => post(E, { rt: o, meta: two.meta })))
  assert.equal(got.filter(x => x.ok).length, 1, 'three requests at once open one test')
  const t = got.find(x => x.ok).order
  const a = await get(E, o), b = await get(E, t)
  assert.equal(a.retest.order, t); assert.equal(fromOrder(a.retest.meta).result.iq, two.r.iq)
  assert.equal(b.status, 'paid'); assert.equal(b.retest, undefined); assert.equal(fromOrder(b.first).result.iq, one.r.iq)
  assert.equal((await post(E, { rt: t, meta: one.meta })).status, 404, 'the second test brings no third')
  assert.equal(E.db.prepare('SELECT sum FROM ug_orders WHERE token = ?').get(t).sum, '0', 'never income')
})
test('one test brings no second one, but whoever paid 3.90 keeps it', async () => {
  const E = env(), one = paper('third'), o = (await post(E, { pack: 'iq', meta: one.meta })).order
  E.db.prepare("UPDATE ug_orders SET status = 'paid' WHERE token = ?").run(o)
  assert.equal((await get(E, o)).retest, undefined); assert.equal((await post(E, { rt: o, meta: one.meta })).status, 404)
  E.db.prepare("UPDATE ug_orders SET sum = '3.90' WHERE token = ?").run(o)
  assert.equal((await get(E, o)).retest, 'open')
})
test('ten tests: nine gifts, then the link is full, and it never tells the buyer’s score', async () => {
  const E = env(), one = paper('buyer'), o = (await post(E, { pack: 'iq10', meta: one.meta })).order
  assert.equal((await get(E, o)).gift, undefined)
  E.db.prepare("UPDATE ug_orders SET status = 'paid' WHERE token = ?").run(o)
  const { gift } = await get(E, o), shown = await get(E, gift)
  assert.equal(shown.left, 9); assert.equal(shown.meta, undefined)
  const got = await Promise.all(Array.from({ length: 11 }, (_, i) => post(E, { gt: gift, meta: paper('g' + i).meta })))
  assert.equal(got.filter(x => x.ok).length, 9); assert.equal(new Set(got.filter(x => x.ok).map(x => x.order)).size, 9)
  assert.equal((await get(E, o)).used, 9); assert.equal((await post(E, { gt: o, meta: one.meta })).status, 404)
  assert.equal((await get(E, got[0].order)).status, 'paid')
})
