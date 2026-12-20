import { Body } from './PesachIcon'

// Original colour drawings for the Pesach summaries (/holidays/pesach/learn), one banner per topic in a 320 × 110 box.
// Matza, seder plate, cup, frog, afikoman bag and haggadah come from PesachIcon; the rest is drawn here.
const K = '#111'
const sw = { stroke: K, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Icon = ({ id, x, y, s = 0.6 }) => <g transform={`translate(${x - 50 * s} ${y - 50 * s}) scale(${s})`}><Body id={id} /></g>
const Floor = () => <path d="M0 100 C70 95 130 98 170 96 C220 94 270 98 320 95 V110 H0 Z" fill="#fde68a" stroke={K} strokeWidth="1.5" />
const Sun = ({ x = 290, y = 20 }) => <circle cx={x} cy={y} r="12" fill="#facc15" {...sw} />
const Pyramid = ({ x, w = 90, h = 70, y = 98 }) => <g><path d={`M${x - w / 2} ${y} L${x} ${y - h} L${x + w / 2} ${y} Z`} fill="#fcd34d" {...sw} /><path d={`M${x} ${y - h} L${x + w / 6} ${y}`} stroke="#d97706" strokeWidth="1.5" /></g>
const Wave = ({ y, color = '#e0f2fe' }) => <path d={`M0 ${y} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} fill="none" stroke={color} strokeWidth="2.5" />

function Kid({ x, y, color, s = 1, hat }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-16 40 C-16 12 16 12 16 40 Z" fill={color} {...sw} />
    <circle cy="0" r="13" fill="#fcd9b6" {...sw} />
    {hat && <path d="M-13 -4 C-12 -18 12 -18 13 -4 Z" fill={hat} {...sw} />}
    <circle cx="-4" cy="1" r="1.6" fill={K} /><circle cx="4" cy="1" r="1.6" fill={K} />
    <path d="M-4 6 C-2 8 2 8 4 6" fill="none" stroke={K} strokeWidth="1.5" strokeLinecap="round" />
  </g>
}

export default function LearnArt({ kind }) {
  let body
  if (kind === 'pyramids') body = <><Sun /><Floor /><Pyramid x={80} /><Pyramid x={170} w={120} h={86} /><Pyramid x={256} w={70} h={52} />{[[30, 86], [52, 86], [41, 74]].map(([x, y]) => <rect key={x + y} x={x} y={y} width="20" height="10" rx="1" fill="#c2410c" {...sw} strokeWidth="1.4" />)}</>
  else if (kind === 'basket') body = <><rect x="0" y="58" width="320" height="52" fill="#bae6fd" /><Wave y={62} color="#0284c7" />{[30, 44, 270, 286, 300].map((x, i) => <path key={x} d={`M${x} 90 C${x - 3} 60 ${x + 3} 36 ${x + (i % 2 ? 5 : -5)} 20`} fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />)}<path d="M118 60 C118 80 202 80 202 60 Z" fill="#d6a461" {...sw} /><path d="M126 60 C140 42 180 42 194 60" fill="#fef3c7" {...sw} /><circle cx="160" cy="50" r="9" fill="#fcd9b6" {...sw} /><Wave y={92} /></>
  else if (kind === 'frogs') body = <><Floor />{[[60, 70, 0.5], [130, 56, 0.62], [200, 70, 0.5], [262, 58, 0.58]].map(([x, y, s]) => <Icon key={x} id="frog" x={x} y={y} s={s} />)}<Sun x={28} y={22} /></>
  else if (kind === 'sea') body = <><path d="M0 10 C20 4 40 18 60 10 C80 4 100 18 120 10 V110 H0 Z" fill="#38bdf8" {...sw} /><path d="M200 10 C220 4 240 18 260 10 C280 4 300 18 320 10 V110 H200 Z" fill="#38bdf8" {...sw} /><path d="M120 110 V24 H200 V110 Z" fill="#fde68a" /><Kid x={146} y={60} color="#2563eb" s={0.8} /><Kid x={176} y={40} color="#dc2626" s={0.7} /><Wave y={50} /><Wave y={80} /></>
  else if (kind === 'haggadah') body = <><Floor /><Icon id="haggadah" x={160} y={54} s={0.9} /><Icon id="cup" x={62} y={64} s={0.6} /><Icon id="matza" x={258} y={70} s={0.55} /></>
  else if (kind === 'questions') body = <><Floor /><Kid x={160} y={46} color="#f472b6" s={1.1} hat="#7c3aed" />{[[70, 40], [110, 22], [210, 22], [250, 40]].map(([x, y], i) => <text key={x} x={x} y={y + 14} textAnchor="middle" fontSize="30" fontWeight="900" fill={['#2563eb', '#16a34a', '#ea580c', '#a855f7'][i]} fontFamily="Heebo, Arial, sans-serif">?</text>)}</>
  else if (kind === 'plate') body = <><Floor /><Icon id="plate" x={160} y={54} s={0.95} /><Icon id="matza" x={58} y={70} s={0.5} /><Icon id="cup" x={262} y={64} s={0.55} /></>
  else if (kind === 'matza') body = <><Floor /><Icon id="matza" x={110} y={56} s={0.8} /><Icon id="matza" x={190} y={60} s={0.7} /><g transform="translate(270 40)"><path d="M-6 30 V-6" stroke="#92400e" strokeWidth="3" /><path d="M-6 -6 C-16 -14 -12 -26 -4 -30 C-4 -20 4 -14 -6 -6 Z" fill="#fb923c" {...sw} /></g><path d="M30 44 C26 26 42 20 48 34 C54 20 70 26 66 44 L48 62 Z" fill="#fff" {...sw} /></>
  else if (kind === 'cups') body = <><Floor />{[64, 128, 192, 256].map((x, i) => <Icon key={x} id="cup" x={x} y={58} s={i === 3 ? 0.62 : 0.55} />)}<path d="M290 30 h20 v66 h-20 z" fill="#93c5fd" {...sw} strokeWidth="1.4" /></>
  else if (kind === 'sons') body = <><Floor />{[['#2563eb', '#1e3a8a'], ['#dc2626', null], ['#16a34a', '#facc15'], ['#a855f7', null]].map(([c, h], i) => <Kid key={i} x={64 + i * 64} y={50} color={c} hat={h} s={i === 3 ? 0.8 : 1} />)}</>
  else body = <><Floor /><Icon id="plate" x={160} y={50} s={0.75} /><path d="M100 24 C120 6 200 6 220 24" fill="none" stroke={K} strokeWidth="2" strokeDasharray="4 4" /><Kid x={60} y={54} color="#0ea5e9" hat="#facc15" /><Kid x={262} y={54} color="#ea580c" /><path d="M24 70 l14 -26 M30 74 l14 -26" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" /></>
  return <svg viewBox="0 0 320 110" className="mx-auto mb-4 block w-full" style={{ maxWidth: 420 }} aria-hidden="true">{body}</svg>
}
