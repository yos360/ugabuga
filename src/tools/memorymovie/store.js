// The movie and its photos are kept in this browser only, so a closed tab does not lose the work.
const open = () => new Promise((res, rej) => { const r = indexedDB.open('ug-memory-movie', 1); r.onupgradeneeded = () => { r.result.createObjectStore('photos', { keyPath: 'id' }); r.result.createObjectStore('project') }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) })
let dbp; const run = async (s, mode, fn) => { try { const d = await (dbp ||= open()); return await new Promise((res, rej) => { const t = d.transaction(s, mode), r = fn(t.objectStore(s)); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error) }) } catch { return null } }
export const putPhoto = ({ id, blob, w, h, taken, name, camera, clip, dur }) => run('photos', 'readwrite', s => s.put({ id, blob, w, h, taken, name, camera, clip, dur }))
export const allPhotos = () => run('photos', 'readonly', s => s.getAll())
export const saveProject = p => run('project', 'readwrite', s => s.put(p, 'now'))
export const loadProject = () => run('project', 'readonly', s => s.get('now'))
// the visitor's own songs, as files, so they are still there after a reload or the payment page
export const saveSongs = (list, rights) => run('project', 'readwrite', s => s.put({ list, rights }, 'songs'))
export const loadSongs = () => run('project', 'readonly', s => s.get('songs'))
// a greeting that was recorded on a photo
export const saveVoice = (id, blob) => run('project', 'readwrite', s => s.put(blob, 'voice:' + id))
export const loadVoice = id => run('project', 'readonly', s => s.get('voice:' + id))
export const clearAll = async () => { await run('photos', 'readwrite', s => s.clear()); await run('project', 'readwrite', s => s.clear()) }
// One file with everything: "TKMOVIE1", the length of the list, the list (JSON), then the files one after the other.
export async function pack(project, songs, rights) {
  const list = await allPhotos() || [], used = new Set(project.slides.map(x => x.pid)), parts = [], add = b => b ? parts.push(b) - 1 : -1
  const head = { project, rights, photos: list.filter(x => used.has(x.id)).map(({ blob, clip, ...x }) => ({ ...x, blob: add(blob), clip: add(clip) })), songs: songs.map(x => ({ name: x.name, blob: add(x.blob) })), voices: [] }
  for (const x of project.slides) if (x.voice) { const b = await loadVoice(x.voice); if (b) head.voices.push({ id: x.voice, blob: add(b) }) }
  head.parts = parts.map(b => [b.size, b.type, b.name || '']); const json = new TextEncoder().encode(JSON.stringify(head)), len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, json.length)
  return new Blob(['TKMOVIE1', len, json, ...parts], { type: 'application/octet-stream' })
}
export async function unpack(file) {
  if (await file.slice(0, 8).text() !== 'TKMOVIE1') throw new Error('kind')
  const n = new DataView(await file.slice(8, 12).arrayBuffer()).getUint32(0), head = JSON.parse(await file.slice(12, 12 + n).text()); if (!Array.isArray(head.project?.slides)) throw new Error('kind')
  let at = 12 + n; const files = head.parts.map(([size, type, name]) => { const b = new File([file.slice(at, at + size)], name || 'file', { type }); at += size; return b }); if (at > file.size) throw new Error('short')
  await clearAll(); for (const x of head.photos) await putPhoto({ ...x, blob: files[x.blob], clip: files[x.clip] }); await saveSongs((head.songs || []).map(x => ({ name: x.name, blob: files[x.blob] })), head.rights); for (const v of head.voices || []) await saveVoice(v.id, files[v.blob]); await saveProject(head.project)
}
