// The daily crossword on screen: own keyboard (no phone keyboard over the clues), saved as you type, timer, streak, share, print.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MIN_TOPICS, cellsOf, clock, dailyPuzzle, dayNumber, face, norm } from './core.js'
import './game.css'

const read = (k, d) => { try { return JSON.parse(localStorage.getItem('dcw:' + k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem('dcw:' + k, JSON.stringify(v)) } catch { /* private window */ } }
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k])
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

function printPuzzle({ grid, words }, t, title) {
  const S = 44, num = {}; words.forEach(w => { num[w.r + ',' + w.c] = w.n })
  const C = grid[0].length, X = c => (t.rtl ? C - 1 - c : c) * S
  const svg = full => `<svg viewBox="-2 -2 ${C * S + 4} ${grid.length * S + 4}" width="${C * 15}mm">` + grid.flatMap((row, r) => row.map((ch, c) => !ch ? '' : `<rect x="${X(c)}" y="${r * S}" width="${S}" height="${S}" fill="#fff" stroke="#000" stroke-width="1.6"/>` + (num[r + ',' + c] ? `<text x="${X(c) + (t.rtl ? S - 4 : 4)}" y="${r * S + 13}" font-size="12" direction="ltr" text-anchor="${t.rtl ? 'end' : 'start'}">${num[r + ',' + c]}</text>` : '') + (full ? `<text x="${X(c) + S / 2}" y="${r * S + 34}" font-size="24" font-weight="700" text-anchor="middle">${face(ch, words, r, c)}</text>` : ''))).join('') + '</svg>'
  const list = dir => `<div><h2>${t[dir]}</h2>${words.filter(w => w.dir === dir).map(w => `<p><b>${w.n}.</b> ${esc(w.clue)} (${w.w.length})</p>`).join('')}</div>`
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;bottom:0'
  f.onload = () => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000) }
  f.srcdoc = `<!doctype html><html lang="${t.lang}" dir="${t.rtl ? 'rtl' : 'ltr'}"><title>${esc(title)}</title><style>@page{margin:14mm}body{font:15pt/1.4 Arial,sans-serif;margin:0;text-align:center}h1{font-size:22pt;margin:0 0 6mm}section+section{break-before:page}.c{display:grid;grid-template-columns:1fr 1fr;gap:8mm;text-align:start;margin-top:6mm}h2{font-size:15pt;margin:0}p{margin:1.5mm 0}footer{font-size:10pt;margin-top:8mm}</style><section><h1>${esc(title)}</h1>${svg()}<div class="c">${list('across')}${list('down')}</div><footer>${t.site}</footer></section><section><h1>${esc(t.answers)}</h1>${svg(true)}<footer>${t.site}</footer></section></html>`
  document.body.append(f)
}

export default function DailyCrossword({ bank, t }) {
  const [day, setDay] = useState(0), [mode, setMode] = useState('all'), [topics, setTopics] = useState([]), [draft, setDraft] = useState(null)
  useEffect(() => {
    const ok = read('topics', []).filter(x => bank[x]); setTopics(ok); if (ok.length >= MIN_TOPICS && read('mode', 'all') === 'mine') setMode('mine'); setDay(dayNumber())
    // A page left open over midnight moves to the new puzzle when the visitor comes back to it.
    const back = () => { if (!document.hidden) setDay(dayNumber()) }
    document.addEventListener('visibilitychange', back); return () => document.removeEventListener('visibilitychange', back)
  }, [bank])
  const go = m => { if (m === 'mine' && topics.length < MIN_TOPICS) { setDraft(topics); return } setDraft(null); setMode(m); save('mode', m) }
  const done = () => { setTopics(draft); save('topics', draft); setMode('mine'); save('mode', 'mine'); setDraft(null) }
  const mine = mode === 'mine' ? topics : null
  const key = day + ':' + (mine ? [...mine].sort().join() : 'all')
  if (!day) return <div className="dcw" dir={t.rtl ? 'rtl' : 'ltr'}><p className="dcw-load">{t.loading}</p></div>
  return <div className="dcw" dir={t.rtl ? 'rtl' : 'ltr'} data-game="">
    <div className="dcw-tabs">
      <button type="button" aria-pressed={mode === 'all' && !draft} onClick={() => go('all')}>{t.everyone}</button>
      <button type="button" aria-pressed={mode === 'mine' || !!draft} onClick={() => go('mine')}>{t.mine}</button>
    </div>
    {draft ? <div className="dcw-pick">
      <h2>{t.pick}</h2><p>{fill(t.pickMin, { n: MIN_TOPICS })}</p>
      <div className="dcw-chips">{Object.keys(bank).map(id => <button type="button" key={id} aria-pressed={draft.includes(id)} onClick={() => setDraft(d => d.includes(id) ? d.filter(x => x !== id) : [...d, id])}>{t.topics[id]}</button>)}</div>
      <button type="button" className="dcw-go" disabled={draft.length < MIN_TOPICS} onClick={done}>{draft.length < MIN_TOPICS ? fill(t.more, { n: MIN_TOPICS - draft.length }) : t.start}</button>
    </div> : <>
      {mine && <p className="dcw-mine">{mine.map(id => t.topics[id]).join(' · ')} <button type="button" onClick={() => setDraft(topics)}>{t.change}</button></p>}
      <Board key={key} id={key} day={day} bank={bank} topics={mine} t={t} />
    </>}
  </div>
}

function Board({ id, day, bank, topics, t }) {
  const p = useMemo(() => dailyPuzzle(bank, topics, day), [bank, topics, day]), { grid, words } = p
  const was = useMemo(() => read('p:' + id, {}), [id])
  const [vals, setVals] = useState(was.v || {}), [secs, setSecs] = useState(was.s || 0), [hints, setHints] = useState(was.h || 0), [solved, setSolved] = useState(!!was.d)
  const [cur, setCur] = useState(() => { const w = words.find(x => x.dir === 'across') || words[0]; return { r: w.r, c: w.c, dir: w.dir } }), [check, setCheck] = useState(false), [note, setNote] = useState('')
  const started = useRef(!!Object.keys(was.v || {}).length), box = useRef(null)
  const title = `${t.title} #${day}`
  const nums = useMemo(() => Object.fromEntries(words.map(w => [w.r + ',' + w.c, w.n])), [words])
  const all = useMemo(() => grid.flatMap((row, r) => row.flatMap((ch, c) => ch ? [[r + ',' + c, ch]] : [])), [grid])
  const wordAt = useCallback((r, c, dir) => words.find(w => w.dir === dir && cellsOf(w).some(([y, x]) => y === r && x === c)), [words])
  const active = wordAt(cur.r, cur.c, cur.dir), lit = new Set(cellsOf(active).map(String))
  const order = useMemo(() => [...words.filter(w => w.dir === 'across'), ...words.filter(w => w.dir === 'down')], [words])
  const full = all.every(([k]) => vals[k])

  useEffect(() => { if (started.current) save('p:' + id, { v: vals, s: secs, h: hints, d: solved }) }, [id, vals, secs, hints, solved])
  useEffect(() => { if (solved) return; const i = setInterval(() => { if (started.current && !document.hidden) setSecs(s => s + 1) }, 1000); return () => clearInterval(i) }, [solved])
  useEffect(() => {
    if (solved || !all.every(([k, ch]) => vals[k] === ch)) return
    setSolved(true); setCheck(false)
    setTimeout(() => box.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60)
    const s = read('streak', { last: 0, n: 0 })
    if (s.last !== day) save('streak', { last: day, n: s.last === day - 1 ? s.n + 1 : 1 })
    // Keep a week of saved boards, not more.
    try { Object.keys(localStorage).filter(k => k.startsWith('dcw:p:') && parseInt(k.slice(6), 10) < day - 7).forEach(k => localStorage.removeItem(k)) } catch { /* private window */ }
  }, [vals, all, solved, day])

  const step = (from, k) => { const cs = cellsOf(wordAt(from.r, from.c, from.dir)), n = cs[cs.findIndex(([y, x]) => y === from.r && x === from.c) + k]; return n ? { ...from, r: n[0], c: n[1] } : null }
  const goWord = w => { const e = cellsOf(w).find(c => !vals[String(c)]) || [w.r, w.c]; setCur({ r: e[0], c: e[1], dir: w.dir }) }
  const next = k => goWord(order[(order.indexOf(active) + k + order.length) % order.length])
  const type = ch => {
    if (solved) return
    started.current = true; setCheck(false); setNote('')
    setVals(v => ({ ...v, [cur.r + ',' + cur.c]: ch }))
    const n = step(cur, 1); if (n) setCur(n)
  }
  const erase = () => {
    if (solved) return
    setCheck(false); setNote('')
    const at = vals[cur.r + ',' + cur.c] ? cur : step(cur, -1) || cur
    setVals(v => { const n = { ...v }; delete n[at.r + ',' + at.c]; return n }); setCur(at)
  }
  const move = (dy, dx) => { let r = cur.r + dy, c = cur.c + dx; while (grid[r]?.[c] === null) { r += dy; c += dx } if (!grid[r]?.[c]) return; const d = dy ? 'down' : 'across'; setCur({ r, c, dir: wordAt(r, c, d) ? d : d === 'down' ? 'across' : 'down' }) }
  const tap = (r, c) => setCur(o => { const same = o.r === r && o.c === c, d = same ? (o.dir === 'across' ? 'down' : 'across') : lit.has(r + ',' + c) ? o.dir : 'across'; return { r, c, dir: wordAt(r, c, d) ? d : d === 'across' ? 'down' : 'across' } })
  const hint = () => { const k = cur.r + ',' + cur.c; if (solved) return; if (vals[k] !== grid[cur.r][cur.c]) setHints(h => h + 1); type(grid[cur.r][cur.c]) }

  const onKey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || solved) return
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
    const inBoard = box.current?.contains(e.target) || e.target === document.body
    if (!inBoard) return
    const ch = norm(e.key), side = t.rtl ? -1 : 1
    if (ch.length === 1 && t.keys.join('').includes(ch)) { e.preventDefault(); type(ch) }
    else if (e.key === 'Backspace') { e.preventDefault(); erase() }
    else if (e.key === 'ArrowRight') { e.preventDefault(); move(0, side) } else if (e.key === 'ArrowLeft') { e.preventDefault(); move(0, -side) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1, 0) } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1, 0) }
  }
  const ref = useRef(onKey); ref.current = onKey
  useEffect(() => { const f = e => ref.current(e); document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f) }, [])

  const streak = solved ? read('streak', { n: 1 }).n : 0
  const text = fill(hints ? t.shareHints : t.shareText, { n: day, time: clock(secs), h: hints }) + (streak > 1 ? ' ' + fill(t.shareStreak, { n: streak }) : '')
  const share = async () => { try { if (navigator.share) await navigator.share({ text: text + '\n' + t.url }); else { await navigator.clipboard.writeText(text + '\n' + t.url); setNote(t.copied) } } catch { /* closed */ } }
  const wrong = check ? all.filter(([k, ch]) => vals[k] && vals[k] !== ch).length : 0
  const C = grid[0].length
  return <div className={'dcw-board' + (solved ? ' won' : '')} ref={box}>
    <div className="dcw-top"><b>{title}</b><span className="dcw-time" aria-label={t.time}>⏱ {clock(secs)}</span></div>
    {solved && <div className="dcw-win" role="status">
      <strong>{t.solved}</strong><p>{fill(hints ? t.solvedHints : t.solvedIn, { time: clock(secs), h: hints })}{streak > 1 && <> · {fill(t.streak, { n: streak })}</>}</p>
      <div className="dcw-row"><a className="dcw-go" href={'https://wa.me/?text=' + encodeURIComponent(text + '\n' + t.url)} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a><button type="button" className="dcw-alt" onClick={share}>{t.share}</button></div>
      <p className="dcw-small">{t.tomorrow}</p>
    </div>}
    <div className="dcw-play">
      <div className="dcw-side">
        <div className="dcw-grid" style={{ gridTemplateColumns: `repeat(${C}, 1fr)`, '--c': C }}>
          {grid.flatMap((row, r) => row.map((ch, c) => { const k = r + ',' + c
            if (!ch) return <i key={k} />
            const v = vals[k]
            return <button type="button" key={k} aria-label={fill(t.cell, { r: r + 1, c: c + 1 }) + (v ? ': ' + v : '')} onClick={() => tap(r, c)}
              className={(lit.has(k) && !solved ? 'on ' : '') + (cur.r === r && cur.c === c && !solved ? 'cur ' : '') + (check && v ? (v === ch ? 'ok' : 'bad') : '')}>
              {nums[k] && <small>{nums[k]}</small>}{v ? t.rtl ? face(v, words, r, c) : v : ''}</button> }))}
        </div>
        {!solved && <>
          <div className="dcw-clue"><button type="button" aria-label={t.prev} onClick={() => next(-1)}>{t.rtl ? '›' : '‹'}</button><span aria-live="polite"><b>{active.n} {t[active.dir]}</b> {active.clue} <small>({active.w.length})</small></span><button type="button" aria-label={t.next} onClick={() => next(1)}>{t.rtl ? '‹' : '›'}</button></div>
          <div className="dcw-keys" dir="ltr">{t.keys.map((row, i) => <div key={row}>{[...row].map(ch => <button type="button" key={ch} onClick={() => type(ch)}>{ch}</button>)}{i === t.keys.length - 1 && <button type="button" className="wide" aria-label={t.erase} onClick={erase}>⌫</button>}</div>)}</div>
        </>}
        <p className="dcw-note" role="status">{note || (check ? (wrong ? fill(wrong === 1 ? t.wrong1 : t.wrong, { n: wrong }) : t.allGood) : full && !solved ? t.fullWrong : '')}</p>
        <div className="dcw-row">
          {!solved && <><button type="button" className="dcw-alt" onClick={() => setCheck(true)}>{t.check}</button><button type="button" className="dcw-alt" onClick={hint}>{t.hint}</button></>}
          <button type="button" className="dcw-alt" onClick={() => printPuzzle(p, t, title)}>{t.print}</button>
        </div>
      </div>
      <div className="dcw-lists">{['across', 'down'].map(dir => <div key={dir}><h2>{t[dir]}</h2><ul>{words.filter(w => w.dir === dir).map(w => <li key={w.n}><button type="button" className={(active === w && !solved ? 'on ' : '') + (cellsOf(w).every(c => vals[String(c)]) ? 'has' : '')} onClick={() => goWord(w)}><b>{w.n}</b> {w.clue} <small>({w.w.length})</small></button></li>)}</ul></div>)}</div>
    </div>
  </div>
}
