import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { TOOL_GUIDES } from '../src/pages/tools/toolGuides.js'
import { POOLS, buildRoutine, seededRand } from '../src/classroom/warmUp.js'
import { GREETING_PAGES } from '../src/data/content/greetings.js'

test('the number of famous people on /tools/birthday-famous is the real one', () => {
  const dir = new URL('../src/data/today-game/', import.meta.url)
  let people = 0, dates = 0
  for (const f of readdirSync(dir).filter(f => f.endsWith('.json')))
    for (const items of Object.values(JSON.parse(readFileSync(new URL(f, dir), 'utf8')))) {
      const n = items.filter(q => q.type === 'born' && q.person).length
      people += n
      if (n) dates++
    }
  const answer = TOOL_GUIDES.birthdayFamous.faq.find(f => f.q.startsWith('כמה מפורסמים')).a
  assert.ok(answer.includes(`${people} אנשים ב-${dates} תאריכים`), `${people} people, ${dates} dates`)
})

test('morning questions stay seated: no moving end step, no repeats', () => {
  assert.equal(new Set(POOLS.morning.map(q => q[1])).size, POOLS.morning.length)
  const steps = buildRoutine({ theme: 'morning', minutes: 5 }, seededRand(5))
  assert.ok(steps.every(s => POOLS.morning.some(q => q[1] === s.title)))
})

test('the round birthday pages linked from the family greetings exist', () => {
  for (const n of [40, 50, 60, 70, 80, 90]) assert.ok(GREETING_PAGES.some(p => p.slug === `age-${n}`), `age-${n}`)
})
