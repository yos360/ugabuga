import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import PesachIcon, { Body as PesachBody } from '../../components/pesach/PesachIcon'
import { Sheet, T, Choice } from '../../components/printables/PrintableShell'
import { PESACH_H } from '../../holidays/pesach'
import { wrapLines } from '../../data/hanukkahLighting'
import { PATH, LEVELS, TIPS, FAQ, CARD, cardLines } from '../../data/pesachAfikoman'

// /holidays/pesach/afikoman: an afikoman hunt in three age levels — clue cards on screen and printed on A4 to cut
// out, with an adults' page saying where each card is hidden. The kindergarten cards are drawings of places at home.

const S = { stroke: '#111', strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
// Places at home in a 100×100 box (kindergarten cards).
function PlaceBody({ id }) {
  if (id === 'couch') return <g>
    <rect x="10" y="40" width="80" height="30" rx="8" fill="#60a5fa" {...S} />
    <rect x="4" y="50" width="14" height="30" rx="6" fill="#3b82f6" {...S} /><rect x="82" y="50" width="14" height="30" rx="6" fill="#3b82f6" {...S} />
    <rect x="16" y="62" width="68" height="18" rx="5" fill="#93c5fd" {...S} />
    <rect x="58" y="44" width="20" height="16" rx="5" fill="#fde047" {...S} strokeWidth={2} />
    <path d="M14 80 V88 M86 80 V88" {...S} strokeWidth={3} />
  </g>
  if (id === 'fridge') return <g>
    <rect x="26" y="6" width="48" height="88" rx="6" fill="#e5e7eb" {...S} />
    <path d="M26 38 H74" {...S} /><path d="M66 18 V30 M66 48 V64" {...S} strokeWidth={3.5} />
    <circle cx="38" cy="20" r="4" fill="#f87171" {...S} strokeWidth={1.5} /><rect x="34" y="50" width="12" height="9" fill="#fde047" {...S} strokeWidth={1.5} />
  </g>
  if (id === 'bed') return <g>
    <rect x="6" y="30" width="12" height="56" rx="3" fill="#b45309" {...S} />
    <rect x="18" y="56" width="76" height="20" rx="4" fill="#f9a8d4" {...S} />
    <rect x="22" y="44" width="24" height="14" rx="6" fill="#fff" {...S} strokeWidth={2} />
    <path d="M44 56 C 60 48 80 50 94 56" fill="#f472b6" {...S} strokeWidth={2} />
    <path d="M90 76 V86" {...S} strokeWidth={3} />
  </g>
  if (id === 'shoe') return <g>
    <path d="M10 70 C 10 52 22 40 34 40 L44 40 C 48 52 60 58 76 60 C 88 62 94 68 94 78 L10 78 Z" fill="#f97316" {...S} />
    <rect x="8" y="76" width="88" height="9" rx="3" fill="#fff" {...S} />
    <path d="M38 48 L50 46 M42 54 L54 52 M48 60 L58 58" {...S} strokeWidth={2} />
  </g>
  if (id === 'books') return <g>
    <rect x="8" y="88" width="84" height="6" fill="#92400e" {...S} />
    <rect x="12" y="30" width="14" height="58" fill="#ef4444" {...S} /><rect x="26" y="40" width="12" height="48" fill="#22c55e" {...S} />
    <rect x="38" y="24" width="16" height="64" fill="#3b82f6" {...S} /><rect x="54" y="36" width="12" height="52" fill="#eab308" {...S} />
    <path d="M68 88 L72 40 L84 42 L80 88 Z" fill="#a855f7" {...S} />
  </g>
  return <g>
    <path d="M30 60 H70 L64 92 H36 Z" fill="#c2410c" {...S} />
    <rect x="26" y="54" width="48" height="8" rx="2" fill="#ea580c" {...S} />
    <path d="M50 54 V24" {...S} strokeWidth={3} stroke="#166534" />
    <path d="M50 40 C 34 40 26 30 28 20 C 40 20 50 28 50 40 Z M50 32 C 62 32 72 24 72 12 C 60 12 50 20 50 32 Z" fill="#4ade80" {...S} strokeWidth={2} />
  </g>
}
const Place = ({ id, size }) => <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><PlaceBody id={id} /></svg>

// One printed page of cut-out cards: 6 picture cards (gan) or 8 text cards, two per row.
function CardsSheet({ level }) {
  const rows = level.cards / 2, h = 250 / rows
  return <Sheet label={`רמזים לחיפוש אפיקומן — ${level.name}`}>
    <T x="100" y="12" size="6.5" weight="800" fill="#92400e">חיפוש אפיקומן · {level.name} · לגזור לאורך הקווים</T>
    {level.clues.map((c, i) => {
      const col = i % 2, row = Math.floor(i / 2), x = col ? 6 : 103, y = 17 + row * h, w = 91
      const lines = cardLines(level, c.text), f = c.pic ? CARD.gan : CARD.text
      return <g key={i}>
        <rect x={x} y={y} width={w} height={h - 3} rx="4" fill="#fff" stroke="#555" strokeWidth="0.5" strokeDasharray="2 1.5" />
        <circle cx={x + w - 9} cy={y + 9} r="6" fill="#92400e" /><T x={x + w - 9} y={y + 11.2} size="6" weight="800" fill="#fff">{i + 1}</T>
        <g transform={`translate(${x + 3} ${y + 2}) scale(0.11)`}><PesachBody id="afikoman" /></g>
        {c.pic ? <>
          <g transform={`translate(${x + w / 2 - 22} ${y + 6}) scale(0.44)`}><PlaceBody id={c.pic} /></g>
          {lines.map((l, j) => <T key={j} x={x + w / 2} y={y + 58 + j * f.gap} size={f.size} weight="700">{l}</T>)}
        </> : lines.map((l, j) => <T key={j} x={x + w - 6} y={y + 24 + j * f.gap} size={f.size} weight="600" anchor="start">{l}</T>)}
        {i === level.clues.length - 1 && <T x={x + w / 2} y={y + h - 7} size="4" weight="800" fill="#92400e">הרמז האחרון!</T>}
      </g>
    })}
  </Sheet>
}

// The adults' page: where each card goes.
function KeySheet({ level }) {
  const rows = level.clues.reduce((out, c, i) => {
    const last = i === level.clues.length - 1
    const lines = wrapLines(`כרטיס ${i + 1} מוביל אל: ${c.place}. ${last ? 'שם מחביאים את האפיקומן ואת הפרס!' : `שם מחביאים את כרטיס ${i + 2}.`}`, 72)
    const prev = out[out.length - 1]
    return [...out, { lines, top: prev ? prev.top + prev.lines.length * 6 + 4 : 52 }]
  }, [])
  return <Sheet label={`איפה מחביאים — ${level.name}`}>
    <rect x="5" y="5" width="190" height="260" rx="7" fill="none" stroke="#92400e" strokeWidth="0.8" />
    <T x="100" y="20" size="9" weight="800" fill="#92400e">חיפוש אפיקומן — דף למבוגר</T>
    <T x="100" y="29" size="5" weight="700" fill="#1d4ed8">{`${level.name} · ${level.age} · ${level.clues.length} כרטיסים`}</T>
    <T x="190" y="40" size="4.2" anchor="start">כרטיס 1 נותנים לילדים ביד. כל כרטיס אחר מחביאים במקום שהכרטיס הקודם מוביל אליו.</T>
    {rows.map(({ lines, top }, i) => <g key={i}>{lines.map((l, j) => <T key={j} x="188" y={top + j * 6} size="4.4" anchor="start" weight={j ? 400 : 600}>{l}</T>)}</g>)}
    <T x="100" y="255" size="4" fill="#555">עוגה בוגה · ugabuga.co.il/holidays/pesach/afikoman</T>
  </Sheet>
}

export default function PesachAfikoman() {
  const [id, setId] = useState('young'), [print, setPrint] = useState(false), [open, setOpen] = useState(false)
  const level = LEVELS.find(l => l.id === id)
  return <HolidayShell h={PESACH_H} crumb="חיפוש אפיקומן">
    <SEO title="חיפוש אפיקומן — רמזים להדפסה לפי גיל, לגן ולבית הספר" description="חיפוש אפיקומן לליל הסדר עם כרטיסי רמזים להדפסה בחינם: כרטיסי תמונה לגן, רמזים בחרוזים לכיתות א׳–ג׳ וחידות לכיתות ד׳–ו׳, עם דף למבוגר שמסביר איפה מחביאים כל כרטיס." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🫓 חיפוש אפיקומן</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">מסלול רמזים מוכן לליל הסדר: כל כרטיס מוביל למקום בבית, ושם מחכה הכרטיס הבא, עד שמוצאים את האפיקומן. בוחרים גיל, מדפיסים, גוזרים ומחביאים.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת גיל" value={id} onChange={v => { setId(v); setOpen(false) }} options={LEVELS.map(l => [l.id, `${l.name} (${l.age})`])} />
      <p className="mt-3 text-center">{level.how}</p>
    </div>

    <div className="mb-6 text-center">
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-amber-700 px-6 text-xl font-bold text-white">🖨️ הדפסת כרטיסי הרמזים ודף למבוגר</button>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">2 דפי A4 · {level.clues.length} כרטיסים לגזירה · חינם, בלי הרשמה</p>
    </div>

    <h2 className="mb-3 text-2xl font-bold">🧩 הרמזים — {level.name}</h2>
    <ol className="mb-6 grid list-none gap-3 p-0 sm:grid-cols-2">
      {level.clues.map((c, i) => <li key={i} className="rounded-2xl border-2 border-dashed border-[var(--border)] bg-white p-4">
        <div className="mb-2 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-800 font-bold text-white">{i + 1}</span>{i === level.clues.length - 1 && <span className="font-bold text-amber-800">🎉 הרמז האחרון</span>}</div>
        {c.pic && <div className="mb-2 flex justify-center"><Place id={c.pic} size={96} /></div>}
        <p className="whitespace-pre-line text-lg leading-relaxed">{c.text}</p>
      </li>)}
    </ol>

    <div className="mb-10 rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] p-4">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="min-h-[44px] w-full text-right text-lg font-bold">🔑 איפה מחביאים כל כרטיס (למבוגר) {open ? '▲' : '▼'}</button>
      {open && <ol className="mt-2 list-decimal space-y-1 pr-6">
        {level.clues.map((c, i) => <li key={i}>כרטיס {i + 1} מוביל אל: <b>{c.place}</b>{i < level.clues.length - 1 ? ` — שם מחביאים את כרטיס ${i + 2}` : ' — שם מחביאים את האפיקומן ואת הפרס!'}</li>)}
      </ol>}
    </div>

    <section className="mb-10">
      <h2 className="mb-3 text-2xl font-bold">💡 איך מכינים חיפוש אפיקומן</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {TIPS.map(([e, t, d]) => <div key={t} className="rounded-2xl border-2 border-[var(--border)] bg-amber-50 p-4"><h3 className="mb-1 text-lg font-bold">{e} {t}</h3><p>{d}</p></div>)}
      </div>
    </section>

    {print && <PrintPreview title={`חיפוש אפיקומן — ${level.name}`} onClose={() => setPrint(false)}>
      <article className="buga-a4"><div className="print-art"><CardsSheet level={level} /></div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
      <article className="buga-a4"><div className="print-art"><KeySheet level={level} /></div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
    </PrintPreview>}

    <p className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-lg"><PesachIcon id="afikoman" size={36} title="" /> עוד לפסח: <Link className="font-bold underline" to="/holidays/pesach/seder">ליל הסדר לילדים</Link> · <Link className="font-bold underline" to="/holidays/pesach/match-game">מצא את הזהה</Link> · <Link className="font-bold underline" to="/holidays/pesach/math">חשבון של פסח</Link> · <Link className="font-bold underline" to="/holidays/pesach/word-search">תפזורת</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'חיפוש האפיקומן הוא אחד הרגעים שילדים הכי מחכים להם בליל הסדר. ב"יחץ" שוברים את המצה האמצעית, ואת החצי הגדול מחביאים. אחרי הארוחה, לפני "צפון", הילדים יוצאים לחפש, ומי שמוצא מקבל פרס. מסלול של רמזים הופך את החיפוש למשחק של כמה דקות, ושומר על הילדים ערים ושמחים עד סוף הסדר.',
      'בדף שלוש רמות. לגן יש 6 כרטיסים עם ציור גדול של מקום בבית: ספה, מקרר, מיטה, נעליים, מדף ספרים ועציץ, כך שגם ילדים שעוד לא קוראים יודעים לאן לרוץ. לכיתות א׳–ג׳ יש 8 רמזים בחרוזים, ולכיתות ד׳–ו׳ יש 8 חידות: מילה הפוכה, שאלה על "מה נשתנה", המכה השמינית, בדיקת חמץ, הדלת שפותחים לאליהו וגימטריה של המילה פסח.',
      'מדפיסים את כרטיסי הרמזים ואת דף המבוגר, גוזרים לאורך הקו המקווקו ומחביאים בסדר הפוך: מתחילים מהאפיקומן והולכים אחורה. אם יש ילדים בכמה גילים, אפשר להדפיס שתי רמות ולהחביא שני מסלולים שנגמרים באותו מקום.',
    ]} faq={FAQ} related={[{ label: 'ליל הסדר לילדים', href: '/holidays/pesach/seder' }, { label: 'חידון פסח', href: '/holidays/pesach/quiz' }, { label: 'חפש את המטמון מוכן', href: '/treasure-hunt/ready' }, { label: 'מחולל חפש את המטמון', href: '/tools/scavenger-hunt-maker' }, { label: 'פסח לילדים', href: '/holidays/pesach' }]} /></div>
  </HolidayShell>
}
