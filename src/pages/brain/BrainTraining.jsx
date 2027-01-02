// /brain-training — the front door of "שכל חד" (owner, 29.12.2026: sold here for 30 shekels, 30 days). The room itself is a page of its own at /brain/
// (public/brain/, built by our private repo), so the buttons are plain links and not router links.
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import FreePaid from '../../components/ui/FreePaid'
import OpenPass from '../../components/ui/OpenPass'
import { OPEN_DAY, openPack } from '../../data/openNow'

const FAQ = [
  ['מה עושים בכל יום?', 'לומדים טריק אחד לזיכרון, משחקים חמישה משחקים קצרים, שומעים או קוראים פרק בתעלומה ועונים עליו על שלוש שאלות, ומסיימים בשתי דקות של שקט. בסך הכול בערך עשר דקות.'],
  ['כמה זה עולה?', 'היום הראשון בחינם, בלי הרשמה ובלי כרטיס אשראי. כל שלושים הימים עולים 30 ₪, בתשלום אחד. אין מנוי ושום דבר לא מתחדש.'],
  ['חייבים לעשות יום אחד בכל פעם?', 'לא. אחרי התשלום כל הימים פתוחים, ואפשר לעשות כמה ימים ברצף. אנחנו ממליצים על יום אחד בכל פעם, כי דברים נשמרים טוב יותר אחרי שנת לילה.'],
  ['למי זה מתאים?', 'למבוגרים בכל גיל: למי ששוכח שמות, למי שרוצה להתרכז, ולמי שפשוט אוהב חידות. האותיות גדולות ואין שעון שרץ.'],
  ['זה יעשה אותי חכם יותר?', 'המשחקים משפרים אתכם במשחקים, והטריקים עוזרים לזכור שמות, רשימות ומספרים ביום יום. אנחנו לא מבטיחים IQ גבוה יותר ולא הגנה ממחלה, כי אף אחד לא יכול להבטיח את זה ביושר.'],
  ['איך אדע אם משהו השתנה?', 'בימים 1, 8, 15, 22 ו־30 עושים אותם חמישה מבחנים קצרים, ורואים את המספרים שלכם זה ליד זה. משווים אתכם רק לעצמכם.'],
  ['מה יש בספרייה?', '17 ספרים ומדריכים קצרים שכתבנו: סיפורים כמו אליס בארץ הפלאות וטום סוייר, אנשים כמו הלן קלר ובנג׳מין פרנקלין, ומדריכים לזיכרון, להרגלים ולריכוז. כל אחד בפחות מרבע שעה.'],
  ['אפשר לעבור למכשיר אחר?', 'כן. אחרי התשלום יש ב"הספר שלי" קישור אישי שפותח הכול גם בטלפון או במחשב אחר. ההתקדמות עצמה נשמרת בכל מכשיר בנפרד.'],
]
const STEPS = [
  ['טריק לזיכרון', 'לשמות, לרשימות, למספרים ולמפתחות שנעלמים. ליד כל טריק כתוב על איזה מחקר הוא מבוסס.'],
  ['חמישה משחקים', 'אחד לכל כוח: זיכרון, ריכוז, עין, היגיון ומילים. יש שלושים משחקים, והם נעשים קשים יותר יחד איתכם.'],
  ['פרק בתעלומה', 'הפעמון של נחל אלון נעלם. פותרים את התיק רק אם זוכרים מי אמר מה.'],
  ['שתי דקות של שקט', 'מדיטציה קצרה, או תנועה עדינה על כיסא.'],
]
const Go = ({ children }) => <a href="/brain/" className="inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-[#173F4A] px-8 text-xl font-bold text-white">{children}</a>

export default function BrainTraining() {
  return <div dir="rtl" className="mx-auto max-w-4xl px-4 py-4 text-lg">
    <SEO title="שכל חד: אימון מוח למבוגרים ב־30 יום" description="אימון מוח בעברית: טריק לזיכרון, חמישה משחקים ופרק בתעלומה, בערך עשר דקות ביום. היום הראשון בחינם, בלי הרשמה ובלי כרטיס אשראי." path="/brain-training" image="/images/brain/cover.jpg"
      structuredData={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'שכל חד' }]} />
    <h1 className="text-3xl font-black sm:text-5xl">שכל חד: אימון מוח למבוגרים</h1>
    <p className="mt-2 text-xl">שלושים יום, בערך עשר דקות ביום. מתחילים בניסוי קטן: כמה מילים מתוך שמונה תזכרו לפי הסדר?</p>
    {openPack('brain') ? <div className="my-5"><OpenPass pack="brain" label="לפתוח את כל שלושים הימים בחינם" className="inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-[#173F4A] px-8 py-2 mb-2 text-center text-xl font-bold text-white" /></div> : <p className="my-5"><Go>להתחיל את היום הראשון, בחינם</Go></p>}
    <a href="/brain/"><img src="/images/brain/cover.jpg" width="1200" height="630" alt="שמונה קלפים עם ציורים: נר, רכבת, תפוח, מטרייה, מפתח, סירה, גיטרה ושעון. אפשר לזכור שמונה מילים?" className="h-auto w-full rounded-2xl" /></a>
    <h2 className="mt-9 text-2xl font-black">מה יש בכל יום</h2>
    <ol className="mt-3 grid gap-4 sm:grid-cols-2">{STEPS.map(([t, d], i) => <li key={t} className="border-t-2 border-slate-800 pt-3"><b className="block text-xl">{i + 1}. {t}</b>{d}</li>)}</ol>
    <h2 className="mt-9 text-2xl font-black">מה בחינם ומה בתשלום</h2>
    <FreePaid id="brain" className="my-4" />
    <h2 className="mt-9 text-2xl font-black">שאלות ותשובות</h2>
    {FAQ.map(([q, a]) => <div key={q} className="mt-4"><h3 className="text-xl font-bold">{q}</h3><p>{q === 'כמה זה עולה?' && openPack('brain') ? `עכשיו, בזמן שכולנו בבית: כל שלושים הימים פתוחים בחינם עד ${OPEN_DAY}, בלי כרטיס אשראי. בדרך כלל זה עולה 30 ₪, בתשלום אחד.` : a}</p></div>)}
    <p className="mt-6 text-base">זו תוכנית להרגלים ולא טיפול, והיא לא מאבחנת. אם הזיכרון או מצב הרוח מדאיגים אתכם, דברו עם רופא.</p>
    <p className="my-7 text-center"><Go>להתחיל את היום הראשון</Go></p>
  </div>
}
