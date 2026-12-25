import { Sheet, T } from '../printables/PrintableShell'

// Hebrew handwriting (כתב יד) practice sheet, shared by /letters/cursive and /printables/hebrew-letters.
// The glyphs come from the Ktav Yad CLM font (Culmus, GPL), loaded as 'KtavYad' in index.css.
const KTAV = 'KtavYad, Heebo, sans-serif'

// Handwriting lines: top (dashed) and baseline, like a first-grade notebook.
export const Lines = ({ y, h = 16, x1 = 12, x2 = 188 }) => <g>
  <line x1={x1} x2={x2} y1={y} y2={y} stroke="#bfdbfe" strokeWidth=".5" strokeDasharray="2 1.5" />
  <line x1={x1} x2={x2} y1={y + h} y2={y + h} stroke="#60a5fa" strokeWidth=".7" />
</g>
export const K = ({ x, y, size, fill = '#111', children }) => <text x={x} y={y} fontSize={size} fontFamily={KTAV} fill={fill} textAnchor="middle" direction="rtl">{children}</text>

// One letter per band: a model, then grey copies to trace, then an empty line.
export function CursivePracticeSheet({ letters }) {
  return <Sheet label={`תרגול כתב: ${letters.map(x => x.l).join(' ')}`}>
    <T x={100} y={14} size={8} weight={900}>תרגול כתיבה בכתב יד</T>
    <T x={190} y={14} size={4} anchor="start" fill="#666">שם: ____________</T>
    {letters.map((x, i) => {
      const y = 24 + i * 61
      return <g key={x.l}>
        <rect x={168} y={y} width={22} height={22} rx={3} fill="#fef9c3" />
        <T x={179} y={y + 9} size={8} weight={700}>{x.l}</T>
        <K x={179} y={y + 20} size={11} fill="#7548b3">{x.l}</K>
        <Lines y={y + 2} h={16} x2={164} />
        {Array.from({ length: 7 }, (_, k) => <K key={k} x={154 - k * 21} y={y + 18} size={20} fill={k === 0 ? '#111' : '#cbd5e1'}>{x.l}</K>)}
        <Lines y={y + 27} h={16} x2={188} />
        <Lines y={y + 49} h={0} x2={188} />
      </g>
    })}
  </Sheet>
}
