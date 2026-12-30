// End-to-end check of the private-lesson room: a teacher, two students and a stranger.
// Run the worker first: cd workers/tutor && npx wrangler dev --port 8787, then: node workers/tutor/test/room.mjs
const BASE = process.argv[2] || 'ws://127.0.0.1:8787', sleep = ms => new Promise(r => setTimeout(r, ms))
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
const k = hex(crypto.getRandomValues(new Uint8Array(24))), id = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`tutor-room|${k}|10`))).slice(0, 40)
let fails = 0
const ok = (v, l) => { console.log(`${v ? '  ✓' : '  ✗'} ${l}`); if (!v) fails++ }
function client(hello) {
  const c = { all: [], room: null, ws: new WebSocket(`${BASE}/tutor/${id}`) }
  c.ws.onmessage = e => { const m = JSON.parse(e.data); c.all.push(m); if (m.t === 'room') c.room = { ...m, board: m.board || c.room?.board } }
  c.send = m => c.ws.send(JSON.stringify(m)); c.ws.onopen = () => c.send(hello); c.got = t => c.all.filter(m => m.t === t)
  return c
}
const tok = () => crypto.randomUUID()
const danaTok = tok(), dana = client({ t: 'join', token: danaTok, name: 'Dana' }); await sleep(300)
ok(dana.got('wait')[0]?.open === false, 'a student who comes early waits')
const fake = client({ t: 'host', k: 'f'.repeat(48) }); await sleep(300)
ok(fake.got('error')[0]?.code === 'not_host', 'a wrong key does not open the room')
const h = client({ t: 'host', k }); await sleep(400)
ok(h.room?.host && h.room.wait.length === 1 && h.room.wait[0].name === 'Dana', 'the teacher sees who is waiting')
ok(!dana.room && dana.got('wait').at(-1).open === true, 'she still waits to be let in')
dana.send({ t: 'draw', s: { id: 'x1', p: [1, 1, 2, 2] } }); await sleep(100)
ok(!h.got('draw').length, 'nobody draws before being let in')
h.send({ t: 'admit', w: h.room.wait[0].w }); await sleep(200)
ok(dana.room?.name === 'Dana' && h.room.kids[0].on, 'she is in')
const omer = client({ t: 'join', token: tok(), name: 'Omer' }); await sleep(200); h.send({ t: 'admit', w: '*' }); await sleep(200)
ok(!JSON.stringify(omer.all).includes('Dana') && !JSON.stringify(dana.all).includes('Omer'), 'students never see each other’s names')
h.send({ t: 'act', a: { title: 'Times tables', items: [{ q: '3 × 4', a: 12, why: 'secret' }, { q: 'Half?', options: ['1/3', '1/2'], a: 1 }] } }); await sleep(200)
ok(dana.room.act.items.length === 2 && !JSON.stringify(dana.room.act).includes('secret') && dana.room.act.items[0].a === undefined, 'questions arrive without the answers')
dana.send({ t: 'typing', i: 0, v: '1' }); dana.send({ t: 'ans', i: 0, v: '11' }); await sleep(150)
ok(h.got('typing').length === 1 && dana.room.mine[0].ok === false && dana.room.mine[0].a === undefined, 'a wrong first try gives no answer away')
dana.send({ t: 'ans', i: 0, v: '12' }); dana.send({ t: 'ans', i: 1, v: 1 }); omer.send({ t: 'ans', i: 0, v: ' 12 ' }); await sleep(200)
ok(h.got('ans').length === 4 && dana.room.mine[0].ok && omer.room.mine[0].ok, 'the teacher sees every answer live')
dana.send({ t: 'act', a: { title: 'hack', path: '/x' } }); dana.send({ t: 'clear' }); await sleep(150)
ok(h.room.act.title === 'Times tables', 'a student cannot run the lesson')
h.send({ t: 'act', a: { title: 'bad', path: '//evil.com' } }); await sleep(150)
ok(h.got('error').some(e => e.code === 'act'), 'only pages of the site can be opened')
h.send({ t: 'view', v: 'board' }); h.send({ t: 'draw', s: { id: 'a1', c: '#ff0000', w: 6, p: [10, 10, 20, 20] } }); dana.send({ t: 'draw', s: { id: 'b1', t: 'Hello', x: 100, y: 100 } }); await sleep(200)
ok(dana.got('draw').length === 1 && h.got('draw').length === 1 && omer.got('draw').length === 2, 'the board is shared')
dana.ws.close(); await sleep(200); ok(h.room.kids.find(x => x.name === 'Dana').on === false, 'the teacher sees she dropped')
const back = client({ t: 'join', token: danaTok, name: 'Dana' }); await sleep(300)
ok(back.room?.board?.length === 2 && back.room.mine[0]?.ok, 'she comes back without asking, with the board and her answers')
h.send({ t: 'pen', on: false }); await sleep(100); back.send({ t: 'draw', s: { id: 'c1', p: [1, 1, 5, 5] } }); await sleep(100)
ok(!h.got('draw').some(d => d.s.id === 'c1'), 'the teacher can take the pen')
h.send({ t: 'undo', id: 'a1' }); await sleep(150); ok(back.got('undo').length === 1, 'undo reaches everyone')
h.send({ t: 'remove', pid: h.room.kids.find(x => x.name === 'Omer').pid }); await sleep(150); ok(omer.got('out').length === 1, 'the teacher can remove someone')
h.send({ t: 'end' }); await sleep(300)
const acts = h.got('done')[0]?.acts
ok(JSON.stringify(acts?.[0]?.by) === '{"Dana":[1,2]}', `results: first-try answers only ${JSON.stringify(acts)}`)
ok(back.got('ended').length === 1, 'students are told that the lesson is over')
const late = client({ t: 'join', token: danaTok, name: 'Dana' }); await sleep(300); ok(late.got('wait')[0]?.open === false && !late.room, 'nothing is left in the room')
console.log(fails ? `${fails} failed` : 'all good'); process.exit(fails ? 1 : 0)
