// Original line drawings to colour. Black lines on white only.
const S = { fill: 'none', stroke: '#1e293b', strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' }
const Heart = ({ x, y, s = 1 }) => <path vectorEffect="non-scaling-stroke" transform={`translate(${x} ${y}) scale(${s})`} d="M0 10C-24-10-14-30 0-16 14-30 24-10 0 10Z" />
const Flower = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-15" vectorEffect="non-scaling-stroke" rx="9" ry="13" transform={`rotate(${a})`} />)}<circle r="7" vectorEffect="non-scaling-stroke" /></g>
export const Cake = () => <svg viewBox="0 0 700 800" {...S} aria-hidden="true">
  <path d="M350 60v52" /><Heart x={350} y={62} s={1.5} />
  <rect x="265" y="118" width="170" height="122" rx="10" /><path d="M265 152q21 34 42 0 21 34 43 0 21 34 42 0 21 34 43 0" /><Flower x={305} y={208} s={.8} /><Flower x={350} y={214} s={.8} /><Flower x={395} y={208} s={.8} />
  <rect x="205" y="240" width="290" height="150" rx="10" />{[0, 1, 2, 3, 4, 5].map(i => <Heart key={i} x={234 + i * 46} y={318} s={1.15} />)}<path d="M205 366h290M205 266h290" />
  <rect x="140" y="390" width="420" height="170" rx="12" />{[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} d={`M${140 + i * 60} 390q30 56 60 0`} />)}{[0, 1, 2, 3, 4, 5].map(i => <Flower key={i} x={185 + i * 66} y={496} s={1.1} />)}
  <rect x="80" y="560" width="540" height="150" rx="14" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${110 + i * 60} 582v106`} />)}{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={140 + i * 60} cy="636" r="16" />)}
  <path d="M40 712h620l-34 32H74ZM300 744l-26 40h152l-26-40" /></svg>
export const Rings = () => <svg viewBox="0 0 300 170" {...S} aria-hidden="true"><circle cx="112" cy="104" r="54" /><circle cx="112" cy="104" r="42" /><circle cx="186" cy="104" r="54" /><circle cx="186" cy="104" r="42" /><path d="M164 34h44l14 16-36 30-36-30ZM150 50h72M176 34l10 46 10-46" fill="#fff" /></svg>
export const Party = () => <svg viewBox="0 0 700 800" {...S} aria-hidden="true">
  <path d="M30 70q160 90 320 20t320-10" />{[60, 150, 240, 330, 420, 510, 600].map((x, i) => <path key={x} d={`M${x} ${[86, 116, 122, 98, 74, 62, 66][i]}l22 46 24-42`} />)}
  {[[110, 260, 62], [590, 240, 66], [500, 300, 48]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r * .84} ry={r} /><path d={`M${x} ${y + r}l-9 14h18Zq-20 60 6 130`} /></g>)}
  <g><rect x="230" y="560" width="250" height="150" rx="10" /><rect x="212" y="510" width="286" height="52" rx="8" /><path d="M330 510v200M380 510v200M355 508c-60-70-120-30-70 0ZM355 508c60-70 120-30 70 0Z" /></g>
  <g><path d="M96 540h112l-14 160q-42 16-84 0ZM102 590h100M170 588l18-120 34-12" /><circle cx="138" cy="630" r="9" /><circle cx="166" cy="664" r="9" /></g>
  <Flower x={560} y={600} s={2.4} /><path d="M560 636v110M560 700q-46-6-54-44 48 0 54 44M560 720q46-6 54-44-48 0-54 44" />{[[60, 420, 1.4], [640, 440, 1.6], [350, 330, 2.2], [300, 420, 1.2], [420, 440, 1.3], [640, 700, 1.2]].map(([x, y, s]) => <Heart key={x + y} x={x} y={y} s={s} />)}</svg>
