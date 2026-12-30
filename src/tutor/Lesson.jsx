// A lesson from both sides: the teacher's room (Lesson) and the student's (Student). A student needs only the link and a first name.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { build, GRADES, subjects, topics } from './content.js'
import { cleanAct, meetLink, randomKey, roomOf } from './core.js'
import { useRoom } from './conn.js'
import { HostAct, KidAct } from './Act.jsx'
import { textStroke } from './Board.jsx'
const Board = lazy(() => import('./Board.jsx'))
const keep = { get(k) { try { return localStorage.getItem(k) || '' } catch { return '' } }, set(k, v) { try { localStorage.setItem(k, v) } catch { /* private window */ } } }
export const copy = async t => { try { await navigator.clipboard.writeText(t); return true } catch { return false } }
export function Copy({ T, text, children, className = '' }) { const [ok, setOk] = useState(false); return <button type="button" className={className} onClick={async () => { if (await copy(text)) { setOk(true); setTimeout(() => setOk(false), 1800) } else window.prompt('', text) }}>{ok ? `✓ ${T.copied}` : children}</button> }
export const studentLink = (room, name = '') => `${window.location.origin}${window.location.pathname}?room#${room}${name ? `~${encodeURIComponent(name)}` : ''}`

// Grade, subject, topic, level: two or three taps and the activity is open for everyone.
export function Chooser({ T, grade: g0, onPick, busyLabel, games = true }) {
  const [grade, setGrade] = useState(() => GRADES.some(g => g[0] === g0) ? g0 : GRADES[2][0]), [subject, setSubject] = useState('math'), [list, setList] = useState(null), [busy, setBusy] = useState(false), [own, setOwn] = useState(null)
  const subs = subjects(grade).filter(s => games || s.id !== 'games'), sub = subs.some(s => s.id === subject) ? subject : subs[0].id
  useEffect(() => { let on = true; setList(null); topics(grade, sub).then(l => on && setList(l), () => on && setList([])); return () => { on = false } }, [grade, sub])
  const pick = async (t, level) => { setBusy(true); try { const a = cleanAct(await build(t.id, t.title, level)); if (a) onPick(a, { id: t.id, title: t.title, level }) } finally { setBusy(false) } }
  return <div className="tu-choose">
    <div className="tu-chips"><select value={grade} aria-label={T.student.grade} onChange={e => setGrade(e.target.value)}>{GRADES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      {subs.map(s => <button key={s.id} type="button" aria-pressed={sub === s.id && !own} onClick={() => { setSubject(s.id); setOwn(null) }}><span aria-hidden="true">{s.emoji}</span> {s.label}</button>)}
      <button type="button" aria-pressed={Boolean(own)} onClick={() => setOwn({ q: '', a: '' })}>✍️ {T.room.own}</button></div>
    {own ? <form className="tu-own" onSubmit={e => { e.preventDefault(); const a = cleanAct({ title: T.room.own, items: [{ q: own.q, a: own.a }] }); if (a) onPick(a, null) }}>
      <label>{T.room.ownQ}<input required dir="auto" maxLength={300} value={own.q} onChange={e => setOwn({ ...own, q: e.target.value })} /></label><label>{T.room.ownA}<input required dir="auto" maxLength={40} value={own.a} onChange={e => setOwn({ ...own, a: e.target.value })} /></label><button className="tu-go">{busyLabel || T.room.open}</button></form>
      : !list ? <p>{T.loading}</p> : <ul className="tu-topics" aria-busy={busy}>{list.map(t => <li key={t.id}><span>{t.emoji} {t.title}</span><span className="tu-levels">{t.levels ? T.room.levels.map((l, i) => <button key={l} type="button" disabled={busy} onClick={() => pick(t, i + 1)}>{l}</button>) : <button type="button" disabled={busy} onClick={() => pick(t, 2)}>{busyLabel || T.room.open}</button>}</span></li>)}</ul>}
  </div>
}

const Frame = ({ act, src }) => <iframe className="tu-frame" title={act.title} src={src(act.path)} allow="autoplay; fullscreen; microphone" />

export function Lesson({ T, site, lesson, meet, grade, names = [], demo, onDone, onLeave }) {
  const [last, setLast] = useState(null), [ending, setEnding] = useState(false), [open, setOpen] = useState(false)
  const hello = useMemo(() => ({ t: 'host', k: lesson.k }), [lesson.k]), room = useRoom(lesson.id, hello, acts => onDone(acts, last))
  const { state: s, status, send, typing } = room, video = meetLink(meet), Q = T.room
  const showAct = s?.act && s.view === 'act', toBoard = x => { const k = textStroke(x.options ? `${x.q}\n${x.options.map((o, i) => `${i + 1}. ${o}`).join('\n')}` : x.q); room.board.current.list.push(k); send({ t: 'draw', s: k }); send({ t: 'view', v: 'board' }) }
  useEffect(() => { document.body.classList.add('tu-full'); return () => document.body.classList.remove('tu-full') }, [])
  if (!s) return <div className="tu-room" dir={T.dir}><p className="tu-center">{status === 'failed' ? Q.failed : T.loading}</p><button type="button" className="tu-plain" onClick={onLeave}>{T.back}</button></div>
  return <div className="tu-room" dir={T.dir}>
    <header className="tu-bar"><button type="button" className="tu-plain" onClick={onLeave} aria-label={T.back}>✕</button><b>{lesson.title || (demo ? Q.demo : T.name)}</b>
      <span className="tu-tabs2"><button type="button" aria-pressed={!showAct} onClick={() => send({ t: 'view', v: 'board' })}>{Q.board}</button><button type="button" aria-pressed={Boolean(showAct)} disabled={!s.act} onClick={() => send({ t: 'view', v: 'act' })}>{Q.act}</button></span>
      <button type="button" className="tu-mark" onClick={() => setOpen(!open)} aria-expanded={open}>＋ {s.act ? Q.chooseMore : Q.choose}</button>
      {video && <a className="tu-btn" href={video} target="_blank" rel="noopener noreferrer">🎥 {Q.video}</a>}
      <button type="button" className="tu-end" onClick={() => setEnding(true)}>{Q.end}</button></header>
    {status !== 'open' && <p className="tu-warn" role="status">{status === 'failed' ? Q.failed : Q.reconnect}</p>}
    {s.wait.length > 0 && <div className="tu-wait" role="alert">{s.wait.map(w => <span key={w.w}>👋 <b>{w.name}</b> <button type="button" className="tu-go" onClick={() => send({ t: 'admit', w: w.w })}>{Q.let}</button> <button type="button" onClick={() => send({ t: 'refuse', w: w.w })}>{Q.refuse}</button></span>)}{s.wait.length > 1 && <button type="button" className="tu-go" onClick={() => send({ t: 'admit', w: '*' })}>{Q.letAll}</button>}</div>}
    <div className="tu-stage">
      <main>{open && <div className="tu-pop"><Chooser T={T} grade={grade} onPick={(a, from) => { send({ t: 'act', a }); if (a.items) setLast({ act: a, from }); setOpen(false) }} /></div>}
        {!open && (showAct ? s.act.path ? <><div className="tu-acthead"><h2>{s.act.title}</h2><p>{Q.page}</p><button type="button" onClick={() => send({ t: 'close' })}>{Q.closeAct}</button></div><Frame act={s.act} src={site.frame} /></> : <HostAct T={T} act={s.act} kids={s.kids} at={s.at} typing={typing} send={send} toBoard={toBoard} /> : <Suspense fallback={null}><Board T={T} room={room} can host /></Suspense>)}</main>
      <aside className="tu-kids">{s.kids.map(k => <div key={k.pid} className={k.on ? 'on' : ''}><b>{k.name}</b> {!k.on && <small>{Q.off}</small>}<button type="button" title={Q.remove} aria-label={`${Q.remove}: ${k.name}`} onClick={() => send({ t: 'remove', pid: k.pid })}>✕</button></div>)}
        {!s.kids.length && <p>{demo ? Q.tryLink : Q.alone}</p>}
        {(names.length ? names : ['']).map(n => <Copy key={n} T={T} text={studentLink(lesson.id, n)}>🔗 {n ? `${Q.invite}: ${n}` : Q.invite}</Copy>)}
        <label className="tu-check"><input type="checkbox" checked={s.pen} onChange={e => send({ t: 'pen', on: e.target.checked })} /> {Q.pen}</label></aside>
    </div>
    {ending && <div className="tu-modal" role="dialog" aria-modal="true" aria-label={T.done.title}><div><h2>{T.done.title}?</h2><div className="tu-nav"><button type="button" onClick={() => setEnding(false)}>{T.done.back}</button><button type="button" className="tu-go" disabled={status !== 'open'} onClick={() => send({ t: 'end' })}>{Q.end}</button></div></div></div>}
  </div>
}

export function Student({ T, site }) {
  const [room, given] = window.location.hash.slice(1).split('~'), valid = /^[a-f0-9]{40}$/.test(room)
  const [name, setName] = useState(() => { try { return decodeURIComponent(given || '') || keep.get('tutor-name') } catch { return '' } }), [go, setGo] = useState(() => { try { return sessionStorage.getItem('tutor-go') === room } catch { return false } }), token = useRef('')
  if (!token.current && valid) { token.current = keep.get(`tutor-t-${room.slice(0, 12)}`) || randomKey(16); keep.set(`tutor-t-${room.slice(0, 12)}`, token.current) }
  const hello = useMemo(() => go ? { t: 'join', token: token.current, name: name.trim() } : null, [go, name]), r = useRoom(valid && go ? room : '', hello), { state: s, send, over, wait, status } = r
  useEffect(() => { document.body.classList.add('tu-full'); return () => document.body.classList.remove('tu-full') }, [])
  const say = t => <div className="tu-room tu-kidroom" dir={T.dir}><p className="tu-center" role="status">{t}</p></div>
  if (!valid) return say(T.e.link)
  if (!go) return <div className="tu-room tu-kidroom" dir={T.dir}><form className="tu-hi" onSubmit={e => { e.preventDefault(); if (name.trim()) { keep.set('tutor-name', name.trim()); try { sessionStorage.setItem('tutor-go', room) } catch { /* private window */ } setGo(true) } }}><h1>{T.kid.hi}</h1><label>{T.kid.name}<input required maxLength={40} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} /></label><button className="tu-go">{T.kid.go}</button></form></div>
  if (over) return say(over === 'out' ? T.kid.out : over === 'replaced' ? T.kid.replaced : T.kid.ended)
  if (!s) return say(wait ? wait.open ? T.kid.wait : T.kid.closed : status === 'failed' ? T.room.failed : T.loading)
  const showAct = s.act && s.view === 'act'
  return <div className="tu-room tu-kidroom" dir={T.dir}>
    {status !== 'open' && <p className="tu-warn" role="status">{T.room.reconnect}</p>}
    {showAct ? s.act.path ? <Frame act={s.act} src={site.frame} /> : <KidAct key={s.act.title + s.act.items[0].q} T={T} act={s.act} mine={s.mine} at={s.at} send={send} /> : <Suspense fallback={null}><Board T={T} room={r} can={s.pen} /></Suspense>}
  </div>
}

// The sample lesson: a real room without an account. Its key is made here and is forgotten with the page.
export function useDemo() {
  const [lesson, setLesson] = useState(null)
  const start = useCallback(async () => { const k = randomKey(); setLesson({ id: await roomOf(k), k, title: '' }) }, [])
  return [lesson, start, () => setLesson(null)]
}
