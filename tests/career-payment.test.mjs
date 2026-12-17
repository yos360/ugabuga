import test from 'node:test'
import assert from 'node:assert/strict'
import { PACKS } from '../functions/api/pay/_packs.js'
import { onRequestPost as create, onRequestGet as readStatus, payUrl } from '../functions/api/pay/index.js'
import { onRequestGet as checkout } from '../functions/api/pay/go.js'
import { onRequestGet as back } from '../functions/api/pay/back.js'
import { onRequestPost as notify } from '../functions/api/pay/notify.js'

const origin = 'https://example.test'
const token = '0123456789abcdef01234567'
const pack = 'career-report'
const meta = '[0,1,2,3,4,24]'
function context(path, body, row = null) {
  const request = new Request(origin + path, body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : {})
  const env = { DB: { prepare(sql) {
    assert.match(sql, /^SELECT\b/)
    assert.doesNotMatch(sql, /COUNT/)
    return { bind(value) {
      assert.equal(value, token)
      return { first: async () => row }
    } }
  } } }
  return { env, request }
}
async function assertDisabled(response) {
  assert.equal(response.status, 503)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), { ok: false, error: 'career_checkout_unavailable' })
}

test('Hebrew career catalog reserves ₪19.90 using the existing one-time provider configuration', () => {
  const sku = PACKS[pack]
  assert.equal(sku.sum, '19.90')
  assert.equal(sku.page, '/career-interests-test/report')
  assert.equal(PACKS.iq.sum, '9.99')
  assert.equal(PACKS.ocean.sum, '9.99')
  const url = new URL(payUrl(origin, token, sku)) // generate only; never contacts provider
  assert.equal(url.host, 'directng.tranzila.com')
  assert.equal(url.searchParams.get('sum'), '19.90')
  assert.equal(url.searchParams.get('currency'), '1')
  assert.equal(url.searchParams.get('tranmode'), 'A')
  assert.equal(url.searchParams.get('lang'), 'il')
})

test('career order requires exactly six bounded integer totals and does not create a chargeable order', async () => {
  for (const value of ['', 'not json', '{"totals":[0,1,2,3,4,5],"answers":[1]}',
    '[0,1,2,3,4]', '[0,1,2,3,4,5,6]', '[0,1,2,3,4,25]', '[0,1,2,3,4,-1]',
    '[0,1,2,3,4,1.5]', '[0,1,2,3,4,"5"]']) {
    const response = await create(context('/api/pay', { pack, meta: value }))
    assert.equal(response.status, 400)
    assert.equal((await response.json()).error, 'meta')
  }
  await assertDisabled(await create(context('/api/pay', { pack, meta, email: 'test@example.test', price: 0 })))
})

test('old career orders cannot reach checkout or reveal a report before authenticated confirmation is available', async () => {
  for (const status of ['pending', 'paid']) {
    const row = { pack, meta, sum: '19.90', status }
    await assertDisabled(await checkout(context('/api/pay/go?o=' + token, null, row)))
    await assertDisabled(await readStatus(context('/api/pay?o=' + token, null, row)))
    await assertDisabled(await notify(context('/api/pay/notify?o=' + token, { order: token }, row)))
    const response = await back(context('/api/pay/back?o=' + token + '&r=ok', null, row))
    assert.ok((await response.text()).includes('/career-interests-test/report?paid=' + token))
  }
})

test('ordinary paid products retain their existing status and amount', async () => {
  const row = { pack: 'ocean', meta: '[1,2]', sum: '9.99', status: 'paid' }
  const response = await readStatus(context('/api/pay?o=' + token, null, row))
  assert.deepEqual(await response.json(), { ok: true, status: 'paid', pack: 'ocean', page: '/personality-test', meta: '[1,2]' })
})
