// /travel/jerusalem-with-kids: data is complete, has no prices, and the page is registered everywhere.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as j from '../src/data/jerusalemKids.js'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

test('twelve unique missions fill the sheet and there are no prices', () => {
  assert.equal(new Set(j.MISSIONS.map(m => m[1])).size, 12)
  assert.equal(j.PLACES.filter(p => p.rain).length, 6) // the news line says six
  assert.doesNotMatch(JSON.stringify(j), /₪/)
})
test('page has a route, sitemap, search, menu and news entries', () => {
  for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js', 'src/data/siteMenu.js', 'src/data/whatsNew.js']) assert.ok(read(f).includes(j.PATH), f)
})
