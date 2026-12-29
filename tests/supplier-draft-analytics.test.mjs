import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes("gtag('config'"))
assert.ok(script)

function analyticsAt(path, alreadyConsented) {
  const location = new URL(path, 'https://ugabuga.co.il')
  const callbacks = new Map(), sources = [], session = new Map()
  const ctx = {
    location, URLSearchParams, Date, decodeURIComponent,
    localStorage: { getItem: k => k === 'buga-consent' && alreadyConsented ? 'yes' : null, setItem() {} },
    sessionStorage: { setItem: (k,v) => session.set(k,v) },
    history: { state: null, replaceState(_s,_t,url) { ctx.location = new URL(url, ctx.location) } },
    document: { readyState: 'complete', createElement: () => ({}), head: { appendChild: s => sources.push(s.src) } },
    requestIdleCallback: f => f(), setTimeout: f => f(), 
    addEventListener: (n,f) => callbacks.set(n,f), removeEventListener: n => callbacks.delete(n),
  }
  ctx.window = ctx
  vm.runInNewContext(script, ctx)
  return { ctx, sources, callbacks, session }
}

test('draft landings never queue the business name or request Google Analytics, even after consent', () => {
  for (const path of ['/suppliers/me', '/suppliers/join/', '/SUPPLIERS/ME', '/%73uppliers/%6de']) {
    for (const consented of [false,true]) {
      const { ctx, sources, callbacks, session } = analyticsAt(path + '?utm_source=email#supplier-draft=1&name=DemoBakery', consented)
      callbacks.get('buga:consent')?.({ detail: 'yes' })
      assert.equal(sources.length, 0)
      assert.equal(ctx['ga-disable-G-5XK1W5R504'], true)
      assert.doesNotMatch(JSON.stringify(ctx.dataLayer), /supplier-draft|DemoBakery/)
      assert.equal(session.get('buga-landing-utm'), 'email')
      assert.equal(ctx.location.hash, '#supplier-draft=1&name=DemoBakery', 'React still needs to validate and capture the draft')
    }
  }
})

test('ordinary non-account pages retain existing consent and config flow', () => {
  for (const path of ['/learn/space?utm_source=qr', '/suppliers/cakes']) {
    for (const consented of [false,true]) {
      const { ctx, sources, callbacks } = analyticsAt(path, consented)
      assert.match(JSON.stringify(ctx.dataLayer), /page_location/)
      assert.equal(sources.length, consented ? 1 : 0)
      if (!consented) callbacks.get('buga:consent')?.({ detail: 'yes' })
      assert.equal(sources.length, 1)
      assert.match(sources[0], /googletagmanager\.com\/gtag/)
    }
  }
})

test('supplier auth callback query and hash stay intact, but never enter analytics or UTM storage', () => {
  const cases = [
    '/suppliers/me#access_token=SYNTHETIC&refresh_token=SYNTHETIC&expires_in=3600&token_type=bearer',
    '/suppliers/me?code=SYNTHETIC&state=SYNTHETIC&utm_source=SYNTHETIC&utm_medium=SYNTHETIC&utm_content=SYNTHETIC',
    '/suppliers/join/?token_hash=SYNTHETIC&type=email',
    '/suppliers/me//?code=SYNTHETIC',
    '/SUPPLIERS/ME?%63ode=SYNTHETIC#provider_token=SYNTHETIC',
    '/%73uppliers/%6de#%61ccess_token=SYNTHETIC',
    '/suppliers/me#error=access_denied&error_description=SYNTHETIC',
    '/suppliers/join?error_code=SYNTHETIC',
    '/suppliers/me?state=SYNTHETIC',
    '/suppliers/me#?id_token=SYNTHETIC',
  ]
  for (const path of cases) {
    for (const consented of [false,true]) {
      const original = new URL(path, 'https://ugabuga.co.il')
      const { ctx, sources, callbacks, session } = analyticsAt(path, consented)
      callbacks.get('buga:consent')?.({ detail: 'yes' })
      assert.equal(sources.length, 0)
      assert.equal(ctx['ga-disable-G-5XK1W5R504'], true)
      assert.doesNotMatch(JSON.stringify(ctx.dataLayer), /SYNTHETIC|access_token|token_hash|page_location/)
      assert.equal(session.size, 0)
      assert.equal(ctx.authQuery, undefined, 'parsed auth data must not persist on window')
      assert.equal(ctx.authHash, undefined)
      assert.equal(ctx.q, undefined, 'skip campaign parsing entirely for auth callbacks')
      assert.equal(ctx.location.search, original.search, 'auth query still available to Supabase')
      assert.equal(ctx.location.hash, original.hash, 'auth hash still available to Supabase')
    }
  }
})

test('ordinary supplier account landing suppresses GA before a future same-document draft navigation; UTM still kept', () => {
  const { ctx, sources, session, callbacks } = analyticsAt('/suppliers/me?utm_source=email#help', true)
  assert.equal(sources.length, 0)
  assert.equal(ctx['ga-disable-G-5XK1W5R504'],true)
  assert.doesNotMatch(JSON.stringify(ctx.dataLayer), /page_location/)
  assert.equal(ctx.location.hash, '#help')
  assert.equal(session.get('buga-landing-utm'), 'email')
  callbacks.get('buga:consent')?.({detail:'yes'})
  assert.equal(sources.length,0)
})
