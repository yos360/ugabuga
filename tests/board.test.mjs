import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { teamPosts, keyOf, KINDS } from '../src/data/boardPosts.js'
test('board: our posts come from "new on the site", newest first, each page once', () => {
  const now = Date.parse('2026-12-24T12:00:00Z'), p = teamPosts(now)
  assert.ok(p.length >= 10 && p[0].date === '2026-12-24' && p[0].fresh)
  assert.equal(new Set(p.map(x => x.to)).size, p.length)
  assert.ok(p.every((x, i) => !i || p[i - 1].date >= x.date) && p.every(x => x.ask && x.title))
  assert.ok(p.some(x => !x.fresh), 'one older page a day')
  assert.ok(teamPosts(Date.parse('2027-03-01T12:00:00Z')).length >= 8, 'the board is never empty, even with nothing new')
})
test('board: keys are paths only', () => { assert.equal(keyOf('/new?x=1#a'), 'n:/new'); assert.equal(keyOf('/עברית'), null) })
test('board: nothing a visitor sends is public before approval', () => {
  const sql = readFileSync(new URL('../supabase/migrations/20261224170000_community_board.sql', import.meta.url), 'utf8')
  assert.match(sql, /status text not null default 'new'/); assert.match(sql, /where id = p_id and status = 'ok'/)
  assert.match(sql, /revoke all on public\.board_posts, public\.board_likes from anon, authenticated/)
  for (const k of Object.keys(KINDS)) assert.ok(sql.includes(`'${k}'`))
})
