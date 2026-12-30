import test from 'node:test'
import assert from 'node:assert/strict'
import { canEmbed, embeddedPath, embedResponse, frameHtml } from '../server/embed-any.js'
const page = '<!doctype html><html lang="he"><head><title>סודוקו לילדים | עוגה בוגה</title></head><body><div id="root"></div></body></html>'
test('מה אפשר להטמיע ומה לא', () => {
  for (const p of ['/online-games/snake', '/calculator', '/printables/coloring/cat', '/sudoku', '/trivia/animals', '/en/games/memory', '/live-quiz']) assert.ok(canEmbed(p), p)
  for (const p of ['/', '/en', '/iq-test', '/brain-training', '/brain', '/suppliers', '/suppliers/join', '/admin/login', '/hw/ABC', '/r/x', '/live', '/rsvp', '/tools/memory-movie', '/gifts', '/embed/x', '/en/rsvp', '/a.png']) assert.ok(!canEmbed(p), p)
})
test('הכלים הקטנים נשארים כמו שהם', () => {
  assert.equal(embeddedPath('/embed'), null); assert.equal(embeddedPath('/embed/timer'), null); assert.equal(embeddedPath('/embed/countdown/purim'), null)
  assert.equal(embeddedPath('/embed/online-games/snake/'), '/online-games/snake')
})
test('המסגרת: כתובת אמיתית, קישור אלינו, מחוץ לגוגל', async () => {
  const h = frameHtml(page, '/sudoku')
  assert.match(h, /noindex, follow/); assert.match(h, /href="https:\/\/ugabuga\.co\.il\/sudoku"/); assert.match(h, /סודוקו לילדים – בחינם בעוגה בוגה/)
  assert.ok(h.indexOf('replaceState') < h.indexOf('<title>'))
  const ok = await embedResponse('/sudoku', async () => new Response(page, { headers: { 'content-type': 'text/html' } }))
  assert.equal(ok.status, 200); assert.match(ok.headers.get('content-security-policy'), /frame-ancestors \*/)
  assert.equal((await embedResponse('/iq-test', async () => new Response(page, { headers: { 'content-type': 'text/html' } }))).status, 404)
  assert.equal((await embedResponse('/nope', async () => new Response('', { status: 404 }))).status, 404)
})
