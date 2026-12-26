import { useMemo, useState } from 'react'
import PrintPreview from '../components/ui/PrintPreview'
import { matchCatalog } from './logic/brain/matchsticks.js'

// Printable matchstick puzzles: 12 puzzles from the game's own levels (4 easy, 4 medium, 4 hard) and a page of answers.
// Segments: top, upper right, lower right, bottom, lower left, upper left, middle (as in logic/brain/matchsticks.js).
const SEGMENTS = [[4, 0, 26, 0], [30, 4, 30, 26], [30, 34, 30, 56], [4, 60, 26, 60], [0, 34, 0, 56], [0, 4, 0, 26], [4, 30, 26, 30]]
const TEXT = {
  he: { button: '🖨️ הדפיסו 12 חידות גפרורים עם תשובות', title: 'חידות גפרורים', answers: 'חידות גפרורים: תשובות', sub: 'מתקנים כל תרגיל. מזיזים או מסירים בדיוק את מספר הגפרורים שכתוב.', note: 'זו דרך אחת לפתור. לפעמים יש יותר מתשובה אחת.', levels: ['קל', 'בינוני', 'קשה'], move: n => n === 1 ? 'הזיזו גפרור אחד' : `הזיזו ${n} גפרורים`, remove: n => n === 1 ? 'הסירו גפרור אחד' : `הסירו ${n} גפרורים` },
  en: { button: '🖨️ Print 12 matchstick puzzles with answers', title: 'Matchstick puzzles', answers: 'Matchstick puzzles: answers', sub: 'Fix every equation. Move or remove exactly the number of matches shown.', note: 'This is one way to solve each puzzle. Some have more than one answer.', levels: ['Easy', 'Medium', 'Hard'], move: n => `Move ${n} ${n === 1 ? 'match' : 'matches'}`, remove: n => `Remove ${n} ${n === 1 ? 'match' : 'matches'}` },
}

// Two "move" and two "remove" puzzles per difficulty, only those whose stored solution moves every match once.
export function sheetPuzzles(catalog = matchCatalog()) {
  return [1, 2, 3].flatMap(budget => ['move', 'remove', 'move', 'remove'].map((mode, k) => {
    const direct = catalog.filter(p => p.budget === budget && p.mode === mode && p.solution.length === budget && new Set(p.solution.map(s => s.from)).size === budget && !p.solution.some(s => p.solution.some(o => o.to === s.from)))
    return direct[3 + k * 5]
  }))
}
export const solvedMask = p => p.solution.reduce((mask, { from, to }) => (mask & ~(1 << from)) | (to === undefined ? 0 : 1 << to), p.initial.mask)

function Equation({ mask, operator }) {
  return <g>
    {[0, 1, 2].map(d => <g key={d} transform={`translate(${d * 62} 0)`}>
      {SEGMENTS.map(([x1, y1, x2, y2], i) => (mask >> (d * 7 + i)) & 1 ? <g key={i}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#111" strokeWidth="4" strokeLinecap="round" />
        <circle cx={x1} cy={y1} r="3.6" fill="#111" />
      </g> : null)}
    </g>)}
    <path d={operator === '+' ? 'M39 30H53M46 23V37' : 'M39 30H53'} stroke="#111" strokeWidth="4" strokeLinecap="round" />
    <path d="M101 25H115M101 35H115" stroke="#111" strokeWidth="4" strokeLinecap="round" />
  </g>
}

function Sheet({ puzzles, t, answers, rtl }) {
  const dir = rtl ? 'rtl' : 'ltr'
  const label = { textAnchor: 'middle', fontFamily: 'Heebo, Arial, sans-serif', fill: '#111', direction: dir }
  return <article className="buga-a4"><div className="print-art">
    <svg viewBox="0 0 600 820" role="img" aria-label={answers ? t.answers : t.title} style={{ width: '100%', height: '100%', background: 'white' }}>
      <text x="300" y="44" fontSize="30" fontWeight="800" {...label}>{answers ? t.answers : t.title}</text>
      <text x="300" y="74" fontSize="16" fontWeight="600" {...label}>{answers ? t.note : t.sub}</text>
      {puzzles.map((p, i) => {
        const row = Math.floor(i / 2), col = rtl ? 1 - i % 2 : i % 2
        return <g key={i} transform={`translate(${25 + col * 280} ${94 + row * 118})`}>
          <rect width="270" height="110" rx="12" fill="white" stroke="#999" strokeWidth="1.2" />
          <text x="135" y="22" fontSize="15" fontWeight="700" {...label}>{`${i + 1}. ${t[p.mode](p.budget)} (${t.levels[p.budget - 1]})`}</text>
          <g transform="translate(58 38)"><Equation mask={answers ? solvedMask(p) : p.initial.mask} operator={p.operator} /></g>
        </g>
      })}
    </svg>
  </div></article>
}

export default function MatchstickSheet({ lang = 'he' }) {
  const [open, setOpen] = useState(false)
  const puzzles = useMemo(() => sheetPuzzles(), [])
  const t = TEXT[lang], rtl = lang === 'he'
  return <p style={{ textAlign: 'center', margin: '0 0 26px' }}>
    <button type="button" className="arc-band" style={{ fontSize: 18, padding: '10px 20px' }} onClick={() => setOpen(true)}>{t.button}</button>
    {open && <PrintPreview lang={lang} title={t.title} onClose={() => setOpen(false)}>
      <Sheet puzzles={puzzles} t={t} rtl={rtl} /><Sheet puzzles={puzzles} t={t} rtl={rtl} answers />
    </PrintPreview>}
  </p>
}
