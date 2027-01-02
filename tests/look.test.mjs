import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lookOf } from '../src/look/look.js'
const css = readFileSync(new URL('../src/look/day-look.css', import.meta.url), 'utf8')

test('each page gets its look: the front page and the IQ test keep their own, mourning is calm, long reading is paler', () => {
  for (const p of ['/', '/homeschool', '/iq-test', '/iq-test/quest', '/home-classic', '/admin/board', '/r/abc', '/en/r/abc', '/one-on-one/desk']) assert.equal(lookOf(p), 'own', p)
  for (const p of ['/holidays/rabin', '/holidays/blessings/yom-hazikaron', '/holidays/yom-kippur', '/blessings']) assert.equal(lookOf(p), 'calm', p)
  for (const p of ['/stories/x', '/blog/x', '/books/x', '/privacy']) assert.equal(lookOf(p), 'read', p)
  for (const p of ['/games', '/stories', '/recipes', '/rsvp', '/en', '/en/games', '/lock', '/one-on-one']) assert.equal(lookOf(p), 'day', p)
})
test('every colour the look changes is put back on paper', () => {
  const [screen, paper] = css.split('---- paper:')
  const set = new Set([...screen.matchAll(/(--(?:color-)?[a-z]+(?:-[a-z0-9]+)*):/g)].map(m => m[1]).filter(v => !['--ground', '--line'].includes(v)))
  for (const v of set) assert.ok(paper.includes(v + ':'), v)
})
