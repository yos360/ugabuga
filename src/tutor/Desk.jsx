// The teacher's desk: today's lessons, students, lesson cards and homework. Every rule is checked again on the server (server.js).
import { useCallback, useEffect, useMemo, useState } from 'react'
import { build, GRADES } from './content.js'
import { FREE_STUDENTS, googleEvent } from './core.js'
import { Chooser, Copy, Lesson, studentLink, Student, useDemo } from './Lesson.jsx'
import './tutor.css'
const KEY = 'tutor-key', store = { get: () => { try { return localStorage.getItem(KEY) || '' } catch { return '' } }, set: v => { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY) } catch { /* private window */ } } }
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return '' } }
export async function call(act, body = {}, key = '') {
  const r = await fetch('/api/tutor', { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify({ act, ...body }) }).catch(() => null), d = await r?.json().catch(() => null)
  if (!d?.ok) throw Object.assign(new Error(d?.error || 'any'), { code: d?.error || 'any' })
  return d
}
const wa = text => `https://wa.me/?text=${encodeURIComponent(text)}`
const pad = n => String(n).padStart(2, '0'), localDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const Err = ({ T, code }) => code ? <p className="tu-err" role="alert">{T.e[code] || T.e.any}</p> : null
function Modal({ T, title, onClose, children }) {
  useEffect(() => { const f = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [onClose])
  return <div className="tu-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={e => e.target === e.currentTarget && onClose()}><div><div className="tu-acthead"><h2>{title}</h2><button type="button" className="tu-plain" onClick={onClose} aria-label={T.close}>✕</button></div>{children}</div></div>
}

function SignIn({ T, onDemo, bad }) {
  const [email, setEmail] = useState(''), [sent, setSent] = useState(''), [err, setErr] = useState(bad), [busy, setBusy] = useState(false)
  const go = async e => { e.preventDefault(); setBusy(true); setErr(''); try { await call('login', { email, tz: zone() }); setSent(email) } catch (x) { setErr(x.code) } finally { setBusy(false) } }
  return <div className="tu-in"><h1>{T.in.title}</h1>
    {sent ? <p className="tu-okbox" role="status">{T.in.sent(sent)}</p> : <form onSubmit={go}><p>{T.in.text}</p><input type="email" required dir="ltr" autoComplete="email" placeholder="name@example.com" aria-label="email" value={email} onChange={e => setEmail(e.target.value)} /><button className="tu-go" disabled={busy}>{busy ? T.loading : T.in.button}</button></form>}
    <Err T={T} code={err} /><button type="button" className="tu-linkish" onClick={onDemo}>{T.in.demo}</button></div>
}

function Pass({ T, site, d, onClose }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const buy = async () => { setBusy(true); setErr(''); try { window.location.href = await site.pay(d.teacher) } catch { setErr('any'); setBusy(false) } }
  return <Modal T={T} title={T.limit.title} onClose={onClose}><p>{T.limit.text(T.money(d.plan.price))}</p><ul className="tu-points">{T.limit.points.map(p => <li key={p}>{p}</li>)}</ul><button type="button" className="tu-go wide" disabled={busy} onClick={buy}>{T.limit.button(T.money(d.plan.price))}</button><p className="tu-small">{T.limit.once}</p><Err T={T} code={err} /></Modal>
}

function StudentForm({ T, s = {}, act, onClose }) {
  const [f, setF] = useState({ name: '', email: '', grade: GRADES[2][0], price: '', memo: '', ...s }), [err, setErr] = useState(''), set = k => e => setF({ ...f, [k]: e.target.value })
  const go = async e => { e.preventDefault(); try { await act('student', f); onClose() } catch (x) { setErr(x.code) } }
  return <Modal T={T} title={s.id ? s.name : T.student.add} onClose={onClose}><form className="tu-form" onSubmit={go}>
    <label>{T.student.name}<input required maxLength={40} value={f.name} onChange={set('name')} /></label>
    <label>{T.student.email}<input type="email" dir="ltr" maxLength={120} value={f.email} onChange={set('email')} /><small>{T.student.emailWhy}</small></label>
    <div className="tu-two"><label>{T.student.grade}<select value={f.grade} onChange={set('grade')}>{GRADES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label><label>{T.student.price}<input type="number" min="0" step="any" value={f.price || ''} onChange={set('price')} /></label></div>
    <label>{T.student.memo}<textarea rows="2" maxLength={600} value={f.memo} onChange={set('memo')} /></label>
    {!s.id && <label className="tu-check"><input type="checkbox" required /> {T.student.permit}</label>}
    <Err T={T} code={err} /><button className="tu-go wide">{T.save}</button></form></Modal>
}

function LessonForm({ T, d, l, act, onClose, onSaved }) {
  const t0 = useMemo(() => l ? new Date(l.ts * 1000) : new Date(Math.ceil((Date.now() + 36e5) / 36e5) * 36e5), [l]), [f, setF] = useState({ sids: l?.sids || (d.students.length === 1 ? [d.students[0].id] : []), date: localDate(t0), time: `${pad(t0.getHours())}:${pad(t0.getMinutes())}`, mins: l?.mins || 45, title: l?.title || '', meet: l ? l.meet : d.teacher.meet, weeks: 1, mail: true }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const set = k => e => setF({ ...f, [k]: e.target.value }), flip = id => setF({ ...f, sids: f.sids.includes(id) ? f.sids.filter(x => x !== id) : [...f.sids, id].slice(0, 10) })
  const go = async e => {
    e.preventDefault(); setBusy(true); setErr('')
    try {
      const r = await act('lesson', { id: l?.id, sids: f.sids, ts: Math.floor(new Date(`${f.date}T${f.time}`).getTime() / 1000), mins: f.mins, title: f.title, meet: f.meet, weeks: f.weeks, mail: f.mail })
      // The meeting link is remembered for the next lesson.
      if (f.meet && !d.teacher.meet) await act('teacher', { ...d.teacher, meet: f.meet }).catch(() => {})
      onSaved(r.result)
    } catch (x) { setErr(x.code) } finally { setBusy(false) }
  }
  return <Modal T={T} title={l ? T.edit : T.lesson.add} onClose={onClose}><form className="tu-form" onSubmit={go}>
    <fieldset><legend>{T.lesson.who}</legend><div className="tu-chips">{d.students.map(s => <button key={s.id} type="button" aria-pressed={f.sids.includes(s.id)} onClick={() => flip(s.id)}>{s.name}</button>)}</div></fieldset>
    <div className="tu-two"><label>{T.lesson.when}<input type="date" required value={f.date} onChange={set('date')} /></label><label>&nbsp;<input type="time" required aria-label={T.lesson.when} value={f.time} onChange={set('time')} /></label></div>
    <div className="tu-two"><label>{T.lesson.how}<select value={f.mins} onChange={set('mins')}>{[30, 45, 60, 75, 90, 120].map(m => <option key={m} value={m}>{T.mins(m)}</option>)}</select></label>{!l && <label>{T.lesson.weeks}<select value={f.weeks} onChange={set('weeks')}><option value="1">{T.lesson.once}</option>{[4, 8, 12].map(w => <option key={w} value={w}>{T.lesson.times(w)}</option>)}</select></label>}</div>
    <label>{T.lesson.title}<input maxLength={60} placeholder={T.lesson.titleHint} value={f.title} onChange={set('title')} /></label>
    <label>{T.lesson.meet}<input dir="ltr" placeholder="https://meet.google.com/…" value={f.meet} onChange={set('meet')} /></label>
    <p className="tu-hint"><a className="tu-btn" href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">🎥 {T.lesson.newMeet}</a> {T.lesson.meetHint}</p>
    <Err T={T} code={err} /><button className="tu-go wide" disabled={busy}>{busy ? T.loading : f.mail ? l ? T.lesson.update : T.lesson.save : T.save}</button>
    <label className="tu-check"><input type="checkbox" checked={!f.mail} onChange={e => setF({ ...f, mail: !e.target.checked })} /> {T.lesson.nomail}</label></form></Modal>
}

// What happened to the emails, and the same links to send by hand.
function Sent({ T, mailed = [], room, onClose }) {
  const ok = mailed.filter(m => m[1]).map(m => m[0]), no = mailed.filter(m => !m[1]).map(m => m[0])
  return <Modal T={T} title={T.lesson.links} onClose={onClose}>{mailed.length > 0 && <p className="tu-okbox" role="status">{T.sent(ok, no)}</p>}<ul className="tu-links">{room.names.map(n => <li key={n}><b>{n}</b><Copy T={T} text={studentLink(room.id, n)}>{T.copy}</Copy><a className="tu-btn" target="_blank" rel="noopener noreferrer" href={wa(`${T.hello(n)} ${room.when}\n${T.enter}: ${studentLink(room.id, n)}${room.meet ? `\n${T.video}: ${room.meet}` : ''}`)}>{T.whatsapp}</a></li>)}</ul></Modal>
}

function Finish({ T, l, acts, last, students, act, onClose }) {
  const [note, setNote] = useState(''), [hw, setHw] = useState(null), [choose, setChoose] = useState(false), [charge, setCharge] = useState(true), [mail, setMail] = useState(true), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [res, setRes] = useState(null)
  const again = async () => { const f = last?.from; setHw(f ? await build(f.id, f.title, f.level).catch(() => last.act) : last.act) }
  const go = async e => { e.preventDefault(); setBusy(true); setErr(''); try { setRes((await act('finish', { id: l.id, acts, note, hw: hw || undefined, charge, mail })).result) } catch (x) { setErr(x.code) } finally { setBusy(false) } }
  const summary = n => [T.hello(n), note, acts.length && `${T.did}\n${acts.map(a => `• ${a.title}${a.by[n] ? `: ${T.score(...a.by[n])}` : ''}`).join('\n')}`].filter(Boolean).join('\n\n')
  if (res) return <Modal T={T} title={T.done.saved} onClose={onClose}>{mail && <p className="tu-okbox">{T.sent(res.mailed.filter(m => m[1]).map(m => m[0]), res.mailed.filter(m => !m[1]).map(m => m[0]))}</p>}<ul className="tu-links">{res.mailed.map(([n, , link]) => <li key={n}><b>{n}</b><a className="tu-btn" target="_blank" rel="noopener noreferrer" href={wa(`${summary(n)}${link ? `\n\n${T.hw}: ${link}` : ''}`)}>{T.whatsapp}</a>{link && <Copy T={T} text={link}>{T.hw}</Copy>}</li>)}</ul></Modal>
  return <Modal T={T} title={T.done.title} onClose={onClose}><form className="tu-form" onSubmit={go}>
    <h3>{T.done.did}</h3>{acts.length ? <ul className="tu-did">{acts.map((a, i) => <li key={i}>{a.title}{Object.entries(a.by).map(([n, r]) => <small key={n}>{students.length > 1 ? `${n}: ` : ''}{T.score(...r)}</small>)}</li>)}</ul> : <p>{T.done.nothing}</p>}
    <label>{T.done.note}<textarea rows="3" maxLength={900} placeholder={T.done.noteHint} value={note} onChange={e => setNote(e.target.value)} /></label>
    <fieldset><legend>{T.done.hw}</legend><div className="tu-chips"><button type="button" aria-pressed={!hw} onClick={() => { setHw(null); setChoose(false) }}>{T.done.hwNone}</button>{last && <button type="button" onClick={again}>{T.done.hwSame(last.act.title)}</button>}<button type="button" aria-expanded={choose} onClick={() => setChoose(!choose)}>{T.room.choose}</button></div>{hw && <p className="tu-okbox">📝 {hw.title}</p>}{choose && <Chooser T={T} games={false} grade={students[0]?.grade} busyLabel={T.room.choose} onPick={a => { setHw(a); setChoose(false) }} />}</fieldset>
    <label className="tu-check"><input type="checkbox" checked={charge} onChange={e => setCharge(e.target.checked)} /> {T.done.charge}</label><label className="tu-check"><input type="checkbox" checked={mail} onChange={e => setMail(e.target.checked)} /> {T.done.mail}</label>
    <Err T={T} code={err} /><button className="tu-go wide" disabled={busy}>{busy ? T.loading : T.done.go}</button></form></Modal>
}

function StudentCard({ T, s, d, act, onEdit, onHw }) {
  const [pack, setPack] = useState(null), [said, setSaid] = useState(''), [err, setErr] = useState(''), money = d.money.filter(m => m.sid === s.id), owe = money.filter(m => m.kind === 'pack' && !m.paid).reduce((n, m) => n + m.sum, 0), hw = d.hw.filter(h => h.sid === s.id)
  const run = async (a, b) => { setErr(''); try { return await act(a, b) } catch (x) { setErr(x.code) } }
  return <article className="tu-student"><header><h3>{s.name}</h3><span>{GRADES.find(g => g[0] === s.grade)?.[1]}</span><b className={s.left_n > 0 ? 'ok' : 'no'}>{T.student.left(s.left_n)}</b></header>
    {owe > 0 && <p className="tu-owe">{T.student.owes(T.money(owe))}</p>}{Boolean(s.nomail) && <p className="tu-small">{T.student.nomail}</p>}{s.memo && <p className="tu-small">{s.memo}</p>}
    <div className="tu-do"><button type="button" onClick={() => setPack(pack ? null : { n: 10, sum: s.price * 10 || '', paid: false })}>＋ {T.student.pack}</button><button type="button" onClick={onHw}>📝 {T.student.hw}</button><button type="button" onClick={onEdit}>{T.edit}</button></div>
    {pack && <form className="tu-pack" onSubmit={async e => { e.preventDefault(); if (await run('pack', { sid: s.id, ...pack })) setPack(null) }}><label>{T.student.packN}<input type="number" min="1" max="200" required value={pack.n} onChange={e => setPack({ ...pack, n: e.target.value, sum: s.price ? s.price * e.target.value : pack.sum })} /></label><label>{T.student.packSum}<input type="number" min="0" step="any" value={pack.sum} onChange={e => setPack({ ...pack, sum: e.target.value })} /></label><label className="tu-check"><input type="checkbox" checked={pack.paid} onChange={e => setPack({ ...pack, paid: e.target.checked })} /> {T.student.packPaid}</label><button className="tu-go">{T.save}</button></form>}
    <Err T={T} code={err} />{said && <p className="tu-okbox" role="status">{said}</p>}
    <details><summary>{T.student.history}</summary><ul className="tu-hist">
      {money.slice(0, 30).map(m => <li key={m.id}><span>{T.day(m.ts, d.teacher.tz)}</span><span>{m.kind === 'pack' ? `+${m.n}${m.sum ? `, ${T.money(m.sum)}` : ''}` : `−1 ${T.student.used}`}</span>{m.kind === 'pack' && <button type="button" onClick={() => run('paid', { id: m.id })}>{m.paid ? `✓ ${T.student.paid}` : T.student.unpaid}</button>}<button type="button" aria-label={T.remove} onClick={() => run('unpack', { id: m.id })}>✕</button></li>)}
      {hw.map(h => <li key={h.id}><span>{T.day(h.ts, d.teacher.tz)}</span><span>📝 {h.title}</span><b>{h.res ? `${h.res.n}/${h.res.of}` : T.student.hwWait}</b>{!h.res && <Copy T={T} text={`${window.location.origin}${window.location.pathname}?hw=${h.id}`}>{T.copy}</Copy>}</li>)}</ul>
      <div className="tu-do">{s.email && !s.nomail && <button type="button" onClick={async () => { const r = await run('ask', { sid: s.id }); if (r) setSaid(r.result.mailed ? T.student.asked : T.student.noask) }}>{T.student.ask}</button>}<a className="tu-btn" target="_blank" rel="noopener noreferrer" href={wa(`${T.hello(s.name)} ${T.askBody(d.teacher.name || d.teacher.email, s.left_n, owe ? T.money(owe) : '')}${d.teacher.pay ? `\n${d.teacher.pay}` : ''}`)}>{T.whatsapp}</a><button type="button" className="no" onClick={() => window.confirm(T.student.sure(s.name)) && run('unstudent', { id: s.id })}>{T.student.del}</button></div></details></article>
}

function Settings({ T, d, act, onOut }) {
  const [f, setF] = useState(d.teacher), [said, setSaid] = useState(false), [err, setErr] = useState(''), [del, setDel] = useState(''), set = k => e => { setSaid(false); setF({ ...f, [k]: e.target.value }) }
  return <><form className="tu-form tu-card" onSubmit={async e => { e.preventDefault(); setErr(''); try { await act('teacher', { ...f, tz: zone() || f.tz }); setSaid(true) } catch (x) { setErr(x.code) } }}>
    <label>{T.set.name}<input required maxLength={40} value={f.name} onChange={set('name')} /></label><label>{T.set.meet}<input dir="ltr" placeholder="https://meet.google.com/…" value={f.meet} onChange={set('meet')} /></label><label>{T.set.pay}<input maxLength={200} placeholder={T.set.payHint} value={f.pay} onChange={set('pay')} /></label>
    <Err T={T} code={err} /><button className="tu-go">{T.save}</button>{said && <span role="status"> {T.set.saved}</span>}</form>
    <p className="tu-small">{T.set.data}</p><p className="tu-small" dir="auto">{d.teacher.email} <button type="button" onClick={async () => { await act('out').catch(() => {}); onOut() }}>{T.out}</button></p>
    <details className="tu-small"><summary>{T.set.erase}</summary><p>{T.set.eraseText}</p><input dir="ltr" aria-label="email" value={del} onChange={e => setDel(e.target.value)} /> <button type="button" className="no" disabled={del.trim().toLowerCase() !== d.teacher.email} onClick={async () => { try { await act('erase', { email: del }); onOut() } catch (x) { setErr(x.code) } }}>{T.set.eraseDo}</button></details></>
}

export function Desk({ T, site }) {
  const [key, setKey] = useState(store.get), [d, setD] = useState(null), [err, setErr] = useState(''), [tab, setTab] = useState('lessons'), [pop, setPop] = useState(null), [live, setLive] = useState(null), [demo, startDemo, stopDemo] = useDemo(), [demoEnd, setDemoEnd] = useState(null)
  const close = useCallback(() => setPop(null), [])
  const act = useCallback(async (a, b) => { try { const r = await call(a, b, key); if (r.teacher) setD(r); return r } catch (x) { if (x.code === 'limit') setPop({ k: 'pass' }); if (x.code === 'in') { store.set(''); setKey('') } throw x } }, [key])
  // The email's link: #in=<one-time key>. It is taken out of the address at once.
  useEffect(() => {
    const one = window.location.hash.match(/^#in=([a-f0-9]{48})$/)?.[1]
    if (one) { window.history.replaceState(null, '', window.location.pathname); call('enter', { k: one }).then(r => { store.set(r.key); setErr(''); setKey(r.key) }, x => setErr(x.code)) }
    if (/[?&]try\b/.test(window.location.search)) startDemo()
  }, [startDemo])
  useEffect(() => { if (!key) { setD(null); return } act('me').catch(x => x.code !== 'in' && setErr(x.code)) }, [key, act])
  // Back from paying: the payment notice may come a few seconds later.
  useEffect(() => { if (!key || !/[?&]paid=/.test(window.location.search)) return; let n = 0; const t = setInterval(async () => { const r = await act('me').catch(() => null); if (r?.plan.paid || ++n > 8) clearInterval(t) }, 2500); return () => clearInterval(t) }, [key, act])
  useEffect(() => { const f = () => document.visibilityState === 'visible' && key && !live && act('me').catch(() => {}); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f) }, [key, live, act])

  if (demo) return <><Lesson T={T} site={site} lesson={demo} demo onLeave={stopDemo} onDone={acts => { stopDemo(); setDemoEnd(acts) }} /></>
  if (demoEnd && !d) return <div className="tu" dir={T.dir}><div className="tu-in"><h1>{T.done.title}</h1><ul className="tu-did">{demoEnd.map((a, i) => <li key={i}>{a.title}{Object.entries(a.by).map(([n, r]) => <small key={n}>{n}: {T.score(...r)}</small>)}</li>)}</ul><p>{T.done.demo}</p><button type="button" className="tu-go" onClick={() => setDemoEnd(null)}>{T.done.signup}</button></div></div>
  if (!key) return <div className="tu" dir={T.dir}><SignIn key={err} T={T} bad={err} onDemo={startDemo} /></div>
  if (!d) return <div className="tu" dir={T.dir}><p className="tu-center" role="status">{err ? T.e[err] || T.e.any : T.loading}</p></div>
  const tz = d.teacher.tz, who = l => l.sids.map(x => d.students.find(s => s.id === x)).filter(Boolean), now = Date.now() / 1000
  if (live) { const l = live, ss = who(l); return <Lesson T={T} site={site} lesson={l} meet={l.meet} grade={ss[0]?.grade} names={ss.map(s => s.name)} onLeave={() => setLive(null)} onDone={(acts, last) => { setLive(null); setPop({ k: 'finish', l, acts: acts || [], last }) }} /> }
  const planned = d.lessons.filter(l => l.status === 'planned' && l.ts + l.mins * 60 > now - 6 * 3600), past = d.lessons.filter(l => !planned.includes(l)).reverse(), [next, ...later] = planned
  const addStudent = () => !d.plan.paid && d.students.length >= FREE_STUDENTS ? setPop({ k: 'pass' }) : setPop({ k: 'student' })
  const title = l => l.title || who(l).map(s => s.name).join(', '), links = l => ({ id: l.id, names: who(l).map(s => s.name), when: T.when(l.ts, tz), meet: l.meet })
  const row = (l, big) => <li key={l.id} className={big ? 'big' : ''}><time><b>{T.clock(l.ts, tz)}</b><span>{T.dayLong(l.ts, tz)}</span></time><div><h3>{title(l)}</h3><p>{l.title ? `${who(l).map(s => s.name).join(', ')}, ` : ''}{T.mins(l.mins)}</p>
    <div className="tu-do"><button type="button" className="tu-go" onClick={() => setLive(l)}>{T.lesson.start}</button><button type="button" onClick={() => setPop({ k: 'sent', room: links(l) })}>🔗 {T.lesson.links}</button><button type="button" onClick={() => setPop({ k: 'lesson', l })}>{T.edit}</button>
      <a className="tu-btn" target="_blank" rel="noopener noreferrer" href={googleEvent({ title: title(l), ts: l.ts, min: l.mins, about: who(l).map(s => `${s.name}: ${studentLink(l.id, s.name)}`).join('\n'), where: l.meet, guests: [] })}>{T.lesson.gcal}</a>
      <button type="button" className="no" onClick={async () => { if (window.confirm(T.lesson.sure)) try { await act('cancel', { id: l.id }) } catch (x) { setErr(x.code) } }}>{T.lesson.cancel}</button></div></div></li>
  const fresh = !d.teacher.name || !d.students.length || !d.lessons.length
  return <div className="tu" dir={T.dir}>
    <header className="tu-top"><h1>{T.name}</h1><nav>{Object.entries(T.tabs).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</nav>
      <p className="tu-small">{d.plan.paid ? T.passUntil(T.day(d.plan.until, tz)) : <>{T.free} <button type="button" className="tu-linkish" onClick={() => setPop({ k: 'pass' })}>{T.limit.button(T.money(d.plan.price))}</button></>}</p></header>
    <Err T={T} code={err} />
    {fresh && tab === 'lessons' && <section className="tu-card"><h2>{T.welcome.title}</h2><ol className="tu-steps">
      <li className={d.teacher.name ? 'done' : ''}>{T.welcome.a}{!d.teacher.name && <form onSubmit={e => { e.preventDefault(); act('teacher', { ...d.teacher, name: new FormData(e.target).get('n'), tz: zone() || tz }).catch(x => setErr(x.code)) }}><input name="n" required maxLength={40} aria-label={T.set.name} placeholder={T.set.name} /><button className="tu-go">{T.save}</button></form>}</li>
      <li className={d.students.length ? 'done' : ''}><button type="button" disabled={!d.teacher.name} className={d.teacher.name && !d.students.length ? 'tu-go' : ''} onClick={addStudent}>{T.welcome.b}</button></li><li><button type="button" disabled={!d.students.length} className={d.students.length ? 'tu-go' : ''} onClick={() => setPop({ k: 'lesson' })}>{T.welcome.c}</button></li></ol></section>}
    {tab === 'lessons' && !fresh && <><button type="button" className="tu-mark" onClick={() => setPop({ k: 'lesson' })}>＋ {T.lesson.add}</button>
      {next ? <><h2>{T.lesson.next}</h2><ul className="tu-day">{row(next, true)}</ul></> : <p>{T.lesson.none}</p>}{later.length > 0 && <><h2>{T.lesson.later}</h2><ul className="tu-day">{later.map(l => row(l))}</ul></>}
      {past.length > 0 && <details><summary>{T.lesson.past} ({past.length})</summary><ul className="tu-hist">{past.map(l => <li key={l.id}><span>{T.day(l.ts, tz)}</span><span>{title(l)}{l.done?.acts?.length ? `: ${l.done.acts.map(a => a.title).join(' · ')}` : ''}</span>{l.status === 'canceled' && <b>{T.lesson.canceled}</b>}{l.status === 'planned' && <button type="button" onClick={() => setPop({ k: 'finish', l, acts: [] })}>{T.room.end}</button>}</li>)}</ul></details>}</>}
    {tab === 'students' && <><button type="button" className="tu-mark" onClick={addStudent}>＋ {T.student.add}</button>{!d.students.length && <p>{T.student.none}</p>}<div className="tu-students">{d.students.map(s => <StudentCard key={s.id} T={T} s={s} d={d} act={act} onEdit={() => setPop({ k: 'student', s })} onHw={() => setPop({ k: 'hw', s })} />)}</div></>}
    {tab === 'settings' && <Settings T={T} d={d} act={act} onOut={() => { store.set(''); setKey('') }} />}
    {pop?.k === 'pass' && <Pass T={T} site={site} d={d} onClose={close} />}
    {pop?.k === 'student' && <StudentForm T={T} s={pop.s} act={act} onClose={close} />}
    {pop?.k === 'lesson' && <LessonForm T={T} d={d} l={pop.l} act={act} onClose={close} onSaved={r => { const sids = null; setPop({ k: 'saved', id: r.id, mailed: r.mailed, sids }) }} />}
    {pop?.k === 'saved' && (() => { const l = d.lessons.find(x => x.id === pop.id); return l ? <Sent T={T} mailed={pop.mailed} room={links(l)} onClose={close} /> : null })()}
    {pop?.k === 'sent' && <Sent T={T} room={pop.room} onClose={close} />}
    {pop?.k === 'finish' && <Finish T={T} l={pop.l} acts={pop.acts} last={pop.last} students={who(pop.l)} act={act} onClose={close} />}
    {pop?.k === 'hw' && <Modal T={T} title={`${T.student.hw}: ${pop.s.name}`} onClose={close}><Chooser T={T} games={false} grade={pop.s.grade} busyLabel={T.student.hwSend} onPick={async a => { try { const r = await act('homework', { sid: pop.s.id, act: a }); setPop({ k: 'hwsent', s: pop.s, a, r: r.result }) } catch (x) { setErr(x.code); close() } }} /></Modal>}
    {pop?.k === 'hwsent' && <Modal T={T} title={pop.a.title} onClose={close}><p className="tu-okbox">{T.sent(pop.r.mailed ? [pop.s.name] : [], pop.r.mailed ? [] : [pop.s.name])}</p><div className="tu-do"><Copy T={T} text={pop.r.link}>{T.copy}</Copy><a className="tu-btn" target="_blank" rel="noopener noreferrer" href={wa(`${T.hello(pop.s.name)} ${T.hw}: ${pop.r.link}`)}>{T.whatsapp}</a></div></Modal>}
  </div>
}

function Homework({ T, id }) {
  const [h, setH] = useState(null), [err, setErr] = useState(''), [v, setV] = useState({}), [r, setR] = useState(null), [busy, setBusy] = useState(false)
  useEffect(() => { call('hw', { id }).then(setH, x => setErr(x.code)) }, [id])
  useEffect(() => { if (r) document.querySelector('.tu-homework')?.scrollIntoView() }, [r])
  if (!h) return <p className="tu-center" role="status">{err ? T.e[err] || T.e.any : T.loading}</p>
  const n = h.act.items.length, empty = h.act.items.filter((_, i) => !String(v[i] ?? '').trim()).length
  const go = async e => { e.preventDefault(); if (empty && !window.confirm(T.home.missing(empty))) return; setBusy(true); try { setR(await call('hwdone', { id, v: h.act.items.map((_, i) => v[i] ?? '') })) } catch (x) { setErr(x.code) } finally { setBusy(false) } }
  return <form className="tu-homework" onSubmit={go}><h1>{T.home.title} {h.name}</h1><h2>{h.act.title}</h2>
    {r ? <p className="tu-all" role="status">🎉 {T.home.result(r.n, r.of)}. {h.done ? '' : T.home.sent}</p> : <p>{h.done ? T.home.already : T.home.intro}</p>}
    {h.act.text && <div className="tu-text" dir="auto">{h.act.text.map((p, i) => <p key={i}>{p}</p>)}</div>}
    <ol>{h.act.items.map((x, i) => <li key={i} className={r ? r.ok[i] ? 'ok' : 'no' : ''}><p className="tu-hq"><span dir={x.ltr ? 'ltr' : 'auto'} className={x.ltr ? 'tu-ltr' : ''}>{x.q}</span></p>
      {x.options ? <div className="tu-opts">{x.options.map((o, k) => <label key={k} className={r && r.right[i] === o ? 'ok' : r && v[i] === k ? 'no' : v[i] === k ? 'on' : ''}><input type="radio" name={`q${i}`} disabled={Boolean(r)} checked={v[i] === k} onChange={() => setV({ ...v, [i]: k })} /> <bdi>{o}</bdi></label>)}</div> : <input dir="ltr" autoComplete="off" maxLength={40} disabled={Boolean(r)} aria-label={T.home.yours} value={v[i] ?? ''} onChange={e => setV({ ...v, [i]: e.target.value })} />}
      {r && !r.ok[i] && !x.options && <b dir="auto">{T.kid.was(r.right[i])}</b>}{r?.why[i] && <p className="tu-small" dir="auto">{r.why[i]}</p>}</li>)}</ol>
    <Err T={T} code={err} />{!r && <button className="tu-go wide" disabled={busy || empty === n}>{busy ? T.loading : T.home.finish}</button>}</form>
}
function Stop({ T, id }) { const [ok, setOk] = useState(false); return <div className="tu-in"><h1>{T.stop.title}</h1>{ok ? <p className="tu-okbox" role="status">{T.stop.done}</p> : <><p>{T.stop.text}</p><button type="button" className="tu-go" onClick={() => call('stop', { id }).then(() => setOk(true), () => {})}>{T.stop.button}</button></>}</div> }

// One address for everything: ?room#<id> a lesson, ?hw=<id> homework, ?stop=<id> no more emails, otherwise the teacher's desk.
export default function Tutor({ T, site }) {
  const q = new URLSearchParams(window.location.search)
  // No ads and no offers anywhere a teacher or a student is at work.
  useEffect(() => { document.body.classList.add('tu-page'); return () => document.body.classList.remove('tu-page') }, [])
  if (q.has('room')) return <Student T={T} site={site} />
  if (q.get('hw')) return <div className="tu" dir={T.dir}><Homework T={T} id={q.get('hw')} /></div>
  if (q.get('stop')) return <div className="tu" dir={T.dir}><Stop T={T} id={q.get('stop')} /></div>
  return <Desk T={T} site={site} />
}
