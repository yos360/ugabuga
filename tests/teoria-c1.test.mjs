import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeMotoPlan, MOTO_KEY, restoreMotoProgress } from '../src/teoria/moto-practice.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const bank = JSON.parse(read('../src/teoria/data/il-c1.json'));
const ids = bank.map(q => q.id);
const lookup = new Map(bank.map(q => [q.id, q]));
const norm = s => s.normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('C1 has 77 distinct audited question IDs and stems, four unique choices, exact citations', () => {
  assert.deepEqual(ids, Array.from({ length: 77 }, (_, i) => 'il-c1-' + String(i + 1).padStart(3, '0')));
  assert.equal(new Set(bank.map(row => norm(row.q))).size, 77);
  for (const row of bank) {
    assert.match(row.q, /[א-ת]/);
    assert.match(row.explain, /[א-ת]/);
    assert.equal(row.options.length, 4, row.id);
    assert.equal(new Set(row.options.map(norm)).size, 4, row.id);
    assert.ok(Number.isInteger(row.answer) && row.answer >= 0 && row.answer < 4, row.id);
    assert.match(row.source.section, /[א-ת]/);
    assert.match(row.source.url, /^https:\/\//);
    if (row.source.recheck != null) assert.match(row.source.recheck, /^https:\/\//);
    assert.equal(row.checked, '2026-12-16');
  }
  const distribution = [0,0,0,0];
  for (const row of bank) distribution[row.answer]++;
  assert.deepEqual(distribution, [20,19,19,19]);
});

test('C1 topic rounds and progress cannot use B or motorcycle IDs', () => {
  const groups = ['licensing','load','spacing','control'];
  assert.deepEqual([...new Set(bank.map(q => q.topic))].sort(), groups.slice().sort());
  for (const group of groups) {
    const plan = makeMotoPlan(bank, group, () => .43);
    assert.ok(plan.length > 0 && plan.length <= 10);
    assert.ok(plan.every(row => lookup.get(row.id)?.topic === group));
    assert.equal(new Set(plan.map(row => row.id)).size, plan.length);
  }
  const saved = restoreMotoProgress({ seen: ['il-a-001','il-a-moto-001',ids[0]], mistakes: [ids[0], 'il-a-moto-001'] }, lookup);
  assert.deepEqual(saved, { seen: [ids[0]], mistakes: [ids[0]] });
});

test('C1 is supplemental, has isolated progress, and does not turn on other professional licences', () => {
  const config = read('../src/teoria/supplemental-profiles.js');
  const page = read('../src/teoria/TeoriaPage.jsx');
  const key = config.match(/C1_KEY = '([^']+)'/)[1];
  assert.notEqual(key, MOTO_KEY);
  assert.notEqual(key, 'ugabuga.teoria-il.b.v1');
  assert.match(config, /לא אומתו בנפרד משך המבחן לדרגה זו, מספר השאלות, ציון המעבר/);
  assert.match(page, /onLicence\('c1'\)/);
  assert.doesNotMatch(page, /onLicence\('(c|d|d1|e)'\)/i);
});
