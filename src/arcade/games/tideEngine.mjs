// Tideglass. A bit per square, with simultaneous removal at intersections.
export const N = 6
const bit = i => 1n << BigInt(i)
const range = Array.from({ length: N }, (_, i) => i)
export const lines = [...range.map(y => 63n << BigInt(y * N)),
  ...range.map(x => range.reduce((m, y) => m | bit(y * N + x), 0n))]
export const occupied = (mask, square) => !!(mask & bit(square))
export function full(board) {
  let mask = 0n
  for (const line of lines) if ((board & line) === line) mask |= line
  return mask
}

// Each slash separates two rows of the piece. The orientation never changes.
export function shape(pattern) {
  const rows = pattern.split('/')
  const w = rows[0].length, h = rows.length
  const offsets = rows.flatMap((row, y) => [...row].flatMap((c, x) => c === '1' ? [y * N + x] : []))
  const placements = Array.from({ length: N * N }, (_, i) =>
    i % N + w > N || Math.floor(i / N) + h > N ? 0n :
      offsets.reduce((m, d) => m | bit(i + d), 0n))
  return { pattern, w, h, placements, offsets }
}
export function start([hex, ...patterns]) {
  return { board: BigInt('0x' + hex), hand: patterns.map(shape), used: 0 }
}
export function play(state, piece, at) {
  const mask = state.hand[piece]?.placements[at]
  if (!mask || (state.used & (1 << piece)) || (state.board & mask)) return null
  const filled = state.board | mask
  const cleared = full(filled)
  return { board: filled ^ cleared, hand: state.hand, used: state.used | (1 << piece), mask, cleared, piece }
}
export function solve(state) {
  if (state.used === 7) return state.board ? null : []
  for (let piece = 0; piece < 3; piece++) {
    if (state.used & (1 << piece)) continue
    for (let at = 0; at < N * N; at++) {
      const next = play(state, piece, at)
      if (!next) continue
      const rest = solve(next)
      if (rest) return [[piece, at], ...rest]
    }
  }
  return null
}
export function status(state) {
  if (state.used === 7 && !state.board) return 'won'
  // Every shipped stage has a complete certificate, so only search after a move.
  return !state.used || solve(state) ? 'playing' : 'stuck'
}
export function replay(level, moves) {
  let state = start(level)
  for (const [piece, at] of moves) {
    if (!Number.isInteger(piece) || !Number.isInteger(at)) return null
    state = play(state, piece, at)
    if (!state) return null
  }
  return state
}

// Store only the chosen stage and legal moves. Never deserialize a board or an entitlement.
export function restore(levels, raw) {
  try {
    const { index, paths } = JSON.parse(raw)
    if (Number.isInteger(index) && levels[index] && Array.isArray(paths)) {
      return { index, paths: levels.map((level, i) => {
        const moves = paths[i]
        return Array.isArray(moves) && moves.length <= 3 && moves.every(m => Array.isArray(m) && m.length === 2)
          && replay(level, moves) ? moves : []
      }) }
    }
  } catch { /* Old or damaged save. */ }
  return { index: 0, paths: levels.map(() => []) }
}
