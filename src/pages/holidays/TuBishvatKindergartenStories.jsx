import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/tubishvat/LearnArt'
import { StoryCard, BookletPages } from './HanukkahKindergartenStories'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { TUBISHVAT_STORIES } from '../../data/tuBishvatKindergartenStories'

// /holidays/tu-bishvat/kindergarten-stories: four original read-aloud Tu BiShvat stories for ages 4–6, on the same
// story card (questions, activity, read-aloud button) and A4 booklet as the Hanukkah stories.
const PATH = '/holidays/tu-bishvat/kindergarten-stories'

const FAQ = [
  { q: 'איזה סיפורים לט״ו בשבט מתאימים לילדי גן?', a: 'לגיל 4–6 מתאימים סיפורים קצרים עם דמות אחת ברורה, בעיה פשוטה ופתרון חם. כאן יש ארבעה סיפורים מקוריים: שקדייה שמתעוררת ראשונה ופוחדת שהקדימה, גרעין שמלמד ילד לחכות, סבא שנוטע חרוב בשביל הנכדים, וציפור שמוצאת בית בעץ הזית של הגן.' },
  { q: 'כמה זמן אורך סיפור כזה?', a: 'הקראה של סיפור אורכת כשלוש דקות. עם שיחה על השאלות ופעילות קטנה אחריו אפשר להקדיש 15–20 דקות, מה שמתאים למפגש מעגל. אפשר לשלב סיפור עם אחד ממערכי המפגש לט״ו בשבט באותו יום.' },
  { q: 'איך מדפיסים את הסיפור כחוברת?', a: 'לוחצים על "חוברת להדפסה" ליד הסיפור. מתקבלים שלושה דפי A4: כריכה עם מקום לציור ושני עמודי טקסט באותיות גדולות, ובכל עמוד תיבה לציור של הילד.' },
  { q: 'אפשר להשמיע את הסיפור בקול?', a: 'כן. לחצו על כפתור הרמקול ליד הכותרת והדפדפן יקריא את הסיפור בעברית, אם יש במכשיר קול עברי. הקול הממוחשב לא מחליף הקראה של גננת או הורה, אבל עוזר בבית או בפינת האזנה.' },
  { q: 'הסיפור על סבא והחרוב מבוסס על משהו?', a: 'הוא נכתב בהשראת סיפור עתיק מהתלמוד על חוני המעגל, שפגש איש זקן נוטע עץ חרוב בשביל הדורות הבאים. את הסיפור המקורי, בגרסה לתלמידים, אפשר לקרוא בסיכום "למה אוכלים פירות יבשים".' },
]

export default function TuBishvatKindergartenStories() {
  const [print, setPrint] = useState(null)
  const story = TUBISHVAT_STORIES.find(s => s.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <HolidayShell h={TUBISHVAT_H} crumb="סיפורים לט״ו בשבט לגן">
    <SEO title="סיפורים לט״ו בשבט לגן — 4 סיפורים להקראה עם שאלות וחוברת להדפסה" description="ארבעה סיפורים מקוריים לט״ו בשבט לילדי גן (גילאי 4–6): השקדייה שהתעוררה ראשונה, הגרעין שלמד לחכות, סבא ועץ החרוב, והקן בעץ הזית. לכל סיפור שאלות לשיחה, פעילות, כפתור הקראה וחוברת A4 עם מקום לציור. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="almond" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📖 סיפורים לט״ו בשבט לגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">ארבעה סיפורים קצרים להקראה בגן, לגילי 4–6, על עצים, זרעים ומי שגר בהם. אחרי כל סיפור יש שאלות לשיחה, פעילות קטנה וחוברת להדפסה עם מקום לציור של הילד.</p>
    <nav aria-label="קפיצה לסיפור" className="mb-8 flex flex-wrap justify-center gap-2">
      {TUBISHVAT_STORIES.map(s => <a key={s.id} href={`#s-${s.id}`} className={chip}>{s.emoji} {s.topic}</a>)}
    </nav>

    {TUBISHVAT_STORIES.map(s => <StoryCard key={s.id} s={s} onPrint={setPrint} />)}

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🌳 איך מקריאים סיפור לט״ו בשבט</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li>מביאים למעגל חפץ מהסיפור: ענף, זרע, פרי חרוב או קן ריק שמצאתם, ומניחים אותו במרכז.</li>
        <li>קוראים לאט ובקולות שונים לכל דמות, ועוצרים רגע אחרי רגעים חשובים.</li>
        <li>שואלים באמצע "מה אתם חושבים שיקרה?" ונותנים לילדים לנחש.</li>
        <li>אחרי הסיפור שואלים את שאלות השיחה, ומקבלים כל תשובה, גם בלי מילים: ציור או הצבעה.</li>
        <li>עוברים לפעילות הקטנה, ומשאירים אחר כך את החוברת בפינת הקריאה.</li>
      </ol>
    </section>

    {story && <PrintPreview title={`חוברת: ${story.title}`} onClose={() => setPrint(null)}>
      <BookletPages s={story} of="לט״ו בשבט" path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/holidays/tu-bishvat/circle-time">מפגש ט״ו בשבט בגן</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/seven-species">שבעת המינים</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/coloring">דפי צביעה לט״ו בשבט</Link> · <Link className="font-bold underline" to="/booklets/tu-bishvat-gan">חוברת ט״ו בשבט לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'סיפורים לט״ו בשבט לגן מחפשים גננות והורים בשבועות שלפני החג: משהו קצר וחם, שמתאים לגיל 4–6 ופותח שיחה על עצים ועל הטבע. הסיפורים כאן נכתבו במיוחד לעוגה בוגה, וכל אחד מהם סובב סביב רעיון אחד של החג: השקדייה שפורחת ראשונה, הסבלנות של זרע מתחת לאדמה, נטיעה בשביל הדורות הבאים, והעץ כבית לבעלי חיים.',
      'לכל סיפור יש עלילה ברורה עם התחלה, בעיה ופתרון, חמש שאלות לשיחה ופעילות קטנה אחת עם חומרים פשוטים. אפשר להקריא בקול, להשמיע בכפתור, או להדפיס חוברת A4 קטנה בגופן גדול עם תיבת ציור בכל עמוד.',
    ]} faq={FAQ} related={[{ label: 'מפגש ט״ו בשבט בגן', href: '/holidays/tu-bishvat/circle-time' }, { label: 'לומדים על ט״ו בשבט', href: '/holidays/tu-bishvat/learn' }, { label: 'פעילויות לט״ו בשבט', href: '/holidays/tu-bishvat/what-to-do' }, { label: 'סיפורי חנוכה לגן', href: '/holidays/hanukkah/kindergarten-stories' }]} /></div>
  </HolidayShell>
}
