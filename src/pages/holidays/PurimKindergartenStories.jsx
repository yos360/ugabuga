import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/purim/LearnArt'
import { StoryCard, BookletPages } from './HanukkahKindergartenStories'
import { PURIM_H } from '../../holidays/purim'
import { PURIM_STORIES } from '../../data/purimKindergartenStories'

// /holidays/purim/kindergarten-stories: four original read-aloud Purim stories for ages 4–6, on the same
// story card (questions, activity, read-aloud button) and A4 booklet as the Hanukkah stories.
const PATH = '/holidays/purim/kindergarten-stories'

const FAQ = [
  { q: 'איזה סיפורים לפורים מתאימים לילדי גן?', a: 'לגיל 4–6 מתאימים סיפורים קצרים עם דמות אחת ברורה, בעיה פשוטה ופתרון חם. כאן יש ארבעה סיפורים מקוריים: ילדה שהרעש של הרעשנים חזק לה מדי, ילד שלא מצליח לבחור תחפושת וממציא אחת חדשה, משלוח מנות שהגיע לשכן בודד, וילדה שמחופשת לאסתר ומגלה מה זה אומץ.' },
  { q: 'כמה זמן אורך סיפור כזה?', a: 'הקראה של סיפור אורכת כשלוש דקות. עם שיחה על השאלות ופעילות קטנה אחריו אפשר להקדיש 15–20 דקות, מה שמתאים למפגש מעגל. אפשר לשלב סיפור עם אחד ממערכי המפגש לפורים באותו יום.' },
  { q: 'איך מדפיסים את הסיפור כחוברת?', a: 'לוחצים על "חוברת להדפסה" ליד הסיפור. מתקבלים שלושה דפי A4: כריכה עם מקום לציור ושני עמודי טקסט באותיות גדולות, ובכל עמוד תיבה לציור של הילד.' },
  { q: 'אפשר להשמיע את הסיפור בקול?', a: 'כן. לחצו על כפתור הרמקול ליד הכותרת והדפדפן יקריא את הסיפור בעברית, אם יש במכשיר קול עברי. הקול הממוחשב לא מחליף הקראה של גננת או הורה, אבל עוזר בבית או בפינת האזנה.' },
  { q: 'יש סיפור שמסביר את סיפור המגילה?', a: 'הסיפור "אסתר הקטנה של הגן" מספר בקצרה על אסתר שנכנסה אל המלך למרות שפחדה. את סיפור המגילה כולו, בגובה העיניים, אפשר לקרוא בדף "לומדים על פורים", ולהציג אותו בגן עם המערך "סיפור המגילה בבובות".' },
]

export default function PurimKindergartenStories() {
  const [print, setPrint] = useState(null)
  const story = PURIM_STORIES.find(s => s.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <HolidayShell h={PURIM_H} crumb="סיפורים לפורים לגן">
    <SEO title="סיפורים לפורים לגן — 4 סיפורים להקראה עם שאלות וחוברת להדפסה" description="ארבעה סיפורים מקוריים לפורים לילדי גן (גילאי 4–6): הרעשן השקט של נועה, התחפושת של עידו, משלוח המנות שהגיע לדלת הלא נכונה, ואסתר הקטנה של הגן. לכל סיפור שאלות לשיחה, פעילות, כפתור הקראה וחוברת A4 עם מקום לציור. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="masks" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📖 סיפורים לפורים לגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">ארבעה סיפורים קצרים להקראה בגן, לגילי 4–6, על רעשנים, תחפושות, נתינה ואומץ. אחרי כל סיפור יש שאלות לשיחה, פעילות קטנה וחוברת להדפסה עם מקום לציור של הילד.</p>
    <nav aria-label="קפיצה לסיפור" className="mb-8 flex flex-wrap justify-center gap-2">
      {PURIM_STORIES.map(s => <a key={s.id} href={`#s-${s.id}`} className={chip}>{s.emoji} {s.topic}</a>)}
    </nav>

    {PURIM_STORIES.map(s => <StoryCard key={s.id} s={s} onPrint={setPrint} />)}

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🎭 איך מקריאים סיפור לפורים</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li>מביאים למעגל חפץ מהסיפור: רעשן, כתר, מסכה או סל קטן, ומניחים אותו במרכז.</li>
        <li>קוראים לאט ובקולות שונים לכל דמות, ועוצרים רגע אחרי רגעים חשובים.</li>
        <li>שואלים באמצע "מה אתם חושבים שיקרה?" ונותנים לילדים לנחש.</li>
        <li>אחרי הסיפור שואלים את שאלות השיחה, ומקבלים כל תשובה, גם בלי מילים: ציור או הצבעה.</li>
        <li>עוברים לפעילות הקטנה, ומשאירים אחר כך את החוברת בפינת הקריאה.</li>
      </ol>
    </section>

    {story && <PrintPreview title={`חוברת: ${story.title}`} onClose={() => setPrint(null)}>
      <BookletPages s={story} of="לפורים" path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/holidays/purim/circle-time">מפגש פורים בגן</Link> · <Link className="font-bold underline" to="/holidays/purim/greetings">ברכות ופתקים למשלוח מנות</Link> · <Link className="font-bold underline" to="/holidays/purim/coloring">דפי צביעה לפורים</Link> · <Link className="font-bold underline" to="/booklets/purim-gan">חוברת פורים לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'סיפורים לפורים לגן מחפשים גננות והורים בשבועות שלפני החג: משהו קצר ושמח, שמתאים לגיל 4–6 ופותח שיחה. הסיפורים כאן נכתבו במיוחד לעוגה בוגה, וכל אחד מהם סובב סביב רעיון אחד של החג: לחגוג כל אחד בדרך שלו, להמציא במקום לבחור, לשמח מישהו במשלוח מנות, ולהיות אמיצים כמו אסתר גם כשמפחדים.',
      'לכל סיפור יש עלילה ברורה עם התחלה, בעיה ופתרון, חמש שאלות לשיחה ופעילות קטנה אחת עם חומרים פשוטים. אפשר להקריא בקול, להשמיע בכפתור, או להדפיס חוברת A4 קטנה בגופן גדול עם תיבת ציור בכל עמוד.',
    ]} faq={FAQ} related={[{ label: 'מפגש פורים בגן', href: '/holidays/purim/circle-time' }, { label: 'לומדים על פורים', href: '/holidays/purim/learn' }, { label: 'פעילויות לפורים', href: '/holidays/purim/what-to-do' }, { label: 'סיפורים לט״ו בשבט לגן', href: '/holidays/tu-bishvat/kindergarten-stories' }]} /></div>
  </HolidayShell>
}
