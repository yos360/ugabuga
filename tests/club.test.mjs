import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { MEMORIES, RIDDLES, ROOMS, STREET_GAMES } from '../src/club/data.js'
import { KINDS, RECORDS, RECORD_URL } from '../src/club/records.js'
import { winksAt } from '../src/club/wink.js'
const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8'), map = ['sitemap-static', 'sitemap-full'].map(f => fs.readFileSync(new URL(`../public/${f}.xml`, import.meta.url), 'utf8')).join('')
test('every link of the club opens a real page', () => {
  for (const [to] of ROOMS.flatMap(r => r.groups.flatMap(g => g[1]))) assert.ok(app.includes(`path="${to}"`) || map.includes(`ugabuga.co.il${to}<`), to)
  for (const p of ['/60-plus', '/60-plus/records', '/60-plus/street-games']) assert.ok(app.includes(`path="${p}"`) && map.includes(`ugabuga.co.il${p}<`), p)
})
test('questions, riddles, records and games are complete and not repeated', () => {
  for (const list of [MEMORIES, RIDDLES.map(r => r[0]), RIDDLES.map(r => r[1]), RECORDS.map(r => r.id), RECORDS.map(r => r.name), STREET_GAMES.map(g => g.id)]) assert.equal(new Set(list).size, list.length)
  assert.equal(RECORDS.length, 58)
  for (const r of RECORDS) { assert.ok(KINDS.includes(r.kind) && /[א-ת]/.test(r.name) && /[א-ת]/.test(r.style), r.id); assert.match(RECORD_URL(r.id), /^https:\/\/[a-z./-]+\/[a-z0-9-]+\.mp3$/) }
})
test('the wink is on pages for grown-ups and nowhere else', () => {
  for (const p of ['/daily-crossword', '/adults/memory', '/adults/crosswords/9-1', '/riddles/adults', '/online-games/solitaire', '/time-tunnel']) assert.ok(winksAt(p), p)
  for (const p of ['/', '/adults', '/60-plus', '/60-plus/records', '/kids', '/printables/coloring', '/online-games/snake', '/riddles/kids-easy']) assert.ok(!winksAt(p), p)
})
