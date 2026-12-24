// The board (/board and the home page): visitor posts, likes and pictures in Supabase (migration 20261224170000).
// Everything a visitor sends waits for the owner. A local build never writes to the live database.
import { isLocalHost } from './liveActivity'
const DB = import.meta.env?.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = import.meta.env?.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
const local = () => typeof location !== 'undefined' && isLocalHost(location.hostname) && !import.meta.env?.VITE_PARTY_DB_URL
async function rpc(fn, body = {}) {
  const r = await fetch(`${DB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (r.ok) return r.status === 204 ? null : r.json()
  const e = await r.json().catch(() => ({}))
  throw new Error(/no_links|no_contact|inappropriate|rate_limited|message_required/.exec(e.message || '')?.[0] || 'network')
}
let list
export const boardDb = {
  list: fresh => (fresh || !list ? list = rpc('board_list').then(d => ({ posts: d?.posts || [], likes: d?.likes || {} })).catch(() => { list = null; return { posts: [], likes: {} } }) : list),
  photo: id => rpc('board_photo', { p_id: id }).catch(() => null),
  like: key => local() ? null : rpc('board_like', { p_key: key }).catch(() => {}),
  send: ({ kind, parent = null, body, name, photo = null }) => local() ? Promise.resolve(true) : rpc('board_send', { p_kind: kind, p_parent: parent, p_body: body, p_name: name || null, p_photo: photo }),
}
const LIKED = 'buga-board-likes'
export const likedKeys = () => { try { return JSON.parse(localStorage.getItem(LIKED) || '[]') } catch { return [] } }
export const rememberLike = key => { try { localStorage.setItem(LIKED, JSON.stringify([...likedKeys(), key].slice(-400))) } catch { /* private mode */ } }

// The picture is redrawn small in the browser before it is sent: this also drops the place and time hidden in phone photos.
export async function boardPhoto(file) {
  if (!file?.type?.startsWith('image/')) return null
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    for (const [max, q] of [[1000, 0.82], [800, 0.75], [600, 0.65]]) {
      const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas')
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height)
      const url = c.toDataURL('image/jpeg', q)
      if (url.length < 400000) return url
    }
  } catch { /* not a picture this browser can open */ }
  return null
}
