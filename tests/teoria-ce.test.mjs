import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { restoreMotoProgress, makeMotoPlan } from '../src/teoria/moto-practice.mjs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const ce = JSON.parse(read('../src/teoria/data/il-ce-pro.json'));
const heavy = JSON.parse(read('../src/teoria/data/il-heavy-c.json'));
const shared = heavy.filter(q => q.topic === 'hours' || q.topic === 'tachograph');
const bank = [...ce, ...shared];
const normalize = s => s.normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('C+E: original bank counts, unique dated citations and answer lengths', () => {
  assert.equal(ce.length, 72);
  assert.equal(new Set(bank.map(q => q.id)).size, 91);
  assert.equal(new Set(bank.map(q => normalize(q.q))).size, 91);
  const positions = [0, 0, 0, 0]; let max = 0, min = 0;
  for (const q of ce) {
    assert.match(q.id, /^il-ce-pro-\d{3}$/);
    assert.equal(new Set(q.options.map(normalize)).size, 4);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
    assert.equal(q.checked, '2026-12-16');
    assert.match(q.source.url, /^https:\/\//);
    assert.ok(q.source.section);
    const lens = q.options.map(x => x.trim().length);
    positions[q.answer]++;
    max += Number(lens[q.answer] === Math.max(...lens));
    min += Number(lens[q.answer] === Math.min(...lens));
  }
  assert.deepEqual(positions, [18, 18, 18, 18]);
  assert.ok(max / ce.length <= .38 && min / ce.length <= .38);
});
test('C+E: shared hours/tachograph only, reachable with independent progress', () => {
  const conf = read('../src/teoria/supplemental-profiles.js');
  assert.match(conf, /CE_KEY = 'ugabuga\.teoria-il\.ce\.v1'/);
  assert.match(conf, /bank: \[\.\.\.ceBank, \.\.\.sharedHeavy\]/);
  assert.match(conf, /לא אומת פורמט עיוני נפרד לדרגת C\+E/);
  assert.match(read('../src/teoria/TeoriaPage.jsx'), /onLicence\('ce'\)/);
  const lookup = new Map(bank.map(q => [q.id, q]));
  assert.ok(makeMotoPlan(bank, 'tachograph', () => .5).every(x => lookup.get(x.id).topic === 'tachograph'));
  const cs = heavy.find(q => q.topic === 'licensing');
  assert.deepEqual(restoreMotoProgress({ seen: [ce[0].id, shared[0].id, cs.id, 'il-c1-001'] }, lookup).seen, [ce[0].id, shared[0].id]);
});
