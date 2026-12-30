// The activity of a lesson: what a student solves, and what the teacher sees while they solve it.
import { useEffect, useRef, useState } from 'react'
const Q = ({ x }) => <span dir={x.ltr ? 'ltr' : 'auto'} className={x.ltr ? 'tu-ltr' : ''}>{x.q}</span>
export const Passage = ({ text }) => <div className="tu-text" dir="auto">{text.map((p, i) => <p key={i}>{p}</p>)}</div>

// A student: one question at a time, two tries, the answer after the second one.
export function KidAct({ T, act, mine, at, send }) {
  const n = act.items.length, first = act.items.findIndex((_, i) => !mine[i]), [i, setI] = useState(first < 0 ? 0 : first), [v, setV] = useState(''), [read, setRead] = useState(Boolean(act.text)), box = useRef(null), sent = useRef(0)
  useEffect(() => { if (at >= 0 && at < n) { setI(at); setV(''); setRead(false) } }, [at, n])
  useEffect(() => { if (!read) box.current?.focus({ preventScroll: true }) }, [i, read])
  const x = act.items[i], r = mine[i], over = r && (r.ok || r.n > 1), go = k => { setI((k + n) % n); setV('') }
  const answered = Object.values(mine).filter(m => m.ok || m.n > 1).length, good = Object.values(mine).filter(m => m.ok).length
  if (act.text && read) return <div className="tu-act"><h2>{act.title}</h2><Passage text={act.text} /><button type="button" className="tu-go" onClick={() => setRead(false)}>{T.kid.hide}</button></div>
  return <div className="tu-act">
    <div className="tu-acthead"><h2>{act.title}</h2>{act.text && <button type="button" onClick={() => setRead(true)}>📖 {T.kid.read}</button>}</div>
    <div className="tu-dots" aria-label={T.kid.of(i + 1, n)}>{act.items.map((_, k) => <button key={k} type="button" aria-current={k === i} className={mine[k] ? mine[k].ok ? 'ok' : mine[k].n > 1 ? 'no' : 'try' : ''} onClick={() => go(k)}>{k + 1}</button>)}</div>
    <p className="tu-q"><Q x={x} /></p>
    {x.options ? <div className="tu-opts">{x.options.map((o, k) => <button key={k} type="button" dir="auto" disabled={over || (r && Number(r.v) === k)} className={r && Number(r.v) === k ? r.ok ? 'ok' : 'no' : over && r.a === o ? 'ok' : ''} onClick={() => send({ t: 'ans', i, v: k })}>{o}</button>)}</div>
      : <form className="tu-ans" onSubmit={e => { e.preventDefault(); if (v.trim()) { send({ t: 'ans', i, v }); setV('') } }}>
        <input ref={box} dir="ltr" autoComplete="off" maxLength={40} disabled={over} aria-label={T.kid.answer} placeholder={T.kid.answer} value={over ? r.v : v} onChange={e => { setV(e.target.value); if (Date.now() - sent.current > 250) { sent.current = Date.now(); send({ t: 'typing', i, v: e.target.value }) } }} />
        {!over && <button className="tu-go">{T.kid.check}</button>}
      </form>}
    <div className="tu-said" role="status">{r?.ok ? <b className="ok">✓ {T.kid.right}</b> : r?.n > 1 ? <b className="no" dir="auto">{T.kid.was(r.a)}</b> : r ? <b className="no">{T.kid.again}</b> : null}{over && r.why && <p dir="auto">{r.why}</p>}</div>
    {answered === n ? <p className="tu-all">🎉 {T.kid.all(good, n)}</p> : <div className="tu-nav"><button type="button" onClick={() => go(i - 1)}>{T.kid.prev}</button><button type="button" className={over ? 'tu-go' : ''} onClick={() => go(i + 1)}>{T.kid.next}</button></div>}
  </div>
}

// The teacher: every question with its answer, and each student's answer as it is typed.
export function HostAct({ T, act, kids, at, typing, send, toBoard }) {
  const [read, setRead] = useState(false)
  return <div className="tu-act">
    <div className="tu-acthead"><h2>{act.title}</h2>{act.text && <button type="button" onClick={() => setRead(!read)}>📖 {T.kid.read}</button>}<button type="button" onClick={() => send({ t: 'close' })}>{T.room.closeAct}</button></div>
    {read && <Passage text={act.text} />}
    <ol className="tu-items">{act.items.map((x, i) => <li key={i} className={at === i ? 'now' : ''}>
      <div className="tu-itemq"><Q x={x} /><b className="tu-key" dir="auto">{x.options ? x.options[x.a] : x.a}</b></div>
      <div className="tu-row">{kids.map(k => { const r = k.ans[i], live = typing[`${k.pid}:${i}`]; return <span key={k.pid} className={`tu-got ${r ? r.ok ? 'ok' : 'no' : ''}`} title={r?.ok ? r.n === 1 ? T.room.first : T.room.second : undefined}>{kids.length > 1 && <i>{k.name}</i>} <bdi>{r ? `${r.ok ? '✓' : '✗'} ${x.options ? x.options[r.v] : r.v}${r.ok && r.n > 1 ? ' (2)' : ''}` : live ? `${live}…` : '·'}</bdi></span> })}
        <span className="tu-itemdo"><button type="button" onClick={() => send({ t: 'at', i })}>{T.room.bring}</button><button type="button" onClick={() => toBoard(x)}>{T.room.toBoard}</button></span></div>
    </li>)}</ol>
  </div>
}
