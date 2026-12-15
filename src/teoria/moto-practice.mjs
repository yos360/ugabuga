import { makePlan } from './engine.mjs';
export const MOTO_KEY = 'ugabuga.teoria-il.a2a1.v1';
export const MOTO_URL = 'https://ask.ralbad.org.il/what-is-the-motorcycle-theory-test-and-what-is-needed-to-learn-to-ride/';
export const MOTO_TOPICS = {
  visibility: 'שדה ראייה', hazards: 'זיהוי סיכונים', braking: 'בלימה', protection: 'מיגון',
  maintenance: 'בדיקת הכלי', passengers: 'הרכבת נוסע', cargo: 'מטען',
  'lane-position': 'מיקום בנתיב', licensing: 'רישוי',
};
export function makeMotoPlan(bank, topic, random = Math.random) {
  return makePlan(bank.filter(q => !topic || q.topic === topic), 10, random);
}
export function restoreMotoProgress(value, lookup) {
  const picks = key => Array.isArray(value?.[key]) ? [...new Set(value[key].filter(id => lookup.has(id)))] : [];
  const seen = picks('seen');
  return { seen, mistakes: picks('mistakes').filter(id => seen.includes(id)) };
}
export function saveMotoAnswer(progress, q, choice) {
  return {
    seen: [...new Set([...progress.seen, q.id])],
    mistakes: q.answer === choice ? progress.mistakes.filter(id => id !== q.id)
      : [...new Set([...progress.mistakes, q.id])],
  };
}
