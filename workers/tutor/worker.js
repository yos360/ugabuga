// The live room of a private lesson: אחד על אחד on UGABUGA and Study Desk on Thinkabara (owner, 30.12.2026). One Durable Object per
// lesson, WebSocket Hibernation. Cloudflare builds it from this repo (Workers Builds, root workers/tutor) and it serves both sites.
const ORIGIN = /^https:\/\/(?:www\.)?(?:ugabuga\.co\.il|thinkabara\.com)$|^https:\/\/[a-z0-9-]+\.(?:thinkabara|ugabuga)\.pages\.dev$|^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url), room = pathname.match(/^\/tutor\/([a-f0-9]{40})$/)?.[1], origin = request.headers.get('origin')
    if (pathname === '/') return new Response('Lesson rooms are up')
    if (!room) return new Response('Not found', { status: 404 })
    if (request.headers.get('upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 })
    if (origin && !ORIGIN.test(origin)) return new Response('Origin not allowed', { status: 403 })
    return env.TUTOR_ROOM.get(env.TUTOR_ROOM.idFromName(room)).fetch(request)
  },
  // Every ten minutes: reminder emails before lessons, on both sites. No secret: a call only sends reminders that are due, each one once.
  async scheduled(_event, _env, ctx) {
    for (const site of ['https://ugabuga.co.il', 'https://thinkabara.com']) ctx.waitUntil(fetch(`${site}/api/tutor`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"act":"tick"}', signal: AbortSignal.timeout(20000) }).then(r => r.body?.cancel(), e => console.error('tick', site, e?.message)))
  },
}

// ---------- a private lesson (Study Desk on Thinkabara, אחד על אחד on UGABUGA; owner 30.12.2026) ----------
// The address of a room is a hash of the teacher's key, so only the teacher can open it, and nothing is stored before that.
// Students wait until the teacher lets them in, get questions without the answers, and never see each other's names or answers.
// The shared board and the results live here for four hours after the last activity and are then deleted.
const TUTOR_TTL_MS = 4 * 3600 * 1000, TUTOR_MAX = 10, BOARD_MAX = 1500
const tutorHash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40)
const num = s => { const m = String(s).match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/); return !m ? null : m[2] ? +m[1] / +m[2] : +m[1] }
const plain = v => String(v ?? '').normalize('NFKC').toLowerCase().replace(/[\u0591-\u05c7]/g, '').replace(/[−–]/g, '-').replace(/[\s$₪,"'׳״]/g, '').replace(/^\+/, '').replace(/\.$/, '')
function isRight(item, v) {
  if (item.options) return Number(v) === item.a && String(v) !== ''
  const a = plain(v), b = plain(item.a), x = num(a), y = num(b)
  return a !== '' && (a === b || (x !== null && y !== null && Math.abs(x - y) < 1e-9))
}
function tutorAct(a) {
  const t = (v, n) => String(v ?? '').slice(0, n), title = t(a?.title, 90)
  if (!title) return null
  if (a.path) return /^\/(?![/\\])[\w\-/.?=&%]{1,160}$/.test(a.path) ? { title, path: a.path } : null
  const items = (Array.isArray(a.items) ? a.items : []).slice(0, 20).map(x => {
    const q = t(x?.q, 400)
    if (!q) return null
    if (Array.isArray(x.options)) { const options = x.options.slice(0, 6).map(o => t(o, 200)); return options.length > 1 && options[x.a] !== undefined ? { q, options, a: Number(x.a), why: t(x.why, 400) } : null }
    return String(x.a ?? '') !== '' ? { q, a: t(x.a, 40), ltr: x.ltr ? 1 : 0, why: t(x.why, 400) } : null
  }).filter(Boolean)
  const text = (Array.isArray(a.text) ? a.text : []).slice(0, 24).map(p => t(p, 1500))
  return items.length ? { title, items, ...(text.length ? { text } : {}) } : null
}
function tutorStroke(s) {
  const n = v => Math.max(-50, Math.min(2050, Math.round(Number(v) || 0))), c = /^#[0-9a-f]{6}$/i.test(s?.c) ? s.c : '#111111', id = String(s?.id || '').replace(/[^\w]/g, '').slice(0, 16)
  if (!id) return null
  if (s.t !== undefined) { const t = String(s.t).slice(0, 400); return t.trim() ? { id, c, t, x: n(s.x), y: n(s.y), z: Math.max(16, Math.min(120, Number(s.z) || 40)) } : null }
  const p = (Array.isArray(s.p) ? s.p : []).slice(0, 1200).map(n)
  return p.length >= 2 ? { id, c, w: Math.max(1, Math.min(60, Number(s.w) || 5)), p: p.slice(0, p.length - p.length % 2), ...(s.e ? { e: 1 } : {}) } : null
}
export class TutorRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.s = null; this.b = []
    ctx.blockConcurrencyWhile(async () => { this.s = (await ctx.storage.get('s')) || null; if (this.s) this.b = [...(await ctx.storage.list({ prefix: 'b:' })).values()] })
    try { ctx.setWebSocketAutoResponse(new globalThis.WebSocketRequestResponsePair('ping', 'pong')) } catch { /* older runtime */ }
  }
  async fetch(request) {
    if (this.ctx.getWebSockets().length > 40) return new Response('Busy', { status: 429 })
    const [client, server] = Object.values(new globalThis.WebSocketPair())
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ id: new URL(request.url).pathname.split('/').pop() })
    return new Response(null, { status: 101, webSocket: client })
  }
  att(ws) { try { return ws.deserializeAttachment() || {} } catch { return {} } }
  set(ws, o) { ws.serializeAttachment({ ...this.att(ws), ...o }) }
  send(ws, m) { try { ws.send(JSON.stringify(m)) } catch { /* closed */ } }
  each(f, skip) { for (const ws of this.ctx.getWebSockets()) if (ws !== skip) { const a = this.att(ws); if (a.host || a.pid) f(ws, a) } }
  relay(m, skip) { this.each(ws => this.send(ws, m), skip) }
  hosts(m) { this.each((ws, a) => { if (a.host) this.send(ws, m) }) }
  async save() { this.s.last = Date.now(); await this.ctx.storage.put('s', this.s); await this.ctx.storage.setAlarm(this.s.last + TUTOR_TTL_MS) }
  async alarm() {
    if (this.s && Date.now() - this.s.last < TUTOR_TTL_MS - 1000) return this.ctx.storage.setAlarm(this.s.last + TUTOR_TTL_MS)
    await this.wipe('closed')
  }
  async wipe(why) {
    for (const ws of this.ctx.getWebSockets()) { this.send(ws, { t: why }); try { ws.close(4000, why) } catch { /* gone */ } }
    this.s = null; this.b = []; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll()
  }
  waiting() { return this.ctx.getWebSockets().map(ws => this.att(ws)).filter(a => a.token && !a.pid).map(a => ({ w: a.w, name: a.name })) }
  online() { return new Set(this.ctx.getWebSockets().map(ws => this.att(ws).pid).filter(Boolean)) }
  act() { const a = this.s.act; return a?.items ? { ...a, items: a.items.map(({ q, options, ltr }) => ({ q, options, ltr })) } : a }
  // One student's own answers: what they wrote, and whether it was right. The right answer only after the second try.
  own(pid) { const s = this.s; return Object.fromEntries(Object.entries(s.ans[pid] || {}).map(([i, r]) => [i, { v: r.v, ok: r.ok, n: r.n, ...(!r.ok && r.n > 1 ? this.solution(i) : r.ok ? { why: s.act.items[i]?.why || '' } : {}) }])) }
  solution(i) { const x = this.s.act.items[i]; return { a: x.options ? x.options[x.a] : x.a, why: x.why || '' } }
  room(ws, board) {
    const s = this.s, a = this.att(ws), here = this.online(), more = board ? { board: this.b } : {}
    if (a.host) this.send(ws, { t: 'room', host: true, view: s.view, pen: s.pen, at: s.at, act: s.act, kids: Object.entries(s.kids).map(([pid, k]) => ({ pid, name: k.name, on: here.has(pid), ans: s.ans[pid] || {} })), wait: this.waiting(), acts: s.acts, ...more })
    else if (a.pid) this.send(ws, { t: 'room', host: false, view: s.view, pen: s.pen, at: s.at, act: this.act(), mine: this.own(a.pid), name: s.kids[a.pid]?.name, n: here.size, ...more })
  }
  all(skip) { this.each(ws => this.room(ws), skip) }
  // Results of the open activity go to the lesson's list: [right on the first try, answered].
  keep() {
    const s = this.s
    if (!s.act) return
    const by = {}
    if (s.act.items) for (const [pid, r] of Object.entries(s.ans)) { const l = Object.values(r); if (l.length && s.kids[pid]) by[s.kids[pid].name] = [l.filter(x => x.ok && x.n === 1).length, l.length] }
    s.acts = [...s.acts, { title: s.act.title, by }].slice(-20); s.ans = {}; s.act = null
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 60000) return this.send(ws, { t: 'error', code: 'too_big' })
    let m; try { m = JSON.parse(raw) } catch { return }
    try {
      if (m.t === 'host') return await this.onHost(ws, m)
      if (m.t === 'join') return await this.onJoin(ws, m)
      const a = this.att(ws)
      if (!this.s || !(a.host || a.pid)) return
      return a.host ? await this.byHost(ws, m) : await this.byKid(ws, a.pid, m)
    } catch (e) { console.error('tutor', e?.message); this.send(ws, { t: 'error', code: 'server_error' }) }
  }
  async onHost(ws, m) {
    if (await tutorHash(`tutor-room|${String(m.k).slice(0, 64)}|${TUTOR_MAX}`) !== this.att(ws).id) { this.send(ws, { t: 'error', code: 'not_host' }); return ws.close(4003, 'no') }
    if (!this.s) this.s = { view: 'board', pen: true, at: -1, act: null, kids: {}, ans: {}, acts: [], out: [], last: 0 }
    this.set(ws, { host: true }); await this.save(); this.room(ws, true)
    // Students who came early are told that the teacher is here.
    for (const o of this.ctx.getWebSockets()) { const a = this.att(o); if (a.token && !a.pid) await this.enter(o, a) }
    this.all()
  }
  async onJoin(ws, m) {
    const token = String(m.token || '').slice(0, 64), name = String(m.name || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40)
    if (token.length < 16 || !name) return this.send(ws, { t: 'error', code: 'name' })
    for (const o of this.ctx.getWebSockets()) if (o !== ws && this.att(o).token === token) { this.send(o, { t: 'replaced' }); this.set(o, { token: '', pid: '', w: '' }); try { o.close(4002, 'replaced') } catch { /* gone */ } }
    this.set(ws, { token, name, w: Math.random().toString(36).slice(2, 10) })
    await this.enter(ws, this.att(ws))
  }
  // Someone who was let in before comes straight back (a reload, a locked phone).
  async enter(ws, a) {
    const s = this.s
    if (!s) return this.send(ws, { t: 'wait', open: false })
    if (s.out.includes(a.token)) return this.send(ws, { t: 'out' })
    const back = Object.entries(s.kids).find(([, k]) => k.token === a.token)
    if (back) { this.set(ws, { pid: back[0] }); this.room(ws, true); return this.all(ws) }
    this.send(ws, { t: 'wait', open: true }); this.each((o, x) => { if (x.host) this.room(o) })
  }
  async byHost(ws, m) {
    const s = this.s
    if (m.t === 'admit') {
      for (const o of this.ctx.getWebSockets()) {
        const a = this.att(o)
        if (!a.token || a.pid || (a.w !== m.w && m.w !== '*')) continue
        if (Object.keys(s.kids).length >= TUTOR_MAX) { this.send(ws, { t: 'error', code: 'full' }); break }
        let name = a.name
        for (let i = 2; Object.values(s.kids).some(k => k.name === name); i++) name = `${a.name} ${i}`
        const pid = Math.random().toString(36).slice(2, 10); s.kids[pid] = { token: a.token, name }; this.set(o, { pid }); this.room(o, true)
      }
    } else if (m.t === 'refuse') { for (const o of this.ctx.getWebSockets()) { const a = this.att(o); if (a.token && !a.pid && a.w === m.w) { s.out = [...s.out, a.token].slice(-40); this.set(o, { token: '' }); this.send(o, { t: 'out' }) } } }
    else if (m.t === 'remove' && s.kids[m.pid]) {
      s.out = [...s.out, s.kids[m.pid].token].slice(-40); delete s.kids[m.pid]; delete s.ans[m.pid]
      for (const o of this.ctx.getWebSockets()) if (this.att(o).pid === m.pid) { this.set(o, { pid: '', token: '' }); this.send(o, { t: 'out' }) }
    } else if (m.t === 'act') { const a = tutorAct(m.a); if (!a) return this.send(ws, { t: 'error', code: 'act' }); this.keep(); s.act = a; s.view = 'act'; s.at = -1 }
    else if (m.t === 'close') { this.keep(); s.view = 'board' }
    else if (m.t === 'view' && (m.v === 'board' || (m.v === 'act' && s.act))) s.view = m.v
    else if (m.t === 'at') { s.at = s.act?.items && s.act.items[m.i] ? Number(m.i) : -1; s.view = 'act' }
    else if (m.t === 'pen') s.pen = Boolean(m.on)
    else if (m.t === 'clear') { this.b = []; const k = [...(await this.ctx.storage.list({ prefix: 'b:' })).keys()]; for (let i = 0; i < k.length; i += 128) await this.ctx.storage.delete(k.slice(i, i + 128)); s.bn = 0; await this.save(); return this.relay({ t: 'clear' }) }
    // The lesson is over: the teacher gets the results, the students a goodbye, and the room is deleted.
    else if (m.t === 'end') { this.keep(); this.send(ws, { t: 'done', acts: s.acts }); return this.wipe('ended') }
    else return this.draw(ws, m)
    await this.save(); this.all()
  }
  async byKid(ws, pid, m) {
    const s = this.s
    if (m.t === 'ans' && s.act?.items) {
      const i = Number(m.i), x = s.act.items[i], r = (s.ans[pid] ||= {})[i]
      if (!x || r?.ok || r?.n > 1) return
      const v = String(m.v ?? '').slice(0, 60)
      if (!v.trim()) return
      s.ans[pid][i] = { v, ok: isRight(x, v), n: (r?.n || 0) + 1 }
      await this.save(); this.room(ws); this.hosts({ t: 'ans', pid, i, r: s.ans[pid][i] })
    } else if (m.t === 'typing') this.hosts({ t: 'typing', pid, i: Number(m.i) || 0, v: String(m.v ?? '').slice(0, 60) })
    else if (s.pen) return this.draw(ws, m)
  }
  async draw(ws, m) {
    const s = this.s
    if (m.t === 'live') { const x = tutorStroke(m.s); if (x) this.relay({ t: 'live', s: x }, ws) }
    else if (m.t === 'draw') {
      const x = tutorStroke(m.s)
      if (!x || this.b.some(o => o.id === x.id)) return
      s.bn = (s.bn || 0) + 1; x.k = `b:${String(s.bn).padStart(7, '0')}`; this.b.push(x); await this.ctx.storage.put(x.k, x)
      if (this.b.length > BOARD_MAX) await this.ctx.storage.delete(this.b.shift().k)
      await this.save(); this.relay({ t: 'draw', s: x }, ws)
    } else if (m.t === 'undo') {
      const i = this.b.findIndex(o => o.id === m.id)
      if (i >= 0) { const [x] = this.b.splice(i, 1); await this.ctx.storage.delete(x.k); this.relay({ t: 'undo', id: x.id }, ws) }
    }
  }
  async webSocketClose(ws) { this.set(ws, { pid: '', token: '', host: false }); try { ws.close(1000, 'bye') } catch { /* closed */ } if (this.s) this.all(ws) }
  async webSocketError(ws) { await this.webSocketClose(ws) }
}
