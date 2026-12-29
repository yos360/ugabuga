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
  throw new Error(/bad_mail|no_links|no_contact|inappropriate|rate_limited|message_required/.exec(e.message || '')?.[0] || 'network')
}
let list
// What this visitor pinned on the board and still waits for the owner's approval: only this browser shows it, for up to 14 days.
const MINE = 'buga-board-mine'
export const waiting = (posts = []) => { try { return JSON.parse(localStorage.getItem(MINE) || '[]').filter(m => Date.now() - m.at < 12096e5 && !posts.some(p => (p.body || '') === m.body && p.kind === m.kind)) } catch { return [] } }
const pin = m => { try { localStorage.setItem(MINE, JSON.stringify([m, ...waiting()].slice(0, 5))) } catch { /* private mode */ } if (typeof dispatchEvent === 'function') dispatchEvent(new Event('board-mine')) }
export const boardDb = {
  list: fresh => (fresh || !list ? list = rpc('board_list').then(d => ({ posts: d?.posts || [], likes: d?.likes || {} })).catch(() => { list = null; return { posts: [], likes: {} } }) : list),
  photo: id => rpc('board_photo', { p_id: id }).catch(() => null),
  like: key => local() ? null : rpc('board_like', { p_key: key }).catch(() => {}),
  send: async ({ kind, parent = null, body, name, photo = null, mail = '' }) => {
    const hang = () => { if (kind !== 'comment') pin({ kind, body, name, photo: photo && photo.length < 150000 ? photo : null, at: Date.now() }) }
    if (local()) { hang(); return true }
    const gift = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
    await rpc('board_send', { p_kind: kind, p_parent: parent, p_body: body, p_name: name || null, p_photo: photo, p_gift: gift, p_mail: kind === 'made' && mail.trim() ? mail.trim() : null })
    keepGift(gift); hang(); return true
  },
  gifts: () => { const mine = myGifts(); return mine.length ? rpc('board_gift_status', { p_tokens: mine }).catch(() => []) : Promise.resolve([]) },
  claim: b => fetch('/api/board-gift', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json()).catch(() => ({ ok: false })),
}
// The secrets that open this visitor's own gifts (/board/rules). A winner may also open the board with ?gift=<secret> on another device.
const GIFTS = 'buga-board-gifts', myGifts = () => { try { return JSON.parse(localStorage.getItem(GIFTS) || '[]') } catch { return [] } }
export const keepGift = t => { try { if (/^[a-f0-9]{24}$/.test(t || '')) localStorage.setItem(GIFTS, JSON.stringify([...new Set([...myGifts(), t])].slice(-20))) } catch { /* private mode */ } }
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
