// "העץ שלי" (/holidays/tu-bishvat/my-tree): the rules of the game.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { TREES, STAGES, SURPRISES, dailyTask, fresh, read, canWater, water, fruitCount, factOf, cleanName, daysLeft, HOLIDAY } from '../src/data/myTree.js'

const day = n => new Date(Date.parse('2026-12-30T12:00:00Z') + n * 86400000).toISOString().slice(0, 10)

test('nine trees, each with three facts and its own drawing colours', () => {
  assert.equal(TREES.length, 9)
  assert.equal(new Set(TREES.map(t => t.id)).size, 9)
  for (const t of TREES) { assert.equal(t.facts.length, 3, t.id); assert.ok(['round', 'palm', 'cone', 'umbrella'].includes(t.shape)); for (const k of ['leaf', 'bloom', 'fruitColor', 'trunk']) assert.match(t[k], /^#[0-9a-f]{6}$/, `${t.id} ${k}`) }
  const art = readFileSync(new URL('../src/components/tubishvat/TreeArt.jsx', import.meta.url), 'utf8')
  for (const t of TREES) if (!['almond', 'olive', 'date'].includes(t.id)) assert.ok(art.includes(`id === '${t.id}'`), `${t.id} fruit is drawn`)
})

test('one step a day, never more, and a missed day costs nothing', () => {
  let s = { ...fresh(), tree: 'olive' }
  assert.ok(canWater(s, day(0)))
  s = water(s, day(0)); assert.equal(s.stage, 1); assert.equal(s.found.length, 1)
  assert.ok(!canWater(s, day(0))); assert.deepEqual(water(s, day(0)), s)
  s = water(s, day(5)); assert.equal(s.stage, 2); assert.equal(s.days, 2)
  for (let i = 6; i < 30; i++) s = water(s, day(i))
  assert.equal(s.stage, STAGES.length - 1); assert.equal(s.found.length, SURPRISES.length); assert.equal(fruitCount(s), 12)
  assert.equal(new Set(s.found).size, SURPRISES.length)
  assert.ok(factOf(s).length > 10)
})

test('every task has exactly one right answer among three different ones', () => {
  const kinds = new Set()
  for (const t of TREES) for (let d = 0; d < 28; d++) for (const n of [0, 1, 2]) {
    const q = dailyTask(t.id, day(d), n); kinds.add(q.kind)
    assert.equal(q.options.length, 3, `${t.id} ${d}`)
    assert.equal(new Set(q.options.map(o => o.label)).size, 3, `${t.id} ${day(d)} ${q.q}`)
    assert.ok(q.answer >= 0 && q.answer < 3)
    if (q.kind === 'count') { assert.equal(Number(q.options[q.answer].label), q.count); assert.ok(q.count >= 2 && q.count <= 9) }
    if (q.kind === 'fruit') assert.equal(q.options[q.answer].fruit, t.id)
    assert.deepEqual(dailyTask(t.id, day(d), n), q)
  }
  assert.equal(kinds.size, 4)
  assert.notEqual(dailyTask('fig', day(0)).kind, dailyTask('fig', day(1)).kind)
})

test('saved state: bad data starts fresh, names are short and plain', () => {
  assert.deepEqual(read('{oops'), fresh()); assert.deepEqual(read(JSON.stringify({ v: 1, tree: 'banana' })), fresh())
  const s = read(JSON.stringify({ v: 1, tree: 'oak', stage: 3, days: 3, last: day(0), found: ['bird', 'dragon'], kids: [{ n: 'נועה', t: 'fig' }, { n: 'x', t: 'nope' }] }))
  assert.equal(s.kids.length, 1); assert.deepEqual(s.found, ['bird'])
  assert.equal(cleanName('  נועה<script>  '), 'נועהscript'); assert.equal(cleanName('אבגדהוזחטיכלמנסע').length, 12)
  assert.equal(daysLeft('2027-01-22'), 1); assert.equal(HOLIDAY, '2027-01-23')
})

test('the game is linked: route, holiday menu, sitemap, search and what is new', () => {
  const has = (f, x) => assert.ok(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').includes(x), `${f}: ${x}`)
  for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js', 'src/data/whatsNew.js']) has(f, '/holidays/tu-bishvat/my-tree')
  has('src/holidays/tubishvat.jsx', "'/my-tree'"); has('src/pages/holidays/TuBishvatHub.jsx', "'/my-tree'")
  has('src/pages/holidays/TuBishvatMyTree.jsx', 'data-game="my-tree"')
})
