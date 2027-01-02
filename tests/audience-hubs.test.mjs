import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GRADE_CARDS, SUBJECTS, visibleGradeCards, elementarySubjectGroups } from '../src/classroom/gradeHubData.js'
import { BOOKLETS } from '../src/booklets/registry.js'
import { pageKind } from '../src/utils/pageRange.js'
import { ENGLISH_GRADES } from '../src/data/englishCurriculum.js'

// Every link on /gan and /classroom/by-grade must open a real page: a route in App.jsx, a printable
// category slug (/printables/:slug) or a booklet (/booklets/:slug).
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const routes = [...app.matchAll(/path="([^"]+)"/g)].map(m => m[1])
const printables = readFileSync(new URL('../src/data/printableCategories.js', import.meta.url), 'utf8')
const booklets = new Map(BOOKLETS.map(b => [b.slug, b]))
const mathGrades = n => n >= 1 && n <= 12
const listed = readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')
const exists = to => routes.includes(to) || listed.includes(`https://ugabuga.co.il${to}</loc>`)
  || (/^\/printables\/[a-z0-9-]+$/.test(to) && printables.includes(`slug: '${to.split('/')[2]}'`))
  || (/^\/booklets\/[a-z0-9-]+$/.test(to) && booklets.has(to.split('/')[2]))
  || (/^\/math\/grade-(\d+)$/.test(to) && mathGrades(Number(to.split('-')[1])))

test('every link on the gan and teacher hubs opens a real page', async () => {
  const src = readFileSync(new URL('../src/pages/classroom/AudienceHubs.jsx', import.meta.url), 'utf8')
  const links = [...src.matchAll(/'(\/[a-z0-9/_-]*)'\]/g)].map(m => m[1])
  links.push(...GRADE_CARDS.flatMap(g => g.links.map(([, to]) => to.split(/[?#]/)[0])))
  assert.ok(links.length > 40)
  for (const to of links) assert.ok(exists(to), `no page for ${to}`)
  assert.ok(exists('/gan') && exists('/classroom/by-grade'))
  const sitemap = readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')
  assert.ok(sitemap.includes('https://ugabuga.co.il/gan</loc>') && sitemap.includes('https://ugabuga.co.il/classroom/by-grade</loc>'))
})

test('each elementary grade links its own live curriculum, and its three verified printable answer-key booklets', () => {
  const sitemapUrls = new Set([...listed.matchAll(/<loc>https:\/\/ugabuga\.co\.il([^<]+)<\/loc>/g)].map(m => m[1]))
  const redirects = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')
  for (const g of GRADE_CARDS.slice(0, 6)) {
    const { n, links } = g, targets = new Set(links.map(([, to]) => to))
    for (const path of [`/math/grade-${n}`, `/learn/reading/grade-${n}`, `/learn/english/grade-${n}`]) {
      assert.ok(targets.has(path), path)
      assert.ok(sitemapUrls.has(path), path + ' missing canonical sitemap URL')
    }
    assert.equal(ENGLISH_GRADES.find(x => x.n === n).slug, `grade-${n}`)
    for (const subject of ['math', 'hebrew', 'english']) {
      const slug = `${subject}-grade-${n}`, path = `/booklets/${slug}`
      const b = booklets.get(slug)
      assert.ok(targets.has(path) && b?.pages.some(x => pageKind(x) === 'key'), slug)
      assert.ok(sitemapUrls.has(path), path + ' missing canonical sitemap URL')
      assert.ok(links.find(([, to]) => to === path)[0].includes('עם תשובות'))
    }
    for (const target of targets) {
      assert.ok(!redirects.split(/\r?\n/).some(line => line.startsWith(target + ' ')), target + ' redirects')
    }
    assert.equal(targets.size, links.length, 'duplicate resource in grade ' + n)
    assert.ok(!links.some(([, to]) => to === '/learn/english/by-grade'))
  }
})

test('subject and printable filters keep expected links, clear restores all and groups never lose a link', () => {
  assert.equal(GRADE_CARDS.length, 12)
  for (const [id, , match] of SUBJECTS) {
    const expected = GRADE_CARDS.map(g => ({ ...g, links: g.links.filter(([, to]) => match.test(to)) })).filter(g => g.links.length)
    const actual = visibleGradeCards(id)
    assert.deepEqual(actual, expected)
    for (const g of actual.filter(g => g.n <= 6)) {
      const grouped = elementarySubjectGroups(g.links).flatMap(group => group.links.map(([, to]) => to)).sort()
      assert.deepEqual(grouped, g.links.map(([, to]) => to).sort())
    }
  }
  assert.deepEqual(visibleGradeCards('unknown'), GRADE_CARDS)
  const filtered = visibleGradeCards('print')
  assert.equal(filtered.length, 12)
  assert.equal(filtered.filter(g => g.n <= 6).length, 6)
  assert.ok(filtered.flatMap(g => g.links).every(([, to]) => /^\/(?:booklets|printables)\//.test(to)))
  assert.deepEqual(visibleGradeCards('all'), GRADE_CARDS)
})
