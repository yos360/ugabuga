import SpeciesIcon from '../components/tubishvat/SpeciesIcon'
import { BikkurimBasket, Tablets } from '../components/shavuot/ShavuotPrint'
import { SHAVUOT_QUIZ } from '../data/shavuot'
import { A4, AnswerKey, Certificate, Cover, Head, SvgPage, TracePage, W, WordSearchPage, rngFor } from './kit'
import { bookletBySlug } from './registry'

// "חוברת עבודה לשבועות" — kindergarten to second grade: the giving of the Torah, the midrash of the humble
// mountain, a quiz from the site's own Shavuot quiz (src/data/shavuot.js), counting the seven weeks, the
// seven species, the letters on the tablets, the story of Ruth, words, "what isn't Shavuot?", a word search,
// two coloring pages, answers and a certificate.
const PAGES = bookletBySlug('shavuot').pages
const FONT = 'Heebo, Arial, sans-serif'
const INK = '#111'

const At = ({ x, y, size, children }) => <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`}>{children}</g>

// Quiz: level-1 questions with three short options, the right one placed by the seed.
export const QUIZ_IDS = [1, 2, 3, 4, 5, 6]
const quizItems = seed => QUIZ_IDS.map((id, i) => {
  const q = SHAVUOT_QUIZ[id], opts = rngFor(seed, 40 + i).shuffle(q.options.slice(0, 3))
  return { q: q.q, opts, answer: q.options[0] }
})

export const SPECIES = [['wheat', 'חיטה'], ['barley', 'שעורה'], ['grape', 'גפן'], ['fig', 'תאנה'], ['pomegranate', 'רימון'], ['olive', 'זית'], ['date', 'תמר']]
export const SUMS = [[3, 2], [4, 1], [2, 5], [3, 3], [6, 2], [4, 4]]
// Letters on the tablets: א–ה on the right tablet, ו–י on the left; the blanks are filled in.
export const TABLET_LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י']
export const MISSING = ['ב', 'ד', 'ז', 'ט']
// "Which one isn't Shavuot?" — three Shavuot things and one from another holiday.
export const NOT_SHAVUOT = [['🧀', '🌾', '🧺', '🕎', 'חנוכייה — חנוכה'], ['🥛', '🧀', '🌾', '🎭', 'מסכה — פורים'], ['🧺', '🍰', '🧀', '🍎', 'תפוח בדבש — ראש השנה'], ['🌾', '🥛', '🧺', '🔥', 'מדורה — ל״ג בעומר']]
export const WORDS = ['שבועות', 'ביכורים', 'תורה', 'לוחות', 'סיני', 'חיטה', 'גבינה', 'חלב', 'רות', 'משה']

function StoryPage({ n, emoji, title, paras, questions }) {
  return <A4 style={{ alignItems: 'stretch' }}>
    <h2>{emoji} {title}</h2>
    <p style={{ textAlign: 'center', margin: '0 0 10px', fontSize: 14 }}>שם: ______________ · עמוד {n} בחוברת · קוראים יחד ועונים</p>
    <div style={{ fontSize: '14.5pt', lineHeight: 1.8, padding: '0 6mm' }}>
      {paras.map((p, i) => <p key={i}>{p}</p>)}
    </div>
    <ol style={{ fontSize: '14pt', lineHeight: 2.3, padding: '0 14mm', marginTop: 6 }}>
      {questions.map(q => <li key={q}>{q} ____________________</li>)}
    </ol>
  </A4>
}

const SinaiStory = ({ n }) => <StoryPage n={n} emoji="⛰️" title="סיפור מתן תורה" paras={[
  <>בחודש השלישי אחרי היציאה ממצרים הגיעו בני ישראל ל<b>מדבר סיני</b>, וחנו מול <b>הר סיני</b>. משה עלה אל ההר, וחזר אל העם עם דברי ה׳.</>,
  <>העם התכונן <b>שלושה ימים</b>: כולם כיבסו את הבגדים וחיכו. ביום השלישי, בבוקר, היו קולות וברקים, ענן כבד ירד על ההר ונשמע <b>קול שופר</b> חזק מאוד.</>,
  <>כל העם עמד למרגלות ההר ושמע את <b>עשרת הדיברות</b>. לפי המסורת, העם אמר יחד: <b>״נעשה ונשמע״</b>.</>,
  <>אחר כך עלה משה אל ההר, וקיבל <b>שני לוחות</b> של אבן — לוחות הברית — ועליהם כתובים עשרת הדיברות. לכן שבועות נקרא גם <b>חג מתן תורה</b>.</>,
]} questions={['על איזה הר ניתנה התורה?', 'כמה ימים התכונן העם?', 'כמה לוחות קיבל משה?']} />

const HumbleMountain = ({ n }) => <StoryPage n={n} emoji="🏔️" title="ההר הצנוע — מדרש" paras={[
  <>יש מדרש שמספר: כשהגיע הזמן לתת את התורה, ההרים התחילו להתווכח — על מי תינתן התורה?</>,
  <><b>הר תבור</b> אמר: ״אני גבוה ויפה, התורה צריכה להינתן עליי!״ <b>הר הכרמל</b> אמר: ״אני עומד ליד הים, וכולם רואים אותי מרחוק — עליי!״</>,
  <>רק <b>הר סיני</b> שתק. הוא היה הר נמוך במדבר, ולא חשב שהוא חשוב יותר מאחרים.</>,
  <>וה׳ בחר דווקא בהר סיני, <b>כי הוא היה צנוע</b>. מכאן למדו חכמים: מי שלא מתגאה — זוכה. וגם התורה ניתנה במדבר, מקום פתוח של כולם, כדי לומר שהיא שייכת לכל אחד ואחת.</>,
]} questions={['איזה הר נבחר?', 'למה דווקא הוא נבחר?', 'מתי אני מתנהג/ת בצניעות?']} />

function QuizPage({ n, seed }) {
  const items = quizItems(seed), rowH = 110, top = 140
  return <SvgPage label="חידון שבועות">
    <Head n={n} title="חידון שבועות" instruction="מקיפים את התשובה הנכונה" />
    {items.map((it, i) => { const y = top + i * rowH; return <g key={i} fontFamily={FONT} direction="rtl">
      <text x={570} y={y + 30} fontSize="18" fontWeight="700" textAnchor="start">{i + 1}. {it.q}</text>
      {it.opts.map((o, j) => <text key={j} x={480 - j * 185} y={y + 74} fontSize={o.length > 10 ? 16 : 19} textAnchor="middle">{o}</text>)}
      {i < items.length - 1 && <path d={`M30 ${y + rowH - 8} H570`} stroke="#ddd" strokeDasharray="5 6" />}
    </g> })}
  </SvgPage>
}

function WeeksPage({ n }) {
  return <SvgPage label="סופרים שבעה שבועות">
    <Head n={n} title="סופרים שבעה שבועות" instruction="מפסח סופרים 7 שבועות. צובעים עיגול אחד על כל יום" sub="ביום ה־50 — חג שבועות!" />
    {Array.from({ length: 7 }, (_, w) => { const y = 160 + w * 58; return <g key={w} fontFamily={FONT}>
      <text x={560} y={y + 7} fontSize="17" fontWeight="700" textAnchor="end" direction="rtl">שבוע {w + 1}</text>
      {Array.from({ length: 7 }, (_, d) => <g key={d}>
        <circle cx={440 - d * 52} cy={y} r="20" fill="white" stroke={INK} strokeWidth="2" />
        <text x={440 - d * 52} y={y + 6} fontSize="15" textAnchor="middle" fill="#888">{w * 7 + d + 1}</text>
      </g>)}
    </g> })}
    <rect x={190} y={566} width="220" height="56" rx="14" fill="white" stroke={INK} strokeWidth="3" />
    <text x={W / 2} y={602} fontSize="22" fontWeight="800" textAnchor="middle" fontFamily={FONT} direction="rtl">יום 50: שבועות 🌾</text>
    {['כמה ימים יש בשבוע? ______', 'כמה שבועות סופרים? ______', 'כמה ימים סופרים בסך הכול? ______'].map((t, i) =>
      <text key={t} x={W / 2} y={680 + i * 44} fontSize="19" textAnchor="middle" fontFamily={FONT} direction="rtl">{t}</text>)}
  </SvgPage>
}

function SpeciesPage({ n, seed }) {
  const words = rngFor(seed, n).shuffle(SPECIES.map(s => s[1])), step = 92, top = 150
  return <SvgPage label="שבעת המינים">
    <Head n={n} title="שבעת המינים" instruction="מותחים קו מכל ציור לשם שלו" sub="רמז: לשעורה יש זיפים ארוכים, לחיטה — קצרים" />
    {SPECIES.map(([id], i) => { const y = top + i * step + step / 2; return <g key={id}>
      <At x={470} y={y} size={78}><SpeciesIcon id={id} line size={100} /></At>
      <circle cx={385} cy={y} r="6" fill={INK} />
    </g> })}
    {words.map((w, i) => { const y = top + i * step + step / 2; return <g key={w} fontFamily={FONT}>
      <circle cx={215} cy={y} r="6" fill={INK} />
      <text x={130} y={y + 10} fontSize="28" fontWeight="800" textAnchor="middle" direction="rtl">{w}</text>
    </g> })}
  </SvgPage>
}

function SumsPage({ n }) {
  return <SvgPage label="חשבון של ביכורים">
    <Head n={n} title="חשבון של ביכורים" instruction="סופרים את הפירות ואת השיבולים בסל ומשלימים את התרגיל" />
    {SUMS.map(([a, b], i) => { const y = 180 + i * 105, e = i % 2 ? '🌾' : '🍇', at = k => 545 - k * 38 - (k >= a ? 40 : 0); return <g key={i} fontFamily={FONT}>
      {Array.from({ length: a + b }, (_, k) => <text key={k} x={at(k)} y={y} fontSize="32" textAnchor="middle">{e}</text>)}
      <text x={at(a) + 39} y={y - 4} fontSize="30" fontWeight="800" textAnchor="middle">+</text>
      <text x={110} y={y} fontSize="28" fontWeight="800" textAnchor="middle" direction="ltr">{a} + {b} = ___</text>
    </g> })}
  </SvgPage>
}

function TabletsPage({ n }) {
  const tablet = (x, letters) => <g>
    <path d={`M${x - 105} 535 V255 A105 105 0 0 1 ${x + 105} 255 V535 Z`} fill="white" stroke={INK} strokeWidth="4" />
    {letters.map((l, i) => { const y = 250 + i * 60; return MISSING.includes(l)
      ? <rect key={l} x={x - 24} y={y - 30} width="48" height="44" rx="6" fill="white" stroke={INK} strokeWidth="2" strokeDasharray="5 4" />
      : <text key={l} x={x} y={y + 6} fontSize="40" fontWeight="800" textAnchor="middle" fontFamily={FONT}>{l}</text> })}
  </g>
  return <SvgPage label="לוחות הברית">
    <Head n={n} title="לוחות הברית" instruction="את הדיברות מסמנים באותיות א–י. משלימים את האותיות החסרות" sub="קוראים מימין לשמאל: הלוח הימני ואז השמאלי" />
    {tablet(420, TABLET_LETTERS.slice(0, 5))}
    {tablet(180, TABLET_LETTERS.slice(5))}
    {['על כל לוח 5 דיברות. כמה בסך הכול?  5 + 5 = ____', 'הדיבר החמישי: ״כבד את ________ ואת ________״', 'איך אני מכבד/ת את ההורים? ______________________'].map((t, i) =>
      <text key={t} x={W / 2} y={600 + i * 58} fontSize="19" textAnchor="middle" fontFamily={FONT} direction="rtl">{t}</text>)}
  </SvgPage>
}

const RuthStory = ({ n }) => <StoryPage n={n} emoji="🌾" title="מגילת רות" paras={[
  <>בשבועות קוראים את <b>מגילת רות</b>. בימים ההם היה רעב בארץ, ו<b>נעמי</b> ומשפחתה עזבו את <b>בית לחם</b> ועברו לארץ מואב. שם התחתנו שני הבנים שלה עם רות ועם ערפה.</>,
  <>אחרי שנים, כשנעמי נשארה לבד, היא החליטה לחזור הביתה. רות לא רצתה לעזוב אותה, ואמרה לה: <b>״עמך עמי ואלוהייך אלוהיי״</b> — העם שלך יהיה העם שלי.</>,
  <>הן הגיעו לבית לחם בתחילת <b>קציר השעורים</b>. רות יצאה ללקט שיבולים בשדה של <b>בועז</b>, והוא ראה כמה היא טובה לנעמי ועזר לה.</>,
  <>בסוף רות ובועז התחתנו ונולד להם בן, <b>עובד</b>. הנכד של עובד היה <b>דוד המלך</b>.</>,
]} questions={['מאיזו עיר יצאה נעמי?', 'בשדה של מי ליקטה רות?', 'איזה מלך נולד במשפחה של רות?']} />

function NotShavuotPage({ n, seed }) {
  const r = rngFor(seed, n)
  return <SvgPage label="מה לא שייך לשבועות?">
    <Head n={n} title="מה לא שייך לשבועות?" instruction="בכל שורה יש תמונה אחת מחג אחר — מקיפים אותה" />
    {NOT_SHAVUOT.map((row, i) => { const y = 220 + i * 150, items = r.shuffle(row.slice(0, 4)); return <g key={i}>
      {items.map((e, j) => <text key={j} x={480 - j * 120} y={y} fontSize="64" textAnchor="middle">{e}</text>)}
      <text x={W / 2} y={y + 50} fontSize="15" textAnchor="middle" fontFamily={FONT} direction="rtl">מאיזה חג היא? ______________</text>
    </g> })}
  </SvgPage>
}

const ColorPage = ({ n, title, label, children }) => <SvgPage label={label}>
  <Head n={n} title={title} instruction="צובעים בצבעים שאוהבים" />
  <At x={W / 2} y={470} size={520}>{children}</At>
</SvgPage>

export default function ShavuotBooklet({ seed }) {
  const quiz = quizItems(seed)
  return <>
    <Cover emoji="🌾📜🧺" title="חוברת עבודה לשבועות" subtitle="16 עמודים: מתן תורה, מדרש, חידון, ספירת השבועות, שבעת המינים, מגילת רות, תפזורת וצביעה" pages={PAGES}
      note="מתאימה לגן חובה ולכיתות א׳–ב׳. את הסיפורים והחידון כדאי לקרוא יחד; עמודי התמונות, החשבון והצביעה מתאימים גם לילדים שעוד לא קוראים." />
    <SinaiStory n={2} />
    <HumbleMountain n={3} />
    <QuizPage n={4} seed={seed} />
    <WeeksPage n={5} />
    <SpeciesPage n={6} seed={seed} />
    <SumsPage n={7} />
    <TabletsPage n={8} />
    <RuthStory n={9} />
    <TracePage n={10} title="מילים של שבועות" instruction="עוברים בעיפרון על המילים" rows={['שבועות', 'תורה', 'ביכורים', 'חיטה', 'גבינה', 'לוחות']} repeats={2} />
    <NotShavuotPage n={11} seed={seed} />
    <WordSearchPage n={12} seed={seed} he size={10} title="תפזורת שבועות" instruction="מוצאים את המילים: הן כתובות מימין לשמאל או מלמעלה למטה" words={WORDS.map(w => ({ word: w }))} />
    <ColorPage n={13} title="🖍️ דף צביעה — סל ביכורים" label="דף צביעה: סל ביכורים"><BikkurimBasket /></ColorPage>
    <ColorPage n={14} title="🖍️ דף צביעה — לוחות הברית" label="דף צביעה: לוחות הברית"><Tablets /></ColorPage>
    <AnswerKey n={15} sections={[
      { title: 'עמוד 2 — סיפור מתן תורה', answers: ['הר סיני', 'שלושה ימים', 'שני לוחות'] },
      { title: 'עמוד 3 — ההר הצנוע', answers: ['הר סיני', 'כי היה צנוע ולא התגאה', 'תשובה אישית'] },
      { title: 'עמוד 4 — חידון', answers: quiz.map(q => q.answer) },
      { title: 'עמוד 5 — סופרים שבועות', answers: ['7 ימים', '7 שבועות', '7 × 7 = 49 ימים; ביום ה־50 חוגגים'] },
      { title: 'עמוד 6 — שבעת המינים', answers: SPECIES.map(s => s[1]) },
      { title: 'עמוד 7 — חשבון', answers: SUMS.map(([a, b]) => `${a} + ${b} = ${a + b}`) },
      { title: 'עמוד 8 — לוחות הברית', answers: [`חסרות: ${MISSING.join(', ')}`, '5 + 5 = 10', 'אביך, אמך'] },
      { title: 'עמוד 9 — מגילת רות', answers: ['בית לחם', 'בועז', 'דוד'] },
      { title: 'עמוד 11 — מה לא שייך', answers: NOT_SHAVUOT.map(r => r[4]) },
    ]} />
    <Certificate booklet="חוברת העבודה לשבועות" done="קראתי על מתן תורה ועל רות, ספרתי שבועות, פתרתי חידון ותפזורת וצבעתי." cheer="חג שבועות שמח! 🌾" />
  </>
}
