import { isUuidPath, EXPIRED_PDF_PATH } from './pdfLink.js'
import { stepCategory } from './rsvpFunnel.js'
// Separate public Realtime connection. No changes to the content database.
// Only fixed codes leave the browser: never names, form values or full URLs.
export const ACTIVITY_LABELS = Object.freeze({
  mandalas:'מנדלות',coloring:'דפי צביעה','hebrew-letters':'אותיות בעברית','photo-props':'אביזרי צילום',
  mazes:'מבוכים',sudoku:'סודוקו','birthday-signs':'שלטי יום הולדת','abc-letters':'אותיות באנגלית',
  numbers:'תרגול מספרים',certificates:'תעודות',symmetry:'ציור סימטרי','name-tags':'תגי שם',
  'thank-you':'כרטיסי תודה','board-game':'לוח משחק','roots-project':'עבודת שורשים',
  'birthday-newspaper':'עיתון יום הולדת','birthday-checklist':'תכנון יום הולדת',
  'eretz-ir':'ארץ עיר','bingo-maker':'בינגו','word-search-maker':'תפזורות','crossword-maker':'תשבצים',
  'escape-rooms':'חדרי בריחה','experiment-maker':'מחולל ניסויים','birthday-famous':'מי נולד ביום שלי?',
  'trivia-quiz':'טריוויה',riddles:'חידות',dice:'קוביות','coin-flip':'הטלת מטבע',
  'countdown-timer':'טיימר',scoreboard:'לוח ניקוד','team-generator':'חלוקה לקבוצות',
  'random-picker':'הגרלה','truth-or-dare':'אמת או חובה','spin-the-bottle':'סובבו את הבקבוק',
  'drawing-prompt':'רעיונות לציור',joke:'בדיחות','scavenger-hunt-maker':'חפש את המטמון',
  'bring-list':'מי מביא מה','buga-town':'עיר BUGA','first-grade':'הכנה לכיתה א׳','quiz':'מבחן אמריקאי',
  'dot-to-dot':'חיבור נקודות','find-differences':'מצאו את ההבדלים','color-by-number':'צביעה לפי מספר',
  'word-tracing':'מילים מקווקוות','match-word':'התאמת תמונה למילה','complete-pattern':'המשך הרצף',
  'count-and-write':'ספירה וכתיבה','silhouette-match':'התאמת צלליות','cut-and-order':'גזירה וסידור',
  'hidden-object':'מציאת חפצים','mixed-activities':'דף פעילות משולב','missing-picture':'השלמת תמונה חסרה','odd-one-out':'מה יוצא דופן',
  game:'משחקים',worksheet:'דפי פעילות',tool:'כלי משחק',calculator:'מחשבון למסיבה',
  invitation:'הזמנות',greeting:'ברכות',printables:'דפים להדפסה',create:'יוצרים',classroom:'פעילויות לכיתה',birthday:'פעילויות ליום הולדת',
  'iq-test':'מבחן IQ','iq-quest':'מסע ה־IQ','motion-races':'מירוצי תנועה','personality-test':'מבחן אישיות',pro:'עוגה בוגה פרו',
  suppliers:'ספקים','emoji-studio':'אימוג׳י סטודיו',page:'עמודים באתר',
  'online-games':'משחקי אונליין','flying-cubes':'קוביות מעופפות','ball-sort':'מיון כדורים','merge-2048':'מכפילים עד 2048','block-puzzle':'מסיבת בלוקים','traffic-jam':'פקק תנועה',solitaire:'סוליטר',battleship:'צוללות',marathon:'מרתון משחקים','falling-blocks':'בלוקים נופלים','whack-a-mole':'הכה בחפרפרת','find-buga':'מצאו את בוגה','sliding-puzzle':'פאזל הזזה','word-guess':'ניחוש מילים — 5 אותיות',today:'אתגר היום','spider-solitaire':'סוליטר עכביש',minesweeper:'שולה מוקשים',memory:'משחק הזיכרון',snake:'נחש',
})
const ALIASES = {bingo:'bingo-maker','word-search':'word-search-maker','escape-room':'escape-rooms',quiz:'trivia-quiz',trivia:'trivia-quiz',timer:'countdown-timer',wheel:'random-picker','truth-or-buga':'truth-or-dare','scavenger-hunt':'scavenger-hunt-maker'}
export function activityForPath(path) {
  const parts = path.split('/').filter(Boolean), slug = parts.at(-1)
  if (['admin','account','auth','login','q'].includes(parts[0])) return null
  // The IQ area has its own names in the owner report (owner 16.12.2026: "why don't I see anyone in the IQ test?").
  if (parts[0] === 'iq-test') return parts[1] === 'quest' ? 'iq-quest' : parts[1] === 'motion' ? 'motion-races' : 'iq-test'
  if (Object.hasOwn(ALIASES, slug)) return ALIASES[slug]
  if (Object.hasOwn(ACTIVITY_LABELS, slug)) return slug
  if (parts[0] === 'en' && parts[1] === 'travel') return 'tool'
  if (parts[0] === 'travel') return 'tool'
  if (parts[0] === 'games') return 'game'
  if (parts[0] === 'online-games') return 'online-games'
  if (parts[0] === 'printables') return 'worksheet'
  if (parts[0] === 'tools') return 'tool'
  return null
}
export const ACTION_LABELS=Object.freeze({open:'פתחו',preview:'פתחו תצוגת הדפסה',print:'פתחו חלון הדפסה',create:'לחצו ליצירת פעילות',check:'לחצו לבדיקת תשובות',play:'לחצו להתחלת משחק',refresh:'ביקשו פעילות חדשה',download:'לחצו להורדה',use:'בחרו אפשרות',share:'שיתפו'})
export function validActivity(payload) {
  return !!(payload && typeof payload.action==='string' && Object.hasOwn(ACTION_LABELS,payload.action) && typeof payload.category === 'string' && Object.hasOwn(ACTIVITY_LABELS,payload.category))
}
export function buttonAction(label){
  if(/הדפס|הדפיס/.test(label))return null // beforeprint is the reliable event, not a preview click.
  if(/שתפ|שיתוף|וואטסאפ|whatsapp/i.test(label))return 'share'
  if(/בדק|בדיק/.test(label))return 'check'
  if(/התח|שחק/.test(label))return 'play'
  if(/הורד/.test(label))return 'download'
  if(/חדש|החליפ|הגרל|הגריל|סובב|הטל/.test(label))return 'refresh'
  if(/צרו|יציר|בנו/.test(label))return 'create'
  return 'use'
}
export function recentPresence(state,ownId,now=Date.now()){
  return Object.entries(state).flatMap(([key,entries])=>{
    const valid=entries.map(x=>x.activity).filter(x=>validActivity(x)&&Number.isFinite(x.at)&&x.at<=now+5000&&now-x.at<120000).sort((a,b)=>b.at-a.at)
    return valid.length?[{...valid[0],key,own:key===ownId}]:[]
  }).sort((a,b)=>b.at-a.at).slice(0,3)
}
export function presenceCount(state) { return Object.values(state).filter(entries => Array.isArray(entries) && entries.length > 0).length }
let connection = null, queued = null
const sent = new Map()
export function recordActivity(action,category) {
  const payload = {action,category}
  if (!validActivity(payload)) return
  if (isOwnerBrowser()) return
  if (!connection || !human) { queued = payload; return }
  const key = `${action}:${category}`
  if (Date.now() - (sent.get(key) || 0) < 15000 || Date.now()-(sent.get('*')||0)<2000) return
  sent.set(key,Date.now())
  sent.set('*',Date.now())
  void connection.track({online:true,activity:{...payload,at:Date.now()}}).catch(() => {})
}

// ---- Private owner analytics (see /admin/activity) ----
// Every page view and meaningful click is stored with: the page path (which game /
// printable / tool), device type, traffic source, and an anonymous id that the
// browser itself rotates every 24h (counts unique daily visitors, identifies no one).
// Never names, typed text, IP addresses or query strings. Best-effort only.
let dbQueue = [], visitorPromise = null
const REPEAT_ACTIONS = ['use', 'play', 'check', 'refresh', 'create']
const logged = new Map()
function cleanPath(path) {
  const p = String(path || '').toLowerCase().split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  // A shared-space URL is itself a read capability; never put it in activity logs.
  if (p.startsWith('/t/')) return '/shared-space'
  // ugabuga.co.il/<uuid> is a PDF blob link that lost its "blob:" prefix; count them as one page.
  if (isUuidPath(p)) return EXPIRED_PDF_PATH
  return /^\/[a-z0-9/_-]{0,119}$/.test(p) ? p : null
}
function deviceType() {
  try { return matchMedia('(pointer: coarse)').matches || innerWidth < 768 ? 'mobile' : 'desktop' } catch { return null }
}
export function classifySource(referrer, utm, host) {
  let ref = ''
  try { ref = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : '' } catch { ref = '' }
  if (ref && host && ref === host.replace(/^www\./, '')) return 'internal'
  if (String(utm || '').toLowerCase() === 'qr') return 'qr'
  const t = `${String(utm || '').toLowerCase()} ${ref}`
  if (!t.trim()) return 'direct'
  if (/classroom/.test(t)) return 'classroom'
  if (/mail\.|gmail|outlook|newsletter|email/.test(t)) return 'email'
  if (/whatsapp|wa\.me/.test(t)) return 'whatsapp'
  if (/facebook|fb\.|^fb\b/.test(t)) return 'facebook'
  if (/instagram/.test(t)) return 'instagram'
  if (/tiktok/.test(t)) return 'tiktok'
  if (/youtube|youtu\.be/.test(t)) return 'youtube'
  if (/google/.test(t)) return 'google'
  if (/bing/.test(t)) return 'bing'
  return 'other'
}
function trafficSource() {
  // Where this visit came from, decided once at landing and kept for the tab.
  try {
    const saved = sessionStorage.getItem('buga-src')
    if (saved) return saved
    const q = new URLSearchParams(location.search)
    // index.html moves the landing's utm_source out of the address bar into sessionStorage.
    let landingUtm = null
    try { landingUtm = sessionStorage.getItem('buga-landing-utm') } catch { /* ignore */ }
    const src = classifySource(document.referrer, q.get('utm_source') || landingUtm || (q.has('wa') ? 'whatsapp' : null), location.hostname)
    sessionStorage.setItem('buga-src', src)
    return src
  } catch { return null }
}
// A local build talks to the live database, so a test page left open would show up as a real visitor.
export const isLocalHost = host => /^(localhost|127(\.\d+){3}|\[::1\]|.+\.localhost)$/i.test(String(host || ''))
// The printed QR's short link (functions/p) counts scans on the server, where localStorage can't
// be read; this cookie lets it skip the owner's own phone too. It holds no id, just "1".
let ownerCookieSet = null
function markOwnerCookie(owner) {
  if (ownerCookieSet === owner || typeof document === 'undefined') return
  ownerCookieSet = owner
  try { document.cookie = owner ? 'buga-owner=1; path=/; max-age=31536000; SameSite=Lax; Secure' : 'buga-owner=; path=/; max-age=0; SameSite=Lax; Secure' } catch { /* ignore */ }
}
function isOwnerBrowser() {
  if (typeof location !== 'undefined' && isLocalHost(location.hostname)) return true
  // The owner's own browsing is left out of the stats (unless explicitly opted in). Once this
  // browser has been signed in as the owner it stays marked, so an expired sign-in doesn't
  // suddenly start counting the owner's own visits.
  try {
    if (localStorage.getItem('ugabuga-owner-auth')) localStorage.setItem('buga-owner-device', '1')
    const owner = localStorage.getItem('buga-owner-device') === '1' && localStorage.getItem('buga-track-self') !== '1'
    markOwnerCookie(owner)
    return owner
  } catch { return false }
}
const V2_ACTIONS = ['open','print','play','check','download','refresh','create','use','share']
let hasV3 = true, hasPages = true, hasChannel = true
// Plain fetch with keepalive (not the Supabase SDK): a share opens WhatsApp and a print opens
// the print dialog, and on phones the page can be put to sleep right away — keepalive lets the
// request finish anyway. It also means events don't wait for the SDK to load.
function rpc(fn, body) {
  return fetch(`${PARTY_URL}/rest/v1/rpc/${fn}`, { method: 'POST', keepalive: true, headers: { apikey: PARTY_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
}
function sendOne(args) {
  const v2 = () => { if (V2_ACTIONS.includes(args.p_action)) { const { p_seconds, p_channel, ...rest } = args; void p_seconds; void p_channel; return rpc('record_site_event_v2', rest) } }
  if (!hasV3) return void Promise.resolve(v2()).catch(() => {})
  // Until the share-channel migration runs, send the event without its channel.
  if (!hasChannel && 'p_channel' in args) { const { p_channel, ...rest } = args; void p_channel; return sendOne(rest) }
  const { p_pages, ...withoutPages } = args
  const send = hasPages && p_pages ? args : withoutPages
  void rpc('record_site_event_v3', send).then(res => {
    if (res.status !== 404) return
    if ('p_channel' in send) { hasChannel = false; return sendOne(send) }
    // Until the page-count migration runs, send the event without its sheet count.
    if (send.p_pages) { hasPages = false; return sendOne(withoutPages) }
    // Until the v3 migration runs, fall back so nothing is lost.
    hasV3 = false; return v2()
  }).catch(() => {})
}
// ---- Human check ----
// Crawlers and automated browsers run the page's JavaScript too, and used to show up as
// hundreds of "direct" visitors who stay a few seconds and touch nothing. The owner log now
// waits for a human sign — real input (mouse move, touch, key, wheel) — and automated
// browsers are never counted. Merely keeping the tab open is NOT a sign: crawlers sit on a
// page for 15+ seconds too. On phones every scroll starts with a touch, so readers still count.
// Events wait in the queue until then; a visit with no human sign is simply never sent.
// Link-preview fetchers (WhatsApp, Telegram, Facebook) don't run JavaScript, so they never get here;
// their names are NOT listed — a person opening a link inside WhatsApp's own browser must count.
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|facebookexternalhit|embedly|python|curl|wget|phantom|puppeteer|playwright|selenium/i
let human = false
const onHuman = new Set()
function automated() {
  try { return navigator.webdriver === true || BOT_UA.test(navigator.userAgent || '') } catch { return false }
}
function markHuman() {
  if (human || automated()) return
  human = true
  flushDb()
  for (const fn of onHuman) { try { fn() } catch { /* ignore */ } }
  onHuman.clear()
}
// Runs fn once the visitor shows a human sign (now, if they already have); never for automated browsers.
export function whenHuman(fn) {
  if (automated()) return
  if (human) fn(); else onHuman.add(fn)
}
function flushDb() {
  if (!human) return
  const items = dbQueue; dbQueue = []
  for (const args of items) sendOne(args)
}
// Only explicit successful PDF exports call this, never heuristic click analytics.
export function recordSuccessfulPdf(pathname) {
  if (isOwnerBrowser() || automated()) return
  whenHuman(() => {
    void import('./printCounts').then(async ({ publicDownloadPath, invalidatePrintCounts }) => {
      const path = publicDownloadPath(pathname)
      if (!path) return
      const res = await rpc('record_pdf_download', { p_path: path, p_request_id: crypto.randomUUID() })
      if (res.ok && await res.json() === true) invalidatePrintCounts()
    }).catch(() => {})
  })
}
function excluded(pathname) {
  const parts = String(pathname).split('/').filter(Boolean)
  return ['admin','account','auth','login','q'].includes(parts[0]) || isOwnerBrowser()
}
// A visit that arrived through a link shared from the site (utm_medium=share, kept by index.html).
function fromShare() { try { return sessionStorage.getItem('buga-landing-medium') === 'share' } catch { return false } }
const SHARE_CHANNELS = ['whatsapp', 'facebook', 'native', 'copy', 'email', 'native_done', 'classroom']
// `channel` (shares only): where the visitor chose to share — a click, not a confirmed post —
// or 'native_done' when the phone's share sheet reported the share was sent.
export function logEvent(action, pathname = location.pathname, pages = null, channel = null) {
  if (!Object.hasOwn(ACTION_LABELS, action)) return
  if (excluded(pathname)) return
  const path = cleanPath(pathname)
  const key = `${action}:${path}:${channel || ''}`
  // Double clicks are ignored; in-game clicks (a kid flipping memory cards) count once per
  // 30 seconds per page — "did they play" matters, not the click count — which also keeps an
  // active player under the server's per-visitor rate limit, so their next page view isn't dropped.
  if (Date.now() - (logged.get(key) || 0) < (REPEAT_ACTIONS.includes(action) ? 30000 : 3000)) return
  logged.set(key, Date.now())
  const category = activityForPath(path || '/') || 'page'
  visitorPromise ||= browserKey().catch(() => null)
  void visitorPromise.then(visitor => {
    reportVisitDay(visitor)
    const sheets = (action === 'print' || action === 'download') && Number.isInteger(pages) && pages > 0 ? Math.min(pages, 500) : null
    const ch = action === 'share' && SHARE_CHANNELS.includes(channel) ? channel : action === 'open' && fromShare() ? 'from_share' : null
    dbQueue.push({ p_category: category, p_action: action, p_path: path, p_device: deviceType(), p_source: trafficSource(), p_visitor: visitor, p_seconds: null, ...(sheets ? { p_pages: sheets } : {}), ...(ch ? { p_channel: ch } : {}) })
    if (dbQueue.length > 30) dbQueue = dbQueue.slice(-30)
    flushDb()
  })
}
// A click on a sponsored banner ("פרסומת"), for the owner's "לחיצות על באנרים" table. Stored as
// action 'use' with category 'sponsor:<id>' on the page where the banner was clicked — no link
// target, no personal data. Repeat clicks within 3 seconds count once.
export function sponsorCategory(id) {
  const clean = String(id || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 50)
  return clean ? `sponsor:${clean}` : null
}
// The corner pop-up was seen (ui/CornerCard). Sent only for real people: it waits for a human sign like every page view, and is never a click.
export const logCornerShow = (pathname = location.pathname) => logSponsorClick('pop-show', pathname, false)
export function logSponsorClick(id, pathname = location.pathname, clicked = true) {
  const category = sponsorCategory(id)
  if (!category || excluded(pathname)) return
  const path = cleanPath(pathname), key = `${category}:${path}`
  if (Date.now() - (logged.get(key) || 0) < 3000) return
  logged.set(key, Date.now())
  // A click is itself a human sign; rpc() uses keepalive, so the request survives the new tab opening.
  if (clicked) markHuman()
  visitorPromise ||= browserKey().catch(() => null)
  void visitorPromise.then(visitor => {
    dbQueue.push({ p_category: category, p_action: 'use', p_path: path, p_device: deviceType(), p_source: trafficSource(), p_visitor: visitor, p_seconds: null })
    if (dbQueue.length > 30) dbQueue = dbQueue.slice(-30)
    flushDb()
  })
}
// A guest clicking "make your own" in SiteInvite / the bring list, for counting how much the shared
// event links bring back. Stored as action 'use' with category 'invite-cta:<context>' on a fixed tool
// path (never the guest's /r/<code> link, which is a capability) — nothing personal, same daily anonymous id.
export function logInviteCta(context, toolPath) {
  const clean = String(context || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30)
  const path = cleanPath(toolPath)
  if (!clean || !path || excluded(path)) return
  const category = `invite-cta:${clean}`, key = `${category}:${path}`
  if (Date.now() - (logged.get(key) || 0) < 3000) return
  logged.set(key, Date.now())
  if (clicked) markHuman()
  visitorPromise ||= browserKey().catch(() => null)
  void visitorPromise.then(visitor => {
    dbQueue.push({ p_category: category, p_action: 'use', p_path: path, p_device: deviceType(), p_source: trafficSource(), p_visitor: visitor, p_seconds: null })
    if (dbQueue.length > 30) dbQueue = dbQueue.slice(-30)
    flushDb()
  })
}
// An RSVP funnel step (see utils/rsvpFunnel.js): action 'use', category 'rsvp-step:<step>' on the fixed
// path /rsvp (never the event's /r/<code> link). Guest count only as a bucket: nothing personal.
export function logRsvpStep(step, bucket = null) {
  const category = stepCategory(step, bucket)
  if (!category || excluded('/rsvp')) return
  if (Date.now() - (logged.get(category) || 0) < 3000) return
  logged.set(category, Date.now())
  if (clicked) markHuman()
  visitorPromise ||= browserKey().catch(() => null)
  void visitorPromise.then(visitor => {
    dbQueue.push({ p_category: category, p_action: 'use', p_path: '/rsvp', p_device: deviceType(), p_source: trafficSource(), p_visitor: visitor, p_seconds: null })
    if (dbQueue.length > 30) dbQueue = dbQueue.slice(-30)
    flushDb()
  })
}
// ---- Site signals: scroll reach, 404s, JS errors, search, next-step links, "האם זה עזר?" ----
// Stored in their own table (record_site_signal) with NO visitor id: only a clean path, a fixed
// code and the device type. Same rules as above: waits for the human check, never the owner's browser.
const SIGNAL_KINDS = ['scroll', 'notfound', 'jserror', 'search', 'nav', 'helpful']
// A path safe to log: lowercase, no query/hash, and any segment that looks like an id or token
// (a UUID, or a long hyphen-less mix of letters and digits) becomes "_id" — shared links are capabilities.
export function signalPath(raw) {
  const p = cleanPath(raw)
  if (!p) return null
  return p.split('/').map(s => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(s) || /^\d{8,}$/.test(s) || (s.length >= 12 && !/[-_]/.test(s) && /\d/.test(s) && /[a-z]/.test(s)) ? '_id' : s).join('/') || '/'
}
// The internal page a link leads to, or null for other sites, downloads and mailto/tel links.
export function internalTarget(href, origin) {
  try {
    const u = new URL(href, origin)
    if (!/^https?:$/.test(u.protocol) || u.origin !== origin) return null
    return signalPath(u.pathname)
  } catch { return null }
}
export function scrollable(viewport, total) { return viewport > 0 && total >= viewport * 1.3 }
export function scrollRatio(y, viewport, total) { return total > 0 ? Math.min(1, Math.max(0, (y + viewport) / total)) : 0 }
// Milestones (50 / 90 percent) newly passed; both are returned if the visitor jumps straight to the end.
export function newMilestones(ratio, done) { return [50, 90].filter(m => ratio * 100 >= m && !done.has(m)) }
export function searchBucket(count) {
  if (!Number.isInteger(count) || count < 0) return null
  return count === 0 ? 'r0' : count <= 5 ? 'r1_5' : 'r6p'
}
// The only search words that may leave the browser: 1-3 plain words of Hebrew/English letters, 2-30 chars
// (no digits, @, links or punctuation). The server repeats this and runs the content filter.
export function safeSearchTerm(raw) {
  const t = String(raw ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
  return t.length >= 2 && t.length <= 30 && /^[a-zא-ת]+( [a-zא-ת]+){0,2}$/.test(t) ? t : null
}
// Error class only, never the message. null = ignore (offline / aborted requests are not site bugs).
export function errorClass(err, message = '') {
  const text = `${err?.name || ''} ${err?.message || message || ''}`
  if (/dynamically imported module|importing a module script|ChunkLoad|Loading chunk|Loading CSS chunk/i.test(text)) return 'chunk'
  if (/failed to fetch|networkerror|load failed|network request failed|abort/i.test(text)) return null
  const name = String(err?.name || '')
  return name === 'TypeError' ? 'type' : name === 'ReferenceError' ? 'ref' : name === 'SyntaxError' ? 'syntax' : name === 'RangeError' ? 'range' : 'other'
}
let hasSignals = true
const signalSeen = new Map()
let errorsSent = 0
// Options: target (nav), value (see the migration), click (a tap is itself a human sign).
export function logSignal(kind, pathname = location.pathname, { target = null, value = null, click = false } = {}) {
  if (!hasSignals || !SIGNAL_KINDS.includes(kind) || excluded(pathname)) return
  const path = signalPath(pathname) || (kind === 'notfound' ? '/_invalid' : null)
  if (!path) return
  let to = null
  if (kind === 'nav') {
    if (!target || excluded(target)) return
    to = signalPath(target)
    if (!to || to === path) return
  }
  if (kind === 'jserror' && errorsSent >= 10) return // an error loop must not flood
  const key = `${kind}:${path}:${to || ''}:${value || ''}`
  if (Date.now() - (signalSeen.get(key) || 0) < 3000) return
  signalSeen.set(key, Date.now())
  if (kind === 'jserror') errorsSent++
  if (click) markHuman()
  whenHuman(() => {
    void rpc('record_site_signal', { p_kind: kind, p_path: path, p_target: to, p_value: value, p_device: deviceType() })
      .then(res => { if (res.status === 404) hasSignals = false }).catch(() => {})
  })
}
// A search that finished (the results were on screen): its size bucket, and — only for zero results
// and only when it passes safeSearchTerm — the words, in a table with no visitor id.
export function recordSearch(resultCount, term) {
  const bucket = searchBucket(resultCount)
  if (!bucket) return
  logSignal('search', '/search', { value: bucket })
  const word = bucket === 'r0' ? safeSearchTerm(term) : null
  if (!word || !hasSignals || isOwnerBrowser()) return
  const key = `miss:${word}`
  if (Date.now() - (signalSeen.get(key) || 0) < 60000) return
  signalSeen.set(key, Date.now())
  whenHuman(() => { void rpc('record_search_miss', { p_term: word }).catch(() => {}) })
}
// Reach of the current page: once per page view that a person saw a long page ('0'), and when they pass 50% and 90%.
export function watchScroll(pathname) {
  if (excluded(pathname)) return () => {}
  const done = new Set()
  let seen = false, timer = null
  const check = () => {
    const el = document.documentElement, viewport = window.innerHeight, total = el.scrollHeight
    if (!scrollable(viewport, total)) return
    if (!seen) { seen = true; logSignal('scroll', pathname, { value: '0' }) }
    for (const m of newMilestones(scrollRatio(window.scrollY || el.scrollTop || 0, viewport, total), done)) { done.add(m); logSignal('scroll', pathname, { value: String(m) }) }
  }
  const onScroll = () => { if (!timer) timer = setTimeout(() => { timer = null; check() }, 250) }
  const first = setTimeout(check, 2000), later = setTimeout(check, 6000) // lazy content settles
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => { clearTimeout(first); clearTimeout(later); clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
}

// The anonymous id lives for one calendar day (until local midnight), so "visitors today" counts
// each browser exactly once. It used to live 24 hours from the first visit, which split a person
// who came back the same day into two visitors and carried yesterday's id into today.
export function visitorIdValid(saved, now = Date.now()) {
  if (!saved || typeof saved.id !== 'string' || !(saved.expires > now)) return false
  const created = new Date(saved.created ?? saved.expires - 86400000), today = new Date(now)
  return created.toDateString() === today.toDateString()
}
async function browserKey() {
  const read = () => {
    const key = 'buga-live-browser', previous = JSON.parse(localStorage.getItem(key) || 'null')
    if (visitorIdValid(previous)) return previous.id
    const id = crypto.randomUUID(), midnight = new Date()
    midnight.setHours(24, 0, 0, 0)
    localStorage.setItem(key,JSON.stringify({id,created:Date.now(),expires:midnight.getTime()}))
    return id
  }
  try { return navigator.locks ? await navigator.locks.request('buga-live-browser', read) : read() }
  catch { return crypto.randomUUID() }
}

// ---- Returning visitors ----
// The browser counts on how many different days it has visited (a number, never an id across days)
// and reports it once for each daily id, so the owner sees "ביקור 3 באתר" next to today's visitor.
export function nextVisitDays(saved, visitor, now = Date.now()) {
  const day = new Date(now).toDateString()
  const n = Number.isInteger(saved?.n) && saved.n > 0 ? saved.n : 0
  if (saved?.day === day) return { day, n: Math.max(n, 1), sent: saved.sent }
  return { day, n: Math.min(n + 1, 10000), sent: null }
}
let visitDaySent = null
function reportVisitDay(visitor) {
  if (!visitor || visitDaySent === visitor) return
  visitDaySent = visitor
  whenHuman(() => {
    try {
      const key = 'buga-visit-days', next = nextVisitDays(JSON.parse(localStorage.getItem(key) || 'null'), visitor)
      if (next.sent === visitor) { localStorage.setItem(key, JSON.stringify(next)); return }
      localStorage.setItem(key, JSON.stringify({ ...next, sent: visitor }))
      void rpc('record_visit_day', { p_visitor: visitor, p_visit_no: next.n }).catch(() => {})
    } catch { /* ignore */ }
  })
}

// ---- Time on page ----
// Counts only time the tab is visible AND the visitor did something in the last
// 2 minutes (a tab left open overnight doesn't count). Sent when leaving the page,
// hiding the tab or closing it — with keepalive so it survives the page closing.
const PARTY_URL = import.meta.env?.VITE_PARTY_DB_URL || 'https://efhgyispuwxcplvzipcy.supabase.co', PARTY_KEY = import.meta.env?.VITE_PARTY_DB_KEY || 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7'
let timePath = null, timeSecs = 0, lastInput = Date.now(), visitorId = null
const TICK = 5
function sendTime(path, seconds) {
  const args = { p_category: activityForPath(path) || 'page', p_action: 'time', p_path: path, p_device: deviceType(), p_source: trafficSource(), p_visitor: visitorId, p_seconds: Math.round(seconds) }
  if (!hasV3 || !human) return
  try {
    void fetch(`${PARTY_URL}/rest/v1/rpc/record_site_event_v3`, { method: 'POST', keepalive: true, headers: { apikey: PARTY_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) }).catch(() => {})
  } catch { /* ignore */ }
}
function flushTime() {
  if (timePath && timeSecs >= 5) sendTime(timePath, timeSecs)
  timeSecs = 0
}
export function trackTime(pathname) {
  flushTime()
  timePath = excluded(pathname) ? null : cleanPath(pathname)
  lastInput = Date.now()
  visitorPromise ||= browserKey().catch(() => null)
  void visitorPromise.then(v => { visitorId = v })
}
function startTimeTracking() {
  // scroll counts as activity but not as a human sign (scripts scroll pages too)
  const onInput = e => { if (e.isTrusted === false) return; lastInput = Date.now(); if (e.type !== 'scroll') markHuman() }
  const tick = () => {
    if (document.visibilityState !== 'visible') return
    if (human && timePath && Date.now() - lastInput < 120000) timeSecs += TICK
  }
  const onHide = () => { if (document.visibilityState === 'hidden') flushTime() }
  // Someone who reached the page by scanning a printed QR code is a person holding paper —
  // count the scan right away, even if they leave before touching the screen.
  try { if (trafficSource() === 'qr') markHuman() } catch { /* ignore */ }
  const iv = setInterval(tick, TICK * 1000)
  const opts = { passive: true, capture: true }
  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel', 'input']) window.addEventListener(ev, onInput, opts)
  document.addEventListener('visibilitychange', onHide)
  window.addEventListener('pagehide', flushTime)
  return () => {
    flushTime(); clearInterval(iv)
    for (const ev of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel', 'input']) window.removeEventListener(ev, onInput, opts)
    document.removeEventListener('visibilitychange', onHide)
    window.removeEventListener('pagehide', flushTime)
  }
}

export function connectActivity(onChange) {
  let stopped=false,client,channel,expiry,ownId
  const state={count:null,events:[]}
  const publish=()=>{if(!stopped)onChange({...state})}
  const sync=()=>{if(!channel||!connection)return;const presence=channel.presenceState();state.count=presenceCount(presence);state.events=recentPresence(presence,ownId);publish()}
  async function start(){
    try {
      const [{createClient},id]=await Promise.all([import('@supabase/supabase-js'),browserKey()])
      if(stopped)return
      ownId=id
      client=createClient(PARTY_URL,PARTY_KEY,{auth:{storageKey:'ugabuga-public-presence',persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
      flushDb()
      const production=['ugabuga.co.il','www.ugabuga.co.il'].includes(location.hostname)
      channel=client.channel(production?'buga-public-live-v1':'buga-preview-live-v1',{config:{presence:{key:id},broadcast:{self:false,ack:true}}})
      channel.on('presence',{event:'sync'},sync).subscribe(async status=>{
          if(stopped)return
          if(status==='SUBSCRIBED'){
            connection=channel
            // Only a person (see the human check above) counts as "on the site now" — crawlers
            // and the owner's own browser used to inflate the live count.
            if(isOwnerBrowser())return
            const join=async()=>{
              if(stopped||connection!==channel)return
              await channel.track({online:true}).catch(()=>{})
              if(queued){const pending=queued;queued=null;recordActivity(pending.action,pending.category)}
            }
            if(human)await join(); else onHuman.add(()=>void join())
          } else {
            if(connection===channel)connection=null
            state.count=null;state.events=[];publish()
          }
        })
    } catch {state.count=null;publish()}
  }
  const onPrint=()=>{recordActivity('print',activityForPath(location.pathname));logEvent('print')}
  // Next steps: a click on an internal link inside the page content (not the back link, not downloads).
  // Runs in the CAPTURE phase: React Router changes location.pathname inside its own click handler, so a
  // bubbling listener saw the new page as the source and every client-side link was dropped (path === target).
  const onLinkClick=event=>{
    const link=event.isTrusted&&event.target instanceof Element?event.target.closest('a[href]'):null
    if(link&&link.closest('main')&&!link.closest('[data-back-link]')&&!link.hasAttribute('download')){
      const to=internalTarget(link.href,location.origin)
      if(to)logSignal('nav',location.pathname,{target:to,click:true})
    }
  }
  const onClick=event=>{
    const button=event.target instanceof Element?event.target.closest('button'):null
    if(!event.isTrusted||!button||button.disabled||!button.closest('main')||button.closest('form'))return
    const action=buttonAction(button.textContent||'')
    // shares are logged where they actually open (utils/share.js), with their channel — not from the button label
    if(action){recordActivity(action,activityForPath(location.pathname));if(action!=='share')logEvent(action)}
  }
  // Uncaught errors, counted per page by class only (never the message). Other sites' scripts and extensions are ignored.
  const onError=e=>{
    if(e.target&&e.target!==window)return
    if(e.filename&&!e.filename.startsWith(location.origin))return
    const value=errorClass(e.error,e.message)
    if(value)logSignal('jserror',location.pathname,{value})
  }
  const onRejection=e=>{const value=errorClass(e.reason);if(value)logSignal('jserror',location.pathname,{value})}
  window.addEventListener('error',onError)
  window.addEventListener('unhandledrejection',onRejection)
  window.addEventListener('beforeprint',onPrint)
  document.addEventListener('click',onLinkClick,true)
  document.addEventListener('click',onClick)
  expiry=setInterval(sync,15000)
  const stopTime=startTimeTracking()
  void start()
  return ()=>{stopped=true;stopTime();clearInterval(expiry);window.removeEventListener('beforeprint',onPrint);window.removeEventListener('error',onError);window.removeEventListener('unhandledrejection',onRejection);document.removeEventListener('click',onLinkClick,true);document.removeEventListener('click',onClick);if(connection===channel)connection=null;if(client&&channel)void client.removeChannel(channel).catch(()=>{})}
}
