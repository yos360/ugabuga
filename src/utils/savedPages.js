// "המועדפים שלי": pages a visitor saved with the ❤️ button (in Breadcrumbs, so almost every page has one).
// Kept only in this browser (localStorage); every access is guarded, since storage can be blocked.
// The games hub keeps its own list of favourite games (GamesIndex, 'ugabuga:favorites').
const KEY = 'ugabuga:saved-pages'
const EVENT = 'ugabuga:saved-pages'
const MAX = 200

export function savedPages() {
  try { const list = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(list) ? list.filter(x => x && typeof x.path === 'string') : [] } catch { return [] }
}
const write = list => {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))) } catch { /* storage blocked */ }
  try { window.dispatchEvent(new Event(EVENT)) } catch { /* no window */ }
}
export const isSaved = path => savedPages().some(x => x.path === path)
// Adds the page (newest first) or removes it; returns whether it is saved now.
// `desc` is the page's full title ("מבחן מחוננים לדוגמה — סימולציה עם שעון"), shown under the short
// title so a generic name like "מבחן לדוגמה" still says what the page is.
export function toggleSaved({ path, title, desc }) {
  const list = savedPages()
  if (list.some(x => x.path === path)) { write(list.filter(x => x.path !== path)); return false }
  write([{ path, title: String(title || path).slice(0, 120), desc: cleanDesc(desc), at: Date.now() }, ...list])
  return true
}
const SITE_HOME_TITLE = /^עוגה בוגה —/
export function cleanDesc(t) {
  const s = String(t || '').replace(/\s*\|\s*(עוגה בוגה|UGABUGA)\s*$/, '').trim()
  return SITE_HOME_TITLE.test(s) ? '' : s.slice(0, 160)
}
// Fills in `desc` for pages saved before it existed (the favorites page reads each page's <title>).
export function describeSaved(path, desc) {
  const clean = cleanDesc(desc), list = savedPages()
  if (clean && list.some(x => x.path === path && x.desc !== clean)) write(list.map(x => x.path === path ? { ...x, desc: clean } : x))
}
// Visiting a saved page refreshes its stored title (older saves kept only the last breadcrumb).
export function retitleSaved(path, title) {
  const list = savedPages(), clean = String(title || '').slice(0, 120)
  if (clean && list.some(x => x.path === path && x.title !== clean)) write(list.map(x => x.path === path ? { ...x, title: clean } : x))
}
// "הקלסר שלי": every saved page can sit in one folder (its name, or none).
export const cleanFolder = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 30)
export const foldersOf = list => [...new Set(list.map(x => x.folder).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'he'))
export const moveSaved = (path, folder) => write(savedPages().map(x => (x.path === path ? { ...x, folder: cleanFolder(folder) || undefined } : x)))
export const renameFolder = (from, to) => write(savedPages().map(x => (x.folder === from ? { ...x, folder: cleanFolder(to) || undefined } : x)))
// A whole folder in one link: /favorites#f=<folder>. The list sits after the #, so it never reaches the server.
const SAFE = /^\/[a-z0-9][a-z0-9/_?=&%.#-]{0,200}$/i
const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export const folderLink = (name, list, origin = 'https://ugabuga.co.il') => `${origin}/favorites#f=${b64(JSON.stringify([cleanFolder(name), ...list.slice(0, 40).map(x => [x.path, String(x.title).slice(0, 60)])]))}`
export function readFolder(hash) {
  try {
    const m = /[#&]f=([\w-]{8,12000})/.exec(hash || '')
    if (!m) return null
    const [name, ...rows] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))
    const pages = rows.filter(r => Array.isArray(r) && SAFE.test(r[0]) && !r[0].startsWith('//')).slice(0, 40).map(r => ({ path: r[0], title: String(r[1] || r[0]).slice(0, 60) }))
    return pages.length ? { name: cleanFolder(name) || 'תיקייה', pages } : null
  } catch { return null }
}
// Keeps the shared pages in my binder, in a folder of the same name. Pages I already saved stay where they are.
export const keepFolder = ({ name, pages }) => { const list = savedPages(), have = new Set(list.map(x => x.path)); write([...pages.filter(p => !have.has(p.path)).map(p => ({ ...p, desc: '', at: Date.now(), folder: name })), ...list]) }
export const removeSaved = path => write(savedPages().filter(x => x.path !== path))
export function onSavedChange(fn) {
  const handler = () => fn(savedPages())
  window.addEventListener(EVENT, handler)
  window.addEventListener('storage', handler)
  return () => { window.removeEventListener(EVENT, handler); window.removeEventListener('storage', handler) }
}
