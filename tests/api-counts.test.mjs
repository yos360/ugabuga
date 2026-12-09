import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequest } from '../functions/api/counts.js'

const req = q => ({ request: new Request(`https://ugabuga.co.il/api/counts${q}`) })

test('counts proxy refuses functions outside the public list', async () => {
  assert.equal((await onRequest(req('?fn=owner_site_activity'))).status, 400)
  assert.equal((await onRequest(req(''))).status, 400)
})

test('counts proxy asks the database once and serves the rest from the edge cache', async () => {
  const store = new Map()
  globalThis.caches = { default: { match: async k => store.get(k.url)?.clone(), put: async (k, r) => { store.set(k.url, r) } } }
  let calls = 0
  const realFetch = globalThis.fetch
  globalThis.fetch = async url => { calls++; assert.match(String(url), /rpc\/public_today_visitors$/); return new Response('42') }
  try {
    for (let i = 0; i < 3; i++) {
      const res = await onRequest(req('?fn=public_today_visitors&x=' + i))
      assert.equal(await res.text(), '42')
    }
    assert.equal(calls, 1)
  } finally { globalThis.fetch = realFetch; delete globalThis.caches }
})
