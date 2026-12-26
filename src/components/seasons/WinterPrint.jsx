import { Page, At, S, TraceWordsPage, GreetingPage, CountPage, MatchPage, BigPage, FONT } from '../holidays/printKit'
import { Umbrella } from '../sigd/SigdPrint'
import { generateMaze } from '../../motor/generators/maze.js'

// Winter & rain — line drawings in a 100×100 box (use with <At>).
const L = { ...S, strokeWidth: 3 }
export const Drop = () => <path d="M50 6 C 66 30 80 46 80 64 C 80 82 66 94 50 94 C 34 94 20 82 20 64 C 20 46 34 30 50 6 Z" {...L} />
export const Cloud = () => <path d="M22 70 C 6 70 4 48 20 44 C 18 26 40 18 50 30 C 58 14 84 18 84 40 C 98 42 98 70 80 70 Z" {...L} />
const RainCloud = () => <g><g transform="translate(0 -10)"><Cloud /></g>
  {[[30, 76], [50, 86], [70, 76], [40, 96], [62, 96]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l-4 8`} stroke="#111" strokeWidth={3} strokeLinecap="round" />)}</g>
export const Boot = () => <g>
  <path d="M30 8 H62 V60 C 62 64 66 66 70 66 H84 C 92 66 96 72 96 80 V90 H30 Z" {...L} />
  <path d="M30 22 H62" stroke="#111" strokeWidth={2.5} /><path d="M30 90 H96" stroke="#111" strokeWidth={5} />
</g>
export const Rainbow = () => <g>
  {[44, 36, 28, 20].map((r, i) => <path key={i} d={`M${50 - r} 74 A ${r} ${r} 0 0 1 ${50 + r} 74`} fill="none" stroke="#111" strokeWidth={3} />)}
  <g transform="translate(-6 50) scale(.35)"><Cloud /></g><g transform="translate(70 50) scale(.35)"><Cloud /></g>
</g>
export const Snowman = () => <g>
  <circle cx="50" cy="68" r="26" {...L} /><circle cx="50" cy="30" r="17" {...L} />
  <circle cx="44" cy="27" r="2.4" fill="#111" /><circle cx="56" cy="27" r="2.4" fill="#111" />
  <path d="M50 32 L62 35 L50 37 Z" {...L} strokeWidth={2} />
  <path d="M33 4 H67 L62 16 H38 Z" {...L} />
  {[58, 70, 82].map(y => <circle key={y} cx="50" cy={y} r="2.6" fill="#111" />)}
  <path d="M26 58 L8 46 M74 58 L92 46" stroke="#111" strokeWidth={3} strokeLinecap="round" />
</g>
const draw = C => (x, y, size) => <At x={x} y={y} size={size}><C /></At>

// ---------- colouring ----------
const UmbrellaRain = () => <BigPage title="מטרייה בגשם">
  <At x={300} y={470} size={460}><Umbrella /></At>
  {[[90, 160], [180, 210], [420, 180], [510, 230], [120, 330], [480, 360], [80, 520], [520, 560]].map(([x, y], i) => <At key={i} x={x} y={y} size={46}><Drop /></At>)}
  <path d="M60 740 C 160 720 440 720 540 740 C 440 770 160 770 60 740 Z" {...S} strokeWidth={3} />
</BigPage>
const CloudPage = () => <BigPage title="ענן גשום"><At x={300} y={430} size={520}><RainCloud /></At></BigPage>
const BootsPage = () => <BigPage title="מגפיים בשלולית">
  <At x={220} y={430} size={300}><Boot /></At><At x={400} y={450} size={280}><Boot /></At>
  <path d="M70 640 C 170 600 430 600 530 640 C 430 690 170 690 70 640 Z" {...S} strokeWidth={3} />
</BigPage>
const RainbowPage = () => <BigPage title="קשת בענן"><At x={300} y={460} size={540}><Rainbow /></At></BigPage>
const SnowmanPage = () => <BigPage title="איש שלג">
  <At x={300} y={460} size={520}><Snowman /></At>
  {[[90, 180], [510, 200], [130, 640], [480, 660], [300, 150]].map(([x, y], i) => <text key={i} x={x} y={y} fontSize="40" textAnchor="middle">❄</text>)}
</BigPage>
const Greeting = () => <GreetingPage lines={['משיב הרוח', 'ומוריד הגשם']}>
  <At x={150} y={680} size={150}><RainCloud /></At><At x={300} y={680} size={150}><Umbrella /></At><At x={450} y={680} size={150}><Boot /></At>
</GreetingPage>

// ---------- worksheets ----------
const CountDrops = () => <CountPage title="כמה טיפות?" sub="ספרו את הטיפות בכל קופסה וכתבו את המספר" render={draw(Drop)} size={40} />
const MatchWinter = () => <MatchPage title="מה זה?" items={[Umbrella, Cloud, Boot, Rainbow, Snowman].map(C => ({ render: draw(C) }))} words={['קשת', 'מגף', 'איש שלג', 'מטרייה', 'ענן']} />
const TraceWinter = () => <TraceWordsPage title="מילים של חורף" words={['חורף', 'גשם', 'מטרייה', 'ענן', 'מגפיים', 'קשת']} />
function WinterClothes() {
  const cells = [['מעיל', '🧥'], ['משקפי שמש', '🕶️'], ['מגפיים', '🥾'], ['בגד ים', '🩱'], ['צעיף', '🧣'], ['כפכפים', '🩴']]
  return <Page title="מה לובשים בחורף?" sub="הקיפו מה לובשים בחורף, וסמנו X על בגדים של קיץ">
    {cells.map(([w, e], i) => {
      const col = i % 2, row = Math.floor(i / 2), bx = col ? 40 : 320, by = 140 + row * 215
      return <g key={w}>
        <rect x={bx} y={by} width="240" height="190" rx="18" fill="white" stroke="#111" strokeWidth="2.5" />
        <text x={bx + 120} y={by + 100} textAnchor="middle" fontSize="70">{e}</text>
        <text x={bx + 120} y={by + 162} textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" direction="rtl">{w}</text>
      </g>
    })}
  </Page>
}

// Memory game: 6 pairs (12 cards) on one page, dashed lines to cut along.
const WORDED = [['מטרייה', Umbrella], ['ענן', Cloud], ['מגף', Boot], ['קשת', Rainbow], ['איש שלג', Snowman], ['טיפה', Drop]]
const WinterMemory = () => <Page title="משחק זיכרון: חורף" sub="צובעים, גוזרים 12 קלפים, הופכים ומחפשים זוגות">
  {[0, 3, 1, 4, 2, 5, 5, 1, 3, 0, 4, 2].map((k, i) => {
    const [name, C] = WORDED[k], x = 30 + (i % 3) * 180, y = 126 + Math.floor(i / 3) * 170
    return <g key={i}>
      <rect x={x} y={y} width="180" height="170" fill="white" stroke="#111" strokeWidth="1.5" strokeDasharray="7 5" />
      <At x={x + 90} y={y + 72} size={108}><C /></At>
      <text x={x + 90} y={y + 156} textAnchor="middle" fontFamily={FONT} fontSize="20" fontWeight="700" direction="rtl">{name}</text>
    </g>
  })}
</Page>
// Cut and paste: a word under every empty box, the pictures wait in a strip at the bottom.
const CutPaste = () => <Page title="גוזרים ומדביקים" sub="גזרו את הציורים שלמטה והדביקו כל ציור מעל המילה שלו">
  {WORDED.map(([name], i) => {
    const x = 60 + (2 - i % 3) * 170, y = 130 + Math.floor(i / 3) * 205
    return <g key={name}>
      <rect x={x} y={y} width="140" height="140" rx="10" fill="white" stroke="#111" strokeWidth="2.5" />
      <text x={x + 70} y={y + 174} textAnchor="middle" fontFamily={FONT} fontSize="26" fontWeight="800" direction="rtl">{name}</text>
    </g>
  })}
  <text x="300" y="558" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="700" direction="rtl">✂ גוזרים על הקו המקווקו</text>
  {[4, 2, 0, 5, 1, 3].map((k, i) => {
    const C = WORDED[k][1], x = 105 + (i % 3) * 130, y = 570 + Math.floor(i / 3) * 120
    return <g key={k}><rect x={x} y={y} width="130" height="120" fill="white" stroke="#111" strokeWidth="1.5" strokeDasharray="7 5" /><At x={x + 65} y={y + 60} size={96}><C /></At></g>
  })}
</Page>
// Two mazes from fixed seeds (each has exactly one route): an easy one for kindergarten and one for grade 1.
const mazePage = (level, seed, title) => {
  const m = generateMaze({ level, seed, theme: {} }), step = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }
  const spot = p => [m.ox + (p.c + 0.5) * m.cell + step[p.open][0] * (m.cell / 2 + 7), m.oy + (p.r + 0.5) * m.cell + step[p.open][1] * (m.cell / 2 + 7)]
  let d = ''
  m.walls.forEach((row, r) => row.forEach((w, c) => {
    const x = m.ox + c * m.cell, y = m.oy + r * m.cell, e = m.cell
    if (w.n) d += `M${x} ${y}h${e}`
    if (w.w) d += `M${x} ${y}v${e}`
    if (w.e && c === m.cols - 1) d += `M${x + e} ${y}v${e}`
    if (w.s && r === m.rows - 1) d += `M${x} ${y + e}h${e}`
  }))
  const [sx, sy] = spot(m.start), [gx, gy] = spot(m.goal)
  return function WinterMaze() {
    return <Page title={title} sub="מתחילים ליד הטיפה ומגיעים למטרייה, בלי לעבור דרך קיר">
      <g transform="translate(12 150) scale(3.2)">
        <path d={d} fill="none" stroke="#111" strokeWidth={m.stroke} strokeLinecap="round" />
        <At x={sx} y={sy} size={12}><Drop /></At><At x={gx} y={gy} size={13}><Umbrella /></At>
      </g>
    </Page>
  }
}
const MazeEasy = mazePage(1, 2601, 'מבוך חורף, קל')
const MazeHarder = mazePage(3, 2612, 'מבוך חורף')

export const WINTER_ART = [
  { id: 'umbrella-rain', name: 'מטרייה בגשם', C: UmbrellaRain },
  { id: 'rain-cloud', name: 'ענן גשום', C: CloudPage },
  { id: 'boots', name: 'מגפיים בשלולית', C: BootsPage },
  { id: 'rainbow', name: 'קשת בענן', C: RainbowPage },
  { id: 'snowman', name: 'איש שלג', C: SnowmanPage },
  { id: 'mashiv-haruach', name: 'משיב הרוח ומוריד הגשם', C: Greeting },
]
export const WINTER_SHEETS = [
  { id: 'count-drops', name: 'כמה טיפות?', age: 'גן', C: CountDrops },
  { id: 'clothes', name: 'מה לובשים בחורף?', age: 'גן', C: WinterClothes },
  { id: 'match', name: 'מה זה? — התאמה', age: 'גן–א׳', C: MatchWinter },
  { id: 'trace', name: 'מילים של חורף', age: 'גן–א׳', C: TraceWinter },
  { id: 'maze-easy', name: 'מבוך: מהטיפה למטרייה', age: 'גן', C: MazeEasy },
  { id: 'maze', name: 'מבוך חורף', age: 'א׳', C: MazeHarder },
]
export const WINTER_CRAFT = [
  { id: 'memory', name: 'משחק זיכרון, 6 זוגות', age: 'גן–א׳', C: WinterMemory },
  { id: 'cut-paste', name: 'גוזרים ומדביקים', age: 'גן–א׳', C: CutPaste },
]
