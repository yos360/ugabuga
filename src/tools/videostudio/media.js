// Video studio media: the visitor's files stay in this browser (memory + IndexedDB). Reading and writing video files is
// done with Mediabunny (MPL-2.0, free), loaded only when it is needed.
export const files = new Map() // id → { id, kind, name, blob, url, w, h, dur, audio, bitmap, thumb }
export const bunny = () => import('mediabunny')

const DB = 'tk-video-studio'
const open = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore('files'); r.result.createObjectStore('projects') }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) })
let dbp; const db = () => (dbp ||= open())
const run = async (store, mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(store, mode), r = fn(t.objectStore(store)); t.oncomplete = () => res(r?.result); t.onerror = t.onabort = () => rej(t.error) }) }
export const saveProject = p => run('projects', 'readwrite', s => s.put(p, 'current')).catch(() => null)
export const loadProject = () => run('projects', 'readonly', s => s.get('current')).catch(() => null)
const saveFile = f => run('files', 'readwrite', s => s.put({ id: f.id, kind: f.kind, name: f.name, blob: f.blob }, f.id)).catch(() => null)
export const forgetFile = id => { const f = files.get(id); if (f?.url) URL.revokeObjectURL(f.url); files.delete(id); return run('files', 'readwrite', s => s.delete(id)).catch(() => null) }
export async function restoreFiles() { const list = await run('files', 'readonly', s => s.getAll()).catch(() => []); for (const f of list || []) if (!files.has(f.id)) await prepare(f).catch(() => null) }

const inputs = new Map()
export async function inputOf(id) {
  if (!inputs.has(id)) { const { Input, BlobSource, ALL_FORMATS } = await bunny(); inputs.set(id, new Input({ source: new BlobSource(files.get(id).blob), formats: ALL_FORMATS })) }
  return inputs.get(id)
}
const loadImg = url => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = url })
async function thumbOf(src, w, h) { const c = document.createElement('canvas'), k = 160 / Math.max(w, h); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.7) }

// Reads the facts of a file. Throws Error('codec') when this browser cannot open the video.
async function prepare(f) {
  f.url = URL.createObjectURL(f.blob)
  if (f.kind === 'image') {
    let b; try { b = await createImageBitmap(f.blob, { imageOrientation: 'from-image' }) } catch { b = await loadImg(f.url) }
    const w = b.width || 800, h = b.height || 800, k = Math.min(1, 2400 / Math.max(w, h))
    if (k < 1) { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b = c }
    f.bitmap = b; f.w = b.width; f.h = b.height; f.thumb = await thumbOf(b, f.w, f.h)
  } else {
    files.set(f.id, f)
    try {
      const inp = await inputOf(f.id); f.dur = await inp.computeDuration()
      const at = await inp.getPrimaryAudioTrack(); f.audio = Boolean(at)
      if (f.kind === 'video') {
        const v = await inp.getPrimaryVideoTrack(); if (!v || !(await v.canDecode())) throw new Error('codec')
        f.w = await v.getDisplayWidth(); f.h = await v.getDisplayHeight()
        const { CanvasSink } = await bunny(), k = 240 / Math.max(f.w, f.h), sink = new CanvasSink(v, { width: Math.max(2, Math.round(f.w * k)), height: Math.max(2, Math.round(f.h * k)), fit: 'fill' })
        const fr = (await sink.getCanvas(Math.min(0.6, f.dur / 3))) || (await sink.getCanvas(await v.getFirstTimestamp())); if (fr) f.thumb = await thumbOf(fr.canvas, fr.canvas.width, fr.canvas.height)
      }
    } catch (e) { files.delete(f.id); inputs.delete(f.id); URL.revokeObjectURL(f.url); throw e }
  }
  if (f.thumb) f.still = await loadImg(f.thumb).catch(() => null)
  files.set(f.id, f); return f
}
export const stillOf = id => { const f = files.get(id); return f ? f.bitmap || f.still || null : null }
export async function addFile(file, id, keepIt = true) {
  const t = file.type || '', n = (file.name || '').toLowerCase()
  const kind = t.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif|svg)$/.test(n) ? 'image' : t.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|aac|flac)$/.test(n) ? 'audio' : 'video'
  if (file.size > 1.5e9) throw new Error('size')
  const f = await prepare({ id, kind, name: file.name || kind, blob: file }); if (keepIt) saveFile(f); return f
}
// Built-in pictures ("/studio-demo/…") used by the ready templates.
export async function ensure(src) {
  if (!src || files.has(src) || !src.startsWith('/')) return files.get(src)
  const i = await loadImg(src).catch(() => null); if (i) files.set(src, { id: src, kind: 'image', name: 'Sample photo', bitmap: i, w: i.naturalWidth, h: i.naturalHeight, url: src, thumb: src, sample: true }); return files.get(src)
}

// Sound of a file between two times → AudioBuffer (null when there is none).
export async function readAudio(id, from, to) {
  const f = files.get(id); if (!f || f.kind === 'image') return null
  const { AudioBufferSink } = await bunny(), inp = await inputOf(id), tr = await inp.getPrimaryAudioTrack(); if (!tr) return null
  if (!(await tr.canDecode())) { const ac = new OfflineAudioContext(2, 1, 48000), b = await ac.decodeAudioData(await f.blob.arrayBuffer()).catch(() => null); if (!b) return null; const a = Math.floor(from * b.sampleRate), z = Math.min(b.length, Math.ceil(to * b.sampleRate)), o = new AudioBuffer({ length: Math.max(1, z - a), numberOfChannels: b.numberOfChannels, sampleRate: b.sampleRate }); for (let c = 0; c < b.numberOfChannels; c++) o.copyToChannel(b.getChannelData(c).subarray(a, z), c); return o }
  const end = Math.min(to, f.dur || to), parts = []; let rate = 0, ch = 1
  for await (const { buffer, timestamp } of new AudioBufferSink(tr).buffers(Math.max(0, from), end)) { rate = buffer.sampleRate; ch = Math.min(2, Math.max(ch, buffer.numberOfChannels)); parts.push([buffer, timestamp]) }
  if (!parts.length) return null
  const len = Math.max(1, Math.round((end - from) * rate)), out = new AudioBuffer({ length: len, numberOfChannels: ch, sampleRate: rate })
  for (let c = 0; c < ch; c++) { const d = out.getChannelData(c); for (const [b, t] of parts) { let x = b.getChannelData(Math.min(c, b.numberOfChannels - 1)), o = Math.round((t - from) * rate); if (o < 0) { x = x.subarray(-o); o = 0 } if (o < len) d.set(x.subarray(0, len - o), o) } }
  return out
}

// ── preview: a few <video> elements that follow the clock ─────────────
export class Preview {
  constructor() { this.els = new Map(); this.map = new Map() }
  el(slot, src) {
    let v = this.els.get(slot)
    if (!v || v.dataset.src !== src) { v?.pause(); v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.dataset.src = src; v.src = files.get(src)?.url || ''; v.addEventListener('seeked', () => this.onframe?.()); v.addEventListener('loadeddata', () => this.onframe?.()); this.els.set(slot, v) }
    return v
  }
  // list = needs(project, t); ahead = needs a moment later, so the next clip is already waiting on its first frame
  sync(list, playing, ahead = []) {
    this.map.clear(); const used = new Set()
    const slotOf = n => (n.scene < 0 ? 'top' + n.key : `${n.scene % 2}|${n.slotKey}`)
    const set = (n, live) => {
      const f = files.get(n.src); if (!f) return
      if (f.kind === 'image') { if (live) this.map.set(n.key, f.bitmap); return }
      const slot = slotOf(n); used.add(slot); const v = this.el(slot, n.src); if (live) this.map.set(n.key, v)
      if (live && playing && !n.still) { v.playbackRate = Math.min(4, Math.max(0.25, n.speed)); if (Math.abs(v.currentTime - n.time) > 0.25) v.currentTime = n.time; if (v.paused) v.play().catch(() => {}) } else { v.pause(); if (Math.abs(v.currentTime - n.time) > 0.03 && !v.seeking) v.currentTime = n.time }
    }
    const tag = l => { const seen = {}; l.forEach(n => { const k = n.scene; seen[k] = (seen[k] || 0) + 1; n.slotKey = seen[k] }) }
    tag(list); tag(ahead)
    list.forEach(n => set(n, true)); ahead.filter(n => !list.some(x => x.key === n.key)).forEach(n => { const s = slotOf(n); if (!used.has(s)) set(n, false) })
    for (const [k, v] of this.els) if (!used.has(k) && !v.paused) v.pause()
    if (this.els.size > 10) for (const [k, v] of this.els) if (!used.has(k)) { v.removeAttribute('src'); v.load(); this.els.delete(k); if (this.els.size <= 8) break }
  }
  get(key) { const m = this.map.get(key); return m instanceof HTMLVideoElement ? (m.readyState >= 2 ? m : null) : m || null }
  pause() { for (const v of this.els.values()) v.pause() }
}
