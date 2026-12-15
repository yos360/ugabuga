export const EXAM = Object.freeze({ count: 30, passing: 26, minutes: 40 });
export function shuffle(items, random = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function makePlan(bank, limit = bank.length, random = Math.random) {
  const pool = [...new Map(bank.map((q) => [q.id, q])).values()];
  return shuffle(pool, random).slice(0, limit).map((q) => ({
    id: q.id,
    order: shuffle([0, 1, 2, 3], random),
  }));
}
export function newExam(plan, now = Date.now()) {
  return { plan, answers: {}, index: 0, deadline: now + EXAM.minutes * 60_000, finished: null };
}
export const secondsLeft = (deadline, now = Date.now()) => Math.max(0, Math.ceil((deadline - now) / 1_000));
export function finishExam(run, now = Date.now()) {
  if (run.finished !== null) return run;
  return { ...run, finished: Math.min(now, run.deadline), timedOut: now >= run.deadline };
}
export function selectExam(run, id, option, now = Date.now()) {
  if (run.finished !== null || now >= run.deadline) return finishExam(run, now);
  if (!run.plan.some((row) => row.id === id) || !Number.isInteger(option) || option < 0 || option > 3) return run;
  return { ...run, answers: { ...run.answers, [id]: option } };
}
export function grade(run, lookup) {
  const review = run.plan.map(({ id, order }) => {
    const question = lookup.get(id);
    const option = run.answers[id];
    return { question, order, option, correct: !!question && option === question.answer };
  });
  const score = review.filter((answer) => answer.correct).length;
  return { review, score, passed: review.length === EXAM.count && score >= EXAM.passing };
}
export function validExam(run, lookup) {
  return !!run && Number.isFinite(run.deadline) && (run.finished === null || Number.isFinite(run.finished))
    && Number.isInteger(run.index) && run.index >= 0 && run.index < EXAM.count
    && run.answers && typeof run.answers === 'object' && !Array.isArray(run.answers)
    && Array.isArray(run.plan) && run.plan.length === EXAM.count
    && new Set(run.plan.map((row) => row?.id)).size === EXAM.count
    && run.plan.every((row) => lookup.has(row.id) && Array.isArray(row.order) && row.order.length === 4
      && [0, 1, 2, 3].every((i) => row.order.includes(i)))
    && Object.entries(run.answers).every(([id, i]) => run.plan.some((row) => row.id === id)
      && Number.isInteger(i) && i >= 0 && i < 4);
}
