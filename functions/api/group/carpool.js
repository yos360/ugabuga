// POST /api/group/carpool — בוגה טרמפ, the free carpool schedule (owner, 22.12.2026; page /tools/hasaot). Copied from thinkabara's CapyPool.
// One family makes the schedule; the others open one link, say which family they are and take, drop or swap drives.
// Child safety: first names only, and no addresses, phone numbers, emails, photos or places on a map. Phone numbers, links
// and street addresses are refused in every text. The schedule is deleted by itself after its last day (lib/group.js expiryFor).
import { handler, fail, clean, guard, isDate, intIn, expiryFor, rateLimit, sweep, randomId, loadItem, requireOwner, isOwner, createItem, saveItem, deleteItem, deviceHash } from './_group.js'
import { TYPES, MAX_FAMILIES, MAX_WEEKS, MAX_KIDS, addDays, assign, canDrive, dateOf, drivesOf, kidName, looksLikeAddress } from '../../../src/tools/tramp/plan.js'

// The tables of thinkabara's migrations/0010_group.sql; made here on the first carpool, because this site's D1 has no migrations.
const TABLES = ["CREATE TABLE IF NOT EXISTS grp_items (id TEXT PRIMARY KEY, kind TEXT NOT NULL, owner TEXT NOT NULL, cohosts TEXT, pin TEXT, pin_fails INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, updated INTEGER NOT NULL, expires INTEGER NOT NULL)",
  'CREATE INDEX IF NOT EXISTS grp_items_expires ON grp_items(expires)',
  'CREATE TABLE IF NOT EXISTS grp_entries (id TEXT PRIMARY KEY, item TEXT NOT NULL, device TEXT, data TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS grp_entries_item ON grp_entries(item)',
  'CREATE TABLE IF NOT EXISTS grp_rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)']
const KIND = 'carpool'
const time = t => (/^([01]\d|2[0-3]):[0-5]\d$/.test(t || '') ? t : '')
const safe = (...texts) => { guard(...texts); if (texts.some(looksLikeAddress)) fail('no_address') }

export function sheetFrom(p = {}, old = null) {
  const prev = new Map((old?.fams || []).map(f => [f.id, f]))
  const fams = (Array.isArray(p.fams) ? p.fams : []).slice(0, MAX_FAMILIES).map(f => {
    const id = typeof f?.id === 'string' && /^[a-z0-9]{4,12}$/.test(f.id) ? f.id : randomId(6)
    return { id, name: clean(f?.name, 30), kids: (Array.isArray(f?.kids) ? f.kids : []).map(kidName).filter(Boolean).slice(0, MAX_KIDS), seats: intIn(f?.seats, 0, 12, 4),
      cant: [...new Set((Array.isArray(f?.cant) ? f.cant : []).filter(x => /^[0-6][tb]$/.test(x)))], ...(f?.drives === false ? { drives: false } : {}), ...(prev.get(id)?.devs ? { devs: prev.get(id).devs } : {}) }
  }).filter((f, i, a) => f.name && a.findIndex(x => x.id === f.id) === i)
  const sh = { type: TYPES[p.type] ? p.type : 'other', title: clean(p.title, 60), place: clean(p.place, 60), note: clean(p.note, 300, true), start: p.start, end: p.end,
    days: [...new Set((Array.isArray(p.days) ? p.days : []).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort(), to: time(p.to), back: time(p.back), same: Boolean(p.same),
    off: [...new Set((Array.isArray(p.off) ? p.off : []).filter(isDate))].slice(0, 120), fams, d: old?.d || {}, out: old?.out || {}, notes: old?.notes || {}, swaps: old?.swaps || [] }
  if (!sh.title) fail('title_required')
  if (!isDate(sh.start) || !isDate(sh.end) || sh.end < sh.start || sh.end > addDays(sh.start, MAX_WEEKS * 7)) fail('bad_dates')
  if (!sh.days.length || (!sh.to && !sh.back) || !drivesOf(sh).length) fail('no_days')
  if (fams.length < 2) fail('two_families')
  safe(sh.title, sh.place, sh.note, ...fams.map(f => f.name), ...fams.flatMap(f => f.kids))
  return sh
}
// After an edit: nothing may point at a drive or a family that is gone.
function tidy(sh) {
  const keys = new Set(drivesOf(sh)), ids = new Set(sh.fams.map(f => f.id))
  for (const k of Object.keys(sh.out)) { sh.out[k] = sh.out[k].filter(id => ids.has(id)); if (!keys.has(k) || !sh.out[k].length) delete sh.out[k] }
  for (const k of Object.keys(sh.notes)) if (!keys.has(k)) delete sh.notes[k]
  sh.swaps = sh.swaps.filter(s => keys.has(s.a) && keys.has(s.b) && sh.d[s.a] === s.from && sh.d[s.b] === s.to)
}
function view(id, sh, dev, owner) {
  const me = dev ? sh.fams.find(f => f.devs?.includes(dev))?.id || null : null
  return { code: id, owner, me, ...sh, fams: sh.fams.map(({ devs, ...f }) => ({ ...f, joined: Boolean(devs?.length) })) }
}
async function mutate(env, code, fn) {
  for (let i = 0; i < 4; i++) {
    const item = await loadItem(env, code, KIND)
    await fn(item.data, item)
    if (await saveItem(env, item, item.data, { ver: item.ver, expires: item.expires })) return item
  }
  fail('busy', 409)
}
// Who is asking: the family this device belongs to. The organizer may act for any family (body.fam).
async function actor(sh, item, body, dev) {
  const owner = await isOwner(item, body.owner)
  if (owner && body.fam && sh.fams.some(f => f.id === body.fam)) return body.fam
  const f = dev && sh.fams.find(x => x.devs?.includes(dev))
  if (!f) fail('pick_family', 403)
  return f.id
}
const driveKey = (sh, k) => { if (typeof k !== 'string' || !drivesOf(sh).includes(k)) fail('not_found', 404); return k }
const act = fn => async ({ body, env, request }) => {
  await rateLimit(env, request, 'carpool-act', 120, 600)
  const dev = await deviceHash(body.device)
  const item = await mutate(env, body.code, async (sh, it) => { await fn({ sh, item: it, body, dev, fam: () => actor(sh, it, body, dev) }); tidy(sh) })
  return { sheet: view(item.id, item.data, dev, await isOwner(item, body.owner)) }
}

export const onRequestPost = handler({
  async create({ body, env, request }) {
    for (const sql of TABLES) await env.DB.prepare(sql).run()
    await rateLimit(env, request, 'carpool-create', 15, 3600)
    const sh = sheetFrom(body.sheet)
    sh.d = assign(sh)
    const mine = await deviceHash(body.device)
    if (mine) sh.fams[0].devs = [mine] // the first family is the organizer's
    const id = await createItem(env, KIND, body.owner, sh, expiryFor(sh.end))
    await sweep(env)
    return { code: id }
  },
  async get({ body, env }) {
    const item = await loadItem(env, body.code, KIND)
    return { sheet: view(item.id, item.data, await deviceHash(body.device), await isOwner(item, body.owner)) }
  },
  // "We are the Garcia family": remembered for this phone (up to 6 phones per family). fam: null = none of them.
  me: act(async ({ sh, body, dev }) => {
    if (!dev) fail('bad_token')
    if (body.fam && !sh.fams.some(f => f.id === body.fam)) fail('not_found', 404)
    for (const f of sh.fams) if (f.devs) { f.devs = f.devs.filter(d => d !== dev); if (!f.devs.length) delete f.devs }
    const f = sh.fams.find(x => x.id === body.fam)
    if (f) f.devs = [...(f.devs || []), dev].slice(-6)
  }),
  // Take an open drive. Two parents tapping together: only the first gets it.
  take: act(async ({ sh, body, fam }) => {
    const id = await fam(), k = driveKey(sh, body.key)
    if (sh.d[k] && sh.d[k] !== id) fail('slot_full', 409)
    sh.d[k] = id
  }),
  // "I can't drive": the drive turns open for everyone.
  drop: act(async ({ sh, body, fam }) => {
    const id = await fam(), k = driveKey(sh, body.key)
    if (sh.d[k] !== id) fail('not_yours', 403)
    sh.d[k] = ''
    delete sh.notes[k]
  }),
  // Offer a swap: my drive a for your drive b. The other family answers.
  swap: act(async ({ sh, body, fam }) => {
    const id = await fam(), a = driveKey(sh, body.key), b = driveKey(sh, body.other)
    if (sh.d[a] !== id) fail('not_yours', 403)
    const to = sh.d[b]
    if (!to || to === id) fail('not_found', 404)
    sh.swaps = [...sh.swaps.filter(s => !(s.a === a && s.from === id)), { id: randomId(6), a, b, from: id, to }].slice(-40)
  }),
  answer: act(async ({ sh, body, fam }) => {
    const id = await fam(), s = sh.swaps.find(x => x.id === body.swap)
    if (!s) fail('not_found', 404)
    if (s.to !== id && s.from !== id) fail('not_yours', 403)
    if (body.yes) {
      if (s.to !== id) fail('not_yours', 403)
      sh.d[s.a] = s.to; sh.d[s.b] = s.from
      delete sh.notes[s.a]; delete sh.notes[s.b]
    }
    sh.swaps = sh.swaps.filter(x => x.id !== s.id)
  }),
  // "No ride needed": a family's kids are not in the car on this drive.
  ride: act(async ({ sh, body, fam }) => {
    const id = await fam(), k = driveKey(sh, body.key), list = (sh.out[k] || []).filter(x => x !== id)
    sh.out[k] = body.on === false ? [...list, id] : list
  }),
  // A short note on a drive, by its driver ("Running 10 minutes late").
  note: act(async ({ sh, body, fam }) => {
    const id = await fam(), k = driveKey(sh, body.key), text = clean(body.text, 80)
    if (sh.d[k] !== id) fail('not_yours', 403)
    safe(text)
    if (text) sh.notes[k] = text; else delete sh.notes[k]
  }),
  // The organizer gives a drive to a family, or opens it.
  async set({ body, env }) {
    await requireOwner(await loadItem(env, body.code, KIND), body.owner)
    const item = await mutate(env, body.code, sh => {
      const k = driveKey(sh, body.key)
      if (body.fam && !sh.fams.some(f => f.id === body.fam)) fail('not_found', 404)
      sh.d[k] = body.fam || ''
      delete sh.notes[k]
      tidy(sh)
    })
    return { sheet: view(item.id, item.data, await deviceHash(body.device), true) }
  },
  // Edit. Drives people already agreed on stay; new days are shared out fairly. redo = share out everything from `from` again.
  async update({ body, env }) {
    await requireOwner(await loadItem(env, body.code, KIND), body.owner)
    const from = body.redo ? (isDate(body.from) ? body.from : '0000-00-00') : '9999-12-31'
    const item = await mutate(env, body.code, (sh, it) => {
      const next = sheetFrom(body.sheet, sh), fam = new Map(next.fams.map(f => [f.id, f])), keep = {}
      for (const [k, id] of Object.entries(sh.d)) {
        if (dateOf(k) >= from) continue
        if (id === '' ? !body.redo : fam.has(id) && (canDrive(fam.get(id), k) || (sh.fams.find(f => f.id === id)?.cant || []).join() === fam.get(id).cant.join())) keep[k] = id
      }
      next.d = assign(next, keep)
      tidy(next)
      it.data = next
      it.expires = expiryFor(next.end, it.created)
    })
    return { sheet: view(item.id, item.data, await deviceHash(body.device), true) }
  },
  async remove({ body, env }) {
    const item = await loadItem(env, body.code, KIND)
    await requireOwner(item, body.owner)
    await deleteItem(env, item.id)
    return { ok: true }
  },
})
