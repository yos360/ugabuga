// Sound of the movie: our own songs (made in the browser) or song files the visitor already has, and the sound of the clips. Nothing is uploaded.
import { renderTrack } from '../photovideo/music.js'
// Our own music files only (songs.js); a track of the browser synthesizer is just the spare when a file cannot be loaded.
import { TRACKS } from '../videostudio/tracks.js'
const LOOPS = {}
export { TRACKS }
const RATE = 44100, cache = new Map()
export const trackOf = id => TRACKS.find(t => t.id === id) || TRACKS[0]
// A piece of about a minute that repeats without a seam.
export function loopOf(id) {
  if (!cache.has(id)) cache.set(id, (LOOPS[id] ? ready(id, LOOPS[id]).catch(() => made(id)) : made(id)).catch(e => { cache.delete(id); throw e }))
  return cache.get(id)
}
const part = (b, from, n) => { const o = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: RATE }); for (let c = 0; c < 2; c++) o.copyToChannel(b.getChannelData(c).subarray(from, from + n), c); return o }
// The file, without the short silence that MP3 adds before and after the sound, so the loop stays seamless.
async function ready(id, n) { const r = await fetch(`/tools/movie/loops/${id}.mp3`); if (!r.ok) throw new Error('loop'); const b = await decodeSong(await r.blob()); return part(b, b.length > n + 1500 ? 1105 : 0, n) }
async function made(id) { const t = trackOf(id), bar = 240 / t.bpm, len = Math.round(64 / bar / 4) * 4 * bar; return part(await renderTrack(t, len + 3, RATE), 0, Math.round(len * RATE)) }
export async function decodeSong(file) { const c = new OfflineAudioContext(2, 1, RATE); return c.decodeAudioData(await file.arrayBuffer()) }
// Several songs become one: each fades into the next.
export async function joinSongs(list) {
  if (list.length === 1) return list[0].buf; const X = 1.8, total = list.reduce((a, s) => a + s.buf.duration, 0) - X * (list.length - 1), c = new OfflineAudioContext(2, Math.ceil(total * RATE), RATE); let at = 0
  list.forEach((s, i) => { const n = c.createBufferSource(), g = c.createGain(), d = s.buf.duration; n.buffer = s.buf; n.connect(g); g.connect(c.destination); if (i) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + X) } if (i < list.length - 1) { g.gain.setValueAtTime(1, at + d - X); g.gain.linearRampToValueAtTime(0, at + d) } n.start(at); at += d - X }); return c.startRendering()
}
// clips: [{ buf, at, len, vol }]. The music steps back while a clip is heard.
export function play(ctx, out, buf, offset, from, end, clips = []) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), duck = ctx.createGain(), all = [s]; s.buffer = buf; s.loop = true; s.connect(duck); duck.connect(g); g.connect(out)
  const now = ctx.currentTime, left = end - from, T = x => now + Math.max(0, x - from); g.gain.setValueAtTime(1, now); if (left > 2.6) g.gain.setValueAtTime(1, now + left - 2.5); g.gain.linearRampToValueAtTime(0.0001, now + Math.max(0.05, left))
  const low = 0.16, spans = []; for (const c of [...clips].sort((a, b) => a.at - b.at)) { const L = spans[spans.length - 1]; if (L && c.at - L[1] < 1.4) L[1] = Math.max(L[1], c.at + c.len); else spans.push([c.at, c.at + c.len]) }
  const level = x => { for (const [a, b] of spans) { if (x > a - 0.5 && x < a) return 1 - (1 - low) * (x - a + 0.5) / 0.5; if (x >= a && x <= b - 0.3) return low; if (x > b - 0.3 && x < b + 0.6) return low + (1 - low) * (x - b + 0.3) / 0.9 } return 1 }
  duck.gain.setValueAtTime(level(from), now); for (const [a, b] of spans) for (const [x, v, ramp] of [[a - 0.5, 1], [a, low, 1], [b - 0.3, low], [b + 0.6, 1, 1]]) if (x > from) { if (ramp) duck.gain.linearRampToValueAtTime(v, T(x)); else duck.gain.setValueAtTime(v, T(x)) }
  for (const c of clips) { if (c.at + c.len <= from + 0.02) continue; const n = ctx.createBufferSource(), v = ctx.createGain(), skip = Math.max(0, from - c.at), rest = c.len - skip, t0 = T(c.at); n.buffer = c.buf; n.connect(v); v.connect(out); v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(c.vol, t0 + 0.12); v.gain.setValueAtTime(c.vol, t0 + Math.max(0.13, rest - 0.25)); v.gain.linearRampToValueAtTime(0, t0 + Math.max(0.2, rest)); n.start(t0, skip); n.stop(t0 + rest + 0.05); all.push(n) }
  s.start(now, (offset + from) % buf.duration); s.stop(now + Math.max(0.05, left)); return { stop() { for (const n of all) try { n.stop() } catch { /* already over */ } } }
}
export async function mix(buf, offset, end, clips) { const c = new OfflineAudioContext(2, Math.ceil(end * RATE), RATE); play(c, c.destination, buf, offset, 0, end, clips); return c.startRendering() }
