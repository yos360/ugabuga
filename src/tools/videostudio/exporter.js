// Video studio export: a real MP4, frame by frame (not a screen recording), so a slow computer only makes it slower and
// never jumpy. Every clip is decoded at the exact time, drawn by draw.js, encoded with the browser's own encoder.
import { FORMATS, totalDur } from './model.js'
import { drawProject, needs } from './draw.js'
import { mixProject } from './audio.js'
import { files, inputOf, bunny } from './media.js'

class Reader { // walks forward through one clip and always holds the frame that belongs to time t
  constructor(sink) { this.sink = sink }
  async at(t) {
    if (!this.it || t < this.cur?.timestamp - 0.001 || t > (this.last ?? t) + 2) { await this.it?.return?.(); this.it = this.sink.canvases(Math.max(0, t)); this.cur = (await this.it.next()).value || null; this.nx = (await this.it.next()).value || null }
    while (this.nx && this.nx.timestamp <= t + 0.0005) { this.cur = this.nx; this.nx = (await this.it.next()).value || null }
    this.last = t; return this.cur?.canvas || null
  }
  async close() { await this.it?.return?.() }
}
export async function exportVideo(p, { fps = 30, scale = 1, env = {}, onProgress = () => {}, signal } = {}) {
  if (typeof VideoEncoder === 'undefined') throw new Error('no-encoder')
  const B = await bunny(), F = FORMATS[p.format], W = Math.round(F.w * scale / 2) * 2, H = Math.round(F.h * scale / 2) * 2, dur = totalDur(p)
  onProgress({ phase: 'sound', p: 0 })
  const audio = await mixProject(p)
  // H.264 + AAC in MP4 plays everywhere (phones, WhatsApp, social apps); VP9/AV1 only when the browser has no H.264.
  const opt = { width: W, height: H, bitrate: W * H * fps * 0.11 }
  const vc = await B.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1', 'vp8'], opt); if (!vc) throw new Error('no-encoder')
  let ac = null
  if (audio) {
    const o = { numberOfChannels: 2, sampleRate: audio.sampleRate, bitrate: 192000 }
    if (!(await B.canEncodeAudio('aac', o))) { const { registerAacEncoder } = await import('@mediabunny/aac-encoder'); registerAacEncoder() }
    ac = (await B.canEncodeAudio('aac', o)) ? 'aac' : 'opus'
  }
  const webm = vc === 'vp8', target = new B.BufferTarget(), out = new B.Output({ format: webm ? new B.WebMOutputFormat() : new B.Mp4OutputFormat({ fastStart: 'in-memory' }), target })
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d', { alpha: false })
  const vs = new B.CanvasSource(cv, { codec: vc, bitrate: opt.bitrate, keyFrameInterval: 2 }); out.addVideoTrack(vs, { frameRate: fps })
  const as = audio && new B.AudioBufferSource({ codec: webm ? 'opus' : ac, bitrate: 192000 }); if (as) out.addAudioTrack(as)
  await out.start()
  const readers = new Map(), N = Math.max(1, Math.round(dur * fps)), sinkW = Math.max(W, H)
  const feedAudio = async () => { if (!as) return; const step = audio.sampleRate; for (let o = 0; o < audio.length; o += step) { const n = Math.min(step, audio.length - o), b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: audio.sampleRate }); for (let c = 0; c < 2; c++) b.copyToChannel(audio.getChannelData(c).subarray(o, o + n), c); await as.add(b) } as.close() }
  const sound = feedAudio(); sound.catch(() => {})
  try {
    for (let i = 0; i < N; i++) {
      if (signal?.aborted) throw new Error('stopped')
      const t = i / fps, list = needs(p, t), now = new Map(), keys = new Set(list.map(n => n.key))
      for (const n of list) {
        const f = files.get(n.src); if (!f) continue
        if (f.kind === 'image') { now.set(n.key, f.bitmap); continue }
        let r = readers.get(n.key)
        if (!r) { const tr = await (await inputOf(n.src)).getPrimaryVideoTrack(), k = Math.min(1, sinkW * 1.25 / Math.max(f.w, f.h)); r = new Reader(new B.CanvasSink(tr, k < 1 ? { width: Math.round(f.w * k), height: Math.round(f.h * k), fit: 'fill', poolSize: 4 } : { poolSize: 4 })); readers.set(n.key, r) }
        now.set(n.key, await r.at(n.time))
      }
      for (const [k, r] of readers) if (!keys.has(k)) { readers.delete(k); await r.close() }
      drawProject(g, p, t, { ...env, media: k => now.get(k) || null })
      await vs.add(t, 1 / fps)
      if (i % 5 === 0) { onProgress({ phase: 'video', p: i / N }); await new Promise(r => setTimeout(r)) }
    }
    vs.close(); await sound; await out.finalize()
  } catch (e) { await out.cancel().catch(() => {}); throw e } finally { for (const r of readers.values()) await r.close().catch(() => {}) }
  return { blob: new Blob([target.buffer], { type: webm ? 'video/webm' : 'video/mp4' }), ext: webm ? 'webm' : 'mp4', codec: vc, audio: ac }
}
