import { ALEFBET, MNEMONIC, PLAGUES } from '../../data/pesachEscape'
import { Body } from './PesachIcon'

// Original drawings for the Passover escape room: one visual per station, in a 320 × 170 box.
// Matza, cup, frog and afikoman bag come from PesachIcon (100 × 100 box), placed with Icon.
const K = '#111', FONT = 'Heebo, Arial, sans-serif'
const line = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Label = ({ x, y, size = 13, children, ...rest }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={K} fontFamily={FONT} direction="rtl" {...rest}>{children}</text>
const Icon = ({ id, x, y, s = 0.5 }) => <g transform={`translate(${x - 50 * s} ${y - 50 * s}) scale(${s})`}><Body id={id} /></g>
const Brick = ({ x, y, w = 40, h = 20, fill = '#c2410c' }) => <rect x={x} y={y} width={w} height={h} rx="2" fill={fill} {...line} strokeWidth="2" />
const FISH = ['#fb923c', '#60a5fa', '#4ade80', '#f472b6', '#facc15']

function Fish({ x, y, color, flip }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-14 0 C-8 -9 8 -9 12 0 C8 9 -8 9 -14 0 Z" fill={color} {...line} strokeWidth="1.8" />
    <path d="M12 0 L22 -7 V7 Z" fill={color} {...line} strokeWidth="1.8" />
    <circle cx="-7" cy="-2" r="1.6" fill={K} />
  </g>
}
function Person({ x, y, color }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-10 30 C-10 10 10 10 10 30 Z" fill={color} {...line} strokeWidth="2" />
    <circle cy="2" r="8" fill="#fcd9b6" {...line} strokeWidth="2" />
    <path d="M14 30 V-12" {...line} strokeWidth="2.5" stroke="#92400e" />
  </g>
}

export function EscapeArt({ visual: v, label }) {
  let art = null
  if (v.kind === 'box') {
    art = <g>
      <path d="M30 160 H290" {...line} />
      <rect x="86" y="70" width="148" height="88" rx="10" fill="#fbbf24" {...line} />
      <path d="M86 98 H234" stroke="#b45309" strokeWidth="4" />
      <Icon id="afikoman" x={160} y={44} s={0.55} />
      <rect x="142" y="104" width="36" height="32" rx="6" fill="#e5e7eb" {...line} /><path d="M149 104 V96 C149 84 171 84 171 96 V104" fill="none" {...line} strokeWidth="4" />
      <circle cx="160" cy="118" r="4" fill={K} /><path d="M160 118 V127" {...line} />
      <Icon id="frog" x={268} y={128} s={0.5} />
      <Icon id="matza" x={50} y={130} s={0.42} />
    </g>
  }
  if (v.kind === 'bricks') {
    art = <g>
      <path d="M20 160 H300" {...line} />
      <path d="M220 160 L262 70 L304 160 Z" fill="#fde68a" {...line} strokeWidth="2" />
      <path d="M262 70 L275 160" stroke="#d97706" strokeWidth="1.5" />
      {Array.from({ length: v.rows }, (_, r) => Array.from({ length: v.rows - r }, (_, c) => <Brick key={`${r}-${c}`} x={160 - (v.rows - r) * 26 + c * 52} y={136 - r * 26} w={50} h={24} />))}
      <circle cx="44" cy="40" r="18" fill="#facc15" {...line} strokeWidth="2" />
    </g>
  }
  if (v.kind === 'nile') {
    art = <g>
      <rect x="0" y="80" width="320" height="90" fill="#bae6fd" />
      <path d="M0 80 C40 72 80 88 120 80 C160 72 200 88 240 80 C280 72 300 84 320 80" fill="none" stroke="#0284c7" strokeWidth="3" />
      {[24, 36, 48, 276, 290, 304].map((x, i) => <path key={x} d={`M${x} 110 C${x - 4} 80 ${x + 4} 50 ${x + (i % 2 ? 6 : -6)} ${30 + (i % 3) * 8}`} fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />)}
      <path d="M118 78 C118 96 202 96 202 78 Z" fill="#d6a461" {...line} />
      {[132, 150, 168, 186].map(x => <path key={x} d={`M${x} 80 L${x + 6} 92`} stroke="#92400e" strokeWidth="1.5" />)}
      <path d="M126 78 C140 58 180 58 194 78" fill="#fef3c7" {...line} strokeWidth="2" />
      <circle cx="160" cy="68" r="9" fill="#fcd9b6" {...line} strokeWidth="2" />
      {Array.from({ length: v.fish }, (_, i) => <Fish key={i} x={[70, 250, 110, 210, 160][i]} y={[130, 126, 154, 154, 140][i]} color={FISH[i % FISH.length]} flip={i % 2 === 1} />)}
    </g>
  }
  if (v.kind === 'frogs') {
    const at = [[60, 120], [130, 140], [250, 128], [196, 98], [100, 62]]
    art = <g>
      <path d="M10 160 H310" {...line} />
      <rect x="160" y="58" width="130" height="44" rx="6" fill="#bfdbfe" {...line} strokeWidth="2" />
      <path d="M160 102 V118 M290 102 V118" {...line} strokeWidth="4" />
      <rect x="40" y="20" width="80" height="60" rx="4" fill="#fef3c7" {...line} strokeWidth="2" /><path d="M80 20 V80 M40 50 H120" stroke={K} strokeWidth="2" />
      {at.slice(0, v.n).map(([x, y], i) => <Icon key={i} id="frog" x={x} y={y} s={0.36} />)}
    </g>
  }
  if (v.kind === 'sea') {
    const colors = ['#2563eb', '#dc2626', '#16a34a', '#a855f7']
    art = <g>
      <path d="M0 20 C20 10 40 30 60 20 C80 10 100 30 112 20 V170 H0 Z" fill="#38bdf8" {...line} strokeWidth="2" />
      <path d="M208 20 C230 10 250 30 270 20 C290 10 310 30 320 20 V170 H208 Z" fill="#38bdf8" {...line} strokeWidth="2" />
      {[50, 90, 130].map(y => <g key={y}><path d={`M20 ${y} q10 -8 20 0 t20 0 t20 0`} fill="none" stroke="#e0f2fe" strokeWidth="2.5" /><path d={`M228 ${y} q10 -8 20 0 t20 0 t20 0`} fill="none" stroke="#e0f2fe" strokeWidth="2.5" /></g>)}
      <path d="M112 170 V40 H208 V170 Z" fill="#fde68a" />
      {Array.from({ length: v.people }, (_, i) => <Person key={i} x={160 + (i - (v.people - 1) / 2) * 30} y={120 - i * 26} color={colors[i % colors.length]} />)}
    </g>
  }
  if (v.kind === 'cups') {
    art = <g>
      <rect x="10" y="132" width="300" height="14" fill="#b45309" {...line} />
      <path d="M10 132 C80 142 240 142 310 132" fill="#fff" stroke={K} strokeWidth="1.5" />
      {Array.from({ length: v.total }, (_, i) => {
        const x = 160 + (i - (v.total - 1) / 2) * 66, empty = i >= v.total - v.empty
        return <g key={i} transform={`translate(${x - 36} 50) scale(0.72)`}>
          <path d="M24 12 H76 C76 44 66 56 50 58 C34 56 24 44 24 12 Z" fill="#fde68a" {...line} />
          {!empty && <path d="M28 24 H72 C71 42 62 52 50 53 C38 52 29 42 28 24 Z" fill="#9f1239" />}
          <rect x="46" y="58" width="8" height="22" fill="#fcd34d" {...line} />
          <path d="M28 90 C30 80 70 80 72 90 Z" fill="#fcd34d" {...line} />
        </g>
      })}
    </g>
  }
  if (v.kind === 'wall') {
    const w = 300 / v.cols, h = 150 / v.rows
    art = <g>
      {Array.from({ length: v.rows * v.cols }, (_, i) => {
        const r = v.rows - 1 - Math.floor(i / v.cols), c = i % v.cols, done = i < v.built
        return <rect key={i} x={10 + c * w + 1} y={8 + r * h + 1} width={w - 2} height={h - 2} rx="2" fill={done ? '#c2410c' : '#fff'} stroke={K} strokeWidth="1.6" strokeDasharray={done ? undefined : '4 3'} />
      })}
      <path d="M10 160 H310" {...line} />
    </g>
  }
  if (v.kind === 'mnemonic') {
    const groups = [[0, 3], [3, 6], [6, 10]], w = 29
    art = <g>
      <rect x="8" y="8" width="304" height="64" rx="10" fill="#fef3c7" {...line} strokeWidth="2" />
      {groups.map(([a, b], g) => MNEMONIC.slice(a, b).map((ch, j) => {
        const i = a + j, cx = 296 - i * w - g * 10
        return <g key={i}>
          <rect x={cx - 13} y="20" width="26" height="40" rx="5" fill="#fff" stroke={K} strokeWidth="1.6" />
          <Label x={cx} y={50} size={24}>{ch}</Label>
        </g>
      }))}
      <Label x={160} y={100} size={15}>{PLAGUES.slice(0, 3).join(' · ')} · ...</Label>
      <rect x="110" y="114" width="100" height="44" rx="8" fill="#1e293b" {...line} strokeWidth="2" />
      <Label x={160} y={144} size={22} fill="#fde68a">{v.target}</Label>
      <Label x={252} y={144} size={30}>?</Label>
    </g>
  }
  if (v.kind === 'calendar') {
    const days = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב', 'י״ג', 'י״ד', 'ט״ו']
    art = <g>
      <rect x="22" y="6" width="276" height="30" rx="8" fill="#b45309" {...line} />
      <Label x={160} y={27} size={18} fill="#fff">חודש ניסן</Label>
      {days.map((d, i) => {
        const x = 298 - 55.2 * (i % 5 + 1), y = 38 + Math.floor(i / 5) * 42, target = i + 1 === v.target
        return <g key={d}>
          <rect x={x} y={y} width="55.2" height="42" fill={target ? '#fef3c7' : '#fff'} stroke={K} strokeWidth="1.6" />
          <Label x={x + (target ? 37 : 27.6)} y={y + 27} size={17}>{d}</Label>
          {target && <Icon id="matza" x={x + 13} y={y + 21} s={0.2} />}
          {i + 1 === v.today && <circle cx={x + 27.6} cy={y + 21} r="17" fill="none" stroke="#e11d48" strokeWidth="3" />}
        </g>
      })}
    </g>
  }
  if (v.kind === 'atbash') {
    const half = ALEFBET.length / 2, w = 300 / half
    art = <g>
      <rect x="10" y="4" width="300" height="84" rx="8" fill="#e0f2fe" {...line} strokeWidth="2" />
      {Array.from({ length: half }, (_, i) => {
        const cx = 310 - (i + 0.5) * w
        return <g key={i}>
          <Label x={cx} y={30} size={17}>{ALEFBET[i]}</Label>
          <path d={`M${cx} 36 V48`} stroke="#64748b" strokeWidth="1.5" />
          <Label x={cx} y={70} size={17}>{ALEFBET[ALEFBET.length - 1 - i]}</Label>
        </g>
      })}
      <rect x="70" y="100" width="180" height="62" rx="8" fill="#fff" {...line} />
      <Label x={160} y={142} size={32} letterSpacing="6">{v.word}</Label>
    </g>
  }
  if (v.kind === 'matzot') {
    art = <g>
      {Array.from({ length: v.plates }, (_, p) => {
        const cx = 160 + (p - (v.plates - 1) / 2) * 104
        return <g key={p}>
          <ellipse cx={cx} cy="140" rx="48" ry="16" fill="#e0f2fe" {...line} strokeWidth="2" />
          {Array.from({ length: v.per }, (_, m) => {
            const y = 118 - m * 30, middle = m === Math.floor(v.per / 2)
            return <g key={m}>
              <rect x={cx - 36} y={y} width="72" height="22" rx="4" fill="#f2d39b" {...line} strokeWidth="2" />
              <path d={`M${cx - 28} ${y + 11} H${cx + 28}`} stroke="#b7791f" strokeWidth="1.6" strokeDasharray="1 5" strokeLinecap="round" />
              {middle && <path d={`M${cx + 4} ${y - 2} L${cx - 3} ${y + 8} L${cx + 5} ${y + 14} L${cx - 2} ${y + 24}`} fill="none" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          })}
        </g>
      })}
    </g>
  }
  return <svg viewBox="0 0 320 170" role="img" aria-label={label} style={{ width: '100%', height: '100%' }}>{art}</svg>
}
