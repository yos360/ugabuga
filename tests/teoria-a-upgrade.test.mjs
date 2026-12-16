import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');

test('A motorcycle upgrade is information only with eligibility sources and no invented test', () => {
  const source = read('../src/teoria/TeoriaPage.jsx');
  assert.match(source, /onLicence\('a'\)/);
  assert.match(source, /if \(licence === 'a'\) return <MotorcycleUpgrade/);
  const portion = source.split('function MotorcycleUpgrade(')[1].split('function CarTeoria(')[0];
  assert.match(portion, /A1/);
  assert.match(portion, /גיל 21/);
  assert.match(portion, /שנה לפני הגשת הבקשה/);
  assert.match(portion, /what-types-of-motorcycle-license-exist/);
  assert.match(portion, /theory_learning/);
  assert.match(portion, /✕ יציאה/);
  assert.doesNotMatch(portion, /makePlan|makeMotoPlan|localStorage|type="radio"/);
});
