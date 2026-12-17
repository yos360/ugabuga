// The paper/projector lock shared by the holiday escape rooms (hanukkahEscape.js, tuBishvatEscape.js).

// The lock code: every station's digit, in station order.
export const codeOf = track => track.stations.map(s => s.answer).join('')

// Niqqud, spaces and final letters never decide; Hebrew number words count as the digit.
const finals = t => t.replace(/[ךםןףץ]/g, c => ({ ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }[c]))
const clean = v => finals(String(v ?? '').normalize('NFKD').replace(/[֑-ׇ]/g, '')).replace(/["'׳״.,!?\s]/g, '')
export function isRight(station, value) {
  const v = clean(value)
  if (!v) return false
  return v === station.answer || (station.accept || []).some(a => clean(a) === v)
}
export const codeMatches = (track, value) => String(value ?? '').replace(/\D/g, '') === codeOf(track)

// Wrong codes for the paper lock: the same digits in another order first (the mistake a group
// that solved every station but mixed the order would make), then single-digit slips.
export function decoyCodes(code, n = 5) {
  const d = [...code], out = []
  const add = c => { if (c !== code && !out.includes(c) && out.length < n) out.push(c) }
  add([...d].reverse().join(''))
  for (let i = 0; i + 1 < d.length; i++) { const s = [...d]; [s[i], s[i + 1]] = [s[i + 1], s[i]]; add(s.join('')) }
  for (let i = d.length - 1; i >= 0; i--) { const s = [...d]; s[i] = String((Number(s[i]) + 1) % 10); add(s.join('')) }
  return out
}

// The fold-over cards of the paper lock: one right code among the decoys, in a fixed shuffled order
// so the right card is never always first or last.
export function lockCards(track) {
  const code = codeOf(track), decoys = decoyCodes(code, 5)
  const slot = (code.split('').reduce((s, x) => s + Number(x), 0)) % (decoys.length + 1)
  const cards = decoys.map(c => ({ code: c, right: false }))
  cards.splice(slot, 0, { code, right: true })
  return cards
}
