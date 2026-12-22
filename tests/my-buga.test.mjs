import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GRADES, gradeLinks, worthKeeping } from '../src/utils/myBuga.js'
test('saved class: every link is a real page', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  for (const g of Object.keys(GRADES)) for (const [, , to] of gradeLinks(g)) assert.ok(app.includes(`path="${to.split(/[#?]/)[0]}"`), to)
})
test('only content pages are remembered', () => {
  for (const p of ['/printables/coloring', '/learn/reading/grade-3', '/tools/collage']) assert.ok(worthKeeping(p), p)
  for (const [p, s] of [['/', ''], ['/admin/activity', ''], ['/tools/hasaot/week', '?c=abc'], ['/rsvp', '?e=1'], ['/tools/sign-up', '?c=1']]) assert.ok(!worthKeeping(p, s), p)
})
