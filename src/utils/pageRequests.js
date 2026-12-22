import { redactBugaPediaQuery } from './bugapediaSafety.js'
import { rpcInit, rpcUrl } from './qrVariants.js'

// Page requests (/request), through a narrow Supabase RPC (202610270001_page_requests_and_qr_variants.sql);
// nothing here can read data back.
const call = (fn, body) => fetch(rpcUrl(fn), rpcInit(body))
const cleanPath = p => (/^\/[a-z0-9/_-]{0,119}$/.test(p || '') ? p : null)

// Resolves true when saved. Phone numbers or emails typed into the request text are redacted.
export async function submitPageRequest({ request, audience, email, fromPath, source }) {
  const text = redactBugaPediaQuery(String(request || '')).replace(/\s+/g, ' ').trim().slice(0, 400)
  if (text.length < 3) return false
  const args = { p_request: text, p_audience: String(audience || '').trim().slice(0, 60) || null, p_email: String(email || '').trim().slice(0, 120) || null, p_from_path: cleanPath(fromPath), p_source: source || 'site' }
  // First the version that returns a private tracking code (/request/status); the plain one if the database doesn't have it yet.
  try {
    const res = await call('record_page_request_track', args)
    if (res.ok) { const code = await res.json(); if (code) rememberRequest(code); return code !== null }
  } catch { /* the plain call below */ }
  try {
    const res = await call('record_page_request', { p_request: text, p_audience: String(audience || '').trim().slice(0, 60) || null, p_email: String(email || '').trim().slice(0, 120) || null, p_from_path: cleanPath(fromPath), p_source: source || 'site' })
    return res.ok && (await res.json()) === true
  } catch { return false }
}

// The visitor's own requests, on this device only: [{ c: code, d: day }].
const MINE = 'buga-requests'
export const myRequests = () => { try { const x = JSON.parse(localStorage.getItem(MINE)); return Array.isArray(x) ? x.filter(r => /^[a-f0-9]{20}$/.test(r?.c)) : [] } catch { return [] } }
export function rememberRequest(code) {
  if (!/^[a-f0-9]{20}$/.test(code)) return
  try { localStorage.setItem(MINE, JSON.stringify([{ c: code, d: new Date().toISOString().slice(0, 10) }, ...myRequests()].slice(0, 12))) } catch { /* private mode */ }
}
export const requestStatus = async code => { try { const res = await call('page_request_track', { p_code: code }); return res.ok ? await res.json() : null } catch { return null } }
