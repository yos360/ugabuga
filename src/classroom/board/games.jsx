// Capy Classroom whole-class games (owner 15.12.2026: games to play on the board with the class). Original names and
// content only. Same widget contract as widgets.jsx: { d, set, say }.
import { useEffect, useState } from 'react'
import { rand, shuffle, tone } from './classList.js'
const kbd = f => ({ role: 'button', tabIndex: 0, onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } } })

const Btn = ({ children, ...p }) => <button type="button" className="cc-b" {...p}>{children}</button>
const yay = () => { tone(784, 0, 0.12); tone(988, 0.1, 0.12); tone(1319, 0.2, 0.35) }
const nope = () => tone(180, 0, 0.35, 'sawtooth', 0.15)
const TEAMC = ['#f28c28', '#11806b', '#4a5bd6', '#d0453b']

// Quiz grid: categories x points; click a tile, read, reveal, give the points to a team.
const QG = { cats: ['בעלי חיים', 'חשבון', 'חלל', 'מילים'], qs: [
  [['כמה רגליים יש לעכביש?', '8'], ['איך נקרא גור של קנגורו?', 'ג׳ואי'], ['מהי החיה הגדולה ביותר על כדור הארץ?', 'הלווייתן הכחול'], ['הקפיברות הן המכרסמים… מה?', 'הגדולים בעולם']],
  [['7 + 8 = ?', '15'], ['6 × 7 = ?', '42'], ['כמה זה חצי מ-150?', '75'], ['כמה זה 25% מ-80?', '20']],
  [['מהו הכוכב הקרוב ביותר לכדור הארץ?', 'השמש'], ['איזה כוכב לכת נקרא ״הכוכב האדום״?', 'מאדים'], ['לאיזה כוכב לכת יש את הטבעות המפורסמות?', 'שבתאי'], ['כמה כוכבי לכת יש במערכת השמש?', '8']],
  [['ההפך של ״עתיק״?', 'מודרני'], ['מה הרבים של ״ילד״?', 'ילדים'], ['מילה שנשמעת כמו ״עט״?', 'עת'], ['איך קוראים למילה שפירושה זהה למילה אחרת?', 'מילה נרדפת']],
] }
function QuizGrid({ d, set, say }) {
  const [open, setOpen] = useState(null), [show, setShow] = useState(false), [edit, setEdit] = useState(false)
  const pts = [100, 200, 300, 400], g = d.g || QG
  const award = t => { const sc = [...(d.sc || [0, 0])]; sc[t] = (sc[t] || 0) + pts[open[1]]; set({ sc, used: [...(d.used || []), open.join('-')] }); yay(); say(`🏅 +${pts[open[1]]} לקבוצה ${t + 1}!`); setOpen(null) }
  if (edit) return <div className="cc-list"><div className="cc-small">כתבו: קטגוריה | שאלה | תשובה (שורה לכל שאלה, 4 בכל קטגוריה)</div>
    <textarea className="cc-text s" rows={10} defaultValue={g.cats.map((c, i) => g.qs[i].map(q => `${c} | ${q[0]} | ${q[1]}`).join('\n')).join('\n')} onBlur={e => {
      const rows = e.target.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(r => r.length >= 3 && r[0]), cats = [...new Set(rows.map(r => r[0]))].slice(0, 6)
      if (cats.length) set({ g: { cats, qs: cats.map(c => { const q = rows.filter(r => r[0] === c).slice(0, 5).map(r => [r[1], r[2]]); while (q.length < 4) q.push(['(empty)', '']); return q }) }, used: [] }) }} />
    <Btn className="cc-b go" onClick={() => setEdit(false)}>סיום</Btn></div>
  if (open) { const q = g.qs[open[0]][open[1]]; return <div className="cc-col"><div className="cc-tag">{g.cats[open[0]]} · {pts[open[1]]}</div><div className="cc-mid">{q[0]}</div>
    {show ? <div className="cc-big name" style={{ fontSize: '12cqmin' }}>{q[1]}</div> : <Btn onClick={() => { setShow(true); tone(523, 0, 0.15); tone(784, 0.12, 0.3) }}>חשיפה</Btn>}
    <div className="cc-row">{[0, 1, 2, 3].slice(0, d.teams || 2).map(t => <Btn key={t} style={{ background: TEAMC[t], borderColor: TEAMC[t], color: '#fff' }} onClick={() => award(t)}>קבוצה {t + 1} ✓</Btn>)}<Btn onClick={() => { setOpen(null); set({ used: [...(d.used || []), open.join('-')] }) }}>אף אחד</Btn></div></div> }
  return <div className="cc-qg"><div className="cc-qgrid" style={{ gridTemplateColumns: `repeat(${g.cats.length},1fr)` }}>
    {g.cats.map(c => <b key={c}>{c}</b>)}{pts.map((p, r) => g.cats.map((_, c) => { const u = (d.used || []).includes(c + '-' + r); return <button key={c + '-' + r} disabled={u} className={u ? 'u' : ''} onClick={() => { setOpen([c, r]); setShow(false); tone(440, 0, 0.1) }}>{u ? '' : p}</button> }))}</div>
    <div className="cc-row sm">{[0, 1, 2, 3].slice(0, d.teams || 2).map(t => <span key={t} className="cc-chip" style={{ background: TEAMC[t] }}>קבוצה {t + 1}: {(d.sc || [])[t] || 0}</span>)}<Btn onClick={() => set({ teams: (d.teams || 2) % 4 + 1 })}>👥</Btn><Btn onClick={() => setEdit(true)}>✏️</Btn><Btn onClick={() => set({ used: [], sc: [] })}>↺</Btn></div></div>
}

// Bingo caller: numbers 1–75 (or your own word list), with the board of called items.
function Bingo({ d, set, say }) {
  const pool = d.words ? d.words.split('\n').map(s => s.trim()).filter(Boolean) : Array.from({ length: 75 }, (_, i) => String(i + 1))
  const called = d.c || [], left = pool.filter(x => !called.includes(x))
  const call = () => { if (!left.length) return say('🎉 כל הפריטים הוכרזו!'); const x = left[Math.floor(rand() * left.length)]; set({ c: [...called, x] }); tone(660, 0, 0.1); tone(990, 0.1, 0.25); say(`🎱 ${d.words ? x : ('BINGO'[Math.floor((+x - 1) / 15)] + ' ' + x)}`) }
  const [edit, setEdit] = useState(false)
  if (edit) return <div className="cc-col"><textarea className="cc-text s" rows={8} placeholder="ריק = מספרים 1–75, או מילה אחת בכל שורה" aria-label="ריק = מספרים 1–75, או מילה אחת בכל שורה" value={d.words || ''} onChange={e => set({ words: e.target.value, c: [] })} /><Btn className="cc-b go" onClick={() => setEdit(false)}>סיום</Btn></div>
  const last = called[called.length - 1]
  return <div className="cc-col"><div className="cc-ball">{last ? (d.words ? last : <><small>{'BINGO'[Math.floor((+last - 1) / 15)]}</small>{last}</>) : '🎱'}</div>
    <div className="cc-row"><Btn className="cc-b go" onClick={call}>הבא בתור</Btn><Btn onClick={() => setEdit(true)}>✏️ מילים</Btn><Btn onClick={() => set({ c: [] })}>↺</Btn></div>
    <div className="cc-called">{pool.map(x => <span key={x} className={called.includes(x) ? 'on' : ''}>{x}</span>)}</div></div>
}

// Tic-tac-toe, team vs team.
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
function TicTac({ d, set, say }) {
  const b = d.b || Array(9).fill(''), turn = b.filter(Boolean).length % 2 ? 'O' : 'X', win = LINES.find(l => b[l[0]] && l.every(i => b[i] === b[l[0]]))
  const play = i => { if (b[i] || win) return; const nb = b.map((x, j) => j === i ? turn : x); set({ b: nb }); tone(turn === 'X' ? 520 : 390, 0, 0.12)
    const w = LINES.find(l => nb[l[0]] && l.every(k => nb[k] === nb[l[0]])); if (w) { yay(); say(`🏆 ${nb[w[0]] === 'X' ? '🦫 הקפיברות' : '🍊 התפוזים'} ניצחו!`); set({ b: nb, s: { ...(d.s || {}), [nb[w[0]]]: ((d.s || {})[nb[w[0]]] || 0) + 1 } }) } else if (nb.every(Boolean)) say('🤝 תיקו!') }
  return <div className="cc-col"><div className="cc-ttt">{b.map((x, i) => <button key={i} className={win?.includes(i) ? 'w' : ''} onClick={() => play(i)}>{x === 'X' ? '🦫' : x === 'O' ? '🍊' : ''}</button>)}</div>
    <div className="cc-row sm"><span>🦫 {(d.s || {}).X || 0} – {(d.s || {}).O || 0} 🍊</span><Btn onClick={() => set({ b: Array(9).fill('') })}>סיבוב חדש</Btn></div></div>
}

// Memory match: pairs of emoji or your own word pairs.
const EMO = ['🦫', '🍊', '🚀', '🌈', '🐙', '🎸', '🍕', '⚽', '🦋', '🌵', '🐢', '🎨']
function Memory({ d, set, say }) {
  const [flip, setFlip] = useState([])
  const deal = () => { const pairs = d.words ? d.words.split('\n').map(l => l.split('=').map(s => s.trim())).filter(p => p.length === 2 && p[0] && p[1]).slice(0, 12) : EMO.slice(0, d.n || 8).map(e => [e, e]); set({ cards: shuffle(pairs.flatMap((p, i) => [{ t: p[0], k: i }, { t: p[1], k: i }])), got: [], moves: 0 }); setFlip([]) }
  useEffect(() => { if (!d.cards) deal() }, [])
  const tap = i => { if (flip.length === 2 || flip.includes(i) || (d.got || []).includes(d.cards[i].k)) return; const f = [...flip, i]; setFlip(f); tone(600, 0, 0.06, 'triangle')
    if (f.length === 2) { const [a, b] = f.map(j => d.cards[j]); setTimeout(() => { if (a.k === b.k) { const got = [...(d.got || []), a.k]; set({ got, moves: (d.moves || 0) + 1 }); yay(); if (got.length * 2 === d.cards.length) say(`🧠 כל הזוגות ב-${(d.moves || 0) + 1} מהלכים!`) } else { set({ moves: (d.moves || 0) + 1 }); nope() } setFlip([]) }, 900) } }
  const [edit, setEdit] = useState(false)
  if (edit) return <div className="cc-col"><textarea className="cc-text s" rows={8} placeholder={'ריק = זוגות אימוג׳י. או זוג אחד בכל שורה:\nחתול = cat\n3 × 4 = 12'} aria-label={'ריק = זוגות אימוג׳י. או זוג אחד בכל שורה:\nחתול = cat\n3 × 4 = 12'} value={d.words || ''} onChange={e => set({ words: e.target.value })} /><Btn className="cc-b go" onClick={() => { setEdit(false); deal() }}>חלוקה</Btn></div>
  return <div className="cc-col"><div className="cc-mem" style={{ gridTemplateColumns: `repeat(${(d.cards || []).length > 16 ? 6 : 4},1fr)` }}>{(d.cards || []).map((c, i) => { const up = flip.includes(i) || (d.got || []).includes(c.k); return <button key={i} className={up ? 'up' : ''} onClick={() => tap(i)}>{up ? c.t : '🦫'}</button> })}</div>
    <div className="cc-row sm"><span>Moves: {d.moves || 0}</span><Btn onClick={deal}>משחק חדש</Btn><Btn onClick={() => setEdit(true)}>✏️</Btn></div></div>
}

// Guess it: a word appears big for the class to act out, draw or describe; timer and team score.
const DECKS = {
  'בעלי חיים': 'פיל,קנגורו,פינגווין,תמנון,ג׳ירפה,קפיברה,נחש,צפרדע,נשר,סרטן,קוף,כריש,צב,ינשוף,דבורה,גמל,סוס,דולפין,אריה,עטלף',
  'פעולות': 'שוחים,מצחצחים שיניים,רוכבים על אופניים,אופים עוגה,מעיפים עפיפון,מתעטשים,מלהטטים,מטפסים,דגים,צובעים קיר,גולשים,רוקדים,מחליקים,קוראים,ישנים',
  'חפצים': 'מטרייה,מברשת שיניים,סולם,טיל,תיק גב,מספריים,פיצה,גיטרה,מצלמה,בלון,כריך,שעון,משקפיים,מפתח,סירה',
  'מקצועות': 'רופא,כבאי,שף,טייס,מורה,חקלאי,אסטרונאוט,רופא שיניים,בנאי,צייר,דוור,וטרינר,שוטר,מדען,אופה',
}
function GuessIt({ d, set, say }) {
  const deck = (d.deck === 'משלכם' ? d.custom || '' : DECKS[d.deck] || DECKS['בעלי חיים']).split(/,|\n/).map(s => s.trim()).filter(Boolean)
  const next = ok => { if (ok) { set({ s: (d.s || 0) + 1 }); yay() } else nope(); set({ w: deck[Math.floor(rand() * deck.length)] }) }
  return <div className="cc-col"><select className="cc-in" value={d.deck} onChange={e => set({ deck: e.target.value, w: '' })}>{[...Object.keys(DECKS), 'משלכם'].map(k => <option key={k}>{k}</option>)}</select>
    {d.deck === 'משלכם' && <textarea className="cc-text s" rows={2} placeholder="מילה, מילה, מילה" aria-label="מילה, מילה, מילה" value={d.custom || ''} onChange={e => set({ custom: e.target.value })} />}
    <div className="cc-big name" style={{ fontSize: '14cqmin', filter: d.hide ? 'blur(18px)' : 'none' }} {...kbd(() => set({ hide: !d.hide }))} onClick={() => set({ hide: !d.hide })}>{d.w || 'מוכנים?'}</div>
    <div className="cc-row"><Btn className="cc-b go" onClick={() => next(true)}>✓ ניחשו</Btn><Btn onClick={() => next(false)}>דילוג</Btn><b>⭐ {d.s || 0}</b><Btn onClick={() => set({ s: 0 })}>↺</Btn></div><div className="cc-small">לחצו על המילה כדי להסתיר אותה מהכיתה</div></div>
}

const WYR = ['לעוף או להיות בלתי נראים?', 'לגור בבית עץ או בסירה?', 'שיהיה לכם דרקון או חד-קרן?', 'לאכול רק פיצה או רק גלידה שבוע שלם?', 'לדבר עם חיות או לדבר בכל השפות?', 'לטוס לחלל או לצלול לעומק האוקיינוס?', 'להיות זמר מפורסם או ספורטאי מפורסם?', 'לא להכין שיעורי בית לעולם או לא להצטרך לישון?', 'חבר רובוט או מכונת זמן?', 'לגור במקום שתמיד קיץ או תמיד חורף?', 'להיות חזקים במיוחד או מהירים במיוחד?', 'לקרוא מחשבות או לראות את העתיד?', 'לחקור ג׳ונגל או מדבר?', 'אוגר ענק או פיל קטנטן?', 'הכי טובים בחשבון או הכי טובים באמנות?']
function Wyr({ d, set }) {
  const q = WYR[(d.i || 0) % WYR.length]
  return <div className="cc-col"><div className="cc-tag">🤔 מה הייתם מעדיפים…</div><div className="cc-mid c">{q}</div>
    <div className="cc-row"><Btn onClick={() => set({ a: (d.a || 0) + 1 })}>👈 {d.a || 0}</Btn><Btn className="cc-b go" onClick={() => set({ i: Math.floor(rand() * WYR.length), a: 0, b: 0 })}>הבא</Btn><Btn onClick={() => set({ b: (d.b || 0) + 1 })}>{d.b || 0} 👉</Btn></div></div>
}

// Four in a row, team vs team (7 x 6).
function Four({ d, set, say }) {
  const b = d.b || Array(42).fill(''), n = b.filter(Boolean).length, turn = n % 2 ? 'O' : 'X'
  const won = (bb, i) => { const r = Math.floor(i / 7), c = i % 7, p = bb[i]; return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([dr, dc]) => { let k = 1; for (const s of [1, -1]) { let rr = r + dr * s, cc = c + dc * s; while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && bb[rr * 7 + cc] === p) { k++; rr += dr * s; cc += dc * s } } return k >= 4 }) }
  const drop = c => { if (d.win) return; for (let r = 5; r >= 0; r--) { const i = r * 7 + c; if (!b[i]) { const nb = b.map((x, j) => j === i ? turn : x); tone(300 + r * 40, 0, 0.1, 'triangle'); if (won(nb, i)) { set({ b: nb, win: turn }); yay(); say(`🏆 ${turn === 'X' ? '🦫 הקפיברות' : '🍊 התפוזים'} חיברו ארבע!`) } else set({ b: nb }); return } } }
  return <div className="cc-col"><div className="cc-four">{b.map((x, i) => <button key={i} onClick={() => drop(i % 7)} className={x}>{x === 'X' ? '🦫' : x === 'O' ? '🍊' : ''}</button>)}</div>
    <div className="cc-row sm"><span>{d.win ? 'ניצחון!' : `תור: ${turn === 'X' ? '🦫' : '🍊'}`}</span><Btn onClick={() => set({ b: Array(42).fill(''), win: '' })}>משחק חדש</Btn></div></div>
}

// Mystery reveal: a hidden picture (big emoji or an image link) under tiles; reveal one tile at a time.
const MYST = ['🦁', '🚂', '🎂', '🌋', '🐧', '🏰', '🎻', '🦒', '🍉', '🛸', '🐳', '🌻']
function Mystery({ d, set, say }) {
  const open = d.open || [], all = open.length >= 16
  const pick = () => set({ x: MYST[Math.floor(rand() * MYST.length)], open: [] })
  useEffect(() => { if (!d.x && !d.u) pick() }, [])
  return <div className="cc-col"><div className="cc-myst">{d.u ? <img src={d.u} alt="" /> : <span>{d.x}</span>}<div className="cc-tiles">{Array.from({ length: 16 }, (_, i) => <button key={i} className={open.includes(i) || all ? 'o' : ''} onClick={() => { set({ open: [...open, i] }); tone(500 + i * 20, 0, 0.08) }}>{i + 1}</button>)}</div></div>
    <div className="cc-row sm"><Btn className="cc-b go" onClick={() => { set({ open: Array.from({ length: 16 }, (_, i) => i) }); yay(); say('🎉 ניחשתם?') }}>לחשוף הכול</Btn><Btn onClick={pick}>חדש</Btn><input className="cc-in" style={{ width: '40%' }} placeholder="או קישור לתמונה https://…" aria-label="או קישור לתמונה https://…" value={d.u || ''} onChange={e => set({ u: /^https:\/\//.test(e.target.value) ? e.target.value : '', open: [] })} /></div></div>
}

// Fact sprint: big math facts, flip for the answer; choose the operation and the top number.
function Facts({ d, set }) {
  const [show, setShow] = useState(false)
  const mk = () => { const op = d.op || '×', m = d.max || 10, a = 1 + Math.floor(rand() * m), b = 1 + Math.floor(rand() * m)
    const q = op === '+' ? [a, b, a + b] : op === '−' ? [Math.max(a, b), Math.min(a, b), Math.max(a, b) - Math.min(a, b)] : op === '÷' ? [a * b, b, a] : [a, b, a * b]; set({ q, n: (d.n || 0) + 1 }); setShow(false) }
  const q = d.q || [6, 7, 42]
  return <div className="cc-col"><div className="cc-big">{q[0]} {d.op || '×'} {q[1]}</div><div className="cc-mid" style={{ opacity: show ? 1 : 0.15, cursor: 'pointer' }} {...kbd(() => setShow(!show))} onClick={() => setShow(!show)}>= {show ? q[2] : '?'}</div>
    <div className="cc-row"><Btn className="cc-b go" onClick={mk}>הבא ›</Btn>{['+', '−', '×', '÷'].map(o => <Btn key={o} style={d.op === o || (!d.op && o === '×') ? { borderColor: 'var(--o)' } : null} onClick={() => set({ op: o })}>{o}</Btn>)}<select className="cc-in" style={{ width: 'auto' }} value={d.max || 10} onChange={e => set({ max: +e.target.value })}>{[5, 10, 12, 20, 50, 100].map(m => <option key={m} value={m}>to {m}</option>)}</select></div><div className="cc-small">{d.n || 0} facts</div></div>
}

// Word scramble: class unscrambles; your own list or a built-in one.
const SCR = 'planet,rainbow,library,volcano,dolphin,teacher,pencil,butterfly,mountain,ocean,capybara,science,triangle,friend,winter'
function Scramble({ d, set, say }) {
  const list = (d.words || SCR).split(/,|\n/).map(s => s.trim().toLowerCase()).filter(w => w.length > 2)
  const next = () => { const w = list[Math.floor(rand() * list.length)]; let m = w; for (let i = 0; i < 6 && m === w; i++) m = shuffle(w.split('')).join(''); set({ w, m, show: 0 }) }
  useEffect(() => { if (!d.w) next() }, [])
  return <div className="cc-col"><div className="cc-scr">{(d.m || '').split('').map((c, i) => <span key={i}>{c}</span>)}</div>{d.show ? <div className="cc-mid">{d.w}</div> : null}
    <div className="cc-row"><Btn onClick={() => { set({ show: 1 }); yay(); say(`🔤 ${d.w}!`) }}>חשיפה</Btn><Btn className="cc-b go" onClick={next}>המילה הבאה</Btn></div>
    <textarea className="cc-text s" rows={2} placeholder="המילים שלכם, מופרדות בפסיקים" aria-label="המילים שלכם, מופרדות בפסיקים" value={d.words || ''} onChange={e => set({ words: e.target.value })} /></div>
}

export const GAMES = {
  quizgrid: { e: '🟦', n: 'לוח חידון', cat: 'משחקי כיתה', w: 56, h: 62, d: { teams: 2 }, R: QuizGrid, pro: 1 },
  bingo: { e: '🎱', n: 'קריאת בינגו', cat: 'משחקי כיתה', w: 40, h: 60, d: {}, R: Bingo, pro: 1 },
  tictac: { e: '⭕', n: 'איקס עיגול בקבוצות', cat: 'משחקי כיתה', w: 30, h: 56, d: {}, R: TicTac, pro: 1 },
  memory: { e: '🧠', n: 'משחק זיכרון', cat: 'משחקי כיתה', w: 40, h: 64, d: { n: 8 }, R: Memory, pro: 1 },
  guessit: { e: '🎭', n: 'להציג או לצייר', cat: 'משחקי כיתה', w: 34, h: 48, d: { deck: 'בעלי חיים' }, R: GuessIt, pro: 1 },
  wyr: { e: '🤔', n: 'מה הייתם מעדיפים', cat: 'משחקי כיתה', w: 34, h: 38, d: { i: 0 }, R: Wyr, pro: 1 },
  four: { e: '🔴', n: 'ארבע בשורה', cat: 'משחקי כיתה', w: 36, h: 62, d: {}, R: Four, pro: 1 },
  mystery: { e: '🖼️', n: 'תמונה מסתורית', cat: 'משחקי כיתה', w: 34, h: 56, d: {}, R: Mystery, pro: 1 },
  facts: { e: '➗', n: 'מרוץ תרגילים', cat: 'משחקי כיתה', w: 34, h: 40, d: { op: '×', max: 10 }, R: Facts, pro: 1 },
  scramble: { e: '🔤', n: 'מילים מבולבלות', cat: 'משחקי כיתה', w: 34, h: 44, d: {}, R: Scramble, pro: 1 },
}
