import { TREE, SURPRISES } from '../../data/myTree'

// The trees of "העץ שלי", drawn in code in a 200×220 box: six steps from a seed to a tree with fruit, four tree shapes,
// and the small visitors that arrive day by day. No picture files.
const K = '#1f2937'
const line = { stroke: K, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
const CANOPY = {
  round: 'M52 114 C28 110 26 78 50 72 C46 42 82 28 100 44 C118 28 154 42 150 72 C174 78 172 110 148 114 C140 130 60 130 52 114 Z',
  cone: 'M100 20 C126 70 130 140 119 178 C111 187 89 187 81 178 C70 140 74 70 100 20 Z',
  umbrella: 'M40 98 C22 92 28 64 54 64 C60 42 96 36 108 52 C130 38 168 52 162 72 C184 78 178 102 158 100 C150 110 56 110 40 98 Z',
}
const SPOTS = {
  round: [[72, 84], [100, 62], [128, 84], [86, 104], [114, 104], [100, 86], [60, 100], [140, 100], [82, 66], [118, 66], [100, 114], [70, 114]],
  cone: [[100, 62], [94, 90], [108, 110], [96, 132], [106, 152], [100, 172], [92, 112], [108, 82], [100, 100], [94, 152], [107, 132], [100, 44]],
  umbrella: [[60, 84], [84, 72], [108, 80], [132, 70], [150, 86], [72, 96], [100, 94], [126, 94], [96, 60], [120, 58], [146, 74], [50, 90]],
  palm: [[90, 86], [100, 90], [110, 86], [94, 96], [106, 96], [100, 102], [86, 92], [114, 92], [98, 82], [104, 82], [92, 102], [108, 102]],
}
const FRONDS = ['M100 72 Q64 30 22 58', 'M100 72 Q136 30 178 58', 'M100 72 Q56 58 30 96', 'M100 72 Q144 58 170 96', 'M100 72 Q84 24 60 14', 'M100 72 Q116 24 140 14', 'M100 72 Q100 30 100 12']

// One fruit, centred on 0,0 (about 14 wide). Used on the tree, in the counting task and on the answer buttons.
export function Fruit({ id, x = 0, y = 0, s = 1 }) {
  const t = TREE[id], c = t?.fruitColor || '#888', p = { ...line, strokeWidth: 2 }
  let body
  if (id === 'pomegranate') body = <><circle r="7" fill={c} {...p} /><path d="M-3 -6 L-3.5 -10 L-1 -8 L0 -11 L1 -8 L3.5 -10 L3 -6" fill={c} {...p} /></>
  else if (id === 'fig') body = <path d="M0 -8 C3 -4 7 0 6 4 C5 9 -5 9 -6 4 C-7 0 -3 -4 0 -8 Z" fill={c} {...p} />
  else if (id === 'carob') body = <path d="M-8 -5 C-2 -8 6 -2 8 6 C4 4 -3 0 -8 -5 Z" fill={c} {...p} />
  else if (id === 'oak') body = <><ellipse cy="2" rx="4.5" ry="6" fill={c} {...p} /><path d="M-5.5 -2 C-5 -8 5 -8 5.5 -2 Z" fill="#6b4a2b" {...p} /></>
  else if (id === 'pine') body = <><ellipse rx="5.5" ry="7.5" fill={c} {...p} /><path d="M-4 -2 L4 -2 M-5 2 L5 2" {...p} strokeWidth="1.4" /></>
  else if (id === 'cypress') body = <><circle r="4.5" fill={c} {...p} /><path d="M-3 0 L3 0 M0 -3 L0 3" {...p} strokeWidth="1.2" /></>
  else if (id === 'date') body = <ellipse rx="3.6" ry="6.2" fill={c} {...p} />
  else if (id === 'olive') body = <ellipse rx="4.2" ry="5.6" fill={c} {...p} />
  else body = <ellipse rx="4.4" ry="6.6" transform="rotate(20)" fill={c} {...p} />
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{body}</g>
}
// A fruit as its own small picture (answer buttons, the counting row).
export const FruitPic = ({ id, size = 40 }) => <svg viewBox="-12 -13 24 26" width={size} height={size} aria-hidden="true"><Fruit id={id} s={1.4} /></svg>

function Grown({ t, stage, fruits }) {
  const spots = SPOTS[t.shape] || SPOTS.round, scale = stage === 3 ? 0.7 : 1
  const dots = stage === 4 ? spots.slice(0, 9).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" fill={t.bloom} {...line} strokeWidth="1.8" />) : null
  const hang = stage === 5 ? spots.slice(0, fruits).map(([x, y], i) => <Fruit key={i} id={t.id} x={x} y={y} />) : null
  let tree
  if (t.shape === 'palm') tree = <>
    <path d="M94 200 C96 150 98 110 97 72 L104 72 C105 110 106 150 108 200 Z" fill={t.trunk} {...line} />
    {[176, 152, 128, 104, 86].map(y => <path key={y} d={`M95 ${y} q6 4 12 0`} fill="none" {...line} strokeWidth="1.6" />)}
    {FRONDS.map(d => <path key={d} d={d} fill="none" stroke={K} strokeWidth="12" strokeLinecap="round" />)}
    {FRONDS.map(d => <path key={`${d}g`} d={d} fill="none" stroke={t.leaf} strokeWidth="8" strokeLinecap="round" />)}
  </>
  else if (t.shape === 'cone') tree = <><path d="M95 200 L96 176 L104 176 L105 200 Z" fill={t.trunk} {...line} /><path d={CANOPY.cone} fill={t.leaf} {...line} /></>
  else if (t.shape === 'umbrella') tree = <><path d="M92 200 C96 160 94 130 98 100 L106 100 C104 130 106 160 110 200 Z" fill={t.trunk} {...line} /><path d={CANOPY.umbrella} fill={t.leaf} {...line} /></>
  else tree = <><path d="M90 200 C96 170 94 140 96 118 L106 118 C108 140 104 170 112 200 Z" fill={t.trunk} {...line} /><path d="M100 150 C110 140 120 132 126 122" fill="none" {...line} /><path d={CANOPY.round} fill={t.leaf} {...line} /></>
  return <g transform={`translate(100 200) scale(${scale}) translate(-100 -200)`}>{tree}{dots}{hang}</g>
}

export default function TreeArt({ tree, stage = 0, fruits = 0, found = [], watering = false, small = false, label }) {
  const t = TREE[tree] || TREE.almond
  const leaf = (x, y, r, w = 9, h = 5) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={w} ry={h} transform={`rotate(${r} ${x} ${y})`} fill={t.leaf} {...line} strokeWidth="2" />
  // A seed, a sprout and a sapling are low: the picture starts lower, so a phone shows the plant and not empty sky.
  return <svg viewBox={stage <= 2 && !small ? '0 44 200 176' : '0 0 200 220'} className="mt-art" role="img" aria-label={label || `${t.name}`}>
    <ellipse cx="100" cy="204" rx="88" ry="11" fill="#e7d4ad" {...line} />
    <path d="M70 203 C76 186 124 186 130 203 Z" fill="#b98a5a" {...line} />
    {stage === 0 && <ellipse cx="100" cy="197" rx="6" ry="4.2" fill="#6b4226" {...line} strokeWidth="2" />}
    {stage === 1 && <><path d="M100 198 C100 188 100 180 100 172" fill="none" stroke="#3f7d3a" strokeWidth="4" strokeLinecap="round" />{leaf(91, 170, -28)}{leaf(109, 170, 28)}</>}
    {stage === 2 && <><path d="M100 198 C99 176 101 156 100 138" fill="none" stroke="#3f7d3a" strokeWidth="5" strokeLinecap="round" />{leaf(89, 176, -30, 11, 6)}{leaf(111, 164, 30, 11, 6)}{leaf(89, 152, -30, 11, 6)}{leaf(111, 142, 30, 11, 6)}{leaf(100, 130, 90, 10, 6)}</>}
    {stage >= 3 && <Grown t={t} stage={stage} fruits={fruits} />}
    {!small && SURPRISES.filter(x => found.includes(x.id)).map(x => <text key={x.id} x={x.x} y={x.y} fontSize="20" textAnchor="middle" dominantBaseline="middle">{x.icon}</text>)}
    {watering && <g className="mt-can" aria-hidden="true">
      <path d="M128 18 L160 18 L164 44 L124 44 Z" fill="#7dc4e8" {...line} /><path d="M124 30 L102 20 L100 26 L124 38" fill="#7dc4e8" {...line} /><path d="M162 22 C178 22 178 40 164 40" fill="none" {...line} />
      {[0, 1, 2, 3, 4].map(i => <path key={i} className="mt-drop" style={{ animationDelay: `${i * 0.16}s` }} d={`M${96 + i * 2 - 4} 34 q3 6 0 9 q-3 -3 0 -9`} fill="#4aa8dc" stroke={K} strokeWidth="1" />)}
    </g>}
  </svg>
}
