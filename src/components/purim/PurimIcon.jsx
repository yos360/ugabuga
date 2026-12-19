// Purim objects drawn in code, in the same 100×100 box as SpeciesIcon, for the maths sheets and the
// "find the match" cards: hamantash, mask, raashan (grogger), crown, gift and megillah scroll.
const K = '#111'
const S = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }

export const PURIM_ICON_IDS = ['hamantash', 'mask', 'raashan', 'crown', 'gift', 'scroll']

export function Body({ id }) {
  if (id === 'hamantash') return <g>
    <path d="M50 10 C 56 10 92 76 88 82 C 84 88 16 88 12 82 C 8 76 44 10 50 10 Z" fill="#e3a857" {...S} />
    <path d="M50 34 L70 70 L30 70 Z" fill="#5b2a6e" {...S} strokeWidth={2} />
    <circle cx="46" cy="58" r="2.5" fill="#2e1238" /><circle cx="55" cy="62" r="2" fill="#2e1238" /><circle cx="50" cy="50" r="2" fill="#2e1238" />
  </g>
  if (id === 'mask') return <g>
    <path d="M8 40 C 20 26 38 30 50 38 C 62 30 80 26 92 40 C 92 62 74 72 60 64 C 56 60 52 58 50 58 C 48 58 44 60 40 64 C 26 72 8 62 8 40 Z" fill="#a855f7" {...S} />
    <ellipse cx="30" cy="47" rx="9" ry="6" fill="#fff" {...S} strokeWidth={2} />
    <ellipse cx="70" cy="47" rx="9" ry="6" fill="#fff" {...S} strokeWidth={2} />
    <path d="M92 40 L98 30 M8 40 L2 30" {...S} />
    <circle cx="50" cy="30" r="4" fill="#facc15" {...S} strokeWidth={1.8} />
    <path d="M50 78 L50 96" {...S} strokeWidth={4} stroke="#8a5a2b" />
  </g>
  if (id === 'raashan') return <g>
    <rect x="45" y="56" width="10" height="40" rx="4" fill="#b7791f" {...S} />
    <rect x="22" y="12" width="56" height="44" rx="8" fill="#ef4444" {...S} />
    <path d="M22 26 H78 M22 42 H78" {...S} strokeWidth={1.8} />
    <circle cx="36" cy="34" r="4" fill="#facc15" {...S} strokeWidth={1.5} /><circle cx="50" cy="34" r="4" fill="#22c55e" {...S} strokeWidth={1.5} /><circle cx="64" cy="34" r="4" fill="#3b82f6" {...S} strokeWidth={1.5} />
    <path d="M84 18 l8 -6 M86 34 h10 M84 50 l8 6" {...S} strokeWidth={2} />
  </g>
  if (id === 'crown') return <g>
    <path d="M12 78 L8 28 L30 50 L50 18 L70 50 L92 28 L88 78 Z" fill="#facc15" {...S} />
    <rect x="12" y="76" width="76" height="12" rx="3" fill="#eab308" {...S} />
    <circle cx="50" cy="60" r="6" fill="#ef4444" {...S} strokeWidth={1.8} /><circle cx="28" cy="64" r="4" fill="#3b82f6" {...S} strokeWidth={1.5} /><circle cx="72" cy="64" r="4" fill="#22c55e" {...S} strokeWidth={1.5} />
  </g>
  if (id === 'gift') return <g>
    <rect x="14" y="40" width="72" height="50" rx="4" fill="#38bdf8" {...S} />
    <rect x="10" y="28" width="80" height="14" rx="3" fill="#0ea5e9" {...S} />
    <rect x="44" y="28" width="12" height="62" fill="#f472b6" {...S} strokeWidth={2} />
    <path d="M50 28 C 40 10 24 14 30 24 C 34 30 44 28 50 28 C 56 28 66 30 70 24 C 76 14 60 10 50 28 Z" fill="#f472b6" {...S} strokeWidth={2} />
  </g>
  return <g>
    <rect x="16" y="20" width="10" height="64" rx="5" fill="#8a5a2b" {...S} />
    <rect x="74" y="20" width="10" height="64" rx="5" fill="#8a5a2b" {...S} />
    <rect x="26" y="26" width="48" height="52" fill="#fdf3d7" {...S} />
    {[36, 44, 52, 60, 68].map(y => <path key={y} d={`M32 ${y} H68`} stroke="#9a7b4f" strokeWidth={2} strokeLinecap="round" />)}
    <path d="M21 20 V12 M79 20 V12 M21 84 V92 M79 84 V92" {...S} strokeWidth={3} />
  </g>
}

export default function PurimIcon({ id, size = 80, title }) {
  return <svg viewBox="-4 -8 108 108" width={size} height={size} role="img" aria-label={title || id} style={{ overflow: 'visible' }}><Body id={id} /></svg>
}
