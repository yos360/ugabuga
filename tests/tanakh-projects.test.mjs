// /printables/tanakh-projects: every story is complete, its text fits the sheets, and the pages are registered everywhere.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PATH, PROJECTS } from '../src/data/tanakhProjects.js'
import { wrap } from '../src/pages/printables/wrapHebrew.js'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

test('every story has the same complete set', () => {
  assert.equal(new Set(PROJECTS.map(p => p.slug)).size, PROJECTS.length)
  for (const p of PROJECTS) {
    assert.deepEqual([p.two.length, p.parts.length, p.pairs.length, p.small.length, p.quotes.length, p.moral.length, p.figures.length, p.model.length], [2, 2, 4, 6, 2, 2, 6, 4], p.slug)
    assert.ok(p.whoH && p.who && p.src && p.after && p.learn && p.draw, p.slug)
  }
})
test('page one fits above the verse box', () => {
  for (const p of PROJECTS) {
    assert.ok(wrap(p.who, 178, 6.2).length <= 2, `${p.slug} who`)
    for (const [, t] of p.two) assert.ok(wrap(t, 79, 5.6).length <= 2, `${p.slug} two`)
    const y = p.parts.reduce((n, [, t]) => n + 13.5 + wrap(t, 178, 6.2).length * 9.6, 128)
    assert.ok(y <= 223, `${p.slug} parts end at ${y}`)
  }
})
test('routes, sitemap, search, menu, news and lesson links', () => {
  for (const f of ['src/App.jsx', 'public/sitemap-static.xml', 'src/data/searchStatic.js', 'src/data/siteMenu.js', 'src/data/whatsNew.js', 'src/data/printableCategories.js']) assert.ok(read(f).includes(PATH), f)
  const lessons = read('src/learn/subjects/SubjectPages.jsx'), map = read('public/sitemap-static.xml')
  const topics = read('src/learn/subjects/data/tanakh.js') + read('src/learn/subjects/data/tanakh-figures.js')
  for (const p of PROJECTS) for (const [where, text] of [[lessons, `'${p.slug}'`], [map, `${PATH}/${p.slug}<`], [topics, `slug: '${p.slug}'`]]) assert.ok(where.includes(text), p.slug)
})
