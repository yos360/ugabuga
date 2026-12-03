import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { Field } from '../../components/printables/PrintableShell'
import { CardSheet } from '../../components/printables/NovyGodSheets'
import { PATH, GREETINGS_PATH, RU_PATH, NEXT, GREETINGS, HEBREW_WISHES } from '../../data/novyGod'
import { NovyGodMore } from './NovyGodTopic'

// /holidays/novy-god/greetings: how to greet on Novy God. Russian greetings with Hebrew-letter
// pronunciation and meaning, ready Hebrew wishes to copy, and a printable card.

const GROUPS = [
  { id: 'before', title: 'לפני החג (עד 31 בדצמבר בערב)', note: 'בימים שלפני נובי גוד לא אומרים עדיין "שנה טובה". מברכים "לקראת החג".' },
  { id: 'main', title: 'בחצות ובימים שאחרי', note: 'הברכה המרכזית. אפשר לומר אותה מחצות ועד אמצע ינואר.' },
  { id: 'wish', title: 'איחולים להוסיף אחרי הברכה', note: 'מתאימים לכרטיס, להודעה או להרמת כוסית.' },
  { id: 'kids', title: 'משפטים של ילדים', note: 'מה אומרים לדד מורוז ובמסיבת היולקה.' },
]

const FAQ = [
  { q: 'איך אומרים שנה טובה ברוסית?', a: 'С Новым годом! נהגה: ס נוֹבִים גוֹדוֹם. זו הברכה המרכזית של נובי גוד, ומשמעותה המילולית "עם השנה החדשה".' },
  { q: 'מה עונים כשמברכים אותי "С Новым годом"?', a: 'עונים באותה ברכה, "С Новым годом!", או "И вас тоже!" (אִי וָאס טוֹזֶ׳ה), כלומר "גם אתכם". אפשר גם לענות בעברית: "נובי גוד שמח גם לכם".' },
  { q: 'מה ההבדל בין "С наступающим" ל"С Новым годом"?', a: '"С наступающим!" (ס נַסטוּפָּיוּשְׁצִ׳ים) אומרים לפני החג, והפירוש הוא "לקראת החג המתקרב". "С Новым годом!" אומרים מחצות והלאה, כשהשנה החדשה כבר נכנסה.' },
  { q: 'איך מברכים נובי גוד בעברית?', a: 'פשוט "נובי גוד שמח!" או "שנה אזרחית טובה". רבים משלבים: "נובי גוד שמח, С Новым годом!".' },
  { q: 'מה כותבים בכרטיס ברכה לנובי גוד?', a: 'פותחים ב"С Новым годом!" ומוסיפים איחול אישי אחד או שניים: בריאות, אושר, הצלחה, שלום בבית. ברכה קצרה וחמה עדיפה על ברכה ארוכה.' },
  { q: 'עד מתי מברכים נובי גוד שמח?', a: 'נהוג לברך עד "השנה החדשה הישנה", בליל 13 בינואר. אחרי זה כבר חוזרים לשגרה.' },
]

function Copy({ text }) {
  const [ok, setOk] = useState(false)
  return <button type="button" onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1800) })} className="min-h-[44px] shrink-0 rounded-xl border-2 border-[var(--border)] bg-white px-3 text-base font-bold">{ok ? '✓ הועתק' : '📋 העתקה'}</button>
}

export default function NovyGodGreetings() {
  const [to, setTo] = useState(''), [from, setFrom] = useState(''), [print, setPrint] = useState(false)
  const cardNode = <CardSheet lang="he" to={to.trim()} from={from.trim()} />
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="ברכות לנובי גוד: ברוסית עם תעתיק ובעברית להעתקה" description="איך מברכים בנובי גוד: С Новым годом (ס נובים גודום) ועוד 11 ברכות ברוסית עם הגייה בעברית ופירוש, 8 ברכות בעברית להעתקה, וכרטיס ברכה להדפסה. בחינם." path={GREETINGS_PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חגים', href: '/holidays' }, { label: 'נובי גוד', href: PATH }, { label: 'ברכות' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">💬 ברכות לנובי גוד</h1>
    <p className="mx-auto mb-4 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">ברוסית, עם הגייה באותיות עבריות ופירוש, ובעברית להעתקה להודעה או לכרטיס.</p>
    <p className="mx-auto mb-8 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-sky-50 p-4 text-lg leading-relaxed" data-quick-answer><b>בקצרה: </b>בנובי גוד מברכים <b lang="ru" dir="ltr">С Новым годом!</b> (ס נוֹבִים גוֹדוֹם), כלומר "שנה טובה". לפני החג אומרים <b lang="ru" dir="ltr">С наступающим!</b> (ס נַסטוּפָּיוּשְׁצִ׳ים). בעברית: "נובי גוד שמח". ערב נובי גוד {NEXT.year} חל ב{NEXT.eveLabel}.</p>

    {GROUPS.map(g => <section key={g.id} className="mb-8" aria-labelledby={'g-' + g.id}>
      <h2 id={'g-' + g.id} className="mb-1 text-2xl font-bold sm:text-3xl">{g.title}</h2>
      <p className="mb-3 text-base text-[var(--muted-foreground)]">{g.note}</p>
      <ul className="space-y-3">{GREETINGS.filter(x => x.when === g.id).map(x => <li key={x.ru} className="flex items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-white p-4">
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-black" lang="ru" dir="ltr" style={{ textAlign: 'right' }}>{x.ru}</p>
          <p className="text-lg">{x.say}</p>
          <p className="text-base text-[var(--muted-foreground)]">{x.he}</p>
        </div>
        <Copy text={x.ru} />
      </li>)}</ul>
    </section>)}

    <section className="mb-8" aria-labelledby="he-wishes">
      <h2 id="he-wishes" className="mb-3 text-2xl font-bold sm:text-3xl">✍️ ברכות לנובי גוד בעברית, להעתקה</h2>
      <ul className="space-y-3">{HEBREW_WISHES.map(w => <li key={w.for} className="flex items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-white p-4">
        <div className="min-w-0 flex-1"><h3 className="text-lg font-bold">{w.for}</h3><p className="text-lg leading-relaxed">{w.text}</p></div>
        <Copy text={w.text} />
      </li>)}</ul>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5" aria-labelledby="card-h">
      <h2 id="card-h" className="mb-1 text-2xl font-bold sm:text-3xl">💌 כרטיס ברכה להדפסה</h2>
      <p className="mb-4 text-lg">שני כרטיסים בדף A4, לצביעה. כותבים למי ומאת, מדפיסים וגוזרים.</p>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <Field label="בשביל (לא חובה)" value={to} onChange={setTo} maxLength={22} placeholder="למי הכרטיס" />
          <Field label="מאת (לא חובה)" value={from} onChange={setFrom} maxLength={22} placeholder="השם שלכם" />
          <div className="text-center"><button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-amber-600 px-6 text-xl font-bold text-white">🖨️ הדפסת הכרטיס</button></div>
        </div>
        <button type="button" onClick={() => setPrint(true)} aria-label="הדפסת הכרטיס" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{cardNode}</button>
      </div>
    </section>

    {print && <PrintPreview title="כרטיס ברכה לנובי גוד" onClose={() => setPrint(false)}>
      <article className="buga-a4"><div className="print-art">{cardNode}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
    </PrintPreview>}

    <NovyGodMore skip={GREETINGS_PATH} />
    <p className="mt-8 text-center text-lg">עוד בנושא: <Link className="font-bold underline" to={PATH}>מה זה נובי גוד: הסבר מלא ודפים להדפסה</Link> · <Link className="font-bold underline" to={RU_PATH}>Новый год на русском</Link> · <Link className="font-bold underline" to="/holidays">כל החגים</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'ברכה אחת ברוסית מספיקה כדי לשמח סבתא, שכן או חברה לעבודה: "С Новым годом!". בעמוד הזה כל ברכה כתובה שלוש פעמים, באותיות רוסיות להעתקה, באותיות עבריות כדי שתדעו איך להגות אותה, ובתרגום. כך אפשר גם לכתוב את הברכה נכון בכרטיס וגם לומר אותה בקול.',
    ]} faq={FAQ} related={[{ label: 'נובי גוד', href: PATH }, { label: 'חגים', href: '/holidays' }]} /></div>
  </div>
}
