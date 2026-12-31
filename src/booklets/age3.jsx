import { createActivity } from '../motor/generators'
import { coloringSrc } from '../data/coloringSubjects'
import { AnswerKey, Certificate, Cover, Head, ImagePage, MatchPage, MotorPage, SvgPage } from './kit'
import { bookletBySlug } from './registry'

// "חוברת עבודה לגיל 3" — easier than the age-4 booklet: four colours, three shapes, counting to 3, more or
// fewer, big and small, one different picture, on / under, things that go together, sticker circles, faces to
// finish, first snips, big tracing lines and two simple colouring pages. Few, large pictures and one task a page.
const PAGES = bookletBySlug('age-3').pages
const FONT = 'Heebo, Arial, sans-serif'
const INK = '#111'

const COLORS = [['#e53935', '🍎', 'אדום — תפוח'], ['#fdd835', '🍌', 'צהוב — בננה'], ['#43a047', '🥒', 'ירוק — מלפפון'], ['#1e88e5', '🫐', 'כחול — אוכמניות']]
const SHAPES = [['circle', 'עיגול'], ['square', 'ריבוע'], ['triangle', 'משולש']]
const SAME = ['🐶', '🏠', '🍎', '⭐']
// How many in each box (1–3).
export const COUNT = [['🍎', 2], ['⭐', 1], ['🐟', 3], ['🎈', 2], ['🌸', 3], ['🚗', 1]]
// More: [emoji, right box, left box]. The page asks for the box with more.
export const MORE = [['🍎', 3, 1], ['⭐', 1, 2], ['🐟', 2, 1], ['🎈', 1, 3], ['🌸', 3, 2]]
// Big and small: [emoji, size of the right picture, size of the left picture].
export const BIG = [['🐘', 1, 0.5], ['🌳', 0.5, 1], ['🏠', 1, 0.5], ['🐻', 0.5, 1], ['🚗', 1, 0.5]]
// One picture is different: [same, different, place counted from the right 1–3].
export const ODD = [['🐶', '🐱', 2], ['🍎', '🍌', 3], ['⭐', '🌙', 1], ['🚗', '🚌', 2], ['🌸', '🌳', 3]]
// On the table / under the table: [on, under].
export const UNDER = [['🍎', '⚽'], ['🧸', '🐱'], ['🍌', '👟'], ['📕', '🐶']]
// Things that are used together.
export const TOGETHER = [['🧦', '👟', 'גרב ונעל'], ['🌧️', '☂️', 'גשם ומטרייה'], ['🔑', '🔒', 'מפתח ומנעול'], ['🥄', '🥣', 'כף וקערה']]
const PLACE = { 1: 'הימני', 2: 'האמצעי', 3: 'השמאלי' }

// Large dotted numerals to go over, and as many empty circles to colour as the number says.
function NumbersPage({ n }) {
  return <SvgPage label="מספרים 1–3">
    <Head n={n} title="מספרים 1–3" instruction="עוברים על המספר באצבע, ואחר כך בעיפרון. צובעים כמה עיגולים שכתוב" />
    {[1, 2, 3].map((k, i) => { const y = 150 + i * 218; return <g key={k}>
      <text x={470} y={y + 160} fontSize="210" fontWeight="800" textAnchor="middle" fontFamily={FONT} fill="none" stroke="#6b7280" strokeWidth="2.5" strokeDasharray="5 4">{k}</text>
      {Array.from({ length: k }, (_, j) => <circle key={j} cx={290 - j * 100} cy={y + 100} r="40" fill="white" stroke={INK} strokeWidth="3" />)}
      {i < 2 && <path d={`M30 ${y + 200} H570`} stroke="#ddd" strokeDasharray="5 6" />}
    </g> })}
  </SvgPage>
}

function CountPage({ n }) {
  return <SvgPage label="סופרים עד 3">
    <Head n={n} title="סופרים עד 3" instruction="כמה יש בכל ריבוע? מקיפים את המספר" />
    {COUNT.map(([e, k], i) => {
      const col = i % 2, row = Math.floor(i / 2), x = col ? 40 : 310, y = 135 + row * 225
      return <g key={i} fontFamily={FONT}>
        <rect x={x} y={y} width="250" height="205" rx="16" fill="white" stroke={INK} strokeWidth="2" />
        {Array.from({ length: k }, (_, j) => <text key={j} x={x + 195 - j * 70} y={y + 90} fontSize="56" textAnchor="middle">{e}</text>)}
        {[1, 2, 3].map((o, j) => <text key={o} x={x + 200 - j * 75} y={y + 182} fontSize="40" fontWeight="800" textAnchor="middle">{o}</text>)}
      </g>
    })}
  </SvgPage>
}

function MorePage({ n }) {
  return <SvgPage label="יותר">
    <Head n={n} title="איפה יש יותר?" instruction="מקיפים את הריבוע שיש בו יותר" />
    {MORE.map(([e, a, b], i) => { const y = 140 + i * 135; return <g key={i} fontFamily={FONT}>
      {[[a, 310], [b, 40]].map(([k, x]) => <g key={x}>
        <rect x={x} y={y} width="250" height="115" rx="14" fill="white" stroke={INK} strokeWidth="2" />
        {Array.from({ length: k }, (_, j) => <text key={j} x={x + 205 - j * 70} y={y + 74} fontSize="46" textAnchor="middle">{e}</text>)}
      </g>)}
    </g> })}
  </SvgPage>
}

function BigPage({ n }) {
  return <SvgPage label="גדול וקטן">
    <Head n={n} title="מי הגדול?" instruction="מקיפים את התמונה הגדולה בכל שורה" />
    {BIG.map(([e, right, left], i) => { const y = 150 + i * 130; return <g key={i}>
      <text x={430} y={y + 92 - (1 - right) * 36} fontSize={116 * right} textAnchor="middle">{e}</text>
      <text x={170} y={y + 92 - (1 - left) * 36} fontSize={116 * left} textAnchor="middle">{e}</text>
      {i < BIG.length - 1 && <path d={`M30 ${y + 116} H570`} stroke="#ddd" strokeDasharray="5 6" />}
    </g> })}
  </SvgPage>
}

function OddPage({ n }) {
  return <SvgPage label="מה שונה?">
    <Head n={n} title="מה שונה?" instruction="בכל שורה יש תמונה אחת שונה — מקיפים אותה" />
    {ODD.map(([same, odd, at], i) => { const y = 200 + i * 125; return <g key={i}>
      {[1, 2, 3].map(j => <text key={j} x={470 - (j - 1) * 170} y={y} fontSize="74" textAnchor="middle">{j === at ? odd : same}</text>)}
      {i < ODD.length - 1 && <path d={`M30 ${y + 45} H570`} stroke="#ddd" strokeDasharray="5 6" />}
    </g> })}
  </SvgPage>
}

function UnderPage({ n }) {
  return <SvgPage label="על השולחן ומתחתיו">
    <Head n={n} title="על השולחן ומתחתיו" instruction="מה על השולחן? מה מתחתיו? מקיפים את מה שמתחת לשולחן" />
    {UNDER.map(([on, under], i) => { const x = i % 2 ? 40 : 320, y = 150 + Math.floor(i / 2) * 325; return <g key={on}>
      <text x={x + 120} y={y + 92} fontSize="84" textAnchor="middle">{on}</text>
      <rect x={x} y={y + 112} width="240" height="18" rx="6" fill="white" stroke={INK} strokeWidth="3" />
      <path d={`M${x + 22} ${y + 130}V${y + 285}M${x + 218} ${y + 130}V${y + 285}`} stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <text x={x + 120} y={y + 264} fontSize="84" textAnchor="middle">{under}</text>
    </g> })}
  </SvgPage>
}

// Circles about 21 mm wide on A4: a common round sticker fits inside.
const Dot = ({ x, y }) => <circle cx={x} cy={y} r="35" fill="white" stroke={INK} strokeWidth="3" />
function StickerPage({ n }) {
  const petals = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [150 + 74 * Math.cos(a), 505 + 74 * Math.sin(a)] })
  return <SvgPage label="מדבקות בעיגולים">
    <Head n={n} title="מדבקות בעיגולים" instruction="מדביקים מדבקה בכל עיגול, או טובלים אצבע בצבע" />
    <circle cx="500" cy="235" r="50" fill="white" stroke={INK} strokeWidth="3" />
    <circle cx="484" cy="225" r="5" fill={INK} /><circle cx="516" cy="225" r="5" fill={INK} />
    <path d="M482 246Q500 264 518 246M484 188Q478 160 462 156M516 188Q522 160 538 156" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    {[[418, 262], [348, 236], [278, 262], [208, 236], [138, 262], [68, 236]].map(([x, y]) => <Dot key={x} x={x} y={y} />)}
    <path d="M150 615V770M150 715Q205 700 212 655Q160 660 150 715" fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    {petals.map(([x, y]) => <Dot key={`${x}${y}`} x={x} y={y} />)}<Dot x={150} y={505} />
    <path d="M430 600V770M430 690L370 640M430 660L490 610" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <path d="M430 372C520 340 590 420 560 500C590 570 520 620 430 598C340 620 270 570 300 500C270 420 340 340 430 372Z" fill="white" stroke={INK} strokeWidth="3" />
    {[[385, 430], [475, 430], [345, 505], [430, 515], [515, 505]].map(([x, y]) => <Dot key={`${x}-${y}`} x={x} y={y} />)}
  </SvgPage>
}

// Four faces: no mouth, one eye missing, one ear missing, nothing drawn at all.
function FacePage({ n }) {
  const face = (x, y, { eyes = [], mouth, ears = [], nose }) => <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round">
    {ears.map(s => <path key={s} d={`M${x + s * 100} ${y - 22}Q${x + s * 132} ${y - 30} ${x + s * 128} ${y + 2}Q${x + s * 124} ${y + 30} ${x + s * 98} ${y + 20}`} />)}
    <circle cx={x} cy={y} r="102" fill="white" />
    {eyes.map(s => <circle key={s} cx={x + s * 38} cy={y - 26} r="9" fill={INK} />)}
    {nose && <path d={`M${x} ${y - 8}Q${x + 12} ${y + 14} ${x - 4} ${y + 14}`} />}
    {mouth && <path d={`M${x - 44} ${y + 40}Q${x} ${y + 80} ${x + 44} ${y + 40}`} />}
  </g>
  return <SvgPage label="מה חסר בפרצוף?">
    <Head n={n} title="מה חסר בפרצוף?" instruction="מציירים את מה שחסר. בפרצוף האחרון מציירים הכול" />
    {face(445, 270, { eyes: [-1, 1], ears: [-1, 1], nose: true })}
    {face(155, 270, { eyes: [1], ears: [-1, 1], nose: true, mouth: true })}
    {face(445, 580, { eyes: [-1, 1], ears: [1], nose: true, mouth: true })}
    {face(155, 580, {})}
  </SvgPage>
}

// Snips: an adult cuts the long dashed line, then the short thick lines start at the edge of the paper.
function SnipPage({ n }) {
  return <SvgPage label="גזירה ראשונה">
    <Head n={n} title="✂️ גזירה ראשונה" instruction="מבוגר גוזר קודם את הקו המקווקו, והילד גוזר את הקווים הקצרים" />
    {[['🐥', '🐥'], ['🐰', '🐢']].map(([a, b], i) => { const y = 145 + i * 320; return <g key={a}>
      <text x="430" y={y + 118} fontSize="96" textAnchor="middle">{a}</text><text x="175" y={y + 118} fontSize="96" textAnchor="middle">{b}</text>
      <path d={`M30 ${y + 140}H570`} stroke="#43a047" strokeWidth="6" />
      {Array.from({ length: 8 }, (_, k) => <path key={k} d={`M${65 + k * 67} ${y + 165}V${y + 265}`} stroke={INK} strokeWidth="6" />)}
      <path d={`M10 ${y + 265}H590`} stroke={INK} strokeWidth="2" strokeDasharray="10 7" />
    </g> })}
    <text x={300} y="775" fontSize="16" textAnchor="middle" fontFamily={FONT} direction="rtl">גזרתם? מקפלים מעט את הדשא קדימה, והוא עומד.</text>
  </SvgPage>
}

export default function Age3Booklet({ seed }) {
  const tracing1 = createActivity({ type: 'tracing', age: '3-4', difficulty: 'easy', theme: 'animals', seed: 7101 })
  const tracing2 = createActivity({ type: 'tracing', age: '3-4', difficulty: 'easy', theme: 'nature', seed: 7102 })
  return <>
    <Cover emoji="🌈🔴🔺" title="חוברת עבודה לגיל 3" subtitle="20 עמודים: צבעים, צורות, ספירה עד 3, מדבקות, גזירה וצביעה" pages={PAGES}
      note="גיל 3 הוא גיל של משחק, ולכן עמוד אחד ביום מספיק, ויותר רק אם הילד מבקש. עובדים יחד: מצביעים עם האצבע ואומרים את השמות בקול, ורק אחר כך מחזיקים עיפרון או צבע עבה. אם הילד מעדיף לצבוע את כל העמוד, זה בסדר גמור." />
    <MatchPage maxStep={150} n={2} seed={seed} title="צבעים" instruction="מותחים קו מכל צבע לדבר שיש לו אותו צבע" pairs={COLORS.map(([c, e]) => [{ color: c }, { emoji: e }])} />
    <MatchPage maxStep={150} n={3} seed={seed} title="צורות" instruction="מותחים קו מכל צורה לצורה זהה" pairs={SHAPES.map(([k]) => [{ shape: k }, { shape: k }])} />
    <MotorPage n={4} activity={tracing1} />
    <MotorPage n={5} activity={tracing2} />
    <NumbersPage n={6} />
    <CountPage n={7} />
    <MorePage n={8} />
    <BigPage n={9} />
    <OddPage n={10} />
    <MatchPage maxStep={150} n={11} seed={seed} title="מוצאים זוגות" instruction="מותחים קו בין שתי תמונות זהות" pairs={SAME.map(e => [{ emoji: e }, { emoji: e }])} />
    <UnderPage n={12} />
    <MatchPage maxStep={150} n={13} seed={seed} title="מה הולך עם מה?" instruction="מותחים קו בין שני דברים שמשתמשים בהם יחד" pairs={TOGETHER.map(([a, b]) => [{ emoji: a }, { emoji: b }])} />
    <StickerPage n={14} />
    <FacePage n={15} />
    <SnipPage n={16} />
    <ImagePage n={17} title="🖍️ דף צביעה — דובי" instruction="צובעים לאט, בכל צבע שרוצים" src={coloringSrc('teddy-bear', 1)} alt="דף צביעה: דובי" />
    <ImagePage n={18} title="🖍️ דף צביעה — קשת ושמש" instruction="צובעים לאט, בכל צבע שרוצים" src={coloringSrc('rainbow-sun', 1)} alt="דף צביעה: קשת ושמש" />
    <AnswerKey n={19} sections={[
      { title: 'עמוד 2 — צבעים', answers: COLORS.map(c => c[2]) },
      { title: 'עמוד 3 — צורות', answers: SHAPES.map(s => s[1]) },
      { title: 'עמוד 6 — מספרים 1–3', answers: ['עיגול אחד', 'שני עיגולים', 'שלושה עיגולים'] },
      { title: 'עמוד 7 — סופרים עד 3 (מימין לשמאל, שורה אחר שורה)', answers: COUNT.map(([, k]) => String(k)) },
      { title: 'עמוד 8 — איפה יש יותר', answers: MORE.map(([e, a, b]) => `${Math.max(a, b)} ${e} — הריבוע ${a > b ? 'הימני' : 'השמאלי'}`) },
      { title: 'עמוד 9 — מי הגדול', answers: BIG.map(([e, r]) => `${e} — ${r > 0.5 ? 'הימני' : 'השמאלי'}`) },
      { title: 'עמוד 10 — מה שונה', answers: ODD.map(([, odd, at]) => `${odd} — ${PLACE[at]}`) },
      { title: 'עמוד 11 — מוצאים זוגות', answers: SAME.map(e => `${e} — התמונה הזהה בצד השני`) },
      { title: 'עמוד 12 — מתחת לשולחן (מימין לשמאל, שורה אחר שורה)', answers: UNDER.map(u => u[1]) },
      { title: 'עמוד 13 — מה הולך עם מה', answers: TOGETHER.map(t => t[2]) },
      { title: 'עמוד 15 — מה חסר (מימין לשמאל, שורה אחר שורה)', answers: ['פה', 'עין', 'אוזן', 'הכול'] },
    ]} />
    <Certificate booklet="חוברת העבודה לגיל 3" done="התאמתי צבעים וצורות, ספרתי עד 3, מצאתי מה שונה, הדבקתי, גזרתי וצבעתי." cheer="כל הכבוד, ילד/ה גדול/ה!" />
  </>
}
