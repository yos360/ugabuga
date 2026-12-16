// Keeps the current project (photos as blobs + design) in this browser's IndexedDB, so it survives the trip to the
// payment page and back. Nothing is uploaded.
const DB = 'photo-video', OS = 'project'
const open = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(OS); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) })
const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(OS, mode), s = t.objectStore(OS), r = fn(s); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error) }) }
export const saveProject = p => tx('readwrite', s => s.put(p, 'current')).catch(() => null)
export const loadProject = () => tx('readonly', s => s.get('current')).catch(() => null)
export const clearProject = () => tx('readwrite', s => s.delete('current')).catch(() => null)

// Record the canvas animation plus the music (and an optional voice track) into a video file, in real time.
// draw(t) paints frame t; audio is an AudioBuffer (music already mixed with any voice). Returns { blob, ext }.
export async function recordVideo(canvas, draw, audio, dur, onProgress) {
  const type = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t))
  if (!type) throw new Error('no-recorder')
  const ac = new AudioContext(), dest = ac.createMediaStreamDestination(), src = ac.createBufferSource()
  src.buffer = audio; src.connect(dest)
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()])
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 }), parts = []
  rec.ondataavailable = e => e.data.size && parts.push(e.data)
  const done = new Promise(res => { rec.onstop = res })
  draw(0); rec.start(250)
  const t0 = ac.currentTime + 0.05; src.start(t0)
  await new Promise(res => {
    const tick = () => {
      const t = ac.currentTime - t0
      if (t >= dur) { res(); return }
      draw(Math.max(0, t)); onProgress?.(Math.max(0, t) / dur); requestAnimationFrame(tick)
    }
    tick()
  })
  draw(dur); rec.stop(); await done; ac.close()
  return { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.startsWith('video/mp4') ? 'mp4' : 'webm' }
}

// Mix the music with a voice track: the music dips under the voice. Both are AudioBuffers.
export function mixVoice(music, voice, at = 0.6) { // `at` matches engine VOICE_AT
  if (!voice) return music
  const out = new AudioBuffer({ length: music.length, numberOfChannels: 2, sampleRate: music.sampleRate })
  const sr = music.sampleRate, start = Math.round(at * sr), vr = voice.sampleRate / sr
  const vLen = Math.min(Math.floor(voice.length / vr), music.length - start)
  for (let c = 0; c < 2; c++) {
    const m = music.getChannelData(Math.min(c, music.numberOfChannels - 1)), v = voice.getChannelData(Math.min(c, voice.numberOfChannels - 1)), o = out.getChannelData(c)
    for (let i = 0; i < music.length; i++) {
      // the music glides down over 0.3 s before the voice and back up over 0.6 s after it
      const k = i - start, edge = k < 0 ? -k / (sr * 0.3) : k > vLen ? (k - vLen) / (sr * 0.6) : 0
      const duck = 0.3 + 0.7 * Math.min(1, edge)
      o[i] = m[i] * duck + (k >= 0 && k < vLen ? v[Math.floor(k * vr)] * 1.1 : 0)
    }
  }
  return out
}
