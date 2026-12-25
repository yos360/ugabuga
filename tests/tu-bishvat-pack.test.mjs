import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SONG, TUNE, PACK_PARTS, PACK_COLORING, packSearch, cleanPackName, songSchedule } from '../src/data/tuBishvatPack.js'
import { TB_GRADES } from '../src/data/tuBishvatGrades.js'
import { LEVELS } from '../src/data/tuBishvatWordSearch.js'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

test('song: each line has a syllable for every note, and the tune keeps its length', () => {
  for (const v of SONG) { assert.equal(v.lines.length, TUNE.length); v.lines.forEach((l, i) => assert.equal(l.n, TUNE[i].length, l.t)) }
  assert.deepEqual(TUNE.map(l => l.reduce((s, [, b]) => s + b, 0)), [4, 4, 4, 4])
  const { notes, cues, beats } = songSchedule()
  assert.equal(beats, 3 * 4 * 2 * 4)
  assert.equal(notes.length, 3 * 2 * 16)
  assert.deepEqual(cues[4], { at: 32, verse: 1, line: 0 })
})

test('pack: every class gets sheets that exist', () => {
  assert.equal(new Set(PACK_PARTS.map(p => p.id)).size, PACK_PARTS.length)
  for (const g of TB_GRADES) { const l = packSearch(g.slug); assert.ok(l === null ? g.slug === 'kindergarten' : LEVELS.some(x => x.id === l), g.slug) }
  const art = read('src/components/tubishvat/TuBishvatPrint.jsx')
  for (const id of [...PACK_COLORING, 'match']) assert.ok(art.includes(`id: '${id}'`), id)
  assert.equal(cleanPackName('  כיתה   <b>א׳ '), 'כיתה bא׳')
  assert.ok(read('src/pages/holidays/TuBishvatHub.jsx').includes('<TuBishvatPack />'))
})
