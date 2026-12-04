import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const src = read('src/booklets/whatIsItRiddles.jsx')
const data = src.slice(src.indexOf('export const RIDDLES'), src.indexOf('const HE ='))
const riddles = data.split(/\n {2}\{ title: /).slice(1)

test('what-is-it riddles: ten riddles, the answer is never named in the text', () => {
  assert.equal(riddles.length, 10)
  const answers = new Set()
  for (const r of riddles) {
    const answer = r.match(/answer: '([^']+)'/)[1]
    const text = r.match(/text: '([^']+)'/)[1]
    answers.add(answer)
    assert.ok(!text.includes(answer), `${answer} is hidden`)
    const sentences = text.split(/[.!?]+/).filter(x => x.trim()).length
    assert.ok(sentences >= 4 && sentences <= 6, `${answer}: ${sentences} sentences`)
  }
  assert.equal(answers.size, 10)
})

test('what-is-it riddles: three questions each, distinct options, valid answers spread over positions', () => {
  const picked = new Set()
  for (const r of riddles) {
    const qs = [...r.matchAll(/\['[^']+\?', \[('[^']+'(?:, '[^']+'){2})\], ([012])\]/g)]
    assert.equal(qs.length, 3)
    const text = r.match(/text: '([^']+)'/)[1]
    for (const [k, q] of qs.entries()) {
      const opts = q[1].match(/'[^']+'/g).map(o => o.slice(1, -1))
      assert.equal(new Set(opts).size, 3)
      picked.add(q[2])
      // the first two questions are answered from the text
      if (k < 2) assert.ok(opts[+q[2]].split(' ').some(w => w.length > 2 && text.includes(w.replace(/^[במל]/, '').slice(0, 3))), opts[+q[2]])
    }
  }
  assert.deepEqual([...picked].sort(), ['0', '1', '2'])
})

test('what-is-it riddles: registry, search, sitemap and news', () => {
  const reg = read('src/booklets/registry.js')
  const entry = reg.slice(reg.indexOf("slug: 'what-is-it-riddles'"))
  assert.match(entry.slice(0, 200), /onRequest: true/)
  const pages = entry.slice(entry.indexOf('pages: ['), entry.indexOf('],', entry.indexOf('pages: ['))).match(/'[^']+'/g).map(p => p.slice(1, -1))
  assert.equal(pages.length, 15)
  for (const [i, t] of [...data.matchAll(/\{ title: '([^']+)'/g)].map(m => m[1]).entries()) assert.ok(pages.includes(`חידה ${i + 1}: ${t}`), t)
  assert.ok(read('public/sitemap-static.xml').includes('/booklets/what-is-it-riddles<'))
  assert.ok(read('src/data/searchStatic.js').includes("to: '/booklets/what-is-it-riddles'"))
  assert.ok(read('src/data/whatsNew.js').includes("to: '/booklets/what-is-it-riddles'"))
})
