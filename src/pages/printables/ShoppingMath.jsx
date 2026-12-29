import { useMemo, useState } from 'react'
import PrintableShell, { Sheet, T, Choice } from '../../components/printables/PrintableShell'
import QuickAnswer from '../../components/ui/QuickAnswer'
import { PRODUCE_ART } from '../../components/winterproduce/WinterProduceArt'
import { LEVELS, MONEY_FAQ, shoppingSet, lineTotal, lineText, shekels, sum } from '../../data/shoppingMath'

// /printables/money-worksheets: "going shopping" for grades 1-3. Four worksheets with an answer key,
// and a classroom shop kit (play coins and notes, price tags, shopping list, receipt). All art is original.
const PATH = '/printables/money-worksheets'
const INK = '#1f2937', SOFT = '#94a3b8'

// ---- art ----
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
const STATIONERY = {
  pencil: <g {...line}><path d="M20 66 66 20 80 34 34 80Z" fill="#fbbf24" /><path d="M20 66 14 86 34 80Z" fill="#fde68a" /><path d="M66 20 74 12Q80 8 86 14T88 26L80 34Z" fill="#f9a8d4" /></g>,
  eraser: <g {...line}><path d="M12 58 52 24 88 44 48 78Z" fill="#f9a8d4" /><path d="M12 58V70L48 90V78Z" fill="#ec4899" /><path d="M48 78 88 44V56L48 90Z" fill="#60a5fa" /></g>,
  ruler: <g {...line}><rect x="8" y="36" width="84" height="28" rx="3" fill="#a7f3d0" />{[18, 28, 38, 48, 58, 68, 78].map((x, i) => <path key={x} d={`M${x} 36V${i % 2 ? 44 : 50}`} />)}</g>,
  notebook: <g {...line}><rect x="20" y="10" width="62" height="80" rx="5" fill="#60a5fa" /><rect x="34" y="24" width="38" height="20" rx="3" fill="#fff" /><path d="M14 24H26M14 40H26M14 56H26M14 72H26" /></g>,
  glue: <g {...line}><rect x="32" y="38" width="36" height="52" rx="5" fill="#fef08a" /><rect x="32" y="54" width="36" height="18" fill="#fb923c" /><path d="M38 38V28H62V38Z" fill="#fff" /><rect x="34" y="12" width="32" height="16" rx="4" fill="#ef4444" /></g>,
  case: <g {...line}><rect x="8" y="30" width="84" height="44" rx="14" fill="#c4b5fd" /><path d="M16 44H84" strokeDasharray="4 5" /><path d="M72 44v12" /><circle cx="72" cy="60" r="4" fill="#fff" /></g>,
  ball: <g {...line}><circle cx="50" cy="50" r="38" fill="#fca5a5" /><path d="M50 12Q26 50 50 88M50 12Q74 50 50 88M12 50H88" fill="none" /></g>,
  book: <g {...line}><path d="M50 24Q32 12 10 18V78Q32 72 50 84Q68 72 90 78V18Q68 12 50 24Z" fill="#fff" /><path d="M50 24V84M20 34Q32 32 42 38M20 48Q32 46 42 52M58 38Q68 32 80 34M58 52Q68 46 80 48" fill="none" /></g>,
}
export function Item({ id, x, y, size }) {
  const Produce = PRODUCE_ART[id]
  return <g transform={`translate(${x} ${y}) scale(${size / 100})`}>{Produce ? <Produce /> : STATIONERY[id]}</g>
}

const COINS = { 0.1: { r: 11, fill: '#fcd34d', text: '10', sub: 'אגורות' }, 0.5: { r: 13, fill: '#fcd34d', text: '½', sub: 'שקל' }, 1: { r: 9, fill: '#e5e7eb' }, 2: { r: 10.8, fill: '#e5e7eb' }, 5: { r: 12, fill: '#e5e7eb' }, 10: { r: 11.5, fill: '#fcd34d', ring: true } }
const NOTES = { 20: '#fca5a5', 50: '#86efac', 100: '#fdba74', 200: '#93c5fd' }

function Coin({ v, x, y, k = 1 }) {
  const c = COINS[v], r = c.r
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={r} fill={c.ring ? '#e5e7eb' : c.fill} stroke={INK} strokeWidth="0.6" />
    <circle r={r - (c.ring ? 3 : 1.2)} fill={c.fill} stroke={INK} strokeWidth="0.3" />
    <T x={0} y={c.sub ? 1.5 : 1.6} size={c.sub ? 8 : 9} weight={900} direction="ltr">{c.text || v}</T>
    <T x={0} y={c.sub ? 6 : 5.2} size={c.sub ? 3.6 : 3.2} weight={700}>{c.sub || (v === 1 ? 'שקל' : 'שקלים')}</T>
  </g>
}

// A play banknote with a cake on it: marked as play money and nothing like the real design.
function Note({ v, x, y, w = 80 }) {
  return <g transform={`translate(${x} ${y}) scale(${w / 80})`}>
    <rect width="80" height="42" rx="2.5" fill={NOTES[v]} stroke={INK} strokeWidth="0.6" />
    <rect x="3" y="3" width="74" height="36" rx="2" fill="none" stroke={INK} strokeWidth="0.4" strokeDasharray="1.5 1.5" />
    <circle cx="22" cy="21" r="13" fill="#fff" stroke={INK} strokeWidth="0.5" />
    <g stroke={INK} strokeWidth="0.6" strokeLinejoin="round"><rect x="13.5" y="20" width="17" height="8" rx="1" fill="#fde68a" /><path d="M13.5 20q2.1 4 4.2 0q2.1 4 4.3 0q2.1 4 4.2 0q2.1 4 4.3 0V17.500H13.500Z" fill="#f9a8d4" /><path d="M22 17.500V12.5" /><circle cx="22" cy="11.2" r="1.2" fill="#f59e0b" /></g>
    <T x={56} y={25} size={17} weight={900} direction="ltr">{v}</T>
    <T x={56} y={32} size={5} weight={700}>שקלים</T>
    <T x={56} y={9.5} size={4} weight={700}>כסף משחק</T>
  </g>
}

function PriceTag({ x, y, price, w = 22 }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0H${w - 4}L${w} 5 ${w - 4} 10H0Z`} fill="#fef08a" stroke={INK} strokeWidth="0.5" />
    <circle cx={w - 3.5} cy="5" r="0.9" fill="#fff" stroke={INK} strokeWidth="0.4" />
    <T x={(w - 5) / 2} y={7.2} size={6} weight={800}>{price} ₪</T>
  </g>
}

// Coins and notes in a row, right to left, starting at `right`.
export function Money({ list, right, y }) {
  const width = v => (NOTES[v] ? 40 : COINS[v].r * 1.5)
  return list.map((v, i) => {
    const edge = right - list.slice(0, i).reduce((s, u) => s + width(u) + 2.5, 0)
    return NOTES[v] ? <Note key={i} v={v} x={edge - 40} y={y - 10.5} w={40} /> : <Coin key={i} v={v} x={edge - width(v) / 2} y={y} k={0.75} />
  })
}

export const Blank = ({ x, y, w }) => <path d={`M${x} ${y}h${w}`} stroke={INK} strokeWidth="0.5" />
export const Rule = ({ y }) => <path d={`M12 ${y}H188`} stroke={SOFT} strokeWidth="0.3" strokeDasharray="2 2" />

function Head({ level, title, text }) {
  return <>
    <T x={188} y={12} size={5} anchor="start">שם: ____________________</T>
    <T x={12} y={12} size={5} anchor="end" fill="#475569">{LEVELS[level].label}</T>
    <T x={100} y={25} size={11} weight={900}>{title}</T>
    <T x={100} y={34} size={5.6}>{text}</T>
  </>
}

// ---- worksheets ----
const ROW = i => 58 + i * 36

function WalletSheet({ set }) {
  return <Sheet label="דף עבודה: כמה כסף יש בארנק">
    <Head level={set.level} title="כמה כסף יש בארנק?" text="מתחילים מהסכום הגדול, מחברים וכותבים כמה כסף יש בכל שורה." />
    {set.wallets.map((list, i) => <g key={i}>
      <T x={186} y={ROW(i) + 2} size={6} weight={800}>{i + 1}</T>
      <Money list={list} right={179} y={ROW(i)} />
      <Blank x={12} y={ROW(i) + 3} w={30} />
      {i < 5 && <Rule y={ROW(i) + 18} />}
    </g>)}
  </Sheet>
}

function ListsSheet({ set }) {
  return <Sheet label="דף עבודה: רשימות קניות ותגי מחיר">
    <Head level={set.level} title={LEVELS[set.level].title} text="מוצאים את המחירים על המדף ומחשבים כמה עולה כל רשימת קניות." />
    {set.shop.map((item, i) => {
      const x = 144 - (i % 4) * 44, y = 42 + Math.floor(i / 4) * 47
      return <g key={item.id}>
        <Item id={item.id} x={x + 11} y={y} size={22} />
        <T x={x + 22} y={y + 28} size={5.5} weight={700}>{item.name}</T>
        <PriceTag x={x + 11} y={y + 31} price={item.price} />
      </g>
    })}
    <path d="M12 86.5H188M12 133.5H188" stroke="#92400e" strokeWidth="1.6" strokeLinecap="round" />
    {set.lists.map((lines, i) => {
      const x = i % 2 ? 12 : 103, y = 140 + Math.floor(i / 2) * 63
      return <g key={i} transform={`translate(${x} ${y})`}>
        <rect width="85" height="58" rx="3" fill="#fff" stroke={INK} strokeWidth="0.6" />
        <T x={81} y={9} size={6} weight={800} anchor="start">רשימה {i + 1}</T>
        {lines.map((l, k) => <T key={l.item.id} x={79} y={18 + k * 8} size={5.8} anchor="start">• {lineText(l)}</T>)}
        <T x={81} y={45} size={5} anchor="start" fill="#475569">תרגיל:</T><Blank x={5} y={46} w={60} />
        <T x={81} y={54} size={5} weight={800} anchor="start">סך הכול:</T><Blank x={28} y={55} w={32} /><T x={24} y={54} size={5}>₪</T>
      </g>
    })}
  </Sheet>
}

function ChangeSheet({ set }) {
  return <Sheet label="דף עבודה: כמה עודף מקבלים">
    <Head level={set.level} title="כמה עודף מקבלים?" text="סופרים קדימה מהמחיר עד הסכום ששילמנו." />
    {set.change.map((row, i) => <g key={i}>
      <T x={186} y={ROW(i) + 2} size={6} weight={800}>{i + 1}</T>
      <Item id={row.item.id} x={157} y={ROW(i) - 12} size={22} />
      <T x={130} y={ROW(i) - 2} size={5.8} weight={700}>{lineText(row)}</T>
      <T x={130} y={ROW(i) + 6} size={5.5}>{row.item.price} ₪{row.n > 1 ? ' ליחידה' : ''}</T>
      <T x={85} y={ROW(i) - 12} size={4.5} fill="#475569">שילמנו</T>
      {NOTES[row.paid] ? <Note v={row.paid} x={66} y={ROW(i) - 9} w={38} /> : <Coin v={row.paid} x={85} y={ROW(i)} k={0.85} />}
      <T x={32} y={ROW(i) - 7} size={4.5} fill="#475569">העודף</T>
      <Blank x={20} y={ROW(i) + 5} w={26} /><T x={15} y={ROW(i) + 4} size={5}>₪</T>
      {i < 5 && <Rule y={ROW(i) + 18} />}
    </g>)}
  </Sheet>
}

function EnoughSheet({ set }) {
  return <Sheet label="דף עבודה: האם הכסף מספיק">
    <Head level={set.level} title="הכסף מספיק?" text="מחשבים כמה עולה הקנייה, מקיפים כן או לא, וכותבים כמה כסף נשאר או חסר." />
    {set.enough.map((row, i) => <g key={i}>
      <T x={186} y={ROW(i) - 5} size={6} weight={800}>{i + 1}</T>
      <T x={179} y={ROW(i) - 5} size={5.8} weight={800} anchor="start">יש לנו {row.have} ₪</T>
      <T x={179} y={ROW(i) + 4} size={5.6} anchor="start">רוצים לקנות: {row.lines.map(l => `${lineText(l)} (${l.item.price} ₪${l.n > 1 ? ' ליחידה' : ''})`).join(' + ')}</T>
      <T x={179} y={ROW(i) + 13} size={5.2} anchor="start" fill="#475569">תרגיל:</T><Blank x={108} y={ROW(i) + 14} w={54} />
      <T x={94} y={ROW(i) + 13} size={6} weight={800}>כן</T><T x={80} y={ROW(i) + 13} size={6} weight={800}>לא</T>
      <T x={68} y={ROW(i) + 13} size={5.2} anchor="start" fill="#475569">נשאר / חסר:</T><Blank x={18} y={ROW(i) + 14} w={20} /><T x={14} y={ROW(i) + 13} size={5}>₪</T>
      {i < 5 && <Rule y={ROW(i) + 20} />}
    </g>)}
  </Sheet>
}

function AnswerSheet({ set }) {
  const blocks = [
    ['כמה כסף יש בארנק?', set.wallets.map(w => shekels(sum(w)))],
    ['רשימות הקניות', set.lists.map(l => `${lineTotal(l)} ₪`)],
    ['כמה עודף מקבלים?', set.change.map(c => `${c.change} ₪`)],
    ['הכסף מספיק?', set.enough.map(e => `${e.ok ? 'כן, נשאר' : 'לא, חסר'} ${e.gap} ₪`)],
  ]
  return <Sheet label="דף תשובות">
    <T x={100} y={22} size={11} weight={900}>דף תשובות</T>
    <T x={100} y={31} size={5.6}>יוצאים לקניות, {LEVELS[set.level].label}</T>
    {blocks.map(([title, answers], b) => {
      const x = b % 2 ? 12 : 103, y = 42 + Math.floor(b / 2) * 100
      return <g key={title} transform={`translate(${x} ${y})`}>
        <rect width="85" height="92" rx="3" fill="#f8fafc" stroke={INK} strokeWidth="0.5" />
        <T x={42.5} y={12} size={6.5} weight={800}>{title}</T>
        {answers.map((a, i) => <T key={i} x={78} y={26 + i * 11} size={6} anchor="start">{i + 1}. {a}</T>)}
      </g>
    })}
  </Sheet>
}

// ---- classroom shop kit ----
const KitHead = ({ title, text }) => <><T x={100} y={16} size={9} weight={900}>{title}</T><T x={100} y={25} size={5}>{text}</T></>
const COIN_ROWS = [[10, 6], [5, 6], [2, 7], [1, 8], [1, 8], [0.5, 6], [0.1, 7]]

function CoinsKit() {
  return <Sheet label="מטבעות משחק לגזירה">
    <KitHead title="מטבעות משחק" text="גוזרים לאורך הקו. כדאי להדביק על קרטון דק לפני הגזירה." />
    {COIN_ROWS.map(([v, n], i) => Array.from({ length: n }, (_, k) => <Coin key={`${i}-${k}`} v={v} x={12 + (176 / n) * (k + 0.5)} y={45 + i * 33} />))}
  </Sheet>
}
function NotesKit({ values }) {
  return <Sheet label={`שטרות משחק של ${values.join(' ו־')} שקלים`}>
    <KitHead title={`שטרות משחק: ${values.join(' ו־')} ₪`} text="גוזרים לאורך המסגרת." />
    {Array.from({ length: 10 }, (_, i) => <Note key={i} v={values[i < 6 ? 0 : 1]} x={i % 2 ? 16 : 104} y={32 + Math.floor(i / 2) * 47} />)}
  </Sheet>
}
function TagsKit({ set }) {
  return <Sheet label="תגי מחיר לגזירה">
    <KitHead title="תגי מחיר לחנות" text="גוזרים, כותבים מחיר בעיגול ומניחים ליד המוצר. בתגים הריקים מציירים מוצר משלכם." />
    {Array.from({ length: 12 }, (_, i) => {
      const item = set.shop[i], x = 130 - (i % 3) * 59, y = 32 + Math.floor(i / 3) * 58
      return <g key={i} transform={`translate(${x} ${y})`}>
        <rect width="56" height="54" rx="4" fill="#fff" stroke={INK} strokeWidth="0.5" strokeDasharray="2 1.5" />
        {item && <><Item id={item.id} x={30} y={5} size={22} /><T x={41} y={34} size={5.5} weight={800}>{item.name}</T></>}
        <circle cx="16" cy="20" r="12.5" fill="#fef9c3" stroke={INK} strokeWidth="0.5" /><T x={16} y={29.5} size={5}>₪</T>
        <T x={52} y={47} size={4.5} anchor="start" fill="#475569">שם:</T><Blank x={6} y={48} w={36} />
      </g>
    })}
  </Sheet>
}
function PapersKit() {
  return <Sheet label="רשימת קניות וקבלה לגזירה">
    <path d="M100 6V264M6 135H194" stroke={SOFT} strokeWidth="0.4" strokeDasharray="2 2" />
    {[0, 1].map(row => <g key={row} transform={`translate(0 ${row * 133})`}>
      <T x={148} y={20} size={8} weight={900}>רשימת קניות</T>
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i}><rect x="181" y={31 + i * 14} width="5" height="5" fill="#fff" stroke={INK} strokeWidth="0.4" /><Blank x={110} y={36 + i * 14} w={67} /></g>)}
      <T x={186} y={122} size={5} anchor="start">יש לי בארנק:</T><Blank x={120} y={123} w={32} /><T x={115} y={122} size={5}>₪</T>
      <T x={52} y={20} size={8} weight={900}>קבלה</T>
      <T x={90} y={30} size={4.6} anchor="start" fill="#475569">מוצר</T><T x={24} y={30} size={4.6} fill="#475569">מחיר</T>
      {[0, 1, 2, 3].map(i => <g key={i}><Blank x={42} y={41 + i * 13} w={48} /><Blank x={14} y={41 + i * 13} w={20} /></g>)}
      {['סך הכול', 'שילמו', 'עודף'].map((t, i) => <g key={t}><T x={90} y={95 + i * 13} size={5.4} weight={800} anchor="start">{t}:</T><Blank x={18} y={96 + i * 13} w={38} /><T x={13} y={95 + i * 13} size={5}>₪</T></g>)}
    </g>)}
  </Sheet>
}

const RELATED = [
  { label: 'תרגול כסף ועודף על המסך', href: '/math/grade-2/money' },
  { label: 'חוברת חנויות לכיתה ב׳', href: '/booklets/stores-grade-2' },
  { label: 'מרכזי למידה בחשבון', href: '/classroom/math-centers' },
  { label: 'שאלות מילוליות לפי כיתה', href: '/math/word-problems' },
  { label: 'לומדים על כסף', href: '/learn/money' },
]

export default function ShoppingMath() {
  const [level, setLevel] = useState(2)
  const [what, setWhat] = useState('all')
  const [seed, setSeed] = useState(1) // fixed first set, so the prerendered page matches the browser
  const refresh = () => setSeed(1 + Math.floor(Math.random() * 1e6))

  const pages = useMemo(() => {
    const set = shoppingSet(level, seed)
    const work = [
      { key: 'lists', svg: <ListsSheet set={set} /> }, { key: 'wallet', svg: <WalletSheet set={set} /> },
      { key: 'change', svg: <ChangeSheet set={set} /> }, { key: 'enough', svg: <EnoughSheet set={set} /> },
      { key: 'answers', svg: <AnswerSheet set={set} /> },
    ]
    const kit = [
      { key: 'coins', svg: <CoinsKit /> }, { key: 'notes1', svg: <NotesKit values={[20, 50]} /> }, { key: 'notes2', svg: <NotesKit values={[100, 200]} /> },
      { key: 'tags', svg: <TagsKit set={set} /> }, { key: 'papers', svg: <PapersKit /> },
    ]
    return what === 'work' ? work : what === 'kit' ? kit : [...work, ...kit]
  }, [level, what, seed])

  return <PrintableShell path={PATH} emoji="🛒" h1="חשבון בכסף: יוצאים לקניות" previewAll
    seoTitle="חשבון בכסף לכיתות א׳–ג׳: דפי עבודה בקניות ועודף, וכסף לגזירה"
    description="דפי עבודה בכסף להדפסה לכיתות א׳, ב׳ ו־ג׳: סופרים מטבעות ושטרות, מחשבים רשימת קניות ועודף. עם דף תשובות, כסף משחק לגזירה, תגי מחיר וקבלות לחנות כיתתית."
    sub="דפי עבודה בקניות ובעודף לכיתות א׳–ג׳, וערכה לגזירה לחנות בכיתה או בבית"
    crumbs={[{ label: 'חשבון', href: '/printables?topic=math' }]}
    lead={<QuickAnswer q="איך מתרגלים חשבון בכסף?" a="מתחילים בזיהוי ובספירה של מטבעות, ממשיכים לחיבור מחירים של רשימת קניות, ובסוף מחשבים עודף בספירה קדימה מהמחיר עד הסכום ששולם. כאן יש דף לכל שלב, וכסף משחק לגזירה כדי לתרגל בידיים." updated="2026-12-22"
      rows={[['כיתה א׳', 'מטבעות וקניות עד 20 ₪'], ['כיתה ב׳', 'מטבעות ושטרות עד 100 ₪, עודף מ־20, 50 ו־100 ₪'], ['כיתה ג׳', 'קונים כמה יחידות (כפל), חצי שקל ועודף עד 200 ₪'], ['בערכה', 'מטבעות, שטרות, תגי מחיר, רשימות קניות וקבלות']]} />}
    controls={<>
      <p className="text-center font-bold">כיתה</p>
      <Choice label="כיתה" value={level} onChange={setLevel} options={Object.entries(LEVELS).map(([k, l]) => [Number(k), `${l.label} · ${l.range}`])} />
      <p className="text-center font-bold">מה מדפיסים</p>
      <Choice label="מה מדפיסים" value={what} onChange={setWhat} options={[['all', 'הכול'], ['work', '✏️ דפי עבודה ותשובות'], ['kit', '✂️ ערכת חנות לגזירה']]} />
      {what !== 'kit' && <div className="text-center"><button type="button" onClick={refresh} className="min-h-[44px] wobbly-sm border-2 border-[var(--border)] bg-white px-5 py-2 font-bold">🎲 תרגילים חדשים</button></div>}
    </>}
    pages={pages} copies={false} printTitle={`יוצאים לקניות, ${LEVELS[level].label}`} onRefresh={what === 'kit' ? undefined : refresh}
    paragraphs={[
      'בדף הראשון יש מדף עם שמונה מוצרים ותגי מחיר, וארבע רשימות קניות. הילדים מחפשים כל מוצר על המדף, כותבים תרגיל ומחשבים כמה עולה כל הרשימה. בכיתה א׳ קונים שני מוצרים בחנות הפירות והירקות, בכיתה ב׳ שלושה מוצרים בחנות כלי הכתיבה, ובכיתה ג׳ כבר קונים כמה יחידות מכל מוצר.',
      'בשאר הדפים סופרים את הכסף שבארנק, מחשבים כמה עודף מקבלים, ומחליטים אם הכסף מספיק לקנייה. כשהוא לא מספיק, כותבים כמה חסר. אם חישוב העודף קשה, מניחים על השולחן את כסף המשחק וסופרים יחד מהמחיר ומעלה: קודם עד העשרת הקרובה, ואז בקפיצות של עשר.',
      'ערכת החנות מתאימה למרכז למידה, ליום שיא בחשבון או לאחר צהריים בבית. גוזרים את המטבעות והשטרות, מסדרים על שולחן כמה חפצים מהכיתה, כותבים להם מחיר ומחלקים תפקידים: קונה, מוכר וקופאי. כל קנייה מסתיימת בקבלה שבה כתוב כמה עלתה, כמה שילמו וכמה עודף החזירו.',
    ]} faq={MONEY_FAQ} related={RELATED} />
}
