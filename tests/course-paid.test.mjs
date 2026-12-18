// Paid course (owner 16.12.2026): the client copy carries no paid lesson content, matches the server source,
// every "שיעור N" reference points to a real lesson, and the payment pack charges 299 shekels.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { clientCourse, clientSource } from '../scripts/course-client.mjs'
import { PACKS } from '../functions/api/pay/_packs.js'

const SRC = new URL('../functions/api/course/_claude-website.js', import.meta.url)
const CLIENT = new URL('../src/courses/data/claude-website.js', import.meta.url)

test('client copy is generated from the server source', async () => {
  assert.equal(readFileSync(CLIENT, 'utf8'), clientSource('claude-website', await clientCourse('claude-website')))
})

test('no paid lesson content in the client copy', async () => {
  const { default: c } = await import(SRC)
  const client = readFileSync(CLIENT, 'utf8')
  for (const l of c.lessons.slice(c.free)) {
    for (const [, body] of l.body) {
      if (!body) continue
      const text = typeof body === 'string' ? body : Array.isArray(body) ? body[0] : body.code || body.tip || (body.steps || [])[0] || (body.keys || [[, '']])[0][1]
      if (text && text.length > 25) assert.ok(!client.includes(text.slice(0, 40)), `${l.slug} leaks: ${text.slice(0, 40)}`)
    }
    for (const p of l.practice) assert.ok(!client.includes(p), `${l.slug} practice leaks`)
  }
})

test('lesson references and counts are right', async () => {
  const { default: c } = await import(SRC)
  const n = c.lessons.length, all = readFileSync(SRC, 'utf8'), real = c.lessons.filter(l => !l.slug.startsWith('bonus-')).length
  for (const m of all.matchAll(/שיעור(?:ים)? (\d+)/g)) assert.ok(Number(m[1]) >= 1 && Number(m[1]) <= n, m[0])
  for (const m of all.matchAll(/(\d+) שיעורים/g)) assert.equal(Number(m[1]), real)
  for (const [, from] of c.stages) assert.ok(c.lessons.some(l => l.slug === from), from)
  assert.equal(new Set(c.lessons.map(l => l.slug)).size, n)
  for (const l of c.lessons) { assert.ok(l.body.length && l.practice.length && (l.quiz?.length || l.slug.startsWith('bonus-')), l.slug); for (const q of l.quiz || []) assert.ok(q[2] >= 0 && q[2] < q[1].length, l.slug) }
})

test('payment pack and price agree', async () => {
  const { default: c } = await import(SRC)
  assert.equal(PACKS[c.pack].sum, String(c.price))
  assert.equal(c.price, 299)
})

// Owner 18.12.2026: the grown-up courses, lesson 1 free and the rest 19.90 shekels.
const ADULT = ['word', 'slides', 'canva', 'python']
test('grown-up courses: client copies generated, no paid lesson body in them, 19.90 shekels', async () => {
  for (const slug of ADULT) {
    const client = readFileSync(new URL(`../src/courses/data/${slug}.js`, import.meta.url), 'utf8')
    assert.equal(client, clientSource(slug, await clientCourse(slug)), slug)
    const { default: c } = await import(`../functions/api/course/_${slug}.js`)
    assert.equal(c.price, '19.90'); assert.equal(PACKS[c.pack].sum, '19.90'); assert.equal(c.free, 1)
    for (const l of c.lessons.slice(1)) for (const p of l.practice || []) assert.ok(!client.includes(p), `${slug}/${l.slug} practice leaks`)
  }
})
test('excel: client copy generated, paid lessons hold no tasks, 19.90 shekels', async () => {
  const { excelClientSource } = await import('../scripts/excel-client.mjs')
  assert.equal(readFileSync(new URL('../src/excel/excelLessons.js', import.meta.url), 'utf8'), await excelClientSource())
  const { LESSONS } = await import('../src/excel/excelLessons.js')
  assert.ok(LESSONS[0].tasks.length && LESSONS.slice(1).every(l => l.paid && !l.tasks))
  assert.equal(PACKS.course_excel.sum, '19.90')
})
