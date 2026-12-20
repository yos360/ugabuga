// Pesach objects drawn in code, in the same 100×100 box as SpeciesIcon and PurimIcon, for the maths sheets, the
// "find the match" cards and the afikoman hunt: matza, seder plate, cup, frog, afikoman bag and haggadah.
const K = '#111'
const S = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }

export const PESACH_ICON_IDS = ['matza', 'plate', 'cup', 'frog', 'afikoman', 'haggadah']

export function Body({ id }) {
  if (id === 'matza') return <g>
    <rect x="12" y="16" width="76" height="68" rx="6" fill="#f2d39b" {...S} />
    {[30, 44, 58, 72].map(y => <path key={y} d={`M20 ${y} H80`} stroke="#b7791f" strokeWidth={1.6} strokeDasharray="1 5" strokeLinecap="round" />)}
    <path d="M28 22 l4 4 M66 74 l5 -4 M74 30 l-4 3" stroke="#a16207" strokeWidth={2} strokeLinecap="round" />
  </g>
  if (id === 'plate') return <g>
    <circle cx="50" cy="50" r="44" fill="#e0f2fe" {...S} />
    <circle cx="50" cy="50" r="36" fill="none" stroke="#0369a1" strokeWidth={1.6} strokeDasharray="3 4" />
    <circle cx="50" cy="26" r="9" fill="#fef3c7" {...S} strokeWidth={2} />
    <ellipse cx="72" cy="40" rx="8" ry="10" fill="#fff" {...S} strokeWidth={2} />
    <circle cx="68" cy="66" r="9" fill="#92400e" {...S} strokeWidth={2} />
    <circle cx="32" cy="66" r="9" fill="#4ade80" {...S} strokeWidth={2} />
    <circle cx="28" cy="40" r="9" fill="#86efac" {...S} strokeWidth={2} />
    <path d="M44 52 L58 46" stroke="#a8a29e" strokeWidth={6} strokeLinecap="round" /><circle cx="59" cy="45.5" r="3.5" fill="#e7e5e4" {...S} strokeWidth={1.5} />
  </g>
  if (id === 'cup') return <g>
    <path d="M24 12 H76 C 76 44 66 56 50 58 C 34 56 24 44 24 12 Z" fill="#fde68a" {...S} />
    <path d="M28 24 H72 C 71 42 62 52 50 53 C 38 52 29 42 28 24 Z" fill="#9f1239" stroke="none" />
    <rect x="46" y="58" width="8" height="22" fill="#fcd34d" {...S} />
    <path d="M28 90 C 30 80 70 80 72 90 Z" fill="#fcd34d" {...S} />
  </g>
  if (id === 'frog') return <g>
    <ellipse cx="50" cy="62" rx="36" ry="26" fill="#4ade80" {...S} />
    <circle cx="32" cy="36" r="12" fill="#4ade80" {...S} /><circle cx="68" cy="36" r="12" fill="#4ade80" {...S} />
    <circle cx="32" cy="35" r="6" fill="#fff" {...S} strokeWidth={1.8} /><circle cx="68" cy="35" r="6" fill="#fff" {...S} strokeWidth={1.8} />
    <circle cx="33" cy="36" r="2.6" fill={K} /><circle cx="67" cy="36" r="2.6" fill={K} />
    <path d="M34 62 C 42 70 58 70 66 62" fill="none" {...S} />
    <path d="M18 84 C 10 88 8 92 14 92 M82 84 C 90 88 92 92 86 92" fill="none" {...S} />
    <circle cx="40" cy="52" r="1.6" fill="#166534" /><circle cx="60" cy="52" r="1.6" fill="#166534" />
  </g>
  if (id === 'afikoman') return <g>
    <path d="M14 30 H86 L80 86 H20 Z" fill="#c084fc" {...S} />
    <path d="M14 30 C 30 44 70 44 86 30" fill="#a855f7" {...S} strokeWidth={2} />
    <path d="M30 14 H62 L70 30 H26 Z" fill="#f2d39b" {...S} strokeWidth={2} />
    <path d="M44 14 L40 22 L46 30" fill="none" stroke="#a16207" strokeWidth={2} strokeLinecap="round" />
    <path d="M34 62 l4 4 l8 -10 M54 62 h14 M54 70 h10" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </g>
  return <g>
    <rect x="16" y="12" width="68" height="78" rx="4" fill="#1d4ed8" {...S} />
    <rect x="22" y="12" width="6" height="78" fill="#1e3a8a" />
    <rect x="34" y="26" width="42" height="26" rx="3" fill="#fde68a" {...S} strokeWidth={2} />
    <path d="M40 34 H70 M40 42 H64" stroke="#92400e" strokeWidth={2.2} strokeLinecap="round" />
    <path d="M44 66 L55 60 L55 76 L44 82 Z M55 60 L66 66 L66 82 L55 76" fill="#facc15" {...S} strokeWidth={1.8} />
  </g>
}

export default function PesachIcon({ id, size = 80, title }) {
  return <svg viewBox="-4 -8 108 108" width={size} height={size} role="img" aria-label={title || id} style={{ overflow: 'visible' }}><Body id={id} /></svg>
}
