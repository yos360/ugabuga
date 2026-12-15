import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import BugaClassroom from '../../classroom/board/BugaClassroom.jsx'

// "לוח הכיתה" (owner 16.12.2026): the Thinkabara Capy Classroom projector board, in Hebrew and free for now.
const FAQ = [
  { q: 'מה זה לוח הכיתה?', a: 'לוח למקרן או ללוח החכם שבונים בגרירה: טיימר, שעון, בוחר שמות, יוצר קבוצות, רמזור, מד רעש, משימת פתיחה, כרטיס יציאה ועוד עשרות כלים, יחד עם משחקי כיתה ותכנים מהאתר.' },
  { q: 'זה בחינם?', a: 'כן. כל הכלים, המשחקים והתבניות פתוחים בחינם, בלי הרשמה.' },
  { q: 'איפה הלוח נשמר?', a: 'בדפדפן במחשב שלכם. אפשר לשמור כמה לוחות, ולשתף לוח בקישור כדי לפתוח אותו במחשב של הכיתה.' },
  { q: 'אילו משחקים אפשר לשחק עם כל הכיתה?', a: 'לוח חידון, בינגו, איקס עיגול בקבוצות, משחק זיכרון, להציג או לצייר, מה הייתם מעדיפים, ארבע בשורה, תמונה מסתורית, מרוץ תרגילים ומילים מבולבלות.' },
]

export default function ClassBoard() {
  return <div className="mx-auto max-w-7xl px-3 py-4">
    <SEO title="לוח הכיתה — טיימר, בוחר שמות ומשחקי כיתה למקרן" description="לוח כיתה חינמי למקרן וללוח החכם: טיימר, בוחר שמות, קבוצות, רמזור, מד רעש, משימת פתיחה ו-10 משחקי כיתה. גוררים, משנים גודל ושומרים. בלי הרשמה." path="/classroom/board" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לכיתה', href: '/classroom' }, { label: 'לוח הכיתה' }]} />
    <h1 className="mb-3 text-3xl font-black">🎒 לוח הכיתה: כל הכלים למקרן במקום אחד</h1>
    <BugaClassroom />
    <div className="mt-10"><SeoBody paragraphs={[
      'לוח הכיתה של עוגה בוגה הוא מסך אחד למקרן או ללוח החכם. מוסיפים כלים, גוררים אותם למקום ומשנים גודל: טיימר, שעון, תאריך, מערכת שעות, בוחר שמות בלי חזרות, יוצר קבוצות, רמזור, עוצמת קול ומד רעש שמקשיב לכיתה.',
      'יש גם 10 משחקים לכל הכיתה ותבניות מוכנות: מפגש בוקר, משימת פתיחה עם טיימר, עבודה בקבוצות, יום מבחן, שעשועון, הפסקת תנועה וסוף היום. הכול בחינם.',
    ]} faq={FAQ} /></div>
  </div>
}
