import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody,{faqSchema} from '../../components/ui/SeoBody'
import PartySlidesStudio from '../../party-slides/PartySlidesStudio'
import { DECKS } from '../../party-slides/decks.js'

const PATH='/tools/party-slides'
const TITLE='ערב מצגות מצחיק עם חברים – 10 מצגות מוכנות לעריכה'
const DESC='מחולל מצגות לערב חברים ומשפחה: 10 מצגות מקוריות, חידונים מצחיקים, פרסים ודיונים. עריכת כיתוב וצבעים, הצגה על המסך או הורדת PPTX לעריכה.'
const FAQ=[
 {q:'מה זה ערב מצגות מצחיק?',a:'ערב חברים עם מצגות קצרות ומשעשעות. בוחרים חידון חברים, ויכוח מצחיק, טקס פרסים או מצגת סיכום שנה, ומציגים בתורות. שומרים על הומור מפרגן ומאפשרים לדלג על כל שאלה.'},
 {q:'האם אפשר להוריד מצגת PowerPoint אמיתית?',a:'כן. הקובץ הוא PPTX ביחס מסך רחב 16:9, עם טקסט וצורות שאפשר לערוך בעצמם, לא סדרת תמונות שטוחות. אפשר לפתוח ב־PowerPoint או ב־LibreOffice Impress.'},
 {q:'מה אפשר לערוך במצגת?',a:'משנים את כותרות השקופיות, השאלות, שם הקבוצה או המארחים, צבעים וסגנון. ניתן להוסיף, למחוק ולהזיז שקופיות ולראות תוצאה בזמן אמת.'},
 {q:'כמה עולה להשתמש במחולל?',a:'גרסת ההדגמה הנוכחית חינמית וללא הרשמה או תשלום. העריכות והקובץ נוצרים במכשיר שלכם, וכדי לשמור עותק יש להוריד את המצגת.'},
 {q:'איך שומרים על אווירה שמחה ולא מביכה?',a:'בוחרים שאלות על מצבים דמיוניים, חטיפים, סיפורים וכוחות־על חיוביים. נמנעים מדירוג אנשים לפי מראה או ערך, וכל אחד יכול לדלג על שאלה.'},
 {q:'איך עובד משחק הניחושים?',a:'מציגים רמז ונותנים לקבוצה לנחש, ורק אחר כך חושפים את התשובה. בקובץ ההורדה יש שקופיות נפרדות לחלק מהתשובות.'},
]
const appSchema={'@context':'https://schema.org','@type':'WebApplication',name:'סטודיו למצגות מסיבה',description:DESC,url:'https://ugabuga.co.il'+PATH,applicationCategory:'EntertainmentApplication',operatingSystem:'Any (web browser)',isAccessibleForFree:true,offers:{'@type':'Offer',price:0,priceCurrency:'ILS'},publisher:{'@type':'Organization',name:'עוגה בוגה',url:'https://ugabuga.co.il'}}
export default function PartySlides(){return <div className="mx-auto max-w-6xl px-3 sm:px-5 py-6" dir="rtl">
 <SEO title={TITLE} description={DESC} path={PATH} image="/img/party-slides-pin-he.png" structuredData={[appSchema,faqSchema(FAQ)]}/>
 <Breadcrumbs items={[{label:'ראשי',href:'/'},{label:'כלים',href:'/tools'},{label:'ערב מצגות'}]}/>
 <h1 className="text-center text-3xl sm:text-5xl font-black mb-3">ערב מצגות מצחיק עם חברים</h1>
 <p className="text-center max-w-3xl mx-auto text-lg">עשר מצגות מוכנות למשחק עם חברים או משפחה, מחידון חברים וטקס פרסים ועד ערב יצירה וסיכום שנה. עורכים כל שקופית ומציגים או מורידים מצגת אמיתית.</p>
 <PartySlidesStudio language="he"/>
 <section className="max-w-4xl mx-auto my-10"><h2 className="text-2xl font-black mb-4">10 רעיונות לערב מצגות שמוכנים להפעלה</h2>
 <div className="grid gap-3 sm:grid-cols-2">{DECKS.he.map(d=><article key={d.id} className="rounded-xl p-4 bg-[var(--card)] border border-[var(--border)]"><h3 className="font-bold text-lg">{d.title}</h3><p>{d.description}</p><p className="text-sm mt-2"><b>למשל:</b> {d.slides[1].body}</p></article>)}</div>
 <h2 className="text-2xl font-black mt-8 mb-3">איך מארגנים ערב מצגות?</h2>
 <ol className="list-decimal list-inside space-y-2"><li>בוחרים מצגת שמתאימה לקבוצה, למשל חידון החברים או טקס פרסים.</li><li>מוסיפים כיתוב אישי ומחליפים צבעים, כותרות ושאלות.</li><li>מציגים על המסך בפורמט 16:9, או מורידים PPTX לעריכה ולהקרנה במחשב אחר.</li><li>עוברים בתור, משלבים את כולם ורק מפרגנים.</li></ol>
 <SeoBody faq={FAQ} related={[{label:'כלים לכל המשפחה',href:'/tools'},{label:'טריוויה',href:'/tools/trivia-quiz'},{label:'מחולל בינגו',href:'/tools/bingo-maker'}]}/>
 </section>
 </div>}
