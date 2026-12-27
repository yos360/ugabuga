import { useEffect, useRef, useState } from 'react'

// The letter of the round for "האות המשוגעת" (owner, 27.12.2026: "you press play and there is no letter"). The levels follow
// the tip on the game page: מ ש כ א are the fun ones, ע ט צ the hard ones. No final letters.
export const LETTERS = { easy: [...'אבהכלמנרשת'], all: [...'אבגדהוזחטיכלמנסעפצקרשת'], hard: [...'גדוזחטיסעפצק'] }
export const LEVELS = [['easy', 'אותיות קלות'], ['all', 'כל האותיות'], ['hard', 'קשות']]
export const nextLetter = (level, now) => { const l = LETTERS[level].filter(x => x !== now); return l[Math.floor(Math.random() * l.length)] }
const small = 'wobbly-sm min-h-[44px] border-2 border-[var(--border)] px-3 py-1 text-base font-bold cursor-pointer'

export default function CrazyLetter() {
  const [level, setLevel] = useState('easy'), [letter, setLetter] = useState(() => nextLetter('easy')), [n, setN] = useState(0)
  const draw = l => { setLetter(x => nextLetter(l, x)); setN(x => x + 1) }
  return <div className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:mb-6">
    <div className="text-center" role="status">
      <p className="text-base font-bold sm:text-xl">כל תשובה מתחילה באות</p>
      <b key={n} className="buga-fade-in mx-auto mt-1 grid h-24 w-24 place-items-center rounded-3xl border-[4px] border-[var(--border)] bg-[var(--postit)] font-display text-7xl leading-none sketch-shadow-sm sm:h-36 sm:w-36 sm:text-8xl">{letter}</b>
    </div>
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={() => draw(level)} className="wobbly-md sketch-press min-h-[52px] border-[3px] border-[var(--border)] bg-[#4caf50] px-5 py-2 font-display text-xl font-bold text-white cursor-pointer">🎲 אות אחרת</button>
      <div className="flex flex-wrap justify-center gap-1">{LEVELS.map(([id, name]) => <button key={id} type="button" aria-pressed={level === id} onClick={() => { setLevel(id); draw(id) }} className={`${small} ${level === id ? 'bg-[var(--accent)] text-white' : 'bg-white'}`}>{name}</button>)}</div>
    </div>
  </div>
}

// Five seconds to answer: the rule of the game, now on the screen. A new card resets it.
export function FiveSeconds({ card }) {
  const [left, setLeft] = useState(null), timer = useRef(0)
  useEffect(() => { clearInterval(timer.current); setLeft(null) }, [card])
  useEffect(() => () => clearInterval(timer.current), [])
  const start = () => { clearInterval(timer.current); setLeft(5); timer.current = setInterval(() => setLeft(x => { if (x <= 1) clearInterval(timer.current); return Math.max(0, x - 1) }), 1000) }
  return <button type="button" onClick={start} aria-live="polite" className={`wobbly-md sketch-press mt-4 min-h-[52px] min-w-[11rem] border-[3px] border-[var(--border)] px-5 py-2 font-display text-xl font-bold cursor-pointer sm:mt-8 sm:text-2xl ${left === 0 ? 'bg-[var(--accent)] text-white' : left ? 'bg-[var(--postit)]' : 'bg-white'}`}>{left === null ? '⏱️ 5 שניות לענות' : left === 0 ? '⏰ נגמר הזמן!' : left}</button>
}
