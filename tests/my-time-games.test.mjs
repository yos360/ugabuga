import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { MY_TIME_GAMES, MY_TIME_SLUGS } from '../src/arcade/myTimeCatalog.js'
import { ARCADE } from '../src/arcade/registry.js'
import { EXTRA_ARCADE_PATHS } from '../src/arcade/staticPaths.js'
import { NOT_DAILY, DAILY_GAMES } from '../src/arcade/dailySchedule.js'

test('all seven localized Time for Me games have unique registry and sitemap routes, not daily rotation', () => {
  assert.equal(MY_TIME_SLUGS.length, 7)
  assert.equal(new Set(ARCADE.map(g => g.slug)).size, ARCADE.length)
  for (const game of MY_TIME_GAMES) {
    assert.equal(ARCADE.filter(g => g.slug === game.slug).length, 1)
    assert.equal(EXTRA_ARCADE_PATHS.filter(p => p === '/online-games/' + game.slug).length, 1)
    assert.ok(NOT_DAILY.includes(game.slug))
    assert.ok(!DAILY_GAMES.some(g => g.slug === game.slug))
    assert.ok(game.standalone)
  }
})
for (const game of MY_TIME_GAMES) test(game.name + ': Hebrew frame, localized link and valid scripts', () => {
  const html = readFileSync(new URL('../src/arcade/games/my-time/' + game.slug + '.html', import.meta.url), 'utf8')
  assert.match(html, /<html\b[^>]*lang=["']he["']/i)
  assert.match(html, /<html\b[^>]*dir=["']rtl["']/i)
  const canonical = 'https://ugabuga.co.il/online-games/' + game.slug
  assert.ok(html.includes(canonical))
  assert.match(html, /<a\b(?=[^>]*href=["']\/adults\/my-time["'])(?=[^>]*target=["']_top["'])[^>]*>/i)
  assert.ok(!html.includes('thinkabara.com'))
  assert.ok(!/<script\b[^>]*\bsrc=|<link\b[^>]*rel=["']stylesheet["']|<iframe\b/i.test(html), 'no remote code or styles')
  assert.ok(html.includes('ug-'), 'localized storage namespace')
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!m[1].includes('application/ld+json'))
  assert.ok(scripts.length > 0)
  for(const script of scripts) assert.doesNotThrow(() => new Script(script[2]))
})
