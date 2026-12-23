import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { check } from '../tools/news/check.mjs'
const at = p => new URL('../' + p, import.meta.url), dir = at('src/kidsNews/stories/')
const all = readdirSync(dir).map(f => [f, JSON.parse(readFileSync(new URL(f, dir), 'utf8'))]), list = JSON.parse(readFileSync(at('src/kidsNews/index.json'), 'utf8')), xml = readFileSync(at('public/sitemap-static.xml'), 'utf8')
test('every kids news story passes the rules and is listed', () => {
  assert.ok(all.length); assert.equal(list.length, all.length)
  assert.equal(JSON.parse(readFileSync(at('src/kidsNews/latest.json'), 'utf8')).slug, list[0].slug)
  for (const [f, s] of all) {
    assert.equal(f, s.slug + '.json')
    assert.deepEqual(check(s, all.map(x => x[1]).filter(x => x !== s)), [], f)
    assert.ok(existsSync(at(`public/images/news/${s.slug}.jpg`)), f + ' picture')
    assert.ok(xml.includes(`/news/${s.slug}<`), f + ' sitemap')
    assert.ok(!JSON.stringify({ ...s, art: '', riddle: s.riddle.q }).includes(s.riddle.a), f + ' riddle answer')
  }
})
