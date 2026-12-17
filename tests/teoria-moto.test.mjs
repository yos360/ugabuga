import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { MOTO_KEY, MOTO_TOPICS, makeMotoPlan, restoreMotoProgress, saveMotoAnswer } from '../src/teoria/moto-practice.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const bank = JSON.parse(read('../src/teoria/data/il-moto-a2-a1.json'));
const ledger = JSON.parse(read('../docs/teoria-il-moto-audit.json'));
const lookup = new Map(bank.map(q => [q.id, q]));
const normalize = text => text.normalize('NFKC').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
test('84 original audited four-option motorcycle questions, no borrowed car-only questions', () => {
  assert.equal(bank.length, 84);
  assert.equal(lookup.size, 84);
  assert.equal(new Set(bank.map(q => normalize(q.q))).size, 84);
  assert.deepEqual([...lookup.keys()].sort(), [...ledger.recheckedIds].sort());
  const positions = [0, 0, 0, 0];
  let longest = 0, shortest = 0;
  for (const q of bank) {
    assert.match(q.id, /^il-a-moto-\d{3}$/);
    assert.ok(q.topic in MOTO_TOPICS, q.id);
    assert.match(q.q, /[א-ת]/);
    assert.match(q.explain, /[א-ת]/);
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options.map(normalize)).size, 4, q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id);
    assert.ok(q.source.name && q.source.section, q.id);
    assert.match(q.source.url, /^https:\/\/(?:[\w.-]+\.)?(?:gov\.il|ralbad\.org\.il)\//u);
    assert.match(q.source.recheck, /^https:\/\/(?:[\w.-]+\.)?(?:gov\.il|ralbad\.org\.il)\//u);
    assert.match(q.checked, /^2026-12-16$/);
    const lengths = q.options.map(v => v.trim().length);
    positions[q.answer]++;
    longest += Number(lengths[q.answer] === Math.max(...lengths));
    shortest += Number(lengths[q.answer] === Math.min(...lengths));
  }
  assert.deepEqual(positions, [21, 21, 21, 21]);
  assert.ok(longest / bank.length <= .38);
  assert.ok(shortest / bank.length <= .38);
});
test('question plans stay in the selected motorcycle topic, and a wrong answer can be retired', () => {
  const plan = makeMotoPlan(bank, 'protection', () => .42);
  assert.ok(plan.length > 0 && plan.length <= 10);
  assert.equal(new Set(plan.map(q => q.id)).size, plan.length);
  assert.ok(plan.every(q => lookup.get(q.id)?.topic === 'protection'));
  assert.equal(makeMotoPlan(bank, 'unknown').length, 0);
  const q = lookup.get(plan[0].id);
  let progress = restoreMotoProgress({ seen: ['il-a-001', q.id, q.id], mistakes: [q.id, 'il-a-001'] }, lookup);
  assert.deepEqual(progress, { seen: [q.id], mistakes: [q.id] });
  progress = saveMotoAnswer(progress, q, (q.answer + 1) % 4);
  assert.deepEqual(progress, { seen: [q.id], mistakes: [q.id] });
  assert.deepEqual(saveMotoAnswer(progress, q, q.answer), { seen: [q.id], mistakes: [] });
});
test('motorcycle storage and entry are separate from car; B bank matches the separately reviewed revision', () => {
  const page = read('../src/teoria/TeoriaPage.jsx');
  assert.ok(page.includes("const STORAGE = 'ugabuga.teoria-il.b.v1'"));
  assert.notEqual(MOTO_KEY, 'ugabuga.teoria-il.b.v1');
  assert.match(page, /<SupplementalPractice key=\{licence\}/);
  assert.match(read('../src/teoria/supplemental-profiles.js'), /אינו סימולציה מלאה/);
  assert.match(read('../src/teoria/SupplementalPractice.jsx'), /✕ יציאה/);
  const car = read('../src/teoria/data/il-b.json');
  const sha = createHash('sha256').update(car).digest('hex');
  assert.equal(sha, '66ec25a8f5803e47cb5845b49a16bcc525561257f66e730e66e6a8e7f2b06305');
});
