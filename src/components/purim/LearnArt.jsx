// Original colour drawings for the Purim summaries (/holidays/purim/learn), one banner per topic in a 320 × 110 box.
const K = '#111'
const sw = { stroke: K, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Floor = () => <path d="M0 100 C70 95 130 98 170 96 C220 94 270 98 320 95 V110 H0 Z" fill="#e9d5ff" stroke={K} strokeWidth="1.5" />
const Confetti = ({ seed = 0 }) => <>{[[22, 18], [300, 22], [60, 10], [262, 12], [12, 60], [308, 64], [150, 8], [190, 14]].map(([x, y], i) => <rect key={i} x={x} y={y} width="6" height="3" rx="1" transform={`rotate(${(i * 47 + seed) % 180} ${x} ${y})`} fill={['#f472b6', '#facc15', '#60a5fa', '#34d399'][i % 4]} />)}</>

function Scroll({ x, y, w = 150, h = 74 }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fdf2d0" {...sw} />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-w / 2 + 14} ${-h / 2 + 14 + i * 11} H${w / 2 - 14}`} stroke="#8a6d3b" strokeWidth="2" strokeDasharray={i % 2 ? '10 4' : '18 5'} />)}
    {[-1, 1].map(s => <g key={s}><rect x={s * w / 2 - 8} y={-h / 2 - 8} width="16" height={h + 16} rx="7" fill="#b7793c" {...sw} /><circle cx={s * w / 2} cy={-h / 2 - 12} r="5" fill="#e0a95b" {...sw} /><circle cx={s * w / 2} cy={h / 2 + 12} r="5" fill="#e0a95b" {...sw} /></g>)}
  </g>
}

function Crown({ x, y, s = 1, fill = '#facc15' }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 14 L-34 -18 L-16 -2 L0 -26 L16 -2 L34 -18 L30 14 Z" fill={fill} {...sw} />
    <rect x="-31" y="12" width="62" height="9" rx="3" fill="#eab308" {...sw} />
    {[[-34, -20], [0, -28], [34, -20]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="3.5" fill="#f472b6" {...sw} />)}
    <circle cx="0" cy="4" r="4.5" fill="#60a5fa" {...sw} />
  </g>
}

function Mask({ x, y, s = 1, fill = '#a78bfa', flip = false }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-34 -6 C-34 -22 -14 -22 0 -14 C14 -22 34 -22 34 -6 C34 14 18 20 8 12 C4 8 -4 8 -8 12 C-18 20 -34 14 -34 -6 Z" fill={fill} {...sw} />
    <ellipse cx="-15" cy="-4" rx="7" ry="5" fill="white" {...sw} /><ellipse cx="15" cy="-4" rx="7" ry="5" fill="white" {...sw} />
    <path d="M34 -8 C42 -18 40 -30 32 -34" fill="none" stroke="#f472b6" strokeWidth="3" strokeLinecap="round" />
    <path d="M24 18 L30 40" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" />
  </g>
}

function Grogger({ x, y, s = 1, tilt = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x="-5" y="8" width="10" height="32" rx="4" fill="#b7793c" {...sw} />
    <path d="M-20 -14 L18 -14 L22 6 L-16 6 Z" fill="#60a5fa" {...sw} />
    <path d="M-14 -10 V2 M-6 -10 V2 M2 -10 V2 M10 -10 V2" stroke="#1e3a8a" strokeWidth="1.5" />
    <circle cx="0" cy="8" r="5" fill="#facc15" {...sw} />
    <path d="M28 -18 l8 -4 M30 -8 l9 0 M28 2 l8 4" stroke={K} strokeWidth="2" strokeLinecap="round" />
  </g>
}

function Hamantasch({ x, y, s = 1, fill = '#7c2d12' }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -24 C6 -24 28 14 25 19 C22 24 -22 24 -25 19 C-28 14 -6 -24 0 -24 Z" fill="#f2c27b" {...sw} />
    <path d="M0 -6 L11 12 H-11 Z" fill={fill} {...sw} />
  </g>
}

function Basket({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26 -8 C-26 -40 26 -40 26 -8" fill="none" stroke="#b7793c" strokeWidth="5" strokeLinecap="round" />
    <circle cx="-12" cy="-14" r="9" fill="#ef4444" {...sw} />
    <rect x="2" y="-26" width="9" height="20" rx="3" fill="#34d399" {...sw} />
    <Hamantasch x={16} y={-14} s={0.45} />
    <path d="M-36 -8 H36 L28 30 H-28 Z" fill="#e0a95b" {...sw} />
    <path d="M-33 4 H33 M-30 17 H30" stroke="#8a5a2b" strokeWidth="1.6" />
    <path d="M-6 -8 L-2 4 L8 -6" fill="#f472b6" {...sw} />
  </g>
}

function Coin({ x, y, r = 12, label = '½' }) {
  return <g><circle cx={x} cy={y} r={r} fill="#facc15" {...sw} /><circle cx={x} cy={y} r={r - 4} fill="none" stroke="#a16207" strokeWidth="1.4" />
    <text x={x} y={y + r * 0.38} textAnchor="middle" fontSize={r * 1.05} fontWeight="800" fill="#713f12" fontFamily="Heebo, Arial, sans-serif">{label}</text></g>
}

function Hands({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-40 10 C-34 -4 -16 -6 -4 2 L-2 12 C-14 8 -24 10 -30 18 Z" fill="#f2c9a0" {...sw} />
    <path d="M40 10 C34 -4 16 -6 4 2 L2 12 C14 8 24 10 30 18 Z" fill="#d9a57a" {...sw} />
  </g>
}

function Table() {
  return <g>
    <path d="M30 70 H290 L300 86 H20 Z" fill="#fef3c7" {...sw} />
    <path d="M40 86 V102 M280 86 V102" stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="160" cy="62" rx="34" ry="10" fill="white" {...sw} />
    <path d="M136 60 C140 44 180 44 184 60 Z" fill="#c2410c" {...sw} />
    {[[80, 1], [240, 1]].map(([x]) => <g key={x}><path d={`M${x - 8} 40 H${x + 8} L${x + 5} 62 H${x - 5} Z`} fill="#dc2626" {...sw} /><path d={`M${x} 62 V68 M${x - 7} 69 H${x + 7}`} stroke={K} strokeWidth="2" /></g>)}
    <Hamantasch x={112} y={60} s={0.4} fill="#4c1d95" /><Hamantasch x={208} y={60} s={0.4} />
    <path d="M150 28 C150 20 156 20 156 14 M164 28 C164 20 170 20 170 14" stroke="#94a3b8" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
}

function Walls() {
  return <g>
    <path d="M20 100 V48 H300 V100 Z" fill="#e7d3a8" {...sw} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={20 + i * 20} y="38" width="12" height="12" fill="#e7d3a8" {...sw} />)}
    <path d="M140 100 V72 C140 58 180 58 180 72 V100 Z" fill="#7c2d12" {...sw} />
    <path d="M60 48 V36 H100 V48 M220 48 V36 H260 V48" fill="#d6bf8e" {...sw} />
    {[[50, 64], [80, 80], [230, 66], [268, 82], [110, 58], [205, 88]].map(([a, b]) => <path key={a} d={`M${a} ${b} h16`} stroke="#b08b52" strokeWidth="1.5" />)}
    <circle cx="282" cy="18" r="11" fill="#fde68a" {...sw} />
  </g>
}

export default function LearnArt({ kind }) {
  let body
  if (kind === 'megillah') body = <><Confetti /><Scroll x={160} y={56} /><Crown x={46} y={64} s={0.7} /><Grogger x={274} y={52} s={0.8} tilt={-15} /></>
  else if (kind === 'crown') body = <><Floor /><Crown x={160} y={54} s={1.3} /><Crown x={62} y={72} s={0.7} fill="#c084fc" /><Mask x={262} y={60} s={0.85} fill="#f472b6" /></>
  else if (kind === 'flip') body = <><Confetti seed={30} /><Mask x={100} y={52} s={1.1} /><g transform="translate(220 56) rotate(180)"><Mask x={0} y={0} s={1.1} fill="#fbbf24" /></g><path d="M146 30 C160 16 176 16 186 30 M186 30 l-8 -2 M186 30 l2 -8" fill="none" stroke={K} strokeWidth="2.5" strokeLinecap="round" /><path d="M186 84 C172 98 156 98 146 84 M146 84 l8 2 M146 84 l-2 8" fill="none" stroke={K} strokeWidth="2.5" strokeLinecap="round" /></>
  else if (kind === 'grogger') body = <><Confetti seed={60} /><Grogger x={90} y={50} s={1.2} tilt={-20} /><Grogger x={226} y={50} s={1.2} tilt={18} /><Scroll x={160} y={74} w={60} h={22} /></>
  else if (kind === 'basket') body = <><Floor /><Basket x={160} y={62} s={1.15} /><Hamantasch x={60} y={78} s={0.8} /><Hamantasch x={264} y={78} s={0.8} fill="#4c1d95" /></>
  else if (kind === 'coins') body = <><Floor /><Hands x={160} y={60} /><Coin x={148} y={52} /><Coin x={172} y={48} /><Coin x={160} y={34} /><rect x="40" y="52" width="56" height="40" rx="6" fill="#60a5fa" {...sw} /><rect x="56" y="56" width="24" height="5" rx="2" fill={K} /><text x="68" y="82" textAnchor="middle" fontSize="12" fontWeight="800" fill="white" fontFamily="Heebo, Arial, sans-serif">צדקה</text><Coin x={262} y={70} r={14} /><Coin x={286} y={84} r={10} /></>
  else if (kind === 'table') body = <><Confetti seed={90} /><Table /></>
  else if (kind === 'masks') body = <><Floor /><Mask x={70} y={50} s={0.9} fill="#34d399" /><Mask x={160} y={44} s={1.15} /><Mask x={250} y={50} s={0.9} fill="#f472b6" flip /><Confetti seed={10} /></>
  else if (kind === 'hamantaschen') body = <><Floor />{[[70, 70, '#7c2d12'], [120, 60, '#4c1d95'], [170, 70, '#b91c1c'], [220, 60, '#7c2d12'], [262, 72, '#4c1d95']].map(([x, y, f]) => <Hamantasch key={x} x={x} y={y} s={0.9} fill={f} />)}<circle cx="30" cy="40" r="14" fill="#1f2937" {...sw} /><text x="30" y="45" textAnchor="middle" fontSize="11" fill="white" fontFamily="Heebo, Arial, sans-serif">פרג</text></>
  else body = <Walls />
  return <svg viewBox="0 0 320 110" className="mx-auto mb-4 block w-full" style={{ maxWidth: 420 }} aria-hidden="true">{body}</svg>
}
