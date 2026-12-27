// Finds the beats of the visitor's own song, on the device, so the photos can change with the music.
// Onset curve (jumps of energy in low and high sounds) -> tempo -> the best chain of beats (dynamic programming).
const FPS = 100
export function onsets(buf) {
  const rate = buf.sampleRate, hop = Math.round(rate / FPS), a = buf.getChannelData(0), b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a, n = Math.floor(a.length / hop), on = new Float32Array(n), k = 1 - Math.exp(-2 * Math.PI * 150 / rate)
  let low = 0, pl = 0, ph = 0
  for (let i = 0; i < n; i++) { let el = 0, eh = 0; for (let j = i * hop, e = j + hop; j < e; j++) { const x = (a[j] + b[j]) / 2; low += k * (x - low); el += low * low; eh += (x - low) * (x - low) } const l = Math.log1p(3000 * el / hop), h = Math.log1p(3000 * eh / hop); on[i] = Math.max(0, l - pl) * 1.4 + Math.max(0, h - ph); pl = l; ph = h }
  // against the local average, so quiet and loud parts count the same
  const out = new Float32Array(n), w = 60; let s = 0; for (let i = 0; i < n + w; i++) { if (i < n) s += on[i]; if (i > 2 * w) s -= on[i - 2 * w - 1]; const c = i - w; if (c >= 0 && c < n) out[c] = Math.max(0, on[c] - s / Math.min(2 * w + 1, i + 1)) }
  let top = 0; for (const x of out) top += x * x; const d = Math.sqrt(top / Math.max(1, n)) || 1; for (let i = 0; i < n; i++) out[i] = Math.min(4, out[i] / d); return out
}
export function findBeats(buf) {
  const on = onsets(buf), n = on.length; if (n < FPS * 8) return null
  let best = 0, lag = 0; for (let L = Math.round(FPS * 60 / 180); L <= Math.round(FPS * 60 / 62); L++) { let c = 0; for (let i = 0; i + L < n; i++) c += on[i] * on[i + L]; const oct = Math.log2(L / (FPS * 60 / 108)), v = c / (n - L) * Math.exp(-0.5 * (oct / 0.7) ** 2); if (v > best) { best = v; lag = L } }
  if (!lag) return null
  const sc = new Float32Array(n), prev = new Int32Array(n).fill(-1); let end = 0
  for (let i = 0; i < n; i++) { let m = 0, q = -1; for (let j = i - Math.round(lag * 1.6); j <= i - Math.round(lag * 0.6); j++) if (j >= 0) { const v = sc[j] - 9 * Math.log((i - j) / lag) ** 2; if (v > m) { m = v; q = j } } sc[i] = on[i] + m; prev[i] = q; if (i > n - lag * 1.5 && (sc[i] > sc[end] || end <= n - lag * 1.5)) end = i }
  const list = []; for (let i = end; i >= 0; i = prev[i]) { let s = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) s = Math.max(s, on[j]); list.push([i / FPS, s]); if (prev[i] < 0) break }
  return list.length > 6 ? { bpm: Math.round(6000 / lag), list: list.reverse() } : null
}
// The beats as the movie hears them: the song starts at `from` and repeats.
export function beatsFor(found, from, dur, end) { const o = []; if (!found) return null; for (let r = 0; r * dur - from < end + 4; r++) for (const [t, s] of found.list) { const x = t + r * dur - from; if (x > 0.2 && x < end + 4) o.push([x, s]) } return o }
// The strongest beat close to the wanted moment.
export function snap(beats, t, reach = 0.6) { let m = -1e9, r = t, lo = 0, hi = beats.length; while (lo < hi) { const q = (lo + hi) >> 1; if (beats[q][0] < t - reach) lo = q + 1; else hi = q } for (let i = lo; i < beats.length && beats[i][0] <= t + reach; i++) { const v = beats[i][1] - 3 * Math.abs(beats[i][0] - t); if (v > m) { m = v; r = beats[i][0] } } return r }
