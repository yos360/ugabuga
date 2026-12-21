import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const html = read('../src/arcade/games/one-letter-lab-he.html')
const wrapper = read('../src/arcade/games/OneLetterLab.jsx')

test('One Letter Lab is registered as a static, non-daily Hebrew game without ads', () => {
  assert.match(read('../src/arcade/registry.js'), /slug: 'one-letter-lab'/)
  assert.match(read('../src/arcade/dailySchedule.js'), /NOT_DAILY = \[[^\n]*'one-letter-lab'/)
  assert.match(read('../src/arcade/staticPaths.js'), /'\/online-games\/one-letter-lab'/)
  assert.match(wrapper, /sandbox="allow-scripts"/)
  assert.doesNotMatch(html, /https?:\/\/|<script\s|<iframe|id="language"/)
})

test('all 24 Hebrew moves can be solved and the game can be restarted', () => {
  function make() {
    return {
      children: [], textContent: '',
      appendChild(child) { this.children.push(child) },
      replaceChildren(...children) { this.children = children },
      setAttribute() {}, focus() {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(key, fn) { this[key] = fn },
    }
  }
  const elements = new Map()
  const by = id => elements.get(id) ?? (elements.set(id, make()), elements.get(id))
  const document = { documentElement: {}, getElementById: by, createElement: make }
  const ctx = createContext({ document, window: {}, location: { search: '?lang=en' } })
  const run = code => runInContext(code, ctx)
  run(html.match(/<script>([\s\S]*?)<\/script>/)[1])
  assert.equal(document.documentElement.lang, 'he')
  assert.equal(document.documentElement.dir, 'rtl')
  assert.equal(document.title, 'מעבדת אות אחת')
  assert.match(by('counter').textContent, /^מהלך 1 \/ 24$/)
  by('hint').click()
  assert.notEqual(by('feedback').textContent, '')
  for (let i = 0; i < 24; i++) {
    const s = run('current()')
    assert.equal(run('diff(current().source,current().target).length'), 1)
    assert.equal(new Set(by('tokens').children.map(el => el.textContent)).size, 4)
    by('word').children[s.pos].click()
    by('tokens').children.find(el => el.textContent === [...s.target][s.pos]).click()
    assert.equal(run('solved'), true)
    by('next').click()
  }
  assert.equal(run('finished'), true)
  by('next').click()
  assert.match(by('counter').textContent, /^מהלך 1 \/ 24$/)
})
