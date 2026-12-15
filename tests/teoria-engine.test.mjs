import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM, makePlan, newExam, grade, finishExam, selectExam, secondsLeft, validExam } from '../src/teoria/engine.mjs';

const items = Array.from({ length: 41 }, (_, i) => ({ id: 'il-' + i, answer: i % 4 }));
const lookup = new Map(items.map((q) => [q.id, q]));
const plan = makePlan(items, EXAM.count, () => 0.2);

test('exam plan has 30 distinct items and four unique options each', () => {
  assert.equal(plan.length, 30);
  assert.equal(new Set(plan.map((q) => q.id)).size, 30);
  assert.deepEqual([...plan[0].order].sort(), [0, 1, 2, 3]);
  assert.equal(makePlan([...items, items[0]], 60).length, 41);
});
test('active exam round trips with its exact deadline; a late answer never changes results', () => {
  const now = 1234;
  let exam = JSON.parse(JSON.stringify(newExam(plan, now)));
  assert.equal(exam.deadline, now + 40 * 60_000);
  assert.equal(secondsLeft(exam.deadline, now), 40 * 60);
  assert.equal(validExam(exam, lookup), true);
  exam = selectExam(exam, plan[0].id, 0, exam.deadline - 1);
  exam = selectExam(exam, plan[0].id, 1, exam.deadline);
  assert.equal(exam.answers[plan[0].id], 0);
  assert.equal(exam.timedOut, true);
  assert.equal(exam.finished, exam.deadline);
});
test('full results include skipped questions and require exactly 26 or more correct', () => {
  let exam = newExam(plan, 0);
  for (const { id } of plan.slice(0, 25)) exam = selectExam(exam, id, lookup.get(id).answer, 10);
  assert.equal(grade(finishExam(exam, 20), lookup).passed, false);
  exam = selectExam(exam, plan[25].id, lookup.get(plan[25].id).answer, 10);
  const result = grade(finishExam(exam, 20), lookup);
  assert.equal(result.passed, true);
  assert.equal(result.score, 26);
  assert.equal(result.review.length, 30);
  assert.equal(result.review.filter((q) => q.option === undefined).length, 4);
});
