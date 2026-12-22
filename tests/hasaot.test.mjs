// CapyPool: fair turns, privacy rules and the shared actions (functions/api/group/carpool.js) on a real SQLite.
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { assign, countDrives, drivesOf, icsOf, kidName, looksLikeAddress, canDrive } from '../src/tools/tramp/plan.js'
import { onRequestPost } from '../functions/api/group/carpool.js'

const fam = (id, o = {}) => ({ id, name: id, kids: [], seats: 4, cant: [], ...o })
const base = o => ({ type: 'school', title: 'School', place: 'Lincoln', note: '', start: '2027-01-04', end: '2027-01-31', days: [1, 2, 3, 4, 5], to: '07:45', back: '15:00', same: false, off: [], fams: [fam('aaaa'), fam('bbbb'), fam('cccc')], ...o })

test('turns are fair, respect the days people cannot drive, and same = one driver both ways', () => {
  const sh = base(); sh.d = assign(sh)
  assert.equal(drivesOf(sh).length, 40)
  const n = Object.values(countDrives(sh)); assert.ok(Math.max(...n) - Math.min(...n) <= 1, String(n))
  const b = base({ fams: [fam('aaaa', { cant: ['1t', '2t', '3t', '4t', '5t'] }), fam('bbbb'), fam('cccc', { drives: false })] }); b.d = assign(b)
  for (const [k, id] of Object.entries(b.d)) assert.ok(canDrive(b.fams.find(f => f.id === id), k))
  assert.deepEqual(countDrives(b), { aaaa: 20, bbbb: 20, cccc: 0 })
  const s = base({ same: true }); s.d = assign(s)
  for (const k of drivesOf(s)) assert.equal(s.d[k], s.d[k.slice(0, 10) + 't'])
  const off = base({ off: ['2027-01-18'] }); assert.equal(drivesOf(off).length, 38)
  const kept = assign(base(), { '2027-01-04t': 'cccc', '2027-01-04b': '' }); assert.equal(kept['2027-01-04t'], 'cccc'); assert.equal(kept['2027-01-04b'], '')
})
test('kids are first names only; street addresses are recognized, normal places are not', () => {
  assert.equal(kidName('Emma Rose Smith'), 'Emma R׳'); assert.equal(kidName(' leo '), 'leo'); assert.equal(kidName('Mia 5551234567'), 'Mia')
  for (const x of ['רחוב הגפן 12', 'אצל דנה ברחוב הרצל 5', '12 Oak Street', 'pick up at 1405 N Maple Ave.', '7 Elm Ct']) assert.ok(looksLikeAddress(x), x)
  for (const x of ['בית ספר רבין', 'שכבה ב 2', 'Lincoln Elementary', 'PS 12', 'Main Street School', 'Field 3, north gate']) assert.ok(!looksLikeAddress(x), x)
})
test('the calendar file holds the family’s own drives', () => {
  const sh = base(); sh.d = assign(sh)
  const ics = icsOf(sh, 'aaaa', 'x', 'https://thinkabara.com/x'); assert.equal(ics.match(/BEGIN:VEVENT/g).length, countDrives(sh).aaaa); assert.match(ics, /DTSTART:2027010\dT074500/)
})
test('create, join, drop, take, swap, edit and delete', async () => {
  const db = new DatabaseSync(':memory:'); // tables are made by create
  const env = { DB: { prepare(sql) { let a = []; const st = db.prepare(sql), o = { bind(...x) { a = x; return o }, async first() { return st.get(...a) ?? null }, async all() { return { results: st.all(...a) } }, async run() { return { meta: { changes: Number(st.run(...a).changes) } } } }; return o }, async batch(l) { for (const s of l) await s.run() } } }
  const post = async b => (await onRequestPost({ env, request: new Request('http://x/', { method: 'POST', body: JSON.stringify(b), headers: { 'cf-connecting-ip': '1.1.1.1' } }) })).json()
  const O = 'owner-secret-123456789', A = 'device-aaaaaaaaaaaaaaa', B = 'device-bbbbbbbbbbbbbbb', C = 'device-ccccccccccccccc'
  const year = new Date().getUTCFullYear() + 1, sheet = base({ start: `${year}-02-01`, end: `${year}-02-28` })
  assert.equal((await post({ a: 'create', owner: O, sheet: { ...sheet, note: 'call 555-123-4567 please' } })).error, 'no_contact')
  assert.equal((await post({ a: 'create', owner: O, sheet: { ...sheet, note: 'at 12 Oak Street' } })).error, 'no_address')
  assert.equal((await post({ a: 'create', owner: O, sheet: { ...sheet, fams: [fam('aaaa')] } })).error, 'two_families')
  assert.equal((await post({ a: 'create', owner: O, sheet: { ...sheet, end: '2099-01-01' } })).error, 'bad_dates')
  const { code } = await post({ a: 'create', owner: O, device: A, sheet: { ...sheet, fams: [fam('aaaa', { kids: ['Emma Rose Smith'] }), fam('bbbb'), fam('cccc')] } })
  let r = await post({ a: 'get', code, device: A }); assert.equal(r.sheet.me, 'aaaa'); assert.equal(r.sheet.owner, false); assert.deepEqual(r.sheet.fams[0].kids, ['Emma R׳']); assert.ok(!JSON.stringify(r).includes('devs'))
  const d = r.sheet.d, ka = Object.keys(d).find(k => d[k] === 'aaaa'), kb = Object.keys(d).find(k => d[k] === 'bbbb')
  assert.equal((await post({ a: 'drop', code, device: B, key: ka })).error, 'pick_family')
  assert.equal((await post({ a: 'me', code, device: B, fam: 'bbbb' })).sheet.me, 'bbbb')
  assert.equal((await post({ a: 'drop', code, device: B, key: ka })).error, 'not_yours')
  assert.equal((await post({ a: 'drop', code, device: A, key: ka })).sheet.d[ka], '')
  assert.equal((await post({ a: 'take', code, device: B, key: ka })).sheet.d[ka], 'bbbb')
  await post({ a: 'me', code, device: C, fam: 'cccc' }); assert.equal((await post({ a: 'take', code, device: C, key: ka })).error, 'slot_full')
  r = await post({ a: 'get', code, device: C }); const kc = Object.keys(r.sheet.d).find(k => r.sheet.d[k] === 'cccc')
  r = await post({ a: 'swap', code, device: B, key: kb, other: kc }); assert.equal(r.sheet.swaps.length, 1)
  assert.equal((await post({ a: 'answer', code, device: B, swap: r.sheet.swaps[0].id, yes: true })).error, 'not_yours')
  r = await post({ a: 'answer', code, device: C, swap: r.sheet.swaps[0].id, yes: true }); assert.equal(r.sheet.d[kb], 'cccc'); assert.equal(r.sheet.d[kc], 'bbbb'); assert.equal(r.sheet.swaps.length, 0)
  assert.equal((await post({ a: 'note', code, device: B, key: kc, text: 'my number 5551234567' })).error, 'no_contact')
  assert.equal((await post({ a: 'note', code, device: B, key: kc, text: '10 minutes late' })).sheet.notes[kc], '10 minutes late')
  assert.deepEqual((await post({ a: 'ride', code, device: A, key: kc, on: false })).sheet.out[kc], ['aaaa'])
  assert.equal((await post({ a: 'update', code, owner: 'someone-else-12345678', sheet })).error, 'not_owner')
  r = await post({ a: 'update', code, owner: O, sheet: { ...r.sheet, end: `${year}-03-28` } }); assert.equal(r.sheet.d[kb], 'cccc'); assert.ok(Object.values(r.sheet.d).every(Boolean)); assert.equal(Object.keys(r.sheet.d).length, drivesOf(r.sheet).length)
  r = await post({ a: 'update', code, owner: O, sheet: { ...r.sheet, fams: r.sheet.fams.slice(0, 2) } }); assert.ok(!Object.values(r.sheet.d).includes('cccc'))
  r = await post({ a: 'set', code, owner: O, key: kb, fam: '' }); assert.equal(r.sheet.d[kb], '')
  assert.equal((await post({ a: 'remove', code, owner: O })).ok, true); assert.equal((await post({ a: 'get', code })).error, 'not_found')
})
test('review links: Google links pass, other sites are flagged, junk is refused', async () => {
  const { readLink } = await import('../src/tools/reviewqr/link.js')
  for (const x of ['https://g.page/r/CdX/review', 'g.page/r/CdX/review', 'https://search.google.com/local/writereview?placeid=ChIJ', 'https://maps.app.goo.gl/abc', 'https://www.google.co.il/maps/place/x']) assert.equal(readLink(x)?.google, true, x)
  assert.equal(readLink('https://example.com/a').google, false); assert.equal(readLink('https://google.com.evil.io/maps').google, false)
  for (const x of ['hello', 'javascript:alert(1)', 'two words.com']) assert.equal(readLink(x), null, x)
})
