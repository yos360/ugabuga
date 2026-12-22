import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import KidsTable from '../../kidstable/KidsTable'
import { HE } from '../../kidstable/he'
import { crossword, normalize } from '../../data/puzzleEngine'

const FAQ = [
  { q: 'לאיזה גיל החוברת מתאימה?', a: 'בערך מגיל 4 עד 11. הקטנים צובעים את העוגה ומחפשים דברים באולם, והגדולים פותרים תשבץ, תפזורת וחידות. אפשר להוריד מהחוברת עמודים שלא מתאימים.' },
  { q: 'כמה חוברות להכין?', a: 'חוברת לכל ילד בשולחן, ועוד שתיים או שלוש לילדים שיצטרפו. אם תכתבו את שמות הילדים, כל אחד יקבל שער עם השם שלו.' },
  { q: 'איך להדפיס ולכרוך?', a: 'שחור־לבן מספיק. מדפיסים, מהדקים פעמיים בצד ימין, ומניחים על הצלחת עם כמה צבעים. עדיף צבעי עיפרון או פנדה: טושים עלולים להכתים מפות ובגדים חגיגיים.' },
  { q: 'השמות של הזוג נשמרים אצלכם?', a: 'לא. החוברת נבנית בדפדפן שלכם, והשמות לא נשלחים לשום מקום.' },
]
export default function KidsBooklet() {
  return <div className="mx-auto max-w-6xl px-4 py-8" dir="rtl">
    <SEO title="חוברת לשולחן הילדים בחתונה — להדפסה עם שמות הזוג" description="חוברת פעילות לילדים בחתונה: כותבים את שמות בני הזוג ומדפיסים צביעה, תשבץ, תפזורת עם השמות, מבוך, חידות ודף ברכה. בחינם, בשחור־לבן." path="/wedding/kids-booklet" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חתונה', href: '/wedding' }, { label: 'חוברת לשולחן הילדים' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">🖍️ חוברת לשולחן הילדים בחתונה</h1>
    <p className="mx-auto mb-6 mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">כותבים את שמות הזוג, והחוברת נבנית סביבם: צביעה, תשבץ, תפזורת, מבוך וחידות. הילדים עסוקים, וההורים אוכלים בשקט.</p>
    <KidsTable t={HE} PrintPreview={PrintPreview} crossword={crossword} clean={w => normalize(w).replace(/[^א-ת]/g, '')} />
    <p className="mt-6 text-center">מארגנים חתונה? <Link className="font-bold underline" to="/rsvp/wedding">אישורי הגעה וסידור שולחנות</Link> · <Link className="font-bold underline" to="/wedding">מנהל החתונה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['ילדים בחתונה מחכים הרבה: לחופה, למנה ולמוזיקה. חוברת קטנה ליד הצלחת נותנת להם משהו שהוא רק שלהם. הדף ״בלשי החתונה״ שולח אותם לחפש פרח ורוד או מישהו שרוקד בלי נעליים, ומשחק הריבועים מתאים לשני ילדים שזה עתה נפגשו.', 'העמוד האחרון הוא ציור של הזוג וברכה בכתב יד. כדאי לשים ליד השולחן קופסה קטנה ולאסוף את הדפים בסוף הערב. כמה שנים אחר כך זו אחת המזכרות היפות מהאירוע.', 'מומלץ למנות מבוגר אחד או נערה אחת שיעברו ליד השולחן מדי פעם, עם דף הפתרונות וכמה צבעים רזרביים.']} faq={FAQ} related={[{ label: 'מנהל החתונה', href: '/wedding' }, { label: 'הזמנה לחתונה', href: '/invitation/wedding' }, { label: 'חינה', href: '/wedding/henna' }]} /></div>
  </div>
}
