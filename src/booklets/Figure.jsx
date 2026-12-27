// Geometry drawings for the booklets: a triangle (or any set of segments), on plain paper or on a coordinate grid.
// fig: {
//   pts: { A: [x, y], ... }        y grows upwards; plain figures are scaled to fit, grids are drawn 1:1
//   lines: ['AB', ...], dashed: ['AD', ...]
//   ticks: { AB: 1 }               equal-side marks
//   len: { AB: '6' }               length written next to a side
//   ang: [['BAC', '50°'], ...]     label inside the angle at the middle letter ('90°' with an empty label = square only)
//   right: ['ADB']                 right-angle squares
//   grid: [xMin, xMax, yMin, yMax]
//   hide: ['D']                    points without a letter
// }
// No SVG ids: PrintPreview renders every page twice.
const W = 240, H = 160, INK = '#111', FONT = 'Heebo, Arial, sans-serif'
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const unit = v => { const d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d] }

export default function Figure({ fig }) {
  const { pts = {}, lines = [], dashed = [], ticks = {}, len = {}, ang = [], right = [], grid, hide = [] } = fig
  const names = Object.keys(pts)
  let P, w = W, h = H, cell = 0
  if (grid) {
    const [x0, x1, y0, y1] = grid
    cell = 20; w = (x1 - x0 + 2) * cell; h = (y1 - y0 + 2) * cell
    P = ([x, y]) => [(x - x0 + 1) * cell, h - (y - y0 + 1) * cell]
  } else {
    const xs = names.map(k => pts[k][0]), ys = names.map(k => pts[k][1])
    const x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0, dy = Math.max(...ys) - y0
    const k = Math.min((W - 52) / dx, (H - 46) / dy)
    P = ([x, y]) => [(W - dx * k) / 2 + (x - x0) * k, H - (H - dy * k) / 2 - (y - y0) * k]
  }
  const at = Object.fromEntries(names.map(k => [k, P(pts[k])]))
  const mid = names.length ? [0, 1].map(i => names.reduce((s, k) => s + at[k][i], 0) / names.length) : [0, 0]
  const text = (x, y, t, size = 13, key, weight = 700) => <text key={key} x={x} y={y + size * 0.35} fontSize={size} fontWeight={weight} textAnchor="middle" direction="ltr" stroke="white" strokeWidth="3.5" paintOrder="stroke" fill={INK}>{t}</text>
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
  const seg = (s, i, extra) => <line key={s + i} x1={at[s[0]][0]} y1={at[s[0]][1]} x2={at[s[1]][0]} y2={at[s[1]][1]} stroke={INK} strokeWidth="2" strokeLinecap="round" {...extra} />
  return <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="שרטוט" fontFamily={FONT} style={{ display: 'block', width: '100%', height: '100%' }}>
    {grid && (() => {
      const [x0, x1, y0, y1] = grid, [ox, oy] = P([0, 0])
      return <g>
        {range(x0, x1).map(x => <line key={`x${x}`} x1={P([x, 0])[0]} x2={P([x, 0])[0]} y1={cell / 2} y2={h - cell / 2} stroke="#bbb" strokeWidth=".8" />)}
        {range(y0, y1).map(y => <line key={`y${y}`} y1={P([0, y])[1]} y2={P([0, y])[1]} x1={cell / 2} x2={w - cell / 2} stroke="#bbb" strokeWidth=".8" />)}
        <path d={`M4 ${oy}H${w - 4}m-6-4l6 4-6 4M${ox} ${h - 4}V4m-4 6l4-6 4 6`} fill="none" stroke={INK} strokeWidth="1.6" />
        {range(x0, x1).filter(Boolean).map(x => text(P([x, 0])[0], oy + 9, String(x).replace('-', '−'), 8.5, `lx${x}`, 400))}
        {range(y0, y1).filter(Boolean).map(y => text(ox - 9, P([0, y])[1], String(y).replace('-', '−'), 8.5, `ly${y}`, 400))}
        {text(w - 7, oy - 11, 'x', 12, 'ax')}{text(ox + 11, 9, 'y', 12, 'ay')}
      </g>
    })()}
    {lines.map((s, i) => seg(s, i))}
    {dashed.map((s, i) => seg(s, i, { strokeWidth: 1.5, strokeDasharray: '5 4' }))}
    {Object.entries(ticks).map(([s, count]) => {
      const a = at[s[0]], b = at[s[1]], u = unit(sub(b, a)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      return range(0, count - 1).map(i => { const o = (i - (count - 1) / 2) * 5, x = m[0] + u[0] * o, y = m[1] + u[1] * o; return <line key={s + i} x1={x - u[1] * 6} y1={y + u[0] * 6} x2={x + u[1] * 6} y2={y - u[0] * 6} stroke={INK} strokeWidth="2" /> })
    })}
    {right.map(s => {
      const v = at[s[1]], a = unit(sub(at[s[0]], v)), b = unit(sub(at[s[2]], v)), q = 10
      return <path key={s} d={`M${v[0] + a[0] * q} ${v[1] + a[1] * q}l${b[0] * q} ${b[1] * q}L${v[0] + b[0] * q} ${v[1] + b[1] * q}`} fill="none" stroke={INK} strokeWidth="1.4" />
    })}
    {ang.map(([s, label]) => {
      const v = at[s[1]], a = unit(sub(at[s[0]], v)), b = unit(sub(at[s[2]], v)), half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2
      const m = unit([a[0] + b[0], a[1] + b[1]]), r = 15, d = Math.min(Math.max(27, (6 + label.length * 2.6) / Math.sin(half)), 52)
      const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0
      return <g key={s}>
        <path d={`M${v[0] + a[0] * r} ${v[1] + a[1] * r}A${r} ${r} 0 0 ${sweep} ${v[0] + b[0] * r} ${v[1] + b[1] * r}`} fill="none" stroke={INK} strokeWidth="1.4" />
        {text(v[0] + m[0] * d, v[1] + m[1] * d, label, 12)}
      </g>
    })}
    {Object.entries(len).map(([s, t]) => {
      const a = at[s[0]], b = at[s[1]], u = unit(sub(b, a)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      let nrm = [-u[1], u[0]]
      if (nrm[0] * (m[0] - mid[0]) + nrm[1] * (m[1] - mid[1]) < 0) nrm = [-nrm[0], -nrm[1]]
      return text(m[0] + nrm[0] * 13, m[1] + nrm[1] * 13, t, 13, s)
    })}
    {names.filter(k => !hide.includes(k)).map(k => {
      const p = at[k], o = unit(sub(p, mid)), d = grid ? 11 : 15
      return <g key={k}>{grid && <circle cx={p[0]} cy={p[1]} r="3" fill={INK} />}{text(p[0] + o[0] * d, p[1] + o[1] * d, k, 13)}</g>
    })}
  </svg>
}
