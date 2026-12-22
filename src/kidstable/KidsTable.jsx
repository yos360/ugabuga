// Wedding kids' table booklet (owner's plan, 22.12.2026): the couple's names, and puzzles made from them. The same file is
// in both sites; every word on the pages comes from the site's own texts (`t`). Nothing leaves the browser.
import { useMemo, useState } from 'react'
import { Cake, Party, Rings } from './Art.jsx'
import { maze, rng, search, seedOf, shuffle } from './engine.js'
import './kids-table.css'

function Cross({ cw, solved }) {
  return <div className="kt-cross" style={{ '--n': cw.cols }}>{cw.cells.map(c => (c.letter ? <i key={c.key}>{c.number && <small>{c.number}</small>}{solved && c.letter}</i> : <span key={c.key} />))}</div>
}
function Maze({ m, solved }) {
  const S = 40, line = []
  for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
    const o = m.open[y * m.cols + x], a = x * S, b = y * S, first = !x && !y, last = x === m.cols - 1 && y === m.rows - 1
    if (!o[0] && !first) line.push(`M${a} ${b}h${S}`)
    if (!o[3]) line.push(`M${a} ${b}v${S}`)
    if (y === m.rows - 1 && !last) line.push(`M${a} ${b + S}h${S}`)
    if (x === m.cols - 1) line.push(`M${a + S} ${b}v${S}`)
  }
  return <svg className="kt-maze" viewBox={`-4 -4 ${m.cols * S + 8} ${m.rows * S + 8}`} aria-hidden="true"><path d={line.join('')} fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />{solved && <polyline points={m.path.map(k => `${(k % m.cols) * S + S / 2},${Math.floor(k / m.cols) * S + S / 2}`).join(' ')} fill="none" stroke="#1e293b" strokeWidth="4" strokeDasharray="9 7" />}</svg>
}
const Page = ({ t, title, sub, children, className = '' }) => <div className={`buga-a4 kt ${className}`} dir={t.dir}>{title && <h2>{title}</h2>}{sub && <p className="kt-sub">{sub}</p>}{children}</div>

export default function KidsTable({ t, PrintPreview, crossword, clean }) {
  const [a, setA] = useState(''), [b, setB] = useState(''), [date, setDate] = useState(''), [kids, setKids] = useState(''), [on, setOn] = useState(() => t.pages.map(p => p[0])), [round, setRound] = useState(0), [print, setPrint] = useState(false)
  const n1 = a.trim(), n2 = b.trim(), couple = n1 && n2 ? t.and(n1, n2) : n1 || n2 || t.couple, seed = seedOf(`${n1}|${n2}|${round}`)
  const names = kids.split(/[\n,]+/).map(s => s.trim()).filter(Boolean).slice(0, 60)
  const g = useMemo(() => {
    const r = rng(seed), own = [n1, n2].map(x => clean(x.split(/\s+/)[0] || '')).filter(w => w.length >= 2 && w.length <= 10), words = [...new Set([...own, ...shuffle(t.search, r).slice(0, 10 - own.length)])]
    return { cw: crossword(shuffle(t.clues, r).slice(0, 9), seed), ws: search(words.map(clean), t.letters, seed), words, m: maze(13, 15, seed), hunt: shuffle(t.hunt, r).slice(0, 12), riddles: shuffle(t.riddles, r).slice(0, 6) }
  }, [seed, n1, n2, t, crossword, clean])
  const list = d => g.cw.placed.filter(p => p.dir === d || p.d === d).sort((x, y) => x.number - y.number)
  const P = {
    cover: k => <Page key="cover" t={t} className="kt-cover"><p>{t.coverTop}</p><strong className="kt-h1">{couple}</strong>{date && <p className="kt-date">{date}</p>}<Rings /><h2>{t.coverTitle}</h2><p className="kt-me">{t.name}: <b>{k || <u />}</b></p><p className="kt-me">{t.table}: <u /></p><p className="kt-tip">{t.coverTip}</p></Page>,
    cake: () => <Page key="cake" t={t} title={t.cakeH} sub={t.cakeP(couple)}><Cake /></Page>,
    cross: () => <Page key="cross" t={t} title={t.crossH} sub={t.crossP}><Cross cw={g.cw} /><div className="kt-clues">{[['across', t.across], ['down', t.down]].map(([d, h]) => <div key={d}><b>{h}</b>{list(d).map(p => <p key={p.number + d}>{p.number}. {p.clue}</p>)}</div>)}</div></Page>,
    search: () => <Page key="search" t={t} title={t.searchH} sub={t.searchP}>{g.ws && <><div className="kt-search" style={{ '--n': g.ws.n }}>{g.ws.grid.map((c, i) => <i key={i}>{c}</i>)}</div><p className="kt-words">{g.words.map(w => <span key={w}>☐ {w}</span>)}</p></>}</Page>,
    maze: () => <Page key="maze" t={t} title={t.mazeH} sub={t.mazeP(couple)}><p className="kt-in" dir="ltr">💍 {t.start}</p><Maze m={g.m} /><p className="kt-out" dir="ltr">{t.end} 💞</p></Page>,
    hunt: () => <Page key="hunt" t={t} title={t.huntH} sub={t.huntP}><div className="kt-hunt">{g.hunt.map(([e, x]) => <div key={x}><span>{e}</span><b>{x}</b><i /></div>)}</div></Page>,
    riddles: () => <Page key="riddles" t={t} title={t.riddlesH} sub={t.riddlesP}><ol className="kt-riddles">{g.riddles.map(([q]) => <li key={q}><p>{q}</p><i /></li>)}</ol></Page>,
    draw: () => <Page key="draw" t={t} title={t.drawH(couple)}><div className="kt-frame" /><p className="kt-wish">{t.wish}</p><i className="kt-l" /><i className="kt-l" /><i className="kt-l" /></Page>,
    dots: () => <Page key="dots" t={t} title={t.dotsH} sub={t.dotsP}><svg className="kt-dots" viewBox="0 0 420 420" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <circle key={i} cx={25 + (i % 8) * 53} cy={25 + Math.floor(i / 8) * 53} r="5" fill="#1e293b" />)}</svg><div className="kt-xo">{[0, 1, 2].map(i => <svg key={i} viewBox="0 0 90 90" aria-hidden="true"><path d="M30 4v82M60 4v82M4 30h82M4 60h82" stroke="#1e293b" strokeWidth="3" /></svg>)}</div></Page>,
    party: () => <Page key="party" t={t} title={t.partyH} sub={t.partyP}><Party /></Page>,
  }
  const answers = <Page key="ans" t={t} title={t.answersH} sub={t.answersP} className="kt-ans"><div className="kt-two">{on.includes('cross') && <Cross cw={g.cw} solved />}{on.includes('maze') && <Maze m={g.m} solved />}</div>{on.includes('search') && g.ws && <div className="kt-search small" style={{ '--n': g.ws.n }}>{g.ws.grid.map((c, i) => <i key={i} className={g.ws.placed.some(p => p.k.includes(i)) ? 'hit' : ''}>{c}</i>)}</div>}{on.includes('riddles') && <ol>{g.riddles.map(([q, x]) => <li key={q}>{x}</li>)}</ol>}</Page>
  const order = t.pages.map(p => p[0]).filter(k => on.includes(k)), solve = ['cross', 'maze', 'search', 'riddles'].some(k => on.includes(k)), all = names.length ? names : ['']
  const total = order.length * all.length + (solve ? 1 : 0)
  return <div className="kt-app" dir={t.dir}><div className="kt-form">
    <div className="kt-row"><label>{t.first}<input value={a} maxLength={24} placeholder={t.ph[0]} onChange={e => setA(e.target.value)} /></label><label>{t.second}<input value={b} maxLength={24} placeholder={t.ph[1]} onChange={e => setB(e.target.value)} /></label></div>
    <label>{t.dateL}<input value={date} maxLength={40} placeholder={t.ph[2]} onChange={e => setDate(e.target.value)} /></label>
    <label>{t.kidsL}<textarea rows={3} value={kids} placeholder={t.ph[3]} onChange={e => setKids(e.target.value)} /></label>
    <p className="kt-l1">{t.pagesL}</p><div className="kt-chips">{t.pages.map(([k, l]) => <button key={k} type="button" aria-pressed={on.includes(k)} onClick={() => setOn(on.includes(k) ? on.filter(x => x !== k) : [...on, k])}>{on.includes(k) ? '✓ ' : ''}{l}</button>)}</div>
    <button type="button" className="kt-go" disabled={!order.length} onClick={() => setPrint(true)}>🖨️ {t.print(all.length, total)}</button>
    <button type="button" className="kt-again" onClick={() => setRound(round + 1)}>🎲 {t.again}</button><p className="kt-note">{t.note}</p></div>
    <div className="kt-mini" aria-hidden="true">{P.cover(names[0])}{P.cross()}{P.maze()}</div>
    {print && <PrintPreview title={t.title} copies onClose={() => setPrint(false)}>{all.map((k, i) => <div key={i} className="contents" style={{ display: 'contents' }}>{order.map(x => P[x](k))}</div>)}{solve && answers}</PrintPreview>}</div>
}
