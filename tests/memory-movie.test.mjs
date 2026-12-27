import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { PACKS } from '../functions/api/pay/_packs.js'
import { SONGS } from '../src/tools/memorymovie/songs.js'
import { OCCASIONS, MIXES } from '../src/tools/memorymovie/mixes.js'

const D = 'src/tools/memorymovie/', read = f => readFileSync(D + f, 'utf8')
test('the prices on the page are the prices that are charged', () => {
  const m = read('MovieMaker.jsx')
  for (const [n, sum] of [[30, '10'], [100, '30'], [200, '50']]) {
    assert.equal(PACKS['movie' + n].sum, sum)
    assert.ok(m.includes(`[${n}, '${sum} ₪', 'movie${n}']`), `movie${n}`)
  }
})
test('every song has its file, and every style and occasion a song that exists', () => {
  const ids = SONGS.map(s => s.id)
  assert.ok(SONGS.length >= 10)
  for (const id of ids) assert.ok(existsSync(`public/tools/movie/songs/${id}.mp3`), id)
  for (const o of OCCASIONS) assert.ok(ids.includes(o[5]), o[0])
  for (const m of MIXES) assert.ok(ids.includes(m.song), m.id + ' ' + m.song)
})
test('the Hebrew maker never names or links the other site', () => {
  for (const f of readdirSync(D)) assert.ok(!/thinkabara/i.test(read(f)), f)
})
