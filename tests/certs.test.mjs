import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as c from '../src/certs/core.js'
import { DEMO, SCALES, SITE, STAGES, T, TERMS, TYPES } from '../src/certs/text.js'
const S = id => SCALES.find(s => s.id === id), N = { id: '100', kind: 'number', max: 100, good: 0.85, low: 0.75, steps: [[90, 'high'], [0, 'low']] }
const base = (names, x = {}) => ({ key: 'k1', terms: ['1', '2'], termW: ['1', '1', '1', '1'], term: 0, scale: N.id, show: {}, habits: [], subjects: names.map((name, i) => ({ id: `s${i}`, name, w: '1' })), students: [], ...x })
const kid = (marks, x = {}) => ({ ...c.blankStudent('Dana'), marks: Object.fromEntries(marks.map((p, i) => [`s${i}`, Array.isArray(p) ? { p } : { p: [p] }])), ...x })

test('an average counts only marks that exist: an exempt or empty subject is not a zero, a real zero is', () => {
  const card = base(['a', 'b', 'c'])
  assert.equal(c.average(card, N, kid(['80', 'x', '']), 0), 80)
  assert.equal(c.average(card, N, kid(['80', '0', '']), 0), 40)
  assert.equal(c.average(card, N, kid(['', '', '']), 0), null)
})
test('weights of subjects and of terms, a year mark typed by hand, and rounding only when asked', () => {
  const card = base(['a', 'b'], { subjects: [{ id: 's0', name: 'a', w: '2' }, { id: 's1', name: 'b', w: '1' }], termW: ['40', '60'] })
  assert.equal(c.average(card, N, kid(['80', '95']), 0), 85)
  const k = kid([['80', '90'], ['70']])
  assert.equal(c.subjectMarks(card, N, k, card.subjects[0]).year, 86); assert.equal(c.subjectMarks(card, N, k, card.subjects[1]).year, 70, 'a missing term leaves the other one')
  k.marks.s0.y = '99'; assert.equal(c.yearText(card, N, k, card.subjects[0]), '99'); assert.equal(c.average(card, N, k, 'year'), (99 * 2 + 70) / 3)
  assert.equal(c.subjectMarks({ ...card, whole: true, termW: ['1', '1'] }, N, kid([['80', '81']]), card.subjects[0]).year, 81)
  assert.equal(c.average({ ...card, subjects: [card.subjects[0], { ...card.subjects[1], count: false }] }, N, kid(['80', '0']), 0), 80)
})
test('strengths and next steps come from the student\'s own marks, and three marks are the least', () => {
  const card = base(['a', 'b', 'c', 'd'], { term: 1 })
  const r = c.reading(card, N, kid([['95', '96'], ['60', '70'], ['88', '88'], ['90', '91']]), 1)
  assert.deepEqual(r, { strong: ['a', 'd', 'c'], grow: ['b'], better: ['b'] })
  assert.deepEqual(c.reading(card, N, kid([['95', '96'], ['', '40']]), 1), { strong: [], grow: [], better: [] })
})
test('a class pasted from a sheet: headings, quotes, commas, names only, and a second paste for the next term', () => {
  const mark = v => c.value(N, v) !== null
  let card = c.mergePaste(base(['Math']), c.parsePaste('Name\tMath\tArt\n"Cohen, Dana"\t80\t90\nOmer\t70\t', mark), 0)
  assert.deepEqual(card.subjects.map(s => s.name), ['Math', 'Art']); assert.deepEqual(card.students.map(s => s.name), ['Cohen, Dana', 'Omer'])
  card = c.mergePaste(card, c.parsePaste('Omer;75;88\nNew;60;61', mark), 1)
  assert.deepEqual(card.students[1].marks.s0.p, ['70', '75']); assert.equal(card.students.length, 3)
  assert.deepEqual(c.parsePaste('Dana\nOmer\n').rows.map(r => r.name), ['Dana', 'Omer'])
  assert.equal(c.parsePaste(Array.from({ length: 90 }, (_, i) => `n${i}`).join('\n')).rows.length, c.LIMIT.students)
})
test('a subject teacher sees names and one subject, and the answer changes nothing else', async () => {
  const card = { ...base(['Math', 'Art'], { term: 1, klass: '4B' }), students: [kid(['80', '90'], { id: 'd1', note: 'secret' }), kid(['70'], { id: 'o1' })] }
  const code = await c.pack(c.askFor(card, card.subjects[1])), a = c.readAsk(await c.unpack(code))
  assert.ok(!JSON.stringify(a).includes('secret') && !JSON.stringify(a).includes('80')); assert.equal(a.n, 'Art')
  const r = c.takeAnswer(card, await c.unpack(await c.pack({ v: 2, k: 'k1', s: 's1', t: 1, by: 'Dan', r: [['d1', '95', 'Great'], ['zz', '10', '']] })))
  assert.equal(r.n, 1); assert.deepEqual(r.card.students[0].marks.s1, { p: ['90', '95'], note: 'Great' }); assert.deepEqual(r.card.students[0].marks.s0, card.students[0].marks.s0)
  assert.equal(c.takeAnswer(card, { v: 2, k: 'other', r: [] }).error, 'other'); assert.equal(await c.unpack('not*a code'), null); assert.equal(await c.unpack('AAAA'), null)
})
test('a saved file is read back the same, and a strange file is refused or cleaned', () => {
  const card = { ...base(['Math']), logo: 'javascript:alert(1)', students: [kid([['80', '90']])] }, fresh = { ...base([]), logo: '' }
  const back = c.readCard(JSON.parse(JSON.stringify(card)), fresh); assert.deepEqual(back.students[0].marks.s0.p.slice(0, 2), ['80', '90']); assert.equal(back.logo, '')
  assert.equal(c.readCard({ a: 1 }, fresh), null); assert.equal(c.readCard(null, fresh), null)
})
test('fewer terms drop only the marks of the terms that went', () => {
  const card = c.setTerms({ ...base(['a'], { terms: ['1', '2', '3'], term: 2 }), students: [kid([['70', '80', '90']])] }, ['1', '2'])
  assert.deepEqual(card.students[0].marks.s0.p, ['70', '80']); assert.equal(card.term, 1)
})
test('the site\'s own texts: every scale, stage and certificate is complete', () => {
  for (const s of STAGES) assert.ok(S(s.scale) && s.subjects.length > 2, s.id)
  const all = TYPES.flatMap(g => g[1]); assert.equal(new Set(all.map(t => t[0])).size, all.length); assert.ok(all.length >= 35 && all.every(t => t.length === 5 && t[1] && t[3]))
  for (const n of [1, 2, 3, 4]) { assert.equal(TERMS[n].length, n); assert.ok(T.set.termN[n]) }
  assert.ok(c.parsePaste(DEMO.paste).rows.length === 3 && SITE.report && T.card.foot)
})
test('letters: the year goes to the nearest one, plain A before A+, halfway up, and never to a mark nobody gave', () => {
  const L = { id: 'l', kind: 'points', max: 4, steps: [['A+', 4], ['A', 4], ['A-', 3.7], ['B+', 3.3], ['B', 3], ['Exempt', null]] }, card = base(['a']), y = (...m) => c.yearText(card, L, kid([m]), card.subjects[0])
  assert.equal(y('A', 'A'), 'A'); assert.equal(y('A+', 'A+'), 'A+'); assert.equal(y('A', 'A-'), 'A'); assert.equal(y('B+', 'A-'), 'A-'); assert.equal(y('B', 'Exempt'), 'B'); assert.equal(y('Exempt', 'Exempt'), 'Exempt')
})
