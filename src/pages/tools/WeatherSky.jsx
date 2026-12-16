import { Link } from 'react-router-dom'

// "השמיים בלילה" on /weather (owner, 16.12.2026): the Big Dipper and the North Star, the planets, the Moon's phases,
// star facts and links to the space lessons. Drawings are our own SVG.

// Big Dipper (approximate shape) + the two pointer stars leading to Polaris.
const DIPPER = [[40, 150], [92, 140], [138, 150], [178, 165], [196, 210], [258, 214], [268, 168]]
const POLARIS = [300, 40]
const BigDipper = () => <svg viewBox="0 0 340 250" className="w-full" role="img" aria-label="הדובה הגדולה וכוכב הצפון">
  <rect width="340" height="250" rx="18" fill="#0f172a" />
  {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 83) % 340} cy={(i * 47) % 250} r={(i % 3) * .5 + .4} fill="#94a3b8" />)}
  <polyline points={DIPPER.slice(0, 4).concat([DIPPER[4], DIPPER[5], DIPPER[6], DIPPER[3]]).map(p => p.join(',')).join(' ')} fill="none" stroke="#fde68a" strokeWidth="1.5" opacity=".6" />
  <line x1={DIPPER[5][0]} y1={DIPPER[5][1]} x2={POLARIS[0]} y2={POLARIS[1]} stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 5" />
  {DIPPER.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#fef9c3" />)}
  <circle cx={POLARIS[0]} cy={POLARIS[1]} r="7" fill="#fff" /><circle cx={POLARIS[0]} cy={POLARIS[1]} r="13" fill="none" stroke="#fff" opacity=".35" />
  <text x={POLARIS[0] - 12} y={POLARIS[1] + 4} textAnchor="end" fill="#fff" fontSize="15" fontWeight="700">כוכב הצפון ←</text>
  <text x="150" y="238" textAnchor="middle" fill="#fde68a" fontSize="14" fontWeight="700">הדובה הגדולה</text>
  <text x="275" y="130" fill="#7dd3fc" fontSize="12">שני כוכבי ״המצביעים״</text>
</svg>

const PLANETS = [
  ['כוכב חמה', 8, '#a8a29e', 'הכי קרוב לשמש והכי קטן.'],
  ['נוגה', 13, '#fcd34d', 'הכי חם, והכוכב הכי בהיר בשמיים אחרי הירח.'],
  ['כדור הארץ', 13, '#38bdf8', 'הבית שלנו, הכוכב היחיד שידוע שיש בו חיים.'],
  ['מאדים', 10, '#ef4444', 'הכוכב האדום, עם ההר הגבוה ביותר במערכת השמש.'],
  ['צדק', 30, '#d6a46b', 'הכי גדול: יותר מ־1,300 כדורי ארץ נכנסים בו.'],
  ['שבתאי', 26, '#facc15', 'מפורסם בטבעות היפות שלו, עשויות קרח ואבן.'],
  ['אורנוס', 18, '#67e8f9', 'מסתובב על הצד, כמו כדור מתגלגל.'],
  ['נפטון', 18, '#3b82f6', 'הכי רחוק, עם הרוחות החזקות ביותר.'],
]

const PHASES = [['🌑', 'מולד'], ['🌒', 'סהר'], ['🌓', 'רבע'], ['🌔', ''], ['🌕', 'ירח מלא'], ['🌖', ''], ['🌗', 'רבע אחרון'], ['🌘', '']]

const SKY_FACTS = [
  'השמש היא כוכב, בדיוק כמו הכוכבים שאנחנו רואים בלילה. היא פשוט הרבה יותר קרובה.',
  'הכוכב הקרוב ביותר אחרי השמש נקרא פרוקסימה קנטאורי. האור שלו נוסע אלינו יותר מ־4 שנים.',
  'שנת אור היא המרחק שהאור עובר בשנה: כ־9.5 טריליון קילומטרים.',
  'כוכבים כחולים הם הכי חמים, וכוכבים אדומים הם קרים יותר.',
  'כוכבי לכת כמעט לא מנצנצים, כי הם קרובים ונראים כמו נקודה קצת יותר גדולה. כוכבים רחוקים מנצנצים.',
  'בעין רגילה אפשר לראות 5 כוכבי לכת: חמה, נוגה, מאדים, צדק ושבתאי.',
  'מהירח המלא ועד הבא עוברים בערך 29.5 ימים, וזה בסיס החודש העברי.',
  'שביל החלב הוא הגלקסיה שלנו, ויש בה מאות מיליארדי כוכבים.',
]

const SPACE_LINKS = [
  ['/learn/space/concepts/big-dipper', '🐻', 'הדובה הגדולה'],
  ['/learn/space/concepts/polaris', '⭐', 'כוכב הצפון'],
  ['/learn/space/constellations-stargazing', '🔭', 'קבוצות כוכבים ותצפית'],
  ['/learn/space/bright-stars-through-the-year', '✨', 'כוכבים בהירים לאורך השנה'],
  ['/learn/space/rocky-planets', '🪨', 'כוכבי הלכת הסלעיים'],
  ['/learn/space/giant-planets', '🪐', 'כוכבי הלכת הענקיים'],
  ['/learn/space/concepts/moon', '🌙', 'הירח'],
  ['/learn/space/stars-life-cycle', '🌟', 'החיים של כוכב'],
  ['/learn/space/galaxies-milky-way', '🌌', 'שביל החלב וגלקסיות'],
  ['/learn/space', '🚀', 'כל השיעורים על החלל'],
]

const box = 'rounded-2xl border-2 border-[var(--border)] bg-white p-4'

export default function WeatherSky() {
  return <section className="no-print mt-12" dir="rtl" aria-labelledby="sky-title">
    <h2 id="sky-title" className="text-center text-3xl font-black">🌌 השמיים בלילה: כוכבים וכוכבי לכת</h2>

    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <div className={box}>
        <h3 className="text-xl font-black">🐻 הדובה הגדולה וכוכב הצפון</h3>
        <div className="mt-2"><BigDipper /></div>
        <p className="mt-2">הדובה הגדולה היא 7 כוכבים בהירים שנראים כמו מצקת עם ידית ארוכה. היא חלק מקבוצת כוכבים גדולה יותר בשם ״הדב הגדול״. בישראל רואים אותה הכי טוב בערבי האביב, בשמיים הצפוניים.</p>
        <p className="mt-2"><b>איך מוצאים את כוכב הצפון?</b> לוקחים את שני הכוכבים בקצה של ״הקערה״, וממשיכים קו ישר מהם למעלה, בערך פי חמישה מהמרחק ביניהם. שם נמצא כוכב הצפון. הוא כמעט לא זז בשמיים, ולכן כבר אלפי שנים מטיילים ומלחים מוצאים בעזרתו את הצפון.</p>
      </div>
      <div className={box}>
        <h3 className="text-xl font-black">🌙 המופעים של הירח</h3>
        <ul className="mt-3 flex flex-wrap justify-center gap-2">{PHASES.map(([e, n], i) => <li key={i} className="text-center"><span className="text-4xl">{e}</span>{n && <span className="block text-xs">{n}</span>}</li>)}</ul>
        <p className="mt-3">לירח אין אור משלו. הוא מחזיר את אור השמש. כשהירח מקיף את כדור הארץ, אנחנו רואים כל פעם חלק אחר מהצד המואר שלו, ולכן הוא ״משנה צורה״. הסבב השלם לוקח בערך 29.5 ימים.</p>
        <h3 className="mt-4 text-xl font-black">⭐ מה ההבדל בין כוכב לכוכב לכת?</h3>
        <p className="mt-2">כוכב הוא כדור ענק של גז בוער שמפיק אור וחום, כמו השמש. כוכב לכת לא מאיר בעצמו. הוא מסתובב סביב כוכב ורק מחזיר את האור שלו.</p>
      </div>
    </div>

    <div className={box + ' mt-4'}>
      <h3 className="text-xl font-black">🪐 שמונת כוכבי הלכת, לפי הסדר מהשמש</h3>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{PLANETS.map(([n, r, c, t]) => <li key={n} className="text-center">
        <svg viewBox="0 0 70 70" className="mx-auto h-16 w-16" aria-hidden="true"><circle cx="35" cy="35" r={r} fill={c} stroke="#0f172a" strokeWidth="1.5" />{n === 'שבתאי' && <ellipse cx="35" cy="35" rx="34" ry="8" fill="none" stroke="#a16207" strokeWidth="2.5" />}</svg>
        <b className="block">{n}</b><span className="text-sm">{t}</span>
      </li>)}</ul>
    </div>

    <div className={box + ' mt-4'}>
      <h3 className="text-xl font-black">🤓 הידעתם? על כוכבים וחלל</h3>
      <ul className="mt-2 list-disc space-y-1 pr-5">{SKY_FACTS.map(f => <li key={f}>{f}</li>)}</ul>
    </div>

    <div className="mt-6">
      <h3 className="text-center text-xl font-black">🔭 עוד על החלל</h3>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">{SPACE_LINKS.map(([to, e, t]) => <li key={to}><Link to={to} className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-white px-4 font-bold">{e} {t}</Link></li>)}</ul>
    </div>
  </section>
}
