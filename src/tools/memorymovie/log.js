// Every step in the movie maker goes to the owner's private numbers (27.12.2026): a daily random code and a fixed word, never a photo, a name or an email.
const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
const code = () => { try { const [d, k] = (localStorage.getItem('ug-movie-v') || '').split('|'); if (d === day() && /^[a-f0-9]{16}$/.test(k)) return k; const n = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('ug-movie-v', `${day()}|${n}`); return n } catch { return '' } }
const owner = () => { try { return (localStorage.getItem('buga-owner-device') === '1' || !!localStorage.getItem('ugabuga-owner-auth')) && localStorage.getItem('buga-track-self') !== '1' } catch { return false } }
// Automated browsers never touch the page: nothing is sent before the first real touch, move, key or scroll.
let human = false; const queue = []
const wake = () => { if (human) return; human = true; queue.splice(0).forEach(f => f()) }
if (typeof window !== 'undefined') for (const t of ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel']) addEventListener(t, wake, { passive: true, capture: true, once: true })
export function logMovie(e, d = {}) {
  try { const v = code(); if (!v || owner() || navigator.webdriver) return; const go = () => fetch('/api/movie-log', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ v, e, c: d.c, n: d.n, t: d.t }) }).catch(() => {}); if (human) go(); else queue.push(go) } catch { /* counting is optional */ }
}
