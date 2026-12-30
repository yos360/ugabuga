// The frames and medals of the report cards and certificates, drawn here in SVG for any page size. No pictures, nothing copied.
export const COLORS = [['#1f4e8c', '#c9a227'], ['#1f6b4a', '#c9a227'], ['#7a1f3d', '#c9a227'], ['#5b3a8e', '#d98324'], ['#0f6e76', '#e07a5f'], ['#b4501e', '#2a6f97'], ['#222222', '#777777']]
export const DESIGNS = ['classic', 'clean', 'bold', 'notebook', 'stars', 'leaves', 'ribbon', 'shapes']
const n = v => Math.round(v * 100) / 100
const star = (x, y, r, turn = 0) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90 + turn) * Math.PI / 180, q = i % 2 ? r * 0.42 : r; return `${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}` }).join('L')}Z`
const rand = seed => () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 }

// w × h in millimetres; a is the main colour, b the second one.
export function Frame({ design, w, h, a, b }) {
  const corners = f => [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].map(([x, y, sx, sy], i) => <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>{f}</g>)
  const box = (m, width, color, r = 0, dash) => <rect x={m} y={m} width={w - 2 * m} height={h - 2 * m} rx={r} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />
  const art = {
    classic: <>{box(7, 1.6, a)}{box(9.6, 0.4, b)}{corners(<g fill="none" stroke={b} strokeWidth="0.7"><path d="M12 30C12 20 20 12 30 12M12 36C15 24 24 15 36 12M15 15a5 5 0 1 0 7 0a5 5 0 0 0-7 0" /><circle cx="18.500" cy="17.500" r="1.300" fill={a} stroke="none" /></g>)}</>,
    clean: <><rect x="0" y="0" width={w} height="5" fill={a} /><rect x="0" y="5" width={w} height="1" fill={b} /><rect x="0" y={h - 3} width={w} height="3" fill={a} /></>,
    bold: <><rect x="0" y="0" width="9" height={h} fill={a} /><rect x="9" y="0" width="1.6" height={h} fill={b} /><rect x={w - 9} y="0" width="9" height={h} fill={a} /><rect x={w - 10.6} y="0" width="1.6" height={h} fill={b} /></>,
    notebook: <><g stroke={a} strokeWidth="0.15" opacity="0.22">{Array.from({ length: Math.floor(w / 7) }, (_, i) => <path key={i} d={`M${(i + 1) * 7} 0V${h}`} />)}{Array.from({ length: Math.floor(h / 7) }, (_, i) => <path key={`h${i}`} d={`M0 ${(i + 1) * 7}H${w}`} />)}</g><path d={`M${w - 11} 0V${h}M${11} 0V${h}`} stroke={b} strokeWidth="0.5" /></>,
    stars: (() => { const r = rand(71), l = []; for (let i = 0; i < 46; i++) { const side = i % 4, t = r(), d = 5 + r() * 9; l.push([side < 2 ? t * w : side === 2 ? d : w - d, side === 0 ? d : side === 1 ? h - d : t * h, 1 + r() * 2.8, r() * 70, i % 3 ? a : b]) } return <>{box(17, 0.5, a, 3)}{l.map(([x, y, q, t, c], i) => <path key={i} d={star(x, y, q, t)} fill={c} />)}</> })(),
    leaves: <>{box(9, 0.5, a, 2)}{corners(<g>{Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 8 + 44 * t, y = 8 + 44 * (1 - t) - Math.sin(t * Math.PI) * 17; return <g key={i}><path d="M0 0C3-3 7-3 9 0C7 3 3 3 0 0Z" transform={`translate(${n(x)} ${n(y)}) rotate(${n(-20 + t * 60)}) scale(${n(1 - Math.abs(t - 0.5) * 0.5)})`} fill={i % 3 === 1 ? b : a} /><path d="M0 0C3-3 7-3 9 0C7 3 3 3 0 0Z" transform={`translate(${n(x)} ${n(y)}) rotate(${n(75 + t * 60)}) scale(${n(0.8 - Math.abs(t - 0.5) * 0.4)})`} fill={a} opacity="0.7" /></g> })}</g>)}</>,
    ribbon: <>{box(6, 0.8, a)}{corners(<><path d="M0 0H42L0 42Z" fill={a} /><path d="M46 0H52L0 52V46Z" fill={b} /></>)}</>,
    shapes: (() => { const r = rand(29), l = []; for (let i = 0; i < 60; i++) { const side = i % 4, t = r(), d = 3 + r() * 9; l.push([side < 2 ? t * w : side === 2 ? d : w - d, side === 0 ? d : side === 1 ? h - d : t * h, 1.4 + r() * 2.2, r() * 90, i % 4, i % 3]) } return l.map(([x, y, q, t, k, c], i) => <g key={i} transform={`translate(${n(x)} ${n(y)}) rotate(${n(t)})`} fill={[a, b, 'none'][c]} stroke={c === 2 ? a : 'none'} strokeWidth="0.7">{k === 0 ? <circle r={n(q)} /> : k === 1 ? <rect x={n(-q)} y={n(-q)} width={n(2 * q)} height={n(2 * q)} rx="0.5" /> : k === 2 ? <path d={`M0 ${n(-q)}L${n(q)} ${n(q)}H${n(-q)}Z`} /> : <path d={`M${n(-q)} 0Q${n(-q / 2)} ${n(-q)} 0 0T${n(q)} 0`} fill="none" stroke={c === 1 ? b : a} strokeWidth="1" />}</g>) })(),
  }
  return <svg className="ct-frame" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">{art[design] || art.classic}</svg>
}
// A rosette with a word on it. Long words get smaller letters, two words two lines.
export function Medal({ text, a, b, size = 34 }) {
  const words = String(text || '').trim().split(/\s+/), lines = words.length > 1 && text.length > 6 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [String(text || '').trim()], long = Math.max(...lines.map(l => l.length)), f = text.length < 3 ? 34 : Math.min(13, 78 / Math.max(5, long))
  return <svg className="ct-medal" viewBox="0 0 100 128" style={{ width: `${size}mm` }} aria-hidden="true">
    <path d="M30 76L18 124L34 115L44 126L52 84Z" fill={a} /><path d="M70 76L82 124L66 115L56 126L48 84Z" fill={a} opacity="0.85" />
    <path d={Array.from({ length: 48 }, (_, i) => { const t = i * 7.5 * Math.PI / 180, q = i % 2 ? 43 : 48; return `${i ? 'L' : 'M'}${n(50 + q * Math.cos(t))} ${n(48 + q * Math.sin(t))}` }).join('') + 'Z'} fill={b} />
    <circle cx="50" cy="48" r="37" fill="#fff" /><circle cx="50" cy="48" r="33.5" fill="none" stroke={b} strokeWidth="1.4" />
    {lines.map((l, i) => <text key={i} x="50" y={48 + f * 0.36 + (i - (lines.length - 1) / 2) * f * 1.15} fontSize={n(f)} fontWeight="700" textAnchor="middle" fill={a}>{l}</text>)}</svg>
}
