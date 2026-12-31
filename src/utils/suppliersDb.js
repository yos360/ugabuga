import { createClient } from '@supabase/supabase-js'
import { ownerSupabase } from './ownerAuth'
import { whenHuman } from './liveActivity'

// Suppliers live in the site's own Supabase project (same as party lists / owner auth).
const URL = import.meta.env.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = import.meta.env.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
// Local test builds only: fake signed-in users (never set in production).
const TEST_SUPPLIER = import.meta.env.VITE_TEST_SUPPLIER_CLAIMS || ''
const TEST_OWNER = import.meta.env.VITE_TEST_OWNER_CLAIMS || ''

const keyOnly = {
  fetch(input, init) {
    const headers = new Headers(init?.headers)
    if (headers.get('Authorization') === `Bearer ${KEY}`) headers.delete('Authorization')
    headers.set('apikey', KEY)
    return fetch(input, { ...init, headers })
  },
}
const publicDb = createClient(URL, KEY, { global: keyOnly, auth: { storageKey: 'ugabuga-suppliers-public', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })

// A supplier's own sign-in (Google or email link), kept apart from the owner's session.
export const supplierAuth = createClient(URL, KEY, {
  global: TEST_SUPPLIER ? { headers: { 'x-test-claims': TEST_SUPPLIER } } : keyOnly,
  auth: { storageKey: 'ugabuga-supplier-auth', flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})
const ownerDb = TEST_OWNER ? createClient(URL, KEY, { global: { headers: { 'x-test-claims': TEST_OWNER } }, auth: { persistSession: false } }) : ownerSupabase

const ERRORS = {
  claim_not_authenticated: 'יש להתחבר בחשבון עם מייל מאומת לפני קבלת הכרטיס.',
  claim_not_allowed: 'אין הרשאה לפעולה הזו.',
  claim_bad_email: 'יש להזין כתובת מייל עסקית תקינה.',
  claim_unavailable: 'ההזמנה אינה זמינה לחשבון הזה, או שכבר נוצלה, בוטלה או פג תוקפה.',
  claim_consent_required: 'יש לאשר את קבלת הכרטיס.',
  claim_review_stale: 'פרטי הכרטיס השתנו. פתחו שוב את קישור ההזמנה ובדקו את הגרסה המעודכנת.',
  already_has_card: 'כבר יש לך כרטיס — אפשר לערוך אותו כאן.',
  name_required: 'חסר שם העסק.',
  bad_slug: 'כתובת הדף יכולה להכיל רק אותיות באנגלית, מספרים ומקף (3–40 תווים).',
  slug_taken: 'הכתובת הזו כבר תפוסה. נסו אחרת.',
  not_allowed: 'אין הרשאה לפעולה הזו.',
  not_signed_in: 'צריך להתחבר קודם.',
  trial_terms_required: 'יש לאשר את תנאי הניסיון.',
  trial_wait_approval: 'אפשר להתחיל את הניסיון לאחר אישור הכרטיס.',
  trial_used: 'תקופת הניסיון כבר נוצלה. אפשר לבחור מסלול המשך.',
  basic_terms_required: 'כדי לפתוח כרטיס, יש לאשר את תנאי המסלול.',
  review_stale: 'הכרטיס השתנה מאז שפתחתם אותו. רעננו ובדקו את הגרסה העדכנית לפני אישור.',
  manual_reference_required: 'יש להזין מזהה אסמכתה תקין, ללא פרטים אישיים.',
  manual_reference_used: 'אסמכתה זו כבר שויכה לתשלום אחר.',
  social_consent_required: 'יש לבחור ערוץ פרסום ולאשר את ההסכמה.',
  social_card_not_approved: 'אפשר לבקש פרסום לאחר אישור הכרטיס.',
  social_open_request: 'כבר קיימת בקשה בטיפול.',
  social_premium_required: 'פרסום חוזר מוצע לספקי פרימיום פעילים.',
  social_caption_length: 'יש להזין טקסט קצר באורך 10–600 תווים.',
  social_media_not_on_card: 'בחרו חומר מתוך הכרטיס המאושר.',
  social_bad_link: 'יש להזין קישור ישיר תקין לפרסום.',
  content_adult_required: 'יש לאשר שהכותב בן 18 ומעלה.',
  content_invalid: 'טקסט באורך 10–1200 תווים, ללא קוד או HTML.',
  content_private_info: 'אין להזין מייל, מספר טלפון או קישור.',
  content_premium_required: 'הדף עדיין אינו זמין לפרסום.',
  content_review_exists: 'כבר שלחת ביקורת לספק זה.',
  content_rate_limit: 'הגעת למגבלת ההגשות ליממה.',
}
const run = res => {
  if (res.error) {
    const code = Object.keys(ERRORS).find(k => (res.error.message || '').includes(k))
    throw Object.assign(new Error(ERRORS[code] || 'משהו השתבש בחיבור. נסו שוב בעוד רגע.'), { code: code || 'network' })
  }
  return res.data
}

export const suppliersDb = {
  list: () => publicDb.rpc('suppliers_public_list').then(run),
  trialOffer: () => publicDb.rpc('supplier_trial_offer').then(run),
  socialOffer: () => publicDb.rpc('supplier_social_offer').then(run),
  contentOffer: () => publicDb.rpc('supplier_content_offer').then(run),
  contentPublic: id => publicDb.rpc('supplier_content_public', { p_supplier: id }).then(run),
  get: slug => publicDb.rpc('supplier_public_get', { p_slug: slug }).then(run),
  track: (id, kind) => {
    if (isOwnerBrowser()) return
    whenHuman(() => void visitorId().then(v => publicDb.rpc('supplier_track', { p_id: id, p_kind: kind, p_visitor: v })).catch(() => {}))
  },
  // What visitors searched in the suppliers area (owner-only report). Free text only, no ids.
  // Only real people: crawlers open every category page in a row and filled the report with "no supplier found".
  logSearch: ({ query = '', type = null, area = null, results = null }) => {
    if (isOwnerBrowser()) return
    const path = (location.pathname.toLowerCase().replace(/\/+$/, '') || '/')
    whenHuman(() => void visitorId().then(v => publicDb.rpc('record_supplier_search', {
      p_query: String(query).trim().slice(0, 60) || null, p_type: type || null, p_area: area || null,
      p_results: Number.isInteger(results) ? results : null, p_path: /^\/[a-z0-9/_-]{0,119}$/.test(path) ? path : null, p_visitor: v,
    })).catch(() => {}))
  },
  // Public totals (visitors today, visits in 30 days…) — see 202610100001_public_traffic_and_supplier_searches.sql
  traffic: () => fetch('/api/counts?fn=public_site_traffic').then(r => { if (!r.ok) throw new Error('traffic_unavailable'); return r.json() }),
  // Founding-supplier places taken out of 50 — see 20261126200000_founding_program.sql
  founding: () => publicDb.rpc('founding_suppliers_status').then(run),
  claimPreview: token => supplierAuth.rpc('supplier_claim_preview', { p_token: token }).then(run),
  claimRedeem: (token, revision, accept) => supplierAuth.rpc('supplier_claim_redeem', { p_token: token, p_revision: revision, p_accept: accept }).then(run),
  claimCreate: (id, email) => ownerDb.rpc('supplier_claim_create', { p_supplier: id, p_email: email }).then(run),
  claimStatus: id => ownerDb.rpc('supplier_claim_status', { p_supplier: id }).then(run),
  claimRevoke: (id, invite) => ownerDb.rpc('supplier_claim_revoke', { p_supplier: id, p_invite: invite }).then(run),
  // signed-in supplier
  mine: () => supplierAuth.rpc('supplier_mine').then(run),
  save: p => supplierAuth.rpc('supplier_save', { p }).then(run),
  requestPage: id => supplierAuth.rpc('supplier_request_page', { p_id: id }).then(run),
  startTrial: id => supplierAuth.rpc('supplier_start_trial', { p_id: id, p_accept_version: 'premium-trial-v2' }).then(run),
  requestBasic: id => supplierAuth.rpc('supplier_request_basic',{p_id:id}).then(run),
  basicSummary: id => supplierAuth.rpc('supplier_basic_summary',{p_id:id}).then(run),
  socialMine: id => supplierAuth.rpc('supplier_social_mine', { p_supplier: id }).then(run),
  socialSubmit: (id, data) => supplierAuth.rpc('supplier_social_submit', { p_supplier: id, p_caption: data.caption, p_media: data.media || null, p_instagram: data.instagram, p_tiktok: data.tiktok, p_consent_version: 'social-2026-12-v1' }).then(run),
  socialWithdraw: id => supplierAuth.rpc('supplier_social_withdraw', { p_id: id }).then(run),
  contentMine: id => supplierAuth.rpc('supplier_content_mine', { p_supplier: id }).then(run),
  premiumStats: (id,days) => supplierAuth.rpc('supplier_premium_stats',{p_id:id,p_days:days}).then(run),
  trialSummary: id => supplierAuth.rpc('supplier_trial_summary',{p_id:id}).then(run),
  contentSubmit: (id, {kind,body,rating=null,parent=null,adult}) => supplierAuth.rpc('supplier_content_submit', { p_supplier: id,p_kind: kind,p_body:body,p_rating:rating,p_parent:parent,p_adult:adult }).then(run),
  contentWithdraw: id => supplierAuth.rpc('supplier_content_withdraw', {p_id:id}).then(run),
  // owner
  adminList: () => ownerDb.rpc('supplier_admin_list').then(run),
  preserveBasic: id => ownerDb.rpc('supplier_admin_preserve_basic',{p_id:id}).then(run),
  adminSetStatus: (id,status,revision) => ownerDb.rpc('supplier_admin_set_status',{p_id:id,p_status:status,p_revision:revision}).then(run),
  grantAccess: (id,plan,reference) => ownerDb.rpc('supplier_admin_grant_access',{p_id:id,p_plan:plan,p_reference:reference}).then(run),
  socialAdminList: () => ownerDb.rpc('supplier_social_admin_list').then(run),
  contentAdminList: () => ownerDb.rpc('supplier_content_admin_list').then(run),
  contentDecide: (id,status) => ownerDb.rpc('supplier_content_admin_decide',{p_id:id,p_status:status}).then(run),
  socialDecide: (id, decision) => ownerDb.rpc('supplier_social_admin_decide', { p_id: id, p_decision: decision }).then(run),
  socialRecordLink: (id, platform, url) => ownerDb.rpc('supplier_social_record_link', { p_id: id, p_platform: platform, p_url: url }).then(run),
  adminSave: p => ownerDb.rpc('supplier_save', { p }).then(run),
  adminSearches: (from, to) => ownerDb.rpc('owner_supplier_searches', { p_from: from, p_to: to }).then(run),
  adminDelete: id => ownerDb.rpc('supplier_admin_delete', { p_id: id }).then(run),
}

export async function currentSupplierUser() {
  if (TEST_SUPPLIER) return JSON.parse(TEST_SUPPLIER)
  const { data } = await supplierAuth.auth.getSession()
  return data.session?.user || null
}
// Is Google sign-in switched on in Supabase? (Hide the button until it is.)
export const googleEnabled = () => fetch(`${URL}/auth/v1/settings`, { headers: { apikey: KEY } }).then(r => r.json()).then(j => Boolean(j?.external?.google)).catch(() => false)
export const signInWithGoogle = () => supplierAuth.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/suppliers/me` } })
export const signInWithEmail = email => supplierAuth.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/suppliers/me` } })
export const signInToSupplierContent = (email,slug) => { if (!/^[a-z0-9-]{3,40}$/.test(slug)) throw new Error('כתובת דף אינה תקינה.'); return supplierAuth.auth.signInWithOtp({email,options:{emailRedirectTo:`${location.origin}/suppliers/${slug}`}}) }
export const signOutSupplier = () => supplierAuth.auth.signOut({ scope: 'local' })

// Images: shrunk in the browser to WebP (max 1600px) before upload.
async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((ok, fail) => canvas.toBlob(b => b ? ok(b) : fail(new Error('image')), 'image/webp', 0.85))
}
export async function uploadImage(file, { asOwner = false, max } = {}) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('אפשר להעלות רק תמונות JPG, PNG או WebP.')
  const blob = await shrink(file, max)
  const client = asOwner ? ownerDb : supplierAuth
  let folder = 'owner'
  if (!asOwner) { const user = await currentSupplierUser(); if (!user) throw new Error('צריך להתחבר קודם.'); folder = user.id || user.sub }
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`
  const { error } = await client.storage.from('supplier-media').upload(path, blob, { contentType: 'image/webp', upsert: false })
  if (error) throw new Error('ההעלאה נכשלה. נסו תמונה אחרת או נסו שוב.')
  return client.storage.from('supplier-media').getPublicUrl(path).data.publicUrl
}

// Helpers
export const waLink = (number, text = 'היי! הגעתי אליך דרך עוגה בוגה 🎂') => {
  const d = String(number || '').replace(/\D/g, '')
  const intl = d.startsWith('0') ? `972${d.slice(1)}` : d
  return intl ? `https://wa.me/${intl}?text=${encodeURIComponent(text)}` : null
}
export const telLink = number => number ? `tel:${String(number).replace(/[^\d+]/g, '')}` : null
function isOwnerBrowser() { try { return !!localStorage.getItem('ugabuga-owner-auth') } catch { return false } }
function visitorId() {
  try {
    const saved = JSON.parse(localStorage.getItem('buga-live-browser') || 'null')
    if (saved?.id && saved.expires > Date.now()) return Promise.resolve(saved.id)
  } catch { /* ignore */ }
  return Promise.resolve(null)
}
export const OWNER_WHATSAPP = '0507772930'
