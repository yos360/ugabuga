// Owner 29.12.2026: free range, 3.90 for the estimated score, 9.90 for the score with the extended report. No real charge: a table in memory.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { onRequestGet, onRequestPost } from '../functions/api/pay/index.js'
import { onRequestGet as go } from '../functions/api/pay/go.js'
import { PACKS } from '../functions/api/pay/_packs.js'
import { IQ_TIERS, IQ_PACK_RE, AREAS, areasOf, freeRange, hasReport } from '../src/utils/iqReport.js'
import { KIND_NAMES, replayTest, scoreTest } from '../src/utils/iqTest.js'
import { fromOrder, orderMeta } from '../src/utils/iqOrder.js'

const env = () => {
  const db = new DatabaseSync(':memory:')
  db.exec("CREATE TABLE ug_orders (token TEXT PRIMARY KEY, ts INTEGER, pack TEXT, sum TEXT, meta TEXT, v TEXT, country TEXT, tv TEXT, status TEXT DEFAULT 'new', paid_ts INTEGER, email TEXT)")
  const stmt = (sql, args = []) => ({ bind: (...a) => stmt(sql, a), first: async () => db.prepare(sql).get(...args) ?? null, run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }) })
  return { db, DB: { prepare: sql => stmt(sql) } }
}
const req = (body, path) => ({ url: 'https://x' + path, cf: { country: 'IL' }, headers: new Headers({ 'cf-connecting-ip': '203.0.113.7' }), json: async () => body })
const answers = Array.from({ length: 25 }, (_, i) => (i % 6 === 5 ? null : i % 4)), qs = replayTest('tiers1', answers), result = { ...scoreTest(qs, answers), seconds: 300 }, meta = orderMeta('tiers1', answers, result)

test('each choice: the price shown is the price charged, and only a paid order opens it', async () => {
  assert.deepEqual([IQ_TIERS.iqb.sum, IQ_TIERS.iqr.sum], ['3.90', '9.90'])
  for (const pack of ['iqb', 'iqr']) {
    const E = env(), j = await (await onRequestPost({ request: req({ pack, meta, sum: '0.10' }, '/api/pay'), env: E })).json()
    const row = E.db.prepare('SELECT * FROM ug_orders').get()
    assert.equal(row.sum, IQ_TIERS[pack].sum); assert.equal(row.pack, pack); assert.match(pack, IQ_PACK_RE)
    const html = await (await go({ request: req(null, '/api/pay/go?o=' + j.order), env: E })).text()
    assert.ok(html.includes('₪' + IQ_TIERS[pack].sum) && html.includes(PACKS[pack].name)); assert.ok(html.includes('sum=' + IQ_TIERS[pack].sum), 'the payment frame')
    const get = async () => (await onRequestGet({ request: req(null, '/api/pay?o=' + j.order), env: E })).json()
    assert.equal((await get()).meta, ''); E.db.exec("UPDATE ug_orders SET status = 'paid'")
    const g = await get(); assert.equal(fromOrder(g.meta).result.iq, result.iq)
    assert.equal(g.retest, undefined, 'a new 3.90 order brings no second test'); assert.equal((await onRequestPost({ request: req({ rt: j.order, meta }, '/api/pay'), env: E })).status, 404)
  }
  assert.equal(hasReport('iqb'), false); for (const k of ['iqr', 'iq', 'iq2', 'iq10']) assert.ok(hasReport(k), k)
})
test('five areas cover every question once, and the range holds the score', () => {
  assert.deepEqual(Object.values(AREAS).flatMap(a => a.kinds).sort(), Object.keys(KIND_NAMES).sort())
  const a = areasOf(qs, answers); assert.equal(a.length, 5); assert.equal(a.reduce((n, x) => n + x.total, 0), 25); assert.equal(a.reduce((n, x) => n + x.right, 0), result.correct)
  for (let iq = 60; iq <= 160; iq++) { const [l, h] = freeRange(iq); assert.ok(iq >= l && iq <= h && h - l === 20) }
})
test('finished tests and pay clicks are counted apart for each choice', async () => {
  const { onRequestPost: log, TABLE } = await import('../functions/api/movie-log.js'), E = env(); E.db.exec(TABLE)
  const send = (e, c) => log({ request: new Request('https://x/api/movie-log', { method: 'POST', headers: { 'user-agent': 'Mozilla/5.0 Mobile Safari' }, body: JSON.stringify({ v: 'a'.repeat(16), e, c }) }), env: E, waitUntil() {} })
  await send('iq-done', 'test'); await send('iq-pay', 'score'); await send('iq-pay', 'report'); await send('iq-other', 'x')
  assert.deepEqual(E.db.prepare('SELECT kind, val FROM ug_movie_log ORDER BY id').all().map(r => r.kind + ':' + r.val), ['iq-done:test', 'iq-pay:score', 'iq-pay:report'])
})
test('no text shows the older prices', () => {
  for (const f of ['src/pages/tools/IqTest.jsx', 'src/pages/tools/iqquest/IqQuest.jsx', 'src/data/proItems.js']) { const s = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), part = f.includes('proItems') ? s.split('\n').find(l => l.includes("id: 'iq'")) : s; assert.doesNotMatch(part, /(?<![\d.])(3|5|10) ₪|₪(3|5|10)(?![\d.])/, f) }
})
