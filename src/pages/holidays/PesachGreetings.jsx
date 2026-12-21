import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/pesach/LearnArt'
import { Body as PesachArt } from '../../components/pesach/PesachIcon'
import { Choice, Field } from '../../components/printables/PrintableShell'
import { CardsSheet, GreetingItem } from './PurimGreetings'
import { PESACH_H } from '../../holidays/pesach'
import { GREETING_GROUPS, ALL_GREETINGS, findGreeting } from '../../data/pesachGreetings'

// /holidays/pesach/greetings: short original Pesach greetings by recipient. Each one can be copied, opened in
// WhatsApp, or printed as four small cards on one A4 sheet (the Purim card sheet). Nothing typed leaves the browser.
const PATH = '/holidays/pesach/greetings'

const THEMES = {
  color: { ink: '#9a3412', gold: '#d97706', bg: '#fffbeb', text: '#431407', art: true },
  ink: { ink: '#222', gold: '#555', bg: '#fff', text: '#111', art: false },
}

const FAQ = [
  { q: 'מה מאחלים בפסח?', a: 'הברכות הנפוצות הן "חג שמח", "חג פסח כשר ושמח", "חג חירות שמח" ו"חג אביב שמח". בימי חול המועד נהוג לומר "מועדים לשמחה", ורבים עונים "חגים וזמנים לששון".' },
  { q: 'מה כותבים למי שמארח אותנו בליל הסדר?', a: 'תודה קצרה על ההזמנה ואיחול לבית: למשל "תודה שפתחתם לנו את הדלת, את הלב ואת הסירים". אפשר להדפיס את הברכה ככרטיס קטן, ולקשור אותו לבקבוק יין, לעציץ או לזר.' },
  { q: 'מה כותבים לגננת או למורה לפסח?', a: 'משפט תודה ומשהו אישי אחד. בוחרים ברכה מוכנה מהרשימה ומוסיפים בכתב יד דבר שהילד סיפר בבית על הגן או על הכיתה. נותנים את הכרטיס ביום האחרון לפני החופשה.' },
  { q: 'איך מדפיסים כרטיסי ברכה לפסח?', a: 'לוחצים "לכרטיס" ליד הברכה, או כותבים ברכה משלכם בתיבה, ואז "הדפסה או PDF". מתקבל דף A4 עם ארבעה כרטיסים זהים לגזירה, בעיצוב צבעוני או חסכוני בדיו. מה שכותבים נשאר בדפדפן שלכם ולא נשלח לשום מקום.' },
  { q: 'מתי שולחים ברכות לפסח 2027?', a: 'ליל הסדר של פסח תשפ״ז חל ביום רביעי בערב, 21 באפריל 2027. רוב הברכות נשלחות ביום שלפני החג ובערב החג עד הצהריים. לגן ולבית הספר נותנים כבר ביום האחרון לפני החופשה.' },
]

export default function PesachGreetings() {
  const [group, setGroup] = useState('all'), [chosen, setChosen] = useState('hosts-1'), [own, setOwn] = useState('')
  const [from, setFrom] = useState(''), [theme, setTheme] = useState('color'), [print, setPrint] = useState(false)
  const builder = useRef(null)
  const text = own.trim() || findGreeting(chosen).text
  const toCard = id => { setChosen(id); setOwn(''); builder.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const chip = on => `min-h-[44px] rounded-full border-2 px-4 font-bold ${on ? 'border-slate-800 bg-amber-200' : 'border-[var(--border)] bg-white'}`
  const sheet = <CardsSheet text={text} from={from.trim()} c={THEMES[theme]} title="חג פסח שמח" of="לפסח" Art={PesachArt} icons={['matza', 'cup', 'frog']} />
  return <HolidayShell h={PESACH_H} crumb="ברכות לפסח">
    <SEO title="ברכות לפסח — 30 ברכות קצרות לוואטסאפ וכרטיסים להדפסה" description="ברכות לפסח קצרות ומקוריות: למארחים בליל הסדר, לגננת ולצוות הגן, למורה, לחברים, למשפחה ולשכנים. העתקה בלחיצה, שליחה בוואטסאפ, וכרטיסי ברכה להדפסה, ארבעה בדף. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="haggadah" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">💌 ברכות לפסח</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{ALL_GREETINGS.length} ברכות קצרות ומקוריות, לפי למי כותבים. מעתיקים בלחיצה, שולחים בוואטסאפ, או מדפיסים כרטיסים קטנים לצרף למתנה.</p>

    <div className="mb-6 flex flex-wrap justify-center gap-2" role="group" aria-label="למי הברכה">
      <button type="button" aria-pressed={group === 'all'} onClick={() => setGroup('all')} className={chip(group === 'all')}>✨ כל הברכות</button>
      {GREETING_GROUPS.map(g => <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)} className={chip(group === g.id)}>{g.emoji} {g.label}</button>)}
    </div>

    {GREETING_GROUPS.filter(g => group === 'all' || g.id === group).map(g => <section key={g.id} className="mb-8" aria-labelledby={`h-${g.id}`}>
      <h2 id={`h-${g.id}`} className="mb-3 text-2xl font-bold">{g.emoji} ברכות לפסח {g.label}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">{g.greetings.map(x => <GreetingItem key={x.id} g={x} onCard={toCard} />)}</ul>
    </section>)}

    <section ref={builder} className="mb-10 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5" aria-labelledby="cards-h">
      <h2 id="cards-h" className="mb-1 text-2xl font-bold">🖨️ כרטיסי ברכה לפסח להדפסה</h2>
      <p className="mb-4 text-lg">ארבעה כרטיסים קטנים בדף A4: גוזרים לאורך הקווים ומצרפים למתנה. בוחרים ברכה מהרשימה (כפתור "לכרטיס"), או כותבים ברכה משלכם.</p>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <p className="rounded-xl bg-white p-3"><b>הברכה בכרטיס:</b> {text}</p>
          <label className="block font-bold">ברכה משלכם (לא חובה)
            <textarea value={own} maxLength={130} rows={3} onChange={e => setOwn(e.target.value)} placeholder="למשל: לסבא ולסבתא, תודה על ליל סדר נפלא..." className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-white p-3 text-lg font-normal" />
          </label>
          <Field label="מאת (לא חובה)" value={from} onChange={setFrom} maxLength={28} placeholder="למשל: האורחים שלכם" />
          <Choice label="עיצוב" value={theme} onChange={setTheme} options={[['color', 'צבעוני'], ['ink', 'חסכוני בדיו']]} />
          <div className="text-center"><button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-orange-800 px-6 text-xl font-bold text-white">🖨️ הדפסה או PDF</button></div>
        </div>
        <button type="button" onClick={() => setPrint(true)} aria-label="הדפסת כרטיסי הברכה" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{sheet}</button>
      </div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🪑 רעיון לשולחן הסדר: ברכה בכל צלחת</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li>מדפיסים דף כרטיסים אחד לכל ארבעה אורחים.</li>
        <li>הילדים כותבים על כל כרטיס "לכבוד" ואת השם של האורח, ומציירים בצד השני.</li>
        <li>מניחים כרטיס על כל צלחת, וכך כל אחד יודע איפה הוא יושב.</li>
        <li>לפני הארוחה כל אורח קורא בקול את הברכה שקיבל.</li>
      </ol>
    </section>

    {print && <PrintPreview title="כרטיסי ברכה לפסח" onClose={() => setPrint(false)}>
      <article className="buga-a4"><div className="print-art">{sheet}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לפסח: <Link className="font-bold underline" to="/holidays/pesach/seder">ליל הסדר לילדים</Link> · <Link className="font-bold underline" to="/holidays/pesach/afikoman">חיפוש אפיקומן</Link> · <Link className="font-bold underline" to="/holidays/blessings/pesach">ברכות ליל הסדר (קידוש, מצה ומרור)</Link> · <Link className="font-bold underline" to="/holidays/pesach/kindergarten-stories">סיפורים לפסח לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'ברכות לפסח מחפשים בעיקר בימים שלפני ליל הסדר: אורחים שרוצים לצרף כרטיס למתנה, הורים שנפרדים מהגננת ומהמורה לפני החופשה, ומי ששולח איחול למשפחה בוואטסאפ. כאן הברכות מסודרות לפי מי שמקבל, ורובן קצרות מספיק להודעה אחת.',
      'כל הברכות נכתבו במיוחד לעוגה בוגה, עם רמיזות לחג: מה נשתנה, אפיקומן, ים סוף, צפרדעים ואביב. מי שמחפש את ברכות ההלכה של ליל הסדר, כמו הקידוש והברכה על המצה, ימצא אותן בדף נפרד עם ניקוד והשמעה.',
    ]} faq={FAQ} related={[{ label: 'פסח לילדים', href: '/holidays/pesach' }, { label: 'ברכות ליל הסדר', href: '/holidays/blessings/pesach' }, { label: 'מחולל ברכות', href: '/greeting' }, { label: 'ברכות לפורים', href: '/holidays/purim/greetings' }]} /></div>
  </HolidayShell>
}
