import { buildLiveQuiz } from '../data/liveQuizPacks.js'

// דו-קרב בוגה: two players answer the same questions at the same time. Everything here is pure, so both
// phones reach the same result from the same messages, and a test can check the rules.
export const RULES = {
  rounds: 8,        // the last one is the golden question (double points)
  seconds: 15,      // time per question
  fastMs: 5000,     // a correct answer this fast earns a star
  startStars: 2,
  halfCost: 2,      // 50:50
  revealCost: 1,    // remove one wrong answer
  extraSeconds: 5,  // bought with seconds taken from the rival
  maxExtra: 2,      // per question
  maxSteal: 5,      // seconds taken from a slower rival
  wrongSteal: 3,    // seconds taken from a rival who was wrong
  rivalGraceMs: 5000,
}

// The longest a rival can legitimately take: the full time plus every extension. After that (and a grace
// period for the network) both sides treat the rival as not having answered.
export const rivalDeadlineMs = () => (RULES.seconds + RULES.maxExtra * RULES.extraSeconds) * 1000 + RULES.rivalGraceMs

const hash = text => { let h = 1779033703 ^ text.length; for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19) } return h >>> 0 }
// Same seed, same numbers: this is how two phones pick the same questions without a server.
export const seeded = seed => {
  let a = hash(String(seed))
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export const duelQuestions = ({ topic, diff, seed }) => buildLiveQuiz(topic, diff, RULES.rounds, [], seeded(seed)).questions

const points = (a, b, gold) => (a.ok ? (100 + (!b.ok || a.ms < b.ms ? 50 : 0)) * (gold ? 2 : 1) : 0)

// What one question gives me, from my answer and the rival's: { ok, ms } each.
export function settle(mine, theirs, gold = false) {
  const faster = mine.ok && (!theirs.ok || mine.ms < theirs.ms)
  return {
    me: points(mine, theirs, gold),
    rival: points(theirs, mine, gold),
    star: mine.ok && mine.ms <= RULES.fastMs,
    bank: !faster ? 0 : theirs.ok ? Math.max(1, Math.min(RULES.maxSteal, Math.ceil((theirs.ms - mine.ms) / 1000))) : RULES.wrongSteal,
    faster,
  }
}

// Which wrong answers a lifeline hides. `count` wrong answers are removed, but two answers always stay.
export function hideWrong(question, hidden, count, rng = Math.random) {
  const wrong = question.options.map((_, i) => i).filter(i => i !== question.correct && !hidden.includes(i))
  const room = Math.max(0, question.options.length - hidden.length - 2)
  const pick = [...wrong].sort(() => rng() - 0.5).slice(0, Math.min(count, room))
  return [...hidden, ...pick]
}

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newDuelCode = (rng = Math.random) => Array.from({ length: 5 }, () => CODE_LETTERS[Math.floor(rng() * CODE_LETTERS.length)]).join('')
export const cleanDuelCode = value => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5)
