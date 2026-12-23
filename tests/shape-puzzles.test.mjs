import test from 'node:test'
import assert from 'node:assert/strict'
import { LEVELS, generate, daily, tokens, puzzleSvg } from '../src/shapes/engine.js'
import { readFileSync } from 'node:fs'
const js = line => tokens(line.split('=')[0]).map(k => ({ '+': '+', '-': '-', x: '*', h: '(v.c/2)', S: '(v.s*2)' }[k] ?? `v.${k}`)).join('')
test('generated shape puzzles have one solution, a right answer and matching steps', () => {
  const seen = new Set()
  for (const { k } of LEVELS) for (let i = 0; i < 150; i++) {
    const p = generate(k, 'n' + i), id = k + i, keys = Object.keys(p.values), given = p.lines.slice(0, -1)
    const f = Function('a', 'b', 'c', `const v={${keys[0]}:a,${keys[1]}:b,${keys[2]}:c};return ${given.map(l => `${js(l)}===${l.split('=')[1]}`).join('&&')}`)
    const found = []
    for (let a = 0; a <= 40; a++) for (let b = 0; b <= 40; b++) for (let c = 0; c <= 40; c++) if (f(a, b, c)) found.push([a, b, c])
    assert.deepEqual(found, [Object.values(p.values)], id + ' ' + p.lines)
    assert.equal(Function('v', `return ${js(p.lines.at(-1))}`)(p.values), p.answer, id + p.lines)
    assert.ok(Number.isInteger(p.answer) && p.answer >= 0, id)
    assert.ok(p.steps.at(-1).endsWith(`= <b>${p.answer}</b></bdi>.`), id)
    assert.ok(!(p.answer in p.wrong), id)
    assert.ok(!Object.values(p.wrong).concat(p.hint2).some(t => new RegExp(`\\b${p.answer}\\b`).test(t)), id + ' a reply gives the answer')
    if (k === 'tricky') assert.match(p.lines.at(-1), /[hS]/)
    assert.match(puzzleSvg(p), /^<svg/); seen.add(p.lines.join())
  }
  assert.ok(seen.size > 580, 'too many repeats: ' + seen.size)
  assert.deepEqual(generate('tricky', 'abc'), generate('tricky', 'abc'))
  assert.deepEqual(daily('2026-12-24'), daily('2026-12-24'))
})
test('the page is routed, searchable and in the sitemap', () => {
  const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
  assert.match(read('src/App.jsx'), /path="\/riddles\/shapes"/)
  assert.match(read('src/data/searchStatic.js'), /to: '\/riddles\/shapes'/)
  assert.match(read('public/sitemap-static.xml'), /co\.il\/riddles\/shapes</)
})
