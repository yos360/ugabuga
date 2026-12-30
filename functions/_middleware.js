// Cloudflare Pages Function: turn "soft 404s" into real 404s.
//
// This is a single-page app, so Pages serves index.html (HTTP 200) for ANY path
// that has no static file — including nonsense like /asdfgh. The React 404 page
// renders fine, but search engines see a 200 and treat it as a thin duplicate.
// Here we compare the path against the route list generated at build time
// (public/routes.json, from src/App.jsx) and, when nothing matches, return the
// very same HTML with status 404. Everything else passes through untouched.
//
// Safety: any failure (missing routes.json, bad regex, thrown error) falls back
// to the original response, so this can never take the site down.

import { supplierShell } from '../server/supplier-shell.js'
import { dailyShell } from '../server/daily-shell.js'
import { embeddedPath, embedResponse } from '../server/embed-any.js'
import { NOINDEX_PATHS } from '../scripts/noindex-paths.mjs'

let routesPromise = null
let knownPromise = null

// Param routes whose full list of valid values is in the sitemap. A slug outside
// that list with no prerendered snapshot is a made-up URL → real 404.
const CLOSED_FAMILIES = [
  /^\/news\/[^/]+$/,
  /^\/books\/[^/]+$/,
  /^\/online-games\/[^/]+$/,
  /^\/math\/.+$/,
  /^\/shabbat-activities\/[^/]+$/,
  /^\/recipes\/shabbat\/[^/]+$/,
  /^\/cakes\/[^/]+$/,
  /^\/food\/kids-recipes\/[^/]+$/,
  /^\/en\/.+$/, // every English page is in the sitemap; anything else under /en is a made-up URL
  /^\/en\/jewish-holidays\/[^/]+$/,
  /^\/en\/coloring\/[^/]+(?:\/[^/]+)?$/,
  /^\/en\/hebrew-alphabet\/[^/]+$/,
  /^\/parasha\/[^/]+$/,
  /^\/rsvp\/[^/]+$/,
  /^\/card-games\/[^/]+$/,
  /^\/hebrew-calendar\/[^/]+$/,
  /^\/adults\/crosswords\/[^/]+$/,
  /^\/baby-names\/meaning\/[^/]+$/,
  /^\/learn\/(?:tanakh|lashon|civics|science|history|geography|ai|photography|zodiac|communities|how-its-made|dinosaurs|space|animals|fruits-vegetables|birds|pets-breeds|ancient-worlds|earth-science|inventors|computers|sports|coding|world-wonders|arts|video|dj-music|peoples|botany|what-is)\/.+$/,
  /^\/shabbat-times\/[^/]+$/,
  /^\/emoji\/[^/]+$/,
  /^\/emoji\/for\/[^/]+$/,
  /^\/signs\/[^/]+$/,
  /^\/teoria\/.+$/,
  /^\/flags\/[^/]+$/,
  /^\/flags\/continents\/[^/]+$/,
  /^\/printables\/coloring\/[^/]+(?:\/[^/]+)?$/,
  /^\/games\/(?!age\/)[^/]+$/,
  /^\/games\/age\/[^/]+$/,
  /^\/holidays\/[^/]+$/,
  /^\/suppliers\/category\/[^/]+$/,
  /^\/origami\/[^/]+$/,
  /^\/learn\/reading\/[^/]+$/,
  /^\/printables\/activity\/[^/]+$/,
  /^\/printables\/color-by-number\/[^/]+$/,
  /^\/printables\/math-worksheets\/[^/]+$/,
  /^\/how-to-draw\/[^/]+$/,
  /^\/stories\/[^/]+$/,
  /^\/english\/[^/]+$/,
  /^\/time-tunnel\/[^/]+$/,
  /^\/ideas\/themes\/[^/]+$/,
  /^\/ideas\/(?!age\/|themes\/)[^/]+$/,
  /^\/letters\/[^/]+$/,
  /^\/board-games\/[^/]+$/,
  /^\/printables\/(?!activity\/)[^/]+$/,
  /^\/gifts\/[^/]+$/,
  /^\/guides\/[^/]+$/,
  /^\/blog\/[^/]+$/,
  /^\/animals\/[^/]+$/,
  /^\/riddles\/[^/]+$/,
  /^\/jokes\/[^/]+$/,
  /^\/treasure-hunt\/[^/]+$/,
  /^\/abc\/[^/]+$/,
  /^\/trivia\/[^/]+$/,
  /^\/greetings\/[^/]+$/,
  /^\/questions\/[^/]+$/,
  /^\/tools\/dice\/[^/]+$/,
  /^\/dice-games\/[^/]+$/,
  /^\/tools\/escape-rooms\/[^/]+$/,
  /^\/tools\/escape-rooms\/topic\/[^/]+$/,
  /^\/faq\/[^/]+$/,
  /^\/baby-names\/name\/[^/]+$/,
  /^\/printables\/name-coloring\/[^/]+$/,
  /^\/family-names\/[^/]+$/,
  /^\/booklets\/[^/]+$/,
  /^\/unseen\/english\/[^/]+$/,
]

// Short links and visitor-made rooms carry case-sensitive codes; every other path is lower-case.
const CASE_SENSITIVE = /^\/(?:l|q|r|g|w|t|hw|play|en\/play|live|en\/live|suppliers\/me)(?:\/|$)/i

function loadKnown(env, url) {
  if (!knownPromise) {
    knownPromise = env.ASSETS.fetch(new URL('/known-paths.json', url))
      .then(r => (r.ok ? r.json() : null))
      .then(list => (Array.isArray(list) && list.length > 100 ? new Set(list) : null))
      .catch(() => null)
    knownPromise.then(set => { if (!set) knownPromise = null })
  }
  return knownPromise
}

// Old pages that were removed with no real replacement on the site: 410 tells search engines to drop
// them for good (a 301 to a general hub would be read as a soft 404).
const GONE = new Set(['/printables/mad-libs', '/printables/hangman', '/printables/charades-cards', '/printables/body-parts', '/printables/days-months', '/printables/finger-puppets', '/ideas/bachelorette-party'])

function gone(body, headers) {
  const h = new Headers(headers)
  h.set('X-Robots-Tag', 'noindex')
  h.set('Cache-Control', 'public, max-age=3600')
  return new Response(body, { status: 410, statusText: 'Gone', headers: h })
}

function notFound(body, headers) {
  const h = new Headers(headers)
  h.set('X-Robots-Tag', 'noindex')
  h.set('Cache-Control', 'no-store')
  return new Response(body, { status: 404, statusText: 'Not Found', headers: h })
}

function loadRoutes(env, url) {
  if (!routesPromise) {
    routesPromise = env.ASSETS.fetch(new URL('/routes.json', url))
      .then(r => (r.ok ? r.json() : null))
      // React Router matches paths case-insensitively, so the 404 check must too.
      .then(list => (Array.isArray(list) && list.length ? list.map(re => new RegExp(re, 'i')) : null))
      .catch(() => null)
    // Don't keep a failed load for the life of the isolate — try again on the next request.
    routesPromise.then(list => { if (!list) routesPromise = null })
  }
  return routesPromise
}

// A real route that has no prerendered snapshot (a supplier card added after the
// last deploy, /games/age/7, ...) is answered by Pages with the homepage snapshot.
// Crawlers and WhatsApp/Facebook previews would then read the homepage's title,
// description, h1 and a canonical pointing at "/". When we detect that fallback,
// strip the homepage-specific tags and body so the page starts neutral; React
// fills in the right title, canonical and content as soon as it runs.
const HOME_CANONICAL = 'https://ugabuga.co.il/'
async function neutralShell(res) {
  const html = await res.text()
  const headers = new Headers(res.headers)
  const isHomeFallback = new RegExp(`rel="canonical"[^>]*href="${HOME_CANONICAL}"`).test(html)
  const plain = new Response(html, { status: res.status, statusText: res.statusText, headers })
  if (!isHomeFallback || typeof HTMLRewriter === 'undefined') return plain
  plain.__homeFallback = true
  const remove = { element(el) { el.remove() } }
  const out = new HTMLRewriter()
    .on('link[rel="canonical"]', remove)
    .on('meta[name="description"]', remove)
    .on('meta[property="og:title"]', remove)
    .on('meta[property="og:description"]', remove)
    .on('meta[property="og:url"]', remove)
    .on('meta[name="twitter:title"]', remove)
    .on('meta[name="twitter:description"]', remove)
    .on('script[type="application/ld+json"]', remove)
    .on('title', { element(el) { el.setInnerContent('עוגה בוגה') } })
    .on('#root', { element(el) { el.setInnerContent('') } })
    .transform(plain)
  out.__homeFallback = true
  return out
}

// Pages answers every file with "Access-Control-Allow-Origin: *". That's fine
// for public data and assets, but HTML pages have no reason to be readable
// cross-origin, so drop it there.
export async function onRequest(context) {
  // Last line of defence: whatever goes wrong below, answer with the plain static
  // file instead of letting the exception surface as a Cloudflare "Error 1101" page.
  let res
  try {
    res = await handle(context)
  } catch {
    res = await fallback(context)
  }
  try {
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res
    const h = new Headers(res.headers)
    h.delete('Access-Control-Allow-Origin')
    // _headers does not apply to generated Functions responses. Replace, never append.
    // Microphone (tuner) and location (Shabbat times) are allowed for this origin on every page:
    // the policy is fixed by the first page loaded, and the app navigates without reloading.
    // The browser still asks the visitor; third-party frames stay blocked.
    h.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()')
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h })
  } catch {
    return res
  }
}

async function fallback({ request, env }) {
  try { return await env.ASSETS.fetch(request) } catch { return new Response('השרת עמוס לרגע — נסו לרענן את הדף.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '5', 'Cache-Control': 'no-store' } }) }
}

async function handle(context) {
  const { request, env, next } = context
  // HEAD gets the same status and headers as GET (validators and uptime checkers use HEAD, and a
  // made-up URL must not answer 200 there while GET answers 404) — just without the body.
  if (request.method === 'HEAD') {
    const get = new Request(request.url, { method: 'GET', headers: request.headers, redirect: 'manual' })
    const r = await handle({ ...context, request: get, next: () => next(get) })
    return new Response(null, { status: r.status, statusText: r.statusText, headers: r.headers })
  }
  // /embed/<any free page>: the page itself, made ready for a frame on another site (server/embed-any.js).
  const framed = request.method === 'GET' && embeddedPath(new URL(request.url).pathname)
  if (framed) {
    return embedResponse(framed, path => {
      const real = new Request(new URL(path, request.url), { headers: request.headers, redirect: 'manual' })
      return handle({ ...context, request: real, next: () => env.ASSETS.fetch(real) })
    })
  }
  const res = await next()
  // Work on a clone: if anything below throws after reading the body, the
  // untouched original is still safe to return.
  if (request.method !== 'GET' || res.status !== 200) return res
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res
  let work
  try { work = res.clone() } catch { return res }
  try {
    const url = new URL(request.url)
    // App-only pages (search UI, supplier self-service): served as shells on
    // purpose, but they must not be indexed — they're linked from every page.
    const noindexPath = url.pathname.replace(/\/+$/, '') || '/'
    // The four shared tools (/meet, /parent-meetings, /family-help, /party-album) only show a demo until
    // their server side is switched on (docs/shared-spaces-rollout.md) — keep them out of the index.
    if (noindexPath === '/mail-preferences' || noindexPath === '/search' || ['/meet', '/parent-meetings', '/family-help', '/party-album'].includes(noindexPath) || noindexPath === '/suppliers/me' || noindexPath.startsWith('/suppliers/me/') ||
        noindexPath.startsWith('/l/') || noindexPath.startsWith('/hr/') || noindexPath.startsWith('/q/') ||
        noindexPath.startsWith('/r/') || noindexPath.startsWith('/g/') || noindexPath.startsWith('/w/') || noindexPath.startsWith('/t/') ||
        // Private game rooms and homework links: content made by visitors, reachable only by link.
        noindexPath.startsWith('/hw/') || noindexPath.startsWith('/play/') || noindexPath.startsWith('/en/play/') || /^\/(en\/)?live\/[^/]+\/host$/.test(noindexPath)) {
      const h = new Headers(res.headers)
      h.append('X-Robots-Tag', 'noindex')
      return new Response(work.body, { status: res.status, statusText: res.statusText, headers: h })
    }
    // A missing file (JS/CSS/image...) must never be answered with the HTML shell.
    // /assets/* is cached for a year as "immutable", so a single HTML reply to a JS
    // URL (e.g. while a deploy is propagating) leaves that visitor's browser running
    // HTML as code: the site looks normal but nothing is clickable, until the cache
    // clears. A real, uncached 404 lets the browser simply try again next time.
    if (/\.[a-z0-9]{1,8}$/i.test(url.pathname)) {
      if (/\.html?$/i.test(url.pathname)) return res
      return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
    }
    // React Router matches /BABY-NAMES like /baby-names, so a capitalised link would be a duplicate page.
    // Redirect ASCII capitals to lower case (Hebrew and %-escapes are left as they are).
    const decoded = (() => { try { return decodeURIComponent(url.pathname) } catch { return url.pathname } })()
    if (/[A-Z]/.test(decoded) && !CASE_SENSITIVE.test(url.pathname)) {
      const lower = url.pathname.replace(/%[0-9A-F]{2}|[A-Z]+/g, s => (s[0] === '%' ? s : s.toLowerCase()))
      if (lower !== url.pathname) {
        // If the lower-case path is itself redirected (public/_redirects), go straight to the final
        // address — one hop instead of two.
        let target = new URL(lower + url.search, url)
        try {
          const probe = await env.ASSETS.fetch(new Request(target, { method: 'HEAD', redirect: 'manual' }))
          const loc = probe.status >= 301 && probe.status <= 308 && probe.headers.get('location')
          if (loc) { const dest = new URL(loc, target); if (dest.origin === url.origin) target = dest }
        } catch { /* keep the plain lower-case redirect */ }
        return Response.redirect(target.toString(), 301)
      }
    }
    const path = url.pathname.replace(/\/+$/, '') || '/'
    if (GONE.has(path)) return gone(work.body, res.headers)
    if (path === '/online-games/arrow-maze-3d') {
      const html = await work.text()
      if (html.includes('<meta name="ugabuga-standalone" content="arrow-maze-3d">')) return res
      return notFound(html, res.headers)
    }
    // "שכל חד" is a page of its own (public/brain/index.html), not a route of the app.
    if (path === '/brain') return (await work.text()).includes('<meta name="ugabuga-standalone" content="brain">') ? res : notFound('', res.headers)
    const routes = await loadRoutes(env, url)
    if (!routes) return res
    if (!routes.some(re => re.test(path))) return notFound(work.body, res.headers)
    if (path === '/') return res
    if (/^\/suppliers\/[a-z0-9-]{3,40}$/.test(path) && !['/suppliers/me', '/suppliers/category', '/suppliers/join'].includes(path) && typeof HTMLRewriter !== 'undefined') {
      return supplierShell(work, new URL(path, url), env)
    }
    const shaped = await neutralShell(work)
    if ((path === '/online-games' || path === '/online-games/today') && typeof HTMLRewriter !== 'undefined') return dailyShell(shaped, path)
    if (shaped.__homeFallback && CLOSED_FAMILIES.some(re => re.test(path))) {
      const known = await loadKnown(env, url)
      if (known && !known.has(path)) return notFound(shaped.body, shaped.headers)
    }
    // Thin pages kept out of Google have no snapshot of their own (scripts/noindex-paths.mjs), so the
    // noindex is sent here. Duel rooms (/duel/CODE) are private links.
    if (NOINDEX_PATHS.has(path) || path.startsWith('/duel/')) {
      const h = new Headers(shaped.headers)
      h.set('X-Robots-Tag', 'noindex, follow')
      return new Response(shaped.body, { status: shaped.status, statusText: shaped.statusText, headers: h })
    }
    return shaped
  } catch {
    return res
  }
}
