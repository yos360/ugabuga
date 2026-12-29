import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { onRequestPost, rated, redact } from '../functions/api/rate.js'

// A small stand-in for Cloudflare's D1 over SQLite.
function d1() {
  const db = new DatabaseSync(':memory:'), run = (sql, args) => { const st = db.prepare(sql); return /^\s*SELECT/i.test(sql) ? { results: st.all(...args) } : (st.run(...args), { results: [] }) }
  const prepare = sql => { let args = []; const o = { bind: (...a) => { args = a; return o }, run: async () => run(sql, args), all: async () => run(sql, args), go: () => run(sql, args) }; return o }
  return { prepare, batch: async list => list.map(x => x.go()), raw: db }
}
const post = (env, body, ua = 'Mozilla/5.0 (iPhone)') => onRequestPost({ env, request: new Request('https://x.co/api/rate', { method: 'POST', headers: { 'user-agent': ua, origin: 'https://x.co' }, body: JSON.stringify(body) }) })

test('one tap makes one row, the line joins it once, and nothing personal is kept', async () => {
  const env = { DB: d1() }, c = 'ab12cd34ef56ab78'
  await post(env, { c, p: '/games/x', k: 'game', v: 'yes' })
  await post(env, { c, p: '/games/x', k: 'game', v: 'yes', t: 'כיף! dana@mail.com 050-1234567', ok: true })
  await post(env, { c, p: '/games/x', k: 'game', v: 'yes', t: 'שוב' })
  await post(env, { c: 'ab12cd34ef56ab79', p: '/math/a', k: 'page', v: 'no' })
  await post(env, { c: 'ab12cd34ef56ab70', p: '/math/a', k: 'page', v: 'no' }, 'Googlebot')
  await post(env, { c: 'bad', p: '/math/a', v: 'no' }); await post(env, { c: 'ab12cd34ef56ab71', p: '/math/a', v: 'maybe' })
  const x = await rated(env.DB, Math.floor(Date.now() / 1000) - 3600, undefined, 'tk')
  assert.deepEqual([x.yes, x.no, x.yes30, x.all30, x.notes.length], [1, 1, 1, 2, 2])
  assert.equal(x.notes[1].x, 'הדף לא עזר: /math/a')
  assert.equal(x.notes[0].x, 'כיף! [email] [number]'); assert.equal(x.notes[0].ok, 1)
  assert.equal(redact('<b>hi</b>').includes('<'), false)
})
test('asked only after something was finished, once a week, and never as a pop-up of its own', () => {
  const el = fs.readFileSync(new URL('../src/rate-us.js', import.meta.url), 'utf8')
  assert.match(el, /WEEK = 7 \* 864e5/); assert.doesNotMatch(el, /★|position:fixed/)
})

test('each site sees its own answers, and one tap says why', async () => {
  const env = { DB: d1() }, t0 = Math.floor(Date.now() / 1000) - 3600, to = (host, c, v, t) => onRequestPost({ env, request: new Request(`https://${host}/api/rate`, { method: 'POST', headers: { 'user-agent': 'Mozilla/5.0 (iPhone)' }, body: JSON.stringify({ c, p: '/a', k: 'page', v, t }) }) })
  await to('ugabuga.co.il', 'ab12cd34ef56ab01', 'yes'); await to('thinkabara.com', 'ab12cd34ef56ab02', 'no', '#print')
  const u = await rated(env.DB, t0, undefined, 'ug'), k = await rated(env.DB, t0, undefined, 'tk')
  assert.deepEqual([u.yes, u.no, u.notes.length, k.yes, k.no, k.notes.length], [1, 0, 1, 0, 1, 1])
  assert.equal(k.notes[0].x, 'לא הצליחו להדפיס או לשמור: /a')
})
