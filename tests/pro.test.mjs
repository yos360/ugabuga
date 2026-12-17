import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PRO_ITEMS, PRO_PAGES, SITE_PAGES, FREE_PCT, PRO_PCT } from '../src/data/pro.js'

const locs = new Set(['sitemap-full.xml', 'sitemap-static.xml'].flatMap(f => [...readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8').matchAll(/<loc>https:\/\/ugabuga\.co\.il([^<]*)<\/loc>/g)].map(m => m[1] || '/')))

test('the free share on /pro is computed from the real sitemap', () => {
  assert.ok(Math.abs(locs.size - SITE_PAGES) / SITE_PAGES < 0.05, `sitemap has ${locs.size} pages, SITE_PAGES says ${SITE_PAGES}: update src/data/pro.js`)
  for (const p of PRO_PAGES) assert.ok(locs.has(p), `${p} missing from the sitemap`)
  assert.ok(PRO_PCT >= PRO_PAGES.length / locs.size * 100)
  assert.equal(Math.round((FREE_PCT + PRO_PCT) * 10), 1000)
})

test('Career appears as a one-time Pro extra but is not counted as an active paid page yet', () => {
  const career = PRO_ITEMS.find(item => item.id === 'career')
  assert.equal(career.price, '19.90')
  assert.equal(career.checkoutPending, true)
  assert.equal(career.to, '/career-interests-test')
  assert.ok(locs.has(career.to))
  assert.ok(!PRO_PAGES.includes(career.to))
})
