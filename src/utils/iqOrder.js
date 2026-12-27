// What a paid IQ order keeps, so the score page opens on any device: the seed, the answers and the time. No name, no email.
import { replayTest, scoreTest, N_QUESTIONS, TEST_SECONDS } from './iqTest.js'
export const orderMeta = (seed, answers, result, extra = {}) => JSON.stringify({ iq: result.iq, seed, a: answers.map(x => (Number.isInteger(x) ? x : -1)), t: result.seconds, ...extra })
// → { seed, answers, questions, result } or null (an old order without the answers, or a damaged one).
export function fromOrder(meta) {
  try {
    const m = typeof meta === 'string' ? JSON.parse(meta) : meta
    if (!m || typeof m.seed !== 'string' || !m.seed || !Array.isArray(m.a) || m.a.length !== N_QUESTIONS || !m.a.every(Number.isInteger)) return null
    const answers = m.a.map(x => (x < 0 ? null : x)), questions = replayTest(m.seed, answers)
    const seconds = Math.max(1, Math.min(TEST_SECONDS * 6, Math.round(Number(m.t)) || 1))
    return { seed: m.seed, answers, questions, result: { ...scoreTest(questions, answers), seconds } }
  } catch { return null }
}
