import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { onRequestPost, redact } from '../functions/api/movie-log.js'
import { funnel } from '../functions/_movie-funnel.js'

const call = async (body, { ua = 'Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile', cookie = '', origin = 'https://ugabuga.co.il', broken = 0 } = {}) => {
  const saved = [], sql = []; let left = broken
  const DB = { prepare: q => ({ q, args: [], bind(...a) { this.args = a; return this }, async run() { sql.push(q); if (/^INSERT/.test(q)) { if (left-- > 0) throw new Error('no such table'); saved.push(this.args) } } }) }
  const r = await onRequestPost({ request: new Request('https://ugabuga.co.il/api/movie-log', { method: 'POST', headers: { 'user-agent': ua, cookie, origin }, body: JSON.stringify(body) }), env: { DB }, waitUntil() {} })
  return { status: r.status, saved, sql }
}
const v = '0123456789abcdef'
test('movie log keeps a known step and refuses everything else', async () => {
  assert.equal((await call({ v, e: 'movie-step', c: 'look' })).saved[0][3], 'look')
  for (const [b, o] of [[{ v, e: 'other' }], [{ v: 'x', e: 'movie-step' }], [{ v, e: 'movie-step' }, { ua: 'Googlebot' }], [{ v, e: 'movie-step' }, { cookie: 'buga-owner=1' }], [{ v, e: 'movie-step' }, { origin: 'https://evil.example' }]]) assert.equal((await call(b, o)).saved.length, 0)
})
test('the table is made on the first step ever', async () => { const r = await call({ v, e: 'movie-save', c: 'full' }, { broken: 1 }); assert.equal(r.saved.length, 1); assert.ok(r.sql.some(q => q.startsWith('CREATE TABLE'))) })
test('a note is kept without an email or a phone number', () => { const t = redact('תוסיפו שיר, dana@example.com או 050-1234567'); assert.ok(!/example|1234567/.test(t)); assert.match(t, /תוסיפו שיר/) })
test('every movie step the page sends is accepted by the log', async () => {
  const src = readFileSync(new URL('../src/tools/memorymovie/MovieMaker.jsx', import.meta.url), 'utf8')
  for (const [, k] of src.matchAll(/(?:track|once)\('(movie-[a-z]+)'/g)) assert.equal((await call({ v, e: k })).saved.length, 1, k)
})
test('numbers: the last step reached is where people stopped', () => {
  const m = funnel([{ ts: 1, v, kind: 'movie-step', val: 'enter' }, { ts: 2, v, kind: 'movie-step', val: 'music' }])
  assert.deepEqual(m.left.map(x => [x[0], x[2]]), [['music', 1]])
})
