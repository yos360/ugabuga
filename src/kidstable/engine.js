// Kids' table booklet: puzzles from a seed, so the same couple always gets the same booklet. The same file is in both sites.
export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296) }
export const seedOf = t => [...String(t)].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7)
export function shuffle(list, r) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
// words: upper-case strings without spaces. Placed across or down only.
export function search(words, letters, seed, size = 11) {
  const r = rng(seed), n = Math.max(size, ...words.map(w => w.length))
  for (let t = 0; t < 300; t++) {
    const g = Array(n * n).fill(''), placed = []
    for (const w of [...words].sort((a, b) => b.length - a.length)) {
      const opts = []
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dy, dx] of [[0, 1], [1, 0]]) {
        if (y + dy * (w.length - 1) >= n || x + dx * (w.length - 1) >= n) continue
        const k = [...w].map((_, i) => (y + dy * i) * n + x + dx * i)
        if (k.every((c, i) => !g[c] || g[c] === w[i])) opts.push(k)
      }
      if (!opts.length) break
      const k = opts[Math.floor(r() * opts.length)]; k.forEach((c, i) => { g[c] = w[i] }); placed.push({ w, k })
    }
    if (placed.length === words.length) return { n, placed, grid: g.map(c => c || letters[Math.floor(r() * letters.length)]) }
  }
  return null
}
// A perfect maze: one way only. Cells carry open sides; path = the way from the top left to the bottom right.
export function maze(cols, rows, seed) {
  const r = rng(seed), D = [[0, -1, 2], [1, 0, 3], [0, 1, 0], [-1, 0, 1]], open = Array.from({ length: cols * rows }, () => [0, 0, 0, 0]), seen = new Set([0]), stack = [[0, 0]], from = new Map()
  while (stack.length) {
    const [x, y] = stack[stack.length - 1], o = shuffle([0, 1, 2, 3], r).find(d => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < cols && b < rows && !seen.has(b * cols + a) })
    if (o === undefined) { stack.pop(); continue }
    const a = x + D[o][0], b = y + D[o][1]
    open[y * cols + x][o] = 1; open[b * cols + a][D[o][2]] = 1; seen.add(b * cols + a); from.set(b * cols + a, y * cols + x); stack.push([a, b])
  }
  const path = []; for (let k = cols * rows - 1; k !== undefined; k = from.get(k)) path.unshift(k)
  return { cols, rows, open, path }
}
