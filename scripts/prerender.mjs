import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import { createServer } from 'node:http'
import { resolve, dirname, extname } from 'node:path'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { prerenderConcurrency, renderPagePool } from './prerender-pool.mjs'
import { NOINDEX_PATHS } from './noindex-paths.mjs'
import { EXTRA_ARCADE_PATHS } from '../src/arcade/staticPaths.js'

const concurrency = prerenderConcurrency(process.env.PRERENDER_CONCURRENCY)

// React portals (fixed bottom bars, toasts, dialogs) render as direct children of
// <body>, outside #root. A snapshot would freeze them into the static HTML, and
// on hydration React creates its own copy — leaving a dead duplicate on screen.
// Strip everything outside #root that isn't a script/style before serializing.
// The tab keeps running React after the snapshot (the next page is reached client-side), so the
// portals are only taken out for the moment of serializing and put back right after.
const stripPortals = page => page.evaluate(() => {
  window.__prerenderPortals = []
  for (const el of [...document.body.children]) {
    if (el.id === 'root' || ['SCRIPT', 'NOSCRIPT', 'STYLE', 'LINK', 'TEMPLATE'].includes(el.tagName)) continue
    window.__prerenderPortals.push([el, el.nextSibling])
    el.remove()
  }
})
const restorePortals = page => page.evaluate(() => {
  for (const [el, next] of (window.__prerenderPortals || []).reverse()) document.body.insertBefore(el, next && next.parentNode === document.body ? next : null)
  window.__prerenderPortals = []
})

// A full page load boots the whole app again (parse + run the entry bundle), which is most of the
// time per page; with ~8,000 pages that passed Cloudflare's build limit. After a tab's first load,
// the next pages are opened inside the running app (pushState + popstate, which React Router
// follows), and the snapshot is taken once the new page's own title and canonical are in. Only
// pages in the same folder as the tab's last one are opened that way: they use the same chunks, so
// the <link rel="modulepreload"> tags the app collects along the way stay the ones a full load of
// that page would have. A new folder, pages that fill in from a lazy chunk after mounting, a
// failed client-side open and every 60th page (memory) still get a full load.
const FULL_LOAD = /^\/time-tunnel\/\d\d-\d\d$|^\/dictionary\/english\/[a-z]$|^\/unseen\/(english|hebrew)\/(en|he)-/
const folder = path => path.slice(0, path.lastIndexOf('/'))
const clientOpens = new WeakMap()
async function openPage(page, origin, path) {
  const { opened, from } = clientOpens.get(page) || {}
  if (opened !== undefined && opened < 60 && from === folder(path) && !FULL_LOAD.test(path)) {
    try {
      const previous = await page.evaluate(p => {
        const title = document.title
        history.pushState(null, '', p)
        dispatchEvent(new PopStateEvent('popstate'))
        return title
      }, path)
      await page.waitForFunction(({ p, previous }) => document.title !== previous && document.querySelector('main h1')
        && [...document.querySelectorAll('link[rel="canonical"]')].some(l => l.href === `https://ugabuga.co.il${p}`), { p: path, previous }, { timeout: 20000 })
      clientOpens.set(page, { opened: opened + 1, from })
      return
    } catch { /* fall back to a full load */ }
  }
  await page.goto(origin + path, { waitUntil: 'load', timeout: 60000 })
  clientOpens.set(page, { opened: 0, from: folder(path) })
}


const require = createRequire(import.meta.url)
const playwright = process.env.PRERENDER_PLAYWRIGHT || 'playwright'
const { chromium } = require(playwright)
if (process.platform !== 'win32') {
  try { await access(chromium.executablePath()) }
  catch { execFileSync(process.execPath, [resolve(dirname(require.resolve('playwright/package.json')), 'cli.js'), 'install', 'chromium'], { stdio: 'inherit' }) }
}
const dist = resolve('dist')
const shell = await readFile(resolve(dist, 'index.html'), 'utf8')
const mime = { '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' }
// Always serve the original shell for page requests while snapshots are built.
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  if (!extname(pathname)) { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(shell); return }
  const file = resolve(dist, '.' + pathname)
  if (!file.startsWith(dist + '/') && !file.startsWith(dist + '\\')) { res.writeHead(403); res.end(); return }
  try { res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream'); res.end(await readFile(file)) }
  catch { res.writeHead(404); res.end() }
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) })
const snapshots = []
try {
  // Prerendered snapshots come from the curated static list, not the full
  // (Supabase-augmented) sitemap.xml — see scripts/generate-sitemap.mjs. Games
  // are 100+ and change independently of a deploy, so they're discovered via
  // the sitemap and rendered client-side instead of being snapshotted here.
  const xml = await readFile('public/sitemap-static.xml', 'utf8')
  const requestedPrefix = process.env.PRERENDER_PATH_PREFIX
  const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname)
  // Blog posts (articles and the daily blog) are added straight from the data, so a new post is
  // snapshotted for search engines without also being typed into sitemap-static.xml.
  const { ALL_POSTS } = await import('../src/data/blogPosts.js')
  const posts = ALL_POSTS.map(p => `/blog/${p.slug}`).filter(p => !listed.includes(p))
  // Thin pages kept out of Google (scripts/noindex-paths.mjs) get no snapshot: Cloudflare Pages allows
  // 20,000 files per deploy and the site reached it (30.11.2026). They open as the app shell, and
  // functions/_middleware.js sends their noindex header.
  const paths = [...new Set([...listed, ...EXTRA_ARCADE_PATHS, ...posts])].filter(p => !NOINDEX_PATHS.has(p)).filter(p => !requestedPrefix || p === requestedPrefix || p.startsWith(requestedPrefix + '/'))
  const context = await browser.newContext()
  await context.addInitScript(() => { window.__PRERENDER__ = true })
  // Never record analytics/activity or depend on third-party availability at build time.
  // Supabase is allowed so individual game pages can load their data at build time
  // (see the game-page pass below); everything else third-party is still blocked.
  const SUPABASE_ORIGINS = ['https://efhgyispuwxcplvzipcy.supabase.co']
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    // Never count prerender visits as supplier views or site activity.
    if (/\/rpc\/(supplier_track|record_site_event)/.test(url.pathname)) return route.abort()
    // Snapshots keep the <img>/<video> tags; the bytes themselves are never needed, and fetching
    // thousands of images per build pushed it past Cloudflare's time limit.
    if (['image', 'media', 'font'].includes(route.request().resourceType())) return route.abort()
    return url.origin === origin || (process.env.PRERENDER_OFFLINE !== '1' && SUPABASE_ORIGINS.includes(url.origin)) ? route.continue() : route.abort()
  })
  const failures = []
  console.log(`Prerendering with up to ${concurrency} tabs.`)
  await renderPagePool(context, paths, concurrency, async (page, path, index) => {
    try {
      // Some interactive tools keep a short-lived request open on first load; allow time for their SEO snapshot.
      // 'load' plus explicit readiness checks instead of 'networkidle': networkidle adds at least
      // half a second of waiting to every page, which over 8,000+ pages exceeded the build limit.
      // The page is ready once its h1 is in and its own canonical (set together with the title and
      // description) points at this path — the checks below still reject anything incomplete.
      await openPage(page, origin, path)
      await page.locator('main h1').waitFor()
      await page.waitForFunction(p => [...document.querySelectorAll('link[rel="canonical"]')].some(l => l.href === `https://ugabuga.co.il${p}`), path, { timeout: 30000 }).catch(() => {})
      // Time-tunnel date pages load their facts from a lazy month chunk; snapshot only once they're in.
      if (/^\/time-tunnel\/\d\d-\d\d$/.test(path)) await page.locator('.tt-facts-body').waitFor({ state: 'attached' })
      // Dictionary letter pages load the word list from a lazy chunk.
      if (/^\/books\/./.test(path)) await page.locator('.bk-text p').first().waitFor({ state: 'attached' })
      if (/^\/dictionary\/english\/[a-z]$/.test(path)) await page.locator('ul.dc-list').waitFor({ state: 'attached' })
      // Unseen test pages load the test's text from a lazy chunk.
      if (/^\/news\/(?!topic\/)/.test(path)) await page.locator('.nw-text').waitFor({ state: 'attached' })
      if (/^\/unseen\/(english|hebrew)\/(en|he)-/.test(path)) await page.locator('.us-passage').waitFor({ state: 'attached' })
      const result = await page.evaluate(() => {
        const canonical = [...document.querySelectorAll('link[rel="canonical"]')]
        const descriptions = [...document.querySelectorAll('meta[name="description"]')]
        const robots = document.querySelector('meta[name="robots"]')?.content || ''
        return { title: document.title, canonical: canonical.map(x => x.href), descriptions: descriptions.length, h1: document.querySelectorAll('h1').length, robots }
      })
      if (result.canonical.length !== 1 || result.descriptions !== 1 || result.h1 !== 1 || result.robots.includes('noindex')) throw new Error(`Invalid SEO snapshot ${path}: ${JSON.stringify(result)}`)
      if (result.canonical[0] !== `https://ugabuga.co.il${path}`) throw new Error(`Wrong canonical on ${path}: ${result.canonical[0]}`)
      // Preserve relative assets, never serialize localhost URLs from DOM properties.
      // Vite injects <link rel="modulepreload"> tags with absolute URLs of this
      // temporary build server (http://127.0.0.1:PORT/...). Make them site-relative,
      // otherwise every visitor's browser tries to load files from its own localhost.
      // Footer is lazy but its link directory must remain in the crawlable snapshot.
      await page.locator('[data-footer-loading]').waitFor({ state: 'detached' })
      await stripPortals(page)
      let html = (await page.content()).replaceAll(origin + '/', '/')
      // Thin pages Google declined (scripts/noindex-paths.mjs): same snapshot, robots set to noindex.
      if (NOINDEX_PATHS.has(path)) {
        const tagged = html.replace(/<meta name="robots" content="[^"]*"/, '<meta name="robots" content="noindex, follow"')
        if (tagged === html) throw new Error(`No robots tag to mark noindex on ${path}`)
        html = tagged
      }
      await restorePortals(page)
      snapshots.push({ path, html, title: result.title, index })
      if (snapshots.length % 25 === 0) console.log(`Pre-rendered ${snapshots.length}/${paths.length}`)
    } catch (err) {
      failures.push({ path, message: err.message })
      console.error(`FAILED PATH: ${path}: ${err.message}`)
    }
  })
  snapshots.sort((a, b) => a.index - b.index)
  const titles = new Set()
  const parents = new Set(snapshots.flatMap(r => r.path.split('/').slice(1, -1).map((_, i, a) => '/' + a.slice(0, i + 1).join('/'))))
  for (const row of snapshots) {
    if (titles.has(row.title)) {
      failures.push({ path: row.path, message: `Duplicate page title: ${row.title}` })
      continue
    }
    try {
      const destination = resolve(dist, row.path === '/' ? 'index.html' : row.path.slice(1) + '.html')
      await mkdir(dirname(destination), { recursive: true })
      await writeFile(destination, row.html)
      // The second copy (<path>/index.html) is only written for English pages that also have pages under them
      // (like /en itself). Writing it for all ~2,200 English pages pushed the deploy past Cloudflare Pages'
      // 20,000-file limit on 14.12.2026; /en/x is served from en/x.html either way.
      if ((row.path === '/en' || row.path.startsWith('/en/')) && parents.has(row.path)) {
        const directorySnapshot = resolve(dist, row.path.slice(1), 'index.html')
        await mkdir(dirname(directorySnapshot), { recursive: true })
        await writeFile(directorySnapshot, row.html)
      }
      titles.add(row.title)
    } catch (err) {
      failures.push({ path: row.path, message: err.message })
    }
  }

  // ---- Individual game pages (best effort) ----
  // Supplier pages are NOT snapshotted: a static copy would keep serving a card after the owner hides
  // or deletes it, until the next deploy. They render client-side from the live database instead.
  // Without a snapshot, a shared game link shows the *homepage* title/OG image in
  // WhatsApp/Facebook previews, because those bots read the static shell and never
  // run React. So we snapshot every /games/{slug} from the generated sitemap-full.xml.
  // This pass must NEVER fail the build: Supabase might be slow or a game might be
  // mid-edit, so each page is try/catch'd and simply skipped (it then keeps working
  // client-side exactly as before).
  try {
    const fullXml = await readFile('public/sitemap-full.xml', 'utf8')
    const staticSet = new Set(paths)
    const gamePaths = [...fullXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname).filter(p => !requestedPrefix && p.startsWith('/games/') && !staticSet.has(p))
    let ok = 0, skipped = 0
    await renderPagePool(context, gamePaths, concurrency, async (page, path) => {
      try {
        await page.goto(origin + path, { waitUntil: 'networkidle', timeout: 30000 })
        await page.locator('main h1').waitFor({ timeout: 15000 })
        const result = await page.evaluate(() => ({
          title: document.title,
          canonical: [...document.querySelectorAll('link[rel="canonical"]')].map(x => x.href),
          descriptions: document.querySelectorAll('meta[name="description"]').length,
          h1: document.querySelectorAll('h1').length,
          robots: document.querySelector('meta[name="robots"]')?.content || '',
        }))
        const valid = result.canonical.length === 1 && result.canonical[0] === `https://ugabuga.co.il${path}` && result.descriptions === 1 && result.h1 === 1 && !result.robots.includes('noindex')
        if (!valid || titles.has(result.title)) { skipped++; console.warn(`Skipping game snapshot ${path}: ${JSON.stringify(result)}`); return }
        titles.add(result.title)
        await page.locator('[data-footer-loading]').waitFor({ state: 'detached' })
        await stripPortals(page)
        const html = (await page.content()).replaceAll(origin + '/', '/')
        const destination = resolve(dist, path.slice(1) + '.html')
        await mkdir(dirname(destination), { recursive: true })
        await writeFile(destination, html)
        ok++
      } catch (err) {
        skipped++
        console.warn(`Skipping game snapshot ${path}: ${err.message}`)
      }
    })
    console.log(`Game pages pre-rendered: ${ok} ok, ${skipped} skipped (of ${gamePaths.length}).`)
  } catch (err) {
    console.warn(`Game page pre-render pass failed, continuing without it: ${err.message}`)
  }
  // Versioned platform icons with opaque backgrounds and mask-safe artwork.
  const iconPage = await context.newPage()
  const favicon = await readFile('public/favicon.svg', 'utf8')
  await mkdir(resolve(dist, 'icons'), {recursive:true})
  await writeFile(resolve(dist, 'icons/ugabuga-v2.svg'), favicon)
  for (const size of [32,180,192,512]) {
    await iconPage.setViewportSize({width:size,height:size})
    await iconPage.setContent(`<html><head><style>html,body{margin:0;width:100%;height:100%;background:#fff3d7}svg{display:block;width:100%;height:100%}</style></head><body>${favicon}</body></html>`)
    await iconPage.screenshot({path:resolve(dist, `icons/ugabuga-v2-${size}.png`)})
  }
  await writeFile(resolve(dist,'icons/ugabuga-v2-maskable-512.png'),await readFile(resolve(dist,'icons/ugabuga-v2-512.png')))
  await writeFile(resolve(dist,'apple-touch-icon.png'),await readFile(resolve(dist,'icons/ugabuga-v2-180.png')))
  console.log(`Static pages pre-rendered: ${paths.length - failures.length} ok, ${failures.length} failed (of ${paths.length}).`)
  if (failures.length) {
    for (const failure of failures) console.error(`FAILED PATH: ${failure.path}: ${failure.message}`)
    throw new Error(`${failures.length} static page snapshots failed`)
  }
  console.log(`SEO checks passed: ${snapshots.length} unique pages with initial HTML content.`)
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
