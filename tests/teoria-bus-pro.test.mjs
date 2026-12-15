import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { restoreMotoProgress, makeMotoPlan } from '../src/teoria/moto-practice.mjs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const bank = JSON.parse(read('../src/teoria/data/il-d-pro.json'));
const d = bank.filter(q => q.licenceScope !== 'd1');
const d1 = bank.filter(q => q.licenceScope !== 'd');
const normalize = s => s.normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('D/D1 bank is original and sourced, with balanced independent practice pools', () => {
  assert.equal(bank.length, 73);
  assert.equal(new Set(bank.map(q => q.id)).size, 73);
  assert.equal(new Set(bank.map(q => normalize(q.q))).size, 73);
  for (const q of bank) {
    assert.match(q.id, /^il-d-pro-\d{3}$/);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map(normalize)).size, 4);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
    assert.match(q.explain, /[א-ת]/);
    assert.equal(q.checked, '2026-12-16');
    assert.equal(q.rechecked, '2026-12-16');
    assert.match(q.source.url, /^https:\/\//);
    assert.ok(q.source.section && q.source.recheckNote);
  }
  for (const [group, size] of [[d, 61], [d1, 43]]) {
    assert.equal(group.length, size);
    let max = 0, min = 0;
    for (const q of group) {
      const l = q.options.map(x => x.trim().length);
      max += Number(l[q.answer] === Math.max(...l));
      min += Number(l[q.answer] === Math.min(...l));
    }
    assert.ok(max / group.length <= .38 && min / group.length <= .38);
  }
});
test('D and D1 route to separate storage, without borrowing out-of-scope scenarios', () => {
  const conf = read('../src/teoria/supplemental-profiles.js');
  const site = read('../src/teoria/TeoriaPage.jsx');
  assert.match(conf, /D_KEY = 'ugabuga\.teoria-il\.d\.v1'/);
  assert.match(conf, /D1_KEY = 'ugabuga\.teoria-il\.d1\.v1'/);
  assert.match(conf, /לא אומת פורמט של מבחן עיוני נפרד/);
  assert.match(site, /onLicence\('d'\)/);
  assert.match(site, /onLicence\('d1'\)/);
  const dLookup = new Map(d.map(q => [q.id, q]));
  const d1Lookup = new Map(d1.map(q => [q.id, q]));
  assert.equal(makeMotoPlan(d, 'taxi').length, 0);
  assert.equal(makeMotoPlan(d1, 'line').length, 0);
  assert.equal(makeMotoPlan(d1, 'access').length, 0);
  const dbus = d.find(q => q.licenceScope === 'd');
  const dtaxi = d1.find(q => q.licenceScope === 'd1');
  const common = bank.find(q => q.licenceScope === 'shared');
  const sampled = { seen: [dbus.id, dtaxi.id, common.id], mistakes: [dbus.id, dtaxi.id] };
  assert.deepEqual(restoreMotoProgress(sampled, dLookup), { seen: [dbus.id, common.id], mistakes: [dbus.id] });
  assert.deepEqual(restoreMotoProgress(sampled, d1Lookup), { seen: [dtaxi.id, common.id], mistakes: [dtaxi.id] });
});
