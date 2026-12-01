import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/booklets/hanukkahNikudStories.jsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const holiday = [...src.slice(src.indexOf('export const HOLIDAY_WORDS'), src.indexOf('export const STORIES')).matchAll(/\['([^']+)', '/g)].map(m => m[1])
const data = src.slice(src.indexOf('export const STORIES'), src.indexOf('const MARKS'))
const pointed = [...data.matchAll(/'([^']*[ְ-ׇ][^']*)'/g)].map(m => m[1])
// a holiday word may carry a one-letter prefix (בַּחֲנֻכִּיָּה, הַשֶּׁמֶן, וְנֵר)
const isHoliday = word => holiday.some(h => { const bare = h.replace(/ּ/g, ''), w = word.replace(/ּ/g, ''); return w === bare || w.replace(/^[בהולכמש][ְִַָ]/, '') === bare })

test('hanukkah nikud stories: only kamatz, patach, shva, chirik and cholam, except the holiday words', () => {
  assert.equal(holiday.length, 8)
  assert.ok(pointed.length > 60)
  const used = new Set()
  for (const w of pointed) for (const word of w.split(/[^א-תְ-ׇ]+/).filter(Boolean)) {
    if (isHoliday(word)) { used.add(word.replace(/^[בהולכמש][ְִַָ](?=.*[ֱ-ֳֵֶֻ])/, '').replace(/ּ/g, '')); continue }
    assert.doesNotMatch(word, /[ֱ-ֳֵֶֻֽ-׀ׇ]/, word) // hataf, tzere, segol, kubutz, etc.
    assert.doesNotMatch(word, /וּ(?![ְִַָֹ])/, word) // shuruk
    assert.match(word, /[ְִַָֹ]/, word) // every word is pointed
  }
  for (const mark of ['ַ', 'ָ', 'ְ', 'ִ', 'ֹ']) assert.ok(data.includes(mark), mark)
  assert.ok(used.size >= 6, 'the holiday words are really used in the stories')
})

test('hanukkah nikud stories: six stories, four questions each, answers valid and options distinct', () => {
  const stories = data.split(/\n {2}\{ title: /).slice(1)
  assert.equal(stories.length, 6)
  for (const s of stories) {
    const text = s.match(/text: '([^']+)'/)[1]
    const sentences = text.split(/[.!?:]+/).filter(x => x.trim()).length
    assert.ok(sentences >= 5 && sentences <= 9, `story length ${sentences}`)
    const qs = [...s.matchAll(/\['[^']+\?', \[('[^']+'(?:, '[^']+'){2})\], ([012])\]/g)]
    assert.equal(qs.length, 3)
    for (const q of qs) {
      const opts = q[1].match(/'[^']+'/g).map(o => o.slice(1, -1))
      assert.equal(new Set(opts).size, 3)
      // the right option is taken from the story: each of its words appears in the text (a prefix letter may differ)
      for (const word of opts[+q[2]].split(' ')) assert.ok(text.includes(word.replace(/^לְ/, '')), `${opts[+q[2]]} is in the story`)
    }
    const open = s.match(/open: \['([^']+\?)', '([^']+)'\]/)
    assert.ok(open, 'a fourth question answered in writing')
    assert.ok(text.includes(open[2].replace(/[!,]/g, '').split(' ')[0]), 'the written answer is in the story')
  }
  // right answers are spread over the three positions
  assert.deepEqual([...new Set([...data.matchAll(/\], ([012])\]/g)].map(m => m[1]))].sort(), ['0', '1', '2'])
})

test('hanukkah nikud stories: registry pages, search, sitemap and news', () => {
  const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  const reg = read('src/booklets/registry.js')
  const entry = reg.slice(reg.indexOf("slug: 'hanukkah-nikud-stories-grade-1'"))
  assert.match(entry.slice(0, 200), /onRequest: true/)
  const pages = entry.slice(entry.indexOf('pages: ['), entry.indexOf('],', entry.indexOf('pages: ['))).match(/'[^']+'/g).map(p => p.slice(1, -1))
  assert.equal(pages.length, 11)
  for (const title of [...data.matchAll(/\{ title: '([^']+)'/g)].map(m => m[1])) assert.ok(pages.includes(title), title)
  assert.ok(read('public/sitemap-static.xml').includes('/booklets/hanukkah-nikud-stories-grade-1<'))
  assert.ok(read('src/data/searchStatic.js').includes("to: '/booklets/hanukkah-nikud-stories-grade-1'"))
  assert.ok(read('src/data/whatsNew.js').includes("to: '/booklets/hanukkah-nikud-stories-grade-1'"))
})
