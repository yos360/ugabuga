import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { onRequest } from '../functions/_middleware.js'

const origin = 'https://ugabuga.co.il'
const xml = readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
const approved = ['word-wheel-crossword', 'pairs-to-ten', 'kakuro'].flatMap(slug => ['', '/en'].map(prefix => prefix + '/online-games/' + slug))
test('all six approved URLs have exactly one static sitemap and prerender seed', () => {
  for (const path of approved) assert.equal(paths.filter(p => p === path).length, 1, path)
})
test('edge accepts each approved closed route and rejects fake closed routes for GET and HEAD', async () => {
  const reads = new Set()
  const env = { ASSETS: { async fetch(url) {
    reads.add(url.pathname)
    return Response.json(url.pathname === '/routes.json'
      ? ['^/online-games/[^/]+/?$', '^/en/[^/]+/[^/]+/?$', '^/math/.+/?$']
      : [...new Set(paths)])
  } } }
  const html = '<html><head><link rel="canonical" href="https://ugabuga.co.il/"></head><body><div id="root">Home</div></body></html>'
  const previous = globalThis.HTMLRewriter
  globalThis.HTMLRewriter = class { on() { return this } transform(response) { return response } }
  try {
    const unknown = ['/online-games/not-a-real-game', '/en/online-games/not-a-real-game', '/math/not-a-real-page']
    for (const path of [...approved, ...unknown]) for (const method of ['GET', 'HEAD']) {
      const res = await onRequest({
        request: new Request(origin + path, { method }), env,
        next: async () => new Response(html, { headers: { 'Content-Type': 'text/html' } })
      })
      assert.equal(res.status, approved.includes(path) ? 200 : 404, method + ' ' + path)
      if (method === 'HEAD') assert.equal(await res.text(), '')
    }
    assert.deepEqual([...reads].sort(), ['/known-paths.json', '/routes.json'])
  } finally {
    if (previous === undefined) delete globalThis.HTMLRewriter
    else globalThis.HTMLRewriter = previous
  }
})
