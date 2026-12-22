import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { weekPlan, weekStart, schoolWeek, plusDays } from '../src/utils/classWeek.js'
import { MATH, ENGLISH } from '../src/data/classWeek.js'
import { topicsFor, topicPath } from '../src/math/registry.js'
import { SUBJECT_BY_KEY, gradeRange } from '../src/learn/subjects/subjects.js'

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8'), routes = [...app.matchAll(/path="([^"]+)"/g)].map(m => m[1])
const read = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')
const printables = read('data/printableCategories.js'), booklets = read('booklets/registry.js')
const known = to => routes.includes(to) || routes.some(r => r.includes(':') && new RegExp('^' + r.replace(/:[a-zA-Z]+/g, '[^/]+') + '$').test(to)) || (to.startsWith('/printables/') && printables.includes(`slug: '${to.split('/')[2]}'`)) || (to.startsWith('/booklets/') && booklets.includes(`'${to.split('/')[2]}'`))
test('class week: the lists match the site', () => {
  for (let g = 1; g <= 6; g++) { assert.deepEqual(MATH[g].map(x => `/math/grade-${g}/${x[1]}`), topicsFor(g).map(topicPath)); assert.ok(ENGLISH[g].length >= 6) }
  assert.ok(SUBJECT_BY_KEY && gradeRange)
})
test('class week: every week of the year has six full days with real pages', () => {
  const seen = new Set()
  for (const grade of ['gan', 1, 2, 3, 4, 5, 6]) for (let w = 0, s = '2026-08-30'; w < 52; w++, s = plusDays(s, 7)) {
    const p = weekPlan(String(grade), s); assert.equal(p.days.length, 6)
    for (const [, , items] of p.days) { assert.ok(items.length >= 1); for (const [e, t, to] of items) { assert.ok(e && t && to, `${grade} ${s}`); assert.ok(!/undefined/.test(to + t)); seen.add(to) } }
    for (const [t, to] of p.holiday?.links || []) { assert.ok(t); seen.add(to) }
  }
  for (const to of seen) assert.ok(known(to), 'no page for ' + to)
})
test('class week: dates', () => {
  assert.equal(weekStart('2026-12-22'), '2026-12-20'); assert.equal(weekStart('2026-12-25'), '2026-12-27'); assert.equal(weekStart('2026-12-26'), '2026-12-27'); assert.equal(weekStart('2026-12-27'), '2026-12-27')
  assert.equal(schoolWeek('2026-08-30'), 0); assert.equal(schoolWeek('2026-12-20'), 16)
  const p = weekPlan('3', '2026-12-27'); assert.equal(p.holiday.name, 'ט״ו בשבט'); assert.equal(p.holiday.links[0][1], '/booklets/tu-bishvat-grade-3')
  assert.equal(weekPlan('6', '2026-12-27').holiday.links[0][1], '/booklets/tu-bishvat-grade-5-6')
})
