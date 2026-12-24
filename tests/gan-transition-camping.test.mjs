// /gan/transition-games and /travel/camping-with-kids: data is complete and both pages are registered.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as games from '../src/data/transitionGames.js'
import * as camp from '../src/data/campingKids.js'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

test('sixteen unique transition games fill two sheets of eight, at least two per moment', () => {
  assert.equal(games.GAMES.length, 16)
  assert.equal(new Set(games.GAMES.map(g => g.id)).size, 16)
  const moments = games.MOMENTS.map(m => m.id)
  for (const g of games.GAMES) assert.ok(moments.includes(g.moment) && g.how && g.skill && g.time, g.id)
  for (const m of moments) assert.ok(games.GAMES.filter(g => g.moment === m).length >= 2, m)
})
test('camping page warns about burning anything inside a tent and has no prices', () => {
  assert.match(camp.SAFETY.join(' '), /פחמן חד־חמצני/)
  assert.doesNotMatch(JSON.stringify(camp), /₪/)
})
test('both pages have a route, sitemap, search and news entries', () => {
  for (const path of [games.PATH, camp.PATH]) for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js', 'src/data/whatsNew.js']) assert.ok(read(f).includes(path), `${path} ${f}`)
})
