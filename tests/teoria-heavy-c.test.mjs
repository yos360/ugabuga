import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeMotoPlan, restoreMotoProgress, saveMotoAnswer } from '../src/teoria/moto-practice.mjs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const bank = JSON.parse(read('../src/teoria/data/il-heavy-c.json'));
const norm = s => s.normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const config = () => read('../src/teoria/supplemental-profiles.js');

test('C: 75 original questions have audited sources, unique IDs/stems, and no length cue', () => {
  assert.equal(bank.length, 75);
  assert.deepEqual(bank.map(x => x.id), Array.from({ length: 75 }, (_, i) => 'il-heavy-c-' + String(i + 1).padStart(3, '0')));
  assert.equal(new Set(bank.map(row => norm(row.q))).size, bank.length);
  const positions = [0, 0, 0, 0];
  let longest = 0, shortest = 0;
  for (const q of bank) {
    assert.match(q.q, /[א-ת]/);
    assert.match(q.explain, /[א-ת]/);
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options.map(norm)).size, 4, q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.id);
    assert.match(q.source.url, /^https:\/\//);
    assert.match(q.source.section, /[א-ת]/);
    assert.equal(q.checked, '2026-12-16');
    const lengths = q.options.map(o => [...o.trim().replace(/\p{M}/gu, '')].length);
    positions[q.answer]++;
    longest += Number(lengths[q.answer] === Math.max(...lengths));
    shortest += Number(lengths[q.answer] === Math.min(...lengths));
  }
  assert.deepEqual(positions, [19, 19, 19, 18]);
  assert.ok(longest / bank.length <= .38);
  assert.ok(shortest / bank.length <= .38);
});
test('C: rounds stay on topic; progress cleans out foreign IDs', () => {
  const lookup = new Map(bank.map(q => [q.id, q]));
  for (const topic of ['licensing', 'hours', 'tachograph', 'load', 'control']) {
    const plan = makeMotoPlan(bank, topic, () => .24);
    assert.ok(plan.length > 0 && plan.length <= 10);
    assert.ok(plan.every(row => lookup.get(row.id).topic === topic));
    assert.equal(new Set(plan.map(row => row.id)).size, plan.length);
  }
  const q = bank[0];
  let p = restoreMotoProgress({ seen: [q.id, 'il-c-001', 'il-c1-001', 'il-a-moto-001'], mistakes: ['il-c-001'] }, lookup);
  assert.deepEqual(p, { seen: [q.id], mistakes: [] });
  p = saveMotoAnswer(p, q, (q.answer + 1) % 4);
  assert.deepEqual(p.mistakes, [q.id]);
  assert.deepEqual(saveMotoAnswer(p, q, q.answer).mistakes, []);
});
test('C profile is reachable with independent storage and no purported official simulator', () => {
  const conf = config();
  assert.match(conf, /C_KEY = 'ugabuga\.teoria-il\.c\.v1'/);
  assert.match(conf, /לא אימתנו פורמט של מבחן רישוי לדרגה C/);
  assert.match(conf, /בנפרד מבחן תאוריה במרכז מורשה/);
  assert.match(read('../src/teoria/TeoriaPage.jsx'), /onLicence\('c'\)/);
});
