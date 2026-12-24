import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { onRequestPost, PRIZE } from '../functions/api/board-gift.js'
import { COURSE_PACK } from '../functions/api/course/_access.js'
const T = 'a'.repeat(24)
test('board gift: opens once, writes orders of 0 shekels, and is given back if they fail', async () => {
  const rows = [], calls = []; let taken = false, broken = false; const real = globalThis.fetch
  const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_ROLE_KEY: 'k', DB: { prepare: q => ({ bind: (...a) => [q, a] }), batch: async l => { if (broken) throw new Error('x'); rows.push(...l) } } }
  globalThis.fetch = async (u, o) => { const b = JSON.parse(o.body); calls.push(b); if (b.p_undo) { taken = false; return Response.json(true) } const ok = !taken; taken = true; return Response.json(ok) }
  const go = async b => { const r = await onRequestPost({ env, request: new Request('https://ugabuga.co.il/api/board-gift', { method: 'POST', body: JSON.stringify({ t: T, adult: true, ...b }) }) }); return { s: r.status, ...(await r.json()) } }
  try {
    assert.equal((await go({ adult: false })).s, 400); assert.equal((await go({ t: 'x' })).s, 400); assert.equal((await go({ big: true, email: 'no' })).error, 'email'); assert.equal(calls.length, 0)
    const s = await go({}); assert.match(s.order, /^[a-f0-9]{24}$/); assert.equal(rows.length, 1); assert.match(rows[0][0], /'0'.*'paid'/); assert.ok(rows[0][1].includes('videostudio') && rows[0][1].includes('studio'))
    assert.equal((await go({})).s, 409); taken = false; broken = true; assert.equal((await go({})).s, 503); assert.equal(taken, false); broken = false
    const b = await go({ big: true, email: 'A@b.com' }); assert.equal(b.courses.length, 5); assert.ok(b.courses.every(c => /\?paid=[a-f0-9]{24}$/.test(c.url) && c.name)); assert.equal(rows.length, 6); assert.ok(rows.slice(1).every(r => r[1].includes('a@b.com')))
  } finally { globalThis.fetch = real }
  assert.ok(PRIZE.every(p => Object.values(COURSE_PACK).includes(p)))
})
test('board gift: gifts are never counted as income', () => {
  for (const f of ['functions/api/dash.js', 'functions/api/pay/admin.js']) { const s = readFileSync(new URL('../' + f, import.meta.url), 'utf8'); assert.equal((s.match(/status = 'paid' AND pack != 'test'/g) || []).length, (s.match(/status = 'paid' AND pack != 'test' AND sum != '0'/g) || []).length, f) }
})
