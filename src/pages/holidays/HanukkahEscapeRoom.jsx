import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HanukkahShell from '../../components/hanukkah/HanukkahShell'
import MiniHanukkiah from '../../components/hanukkah/MiniHanukkiah'
import { Choice } from '../../components/printables/PrintableShell'
import { LockBoxes, Projector, PrintKit } from '../../components/holidays/EscapeRoomKit'
import { ESCAPE_STORY, ESCAPE_TRACKS, trackById, codeOf, WRONG_MESSAGES } from '../../data/hanukkahEscape'

// /holidays/hanukkah/escape-room: a Hanukkah escape room for the class (projector mode with
// teacher controls) or on paper (station cards, a code sheet per group and a fold-over paper lock),
// for kindergarten and for grades 2–4. Every station gives one digit of the lock code.
const PATH = '/holidays/hanukkah/escape-room'
const INK = '#1e3a8a'

// ── Drawings (all original SVG) ─────────────────────────────────────────────
function Donut({ x, y, r = 22 }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill="#f4b45f" stroke="#111" strokeWidth="2.5" />
    <circle cx={x} cy={y - 2} r={r * 0.62} fill="#fde7f3" stroke="#111" strokeWidth="1.5" />
    <circle cx={x} cy={y - 2} r={r * 0.2} fill="#e11d48" stroke="#111" strokeWidth="1.2" />
    {[[-0.35, -0.35], [0.38, -0.2], [-0.2, 0.32], [0.3, 0.3]].map(([dx, dy], i) => <rect key={i} x={x + dx * r - 2} y={y + dy * r - 1} width="4" height="2" rx="1" fill={['#2563eb', '#16a34a', '#f59e0b', '#7c3aed'][i]} />)}
  </g>
}
function SmallDreidel({ x, y, s = 1, letter, tilt = 0, faded }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} opacity={faded ? 0.45 : 1}>
    <rect x="-4" y="-38" width="8" height="14" rx="3" fill="#fbbf24" stroke="#111" strokeWidth="2" />
    <path d="M-18 -24 H18 V6 L0 24 L-18 6 Z" fill="#60a5fa" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
    {letter && <text x="0" y="-1" textAnchor="middle" fontSize="20" fontWeight="800" fill="#111" fontFamily="Heebo, Arial, sans-serif">{letter}</text>}
  </g>
}
function Candle({ x, y, lit = true, h = 34, color = '#93c5fd' }) {
  return <g>
    <rect x={x - 5} y={y - h} width="10" height={h} fill={color} stroke="#111" strokeWidth="2" />
    {lit && <path d={`M${x} ${y - h - 16} C${x + 6} ${y - h - 8} ${x + 5} ${y - h - 3} ${x} ${y - h - 2} C${x - 5} ${y - h - 3} ${x - 6} ${y - h - 8} ${x} ${y - h - 16} Z`} fill="#fb923c" stroke="#111" strokeWidth="1.5" />}
  </g>
}
function Jar({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14 -40 H14 V-32 C26 -26 30 -14 30 0 C30 18 18 26 0 26 C-18 26 -30 18 -30 0 C-30 -14 -26 -26 -14 -32 Z" fill="#fcd34d" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="-17" y="-46" width="34" height="8" rx="3" fill="#b45309" stroke="#111" strokeWidth="2" />
    <path d="M-14 4 C-6 -4 6 -4 14 4" fill="none" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
  </g>
}

// One visual per station, in a 320 × 170 box.
function StationArt({ visual, label }) {
  const v = visual
  let art = null
  if (v.kind === 'hanukkiah') art = <g transform="translate(40 100) scale(1.5)"><MiniHanukkiah x={0} y={0} w={160} lit={v.lit} color /></g>
  if (v.kind === 'plates') {
    art = v.groups.map((n, gi) => {
      const cx = gi === 0 ? 225 : 95
      return <g key={gi}>
        <ellipse cx={cx} cy="105" rx="78" ry="40" fill="#f8fafc" stroke="#111" strokeWidth="3" />
        <ellipse cx={cx} cy="105" rx="58" ry="27" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        {Array.from({ length: n }, (_, i) => <Donut key={i} x={cx + (i - (n - 1) / 2) * 38} y={98 - (i % 2) * 6} r={19} />)}
      </g>
    })
  }
  if (v.kind === 'dreidels') {
    const stay = v.total - v.fallen
    art = <g>
      <rect x="20" y="70" width="280" height="12" rx="4" fill="#d6a46b" stroke="#111" strokeWidth="2.5" />
      <rect x="40" y="82" width="10" height="70" fill="#d6a46b" stroke="#111" strokeWidth="2" />
      <rect x="270" y="82" width="10" height="70" fill="#d6a46b" stroke="#111" strokeWidth="2" />
      {Array.from({ length: stay }, (_, i) => <SmallDreidel key={i} x={70 + i * 60} y={44} s={0.9} />)}
      {Array.from({ length: v.fallen }, (_, i) => <SmallDreidel key={'f' + i} x={115 + i * 85} y={150} s={0.8} tilt={i ? 100 : -80} />)}
      <path d="M10 162 H310" stroke="#111" strokeWidth="2" />
    </g>
  }
  if (v.kind === 'candleNights') {
    art = Array.from({ length: v.nights }, (_, n) => {
      const cx = 265 - n * 105
      return <g key={n}>
        <text x={cx} y="22" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK} fontFamily="Heebo, Arial, sans-serif">{`ערב ${['ראשון', 'שני', 'שלישי'][n]}`}</text>
        <rect x={cx - 44} y="130" width="88" height="10" rx="3" fill="#f6c453" stroke="#111" strokeWidth="2" />
        {Array.from({ length: n + 1 }, (_, i) => <Candle key={i} x={cx + 30 - i * 18} y={130} />)}
        <Candle x={cx - 34} y={130} h={52} color="#f6c453" />
      </g>
    })
  }
  if (v.kind === 'dreidelLetters') {
    const vals = { נ: 50, ג: 3, ה: 5, פ: 80 }
    art = <g>
      {v.letters.map((l, i) => {
        const x = 270 - i * 75, on = v.picked.includes(l)
        return <g key={l}>
          <SmallDreidel x={x} y={70} s={1.3} letter={l} />
          <text x={x} y="130" textAnchor="middle" fontSize="18" fontWeight="800" fill="#111" fontFamily="Heebo, Arial, sans-serif" direction="rtl">{`${l} = ${vals[l]}`}</text>
          {on && <rect x={x - 30} y="112" width="60" height="26" rx="8" fill="none" stroke="#e11d48" strokeWidth="3" />}
        </g>
      })}
      <text x="160" y="162" textAnchor="middle" fontSize="13" fill="#444" fontFamily="Heebo, Arial, sans-serif">מסומנות האותיות שיצאו</text>
    </g>
  }
  if (v.kind === 'tray') {
    art = <g>
      <rect x="55" y="12" width="210" height="150" rx="14" fill="#e2e8f0" stroke="#111" strokeWidth="3" />
      {Array.from({ length: v.rows * v.cols }, (_, i) => <Donut key={i} x={90 + (i % v.cols) * 47} y={45 + Math.floor(i / v.cols) * 45} r={18} />)}
    </g>
  }
  if (v.kind === 'oilDays') {
    art = <g>
      <Jar x={160} y={70} s={1.1} />
      {Array.from({ length: v.days }, (_, i) => <g key={i}>
        <Candle x={300 - i * 40} y={160} h={22} color={i === 0 ? '#86efac' : '#fde68a'} />
      </g>)}
      <text x="300" y="112" textAnchor="middle" fontSize="12" fill="#166534" fontWeight="700" fontFamily="Heebo, Arial, sans-serif">יום 1</text>
    </g>
  }
  return <svg viewBox="0 0 320 170" role="img" aria-label={label} style={{ width: '100%', height: '100%' }}>{art}</svg>
}

const THEME = {
  emoji: '🕎', forHoliday: 'לחנוכה', ink: INK, StationArt, story: ESCAPE_STORY, wrong: WRONG_MESSAGES,
  intro: { title: 'פך השמן נעלם!', visual: { kind: 'oilDays', days: 8 }, label: 'פך שמן ושמונה נרות' },
  prize: 'פרס בתיבה: מטבעות שוקולד, סביבונים או מדבקות — ופך שמן מצויר שחוזר לחנוכייה.',
  found: 'פך השמן והפרס מחכים לכם ב:',
}

// ── Page ────────────────────────────────────────────────────────────────────
const FAQ = [
  { q: 'לאיזה גיל מתאים חדר הבריחה לחנוכה?', a: 'יש שתי רמות: גן חובה (גיל ⁦5–6⁩) עם ספירה וחשבון קטן בעזרת ציורים, וכיתות ב׳–ד׳ עם חיבור בכמה שלבים, כפל כחיבור חוזר וגימטריה של אותיות הסביבון. לכיתות ה׳ ומעלה מתאים יותר "פך השמן האבוד" ברמה הקשה.' },
  { q: 'איך מפעילים את החדר על המקרן?', a: 'בוחרים רמה ולוחצים "מצב מקרן". המסך עובר למסך מלא עם טקסט גדול: מקריאים את הסיפור, הכיתה פותרת תחנה אחרי תחנה, ואתם מקלידים את התשובה, נותנים רמז או מציגים את הפתרון. כל ספרה נכנסת למנעול שבראש המסך, ובסוף מקלידים את הקוד.' },
  { q: 'מה זה מנעול מנייר?', a: 'שישה כרטיסים להדפסה, ועל כל אחד קוד אחר. מאחורי כנף מקופלת יש הודעה, ורק בכרטיס של הקוד הנכון כתוב איפה הפרס. כל קבוצה רשאית לפתוח כרטיס אחד בלבד, ולכן היא חייבת לפתור קודם את כל התחנות. לא צריך לקנות מנעול.' },
  { q: 'כמה זמן לוקח החדר?', a: 'בגן ⁦15–20⁩ דקות, ובכיתות ב׳–ד׳ ⁦20–30⁩ דקות. עוד כחמש דקות להכנה בכיתה: לתלות את כרטיסי התחנות ולחלק דף מנעול לכל קבוצה.' },
  { q: 'אפשר לשחק בבית עם הילדים?', a: 'כן. מדפיסים את התחנות ומחביאים אותן בבית — ליד החנוכייה, במטבח ליד הסופגניות, ליד הסביבונים. הילדים מוצאים תחנה, פותרים וכותבים את הספרה בדף המנעול. אפשר גם לשחק על המסך של המחשב או של הטלוויזיה.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function HanukkahEscapeRoom() {
  const [trackId, setTrackId] = useState('school')
  const [projector, setProjector] = useState(false)
  const [print, setPrint] = useState(false)
  const track = trackById(trackId)
  const close = useCallback(() => setProjector(false), [])
  return <HanukkahShell crumb="חדר בריחה לחנוכה">
    <SEO title="חדר בריחה לחנוכה לכיתה ולגן — על המקרן או להדפסה" description="חדר בריחה לחנוכה מוכן: מצב מקרן לכל הכיתה, גרסה להדפסה עם מנעול קוד מנייר, ושתי רמות — גן חובה וכיתות ב׳–ד׳. נרות, סופגניות, סביבון ונס פך השמן. בחינם, בלי הרשמה." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🔐 חדר בריחה לחנוכה לכיתה ולגן</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">פך השמן נעלם, והסביבון השובב נעל אותו בתיבה! כל תחנה מסתירה ספרה אחת של הקוד. משחקים על המקרן עם כל הכיתה, או מדפיסים תחנות ומנעול מנייר — בלי לקנות כלום.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת רמה" value={trackId} onChange={setTrackId} options={ESCAPE_TRACKS.map(t => [t.id, `${t.label} (${t.ages})`])} />
      <p className="mt-3 text-center"><b>{track.label}:</b> {track.stations.length} תחנות · {track.duration} · {track.skills}</p>
    </div>

    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setProjector(true)} className="min-h-[52px] rounded-2xl bg-slate-900 px-6 text-xl font-bold text-white">🖥️ מצב מקרן לכל הכיתה</button>
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-blue-700 px-6 text-xl font-bold text-white">🖨️ הדפסה: תחנות + מנעול מנייר</button>
    </div>

    <h2 className="mb-3 text-2xl font-bold">🗺️ התחנות — {track.label}</h2>
    <ol className="mb-4 grid list-none gap-4 p-0 sm:grid-cols-2">
      {track.stations.map((s, i) => <li key={s.id} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow-sm">
        <h3 className="mb-2 text-xl font-bold">{s.icon} תחנה {i + 1}: {s.title}</h3>
        <div className="mb-2 h-36"><StationArt visual={s.visual} label={s.title} /></div>
        <p className="leading-relaxed">{s.story}</p>
        <p className="mt-1 font-bold">{s.question}</p>
      </li>)}
    </ol>
    <div className="mb-10 rounded-2xl border-2 border-[var(--border)] bg-slate-900 p-4 text-white">
      <p className="mb-2 text-center font-bold">כך נראה המנעול: ספרה מכל תחנה, לפי הסדר</p>
      <LockBoxes track={track} />
      <details className="mt-3 text-center"><summary className="cursor-pointer font-bold text-yellow-300">למורה: הקוד והתשובות</summary><p className="mt-2">הקוד: <bdi dir="ltr" className="font-black">{codeOf(track)}</bdi> · {track.stations.map((s, i) => `${i + 1}: ${s.solution}`).join(' · ')}</p></details>
    </div>

    <section className="mb-8 grid gap-4 md:grid-cols-2">
      <div className="rounded-3xl border-2 border-[var(--border)] bg-blue-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">👩‍🏫 למורה ולגננת: על המקרן</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מחלקים את הכיתה ל־⁦3–5⁩ קבוצות, ונותנים לכל קבוצה דף מנעול (מודפס, או פשוט דף ריק עם ריבועים).</li>
          <li>פותחים את מצב המקרן ומקריאים את סיפור הפתיחה.</li>
          <li>בכל תחנה הקבוצות פותרות בשקט וכותבות את הספרה. אחר כך קבוצה אחת אומרת את התשובה ואתם מקלידים.</li>
          <li>נתקעו? כפתור "רמז" מוסיף רמז אחד בכל פעם. הראשון אף פעם לא מגלה את התשובה.</li>
          <li>בסוף כל הקבוצות מראות את הקוד, ומקלידים אותו במנעול. הטיימר שבפינה מראה כמה זמן לקח.</li>
        </ol>
      </div>
      <div className="rounded-3xl border-2 border-[var(--border)] bg-yellow-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">🖨️ להדפסה: בכיתה, בגן ובבית</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מדפיסים: דף למנחה עם התשובות, כרטיס A4 לכל תחנה, דף מנעול לקבוצות וכרטיסי המנעול מנייר.</li>
          <li>מחביאים את התחנות: ליד החנוכייה, ליד מגש הסופגניות, ליד הסביבונים.</li>
          <li>מכינים את המנעול: מקפלים את הכנף של כל כרטיס על ההודעה, ובכרטיס הנכון כותבים איפה הפרס.</li>
          <li>הקבוצה שאספה את כל הספרות בוחרת כרטיס אחד בלבד ופותחת. טעו? מחכים דקה ובודקים שוב.</li>
          <li>בבית: הורה אחד הוא "שומר התיבה", והילדים יכולים לשחק יחד כקבוצה אחת.</li>
        </ol>
      </div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5">
      <h2 className="mb-2 text-2xl font-bold">🎯 רוצים עוד?</h2>
      <p className="leading-relaxed">לילדים בני ⁦7–12⁩ יש גם את <Link className="font-bold underline" to="/tools/escape-rooms/hanukkah-oil-jar">פך השמן האבוד</Link> — חדר בריחה ארוך יותר לחנוכה, עם שלוש רמות קושי, משחק על המסך וקיט הפעלה להדפסה. ולפני שמתחילים, אפשר לחמם את הראש עם <Link className="font-bold underline" to="/holidays/hanukkah/quiz">חידון חנוכה</Link> או עם <Link className="font-bold underline" to="/holidays/hanukkah/math">חשבון של חנוכה</Link>.</p>
    </section>

    {projector && <Projector theme={THEME} track={track} onClose={close} />}
    {print && <PrintPreview title={`חדר בריחה לחנוכה — ${track.label}`} onClose={() => setPrint(false)}>
      <PrintKit theme={THEME} track={track} />
    </PrintPreview>}

    <div className="mt-10"><SeoBody paragraphs={[
      'חדר בריחה לחנוכה הופך את סיפור החג לפעילות שכולם משתתפים בה: סופרים נרות בחנוכייה, מחשבים כמה סופגניות נשארו במגש, מחברים את ערכי האותיות שעל הסביבון ונזכרים כמה ימים דלק השמן בנס. כל תחנה מסתירה ספרה אחת, וכל הספרות יחד פותחות את התיבה שבה מחכה פך השמן.',
      'יש שתי רמות. בגן חובה ארבע תחנות עם ציור גדול בכל אחת, והתשובות הן ספירה וחשבון קטן עד 8. בכיתות ב׳–ד׳ חמש תחנות עם חיבור בכמה שלבים, כפל כחיבור חוזר וגימטריה. אפשר לשחק עם כל הכיתה על המקרן, עם טקסט גדול, רמזים בהדרגה וטיימר, או להדפיס את התחנות ולהחביא אותן בכיתה, בגן או בבית.',
      'המנעול מנייר פותר את הבעיה שאין לכם מנעול קוד: שישה כרטיסים עם קודים שונים, ורק מאחורי הכנף של הכרטיס הנכון כתוב איפה הפרס. כל קבוצה פותחת כרטיס אחד בלבד, ולכן אי אפשר לנחש — צריך לפתור את כל התחנות.',
    ]} faq={FAQ} related={[{ label: 'חדרי בריחה לילדים', href: '/tools/escape-rooms' }, { label: 'פך השמן האבוד', href: '/tools/escape-rooms/hanukkah-oil-jar' }, { label: 'חשבון של חנוכה', href: '/holidays/hanukkah/math' }, { label: 'כתב סתרים וצפנים', href: '/tools/secret-codes' }, { label: 'חנוכה לילדים', href: '/holidays/hanukkah' }]} /></div>
  </HanukkahShell>
}
