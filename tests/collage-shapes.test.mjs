import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COLLAGE_SHAPES, COLLAGE_SHAPE_SEARCH, getCollageShape, collageShapeNeighbors } from '../src/data/collageShapes.js'

const source = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const family = key => COLLAGE_SHAPES.filter(s => s.family === key)

test('Hebrew collage catalog has exactly the requested 142 canonical presets', () => {
  assert.deepEqual(family('number').map(s => s.text), Array.from({ length:100 }, (_, i) => String(i + 1)))
  assert.equal(family('letter').map(s => s.text).join(''), 'אבגדהוזחטיכלמנסעפצקרשת')
  assert.deepEqual(family('word').map(s => s.text), [
    'אמא','אבא','אהבה','משפחה','סבתא','סבא','בר מצווה','בת מצווה','מזל טוב','תודה','גננת','מורה','חברים','הבית שלנו','תינוק','חתונה','סיום שנה','שבת שלום','חג שמח','ישראל',
  ])
  for (const k of ['title','h1','description','path']) {
    assert.equal(new Set(COLLAGE_SHAPES.map(s => s[k])).size, 142, k)
  }
  for (const s of COLLAGE_SHAPES) {
    assert.ok(s.description.length <= 165, s.path)
    assert.ok(s.text.length <= 12, s.path)
    assert.equal(s.faq.length, 2, s.path)
    assert.ok(s.faq.every(f => f.q && f.a), s.path)
    assert.match(s.path, /^\/tools\/collage\/(number|letter|word)\/[a-z0-9-]+$/)
    const words = [s.intro, ...s.paragraphs].join(' ').trim().split(/\s+/u).length
    assert.ok(words >= 120 && words <= 200, s.path + ': ' + words)
    assert.equal(getCollageShape(s.family, s.slug), s)
    assert.equal(s.kind, s.family === 'number' ? 'number' : 'name', s.path)
  }
  for (const [f,s] of [['number','0'],['number','101'],['number','01'],['letter','final-mem'],['fake','abc']]) {
    assert.equal(getCollageShape(f,s), undefined)
  }
})

test('number boundary links stay in family and never link to themselves', () => {
  const next = n => collageShapeNeighbors(getCollageShape('number', String(n))).map(s => s.href.split('/').at(-1))
  assert.deepEqual(next(1), ['2','3'])
  assert.deepEqual(next(50), ['48','49','51','52'])
  assert.deepEqual(next(100), ['98','99'])
  for (const s of COLLAGE_SHAPES) {
    assert.ok(collageShapeNeighbors(s).every(n => n.href.startsWith('/tools/collage/' + s.family + '/') && n.href !== s.path))
  }
})

test('landing presets are linked in sitemap, local search and existing collage hub without replacing legacy routes', () => {
  const xml = source('public/sitemap-static.xml')
  const search = source('src/data/searchStatic.js')
  const router = source('src/App.jsx')
  const hub = source('src/pages/tools/PhotoStudioPages.jsx')
  const landing = source('src/pages/tools/CollageShapePage.jsx')
  for (const s of COLLAGE_SHAPES) {
    assert.equal(xml.split('https://ugabuga.co.il' + s.path + '</loc>').length, 2, s.path)
  }
  assert.deepEqual(COLLAGE_SHAPE_SEARCH.map(s => s.to), COLLAGE_SHAPES.map(s => s.path))
  assert.match(search, /\.\.\.COLLAGE_SHAPE_SEARCH/)
  assert.match(router, /path="\/tools\/collage\/:kind"/)
  assert.match(router, /path="\/tools\/collage\/:family\/:slug"/)
  assert.match(hub, /<CollageShapeLinks/)
  assert.match(landing, /collage=\{shape.kind\}/)
  assert.match(landing, /text=\{shape.text\}/)
  assert.match(landing, /storageKey=\{/)
  assert.match(landing, /<NotFound/)
})
