// /tools/memory-movie — סרט זיכרונות מתמונות (owner 27.12.2026): the 3D memory movie maker, with Hebrew texts and our own instrumental music.
// The engine (src/tools/memorymovie) is the same as on thinkabara.com/movie. Free up to 10 photos, then one payment by size (functions/api/pay/_packs.js).
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import FreePaid from '../../components/ui/FreePaid'
import '../../studio/studio-fonts.css'
import '../../tools/videostudio/he-fonts.css'
import '../../tools/memorymovie/movie.css'

const MovieMaker = lazy(() => import('../../tools/memorymovie/MovieMaker'))
const FAQ = [
  ['כמה זה עולה?', 'סרט עם עד 10 תמונות וסרטונים הוא בחינם, באיכות Full HD ובלי הרשמה, כמה פעמים שרוצים. בסרט חינם יש שורה קטנה של עוגה בוגה למטה וסיום של 5 שניות. סרט גדול יותר, נקי לגמרי, הוא בתשלום אחד: 10 ₪ לעד 30 תמונות, 30 ₪ לעד 100 ו־50 ₪ לעד 200. אין מנוי.'],
  ['אפשר לראות את כל הסרט לפני שמשלמים?', 'כן. בונים את הסרט המלא עם כל התמונות, צופים בו מההתחלה ועד הסוף, ורק אז מחליטים.'],
  ['איזו מוזיקה יש?', 'מוזיקה מקורית שלנו, בלי מילים: ים תיכוני, חסידי, ניגון שקט, דיפ האוס, אפרו האוס, ראפ, דאבסטפ, טראנס, אמביאנט, פסנתר מרגש ומוזיקה עצובה לסרט זיכרון. אפשר גם להעלות שיר משלכם, אם מותר לכם להשתמש בו.'],
  ['התמונות עולות לאינטרנט?', 'לא. התמונות, הסרטונים והשירים נשארים במכשיר שלכם, וגם הסרט המוכן נוצר אצלכם.'],
  ['התמונות מתחלפות לפי הקצב?', 'כן. המחולל מוצא את הקצב של השיר, גם של שיר שהעליתם, ומחליף תמונות עליו.'],
  ['אפשר להקליט ברכה?', 'כן. לוחצים על תמונה ומקליטים עד דקה. המוזיקה נחלשת כשמדברים, והתמונה נשארת על המסך עד סוף הברכה.'],
  ['מה קורה אם סוגרים את העמוד באמצע?', 'הסרט נשמר בדפדפן הזה. חוזרים מאותו מכשיר וממשיכים. אפשר גם לשמור קובץ פרויקט ולפתוח אותו במחשב אחר.'],
  ['אפשר להקרין את הסרט באולם?', 'כן. מקבלים קובץ MP4 רגיל ב־Full HD. לטלוויזיה ולמקרן בוחרים רוחב, לטלפון גובה, ויש גם ריבוע.'],
  ['כמה זמן לוקחת השמירה?', 'במחשב טוב בערך כמו אורך הסרט. בטלפון זה יכול לקחת פי כמה. רואים כמה זמן נשאר, וצריך להשאיר את העמוד פתוח.'],
]
export default function MemoryMovie() {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(true), [])
  const wait = <p className="mm grid min-h-[60vh] place-items-center rounded-3xl text-xl font-bold">טוענים את מחולל הסרטים…</p>
  return <div dir="rtl" className="mm-page px-3 py-4 sm:px-4">
    <SEO title="סרט מתמונות עם מוזיקה בחינם: פתיח, עיצוב וסיום" description="מכינים סרט זיכרונות מהתמונות שלכם: פתיח קולנועי, עיצוב בתלת־ממד ומוזיקה מקורית. ליום הולדת, בר מצווה, חתונה או לזכר. עד 10 תמונות בחינם." path="/tools/memory-movie"
      structuredData={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'סרט זיכרונות' }]} />
      <h1 className="text-3xl font-black sm:text-4xl">🎥 סרט זיכרונות מהתמונות שלכם</h1>
      <p className="mt-1 mb-3 text-lg">חמישה צעדים קצרים: פתיח, עיצוב, תמונות, מוזיקה, והסרט מוכן. <b>עד 10 תמונות בחינם, ב־Full HD ובלי הרשמה.</b></p>
      {on ? <Suspense fallback={wait}><MovieMaker /></Suspense> : wait}
    </div>
    <div className="mx-auto max-w-3xl text-lg">
      <FreePaid id="movie30" className="my-6" />
      <h2 className="mt-8 text-2xl font-black">איך מכינים סרט מתמונות</h2>
      <ol className="mt-2 list-decimal space-y-2 ps-6">
        <li><b>בוחרים פתיח</b> ורואים אותו מיד: מקרן ישן בעליית הגג, קופסת זיכרונות שנפתחת, שם שנכתב בחול, אבק זהב ועוד.</li>
        <li><b>בוחרים עיצוב:</b> חמים, מסיבה, אלגנטי, לזכר, אלבום או בית ספר. תמונות לדוגמה מראות איך זה נראה.</li>
        <li><b>מוסיפים את התמונות</b>, כולן בבת אחת, אומרים לכבוד מה הסרט וכותבים שם. אפשר גם סרטונים.</li>
        <li><b>בוחרים מוזיקה</b> מהשירים המקוריים שלנו, או מעלים שיר משלכם.</li>
        <li><b>צופים ושומרים.</b> לוחצים על תמונה כדי להחליף, לסובב, להזיז או לכתוב עליה. הקובץ מוכן לשליחה בוואטסאפ או להקרנה.</li>
      </ol>
      <h2 className="mt-8 text-2xl font-black">לאיזה אירוע זה מתאים</h2>
      <ul className="mt-2 list-disc space-y-2 ps-6">
        <li><b>בר ובת מצווה:</b> מתחילים בתמונה מבית החולים וממשיכים עד היום. שיר חסידי או ים תיכוני מרים את האולם.</li>
        <li><b>יום הולדת עגול:</b> תמונות מכל עשור, ומשפט קצר על כל תקופה. ברכה מוקלטת מהנכדים באמצע עושה את כל ההבדל.</li>
        <li><b>חתונה וחינה:</b> כמה תמונות שלו, כמה שלה, ואז הסיפור המשותף.</li>
        <li><b>לזכר:</b> אור נרות, קצב איטי ומוזיקה שקטה, לאזכרה או ליום הזיכרון.</li>
        <li><b>סוף שנה בכיתה:</b> לוח וגירים, ושם הילד על כל תמונה.</li>
      </ul>
      <h2 className="mt-8 text-2xl font-black">ארבע עצות לסרט שזוכרים</h2>
      <ul className="mt-2 list-disc space-y-2 ps-6">
        <li>פותחים בפנים, לא בנוף. התמונה הראשונה קובעת את ההרגשה.</li>
        <li>הולכים לפי סדר הזמן. כפתור אחד מסדר את התמונות לפי התאריך שבו צולמו.</li>
        <li>כותבים משהו שרק המשפחה מכירה: כינוי, שם של רחוב, בדיחה.</li>
        <li>30 עד 40 תמונות הן בערך שלוש עד ארבע דקות, אורך שנוח לראות באירוע.</li>
      </ul>
      <p className="mt-4">רוצים לחתוך סרטונים ולהוסיף גרפיקה? פותחים את <Link to="/tools/video-maker" className="font-bold underline">סטודיו הווידאו</Link>.</p>
      <h2 className="mt-8 text-2xl font-black">שאלות ותשובות</h2>
      {FAQ.map(([q, a]) => <details key={q} className="mt-2 rounded-2xl border-2 border-slate-200 bg-white p-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2">{a}</p></details>)}
    </div>
  </div>
}
