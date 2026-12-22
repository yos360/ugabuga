import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { TIMES, lesson, topicsFor } from '../src/data/tenMinutes.js'
const all = ['src/data/searchStatic.js', 'public/sitemap-static.xml', 'src/App.jsx'].map(f => readFileSync(f, 'utf8')).join('\n')
const has = p => all.includes(`to: '${p}'`) || all.includes(`ugabuga.co.il${p}<`) || all.includes(`path="${p}"`)
test('every grade, topic and time gives a full lesson with real links', () => {
  const missing = new Set()
  for (let g = 1; g <= 6; g++) for (const t of topicsFor(g)) for (const m of [10, 20, 45]) {
    const l = lesson(g, t.id, m)
    assert.equal(l.t.id, t.id); assert.equal(l.steps.reduce((s, x) => s + x[0], 0), m)
    for (const [, , text, link] of l.steps) { assert.ok(text, `${g} ${t.id}`); if (link && !has(link[1])) missing.add(link[1]) }
  }
  assert.deepEqual([...missing], [])
  assert.deepEqual(Object.values(TIMES).map(a => a.length), [4, 4, 4])
})
