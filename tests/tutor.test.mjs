import { test } from 'node:test'
import assert from 'node:assert/strict'
import { d1 } from './helpers/d1.mjs'
import { addDays, cleanAct, hideAnswers, ics, line, meetLink, right, roomOf } from '../src/tutor/core.js'
import { freshTables, handle, passPaid, tick } from '../src/tutor/server.js'
import { tutorSite } from '../src/tutor/ug.js'
import { build, GRADES, subjects, topics } from '../src/tutor/content.js'

const setup = () => {
  freshTables()
  const mails = [], env = { DB: d1(), RESEND_API_KEY: 'x', MAIL_FROM: 'עוגה בוגה <hi@ugabuga.co.il>' }, site = { ...tutorSite(env), send: async (_e, m) => { mails.push(m); return true } }
  const post = async (act, body = {}, key = '') => { const r = await handle(env, site, new Request('https://ugabuga.co.il/api/tutor', { method: 'POST', headers: { origin: 'https://ugabuga.co.il', ...(key ? { authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify({ act, ...body }) })); return { status: r.status, ...await r.json() } }
  const enter = async email => { await post('login', { email, tz: 'Asia/Jerusalem' }); return (await post('enter', { k: mails.at(-1).button[0].split('#in=')[1] })).key }
  return { mails, env, site, post, enter }
}
const soon = h => Math.floor(Date.now() / 1000) + h * 3600

test('one student is free, the second needs the pass, and the pass is thirty days counted once', async () => {
  const { env, site, post, enter } = setup(), k = await enter('rina@example.com')
  assert.equal((await post('me')).status, 401)
  assert.equal((await post('student', { name: 'נועה', email: 'mom@example.com' }, k)).ok, true)
  const two = await Promise.all([post('student', { name: 'ב' }, k), post('student', { name: 'ג' }, k)])
  assert.deepEqual(two.map(r => r.error), ['limit', 'limit'])
  const t = (await post('me', {}, k)).teacher.id
  assert.equal(await passPaid(env, site, t, 'o1'), true); assert.equal(await passPaid(env, site, t, 'o1'), false)
  const me = await post('student', { name: 'איתי' }, k)
  assert.equal(me.students.length, 2); assert.ok(me.plan.paid && me.plan.until - soon(0) <= 30 * 86400 + 5)
  // The pass ended: nothing is deleted, and new lessons wait for a new pass.
  env.DB.raw.exec('UPDATE tut_teachers SET until = 1')
  assert.equal((await post('lesson', { sids: [me.students[0].id], ts: soon(5), mins: 45 }, k)).error, 'limit')
  assert.equal((await post('me', {}, k)).students.length, 2)
})

test('the sign-in link works once, and one teacher never reaches another one\'s students', async () => {
  const { mails, post, enter } = setup(), a = await enter('a@example.com'), used = mails.at(-1).button[0].split('#in=')[1]
  assert.equal((await post('enter', { k: used })).error, 'link')
  const s = (await post('student', { name: 'נועה' }, a)).students[0], b = await enter('b@example.com')
  for (const [act, body] of [['student', { id: s.id, name: 'x' }], ['unstudent', { id: s.id }], ['pack', { sid: s.id, n: 5 }], ['ask', { sid: s.id }], ['lesson', { sids: [s.id], ts: soon(5) }]]) assert.equal((await post(act, body, b)).ok, false, act)
  assert.equal((await post('me', {}, a)).students[0].name, 'נועה')
})

test('a lesson: invitation with a calendar file, change, cancel, and a reminder that goes out once', async () => {
  const { mails, env, site, post, enter } = setup(), k = await enter('rina@example.com')
  await post('teacher', { name: 'רינה', meet: 'meet.google.com/abc-defg-hij', tz: 'Asia/Jerusalem' }, k)
  const s = (await post('student', { name: 'נועה', email: 'mom@example.com' }, k)).students[0], ts = soon(30)
  const r = await post('lesson', { sids: [s.id], ts, mins: 45, title: 'חשבון', meet: 'https://meet.google.com/abc-defg-hij', weeks: 4 }, k)
  assert.deepEqual(r.result.mailed, [['נועה', true]]); assert.equal(r.lessons.length, 4)
  const m = mails.at(-1), file = Buffer.from(m.attach.content, 'base64').toString()
  assert.equal(m.to, 'mom@example.com'); assert.equal(m.replyTo, 'rina@example.com'); assert.equal(m.more[0], 'https://meet.google.com/abc-defg-hij')
  assert.match(m.button[0], /one-on-one\/desk\?room#[a-f0-9]{40}~/); assert.equal(file.match(/BEGIN:VEVENT/g).length, 4); assert.match(file, /METHOD:REQUEST/)
  const l = r.lessons[0]
  assert.equal(await roomOf(l.k), l.id); assert.ok(!m.button[0].includes(l.k), 'the teacher\'s key is never in an email')
  await post('lesson', { id: l.id, sids: [s.id], ts: ts + 3600, mins: 45, title: 'חשבון', meet: '' }, k); assert.match(mails.at(-1).subject, /^שינוי/)
  env.DB.raw.exec(`UPDATE tut_lessons SET ts = ${soon(2)}, created = 1 WHERE id = '${l.id}'`)
  assert.equal(await tick(env, site), 1); assert.equal(await tick(env, site), 0); assert.match(mails.at(-1).subject, /^תזכורת/)
  await post('cancel', { id: r.lessons[1].id }, k); assert.match(Buffer.from(mails.at(-1).attach.content, 'base64').toString(), /METHOD:CANCEL/)
  const n = mails.length; await post('stop', { id: s.id }); await post('invite', { id: r.lessons[2].id }, k); assert.equal(mails.length, n, 'no more emails after a stop')
})

test('the end of a lesson: one lesson off the card, homework that checks itself, a summary, and it cannot be ended twice', async () => {
  const { mails, post, enter } = setup(), k = await enter('rina@example.com'), s = (await post('student', { name: 'נועה', email: 'mom@example.com' }, k)).students[0]
  await post('pack', { sid: s.id, n: 10, sum: 1200 }, k)
  const l = (await post('lesson', { sids: [s.id], ts: soon(1), mins: 45, mail: false }, k)).lessons[0], hw = { title: 'כפל', items: [{ q: '3 × 4', a: '12' }, { q: 'חצי?', options: ['1/3', '1/2'], a: 1 }] }
  const r = await post('finish', { id: l.id, acts: [{ title: 'לוח הכפל', by: { נועה: [7, 8] } }], note: 'היה מצוין https://spam.example', hw }, k)
  assert.equal(r.students[0].left_n, 9); assert.match(mails.at(-1).lines.join(' '), /7 מתוך 8/); assert.ok(!mails.at(-1).lines.join(' ').includes('spam.example'))
  assert.equal((await post('finish', { id: l.id, acts: [] }, k)).error, 'closed')
  const id = r.hw[0].id, h = await post('hw', { id })
  assert.equal(h.name, 'נועה'); assert.ok(h.act.items.every(i => i.a === undefined))
  assert.equal((await post('hwdone', { id, v: ['12', '0'] })).n, 1); await post('hwdone', { id, v: ['12', '1'] })
  assert.equal((await post('me', {}, k)).hw[0].res.n, 1, 'the first try is the one the teacher sees')
  const pay = (await post('me', {}, k)).money.find(x => x.kind === 'pack'); assert.equal((await post('paid', { id: pay.id }, k)).money.find(x => x.id === pay.id).paid > 0, true)
  const gone = await post('unstudent', { id: s.id }, k); assert.deepEqual([gone.students.length, gone.lessons.length, gone.money.length, gone.hw.length], [0, 0, 0, 0])
})

test('links, answers, times and the calendar file', () => {
  assert.equal(meetLink('abc-defg-hij'), 'https://meet.google.com/abc-defg-hij'); assert.equal(meetLink('https://us02web.zoom.us/j/123?pwd=a'), 'https://us02web.zoom.us/j/123?pwd=a')
  for (const x of ['https://meet.google.com.evil.com/abc-defg-hij', 'javascript:alert(1)', 'https://meet.google.com/new', 'https://evil.com/meet.google.com']) assert.equal(meetLink(x), '', x)
  assert.equal(line('נועה http://x.co <b>', 40), 'נועה b')
  assert.ok(right({ a: '2/4' }, '1/2') && right({ a: '0.5' }, '.5') === false && right({ a: 12 }, ' 12 ') && !right({ a: 12 }, '') && right({ a: 1, options: ['a', 'b'] }, '1'))
  assert.equal(cleanAct({ title: 'x', path: '//evil.com' }), null); assert.ok(!JSON.stringify(hideAnswers(cleanAct({ title: 'x', items: [{ q: 'q', a: 'zzz', why: 'zzz' }] }))).includes('zzz'))
  const before = Date.UTC(2027, 2, 24, 15) / 1000 // a Wednesday, 17:00 in Jerusalem; the clock changes on 26.3.2027
  assert.equal(addDays(before, 7, 'Asia/Jerusalem') - before, 7 * 86400 - 3600)
  for (const l of ics([{ id: 'a', ts: before, min: 45, title: 'שיעור עם רינה, חשבון; '.repeat(6), about: 'א\nב' }], { domain: 'x', name: 'ר', from: 'a@x', to: 'b@x' }).split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75)
})

test('every topic opens a real activity in every level, with answers that check', async () => {
  for (const [g] of GRADES) for (const s of subjects(g)) {
    const l = await topics(g, s.id)
    assert.ok(l.length, `${g} ${s.id}`)
    for (const t of s.id === 'math' ? l : l.slice(0, 3)) for (const n of t.levels ? [1, 2, 3] : [2]) {
      const a = cleanAct(await build(t.id, t.title, n))
      assert.ok(a, `${t.id} ${n}`)
      for (const x of a.items || []) assert.ok(!/NaN|undefined/.test(x.q + x.a) && right(x, x.options ? x.a : x.a), `${t.id}: ${x.q}`)
    }
  }
})
