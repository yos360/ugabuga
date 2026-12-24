// One-tap votes (the daily question and the puzzle of the day): the public poll functions of the database.
const DB = import.meta.env?.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = import.meta.env?.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
export const pollCall = (fn, body) => fetch(`${DB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.ok ? r.json() : null).catch(() => null)
export const pollCounts = (data, n) => Array.from({ length: n }, (_, i) => Number(data?.[i] || 0))
