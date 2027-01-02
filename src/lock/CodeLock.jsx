import { useEffect, useMemo, useRef, useState } from 'react'
import { lockOf, misses, ruledOut, solve } from './core'
import './lock.css'

// The lock as a character: it looks at the digits while you choose, shakes its head at a wrong code, and jumps open at the right one.
// The same file on both sites; the words come from the page (t) and the locks from locks.js.
const KEY = 'code-lock'
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } }
const keep = v => { try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), ...v })) } catch { /* storage blocked */ } }

function Body({ code, at, state, pick, t }) {
  const n = code.length, w = n > 4 ? 140 : 168, gap = n > 4 ? 14 : 22, x0 = (1000 - n * w - (n - 1) * gap) / 2, look = at < 0 ? 0 : (at - (n - 1) / 2) * (44 / n)
  return <svg viewBox="0 0 1000 900" className={`lk-body is-${state}`} role="group" aria-label={t.code}>
    <path className="lk-arc" d="M300 430V270a200 200 0 0 1 400 0v160" />
    <rect className="lk-box" x="90" y="370" width="820" height="500" rx="120" />
    <g className="lk-eyes" aria-hidden="true">{[390, 610].map(x => <g key={x} transform={`translate(${x} 480)`}><g className="lk-eye"><ellipse rx="62" ry="68" /><circle r="31" cx={state === 'open' ? 0 : look} cy={state === 'open' ? -16 : 20} /></g></g>)}</g>
    {code.map((d, i) => <g key={i} className={`lk-slot${i === at ? ' is-at' : ''}`} transform={`translate(${x0 + i * (w + gap)} 590)`} role="button" tabIndex={state === 'open' ? -1 : 0} aria-label={`${t.place} ${i + 1}: ${d ?? t.empty}`} onClick={() => pick(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i) } }}>
      <rect width={w} height="210" rx="44" />{d != null && <text key={d} x={w / 2} y="164">{d}</text>}
    </g>)}
  </svg>
}

export default function CodeLock({ locks, level: first = 4, no, today, t, onOpen, share }) {
  const [level, setLevel] = useState(first), clues = useMemo(() => lockOf(locks, level, no), [locks, level, no])
  const [code, setCode] = useState(() => Array(first).fill(null)), [at, setAt] = useState(0), [state, setState] = useState('shut'), [line, setLine] = useState(''), [bad, setBad] = useState(-1)
  const [off, setOff] = useState([]), [tries, setTries] = useState(0), [hints, setHints] = useState(0), box = useRef(null), id = `${level}-${no}`
  const start = l => { setLevel(l); setCode(Array(l).fill(null)); setAt(0); setState('shut'); setLine(''); setBad(-1); setOff([]); setTries(0); setHints(0) }
  const put = d => { if (state === 'open') return; setState('shut'); setBad(-1); setLine(''); setCode(c => c.map((x, i) => (i === at ? d : x))); setAt(a => { if (a + 1 < level) return a + 1; const hole = code.findIndex((x, i) => x == null && i !== a); return hole < 0 ? a : hole }) }
  const back = () => { if (state === 'open') return; setState('shut'); setBad(-1); setLine(''); setCode(c => { const k = c[at] != null ? at : Math.max(0, at - 1); setAt(k); return c.map((x, i) => (i === k ? null : x)) }) }
  const open = () => {
    if (state === 'open') return
    if (code.some(d => d == null)) { setLine(t.fill); return }
    const miss = misses(clues, code); setTries(n => n + 1)
    if (miss < 0) { setState('open'); setAt(-1); setLine(t.won(tries + 1, hints)); keep({ [id]: 1 }); onOpen?.(level, no, tries + 1) }
    else { setState('no'); setBad(miss); setAt(0); setLine(t.miss(miss + 1)); setTimeout(() => setState(s => (s === 'no' ? 'shut' : s)), 700) }
  }
  const hint = () => {
    if (state === 'open') return
    const out = ruledOut(clues).filter(d => !off.includes(d))
    if (out.length) { setOff(o => [...o, ...out]); setLine(t.hintOut); setHints(h => h + 1); return }
    const key = solve(clues), k = key.findIndex((d, i) => code[i] !== d)
    if (k >= 0) { setCode(c => c.map((x, i) => (i === k ? key[i] : x))); setAt(k); setLine(t.hintPlace(k + 1)); setHints(h => h + 1) }
  }
  useEffect(() => {
    const key = e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return; if (/^\d$/.test(e.key)) put(+e.key); else if (e.key === 'Backspace') back(); else if (e.key === 'Enter' && !/BUTTON|A/.test(document.activeElement?.tagName || '')) open(); else if (e.key === 'ArrowRight') setAt(a => Math.min(level - 1, a + 1)); else if (e.key === 'ArrowLeft') setAt(a => Math.max(0, a - 1)) }
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key)
  })
  return <div className="lk" ref={box} data-state={state}>
    <div className="lk-levels" role="group" aria-label={t.levels}>{[3, 4, 5].map(l => <button key={l} type="button" aria-pressed={l === level} onClick={() => start(l)}>{t.level[l]}</button>)}</div>
    <div className="lk-play">
      <ol className="lk-clues" aria-label={t.clues}>{clues.map((c, i) => <li key={i} className={bad === i ? 'is-bad' : undefined}>
        <span className="lk-row" dir="ltr">{c.g.map((d, j) => <button key={j} type="button" aria-pressed={off.includes(d)} aria-label={t.cross(d)} className={off.includes(d) ? 'is-off' : undefined} onClick={() => setOff(o => (o.includes(d) ? o.filter(x => x !== d) : [...o, d]))}>{d}</button>)}</span>
        <span className="lk-say">{t.clue(c.in, c.out)}</span>
      </li>)}</ol>
      <div className="lk-side">
        <Body code={code} at={at} state={state} pick={i => state !== 'open' && setAt(i)} t={t} />
        <p className="lk-line" role="status">{line || t.start}</p>
        {state === 'open' ? <div className="lk-after">{share && <button type="button" className="lk-go" onClick={() => share(level, no, tries)}>{t.share}</button>}{level < 5 && <button type="button" className="lk-go is-two" onClick={() => start(level + 1)}>{t.harder}</button>}</div>
          : <><div className="lk-keys" dir="ltr">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => <button key={d} type="button" className={off.includes(d) ? 'is-off' : undefined} onClick={() => put(d)}>{d}</button>)}</div>
            <div className="lk-after"><button type="button" className="lk-go" onClick={open}>{t.open}</button><button type="button" className="lk-small" onClick={back}>{t.back}</button><button type="button" className="lk-small" onClick={hint}>{t.hint}</button></div></>}
      </div>
    </div>
    {today != null && <p className="lk-tip">{t.tip}</p>}
  </div>
}
