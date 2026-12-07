import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STATION_SETS, rotation } from '../src/data/mathStations.js'

const calc = s => Function(`return (${s.replace(/−/g, '-').replace(/×/g, '*')})`)()

test('ids are unique and every set has six stations of four tasks', () => {
  assert.equal(new Set(STATION_SETS.map(s => s.id)).size, STATION_SETS.length)
  for (const s of STATION_SETS) {
    assert.equal(s.stations.length, 6, s.id)
    assert.equal(new Set(s.stations.map(st => st.id)).size, 6, s.id)
    for (const st of s.stations) assert.equal(st.tasks.length, 4, `${s.id}/${st.id}`)
  }
})

test('answers are arithmetically right', () => {
  for (const s of STATION_SETS) for (const st of s.stations) for (const t of st.tasks) {
    if (t.x) assert.ok(t.a.includes(String(calc(t.x))), `${st.id}: ${t.q} → ${t.a}`)
    // "47 + ___ = 70" style: put the answer in the blank and check both sides.
    const m = t.q.match(/^(___|\d+) ([+−×]) (___|\d+) = (___|\d+)$/)
    if (m) {
      const [l, op, r, res] = m.slice(1).map(v => v === '___' ? t.a : v)
      assert.equal(calc(`${l} ${op} ${r}`), Number(res), `${st.id}: ${t.q} → ${t.a}`)
    }
  }
})

test('rotation sends each group to each station once, one group per station per round', () => {
  const r = rotation(6)
  for (const round of r) assert.equal(new Set(round).size, 6)
  for (let g = 0; g < 6; g++) assert.equal(new Set(r.map(round => round[g])).size, 6)
})
