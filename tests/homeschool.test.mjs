// /homeschool (src/homeschool/): a real school day for every grade, built from the planner's sequences.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { GRADES, COUNTS, STARTS, BREAK_LINKS, sheetLinks, subjectsOf, inStep, indexByDate, lessonOn, openDay, timetable, total } from '../src/homeschool/day.js'
const dir = new URL('../src/data/planner/', import.meta.url), seqs = {}
for (const f of readdirSync(dir)) if (!['engine.js', 'schema.js', 'schoolYear.js'].includes(f)) for (const s of (await import(new URL(f, dir))).SEQUENCES) seqs[`${s.subject}-${s.grade}`] = s
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8'), page = readFileSync(new URL('../src/homeschool/Homeschool.jsx', import.meta.url), 'utf8')
test('every grade has a full week of different lessons, math and language most days', () => {
  for (const g of GRADES) { let core = 0
    for (let d = 0; d < 5; d++) { const s = subjectsOf(seqs, g, d, 5); assert.equal(s.length, 5, `${g}/${d}`); assert.equal(new Set(s).size, 5); if (s.includes('math') && subjectsOf(seqs, g, d, 2).some(x => x === 'math' || x === 'lashon')) core++
      for (const x of s) { const l = lessonOn(seqs, g, x, d, 5, indexByDate(seqs[`${x}-${g}`], '2027-01-03')); assert.ok(l.step.title && l.step.goal && l.step.activity, `${g}/${d}/${x}`) } }
    assert.equal(core, 5, String(g)) }
})
test('a subject moves one lesson at a time through the week, and never past the end of the year', () => {
  const seen = []; for (let d = 0; d < 5; d++) if (subjectsOf(seqs, 3, d, 3).includes('math')) seen.push(lessonOn(seqs, 3, 'math', d, 3, 72).index)
  assert.deepEqual(seen, [72, 73, 74, 75, 76].slice(0, seen.length))
  const m = seqs['math-3']; assert.equal(lessonOn(seqs, 3, 'math', 4, 3, 9999).index, total(m) - 1); assert.equal(indexByDate(m, '2026-09-01'), 0); assert.ok(indexByDate(m, '2027-06-29') < total(m))
})
test('two children learn the same subject together when both have it', () => {
  const a = subjectsOf(seqs, 2, 0, 3), b = inStep(a, subjectsOf(seqs, 5, 0, 3)); assert.equal(b.filter(Boolean).length, 3); assert.equal(b[0], a[0]); assert.equal(b[1], a[1])
})
test('the hours add up: lessons, breaks between them and reading at the end', () => {
  for (const c of COUNTS) for (const s of STARTS) { const t = timetable([1, 7], c, s, 2); assert.equal(t.rows[0].at, s); assert.equal(t.rows.filter(r => r.type === 'lesson').length, c); assert.equal(t.rows.at(-1).read, true); assert.equal(t.size, 30) }
  assert.deepEqual(openDay('2027-01-02'), { day: 0, sunday: '2027-01-03' }); assert.deepEqual(openDay('2027-01-05'), { day: 2, sunday: '2027-01-03' })
})
test('every address on the page is a route of the site, and it is listed for search', () => {
  const more = [...page.matchAll(/\['(\/[^']+)', '/g)].map(m => m[1])
  for (const to of [...BREAK_LINKS.map(l => l[0]), ...more, '/homeschool']) assert.ok(app.includes(`path="${to}"`), to)
  assert.ok(readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8').includes('https://ugabuga.co.il/homeschool<'))
})
test('nothing is sold and nothing frightens', () => assert.doesNotMatch(page, /₪|מלחמה|אזעק|ממ"ד|מרחב מוגן/))

test('most worksheets have questions: the lesson itself or a near lesson of its unit, own questions first', () => {
  let n = 0, ok = 0
  for (const g of GRADES) for (let d = 0; d < 5; d++) for (const x of subjectsOf(seqs, g, d, 3)) { const l = lessonOn(seqs, g, x, d, 3, indexByDate(seqs[`${x}-${g}`], '2027-01-03')), list = sheetLinks(l); n++; if (list.length) ok++; if (list.some(i => i[1])) assert.equal(list[0][1], true) }
  assert.ok(ok / n > .85, `${ok} of ${n}`)
})
test('looking at a lesson in /path does not move the child, and the week on paper is the week on the screen', () => {
  assert.match(page, /&lesson=\$\{l\.index \+ 1\}/); assert.match(page, /rows=\{plan\.rows\}/); assert.match(page, /together\(d\)\[i\]/)
  assert.match(readFileSync(new URL('../src/pages/planner/LearningPath.jsx', import.meta.url), 'utf8'), /params\.get\('lesson'\)/)
})
