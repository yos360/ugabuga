// The server of אחד על אחד / Study Desk: teachers, students, lessons, lesson cards, homework and emails, in D1.
// The same file in both sites' repos. `site` (functions/api/tutor.js) brings what differs: name, links, texts, price, mail sender.
import { cleanAct, FREE_STUDENTS, GROUP_MAX, hideAnswers, ics, line, mail, meetLink, note, okZone, PASS_DAYS, randomKey, right, roomOf, sha, addDays } from './core.js'

const DAY = 86400, now = () => Math.floor(Date.now() / 1000)
const json = (b, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' } })
const bad = (error, status = 400, more = {}) => json({ ok: false, error, ...more }, status)
const TABLES = [
  'CREATE TABLE IF NOT EXISTS tut_teachers (id TEXT PRIMARY KEY, site TEXT NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL DEFAULT \'\', meet TEXT NOT NULL DEFAULT \'\', tz TEXT NOT NULL DEFAULT \'\', pay TEXT NOT NULL DEFAULT \'\', until INTEGER NOT NULL DEFAULT 0, warned INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, seen INTEGER NOT NULL, UNIQUE (site, email))',
  'CREATE TABLE IF NOT EXISTS tut_keys (h TEXT PRIMARY KEY, tid TEXT NOT NULL, kind TEXT NOT NULL, until INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tut_students (id TEXT PRIMARY KEY, tid TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL DEFAULT \'\', grade TEXT NOT NULL DEFAULT \'\', price REAL NOT NULL DEFAULT 0, left_n INTEGER NOT NULL DEFAULT 0, memo TEXT NOT NULL DEFAULT \'\', nomail INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS tut_students_t ON tut_students (tid)',
  'CREATE TABLE IF NOT EXISTS tut_lessons (id TEXT PRIMARY KEY, tid TEXT NOT NULL, k TEXT NOT NULL, ts INTEGER NOT NULL, mins INTEGER NOT NULL, title TEXT NOT NULL DEFAULT \'\', meet TEXT NOT NULL DEFAULT \'\', status TEXT NOT NULL DEFAULT \'planned\', done TEXT NOT NULL DEFAULT \'\', seq INTEGER NOT NULL DEFAULT 0, reminded INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS tut_lessons_t ON tut_lessons (tid, ts)',
  'CREATE INDEX IF NOT EXISTS tut_lessons_due ON tut_lessons (status, reminded, ts)',
  'CREATE TABLE IF NOT EXISTS tut_seats (lid TEXT NOT NULL, sid TEXT NOT NULL, PRIMARY KEY (lid, sid))',
  'CREATE INDEX IF NOT EXISTS tut_seats_s ON tut_seats (sid)',
  'CREATE TABLE IF NOT EXISTS tut_ledger (id TEXT PRIMARY KEY, tid TEXT NOT NULL, sid TEXT NOT NULL, ts INTEGER NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL, sum REAL NOT NULL DEFAULT 0, paid INTEGER NOT NULL DEFAULT 0, lid TEXT NOT NULL DEFAULT \'\')',
  'CREATE INDEX IF NOT EXISTS tut_ledger_t ON tut_ledger (tid, ts)',
  'CREATE TABLE IF NOT EXISTS tut_hw (id TEXT PRIMARY KEY, tid TEXT NOT NULL, sid TEXT NOT NULL, title TEXT NOT NULL, act TEXT NOT NULL, res TEXT NOT NULL DEFAULT \'\', ts INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0)',
  'CREATE INDEX IF NOT EXISTS tut_hw_t ON tut_hw (tid, ts)',
  'CREATE TABLE IF NOT EXISTS tut_rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tut_paid (o TEXT PRIMARY KEY, tid TEXT NOT NULL, ts INTEGER NOT NULL)',
]
let made = null // once per running copy of the server; tests start over with a new database
export const freshTables = () => { made = null }
const tables = env => (made ||= env.DB.batch(TABLES.map(t => env.DB.prepare(t))).catch(e => { made = null; throw e }))
const q = (env, sql, ...v) => env.DB.prepare(sql).bind(...v)
const all = async (env, sql, ...v) => (await q(env, sql, ...v).all()).results || []
const id = () => randomKey(10)
async function under(env, key, max, secs) {
  const slot = Math.floor(now() / secs), k = (await sha(`tut|${key}|${secs}|${slot}`)).slice(0, 32)
  const r = await q(env, 'INSERT INTO tut_rate (k, n, until) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n', k, (slot + 1) * secs).first()
  return (r?.n || 0) <= max
}

// ---- emails ----
// Everything goes out from fixed texts, only for a teacher who proved their own address, with a share per teacher, per address and per day.
const MAIL = { teacher: 60, address: 8, day: 70 }
async function post(env, site, { t, to, subject, lines, button, more, stop, attach, must }) {
  if (!to || !site.canMail(env)) return false
  if (t && !must && !await under(env, `mt|${t.id}`, MAIL.teacher, DAY)) return false
  if (!await under(env, `ma|${site.id}|${to}`, MAIL.address, DAY)) return false
  if (!must && !await under(env, `md|${site.id}`, MAIL.day, DAY)) return false
  return site.send(env, { to, subject, lines: lines.filter(Boolean), button, more, foot: stop ? site.T.stopFoot(t.name || t.email, `${site.app}?stop=${stop}`) : site.T.ownFoot, stop: stop ? `${site.app}?stop=${stop}` : '', replyTo: stop ? t.email : '', attach })
    .then(Boolean).catch(() => false)
}
const joinLink = (site, l, name) => `${site.app}?room#${l.id}~${encodeURIComponent(name)}`
const lessonTitle = (site, t, l) => l.title || site.T.lessonWith(t.name || t.email)
async function inviteMail(env, site, t, s, lessons, kind) {
  if (!s.email || s.nomail || !lessons.length) return false
  const T = site.T, first = lessons[0], cancel = kind === 'cancel', title = lessonTitle(site, t, first), file = ics(lessons.map(l => ({ id: l.id, ts: l.ts, min: l.mins, seq: l.seq, title, where: l.meet, about: T.icsAbout(joinLink(site, l, s.name), l.meet) })), { domain: site.domain, name: t.name || site.name, from: site.from, to: s.email, cancel })
  return post(env, site, { t, to: s.email, stop: s.id, must: cancel, subject: T.subject[kind](title, T.when(first.ts, t.tz)),
    lines: [T.hello(s.name), T.body[kind](t.name || t.email), title, ...lessons.slice(0, 12).map(l => `${T.when(l.ts, t.tz)} · ${T.mins(l.mins)}`), !cancel && T.how],
    button: cancel ? null : [joinLink(site, first, s.name), T.enter], more: cancel || !first.meet ? null : [first.meet, T.video],
    attach: { filename: cancel ? 'cancel.ics' : 'lesson.ics', content: btoa(String.fromCharCode(...new TextEncoder().encode(file))), type: `text/calendar; charset=utf-8; method=${cancel ? 'CANCEL' : 'REQUEST'}` } })
}

// ---- the teacher ----
async function teacher(env, site, request) {
  const k = (request.headers.get('authorization') || '').match(/^Bearer ([a-f0-9]{48})$/)?.[1]
  if (!k) return null
  const r = await q(env, "SELECT t.*, k.until kuntil, k.h FROM tut_keys k JOIN tut_teachers t ON t.id = k.tid WHERE k.h = ? AND k.kind = 'in' AND k.until > ? AND t.site = ?", await sha(k), now(), site.id).first()
  if (r && r.kuntil < now() + 60 * DAY) await q(env, 'UPDATE tut_keys SET until = ? WHERE h = ?', now() + 90 * DAY, r.h).run()
  return r
}
const paid = t => t.until > now()
const count = async (env, t) => (await q(env, 'SELECT COUNT(*) n FROM tut_students WHERE tid = ?', t.id).first())?.n || 0
const mine = (env, t, sid) => q(env, 'SELECT * FROM tut_students WHERE id = ? AND tid = ?', String(sid || ''), t.id).first()
const myLesson = (env, t, lid) => q(env, 'SELECT * FROM tut_lessons WHERE id = ? AND tid = ?', String(lid || ''), t.id).first()
const seats = (env, lid) => all(env, 'SELECT s.* FROM tut_seats x JOIN tut_students s ON s.id = x.sid WHERE x.lid = ?', lid)
async function me(env, site, t) {
  const from = now() - 120 * DAY
  const [students, lessons, places, money, hw] = await Promise.all([
    all(env, 'SELECT id, name, email, grade, price, left_n, memo, nomail FROM tut_students WHERE tid = ? ORDER BY created', t.id),
    all(env, 'SELECT id, k, ts, mins, title, meet, status, done FROM tut_lessons WHERE tid = ? AND ts > ? ORDER BY ts LIMIT 600', t.id, from),
    all(env, 'SELECT x.lid, x.sid FROM tut_seats x JOIN tut_lessons l ON l.id = x.lid WHERE l.tid = ? AND l.ts > ?', t.id, from),
    all(env, 'SELECT id, sid, ts, kind, n, sum, paid FROM tut_ledger WHERE tid = ? ORDER BY ts DESC LIMIT 400', t.id),
    all(env, 'SELECT id, sid, title, res, ts, done FROM tut_hw WHERE tid = ? AND ts > ? ORDER BY ts DESC LIMIT 200', t.id, from),
  ])
  const who = {}
  for (const p of places) (who[p.lid] ||= []).push(p.sid)
  return { ok: true, teacher: { id: t.id, email: t.email, name: t.name, meet: t.meet, tz: t.tz, pay: t.pay }, plan: { paid: paid(t), until: t.until, free: FREE_STUDENTS, price: site.price, mail: site.canMail(env) },
    students, lessons: lessons.map(l => ({ ...l, done: l.done ? JSON.parse(l.done) : null, sids: who[l.id] || [] })), money, hw: hw.map(h => ({ ...h, res: h.res ? JSON.parse(h.res) : null })) }
}

const DO = {
  async teacher(env, site, t, b) {
    const meet = meetLink(b.meet)
    if (b.meet && !meet) return bad('meet')
    await q(env, 'UPDATE tut_teachers SET name = ?, meet = ?, tz = ?, pay = ? WHERE id = ?', line(b.name, 40), meet, okZone(b.tz) ? b.tz : t.tz || site.tz, note(b.pay, 200), t.id).run()
  },
  async student(env, site, t, b) {
    const name = line(b.name, 40), email = mail(b.email), price = Math.min(100000, Math.max(0, Number(b.price) || 0))
    if (!name) return bad('name')
    if (b.email && !email) return bad('email')
    if (b.id) {
      const s = await mine(env, t, b.id)
      if (!s) return bad('gone', 404)
      // A new address starts clean; the old one's "no more emails" stays with the old one.
      await q(env, 'UPDATE tut_students SET name = ?, email = ?, grade = ?, price = ?, memo = ?, nomail = ? WHERE id = ?', name, email, line(b.grade, 20), price, note(b.memo, 600), email === s.email ? s.nomail : 0, s.id).run()
      return { id: s.id }
    }
    // The limit is part of the insert itself, so two quick taps cannot pass it together.
    const sid = id(), max = paid(t) ? 400 : FREE_STUDENTS
    const r = await q(env, 'INSERT INTO tut_students (id, tid, name, email, grade, price, memo, created) SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM tut_students WHERE tid = ?) < ?', sid, t.id, name, email, line(b.grade, 20), price, note(b.memo, 600), now(), t.id, max).run()
    return r.meta?.changes ? { id: sid } : bad(paid(t) ? 'many' : 'limit', 402)
  },
  // Deleting a student deletes everything that was kept about them.
  async unstudent(env, site, t, b) {
    const s = await mine(env, t, b.id)
    if (!s) return bad('gone', 404)
    await env.DB.batch(['tut_seats', 'tut_ledger', 'tut_hw'].map(x => q(env, `DELETE FROM ${x} WHERE sid = ?`, s.id)))
    await q(env, 'DELETE FROM tut_students WHERE id = ?', s.id).run()
    await q(env, "DELETE FROM tut_lessons WHERE tid = ? AND id NOT IN (SELECT lid FROM tut_seats)", t.id).run()
  },
  async lesson(env, site, t, b) {
    const ts = Math.floor(Number(b.ts)), mins = Math.min(240, Math.max(10, Math.floor(Number(b.mins)) || 45)), title = line(b.title, 60), meet = b.meet ? meetLink(b.meet) : ''
    if (!(ts > now() - 12 * 3600 && ts < now() + 400 * DAY)) return bad('time')
    if (b.meet && !meet) return bad('meet')
    if (!paid(t) && await count(env, t) > FREE_STUDENTS) return bad('limit', 402)
    const sids = [...new Set(Array.isArray(b.sids) ? b.sids.map(String) : [])].slice(0, GROUP_MAX), students = (await Promise.all(sids.map(s => mine(env, t, s)))).filter(Boolean)
    if (!students.length) return bad('who')
    if (!await under(env, `les|${t.id}`, 60, 3600)) return bad('slow', 429)
    const out = []
    if (b.id) {
      const l = await myLesson(env, t, b.id)
      if (!l || l.status !== 'planned') return bad('gone', 404)
      const before = await seats(env, l.id), gone = before.filter(s => !students.some(x => x.id === s.id)), fresh = students.filter(s => !before.some(x => x.id === s.id))
      const changed = l.ts !== ts || l.mins !== mins || l.meet !== meet || l.title !== title, n = { ...l, ts, mins, title, meet, seq: l.seq + 1 }
      await env.DB.batch([q(env, 'UPDATE tut_lessons SET ts = ?, mins = ?, title = ?, meet = ?, seq = ?, reminded = ? WHERE id = ?', ts, mins, title, meet, n.seq, l.ts === ts ? l.reminded : 0, l.id), q(env, 'DELETE FROM tut_seats WHERE lid = ?', l.id), ...students.map(s => q(env, 'INSERT INTO tut_seats (lid, sid) VALUES (?, ?)', l.id, s.id))])
      if (b.mail === false) return { id: l.id, mailed: [] }
      for (const s of gone) await inviteMail(env, site, t, s, [n], 'cancel')
      for (const s of students) if (fresh.includes(s) || changed) out.push([s.name, await inviteMail(env, site, t, s, [n], fresh.includes(s) ? 'invite' : 'change')])
      return { id: l.id, mailed: out }
    }
    const weeks = Math.min(12, Math.max(1, Math.floor(Number(b.weeks)) || 1)), list = []
    for (let i = 0; i < weeks; i++) { const k = randomKey(); list.push({ id: await roomOf(k), k, ts: addDays(ts, i * 7, t.tz || site.tz), mins, title, meet, seq: 0 }) }
    await env.DB.batch(list.flatMap(l => [q(env, 'INSERT INTO tut_lessons (id, tid, k, ts, mins, title, meet, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', l.id, t.id, l.k, l.ts, l.mins, l.title, l.meet, now()), ...students.map(s => q(env, 'INSERT INTO tut_seats (lid, sid) VALUES (?, ?)', l.id, s.id))]))
    if (b.mail !== false) for (const s of students) out.push([s.name, await inviteMail(env, site, t, s, list, 'invite')])
    return { id: list[0].id, mailed: out }
  },
  async invite(env, site, t, b) {
    const l = await myLesson(env, t, b.id)
    if (!l || l.status !== 'planned') return bad('gone', 404)
    const out = []
    for (const s of await seats(env, l.id)) out.push([s.name, await inviteMail(env, site, t, s, [l], 'invite')])
    return { mailed: out }
  },
  async cancel(env, site, t, b) {
    const l = await myLesson(env, t, b.id)
    if (!l || l.status !== 'planned') return bad('gone', 404)
    const r = await q(env, "UPDATE tut_lessons SET status = 'canceled', seq = seq + 1 WHERE id = ? AND status = 'planned'", l.id).run(), out = []
    if (r.meta?.changes && b.mail !== false && l.ts > now() - 3600) for (const s of await seats(env, l.id)) out.push([s.name, await inviteMail(env, site, t, s, [{ ...l, seq: l.seq + 1 }], 'cancel')])
    return { mailed: out }
  },
  // The end of a lesson: one lesson off each card, the homework links, and the summary to the parents.
  async finish(env, site, t, b) {
    const l = await myLesson(env, t, b.id)
    if (!l) return bad('gone', 404)
    const students = await seats(env, l.id), acts = (Array.isArray(b.acts) ? b.acts : []).slice(0, 20).map(a => ({ title: line(a?.title, 90), by: Object.fromEntries(Object.entries(a?.by || {}).slice(0, GROUP_MAX).map(([n, r]) => [line(n, 40), [Math.max(0, Number(r?.[0]) || 0), Math.max(0, Number(r?.[1]) || 0)]])) })).filter(a => a.title)
    const text = note(b.note, 900), hw = b.hw ? cleanAct(b.hw) : null, done = { acts, note: text, hw: hw?.title || '' }
    if (b.hw && !hw?.items) return bad('hw')
    const r = await q(env, "UPDATE tut_lessons SET status = 'done', done = ? WHERE id = ? AND status = 'planned'", JSON.stringify(done), l.id).run()
    if (!r.meta?.changes) return bad('closed', 409)
    if (b.charge !== false) await env.DB.batch(students.flatMap(s => [q(env, 'UPDATE tut_students SET left_n = left_n - 1 WHERE id = ?', s.id), q(env, "INSERT INTO tut_ledger (id, tid, sid, ts, kind, n, sum, paid, lid) VALUES (?, ?, ?, ?, 'lesson', -1, 0, 0, ?)", id(), t.id, s.id, now(), l.id)]))
    const out = [], T = site.T
    for (const s of students) {
      let link = ''
      if (hw) { const h = id(); await q(env, 'INSERT INTO tut_hw (id, tid, sid, title, act, ts) VALUES (?, ?, ?, ?, ?, ?)', h, t.id, s.id, hw.title, JSON.stringify(hw), now()).run(); link = `${site.app}?hw=${h}` }
      const did = acts.map(a => { const x = a.by[s.name]; return `• ${a.title}${x && x[1] ? `: ${T.score(x[0], x[1])}` : ''}` })
      const sent = b.mail !== false && s.email && !s.nomail ? await post(env, site, { t, to: s.email, stop: s.id, subject: T.sumSubject(s.name, T.day(l.ts, t.tz)), lines: [T.hello(s.name), T.sumBody(t.name || t.email), text, did.length && `${T.did}\n${did.join('\n')}`, hw && `${T.hw}: ${hw.title}`], button: link ? [link, T.hwOpen] : null }) : false
      out.push([s.name, sent, link, s.id])
    }
    return { mailed: out }
  },
  async pack(env, site, t, b) {
    const s = await mine(env, t, b.sid), n = Math.floor(Number(b.n)), sum = Math.min(1e6, Math.max(0, Number(b.sum) || 0))
    if (!s) return bad('gone', 404)
    if (!(n >= 1 && n <= 200)) return bad('n')
    await env.DB.batch([q(env, 'UPDATE tut_students SET left_n = left_n + ? WHERE id = ?', n, s.id), q(env, "INSERT INTO tut_ledger (id, tid, sid, ts, kind, n, sum, paid) VALUES (?, ?, ?, ?, 'pack', ?, ?, ?)", id(), t.id, s.id, now(), n, sum, b.paid ? now() : 0)])
  },
  async paid(env, site, t, b) { await q(env, "UPDATE tut_ledger SET paid = CASE WHEN paid > 0 THEN 0 ELSE ? END WHERE id = ? AND tid = ? AND kind = 'pack'", now(), String(b.id || ''), t.id).run() },
  async unpack(env, site, t, b) {
    const r = await q(env, "DELETE FROM tut_ledger WHERE id = ? AND tid = ? RETURNING sid, n", String(b.id || ''), t.id).first()
    if (r) await q(env, 'UPDATE tut_students SET left_n = left_n - ? WHERE id = ?', r.n, r.sid).run()
  },
  // A polite payment note to the parent, sent only when the teacher presses the button.
  async ask(env, site, t, b) {
    const s = await mine(env, t, b.sid), T = site.T
    if (!s) return bad('gone', 404)
    if (!s.email || s.nomail) return { mailed: false }
    const open = await all(env, "SELECT n, sum FROM tut_ledger WHERE sid = ? AND kind = 'pack' AND paid = 0", s.id), owe = open.reduce((x, r) => x + r.sum, 0)
    return { mailed: await post(env, site, { t, to: s.email, stop: s.id, subject: T.askSubject(s.name), lines: [T.hello(s.name), T.askBody(t.name || t.email, s.left_n, owe ? site.money(owe) : ''), t.pay && `${T.askHow}\n${t.pay}`, T.askEnd] }) }
  },
  async homework(env, site, t, b) {
    const s = await mine(env, t, b.sid), act = cleanAct(b.act), T = site.T
    if (!s || !act?.items) return bad('hw')
    if (!await under(env, `hw|${t.id}`, 60, 3600)) return bad('slow', 429)
    const h = id(), link = `${site.app}?hw=${h}`
    await q(env, 'INSERT INTO tut_hw (id, tid, sid, title, act, ts) VALUES (?, ?, ?, ?, ?, ?)', h, t.id, s.id, act.title, JSON.stringify(act), now()).run()
    return { link, mailed: b.mail !== false && s.email && !s.nomail ? await post(env, site, { t, to: s.email, stop: s.id, subject: T.hwSubject(act.title), lines: [T.hello(s.name), T.hwBody(t.name || t.email), act.title], button: [link, T.hwOpen] }) : false }
  },
  async out(env, site, t) { await q(env, 'DELETE FROM tut_keys WHERE h = ?', t.h).run() },
  async erase(env, site, t, b) {
    if (mail(b.email) !== t.email) return bad('email')
    await env.DB.batch(['tut_seats WHERE lid IN (SELECT id FROM tut_lessons WHERE tid = ?)', 'tut_students WHERE tid = ?', 'tut_lessons WHERE tid = ?', 'tut_ledger WHERE tid = ?', 'tut_hw WHERE tid = ?', 'tut_keys WHERE tid = ?', 'tut_teachers WHERE id = ?'].map(x => q(env, `DELETE FROM ${x}`, t.id)))
  },
}

// ---- without signing in ----
const OPEN = {
  async login(env, site, b, ip) {
    const email = mail(b.email), T = site.T
    if (!email) return bad('email')
    if (!site.canMail(env)) return bad('mail', 503)
    if (!await under(env, `li|${ip}`, 12, 3600) || !await under(env, `le|${site.id}|${email}`, 4, 3600)) return bad('slow', 429)
    await q(env, 'INSERT OR IGNORE INTO tut_teachers (id, site, email, name, tz, created, seen) VALUES (?, ?, ?, ?, ?, ?, ?)', id(), site.id, email, '', okZone(b.tz) ? b.tz : site.tz, now(), 0).run()
    const t = await q(env, 'SELECT id FROM tut_teachers WHERE site = ? AND email = ?', site.id, email).first(), k = randomKey()
    await q(env, "INSERT INTO tut_keys (h, tid, kind, until) VALUES (?, ?, 'link', ?)", await sha(k), t.id, now() + 3600).run()
    return await post(env, site, { to: email, must: true, subject: T.loginSubject, lines: [T.loginBody], button: [`${site.app}#in=${k}`, T.loginButton] }) ? {} : bad('mail', 503)
  },
  // The link in the email works once and becomes this device's own key.
  async enter(env, site, b) {
    if (!/^[a-f0-9]{48}$/.test(b.k || '')) return bad('link')
    const r = await q(env, "DELETE FROM tut_keys WHERE h = ? AND kind = 'link' AND until > ? RETURNING tid", await sha(b.k), now()).first()
    if (!r) return bad('link', 401)
    const k = randomKey()
    await env.DB.batch([q(env, "INSERT INTO tut_keys (h, tid, kind, until) VALUES (?, ?, 'in', ?)", await sha(k), r.tid, now() + 90 * DAY), q(env, 'UPDATE tut_teachers SET seen = ? WHERE id = ?', now(), r.tid)])
    return { key: k }
  },
  async hw(env, site, b) {
    const h = await q(env, 'SELECT h.title, h.act, h.done, h.res, s.name FROM tut_hw h JOIN tut_students s ON s.id = h.sid WHERE h.id = ?', String(b.id || '')).first()
    if (!h) return bad('gone', 404)
    return { name: h.name, act: hideAnswers(JSON.parse(h.act)), done: Boolean(h.done), res: h.res ? JSON.parse(h.res) : null }
  },
  async hwdone(env, site, b) {
    const h = await q(env, 'SELECT h.id, h.act, h.done, h.title, s.name, t.email, t.id tid, t.name tname FROM tut_hw h JOIN tut_students s ON s.id = h.sid JOIN tut_teachers t ON t.id = h.tid WHERE h.id = ?', String(b.id || '')).first()
    if (!h) return bad('gone', 404)
    const items = JSON.parse(h.act).items, given = items.map((_, i) => String(b.v?.[i] ?? '').slice(0, 60)), ok = items.map((x, i) => right(x, given[i])), n = ok.filter(Boolean).length
    // Only the first try is written down; the child may still try again on the screen.
    if (!h.done) await q(env, 'UPDATE tut_hw SET done = ?, res = ? WHERE id = ? AND done = 0', now(), JSON.stringify({ n, of: items.length, ok: ok.map(Number), v: given }), h.id).run()
    return { n, of: items.length, ok, right: items.map(x => x.options ? x.options[x.a] : x.a), why: items.map(x => x.why || '') }
  },
  async stop(env, site, b) { await q(env, 'UPDATE tut_students SET nomail = 1 WHERE id = ?', String(b.id || '')).run() },
}

// ---- reminders ---- called every few minutes; each lesson is claimed before its emails go, so a double call never sends twice.
export async function tick(env, site) {
  await tables(env)
  const due = await all(env, "SELECT l.*, t.name tname, t.email temail, t.tz ttz, t.pay FROM tut_lessons l JOIN tut_teachers t ON t.id = l.tid WHERE t.site = ? AND l.status = 'planned' AND l.reminded = 0 AND l.ts > ? AND l.ts < ? AND l.created < l.ts - ? ORDER BY l.ts LIMIT 25", site.id, now() + 900, now() + 3 * 3600, 6 * 3600)
  let sent = 0
  for (const l of due) {
    if (!(await q(env, 'UPDATE tut_lessons SET reminded = ? WHERE id = ? AND reminded = 0', now(), l.id).run()).meta?.changes) continue
    const t = { id: l.tid, name: l.tname, email: l.temail, tz: l.ttz || site.tz }, T = site.T, title = lessonTitle(site, t, l)
    for (const s of await seats(env, l.id)) if (s.email && !s.nomail && await post(env, site, { t, to: s.email, stop: s.id, subject: T.subject.remind(title, T.when(l.ts, t.tz)), lines: [T.hello(s.name), T.body.remind(t.name || t.email), title, `${T.when(l.ts, t.tz)} · ${T.mins(l.mins)}`], button: [joinLink(site, l, s.name), T.enter], more: l.meet ? [l.meet, T.video] : null })) sent++
  }
  // Three days before a pass ends. Nothing is ever charged by itself.
  for (const t of await all(env, 'SELECT * FROM tut_teachers WHERE site = ? AND until > ? AND until < ? AND warned < until LIMIT 20', site.id, now(), now() + 3 * DAY)) {
    if ((await q(env, 'UPDATE tut_teachers SET warned = until WHERE id = ? AND warned < until', t.id).run()).meta?.changes && await post(env, site, { t, must: true, to: t.email, subject: site.T.endSubject, lines: [site.T.endBody(site.T.day(t.until, t.tz || site.tz))], button: [site.app, site.T.endButton] })) sent++
  }
  await env.DB.batch([q(env, 'DELETE FROM tut_rate WHERE until < ?', now()), q(env, 'DELETE FROM tut_keys WHERE until < ?', now())])
  return sent
}
// A paid pass: 30 more days, counted from the end of the last one. The order number is written down, so a repeated notice adds nothing.
export async function passPaid(env, site, tid, order) {
  await tables(env)
  if (!(await q(env, 'INSERT OR IGNORE INTO tut_paid (o, tid, ts) VALUES (?, ?, ?)', order, tid, now()).run()).meta?.changes) return false
  await q(env, 'UPDATE tut_teachers SET until = MAX(until, ?) + ? WHERE id = ? AND site = ?', now(), PASS_DAYS * DAY, tid, site.id).run()
  return true
}
export const teacherExists = async (env, site, tid) => { await tables(env); return Boolean(await q(env, 'SELECT 1 x FROM tut_teachers WHERE id = ? AND site = ?', String(tid), site.id).first()) }

export async function handle(env, site, request) {
  try {
    if (request.method !== 'POST') return bad('method', 405)
    const origin = request.headers.get('origin'), raw = await request.text()
    if (raw.length > 60000) return bad('big', 413)
    let b
    try { b = JSON.parse(raw) } catch { return bad('json') }
    if (b?.act === 'tick') return json({ ok: true, sent: await tick(env, site) })
    if (origin && origin !== new URL(request.url).origin) return bad('origin', 403)
    await tables(env)
    const ip = request.headers.get('cf-connecting-ip') || '', has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
    if (has(OPEN, b?.act)) {
      if (!await under(env, `ip|${ip}`, 300, 3600)) return bad('slow', 429)
      const r = await OPEN[b.act](env, site, b, ip)
      return r instanceof Response ? r : json({ ok: true, ...r })
    }
    const t = await teacher(env, site, request)
    if (!t) return bad('in', 401)
    if (b.act === 'me') return json(await me(env, site, t))
    if (!has(DO, b?.act)) return bad('act')
    const r = await DO[b.act](env, site, t, b)
    if (r instanceof Response) return r
    return b.act === 'out' || b.act === 'erase' ? json({ ok: true }) : json({ ...await me(env, site, await q(env, 'SELECT * FROM tut_teachers WHERE id = ?', t.id).first()), result: r || {} })
  } catch (e) { console.error('tutor', e?.message); return bad('server', 500) }
}
