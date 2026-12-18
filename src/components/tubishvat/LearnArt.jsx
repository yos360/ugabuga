import SpeciesIcon from './SpeciesIcon'
import { Blossom, Cup } from './SederArt'
import { SmallTree } from './EscapeArt'

// Original drawings for the Tu BiShvat summaries (/holidays/tu-bishvat/learn), one banner per topic in a 320 × 110 box.
const K = '#111', BARK = '#8a5a2b', LEAF = '#5fae4b'
const Icon = ({ id, x, y, size = 44 }) => <g transform={`translate(${x - size / 2} ${y - size / 2})`}><SpeciesIcon id={id} size={size} /></g>
const Ground = () => <path d="M0 100 C60 92 120 96 160 94 C210 92 270 97 320 92 V110 H0 Z" fill="#a3d977" stroke={K} strokeWidth="1.5" />

function BigTree({ x, y, s = 1, blossoms = false }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0 C-5 -20 -4 -32 -2 -42 L2 -42 C4 -32 5 -20 6 0 Z" fill={BARK} stroke={K} strokeWidth="1.8" />
    <path d="M-1 -30 L-18 -48 M1 -34 L18 -52 M0 -40 L-4 -60" stroke={BARK} strokeWidth="4" strokeLinecap="round" />
    {blossoms
      ? [[-18, -50], [18, -54], [-4, -62], [-28, -40], [28, -44], [8, -70], [-14, -68], [20, -66], [-30, -56]].map(([bx, by], i) => <Blossom key={i} x={bx} y={by} r={7} />)
      : <><circle cx="0" cy="-58" r="26" fill={LEAF} stroke={K} strokeWidth="1.8" /><circle cx="-20" cy="-46" r="15" fill={LEAF} stroke={K} strokeWidth="1.8" /><circle cx="20" cy="-48" r="16" fill={LEAF} stroke={K} strokeWidth="1.8" /></>}
  </g>
}

function Rings({ x, y, r = 40 }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill="#d9a86c" stroke={K} strokeWidth="2.5" />
    <circle cx={x} cy={y} r={r - 4} fill="none" stroke="#7a4a24" strokeWidth="3" />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={x + (6 - i) * 0.6} cy={y} r={(r - 8) * (i + 1) / 7} fill="none" stroke="#9a6a3a" strokeWidth="1.4" />)}
    <circle cx={x + 4} cy={y} r="2.5" fill="#7a4a24" />
  </g>
}

function Sprout({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-16 0 H16 L12 18 H-12 Z" fill="#c2703d" stroke={K} strokeWidth="1.8" />
    <path d="M0 0 V-22" stroke="#3f7d20" strokeWidth="3" strokeLinecap="round" />
    <path d="M0 -14 C-6 -24 -18 -24 -20 -20 C-16 -12 -6 -12 0 -14 Z M0 -20 C6 -30 18 -30 20 -26 C16 -18 6 -18 0 -20 Z" fill="#7cb342" stroke="#3f7d20" strokeWidth="1.4" />
  </g>
}

function DriedFruit({ x, y, kind }) {
  if (kind === 'raisin') return <g transform={`translate(${x} ${y})`}>{[[-8, 0], [6, -4], [0, 8], [12, 8]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx="6" ry="5" fill="#5b2a5e" stroke={K} strokeWidth="1.3" />)}</g>
  if (kind === 'apricot') return <g transform={`translate(${x} ${y})`}><ellipse rx="14" ry="11" fill="#f59e0b" stroke={K} strokeWidth="1.6" /><path d="M-8 -2 C-2 2 4 2 9 -3" fill="none" stroke="#b45309" strokeWidth="1.4" /></g>
  return <g transform={`translate(${x} ${y})`}><path d="M-22 6 C-14 -10 14 -10 24 -2 C26 2 22 6 18 6 C6 2 -8 4 -18 12 C-22 12 -24 9 -22 6 Z" fill="#6b3a1e" stroke={K} strokeWidth="1.6" />
    {[-10, -2, 6, 14].map(a => <circle key={a} cx={a} cy={a > 0 ? -1 : 2} r="1.6" fill="#3b1d0c" />)}</g>
}

export default function LearnArt({ kind }) {
  let body
  if (kind === 'species') body = <>{['wheat', 'barley', 'grape', 'fig', 'pomegranate', 'olive', 'date'].map((id, i) => <Icon key={id} id={id} x={28 + i * 44} y={55} />)}</>
  else if (kind === 'cups') body = <><Ground />{['#fdf6d8', '#f6d3c2', '#d0596f', '#8a1c33'].map((fill, i) => <g key={fill} transform={`translate(${70 + i * 50} 30)`}><Cup fill={fill} size={58} /></g>)}<Icon id="pomegranate" x={40} y={78} size={34} /><Icon id="date" x={284} y={78} size={34} /></>
  else if (kind === 'rings') body = <><Ground /><Rings x={110} y={56} r={42} /><BigTree x={225} y={98} s={1.05} /></>
  else if (kind === 'planting') body = <><Ground /><Sprout x={80} y={78} /><Sprout x={160} y={78} /><Sprout x={240} y={78} /><SmallTree x={30} y={78} s={1.4} /><SmallTree x={290} y={78} s={1.4} /></>
  else if (kind === 'almond') body = <><Ground /><BigTree x={160} y={98} s={1.15} blossoms /><Blossom x={60} y={40} r={12} /><Blossom x={262} y={34} r={10} /></>
  else if (kind === 'forest') body = <><Ground />{[[30, 1.3], [80, 1.7], [130, 1.4], [190, 1.8], [245, 1.3], [292, 1.6]].map(([x, s]) => <SmallTree key={x} x={x} y={80} s={s} />)}</>
  else if (kind === 'dried') body = <><rect x="70" y="60" width="180" height="34" rx="16" fill="#f5deb3" stroke={K} strokeWidth="2" /><DriedFruit x={110} y={70} kind="carob" /><DriedFruit x={160} y={72} kind="apricot" /><DriedFruit x={204} y={68} kind="raisin" /><Icon id="fig" x={40} y={58} size={42} /><Icon id="date" x={282} y={58} size={42} /></>
  else body = <><Ground /><BigTree x={160} y={98} s={1.15} /><SmallTree x={60} y={84} s={1.3} /><SmallTree x={262} y={84} s={1.3} /></>
  return <svg viewBox="0 0 320 110" className="mx-auto mb-4 block w-full" style={{ maxWidth: 420 }} aria-hidden="true">{body}</svg>
}
