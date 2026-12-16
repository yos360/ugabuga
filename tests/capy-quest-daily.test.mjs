import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const get = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const asset = name => get('public/capy-quest-daily/' + name)

test('the Hebrew daily game has a dedicated registered route and hub link', () => {
  assert.match(get('src/App.jsx'), /path="\/online-games\/capy-quest-daily" element=\{<CapyQuestDaily \/>\}/, 'Missing Capy Quest Daily route: /online-games/capy-quest-daily')
  assert.match(get('src/pages/arcade/OnlineGamesHub.jsx'), /to="\/online-games\/capy-quest-daily"/)
  assert.match(get('src/pages/arcade/CapyQuestDaily.jsx'), /src="\/capy-quest-daily\/index.html"/)
})

test('the standalone game is Hebrew-first with a reachable exit and bundled renderer', () => {
  const page = asset('index.html')
  assert.match(page, /<html lang="he" dir="rtl">/)
  assert.match(page, /data-brand="uga"/)
  assert.match(page, /href="\/online-games" target="_top">יציאה/)
  assert.match(page, /src="three\.js"/)
  assert.ok(asset('three.js').length > 100000)
  assert.match(asset('THREE-LICENSE.txt'), /MIT License/)
})

test('all six Hebrew questions complete the three stages and preserve daily state', () => {
  const data = new Map()
  const timer = fn => { fn(); return 0 }
  const element = () => ({
    children: [], textContent: '', dataset: {},
    setAttribute() {}, focus() {}, replaceChildren(...v) { this.children = v },
    append(v) { this.children.push(v) },
    querySelector() { return this.children.find(x => !x.disabled) },
    querySelectorAll() { return this.children },
  })
  const ids = Object.create(null)
  const document = { body: { dataset: { brand:'uga' } }, documentElement: {}, createElement: element, getElementById: id => (ids[id] ??= element()) }
  ids.scene = { dataset: {} }
  const box = { document, localStorage: { getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v) }, matchMedia:() => ({matches:true}), setTimeout:timer, clearTimeout() {}, console:{warn(){}} }
  const game = asset('game.js')
  const hook = game.lastIndexOf('})();')
  assert.ok(hook > 0)
  vm.runInNewContext(game.slice(0, hook) + 'globalThis.rounds = puzzles;\n' + game.slice(hook), box)
  assert.equal(document.documentElement.lang, 'he')
  assert.equal(document.documentElement.dir, 'rtl')
  assert.equal(box.rounds.length, 6)
  ids.hint.onclick()
  assert.notEqual(ids.feedback.textContent, '')
  const first = box.rounds[0][2]
  ids.choices.children[(first+1)%4].onclick()
  assert.match(ids.feedback.textContent, /נסו/)
  for (const [i,q] of box.rounds.entries()) {
    assert.equal(q[1][1].length, 4)
    assert.equal(new Set(q[1][1]).size, 4)
    ids.choices.children[q[2]].onclick()
    assert.ok([...data.values()].includes(String(i+1)))
  }
  assert.match(ids.question.textContent, /תפוז הזהב/)
  ids.reset.onclick()
  assert.ok([...data.values()].includes('0'))
  assert.match(ids.level.textContent, /שלב/)
})
