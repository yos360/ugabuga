import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PRO_ITEMS } from '../src/data/proItems.js'
import { PRO_PAGES, SITE_PAGES, FREE_PCT, PRO_PCT } from '../src/data/pro.js'
import { PACKS } from '../functions/api/pay/_packs.js'

const locs = new Set(['sitemap-full.xml', 'sitemap-static.xml'].flatMap(f => [...readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8').matchAll(/<loc>https:\/\/ugabuga\.co\.il([^<]*)<\/loc>/g)].map(m => m[1] || '/')))

test('the free share on /pro is computed from the real sitemap', () => {
  assert.ok(Math.abs(locs.size - SITE_PAGES) / SITE_PAGES < 0.05, `sitemap has ${locs.size} pages, SITE_PAGES says ${SITE_PAGES}: update src/data/pro.js`)
  for (const p of PRO_PAGES) assert.ok(locs.has(p), `${p} missing from the sitemap`)
  assert.ok(PRO_PCT >= PRO_PAGES.length / locs.size * 100)
  assert.equal(Math.round((FREE_PCT + PRO_PCT) * 10), 1000)
})

test('the free / paid boxes show the price the checkout charges', () => {
  const pack = { movie30: 'movie30', videostudio: 'videostudio', iq: 'iq', ocean: 'ocean', course: 'course_cw', rsvp: 'rsvp_pro', signup: 'signup_pro', video: 'video', collage: 'collage' }
  for (const x of PRO_ITEMS) for (const k of x.id === 'courses' ? ['course_word', 'course_slides', 'course_canva', 'course_python', 'course_excel'] : [pack[x.id]]) assert.equal(x.price, PACKS[k]?.sum, x.id)
})
