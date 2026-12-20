import { useState } from 'react'
import { Sheet, T } from '../printables/PrintableShell'
import SpeciesIcon from '../tubishvat/SpeciesIcon'
import PurimIcon, { PURIM_ICON_IDS } from '../purim/PurimIcon'
import PesachIcon, { PESACH_ICON_IDS } from '../pesach/PesachIcon'
import { wrapLines } from '../../data/hanukkahLighting'
import { parseAnswer } from '../../utils/parseAnswer'

// Shared parts of the holiday maths pages (Hanukkah, Tu BiShvat, Purim, Pesach): the printed problem sheet with its answer
// sheet, and the on-screen problem card. A problem: { id, q, a, unit, sol, art? }; art = { fruit, groups: [n, …], gone? }
// draws fruit to count (kindergarten), with `gone` of them faded.

function Lines({ lines, y, size = 4.7, gap = 6.4, weight = 500, fill = '#111' }) {
  return lines.map((l, i) => <T key={i} x={190} y={y + i * gap} size={size} anchor="start" weight={weight} fill={fill}>{l}</T>)
}

// art.fruit is a SpeciesIcon id (Tu BiShvat), a PurimIcon id (Purim) or a PesachIcon id (Pesach).
const Icon = ({ id, size }) => PURIM_ICON_IDS.includes(id) ? <PurimIcon id={id} size={size} /> : PESACH_ICON_IDS.includes(id) ? <PesachIcon id={id} size={size} /> : <SpeciesIcon id={id} size={size} />
const artItems = ({ groups, gone = 0 }) => groups.flatMap((n, g) => Array.from({ length: n }, (_, i) => ({ g, gone: g === groups.length - 1 && i >= n - gone })))
export function Pics({ art, size }) {
  return <span className="inline-flex flex-wrap items-center gap-1" aria-hidden="true">
    {artItems(art).map((x, i, all) => <span key={i} style={{ opacity: x.gone ? 0.25 : 1, marginInlineStart: i && all[i - 1].g !== x.g ? size * 0.7 : 0 }}><Icon id={art.fruit} size={size} /></span>)}
  </span>
}
// The same row inside the printed sheet, from the right edge.
function PrintPics({ art, y, size = 13 }) {
  return artItems(art).map((x, i) => <g key={i} opacity={x.gone ? 0.25 : 1} transform={`translate(${188 - size - i * (size + 1) - x.g * 7} ${y})`}><Icon id={art.fruit} size={size} /></g>)
}
const ART_H = 19

// Problems stacked down the page; `answers` adds the worked solution under each one.
// grade = { label, topic }. A problem with art gets a box for the answer at the left of the drawing.
export function ProblemSheet({ title, ink, accent, corner, grade, problems, answers }) {
  const blocks = problems.reduce((out, p, i) => {
    const lines = wrapLines(`${i + 1}. ${p.q}`, 66)
    const sol = answers ? wrapLines(`${p.sol} תשובה: ${p.a.toLocaleString('en-US')}${p.unit === '%' ? '%' : p.unit ? ` ${p.unit}` : ''}`, 74) : []
    const prev = out[out.length - 1]
    const top = prev ? prev.end + (prev.p.art ? (answers ? prev.sol.length * 5.6 + 3 : 8) : answers ? prev.sol.length * 5.6 + 6 : 16) : 50
    return [...out, { p, lines, sol, top, end: top + lines.length * 6.4 + (p.art ? ART_H : 0) }]
  }, [])
  return <Sheet label={`${title} — ${grade.label}${answers ? ' — פתרונות' : ''}`}>
    <rect x="5" y="5" width="190" height="260" rx="7" fill="none" stroke={ink} strokeWidth="0.8" />
    {corner}
    <T x="100" y="20" size="10" weight="800" fill={ink}>{answers ? `פתרונות — ${title}` : title}</T>
    <T x="100" y="29" size="5" weight="700" fill={accent}>{`${grade.label} · ${grade.topic}`}</T>
    {!answers && <T x="190" y="40" size="4.2" anchor="start">שם: ____________________</T>}
    {blocks.map(({ p, lines, sol, top, end }) => <g key={p.id}>
      <Lines lines={lines} y={top} />
      {p.art && <>
        <PrintPics art={p.art} y={end - ART_H - 2} />
        <rect x="12" y={end - ART_H - 3} width="24" height="15" rx="3" fill="#fff" stroke={ink} strokeWidth="0.7" />
        {answers && <T x="24" y={end - ART_H + 8} size="10" weight="800" fill={ink}>{p.a}</T>}
      </>}
      {answers
        ? <Lines lines={sol} y={end} size="4.1" gap="5.6" weight={400} fill={ink} />
        : !p.art && <T x="190" y={end + 3} size="4.2" anchor="start" fill="#555">{`תרגיל: ______________   תשובה: ________ ${p.unit === '%' ? '%' : p.unit}`}</T>}
    </g>)}
  </Sheet>
}

// The on-screen version: one input per problem, check, and the worked solution on request.
export function ProblemCard({ p, n }) {
  const [value, setValue] = useState(''), [state, setState] = useState(null), [shown, setShown] = useState(false)
  const check = e => {
    e.preventDefault()
    const v = parseAnswer(value)
    setState(v === null ? 'empty' : v === p.a ? 'right' : 'wrong')
  }
  return <li className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow-sm">
    <p className="mb-3 text-lg leading-relaxed"><b>{n}.</b> {p.q}</p>
    {p.art && <div className="mb-3"><Pics art={p.art} size={44} /></div>}
    <form onSubmit={check} className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 font-bold">תשובה:
        <input inputMode="decimal" value={value} onChange={e => { setValue(e.target.value); setState(null) }} className="w-28 rounded-xl border-2 border-[var(--border)] px-3 py-2 text-center text-lg" aria-label={`תשובה לשאלה ${n}`} />
        {p.unit && <span>{p.unit}</span>}
      </label>
      <button type="submit" className="min-h-[44px] rounded-xl bg-blue-700 px-4 font-bold text-white">בדיקה</button>
      <button type="button" onClick={() => setShown(s => !s)} className="min-h-[44px] rounded-xl border-2 border-[var(--border)] px-4 font-bold">{shown ? 'הסתרת הפתרון' : 'איך פותרים?'}</button>
    </form>
    <p aria-live="polite" className="mt-2 min-h-[1.5rem] font-bold">
      {state === 'right' && <span className="text-green-700">✅ נכון מאוד!</span>}
      {state === 'wrong' && <span className="text-red-700">❌ עוד לא. נסו שוב, או לחצו על "איך פותרים?"</span>}
      {state === 'empty' && <span className="text-amber-700">כתבו מספר בתיבה.</span>}
    </p>
    {shown && <p className="rounded-xl bg-blue-50 p-3">{p.sol} <b>התשובה: {p.a.toLocaleString('en-US')}{p.unit === '%' ? '%' : p.unit ? ` ${p.unit}` : ''}</b></p>}
  </li>
}
