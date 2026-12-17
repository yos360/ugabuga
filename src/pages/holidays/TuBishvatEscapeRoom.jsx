import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import { LockBoxes, Projector, PrintKit } from '../../components/holidays/EscapeRoomKit'
import { EscapeArt } from '../../components/tubishvat/EscapeArt'
import { Choice } from '../../components/printables/PrintableShell'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { codeOf } from '../../utils/escapeLock'
import { ESCAPE_STORY, ESCAPE_TRACKS, trackById, WRONG_MESSAGES } from '../../data/tuBishvatEscape'

// /holidays/tu-bishvat/escape-room: five stations about trees, fruit and the seven species, for kindergarten and for
// grades 3–6 — on the projector or on paper. The lock, projector and print kit are shared with the Hanukkah room.
const PATH = '/holidays/tu-bishvat/escape-room'
const THEME = {
  emoji: '🌳', forHoliday: 'לט״ו בשבט', ink: '#166534', StationArt: EscapeArt, story: ESCAPE_STORY, wrong: WRONG_MESSAGES,
  intro: { title: 'השתיל נעלם!', visual: { kind: 'sapling' }, label: 'שתיל בתוך תיבה נעולה' },
  prize: 'פרס בתיבה: שתיל או שקית זרעים ששותלים יחד בסיום, ואפשר להוסיף מדבקות.',
  found: 'השתיל והפרס מחכים לכם ב:',
}

const FAQ = [
  { q: 'לאיזה גיל מתאים חדר הבריחה לט״ו בשבט?', a: 'יש שתי רמות: גן חובה (גיל ⁦5–6⁩), עם ספירה, חיבור וחיסור קטנים בעזרת ציורים, וכיתות ג׳–ו׳, עם לוח השנה העברי, שבעת המינים, כפל וחיסור, טבעות בגזע וכתב סתרים. לכיתות א׳–ב׳ מתאימה רמת הגן כשהילדים קוראים את התחנות בעצמם.' },
  { q: 'איך מפעילים את החדר על המקרן?', a: 'בוחרים רמה ולוחצים "מצב מקרן". המסך עובר לטקסט גדול: מקריאים את הסיפור, הכיתה פותרת תחנה אחרי תחנה, ואתם מקלידים את התשובה, נותנים רמז או מציגים את הפתרון. כל ספרה נכנסת למנעול שבראש המסך, ובסוף מקלידים את הקוד.' },
  { q: 'מה יש בקובץ ההדפסה?', a: 'דף למורה או לגננת עם הסבר ותשובות, חמישה כרטיסי תחנה בגודל A4, דף מנעולים לקבוצות ודף של שישה כרטיסי קוד שמקפלים ומדביקים. רק בכרטיס של הקוד הנכון כתוב איפה הפרס, ולכן לא צריך לקנות מנעול.' },
  { q: 'כמה זמן לוקח החדר?', a: 'בגן ⁦15–20⁩ דקות, ובכיתות ג׳–ו׳ ⁦25–35⁩ דקות. ההכנה לוקחת כעשר דקות: תולים את התחנות ומכינים את כרטיסי המנעול.' },
  { q: 'מה שמים בתיבה?', a: 'הכי מתאים לחג: שתיל קטן, או שקית זרעים וכוסות עם אדמה, ושותלים יחד בסוף המשחק. אם מחלקים פירות יבשים, בודקים מראש אלרגיות. לילדים עד גיל 5 לא נותנים שקדים ואגוזים שלמים, כי יש סכנת חנק.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function TuBishvatEscapeRoom() {
  const [trackId, setTrackId] = useState('school')
  const [projector, setProjector] = useState(false)
  const [print, setPrint] = useState(false)
  const track = trackById(trackId)
  const close = useCallback(() => setProjector(false), [])
  return <HolidayShell h={TUBISHVAT_H} crumb="חדר בריחה לט״ו בשבט">
    <SEO title="חדר בריחה לט״ו בשבט לכיתה ולגן — על המקרן או להדפסה" description="חדר בריחה לט״ו בשבט מוכן להפעלה: 5 תחנות על עצים, פירות ושבעת המינים, רמה לגן חובה ורמה לכיתות ג׳–ו׳. מצב מקרן לכל הכיתה או הדפסה עם מנעול קוד מנייר ודף תשובות. בחינם, בלי הרשמה." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🔐 חדר בריחה לט״ו בשבט</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">השתיל של הגינה נעלם, והדוכיפת הסקרנית השאירה רק פתק. פותרים חמש תחנות על עצים, פירות ושבעת המינים, מוצאים את הקוד ופותחים את התיבה. על המקרן עם כל הכיתה, או בהדפסה עם מנעול מנייר.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת רמה" value={trackId} onChange={setTrackId} options={ESCAPE_TRACKS.map(t => [t.id, `${t.label} (${t.ages})`])} />
      <p className="mt-3 text-center"><b>{track.label}:</b> {track.stations.length} תחנות · {track.duration} · {track.skills}</p>
    </div>

    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setProjector(true)} className="min-h-[52px] rounded-2xl bg-slate-900 px-6 text-xl font-bold text-white">🖥️ מצב מקרן לכל הכיתה</button>
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-green-700 px-6 text-xl font-bold text-white">🖨️ הדפסה: תחנות + מנעול מנייר</button>
    </div>

    <h2 className="mb-3 text-2xl font-bold">🗺️ התחנות — {track.label}</h2>
    <ol className="mb-4 grid list-none gap-4 p-0 sm:grid-cols-2">
      {track.stations.map((s, i) => <li key={s.id} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow-sm">
        <h3 className="mb-2 text-xl font-bold">{s.icon} תחנה {i + 1}: {s.title}</h3>
        <div className="mb-2 h-44"><EscapeArt visual={s.visual} label={s.title} /></div>
        <p className="leading-relaxed">{s.story}</p>
        <p className="mt-1 font-bold">{s.question}</p>
      </li>)}
    </ol>
    <div className="mb-10 rounded-2xl border-2 border-[var(--border)] bg-slate-900 p-4 text-white">
      <p className="mb-2 text-center font-bold">כך נראה המנעול: ספרה מכל תחנה, לפי הסדר</p>
      <LockBoxes track={track} />
      <details className="mt-3 text-center"><summary className="cursor-pointer font-bold text-yellow-300">למורה: הקוד והתשובות</summary>
        <p className="mt-2">הקוד: <bdi dir="ltr" className="font-black">{codeOf(track)}</bdi></p>
        <ul className="mt-1 space-y-1">{track.stations.map((s, i) => <li key={s.id}>{i + 1}. {s.title}: {s.solution}</li>)}</ul>
      </details>
    </div>

    <section className="mb-8 grid gap-4 md:grid-cols-2">
      <div className="rounded-3xl border-2 border-[var(--border)] bg-green-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">👩‍🏫 למורה ולגננת: על המקרן</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מחלקים את הכיתה ל־⁦3–5⁩ קבוצות, ונותנים לכל קבוצה דף מנעול.</li>
          <li>פותחים את מצב המקרן ומקריאים את הפתק של הדוכיפת.</li>
          <li>בכל תחנה הקבוצות פותרות בשקט וכותבות ספרה. אחר כך קבוצה אחת אומרת את התשובה ומסבירה איך הגיעה אליה.</li>
          <li>נתקעו? כפתור "רמז" מוסיף רמז אחד בכל פעם.</li>
          <li>בסוף מקלידים את הקוד, פותחים תיבה אמיתית עם שתיל ושותלים אותו יחד.</li>
        </ol>
      </div>
      <div className="rounded-3xl border-2 border-[var(--border)] bg-yellow-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">🖨️ להדפסה: בכיתה, בחצר ובבית</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מדפיסים: דף למנחה עם התשובות, כרטיס A4 לכל תחנה, דף מנעולים וכרטיסי הקוד.</li>
          <li>תולים את התחנות ליד עצים ועציצים בחצר. אם צפוי גשם, תולים במסדרון או בכיתה.</li>
          <li>מקפלים את הכנף של כל כרטיס קוד על ההודעה, ובכרטיס הנכון כותבים איפה השתיל.</li>
          <li>כל קבוצה פותחת כרטיס אחד בלבד. טעו? מחכים דקה, בודקים ומנסים שוב.</li>
          <li>בבית: הורה אחד שומר על התיבה, והילדים פותרים יחד לפני סדר ט״ו בשבט.</li>
        </ol>
      </div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5">
      <h2 className="mb-2 text-2xl font-bold">🪵 מה לומדים בדרך?</h2>
      <ul className="list-disc space-y-1 pr-5 leading-relaxed">
        <li><b>ט״ו הוא 15:</b> האות ט היא 9 והאות ו היא 6, ולכן ט״ו בשבט הוא היום החמישה־עשר בחודש.</li>
        <li><b>שבעת המינים:</b> חיטה, שעורה, גפן, תאנה, רימון, זית ותמר. תפוז, תפוח ובננה גדלים בארץ, אבל הם לא ברשימה.</li>
        <li><b>טבעות בגזע:</b> ברוב העצים בארץ נוספת בדרך כלל טבעת אחת בשנה: חלק בהיר שגדל מהר וחלק כהה שגדל לאט.</li>
      </ul>
      <p className="mt-3 leading-relaxed">רוצים חדר נוסף? ב<Link className="font-bold underline" to="/tools/escape-rooms/tu-bishvat-seeds">זרעי ט״ו בשבט</Link> פותחים כספת עם זרעי קסם. ולחימום לפני המשחק יש <Link className="font-bold underline" to="/holidays/tu-bishvat/quiz">חידון ט״ו בשבט</Link> ו<Link className="font-bold underline" to="/holidays/tu-bishvat/math">חשבון של ט״ו בשבט</Link>.</p>
    </section>

    {projector && <Projector theme={THEME} track={track} onClose={close} />}
    {print && <PrintPreview title={`חדר בריחה לט״ו בשבט — ${track.label}`} onClose={() => setPrint(false)}><PrintKit theme={THEME} track={track} /></PrintPreview>}

    <div className="mt-10"><SeoBody paragraphs={[
      'חדר בריחה לט״ו בשבט הוא פעילות מוכנה לשיעור אחד, שמחברת את החג עם חשבון, טבע ועברית. בכל תחנה מסתתרת ספרה אחת, וחמש הספרות יחד פותחות את התיבה שבה מחכה השתיל.',
      'ברמת גן חובה סופרים רימונים על העץ, מחברים תאנים משתי סלסלות, מחפשים עציצים ריקים ומכירים את שבעת המינים. בכיתות ג׳–ו׳ מחשבים ימים בלוח השנה העברי, ממיינים ארגזים בשוק, פותרים בעיה בשני שלבים, קוראים את גיל העץ לפי הטבעות ומפענחים כתב סתרים.',
      'אפשר לשחק על המקרן עם טיימר ורמזים, או להדפיס את התחנות ולתלות אותן בחצר. בסיום שותלים את השתיל שבתיבה, וכך המשחק נגמר במה שהחג הזה מדבר עליו.',
    ]} faq={FAQ} related={[{ label: 'ט״ו בשבט לילדים', href: '/holidays/tu-bishvat' }, { label: 'חשבון של ט״ו בשבט', href: '/holidays/tu-bishvat/math' }, { label: 'תפזורת ט״ו בשבט', href: '/holidays/tu-bishvat/word-search' }, { label: 'חדרי בריחה לילדים', href: '/tools/escape-rooms' }, { label: 'פעילויות לט״ו בשבט', href: '/holidays/tu-bishvat/what-to-do' }]} /></div>
  </HolidayShell>
}
