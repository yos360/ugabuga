import { ALEFBET } from '../../data/purimEscape'

// Original drawings for the Purim escape room: one visual per station, in a 320 × 170 box.
const K = '#111', FONT = 'Heebo, Arial, sans-serif'
const line = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Label = ({ x, y, size = 13, children, ...rest }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={K} fontFamily={FONT} direction="rtl" {...rest}>{children}</text>
const GEMS = ['#e11d48', '#2563eb', '#16a34a', '#a855f7', '#f59e0b']

function Goblet({ x, y, s = 1, full = true }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 -22 H12 C12 -8 6 -2 0 -2 C-6 -2 -12 -8 -12 -22 Z" fill="#facc15" {...line} strokeWidth="2" />
    {full && <path d="M-10 -18 H10 C9 -10 5 -6 0 -6 C-5 -6 -9 -10 -10 -18 Z" fill="#9f1239" />}
    <path d="M0 -2 V10 M-8 12 H8" {...line} strokeWidth="2.5" />
  </g>
}
function Guard({ x, y, color }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-20 64 C-20 30 20 30 20 64 Z" fill={color} {...line} />
    <circle cy="14" r="15" fill="#fcd9b6" {...line} />
    <path d="M-17 6 C-14 -14 14 -14 17 6 Z" fill="#334155" {...line} strokeWidth="2" />
    <path d="M0 -10 V-22" {...line} stroke="#e11d48" strokeWidth="4" />
    <circle cx="-5" cy="15" r="1.8" fill={K} /><circle cx="5" cy="15" r="1.8" fill={K} />
    <path d="M28 64 V-6" {...line} strokeWidth="3" /><path d="M22 -6 L28 -20 L34 -6 Z" fill="#cbd5e1" {...line} strokeWidth="2" />
  </g>
}
function Hamantasch({ x, y, s = 1, bitten }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -22 C5 -22 26 14 22 19 C18 24 -18 24 -22 19 C-26 14 -5 -22 0 -22 Z" fill="#f4c27a" {...line} strokeWidth="2" />
    <path d="M0 -6 L10 12 H-10 Z" fill="#4c1d95" {...line} strokeWidth="1.6" />
    {bitten && <path d="M8 -12 C20 -10 26 0 22 6 C16 2 10 -2 8 -12 Z" fill="#fff" stroke="none" />}
  </g>
}
function Raashan({ x, y, s = 1, color = '#f472b6' }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-4" y="6" width="8" height="26" rx="3" fill="#92633a" {...line} strokeWidth="2" />
    <rect x="-16" y="-22" width="32" height="28" rx="5" fill={color} {...line} strokeWidth="2" />
    <path d="M-16 -8 H16" stroke={K} strokeWidth="1.5" strokeDasharray="3 3" />
    <path d="M16 -14 L30 -26" {...line} strokeWidth="2.5" /><circle cx="31" cy="-27" r="3.5" fill="#fde68a" {...line} strokeWidth="1.6" />
  </g>
}

export function EscapeArt({ visual: v, label }) {
  let art = null
  if (v.kind === 'feast') {
    art = <g>
      <path d="M10 112 H310" {...line} strokeWidth="3" />
      <rect x="14" y="112" width="292" height="16" fill="#b45309" {...line} />
      <path d="M30 128 V164 M290 128 V164" {...line} strokeWidth="6" />
      <path d="M14 112 C60 126 100 126 160 118 C220 126 260 126 306 112" fill="#fde68a" stroke={K} strokeWidth="1.5" />
      {Array.from({ length: v.cups }, (_, i) => <Goblet key={i} x={160 + (i - (v.cups - 1) / 2) * 38} y={100} s={1.15} />)}
      <path d="M8 14 C110 44 210 44 312 14" fill="none" stroke={K} strokeWidth="1.6" />
      {Array.from({ length: 9 }, (_, i) => { const x = 28 + i * 33, y = 14 + 30 * Math.sin(Math.PI * (x - 8) / 304) * 0.98; return <path key={i} d={`M${x - 10} ${y - 1} L${x + 10} ${y - 1} L${x} ${y + 18} Z`} fill={GEMS[i % GEMS.length]} {...line} strokeWidth="1.5" /> })}
    </g>
  }
  if (v.kind === 'crown') {
    const xs = Array.from({ length: v.gems }, (_, i) => 160 + (i - (v.gems - 1) / 2) * 44)
    art = <g>
      <path d="M70 140 L58 46 L105 86 L135 34 L160 76 L185 34 L215 86 L262 46 L250 140 Z" fill="#facc15" {...line} strokeWidth="3" />
      <rect x="66" y="126" width="188" height="20" rx="4" fill="#eab308" {...line} />
      {[58, 135, 185, 262].map(x => <circle key={x} cx={x} cy={x === 58 || x === 262 ? 44 : 32} r="7" fill="#fff" {...line} strokeWidth="2" />)}
      {xs.map((x, i) => <circle key={i} cx={x} cy="108" r="11" fill={GEMS[i % GEMS.length]} {...line} strokeWidth="2" />)}
    </g>
  }
  if (v.kind === 'guards') {
    const colors = ['#2563eb', '#16a34a', '#dc2626']
    art = <g>
      <path d="M20 160 H300" {...line} />
      <path d="M118 160 V60 C118 20 202 20 202 60 V160" fill="#e9c08d" {...line} strokeWidth="3" />
      <path d="M138 160 V68 C138 42 182 42 182 68 V160" fill="#7c4a21" {...line} />
      {Array.from({ length: v.n }, (_, i) => <Guard key={i} x={i ? 62 : 250} y={92} color={colors[i % colors.length]} />)}
      <Label x={104} y={74} size={16} fill="#64748b">ששש...</Label>
      <Label x={214} y={74} size={16} fill="#64748b">ששש...</Label>
    </g>
  }
  if (v.kind === 'die') {
    const at = [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]].slice(0, v.pips)
    art = <g>
      <rect x="100" y="25" width="120" height="120" rx="20" fill="#fff" {...line} strokeWidth="4" />
      {at.map(([c, r], i) => <circle key={i} cx={160 + c * 32} cy={85 + r * 34} r="11" fill={K} />)}
      <g transform="translate(46 90) rotate(-12)"><rect x="-26" y="-26" width="52" height="52" rx="9" fill="#fde68a" {...line} /><text y="8" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily={FONT}>פור</text></g>
    </g>
  }
  if (v.kind === 'plate') {
    const left = v.total - v.eaten
    art = <g>
      <ellipse cx="160" cy="110" rx="140" ry="44" fill="#e0f2fe" {...line} strokeWidth="3" />
      <ellipse cx="160" cy="106" rx="112" ry="30" fill="#fff" stroke={K} strokeWidth="1.5" />
      {Array.from({ length: left }, (_, i) => <Hamantasch key={i} x={240 - i * 60} y={94} s={1.3} />)}
      {Array.from({ length: v.eaten }, (_, i) => <g key={'e' + i}>{[[66, 112], [74, 106], [80, 116], [60, 104]].map(([x, y], j) => <circle key={j} cx={x - i * 20} cy={y} r="2.6" fill="#d4a056" />)}</g>)}
      <Raashan x={42} y={34} s={0.9} />
    </g>
  }
  if (v.kind === 'cups') {
    const s = Math.min(1, 300 / (v.cols * 34), 166 / (v.rows * 30)), w = v.cols * 34 * s, h = v.rows * 30 * s
    art = Array.from({ length: v.rows * v.cols }, (_, i) => <Goblet key={i} x={160 - w / 2 + (i % v.cols + 0.5) * 34 * s} y={85 - h / 2 + (Math.floor(i / v.cols) + 0.75) * 30 * s - 2} s={s * 0.9} full={false} />)
  }
  if (v.kind === 'years') {
    const n = 13, x = k => 300 - k * (280 / n)
    art = <g>
      <path d={`M${x(0.5)} 112 H${x(12.6)}`} {...line} strokeWidth="3" />
      <path d={`M${x(12.6) + 10} 104 L${x(12.6)} 112 L${x(12.6) + 10} 120`} fill="none" {...line} strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => i + 1).map(k => <g key={k}>
        <path d={`M${x(k)} 104 V120`} {...line} strokeWidth="2" />
        <Label x={x(k)} y={140} size={14}>{k}</Label>
      </g>)}
      <g transform={`translate(${x(v.from)} 70) scale(0.42)`}><path d="M-60 60 L-70 -20 L-30 14 L0 -30 L30 14 L70 -20 L60 60 Z" fill="#facc15" {...line} strokeWidth="5" /></g>
      <g transform={`translate(${x(v.to)} 76)`}><rect x="-18" y="-18" width="36" height="36" rx="6" fill="#fff" {...line} />{[[-8, -8], [8, 8], [0, 0]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="3.5" fill={K} />)}</g>
      <Label x={160} y={164} size={14}>שנות המלכות של אחשוורוש</Label>
      <Label x={x(v.from)} y={30} size={13}>אסתר מלכה</Label>
      <Label x={x(v.to)} y={44} size={13}>הפור</Label>
    </g>
  }
  if (v.kind === 'atbash') {
    const half = ALEFBET.length / 2, w = 300 / half
    art = <g>
      <rect x="10" y="4" width="300" height="84" rx="8" fill="#fef9c3" {...line} strokeWidth="2" />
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
  if (v.kind === 'calendar') {
    const days = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב', 'י״ג', 'י״ד', 'ט״ו']
    art = <g>
      <rect x="22" y="6" width="276" height="30" rx="8" fill="#7e22ce" {...line} />
      <Label x={160} y={27} size={18} fill="#fff">חודש אדר</Label>
      {days.map((d, i) => {
        const x = 298 - 55.2 * (i % 5 + 1), y = 38 + Math.floor(i / 5) * 42, target = i + 1 === v.target
        return <g key={d}>
          <rect x={x} y={y} width="55.2" height="42" fill={target ? '#f3e8ff' : '#fff'} stroke={K} strokeWidth="1.6" />
          <Label x={x + (target ? 37 : 27.6)} y={y + 27} size={17}>{d}</Label>
          {target && <g transform={`translate(${x + 13} ${y + 22}) scale(0.5)`}><Raashan x={0} y={0} /></g>}
          {i + 1 === v.today && <circle cx={x + 27.6} cy={y + 21} r="17" fill="none" stroke="#e11d48" strokeWidth="3" />}
        </g>
      })}
    </g>
  }
  if (v.kind === 'mirror') {
    art = <g>
      <path d="M40 20 H280 C292 20 292 40 280 40 H52 V140 C52 152 40 152 40 140 Z" fill="#fde68a" {...line} />
      <path d="M52 40 H272 V140 C272 150 260 152 252 150 H40" fill="#fef3c7" {...line} />
      <Label x={160} y={112} size={46} letterSpacing="14">{v.word}</Label>
      <path d="M96 132 H224" {...line} strokeWidth="2.5" />
      <path d="M104 126 L96 132 L104 138" fill="none" {...line} strokeWidth="2.5" />
      <path d="M216 126 L224 132 L216 138" fill="none" {...line} strokeWidth="2.5" />
      <Label x={160} y={66} size={14} fill="#7e22ce">ונהפוך הוא!</Label>
    </g>
  }
  if (v.kind === 'box') {
    art = <g>
      <path d="M30 160 H290" {...line} />
      <rect x="86" y="70" width="148" height="88" rx="10" fill="#c084fc" {...line} />
      <path d="M86 98 H234" stroke="#7e22ce" strokeWidth="4" />
      <Raashan x={120} y={50} s={1} color="#fbbf24" />
      <Raashan x={196} y={46} s={1} color="#34d399" />
      <rect x="142" y="104" width="36" height="32" rx="6" fill="#facc15" {...line} /><path d="M149 104 V96 C149 84 171 84 171 96 V104" fill="none" {...line} strokeWidth="4" />
      <circle cx="160" cy="118" r="4" fill={K} /><path d="M160 118 V127" {...line} />
      <g transform="translate(266 60)"><path d="M-26 0 C-26 -12 -10 -12 0 -6 C10 -12 26 -12 26 0 C26 14 14 18 6 12 C2 9 -2 9 -6 12 C-14 18 -26 14 -26 0 Z" fill="#f472b6" {...line} strokeWidth="2" /><ellipse cx="-12" cy="1" rx="5" ry="3.5" fill="#fff" stroke={K} strokeWidth="1.5" /><ellipse cx="12" cy="1" rx="5" ry="3.5" fill="#fff" stroke={K} strokeWidth="1.5" /></g>
      <Hamantasch x={46} y={136} s={0.9} />
    </g>
  }
  return <svg viewBox="0 0 320 170" role="img" aria-label={label} style={{ width: '100%', height: '100%' }}>{art}</svg>
}
