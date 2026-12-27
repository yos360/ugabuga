// Render on the spot: every frame is drawn on the preview canvas and written to a real MP4 by the browser's own encoder.
import { FPS } from './timeline.js'
const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0) }) // not slowed down when the tab is in the back
export async function renderMovie(movie, tl, audio, { width, height, onProgress, signal, reel, end = tl.end, last = null }) {
  if (typeof VideoEncoder === 'undefined') throw new Error('no-encoder')
  const B = await import('mediabunny'), long = tl.end > 300, bitrate = Math.round(width * height * FPS * (long ? 0.075 : 0.11))
  const vc = await B.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1', 'vp8'], { width, height, bitrate }); if (!vc) throw new Error('no-encoder')
  let ac = 'aac'; if (!(await B.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: audio.sampleRate, bitrate: 192000 }))) { const { registerAacEncoder } = await import('@mediabunny/aac-encoder'); registerAacEncoder(); if (!(await B.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: audio.sampleRate, bitrate: 192000 }))) ac = 'opus' }
  const webm = vc === 'vp8', target = new B.BufferTarget(), out = new B.Output({ format: webm ? new B.WebMOutputFormat() : new B.Mp4OutputFormat({ fastStart: 'in-memory' }), target })
  movie.size(width, height); const vs = new B.VideoSampleSource({ codec: vc, bitrate, keyFrameInterval: 2 }), as = new B.AudioBufferSource({ codec: webm ? 'opus' : ac, bitrate: 192000 }); out.addVideoTrack(vs, { frameRate: FPS }); out.addAudioTrack(as)
  let lock = null; try { lock = await navigator.wakeLock?.request('screen') } catch { /* the screen may turn off */ }
  try {
    await out.start()
    const feed = (async () => { const n = audio.sampleRate; for (let o = 0; o < audio.length; o += n) { const len = Math.min(n, audio.length - o), b = new AudioBuffer({ length: len, numberOfChannels: 2, sampleRate: n }); for (let c = 0; c < 2; c++) b.copyToChannel(audio.getChannelData(Math.min(c, audio.numberOfChannels - 1)).subarray(o, o + len), c); await as.add(b) } as.close() })(); feed.catch(() => {})
    const put = async (canvas, t) => { const s = new B.VideoSample(canvas, { timestamp: t, duration: 1 / FPS }); try { await vs.add(s) } finally { s.close() } }
    const N = Math.round(end * FPS), t0 = performance.now()
    for (let i = 0; i < N; i++) {
      if (signal?.aborted) throw new Error('stopped')
      const t = i / FPS; await reel?.exact(t); await movie.ready(t); movie.draw(t); await put(movie.r.domElement, t)
      if (i % 4 === 0) { onProgress?.(i / N, i > 30 ? (performance.now() - t0) / i * (N - i) / 1000 : 0); await breathe() }
    }
    if (last) for (let i = 0; i < Math.round(last.len * FPS); i++) { if (signal?.aborted) throw new Error('stopped'); last.draw(i / FPS); await put(last.canvas, (N + i) / FPS); if (i % 4 === 0) await breathe() }
    vs.close(); await feed; await out.finalize()
  } catch (e) { await out.cancel().catch(() => {}); throw e } finally { reel?.done(); lock?.release?.().catch(() => {}) }
  return { blob: new Blob([target.buffer], { type: webm ? 'video/webm' : 'video/mp4' }), ext: webm ? 'webm' : 'mp4' }
}
