import SpeciesIcon from './SpeciesIcon'
import { SEVEN_SPECIES } from '../../data/tubishvat'

// Original drawings for the Tu BiShvat escape room and the orchard game: one visual per station, in a 320 × 170 box.
const K = '#111', FONT = 'Heebo, Arial, sans-serif'
const line = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Icon = ({ id, x, y, size }) => <g transform={`translate(${x - size / 2} ${y - size / 2})`}><SpeciesIcon id={id} size={size} /></g>
const Label = ({ x, y, size = 13, children, ...rest }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={K} fontFamily={FONT} direction="rtl" {...rest}>{children}</text>

export function SmallTree({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-3" y="4" width="6" height="12" fill="#92633a" stroke={K} strokeWidth="1.6" />
    <circle cx="0" cy="-3" r="11" fill="#5fae4b" stroke={K} strokeWidth="1.8" />
    <circle cx="-4" cy="-6" r="2" fill="#fde68a" /><circle cx="4" cy="-1" r="2" fill="#fde68a" />
  </g>
}
function Bird({ x, y, s = 1, color = '#60a5fa', flying }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {!flying && <path d="M-3 13 V21 M4 13 V21" {...line} strokeWidth="2" />}
    <path d="M14 2 L30 -6 L28 8 Z" fill={color} {...line} strokeWidth="2" />
    <ellipse cx="2" cy="2" rx="16" ry="12" fill={color} {...line} strokeWidth="2" />
    <circle cx="-11" cy="-9" r="9" fill={color} {...line} strokeWidth="2" />
    <path d="M-19 -10 L-28 -7 L-19 -5 Z" fill="#f59e0b" {...line} strokeWidth="1.6" />
    <circle cx="-13" cy="-11" r="1.8" fill={K} />
    {flying ? <path d="M-2 -4 C2 -26 18 -28 20 -24 C18 -12 12 -4 8 0 Z" fill="#bfdbfe" {...line} strokeWidth="2" /> : <path d="M-2 0 C6 -6 14 -2 14 4 C8 10 0 8 -2 0 Z" fill="#bfdbfe" {...line} strokeWidth="1.8" />}
  </g>
}
function Basket({ x, y, w = 120, fruit, n }) {
  return <g>
    <path d={`M${x - w / 2 + 12} ${y} C${x - w / 2 + 14} ${y - 92} ${x + w / 2 - 14} ${y - 92} ${x + w / 2 - 12} ${y}`} fill="none" stroke="#92633a" strokeWidth="6" />
    {Array.from({ length: n }, (_, i) => <Icon key={i} id={fruit} x={x + (i - (n - 1) / 2) * 33} y={y - 14} size={38} />)}
    <path d={`M${x - w / 2} ${y} H${x + w / 2} L${x + w / 2 - 16} ${y + 52} H${x - w / 2 + 16} Z`} fill="#d6a46b" {...line} />
    <path d={`M${x - w / 2 + 6} ${y + 18} H${x + w / 2 - 6} M${x - w / 2 + 11} ${y + 35} H${x + w / 2 - 11}`} stroke="#92633a" strokeWidth="3" />
  </g>
}
function Other({ id, x, y }) {
  if (id === 'בננה') return <path transform={`translate(${x} ${y})`} d="M-17 -12 C-15 10 4 18 19 8 C20 5 19 3 17 2 C4 6 -7 -1 -10 -14 C-12 -17 -16 -16 -17 -12 Z" fill="#facc15" {...line} strokeWidth="2" />
  return <g transform={`translate(${x} ${y})`}>
    {id === 'תפוח' ? <path d="M0 -9 C-6 -15 -18 -12 -17 2 C-16 14 -6 19 0 15 C6 19 16 14 17 2 C18 -12 6 -15 0 -9 Z" fill="#ef4444" {...line} strokeWidth="2" />
      : <circle cy="2" r="16" fill="#fb923c" {...line} strokeWidth="2" />}
    <path d={id === 'תפוח' ? 'M0 -9 V-18' : 'M0 -14 V-18'} {...line} strokeWidth="2.5" />
    <path d="M1 -15 C6 -23 15 -21 16 -18 C12 -12 5 -12 1 -15 Z" fill="#6fae45" {...line} strokeWidth="1.6" />
  </g>
}
const SPECIES_ID = { ...Object.fromEntries(SEVEN_SPECIES.map(s => [s.name, s.id])), ענבים: 'grape' }
const Food = ({ name, x, y, size }) => SPECIES_ID[name] ? <Icon id={SPECIES_ID[name]} x={x} y={y} size={size} /> : <Other id={name} x={x} y={y} />

export function EscapeArt({ visual: v, label }) {
  let art = null
  if (v.kind === 'fruitTree') {
    const spots = [[104, 42], [160, 34], [216, 42], [112, 84], [164, 80], [212, 86], [140, 60], [190, 60]]
    art = <g>
      <path d="M20 160 H300" {...line} />
      <path d="M146 160 C150 140 150 125 146 108 H176 C172 125 172 140 178 160 Z" fill="#92633a" {...line} />
      <path d="M90 112 C56 112 52 70 76 58 C72 22 112 6 134 18 C152 2 186 4 198 18 C226 8 260 30 246 60 C268 76 258 114 226 110 C206 124 178 120 162 112 C142 122 112 124 90 112 Z" fill="#7cc163" {...line} />
      {spots.slice(0, v.n).map(([x, y], i) => <Icon key={i} id="pomegranate" x={x} y={y} size={34} />)}
    </g>
  }
  if (v.kind === 'baskets') art = v.groups.map((n, i) => <Basket key={i} x={i ? 85 : 235} y={100} fruit="fig" n={n} />)
  if (v.kind === 'pots') {
    art = <g>
      <rect x="10" y="134" width="300" height="12" rx="4" fill="#d6a46b" {...line} />
      {v.grown.map((g, i) => {
        const x = 280 - i * 60
        return <g key={i}>
          {g ? <g><path d={`M${x} 92 V52`} {...line} stroke="#3f7d2c" strokeWidth="4" />
            <path d={`M${x} 74 C${x - 24} 72 ${x - 24} 52 ${x - 20} 50 C${x - 6} 52 ${x} 62 ${x} 74 Z M${x} 60 C${x + 24} 58 ${x + 24} 38 ${x + 20} 36 C${x + 6} 38 ${x} 48 ${x} 60 Z`} fill="#7cc163" {...line} strokeWidth="2" /></g> : null}
          <ellipse cx={x} cy="93" rx="20" ry="7" fill="#6b4423" {...line} strokeWidth="2" />
          <path d={`M${x - 23} 92 H${x + 23} L${x + 16} 133 H${x - 16} Z`} fill="#e07a4f" {...line} />
        </g>
      })}
    </g>
  }
  if (v.kind === 'birds') {
    const colors = ['#60a5fa', '#f9a8d4', '#fcd34d', '#86efac', '#c4b5fd'], stay = v.total - v.flown
    art = <g>
      <path d="M312 118 C220 128 110 122 14 130" fill="none" stroke="#92633a" strokeWidth="9" strokeLinecap="round" />
      {[[296, 112], [250, 138], [150, 140], [40, 142], [26, 120]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={Math.cos(a * Math.PI / 180) * 5} cy={Math.sin(a * Math.PI / 180) * 5} r="4.2" fill="#fbcfe8" stroke={K} strokeWidth="1" />)}<circle r="2.6" fill="#e11d48" /></g>)}
      {Array.from({ length: stay }, (_, i) => <Bird key={i} x={262 - i * 58} y={103 + i} color={colors[i]} />)}
      {Array.from({ length: v.flown }, (_, i) => <Bird key={'f' + i} x={52} y={36} color={colors[4]} flying />)}
      <path d="M96 60 q7 -6 14 0 M112 46 q7 -6 14 0" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
    </g>
  }
  if (v.kind === 'species') {
    art = SEVEN_SPECIES.map((s, i) => {
      const top = i < 4, x = top ? 280 - i * 80 : 240 - (i - 4) * 80
      return <g key={s.id}><Icon id={s.id} x={x} y={top ? 36 : 118} size={52} /><Label x={x} y={top ? 80 : 163}>{s.name}</Label></g>
    })
  }
  if (v.kind === 'calendar') {
    const days = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב', 'י״ג', 'י״ד', 'ט״ו']
    art = <g>
      <rect x="22" y="6" width="276" height="30" rx="8" fill="#16a34a" {...line} />
      <Label x={160} y={27} size={18} fill="#fff">חודש שבט</Label>
      {days.map((d, i) => {
        const x = 298 - 55.2 * (i % 5 + 1), y = 38 + Math.floor(i / 5) * 42, target = i + 1 === v.target
        return <g key={d}>
          <rect x={x} y={y} width="55.2" height="42" fill={target ? '#bbf7d0' : '#fff'} stroke={K} strokeWidth="1.6" />
          <Label x={x + (target ? 37 : 27.6)} y={y + 27} size={17}>{d}</Label>
          {target && <SmallTree x={x + 14} y={y + 18} s={0.85} />}
          {i + 1 === v.today && <circle cx={x + 27.6} cy={y + 21} r="17" fill="none" stroke="#e11d48" strokeWidth="3" />}
        </g>
      })}
    </g>
  }
  if (v.kind === 'crates') {
    art = v.items.map((name, i) => {
      const x = 280 - (i % 4) * 80, y = i < 4 ? 32 : 116
      return <g key={name}>
        <Food name={name} x={x} y={y - 3} size={40} />
        <rect x={x - 33} y={y + 20} width="66" height="26" rx="3" fill="#e9c08d" {...line} strokeWidth="2" />
        <Label x={x} y={y + 38} size={15}>{name}</Label>
      </g>
    })
  }
  if (v.kind === 'orchard') {
    const s = Math.min(1, 300 / (v.cols * 26), 166 / (v.rows * 30)), w = v.cols * 26 * s, h = v.rows * 30 * s
    art = Array.from({ length: v.rows * v.cols }, (_, i) => <SmallTree key={i} x={160 - w / 2 + (i % v.cols + 0.5) * 26 * s} y={85 - h / 2 + (Math.floor(i / v.cols) + 0.5) * 30 * s} s={s} />)
  }
  if (v.kind === 'rings') {
    const R = 70
    art = <g>
      <circle cx="160" cy="85" r={R + 13} fill="#5b4636" stroke={K} strokeWidth="2.5" />
      <circle cx="160" cy="85" r={R + 5} fill="#f3d6a4" />
      {Array.from({ length: v.n }, (_, i) => v.n - i).map(k => <circle key={k} cx="160" cy="85" r={R * k / v.n} fill="#f3d6a4" stroke="#7c4a21" strokeWidth="2.4" />)}
      <circle cx="160" cy="85" r="1.6" fill="#7c4a21" />
      <Label x={284} y={62} size={13}>קליפה</Label><path d="M262 64 L246 70" {...line} strokeWidth="2" />
      <Label x={34} y={128} size={13}>מרכז</Label><path d="M52 122 L154 87" {...line} strokeWidth="2" />
    </g>
  }
  if (v.kind === 'cipher') {
    art = v.items.map((name, i) => {
      const x = 265 - i * 105
      return <g key={name}>
        <rect x={x - 46} y="6" width="92" height="104" rx="12" fill="#fff" {...line} />
        {SPECIES_ID[name] ? <Icon id={SPECIES_ID[name]} x={x} y={48} size={62} /> : <g transform={`translate(${x} 48) scale(1.5)`}><Other id={name} x={0} y={0} /></g>}
        <Label x={x} y={101} size={17}>{name}</Label>
        <rect x={x - 20} y="120" width="40" height="42" rx="8" fill="#fef9c3" stroke={K} strokeWidth="2.5" strokeDasharray="5 4" />
      </g>
    })
  }
  if (v.kind === 'sapling') {
    art = <g>
      <path d="M30 160 H290" {...line} />
      <rect x="96" y="70" width="128" height="88" rx="10" fill="#d6a46b" {...line} />
      <path d="M96 98 H224" stroke="#92633a" strokeWidth="4" />
      <path d="M160 70 V26" {...line} stroke="#3f7d2c" strokeWidth="5" />
      <path d="M160 52 C130 52 126 28 130 22 C148 24 160 36 160 52 Z M160 38 C190 38 194 14 190 8 C172 10 160 22 160 38 Z" fill="#7cc163" {...line} />
      <rect x="142" y="104" width="36" height="32" rx="6" fill="#facc15" {...line} /><path d="M149 104 V96 C149 84 171 84 171 96 V104" fill="none" {...line} strokeWidth="4" />
      <circle cx="160" cy="118" r="4" fill={K} /><path d="M160 118 V127" {...line} />
    </g>
  }
  return <svg viewBox="0 0 320 170" role="img" aria-label={label} style={{ width: '100%', height: '100%' }}>{art}</svg>
}
