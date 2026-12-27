// Video clips inside the movie. In the preview a hidden <video> plays along; in the finished file every frame is decoded exactly.
import { FPS } from './timeline.js'
export const isVideo = f => f.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|mkv|3gp|avi)$/i.test(f.name)
export const isAudio = f => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|aac|ogg|flac|opus)$/i.test(f.name)
const once = (el, ok, ms = 9000) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('time')), ms); el.addEventListener(ok, () => { clearTimeout(t); res() }, { once: true }); el.addEventListener('error', () => { clearTimeout(t); rej(new Error('video')) }, { once: true }) })
const element = file => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = v.url = URL.createObjectURL(file); return v }
const drop = v => { v.pause(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(v.url) }

// A picture of the clip and its length.
export async function readClip(file) {
  const v = element(file); try {
    await once(v, 'loadeddata'); let dur = v.duration; if (!Number.isFinite(dur)) { v.currentTime = 1e6; await once(v, 'seeked'); dur = v.currentTime }
    v.currentTime = Math.min(1, dur * 0.15); await once(v, 'seeked'); if (!v.videoWidth || !dur) throw new Error('video')
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); return { blob: await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)), dur }
  } finally { drop(v) }
}
// The sound of one piece of the clip, or null when it has none.
const sounds = new Map()
export function clipSound(p, from, len) {
  const k = [p.id, from.toFixed(2), len.toFixed(2)].join(); if (!sounds.has(k)) sounds.set(k, (async () => {
    try {
      const B = await import('mediabunny'), input = new B.Input({ formats: B.ALL_FORMATS, source: new B.BlobSource(p.clip) }), tr = await input.getPrimaryAudioTrack(); if (!tr) return null
      const parts = []; for await (const x of new B.AudioBufferSink(tr).buffers(from, from + len)) parts.push(x); if (!parts.length) return null
      const rate = parts[0].buffer.sampleRate, ch = Math.min(2, parts[0].buffer.numberOfChannels), out = new AudioBuffer({ length: Math.ceil(len * rate), numberOfChannels: ch, sampleRate: rate })
      for (const { buffer, timestamp } of parts) { let at = Math.round((timestamp - from) * rate); for (let c = 0; c < ch; c++) { let d = buffer.getChannelData(c), o = at; if (o < 0) { d = d.subarray(-o); o = 0 } if (o < out.length) out.copyToChannel(d.subarray(0, out.length - o), c, o) } }
      return out
    } catch { return null }
  })()); return sounds.get(k)
}

export class Reel {
  constructor(onSeek) { this.v = new Map(); this.x = new Map(); this.list = []; this.onSeek = onSeek; this.n = 0 }
  set(slides, tl) { this.tl = tl; this.list = slides.map((s, i) => s.p?.clip ? { i, s, id: s.id, t0: tl.times[i], t1: tl.times[i + 1], len: s.len, from: s.from || 0 } : null).filter(Boolean); const ids = new Set(this.list.map(c => c.id)); for (const [k, v] of this.v) if (!ids.has(k)) { drop(v); this.v.delete(k) } this.by = new Map(this.list.map(c => [c.i, c])) }
  near(t) { return this.list.filter(c => t > c.t0 - 1.6 && t < c.t1 + 1) }
  sync(t, playing) {
    const on = this.near(t); for (const [k, v] of this.v) if (!on.some(c => c.id === k)) { if (this.v.size > 4) { drop(v); this.v.delete(k) } else v.pause() }
    for (const c of on) {
      let v = this.v.get(c.id); if (!v) { v = element(c.s.p.clip); this.v.set(c.id, v); v.addEventListener('seeked', () => { this.n++; this.onSeek?.() }); v.addEventListener('loadeddata', () => { this.n++; this.onSeek?.() }) }
      const want = c.from + Math.max(0, Math.min(t - c.t0, c.len - 0.05)), run = playing && t >= c.t0 && t < c.t0 + c.len - 0.06
      if (run) { if (Math.abs(v.currentTime - want) > 0.28 && !v.seeking) v.currentTime = want; if (v.paused) v.play().catch(() => {}) } else { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - want) > 0.06 && !v.seeking) v.currentTime = want }
    }
  }
  frameOf(i) { const x = this.x.get(i); if (x) return x.img ? x : null; const c = this.by?.get(i), v = c && this.v.get(c.id); return v && v.readyState >= 2 ? { img: v, w: v.videoWidth, h: v.videoHeight, stamp: v.currentTime + '/' + this.n } : null }
  pause() { for (const v of this.v.values()) v.pause() }
  // ---- the finished file ----
  async exact(t) {
    for (const c of this.near(t)) {
      let x = this.x.get(c.i); const N = Math.max(1, Math.floor(c.len * FPS)); if (!x) { x = { at: -1, img: null, stamp: -1 }; this.x.set(c.i, x); x.next = await this.decoder(c, N) }
      const want = Math.max(0, Math.min(N - 1, Math.round((t - c.t0) * FPS))); while (x.at < want) { const f = await x.next(x.at + 1); x.at++; if (f) { x.img = f.img; x.w = f.w; x.h = f.h; x.stamp = x.at } }
    }
    for (const [i, x] of this.x) if (!this.near(t).some(c => c.i === i)) { x.end?.(); this.x.delete(i) }
  }
  async decoder(c, N) {
    const at = k => c.from + k / FPS + 0.001
    try {
      const B = await import('mediabunny'), input = new B.Input({ formats: B.ALL_FORMATS, source: new B.BlobSource(c.s.p.clip) }), tr = await input.getPrimaryVideoTrack(); if (!tr || !(await tr.canDecode())) throw new Error('decode')
      const start = await tr.getFirstTimestamp(), sink = new B.CanvasSink(tr, { poolSize: 3 }), gen = sink.canvasesAtTimestamps((function* () { for (let k = 0; k < N; k++) yield Math.max(start, at(k)) })()); const first = await gen.next(); if (!first.value) throw new Error('decode')
      let kept = first; return async () => { const r = kept || await gen.next(); kept = null; const g = r.value?.canvas; return g ? { img: g, w: g.width, h: g.height } : null }
    } catch { // the browser can play it but not decode it for us: step through the video itself
      const v = element(c.s.p.clip); await once(v, 'loadeddata'); this.x.get(c.i).end = () => drop(v); return async k => { v.currentTime = at(k); await once(v, 'seeked').catch(() => {}); return { img: v, w: v.videoWidth, h: v.videoHeight } }
    }
  }
  done() { for (const x of this.x.values()) x.end?.(); this.x.clear() }
  dispose() { this.done(); for (const v of this.v.values()) drop(v); this.v.clear() }
}
