import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/purim/LearnArt'
import { Body as PurimArt } from '../../components/purim/PurimIcon'
import { Sheet, T, Choice, Field } from '../../components/printables/PrintableShell'
import { wrapLines } from '../../data/hanukkahLighting'
import { PURIM_H } from '../../holidays/purim'
import { GREETING_GROUPS, ALL_GREETINGS, findGreeting, whatsappLink } from '../../data/purimGreetings'

// /holidays/purim/greetings: short original Purim greetings by recipient, plus notes for mishloach manot.
// Each one can be copied, opened in WhatsApp, or printed as four small cards on one A4 sheet to tie to a
// mishloach manot basket. Same card sheet as /holidays/hanukkah/greetings. Nothing typed leaves the browser.
const PATH = '/holidays/purim/greetings'

const THEMES = {
  color: { ink: '#581c87', gold: '#db2777', bg: '#faf5ff', text: '#3b0764', art: true },
  ink: { ink: '#222', gold: '#555', bg: '#fff', text: '#111', art: false },
}

// One small card, 94 × 129, drawn at (x, y) on the sheet: three holiday objects, the title, the text.
function Card({ x, y, text, from, c, title, Art, icons }) {
  const lines = wrapLines(text, 27)
  const size = lines.length > 5 ? 4.6 : 5.2, gap = lines.length > 5 ? 6.6 : 7.4
  return <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="0" width="94" height="129" rx="6" fill={c.bg} stroke={c.ink} strokeWidth="0.8" />
    <rect x="3" y="3" width="88" height="123" rx="4.5" fill="none" stroke={c.gold} strokeWidth="0.35" strokeDasharray="2 1.4" />
    <g style={c.art ? undefined : { filter: 'grayscale(1)' }}>
      {icons.map((id, i) => <g key={id} transform={`translate(${14 + i * 22} 12) scale(0.22)`}><Art id={id} /></g>)}
    </g>
    <T x="47" y="50" size="9" weight="800" fill={c.ink}>{title}</T>
    {lines.map((l, i) => <T key={i} x="47" y={63 + i * gap} size={size} weight="500" fill={c.text}>{l}</T>)}
    <T x="86" y="113" size="4.4" anchor="start" fill={c.text}>לכבוד: ____________________</T>
    <T x="86" y="121" size="4.4" anchor="start" fill={c.text}>{`מאת: ${from || '____________________'}`}</T>
  </g>
}

export function CardsSheet({ text, from, c, title = 'פורים שמח', of = 'לפורים', Art = PurimArt, icons = ['mask', 'hamantash', 'raashan'] }) {
  return <Sheet label={`ארבעה כרטיסי ברכה ${of} לגזירה`}>
    {[[102, 4], [4, 4], [102, 137], [4, 137]].map(([x, y]) => <Card key={x + '-' + y} {...{ x, y, text, from, c, title, Art, icons }} />)}
    <path d="M100 2 V268 M2 135 H198" stroke="#888" strokeWidth="0.3" strokeDasharray="2.5 2" />
  </Sheet>
}

export function GreetingItem({ g, onCard }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(g.text); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* clipboard blocked */ }
  }
  const btn = 'min-h-[44px] rounded-xl border-2 border-[var(--border)] bg-white px-3 font-bold'
  return <li className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow-sm">
    <p className="text-lg leading-relaxed">{g.text}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={btn} aria-label={`העתקת הברכה: ${g.text}`}>{copied ? '✓ הועתק' : '📋 העתקה'}</button>
      <a href={whatsappLink(g.text)} target="_blank" rel="noopener noreferrer" className={`${btn} inline-flex items-center`}>💬 לוואטסאפ</a>
      <button type="button" onClick={() => onCard(g.id)} className={btn}>🖨️ לכרטיס</button>
    </div>
  </li>
}

const FAQ = [
  { q: 'מה כותבים בפתק למשלוח מנות?', a: 'פתק טוב למשלוח מנות קצר: משפט אחד או שניים. אפשר לפתוח בשם של מי שמקבל, להוסיף משהו מהחג (רעשן, אוזן המן, "ונהפוך הוא") ולסגור ב"פורים שמח". ילדים יכולים להוסיף ציור קטן או חתימה, וזה מה שהכי משמח את מי שמקבל.' },
  { q: 'מה כותבים לגננת או למורה בפורים?', a: 'תודה קצרה ואישית עובדת הכי טוב. אפשר לבחור ברכה מוכנה מהרשימה ולהוסיף בכתב יד משפט על משהו שהילד אוהב בגן או בכיתה. את הכרטיס קושרים לסל של משלוח המנות.' },
  { q: 'איך מדפיסים כרטיסים למשלוח מנות?', a: 'לוחצים "לכרטיס" ליד הברכה, או כותבים ברכה משלכם בתיבה, ואז "הדפסה או PDF". מתקבל דף A4 עם ארבעה כרטיסים זהים לגזירה. יש עיצוב צבעוני ועיצוב חסכוני בדיו. מה שכותבים נשאר בדפדפן שלכם ולא נשלח לשום מקום.' },
  { q: 'מה חייב להיות במשלוח מנות?', a: 'לפי ההלכה, משלוח מנות הוא לפחות שני סוגים של מאכל או משקה שאפשר לאכול מיד, לאדם אחד לפחות, ביום פורים. הפתק והקישוט הם לא חובה, אבל הם מה שהופך את המשלוח לאישי.' },
  { q: 'מתי פורים 2027?', a: 'פורים תשפ״ז חל ביום שלישי, 23 במרץ 2027, ומתחיל ביום שני בערב, 22 במרץ, עם קריאת המגילה. בירושלים חוגגים שושן פורים ביום רביעי, 24 במרץ. משלוחי מנות שולחים ביום החג עצמו.' },
]

export default function PurimGreetings() {
  const [group, setGroup] = useState('all'), [chosen, setChosen] = useState('notes-1'), [own, setOwn] = useState('')
  const [from, setFrom] = useState(''), [theme, setTheme] = useState('color'), [print, setPrint] = useState(false)
  const builder = useRef(null)
  const list = group === 'all' ? ALL_GREETINGS : ALL_GREETINGS.filter(g => g.group === group)
  const text = own.trim() || findGreeting(chosen).text
  const toCard = id => { setChosen(id); setOwn(''); builder.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const chip = on => `min-h-[44px] rounded-full border-2 px-4 font-bold ${on ? 'border-slate-800 bg-purple-200' : 'border-[var(--border)] bg-white'}`
  const sheet = <CardsSheet text={text} from={from.trim()} c={THEMES[theme]} />
  return <HolidayShell h={PURIM_H} crumb="ברכות לפורים">
    <SEO title="ברכות לפורים ופתקים למשלוח מנות — 30 ברכות קצרות וכרטיסים להדפסה" description="ברכות לפורים קצרות ומקוריות ופתקים למשלוח מנות: לגננת ולצוות, למורה, לחברים בגן ובכיתה, למשפחה ולשכנים. העתקה בלחיצה, שליחה בוואטסאפ, וכרטיסי ברכה להדפסה, ארבעה בדף, לקשור לסל. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="basket" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">💌 ברכות לפורים ופתקים למשלוח מנות</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{ALL_GREETINGS.length} ברכות קצרות ומקוריות, לפי למי כותבים. מעתיקים בלחיצה, שולחים בוואטסאפ, או מדפיסים כרטיסים קטנים לקשור לסל של משלוח המנות.</p>

    <div className="mb-6 flex flex-wrap justify-center gap-2" role="group" aria-label="למי הברכה">
      <button type="button" aria-pressed={group === 'all'} onClick={() => setGroup('all')} className={chip(group === 'all')}>✨ כל הברכות</button>
      {GREETING_GROUPS.map(g => <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)} className={chip(group === g.id)}>{g.emoji} {g.label}</button>)}
    </div>

    {GREETING_GROUPS.filter(g => group === 'all' || g.id === group).map(g => <section key={g.id} className="mb-8" aria-labelledby={`h-${g.id}`}>
      <h2 id={`h-${g.id}`} className="mb-3 text-2xl font-bold">{g.emoji} {g.id === 'notes' ? g.label : `ברכות לפורים ${g.label}`}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">{list.filter(x => x.group === g.id).map(x => <GreetingItem key={x.id} g={x} onCard={toCard} />)}</ul>
    </section>)}

    <section ref={builder} className="mb-10 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-purple-50 p-5" aria-labelledby="cards-h">
      <h2 id="cards-h" className="mb-1 text-2xl font-bold">🖨️ כרטיסי ברכה למשלוח מנות להדפסה</h2>
      <p className="mb-4 text-lg">ארבעה כרטיסים קטנים בדף A4: גוזרים לאורך הקווים, מנקבים חור וקושרים לסל. בוחרים ברכה מהרשימה (כפתור "לכרטיס"), או כותבים ברכה משלכם.</p>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <p className="rounded-xl bg-white p-3"><b>הברכה בכרטיס:</b> {text}</p>
          <label className="block font-bold">ברכה משלכם (לא חובה)
            <textarea value={own} maxLength={130} rows={3} onChange={e => setOwn(e.target.value)} placeholder="למשל: לשכנים הכי טובים, פורים שמח ומתוק..." className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-white p-3 text-lg font-normal" />
          </label>
          <Field label="מאת (לא חובה)" value={from} onChange={setFrom} maxLength={28} placeholder="למשל: משפחת השכנים מקומה 2" />
          <Choice label="עיצוב" value={theme} onChange={setTheme} options={[['color', 'צבעוני'], ['ink', 'חסכוני בדיו']]} />
          <div className="text-center"><button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-purple-700 px-6 text-xl font-bold text-white">🖨️ הדפסה או PDF</button></div>
        </div>
        <button type="button" onClick={() => setPrint(true)} aria-label="הדפסת כרטיסי הברכה" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{sheet}</button>
      </div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">✍️ איך כותבים פתק אישי למשלוח מנות</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li>פותחים במי שמקבל: "לגננת היקרה", "לשכנים מקומה 2", "לחבר הכי טוב שלי".</li>
        <li>מוסיפים משהו מהחג: רעשן, מסכה, אוזן המן, או "ונהפוך הוא".</li>
        <li>משפט אחד אישי מספיק: על מה מודים, או מה מאחלים.</li>
        <li>סוגרים ב"פורים שמח". ילדים קטנים יכולים לצייר במקום לכתוב, וזה שווה יותר מכל ברכה.</li>
      </ol>
    </section>

    {print && <PrintPreview title="כרטיסי ברכה לפורים" onClose={() => setPrint(false)}>
      <article className="buga-a4"><div className="print-art">{sheet}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לפורים: <Link className="font-bold underline" to="/holidays/purim/mishloach-manot">רעיונות למשלוח מנות</Link> · <Link className="font-bold underline" to="/holidays/purim/mishloach-manot-draw">הגרלת משלוח מנות לכיתה</Link> · <Link className="font-bold underline" to="/holidays/purim/circle-time">מפגש פורים בגן</Link> · <Link className="font-bold underline" to="/holidays/purim/kindergarten-stories">סיפורים לפורים לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'ברכות לפורים ופתקים למשלוח מנות מחפשים בעיקר בשבוע שלפני החג: הורים שמכינים משלוח לגננת, למורה או לחבר מהגן, ילדים שרוצים לכתוב משהו לשכנים, וכל מי ששולח איחול בוואטסאפ. כאן הברכות מסודרות לפי מי שמקבל, כדי שלא צריך לחפש.',
      'כל הברכות בדף נכתבו במיוחד לעוגה בוגה, והן קצרות מספיק לכרטיס קטן או להודעה. אפשר להעתיק, לפתוח ישר בוואטסאפ, או להדפיס דף עם ארבעה כרטיסים זהים בעיצוב של פורים, עם מקום ל"לכבוד" ול"מאת", ולקשור אותם לסלים.',
    ]} faq={FAQ} related={[{ label: 'פורים לילדים', href: '/holidays/purim' }, { label: 'רעיונות למשלוח מנות', href: '/holidays/purim/mishloach-manot' }, { label: 'מחולל ברכות', href: '/greeting' }, { label: 'ברכות לחנוכה', href: '/holidays/hanukkah/greetings' }]} /></div>
  </HolidayShell>
}
