// Shared helpers for the "do it together" endpoints (functions/api/group/*.js), on Cloudflare D1 (binding DB).
// Design: no accounts. An item = random unguessable id + a creator secret (kept in the creator's browser and in
// a private "manage" link). Only SHA-256 hashes of secrets and device tokens are stored. Everything expires.

export const now = () => Math.floor(Date.now() / 1000)
export const DAY = 86400
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

export function randomId(n = 10) {
  const bytes = crypto.getRandomValues(new Uint8Array(n))
  let s = ''
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length]
  return s
}

export async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(text)))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } })
export class GroupError extends Error { constructor(code, status = 400) { super(code); this.code = code; this.status = status } }
export const fail = (code, status = 400) => { throw new GroupError(code, status) }

// ---------- text ----------
export function clean(value, max, multiline = false) {
  let s = String(value ?? '')
  s = multiline
    ? s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') // eslint-disable-line no-control-regex
    : s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ') // eslint-disable-line no-control-regex
  return s.trim().slice(0, max).trim()
}
// Kids may read these pages: no links, no @handles, no phone numbers in shared text.
export const hasLink = s => /(https?:\/\/|www\.|\b[\w-]{2,}\.(com|net|org|io|co|me|ly|gg|app|xyz|info|biz|us|tv|link|site|online|shop)\b|(^|\s)@[\w.]{3,})/i.test(String(s || ''))
export const hasPhone = s => /\+?\d(?:[\s().-]{0,2}\d){8,}/.test(String(s || ''))
const BAD = /\b(fuck\w*|shit\w*|bitch\w*|cunt\w*|dick(head)?s?|asshole\w*|bastard\w*|slut\w*|whore\w*|nigg\w*|fag(got)?s?|retard\w*|porn\w*|sex(y)?)\b/i
export const isBad = s => BAD.test(String(s || ''))
// Check every string: throws no_links / no_contact / inappropriate.
export function guard(...texts) {
  for (const t of texts) {
    if (!t) continue
    if (hasLink(t)) fail('no_links')
    if (hasPhone(t)) fail('no_contact')
    if (isBad(t)) fail('inappropriate')
  }
}
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s))
export const dateOrNull = s => (isDate(s) ? s : null)
export const token = (t, min = 16) => (typeof t === 'string' && t.length >= min && t.length <= 80 && /^[\w-]+$/.test(t) ? t : null)
export const intIn = (v, lo, hi, dflt = lo) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt }

// Names: one per line (or comma separated), duplicates removed, phone numbers stripped.
export function parseNames(list, max, maxLen = 40) {
  const arr = Array.isArray(list) ? list : String(list || '').split(/[\n,;]+/)
  const seen = new Set(), out = []
  for (const raw of arr) {
    const n = clean(String(raw).replace(/\+?\d(?:[\s()-]{0,2}\d){7,}/g, ' '), maxLen)
    const k = n.toLowerCase()
    if (!n || seen.has(k)) continue
    seen.add(k); out.push(n)
    if (out.length >= max) break
  }
  return out
}

// ---------- expiry ----------
// Dated events: deleted 60 days after the date. Undated lists: 180 days after the last change. Never more than 400 days.
export function expiryFor(date, created = now()) {
  const d = isDate(date) ? Math.floor(Date.parse(date + 'T12:00:00Z') / 1000) : 0
  const until = d ? Math.max(d + 60 * DAY, created + 30 * DAY) : created + 180 * DAY
  return Math.min(until, created + 400 * DAY)
}

// ---------- rate limits (no raw IPs stored) ----------
export async function rateLimit(env, request, action, max, windowSec) {
  const t = now(), bucket = Math.floor(t / windowSec)
  const who = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'local'
  const k = (await sha(`${env.HASH_SALT || 'tk-group'}|${who}|${action}|${bucket}`)).slice(0, 32)
  const row = await env.DB.prepare('INSERT INTO grp_rate (k, n, until) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(k, (bucket + 1) * windowSec).first()
  if ((row?.n || 0) > max) fail('rate_limited', 429)
}

// Old rows go away a little at a time, piggybacking on writes (Pages Functions have no cron).
export async function sweep(env) {
  const t = now()
  if (Math.random() > 0.2) return
  const { results } = await env.DB.prepare('SELECT id FROM grp_items WHERE expires < ? LIMIT 25').bind(t).all()
  for (const { id } of results || []) {
    await env.DB.batch([env.DB.prepare('DELETE FROM grp_entries WHERE item = ?').bind(id), env.DB.prepare('DELETE FROM grp_items WHERE id = ?').bind(id)])
  }
  await env.DB.prepare('DELETE FROM grp_rate WHERE until < ?').bind(t).run()
}

// ---------- items ----------
export async function loadItem(env, id, kind) {
  if (typeof id !== 'string' || !/^[a-z0-9]{6,16}$/.test(id)) fail('not_found', 404)
  const row = await env.DB.prepare('SELECT * FROM grp_items WHERE id = ? AND kind = ?').bind(id, kind).first()
  if (!row || row.expires < now()) fail('not_found', 404)
  return { ...row, data: JSON.parse(row.data), cohosts: row.cohosts ? JSON.parse(row.cohosts) : [] }
}
export async function isOwner(item, secret) {
  const t = token(secret)
  if (!t) return false
  const h = await sha(t)
  return h === item.owner || item.cohosts.includes(h)
}
export async function requireOwner(item, secret) { if (!(await isOwner(item, secret))) fail('not_owner', 403) }

export async function createItem(env, kind, ownerSecret, data, expires) {
  const t = token(ownerSecret)
  if (!t) fail('bad_token')
  const created = now()
  for (let i = 0; i < 4; i++) {
    const id = randomId(10)
    const res = await env.DB.prepare('INSERT OR IGNORE INTO grp_items (id, kind, owner, data, created, updated, expires) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, kind, await sha(t), JSON.stringify(data), created, created, expires || expiryFor(null, created)).run()
    if (res.meta.changes) return id
  }
  fail('network', 500)
}
// Write data back. With `ver`, only if nobody changed it meanwhile (returns false then).
export async function saveItem(env, item, data, { ver, expires } = {}) {
  const t = now()
  const sql = ver != null
    ? env.DB.prepare('UPDATE grp_items SET data = ?, ver = ver + 1, updated = ?, expires = ? WHERE id = ? AND ver = ?').bind(JSON.stringify(data), t, expires || item.expires, item.id, ver)
    : env.DB.prepare('UPDATE grp_items SET data = ?, ver = ver + 1, updated = ?, expires = ? WHERE id = ?').bind(JSON.stringify(data), t, expires || item.expires, item.id)
  const res = await sql.run()
  return res.meta.changes > 0
}
export async function deleteItem(env, id) {
  await env.DB.batch([env.DB.prepare('DELETE FROM grp_entries WHERE item = ?').bind(id), env.DB.prepare('DELETE FROM grp_items WHERE id = ?').bind(id)])
}
export async function entries(env, itemId) {
  const { results } = await env.DB.prepare('SELECT id, device, data, created, updated FROM grp_entries WHERE item = ? ORDER BY created').bind(itemId).all()
  return (results || []).map(r => ({ ...JSON.parse(r.data), id: r.id, device: r.device, created: r.created, updated: r.updated }))
}
export const deviceHash = async t => { const v = token(t); return v ? sha('dev|' + v) : null }

// ---------- host PIN: co-hosts sign in on any phone ----------
export async function setPin(env, item, pin) {
  if (!/^\d{4}$/.test(pin || '')) fail('bad_pin')
  await env.DB.prepare('UPDATE grp_items SET pin = ?, pin_fails = 0 WHERE id = ?').bind(await sha(`pin|${item.id}|${pin}`), item.id).run()
}
// Correct PIN → a new co-host secret is registered (its hash) and returned once.
export async function pinLogin(env, item, pin) {
  if (!item.pin) fail('no_pin')
  if (item.pin_fails >= 8) fail('pin_locked', 423)
  if (!/^\d{4}$/.test(pin || '') || (await sha(`pin|${item.id}|${pin}`)) !== item.pin) {
    await env.DB.prepare('UPDATE grp_items SET pin_fails = pin_fails + 1 WHERE id = ?').bind(item.id).run()
    return null
  }
  const secret = randomId(24)
  const cohosts = [...item.cohosts, await sha(secret)].slice(-12)
  await env.DB.prepare('UPDATE grp_items SET cohosts = ?, pin_fails = 0 WHERE id = ?').bind(JSON.stringify(cohosts), item.id).run()
  return secret
}

// POST { a: action, ...args } → actions[a](ctx). Errors come back as { error: code }.
export function handler(actions) {
  return async function onRequestPost({ request, env }) {
    if (!env.DB) return json({ error: 'not_installed' }, 503)
    const len = Number(request.headers.get('content-length') || 0)
    if (len > 96 * 1024) return json({ error: 'too_big' }, 413)
    let body
    try { body = await request.json() } catch { return json({ error: 'bad_request' }, 400) }
    const fn = body && typeof body.a === 'string' && Object.hasOwn(actions, body.a) ? actions[body.a] : null
    if (!fn) return json({ error: 'bad_request' }, 400)
    try {
      const out = await fn({ body, env, request })
      return json(out ?? { ok: true })
    } catch (e) {
      if (e instanceof GroupError) return json({ error: e.code }, e.status)
      if (/no such table/i.test(e?.message || '')) return json({ error: 'not_installed' }, 503)
      console.error(e)
      return json({ error: 'network' }, 500)
    }
  }
}
