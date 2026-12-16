import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeMotoPlan, restoreMotoProgress, saveMotoAnswer } from '../src/teoria/moto-practice.mjs';
const file = (p) => readFileSync(new URL('../src/teoria/' + p, import.meta.url), 'utf8');
const bank = JSON.parse(file('data/il-tractor.json'));
test('Class 1 has its own practice profile, storage, and honest exam label', () => {
  assert.match(file('TeoriaPage.jsx'), /onLicence\('tractor'\)/);
  const profile = file('supplemental-profiles.js').split('  tractor: {')[1].split('  moto: {')[0];
  assert.match(profile, /bank: tractorBank/);
  assert.match(profile, /ugabuga\.teoria-il\.tractor\.v1/);
  assert.match(profile, /לא מבחן רשמי/);
});
test('tractor questions have balanced keys, dated government sources and working topics', () => {
  assert.equal(bank.length, 40);
  assert.equal(new Set(bank.map(q => q.id)).size, 40);
  assert.equal(new Set(bank.map(q => q.q)).size, 40);
  const keyCounts = [0, 0, 0, 0];
  for (const q of bank) {
    assert.match(q.id, /^il-tractor-\d{3}$/);
    assert.equal(new Set(q.options).size, 4);
    assert.match(q.source.url, /^https:\/\/(?:www|data)\.gov\.il\//);
    assert.equal(q.checked, '2026-12-16');
    assert.ok(q.explain);
    keyCounts[q.answer]++;
  }
  assert.deepEqual(keyCounts, [10, 10, 10, 10]);
  for (const topic of ['licensing', 'road', 'safety']) {
    const plan = makeMotoPlan(bank, topic);
    assert.equal(plan.length, Math.min(10, bank.filter(q => q.topic === topic).length));
    assert.ok(plan.every(row => bank.find(q => q.id === row.id)?.topic === topic));
  }
});

test('correct answers do not stand out consistently by option length', () => {
  for (const extremum of [Math.min, Math.max]) {
    const hits = bank.filter(q => q.options[q.answer].length === extremum(...q.options.map(t => t.length))).length;
    assert.ok(hits / bank.length <= 0.38, hits + ' of ' + bank.length + ' questions at one length extreme');
  }
});
