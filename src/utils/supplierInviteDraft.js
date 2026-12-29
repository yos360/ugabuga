import { SUPPLIER_CATEGORIES, SUPPLIER_AREAS } from '../data/supplierOptions.js'

// A convenience prefill, NOT a verified identity, invitation token or reservation.
// Only public business basics are allowed. Never add contacts, photos or credentials here.
export const INVITE_DRAFT_KEY = 'ugabuga-supplier-prefill-v1'
export const INVITE_DRAFT_TTL = 24 * 60 * 60 * 1000
const marker = 'supplier-draft'
const fields = ['name', 'category', 'area']
const validCategories = new Set(SUPPLIER_CATEGORIES.map(([id]) => id))
const validAreas = new Set(SUPPLIER_AREAS)

export function validatedSupplierDraft(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== fields.length || !fields.every(k => Object.hasOwn(value, k) && typeof value[k] === 'string')) return null
  const name = value.name.trim().normalize('NFC')
  // No contact details, URLs or HTML. Common Hebrew/English business names only.
  if (name.length < 2 || name.length > 60 ||
      !/^[\p{L}\p{M}\p{N} .,'״׳"()&+\-–—]+$/u.test(name) ||
      !/\p{L}/u.test(name) || /\d{8,}/.test(name.replace(/[ .()+-]/g, '')) ||
      /(?:^|\s)(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\s|$)/i.test(name)) return null
  if (!validCategories.has(value.category) || !validAreas.has(value.area)) return null
  return { name, category: value.category, area: value.area }
}

export function supplierDraftFragment(value) {
  const draft = validatedSupplierDraft(value)
  return draft ? '#' + new URLSearchParams({ [marker]: '1', ...draft }).toString() : ''
}
export function isDraftFragment(hash) { return typeof hash === 'string' && hash.startsWith('#' + marker + '=') }
export function parseSupplierDraft(hash) {
  if (!isDraftFragment(hash) || hash.length > 1200) return null
  const params = new URLSearchParams(hash.slice(1))
  if (params.get(marker) !== '1' || [...params.keys()].length !== fields.length + 1 ||
      !fields.every(k => params.getAll(k).length === 1)) return null
  return validatedSupplierDraft(Object.fromEntries(fields.map(k => [k, params.get(k)])))
}

export function clearSupplierDraft(storage) {
  try { storage?.removeItem(INVITE_DRAFT_KEY) } catch { /* unavailable storage */ }
}
export function readSupplierDraft(storage, now = Date.now()) {
  try {
    const entry = JSON.parse(storage?.getItem(INVITE_DRAFT_KEY) || 'null')
    const draft = validatedSupplierDraft(entry?.draft)
    const age = now - entry?.storedAt
    if (draft && typeof entry?.storedAt === 'number' && Number.isFinite(age) && age >= 0 && age < INVITE_DRAFT_TTL) return draft
  } catch { /* malformed/unavailable storage */ }
  clearSupplierDraft(storage)
  return null
}
export function captureSupplierDraft({ hash, storage, cleanFragment, now = Date.now() }) {
  if (!isDraftFragment(hash)) return readSupplierDraft(storage, now)
  // A fresh link replaces an older draft, including if the fresh one is invalid.
  clearSupplierDraft(storage)
  const draft = parseSupplierDraft(hash)
  if (draft) {
    try { storage?.setItem(INVITE_DRAFT_KEY, JSON.stringify({ draft, storedAt: now })) } catch { /* still usable until reload */ }
  }
  // Auth callbacks (#access_token etc.) never match the invitation marker.
  try { cleanFragment?.() } catch { /* same draft is still usable */ }
  return draft
}
export function draftStorage() {
  try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}
export function canSaveSupplierEditor({ canSave, busy, requiresDraftConsent, consentAccepted }) {
  return Boolean(canSave && !busy && (!requiresDraftConsent || consentAccepted))
}

// A fresh invitation opened in an already-mounted supplier account is only staged.
// Never mutate the saved draft or consent until the recipient explicitly accepts the replacement.
export function stageSupplierDraft({ hash, cleanFragment }) {
  if (!isDraftFragment(hash)) return null
  const draft = parseSupplierDraft(hash)
  try { cleanFragment?.() } catch { /* invalid or valid fragment remains visible, not persisted */ }
  return draft
}

export function pauseSupplierAnalytics(browser) {
  const flag = 'ga-disable-G-5XK1W5R504', previous = browser[flag]
  browser[flag] = true
  return () => {
    if (previous === undefined) delete browser[flag]
    else browser[flag] = previous
  }
}
