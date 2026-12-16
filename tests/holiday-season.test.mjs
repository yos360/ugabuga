import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { SEASONS, currentSeason, nextSeasons } from '../src/data/holidaySeason.js'

const sitemap = ['sitemap-full.xml', 'sitemap-static.xml'].map(f => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8')).join('')
test('holiday seasons: in order, every link is a real page, every home tile has a print preview', () => {
  for (let i = 1; i < SEASONS.length; i++) assert.ok(SEASONS[i].ends > SEASONS[i - 1].ends)
  for (const s of SEASONS) {
    for (const to of [s.hub, ...s.tiles.map(t => t[3]), ...s.grades.map(g => g[1]), ...s.more.map(m => m[2]), s.coloring.path, s.school.path])
      assert.ok(sitemap.includes(`https://ugabuga.co.il${to}<`), `${s.id}: ${to} is not in the sitemap`)
    for (const t of s.tiles) assert.ok(existsSync(new URL(`../public/previews/${t[3].slice(1).replace(/\//g, '--')}.jpg`, import.meta.url)), `${s.id}: no preview for ${t[3]}`)
  }
  assert.equal(currentSeason(new Date('2026-12-16')).id, 'tu-bishvat')
  assert.deepEqual(nextSeasons(new Date('2026-12-16')).map(s => s.id), ['purim', 'pesach'])
  assert.equal(currentSeason(new Date('2027-03-01')).id, 'purim')
})
