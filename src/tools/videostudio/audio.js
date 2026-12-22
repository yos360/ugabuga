// Video studio sound: everything is mixed offline into one AudioBuffer (clips with their own sound, music that gets
// quieter under speech, voice recordings). The preview plays this buffer and the export writes the same one.
import { sceneStarts, sceneDur, totalDur } from './model.js'
import { TRACKS } from './tracks.js'
import { renderTrack } from '../photovideo/music.js'
import { readAudio } from './media.js'

export const RATE = 48000
const cache = new Map()
const keep = async (k, fn) => { if (!cache.has(k)) { cache.set(k, fn().catch(e => { cache.delete(k); throw e })); if (cache.size > 60) cache.delete(cache.keys().next().value) } return cache.get(k) }

// Change the speed without changing the pitch (overlap-add with a small search for the best fit).
export function stretch(x, speed) {
  if (Math.abs(speed - 1) < 0.01) return x
  const N = 1024, hop = N / 2, seek = 256, outLen = Math.floor(x.length / speed), out = new Float32Array(outLen + N), win = new Float32Array(N)
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)
  let prev = 0
  for (let o = 0; o < outLen; o += hop) {
    const want = Math.round(o * speed); let best = want, score = -Infinity
    if (o) for (let d = -seek; d <= seek; d += 4) { const s = want + d; if (s < 0 || s + N > x.length) continue; let c = 0; for (let i = 0; i < hop; i += 8) c += x[s + i] * (x[prev + hop + i] || 0); if (c > score) { score = c; best = s } }
    for (let i = 0; i < N; i++) out[o + i] += (x[best + i] || 0) * win[i]
    prev = best
  }
  return out.subarray(0, outLen)
}
const toBuffer = (chs, rate) => { const b = new AudioBuffer({ length: Math.max(1, chs[0].length), numberOfChannels: chs.length, sampleRate: rate }); chs.forEach((c, i) => b.copyToChannel(c, i)); return b }

export async function clipAudio(src, from, to, speed = 1) {
  return keep(`c|${src}|${from.toFixed(3)}|${to.toFixed(3)}|${speed}`, async () => {
    const a = await readAudio(src, from, to); if (!a) return null
    return speed === 1 ? a : toBuffer(Array.from({ length: a.numberOfChannels }, (_, i) => stretch(a.getChannelData(i), speed)), a.sampleRate)
  })
}
const music = (m, dur) => keep(`m|${m.id}|${m.src || ''}|${Math.ceil(dur)}`, async () => m.src ? readAudio(m.src, 0, 1e9) : renderTrack(TRACKS.find(t => t.id === m.id) || m.id, Math.max(4, dur), 44100))

export async function mixProject(p) {
  const dur = totalDur(p), starts = sceneStarts(p), parts = []
  for (let i = 0; i < p.scenes.length; i++) {
    const s = p.scenes[i], m = s.media
    if (m?.kind === 'video' && (m.vol ?? 1) > 0) { const b = await clipAudio(m.src, m.in, m.out, m.speed || 1); if (b) parts.push([b, starts[i], sceneDur(s), m.vol ?? 1]) }
    for (const l of s.layers) if (l.type === 'media' && l.kind === 'video' && l.src && (l.vol ?? 0) > 0) { const d = Math.min(sceneDur(s) - l.t0, (l.out || 1e9) - (l.in || 0)), b = await clipAudio(l.src, l.in || 0, (l.in || 0) + d); if (b) parts.push([b, starts[i] + l.t0, d, l.vol]) }
  }
  for (const v of p.voices) { const b = await clipAudio(v.src, 0, 1e9); if (b) parts.push([b, v.at, Math.min(b.duration, dur - v.at), v.vol ?? 1]) }
  if (!parts.length && (!p.music || p.music.id === 'none')) return null
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * RATE), RATE), out = ctx.createDynamicsCompressor()
  out.threshold.value = -6; out.ratio.value = 8; out.connect(ctx.destination)
  for (const [b, t, d, vol] of parts) {
    if (d <= 0.02 || t >= dur) continue
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.connect(g).connect(out)
    // 8 ms at each edge so that cuts do not click
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.setValueAtTime(vol, Math.max(t + 0.009, t + d - 0.008)); g.gain.linearRampToValueAtTime(0, t + d); s.start(t, 0, d)
  }
  if (p.music && p.music.id !== 'none') {
    const b = await music(p.music, dur), g = ctx.createGain(), v = p.music.vol ?? 0.5
    if (b) {
      const s = ctx.createBufferSource(); s.buffer = b; s.loop = b.duration < dur - 0.5; s.connect(g).connect(out)
      const low = p.music.duck === false ? 1 : 0.28; g.gain.setValueAtTime(v, 0)
      if (low < 1) for (const [a, z] of speech(parts, dur)) { g.gain.setValueAtTime(v, Math.max(0, a - 0.35)); g.gain.linearRampToValueAtTime(v * low, Math.max(0.01, a)); g.gain.setValueAtTime(v * low, z); g.gain.linearRampToValueAtTime(v, Math.min(dur, z + 0.6)) }
      const f = ctx.createGain(); g.disconnect(); g.connect(f).connect(out); f.gain.setValueAtTime(1, Math.max(0, dur - 1.6)); f.gain.linearRampToValueAtTime(0, dur)
      s.start(0)
    }
  }
  return ctx.startRendering()
}
// Where somebody is heard: [[from, to]], joined when the pause is under a second.
function speech(parts, dur) {
  const n = Math.ceil(dur * 10), on = new Uint8Array(n)
  for (const [b, t, d, vol] of parts) { const x = b.getChannelData(0), w = Math.round(b.sampleRate / 10); for (let k = 0; k * 0.1 < d; k++) { let e = 0; for (let i = k * w; i < (k + 1) * w; i += 8) e += (x[i] || 0) ** 2; if (Math.sqrt(e / (w / 8)) * vol > 0.012) on[Math.floor((t + k * 0.1) * 10)] = 1 } }
  const out = []; for (let i = 0; i < n; i++) if (on[i]) { const a = i / 10, l = out[out.length - 1]; if (l && a - l[1] < 1) l[1] = a + 0.1; else out.push([a, a + 0.1]) }
  return out
}
