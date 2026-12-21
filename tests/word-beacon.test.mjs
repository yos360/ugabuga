import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { arcadeGame } from '../src/arcade/registry.js'
import { EXTRA_ARCADE_PATHS } from '../src/arcade/staticPaths.js'
import { NOT_DAILY } from '../src/arcade/dailySchedule.js'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
test('Hebrew catalog, sandbox, and canonical route are in place', () => {
  assert.equal(arcadeGame('word-beacon')?.name, 'מגדלור המילים')
  assert.ok(NOT_DAILY.includes('word-beacon'))
  assert.match(read('../src/arcade/games/WordBeacon.jsx'), /sandbox="allow-scripts"/)
  assert.equal(EXTRA_ARCADE_PATHS.filter(p => p === '/online-games/word-beacon').length, 1)
  assert.match(read('../scripts/generate-sitemap.mjs'), /EXTRA_ARCADE_PATHS\.filter/)
  assert.match(read('../scripts/prerender.mjs'), /\.\.\.EXTRA_ARCADE_PATHS/)
  assert.doesNotMatch(read('../public/sitemap-static.xml'), /\/en\/online-games\/word-beacon<\/loc>/)
})

test('the released document is Hebrew only and the first puzzle solves in one turn', () => {
  const html = read('../src/arcade/games/word-beacon-he.html')
  assert.match(html, /<html lang="he" dir="rtl">/)
  assert.doesNotMatch(html, /<select|languageParam|const cards/)
  const js = html.match(/<script>([\s\S]+)<\/script>/)[1]
  const program = js.slice(0, js.lastIndexOf('localize();init(0);'))
  const env = { document: { getElementById: () => ({ addEventListener() {} }), querySelectorAll: () => [] } }
  const result = vm.runInNewContext(program + ';JSON.stringify({data:decks.map(d=>d.length),language,choice:makeRound("ים",0).map(x=>x.choices.length)})', env)
  assert.deepEqual(JSON.parse(result), { data: [10,10,10], language: 'he', choice: [4,4] })
  assert.match(program, /index===0\?1:/)
  assert.match(program, /item.spin\+\+/)
})
