import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadTopics } from '../src/learn/subjects/subjects.js'
import { MID_YEAR_TOPICS, DEFAULT_TOPICS, PARTS, PLACES, COLS, ROWS, cellOf, directionOf, kmBetween, mapQuestions, midYearTest } from '../src/data/geographyMidYear.js'

const lessons = await loadTopics('geography')

test('the parts add up to 100', () => assert.equal(Object.values(PARTS).reduce((s, p) => s + p.count * p.pts, 0), 100))

test('reused lesson questions still belong to their topic', () => {
  const quiz = slug => lessons.find(l => l.slug === slug).quiz.map(x => x.q)
  assert.match(quiz('maps')[1], /קנה מידה/)
  assert.match(quiz('maps')[6], /מפת שכונה/)
  assert.match(quiz('maps')[4] + quiz('maps')[7], /פיזית.*פיזית/)
  assert.match(quiz('compass')[6], /צפון למערב/)
  for (const t of MID_YEAR_TOPICS) assert.ok(lessons.some(l => l.slug === t.lesson), t.slug)
})

test('map: one place per square, known directions and distances', () => {
  const at = id => PLACES.find(p => p.id === id)
  assert.equal(new Set(PLACES.map(cellOf)).size, PLACES.length)
  assert.ok(PLACES.every(p => p.x >= 0 && p.x < COLS && p.y >= 0 && p.y < ROWS))
  assert.equal(cellOf(at('lighthouse')), 'א3')
  assert.equal(cellOf(at('village')), 'ו3')
  assert.equal(directionOf(at('village'), at('lighthouse')), 'מזרח')
  assert.equal(directionOf(at('peak'), at('spring')), 'דרום')
  assert.equal(directionOf(at('town'), at('peak')), 'צפון־מזרח')
  assert.equal(directionOf(at('village'), at('peak')), undefined)
  assert.equal(kmBetween(at('village'), at('lighthouse')), 10)
})

test('every seed gives a full test with four distinct options and no repeats', () => {
  const picks = [DEFAULT_TOPICS, MID_YEAR_TOPICS.map(t => t.slug), MID_YEAR_TOPICS.slice(-3).map(t => t.slug), MID_YEAR_TOPICS.slice(0, 3).map(t => t.slug)]
  for (const slugs of picks) for (let seed = 0; seed < 300; seed++) {
    const t = midYearTest(lessons, slugs, seed)
    for (const k of Object.keys(PARTS)) assert.equal(t[k].length, PARTS[k].count, `${k} seed ${seed}`)
    for (const x of [...t.closed, ...t.map]) { assert.equal(new Set(x.options).size, 4, `${x.q} ${x.options}`); assert.ok(x.options[x.answer] && x.exp) }
    assert.equal(new Set(t.closed.map(x => x.q)).size, t.closed.length)
    assert.equal(new Set(t.open.map(x => x.topic.slug)).size, t.open.length)
    for (const x of [...t.closed, ...t.open]) assert.ok(slugs.includes(x.topic.slug))
    for (const x of t.open) assert.ok(x.full && x.partial)
  }
  assert.deepEqual(mapQuestions(5), mapQuestions(5))
  assert.ok(new Set(Array.from({ length: 50 }, (_, s) => JSON.stringify(mapQuestions(s)))).size > 30)
})

test('page is routed, in the sitemap and in the site search', () => {
  for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js']) assert.ok(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').includes('/learn/geography/grade-5/mid-year'), f)
})
