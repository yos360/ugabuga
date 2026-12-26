import { TraceText } from '../components/classroom/FirstGradeSheets'
import { FIND_ROWS } from '../components/classroom/firstGradeBookletData'
import { createActivity } from '../motor/generators'
import { linePath } from '../pages/printables/CuttingPractice'
import { readyMaze } from '../pages/printables/mazeData'
import { A4, AnswerKey, Certificate, Cover, Head, MatchPage, MotorPage, Shape, SvgPage, TracePage, W, rngFor } from './kit'
import { ALONE, COMPARE, COUNT, FIRST_SOUND, LETTER_PICS, LISTEN_SCENE, LISTEN_SHAPES, PARENTS, RHYMES, SHAPE_GRID, STORIES, compareAnswer } from './firstGradeReadinessData'
import { bookletBySlug } from './registry'

// "חבילת מוכנות לכיתה א׳" — one file with everything parents ask for before first grade: a page for the
// parents, the child's name, letters, first sounds, rhymes, listening, counting, lines, cutting, doing things alone.
const PAGES = bookletBySlug('first-grade-readiness').pages
const FONT = 'Heebo, Arial, sans-serif'
const INK = '#111'
const SHAPE_HE = { circle: 'עיגול', square: 'ריבוע', triangle: 'משולש', star: 'כוכב', heart: 'לב', diamond: 'מעוין' }
const line = { fill: 'white', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }

function ParentsPage({ n }) {
  const h3 = { fontSize: '15pt', fontWeight: 800, margin: '5mm 0 2mm' }
  const list = { fontSize: '12.5pt', lineHeight: 1.6, margin: 0, paddingInlineStart: '7mm', listStyle: 'disc' }
  return <A4 style={{ alignItems: 'stretch' }}>
    <h2>👋 דף להורים</h2>
    <p style={{ textAlign: 'center', margin: '0 0 2mm', fontSize: '11pt' }}>עמוד {n} בחוברת</p>
    <h3 style={h3}>מה מתרגלים כאן</h3>
    <ul style={list}>{PARENTS.practice.map(([t, d]) => <li key={t}><b>{t}:</b> {d}</li>)}</ul>
    <h3 style={h3}>מה לא חייבים לדעת לפני כיתה א׳</h3>
    <ul style={list}>{PARENTS.notNeeded.map(t => <li key={t}>{t}</li>)}</ul>
    <p style={{ fontSize: '12.5pt', margin: '2mm 0 0' }}>את כל אלה לומדים בכיתה א׳.</p>
    <h3 style={h3}>איך עובדים עם החבילה</h3>
    <ul style={list}>{PARENTS.how.map(t => <li key={t}>{t}</li>)}</ul>
    <p style={{ fontSize: '12.5pt', lineHeight: 1.6, border: '0.5mm solid #111', borderRadius: '3mm', padding: '3mm 4mm', margin: '6mm 0 0' }}>החבילה היא תרגול לבית. היא לא מבחן ולא אבחון. אם משהו מדאיג אתכם לאורך זמן, מדברים עם הגננת.</p>
  </A4>
}

function NamePage({ n }) {
  return <A4 style={{ alignItems: 'stretch' }}>
    <h2>⭐ השם שלי</h2>
    <p style={{ textAlign: 'center', margin: '0 0 3mm', fontSize: 14 }}>עמוד {n} בחוברת · מבוגר כותב את השם בשורה הראשונה, והילדים מעתיקים מתחתיה</p>
    {[0, 1, 2].map(i => <div key={i} style={{ height: '24mm' }}><TraceText value=" " height={150} /></div>)}
    <p style={{ textAlign: 'center', margin: '5mm 0 2mm', fontSize: '14pt', fontWeight: 700 }}>מקיפים את האותיות שיש בשם שלי</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', fontSize: '25pt', fontWeight: 700, textAlign: 'center', lineHeight: 1.5 }}>{[...'אבגדהוזחטיכךלמםנןסעפףצץקרשת'].map(l => <span key={l}>{l}</span>)}</div>
    <p style={{ textAlign: 'center', margin: '4mm 0 2mm', fontSize: '14pt', fontWeight: 700 }}>מציירים את עצמי</p>
    <div style={{ flex: 1, minHeight: 0, marginBottom: '8mm', border: '0.7mm solid #111', borderRadius: '5mm' }} />
  </A4>
}

function FindLetter({ n }) {
  return <SvgPage label="מוצאים את האות">
    <Head n={n} title="מוצאים את האות" instruction="בכל שורה מקיפים כל אות שזהה לאות שבריבוע" />
    {FIND_ROWS.map(([t, row], i) => { const y = 180 + i * 108; return <g key={t} fontFamily={FONT} textAnchor="middle">
      <rect x="500" y={y - 42} width="70" height="70" rx="12" {...line} />
      <text x="535" y={y + 10} fontSize="46" fontWeight="800">{t}</text>
      {[...row].map((ch, j) => <text key={j} x={455 - j * 54} y={y + 10} fontSize="40">{ch}</text>)}
    </g> })}
  </SvgPage>
}

const soundOptions = (seed, n) => FIRST_SOUND.map(([, options], i) => rngFor(seed, n * 10 + i).shuffle(options))
function FirstSoundPage({ n, seed }) {
  const options = soundOptions(seed, n)
  return <SvgPage label="מתחילים באותו צליל">
    <Head n={n} title="מתחילים באותו צליל" instruction="אומרים בקול את שם התמונה שבמסגרת, ומקיפים תמונה שמתחילה באותו צליל" />
    {FIRST_SOUND.map(([[e]], i) => { const y = 190 + i * 108; return <g key={i} textAnchor="middle">
      <rect x="470" y={y - 58} width="100" height="88" rx="14" {...line} />
      <text x="520" y={y + 6} fontSize="54">{e}</text>
      {options[i].map(([o], j) => <text key={o} x={375 - j * 135} y={y + 6} fontSize="54">{o}</text>)}
    </g> })}
  </SvgPage>
}

// Instructions for the adult, in a box at the bottom of a listening page.
function ReadAloud({ steps, y }) {
  return <g fontFamily={FONT} direction="rtl">
    <rect x="20" y={y} width="560" height={44 + steps.length * 25} rx="12" fill="white" stroke="#777" strokeWidth="1.5" />
    <text x="562" y={y + 26} fontSize="15" fontWeight="800">למבוגר: מקריאים כל הוראה פעם אחת ומחכים</text>
    {steps.map((s, i) => <text key={s} x="562" y={y + 52 + i * 25} fontSize="15">{i + 1}. {s}</text>)}
  </g>
}

const Flower = ({ x, y }) => <g {...line}>
  <path d={`M${x} ${y} V${y + 48}`} />
  {[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x + 12 * Math.sin(a * Math.PI / 180)} cy={y - 12 * Math.cos(a * Math.PI / 180)} r="9" />)}
  <circle cx={x} cy={y} r="7" />
</g>
const Cloud = ({ x, y, k }) => <path transform={`translate(${x} ${y}) scale(${k})`} {...line} strokeWidth={3 / k} d="M-45 20 a20 20 0 0 1 0 -40 a28 28 0 0 1 50 -12 a24 24 0 0 1 40 18 a18 18 0 0 1 0 34 Z" />

function ScenePage({ n }) {
  return <SvgPage label="מקשיבים ומציירים">
    <Head n={n} title="מקשיבים ומציירים" instruction="מקשיבים להוראה ומבצעים אותה בציור" />
    <g {...line}>
      <circle cx="85" cy="185" r="36" />
      {Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return <path key={i} d={`M${85 + 44 * c} ${185 + 44 * s} L${85 + 60 * c} ${185 + 60 * s}`} /> })}
      <path d="M20 560 H580" />
      <path d="M390 380 H550 V560 H390 Z" /><path d="M370 380 L470 285 L570 380 Z" />
      <path d="M415 470 H460 V560 H415 Z" /><circle cx="451" cy="518" r="3" fill={INK} /><path d="M485 420 H530 V465 H485 Z M507 420 V465 M485 442 H530" />
      <path d="M110 420 H140 V560 H110 Z" /><path d="M125 285 a55 55 0 0 1 60 60 a48 48 0 0 1 -30 82 H95 a48 48 0 0 1 -30 -82 a55 55 0 0 1 60 -60 Z" />
    </g>
    <Cloud x={245} y={200} k={1.35} /><Cloud x={450} y={190} k={0.75} />
    <Flower x={45} y={512} /><Flower x={195} y={512} /><Flower x={350} y={512} />
    <ReadAloud steps={LISTEN_SCENE} y={590} />
  </SvgPage>
}

function ShapesPage({ n }) {
  return <SvgPage label="מקשיבים ומסמנים">
    <Head n={n} title="מקשיבים ומסמנים" instruction="מקשיבים עד הסוף, ורק אז מתחילים" />
    {SHAPE_GRID.map((row, r) => row.map((k, c) => <Shape key={`${r}${c}`} kind={k} x={480 - c * 180} y={195 + r * 155} s={92} />))}
    <ReadAloud steps={LISTEN_SHAPES} y={600} />
  </SvgPage>
}

function CountPage({ n }) {
  return <SvgPage label="סופרים וכותבים">
    <Head n={n} title="סופרים וכותבים" instruction="כמה יש בכל מסגרת? כותבים את המספר בעיגול" />
    {COUNT.map(([e, k], i) => { const x = i % 2 ? 40 : 310, y = 130 + Math.floor(i / 2) * 170; return <g key={e}>
      <rect x={x} y={y} width="250" height="150" rx="16" {...line} strokeWidth="2" />
      {Array.from({ length: k }, (_, j) => <text key={j} x={x + 225 - (j % 5) * 36} y={y + 52 + Math.floor(j / 5) * 50} fontSize="33" textAnchor="middle">{e}</text>)}
      <circle cx={x + 33} cy={y + 118} r="24" {...line} strokeWidth="2" />
    </g> })}
  </SvgPage>
}

function ComparePage({ n }) {
  return <SvgPage label="איפה יש יותר?">
    <Head n={n} title="איפה יש יותר?" instruction="מקיפים את המסגרת שיש בה יותר. יש אותו מספר? מסמנים = בעיגול" />
    {COMPARE.map(([e, a, b], i) => { const y = 130 + i * 114; return <g key={i}>
      {[[a, 335], [b, 30]].map(([k, x]) => <g key={x}>
        <rect x={x} y={y} width="235" height="98" rx="14" {...line} strokeWidth="2" />
        {Array.from({ length: k }, (_, j) => <text key={j} x={x + 205 - (j % 5) * 44} y={y + 40 + Math.floor(j / 5) * 43} fontSize="30" textAnchor="middle">{e}</text>)}
      </g>)}
      <circle cx="300" cy={y + 49} r="22" {...line} strokeWidth="2" />
    </g> })}
  </SvgPage>
}

function CutLinesPage({ n }) {
  return <SvgPage label="גוזרים לאורך הקו">
    <Head n={n} title="✂️ גוזרים לאורך הקו" instruction="מתחילים מהמספריים וגוזרים עד הציור, ליד מבוגר" />
    {[['straight', '🐶'], ['straight', '🐱'], ['waves', '🐰'], ['zigzag', '🐸'], ['steps', '🐵']].map(([kind, e], i) => { const y = 195 + i * 132; return <g key={i} textAnchor="middle">
      <path transform="scale(3)" d={linePath(kind, y / 3)} fill="none" stroke={INK} strokeWidth="1" strokeDasharray="4 2.5" />
      <text x="40" y={y + 12} fontSize="32">✂️</text><text x="553" y={y + 16} fontSize="46">{e}</text>
    </g> })}
  </SvgPage>
}

const storyCards = (seed, n) => rngFor(seed, n).shuffle(STORIES.flatMap(([, cards]) => cards))
function StoryPage({ n, seed }) {
  return <SvgPage label="גוזרים ומסדרים">
    <Head n={n} title="✂️ גוזרים ומסדרים סיפור" instruction="גוזרים את התמונות שלמטה ומדביקים לפי הסדר. מתחילים מימין" />
    {STORIES.map(([t], r) => <g key={t} fontFamily={FONT} textAnchor="middle">
      <text x={W / 2} y={145 + r * 180} fontSize="20" fontWeight="800">{t}</text>
      {[0, 1, 2, 3].map(i => <g key={i}><rect x={445 - i * 135} y={158 + r * 180} width="122" height="122" rx="10" {...line} strokeWidth="2" /><text x={506 - i * 135} y={232 + r * 180} fontSize="34" fill="#bbb">{i + 1}</text></g>)}
    </g>)}
    <path d="M15 500 H585" stroke={INK} strokeWidth="2" strokeDasharray="10 6" /><text x="35" y="507" fontSize="22" textAnchor="middle">✂️</text>
    {storyCards(seed, n).map((e, i) => { const x = 442.5 - (i % 4) * 135, y = 530 + Math.floor(i / 4) * 135; return <g key={e}>
      <rect x={x} y={y} width="117" height="117" fill="white" stroke={INK} strokeWidth="2" strokeDasharray="7 5" /><text x={x + 58.5} y={y + 82} fontSize="66" textAnchor="middle">{e}</text>
    </g> })}
  </SvgPage>
}

function AlonePage({ n }) {
  return <SvgPage label="מה אני עושה לבד">
    <Head n={n} title="מה אני עושה לבד?" instruction="צובעים כוכב כשמצליחים. עוד לא? מנסים שוב מחר" />
    {ALONE.map(([e, t], i) => { const y = 180 + i * 82; return <g key={t} fontFamily={FONT}>
      <text x="535" y={y + 14} fontSize="46" textAnchor="middle">{e}</text>
      <text x="485" y={y + 8} fontSize="23" fontWeight="700" direction="rtl">{t}</text>
      <Shape kind="star" x={65} y={y} s={52} />
      {i < ALONE.length - 1 && <path d={`M30 ${y + 41} H570`} stroke="#ddd" strokeDasharray="5 6" />}
    </g> })}
  </SvgPage>
}

export default function FirstGradeReadiness({ seed }) {
  const lines = createActivity({ type: 'tracing', age: '5-6', difficulty: 'easy', theme: 'nature', seed: 8101 })
  const curves = createActivity({ type: 'tracing', age: '5-6', difficulty: 'medium', theme: 'animals', seed: 8202 })
  const pattern = createActivity({ type: 'pattern', age: '5-6', difficulty: 'easy', theme: 'shapes', seed: 8303 })
  return <>
    <Cover emoji="🎒✏️✂️" title="חבילת מוכנות לכיתה א׳" subtitle="24 עמודים: אותיות, צלילים, ספירה, קווים, גזירה והקשבה" pages={PAGES}
      note="מתחילים מדף ההורים. דף אחד ביום מספיק, ואין חובה ללכת לפי הסדר." />
    <ParentsPage n={2} />
    <NamePage n={3} />
    <TracePage n={4} title="אותיות א–ח" instruction="עוברים בעיפרון על האותיות, מימין לשמאל" rows={[...'אבגדהוזח']} />
    <TracePage n={5} title="אותיות ט–ע" instruction="עוברים בעיפרון על האותיות, מימין לשמאל" rows={[...'טיכלמנסע']} />
    <TracePage n={6} title="אותיות פ–ת" instruction="עוברים בעיפרון על האותיות, מימין לשמאל" rows={[...'פצקרשת']} />
    <FindLetter n={7} />
    <FirstSoundPage n={8} seed={seed} />
    <MatchPage n={9} seed={seed} title="אות ותמונה" instruction="מותחים קו מכל אות לתמונה שמתחילה בה" pairs={LETTER_PICS.map(([l, e]) => [{ text: l }, { emoji: e }])} />
    <MatchPage n={10} seed={seed} title="מה מתחרז?" instruction="אומרים בקול את שמות התמונות, ומותחים קו בין שתיים שמתחרזות" pairs={RHYMES.map(([[a], [b]]) => [{ emoji: a }, { emoji: b }])} />
    <ScenePage n={11} />
    <ShapesPage n={12} />
    <TracePage n={13} title="מספרים 1–10" instruction="עוברים בעיפרון על המספרים" rows={Array.from({ length: 10 }, (_, i) => String(i + 1))} />
    <CountPage n={14} />
    <ComparePage n={15} />
    <MotorPage n={16} activity={pattern} />
    <MotorPage n={17} activity={lines} />
    <MotorPage n={18} activity={curves} />
    <MotorPage n={19} activity={readyMaze(1, 3)} />
    <CutLinesPage n={20} />
    <StoryPage n={21} seed={seed} />
    <AlonePage n={22} />
    <AnswerKey n={23} sections={[
      { title: 'עמוד 7 — כמה פעמים מופיעה האות', answers: FIND_ROWS.map(([t, row]) => `${t} — ${[...row].filter(c => c === t).length}`) },
      { title: 'עמוד 8 — אותו צליל', answers: FIRST_SOUND.map(([[, w], [[, right]]]) => `${w} — ${right}`) },
      { title: 'עמוד 9 — אות ותמונה', answers: LETTER_PICS.map(([l, , w]) => `${l} — ${w}`) },
      { title: 'עמוד 10 — מה מתחרז', answers: RHYMES.map(([[, a], [, b]]) => `${a} — ${b}`) },
      { title: 'עמוד 14 — סופרים (שורה אחר שורה, מימין לשמאל)', answers: COUNT.map(([, k]) => String(k)) },
      { title: 'עמוד 15 — איפה יש יותר', answers: COMPARE.map(compareAnswer) },
      { title: 'עמוד 16 — הדפוס (מימין לשמאל)', answers: pattern.rows.map(r => r.cells.filter(c => c.blank).map(c => SHAPE_HE[c.item] || c.item).join(', ')) },
      { title: 'עמוד 21 — מסדרים סיפור', answers: STORIES.map(([t, cards]) => `${t}: ${cards.join(' ')}`) },
    ]} />
    <Certificate booklet="חבילת המוכנות לכיתה א׳" done="הכרתי אותיות וצלילים, ספרתי עד 10, הקשבתי, ציירתי קווים וגזרתי." cheer="בהצלחה בכיתה א׳!" />
  </>
}
