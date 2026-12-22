import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PATH, ACTIVITIES, QUIZ, BINGO, FAQ } from '../src/data/ganTeacherDay.js'

test('counts match what the page promises', () => {
  assert.equal(ACTIVITIES.length, 8)
  assert.equal(QUIZ.length, 12)
  assert.equal(BINGO.length, 9)
  assert.ok(FAQ.length >= 4)
})

test('ids are unique and every activity has steps', () => {
  assert.equal(new Set(ACTIVITIES.map(a => a.id)).size, ACTIVITIES.length)
  for (const a of ACTIVITIES) assert.ok(a.steps.length >= 3, a.id)
})

test('the page is routed and in the sitemap', () => {
  assert.match(readFileSync('src/App.jsx', 'utf8'), new RegExp(`path="${PATH}"`))
  assert.match(readFileSync('public/sitemap-static.xml', 'utf8'), new RegExp(`ugabuga.co.il${PATH}<`))
})
