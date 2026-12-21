import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/pesach/LearnArt'
import { StoryCard, BookletPages } from './HanukkahKindergartenStories'
import { PESACH_H } from '../../holidays/pesach'
import { PESACH_STORIES } from '../../data/pesachKindergartenStories'

// /holidays/pesach/kindergarten-stories: four original read-aloud Pesach stories for ages 4–6, on the same
// story card (questions, activity, read-aloud button) and A4 booklet as the Hanukkah stories.
const PATH = '/holidays/pesach/kindergarten-stories'

const FAQ = [
  { q: 'איזה סיפור לפסח מתאים לילדי גן?', a: 'לגיל 4–6 מתאים סיפור קצר עם דמות אחת ברורה והומור. כאן יש ארבעה סיפורים מקוריים: בצק שרצה להיות לחם גבוה והפך למצה, צפרדע שמחפשת מקום לישון בארמון של פרעה, ילד עם המון שאלות בליל הסדר, ואפיקומן שנעלם פעמיים.' },
  { q: 'יש כאן סיפור שמסביר למה אוכלים מצה?', a: 'כן. "הבצק שרצה להיות גבוה" מספר על היציאה ממצרים מנקודת המבט של הבצק: כולם ממהרים, אין זמן לתפוח, ובסוף נאפית מצה דקה ופריכה. הבצק והילד נחשון הומצאו לסיפור, אבל החיפזון והבצק שלא הספיק לתפוח מופיעים בסיפור יציאת מצרים בתורה.' },
  { q: 'כמה זמן אורך סיפור כזה?', a: 'הקראה אורכת כשלוש דקות. עם שאלות לשיחה ופעילות קטנה אחריה מגיעים ל־15–20 דקות, אורך של מפגש אחד. אפשר לשלב את סיפור הבצק עם המערך "למה המצה שטוחה", ואת סיפור האפיקומן עם "מחפשים את האפיקומן".' },
  { q: 'אפשר להקריא את הסיפורים בליל הסדר?', a: 'כן. "השאלה החמישית של אורי" מתאים לפני "מה נשתנה", וסיפור האפיקומן מתאים לזמן שבו הקטנים מתחילים להתעייף. כדאי להדפיס מראש, כדי שהילדים יוכלו גם לצייר לפני החג.' },
  { q: 'איך מדפיסים את הסיפור כחוברת?', a: 'לוחצים על "חוברת להדפסה" ליד הסיפור. מתקבלים שלושה דפי A4: כריכה עם מקום לציור ושני עמודי טקסט באותיות גדולות, ובכל עמוד תיבה לציור של הילד.' },
]

export default function PesachKindergartenStories() {
  const [print, setPrint] = useState(null)
  const story = PESACH_STORIES.find(s => s.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <HolidayShell h={PESACH_H} crumb="סיפורים לפסח לגן">
    <SEO title="סיפורים לפסח לגן — 4 סיפורים להקראה עם שאלות וחוברת להדפסה" description="ארבעה סיפורים מקוריים לפסח לילדי גן (גילאי 4–6): הבצק שרצה להיות גבוה, הצפרדע שחיפשה מקום לישון, השאלה החמישית של אורי והאפיקומן שנעלם פעמיים. לכל סיפור שאלות לשיחה, פעילות, כפתור הקראה וחוברת A4 עם מקום לציור. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="frogs" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📖 סיפורים לפסח לגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">ארבעה סיפורים קצרים להקראה, לגילי 4–6, על מצה, צפרדעים, שאלות ואפיקומן. אחרי כל סיפור יש שאלות לשיחה, פעילות קטנה וחוברת להדפסה עם מקום לציור של הילד.</p>
    <nav aria-label="קפיצה לסיפור" className="mb-8 flex flex-wrap justify-center gap-2">
      {PESACH_STORIES.map(s => <a key={s.id} href={`#s-${s.id}`} className={chip}>{s.emoji} {s.topic}</a>)}
    </nav>

    {PESACH_STORIES.map(s => <StoryCard key={s.id} s={s} onPrint={setPrint} />)}

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🐸 איך מקריאים סיפור לפסח</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li>מביאים חפץ מהסיפור: מצה, צפרדע מבד, הגדה או מפית לאפיקומן, ומניחים אותו במרכז המעגל.</li>
        <li>נותנים לילדים תפקיד: בכל פעם שקווקי מדברת כולם אומרים "קווה", ובכל "קנאק" מוחאים כף אחת.</li>
        <li>עוצרים לפני הסוף ושואלים: "מה אתם חושבים שיקרה?"</li>
        <li>אחרי הסיפור שואלים את שאלות השיחה, ומקבלים כל תשובה, גם ציור או הצבעה.</li>
        <li>שולחים את החוברת הביתה לפני החופשה, כדי שהילד יספר את הסיפור למשפחה.</li>
      </ol>
    </section>

    {story && <PrintPreview title={`חוברת: ${story.title}`} onClose={() => setPrint(null)}>
      <BookletPages s={story} of="לפסח" path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/holidays/pesach/circle-time">מפגש פסח בגן</Link> · <Link className="font-bold underline" to="/holidays/pesach/coloring">דפי צביעה לפסח</Link> · <Link className="font-bold underline" to="/booklets/pesach-gan">חוברת פסח לגן</Link> · <Link className="font-bold underline" to="/holidays/pesach/greetings">ברכות לפסח</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'סיפור לפסח לילדי גן צריך להיות קצר, ברור וקצת מצחיק, כי סיפור יציאת מצרים עצמו ארוך ויש בו רגעים מפחידים. ארבעת הסיפורים כאן נכתבו במיוחד לעוגה בוגה, וכל אחד מהם נכנס לחג מדלת אחרת: המצה, מכת צפרדע, ארבע הקושיות והאפיקומן.',
      'שני הסיפורים הראשונים מתרחשים במצרים של פעם, ושני האחרונים ליד שולחן הסדר של היום. כך אפשר לדבר עם הילדים גם על מה שקרה אז וגם על מה שיקרה אצלם בבית. את הסיפור המלא של יציאת מצרים, לילדים גדולים יותר, תמצאו בדף "לומדים על פסח".',
    ]} faq={FAQ} related={[{ label: 'מפגש פסח בגן', href: '/holidays/pesach/circle-time' }, { label: 'סיפור יציאת מצרים', href: '/holidays/pesach/learn/story' }, { label: 'חיפוש אפיקומן', href: '/holidays/pesach/afikoman' }, { label: 'סיפורים לפורים לגן', href: '/holidays/purim/kindergarten-stories' }]} /></div>
  </HolidayShell>
}
