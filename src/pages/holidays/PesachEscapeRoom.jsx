import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import { LockBoxes, Projector, PrintKit } from '../../components/holidays/EscapeRoomKit'
import { EscapeArt } from '../../components/pesach/EscapeArt'
import { Choice } from '../../components/printables/PrintableShell'
import { PESACH_H } from '../../holidays/pesach'
import { codeOf } from '../../utils/escapeLock'
import { ESCAPE_STORY, ESCAPE_TRACKS, trackById, WRONG_MESSAGES } from '../../data/pesachEscape'

// /holidays/pesach/escape-room: five stations that follow the Exodus in order, for kindergarten and for grades 3–6 —
// on the projector or on paper. The lock, projector and print kit are shared with the other holiday rooms.
const PATH = '/holidays/pesach/escape-room'
const THEME = {
  emoji: '🫓', forHoliday: 'לפסח', ink: '#b45309', StationArt: EscapeArt, story: ESCAPE_STORY, wrong: WRONG_MESSAGES,
  intro: { title: 'האפיקומן ננעל!', visual: { kind: 'box' }, label: 'אפיקומן בתוך תיבה נעולה' },
  prize: 'פרס בתיבה: האפיקומן עצמו (מצה עטופה במפית), ולידו הפתעה קטנה לכל ילד, כמו מדבקות, צפרדע מנייר או ממתק כשר לפסח (בודקים אלרגיות מראש).',
  found: 'האפיקומן והפרס מחכים לכם ב:',
}

const FAQ = [
  { q: 'לאיזה גיל מתאים חדר הבריחה לפסח?', a: 'יש שתי רמות: גן חובה (גיל ⁦5–6⁩), עם ספירה וחיסור קטן בעזרת ציורים, וכיתות ג׳–ו׳, עם כפל וחיסור, סדר עשר המכות, לוח השנה העברי, צופן אתב״ש ושאלה על יחץ. לכיתות א׳–ב׳ מתאימה רמת הגן כשהילדים קוראים את התחנות בעצמם.' },
  { q: 'אפשר לשחק בחדר הבריחה בליל הסדר?', a: 'כן. מדפיסים את התחנות ומחביאים אותן בבית לפני הסדר, ובמקום לחפש אפיקומן רגיל הילדים פותרים את התחנות ומוצאים את הקוד. רמת הגן מתאימה לילדים צעירים עם עזרה של מבוגר, ורמת ג׳–ו׳ לבני דודים גדולים.' },
  { q: 'איך מפעילים את החדר על המקרן?', a: 'בוחרים רמה ולוחצים "מצב מקרן". המסך עובר לטקסט גדול: מקריאים את הפתק של הצפרדע השובבה, הכיתה פותרת תחנה אחרי תחנה, ואתם מקלידים את התשובה, נותנים רמז או מציגים את הפתרון. כל ספרה נכנסת למנעול שבראש המסך, ובסוף מקלידים את הקוד.' },
  { q: 'מה יש בקובץ ההדפסה?', a: 'דף למורה או להורה עם הסבר ותשובות, חמישה כרטיסי תחנה בגודל A4, דף מנעולים לקבוצות ודף של שישה כרטיסי קוד שמקפלים ומדביקים. רק בכרטיס של הקוד הנכון כתוב איפה האפיקומן, ולכן לא צריך לקנות מנעול.' },
  { q: 'כמה זמן לוקח החדר?', a: 'בגן ⁦15–20⁩ דקות, ובכיתות ג׳–ו׳ ⁦25–35⁩ דקות. ההכנה לוקחת כעשר דקות: תולים את התחנות ומכינים את כרטיסי המנעול. זו פעילות טובה ליום האחרון לפני חופשת פסח.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function PesachEscapeRoom() {
  const [trackId, setTrackId] = useState('school')
  const [projector, setProjector] = useState(false)
  const [print, setPrint] = useState(false)
  const track = trackById(trackId)
  const close = useCallback(() => setProjector(false), [])
  return <HolidayShell h={PESACH_H} crumb="חדר בריחה לפסח">
    <SEO title="חדר בריחה לפסח לכיתה, לגן ולליל הסדר — על המקרן או להדפסה" description="חדר בריחה לפסח מוכן להפעלה: 5 תחנות לפי סיפור יציאת מצרים, רמה לגן חובה ורמה לכיתות ג׳–ו׳. מצב מקרן לכל הכיתה, או חדר בריחה לפסח להדפסה עם מנעול קוד מנייר ודף תשובות — גם במקום חיפוש אפיקומן." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🔐 חדר בריחה לפסח</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">האפיקומן ננעל בתיבה, והצפרדע השובבה השאירה רק פתק. עוברים על סיפור יציאת מצרים בחמש תחנות, מהלבנים של פרעה ועד ליל הסדר, מוצאים את הקוד ופותחים את התיבה. על המקרן עם כל הכיתה, או בהדפסה עם מנעול מנייר.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת רמה" value={trackId} onChange={setTrackId} options={ESCAPE_TRACKS.map(t => [t.id, `${t.label} (${t.ages})`])} />
      <p className="mt-3 text-center"><b>{track.label}:</b> {track.stations.length} תחנות · {track.duration} · {track.skills}</p>
    </div>

    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setProjector(true)} className="min-h-[52px] rounded-2xl bg-slate-900 px-6 text-xl font-bold text-white">🖥️ מצב מקרן לכל הכיתה</button>
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-amber-700 px-6 text-xl font-bold text-white">🖨️ הדפסה: תחנות + מנעול מנייר</button>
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
      <div className="rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">👩‍🏫 למורה ולגננת: על המקרן</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מחלקים את הכיתה ל־⁦3–5⁩ קבוצות, ונותנים לכל קבוצה דף מנעול.</li>
          <li>פותחים את מצב המקרן ומקריאים את הפתק של הצפרדע השובבה.</li>
          <li>בכל תחנה הקבוצות פותרות בשקט וכותבות ספרה. אחר כך קבוצה אחת אומרת את התשובה ומסבירה איך הגיעה אליה.</li>
          <li>נתקעו? כפתור "רמז" מוסיף רמז אחד בכל פעם.</li>
          <li>בסוף מקלידים את הקוד, פותחים תיבה אמיתית ומוציאים את האפיקומן.</li>
        </ol>
      </div>
      <div className="rounded-3xl border-2 border-[var(--border)] bg-yellow-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">🍷 להדפסה: בכיתה ובליל הסדר</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מדפיסים: דף למנחה עם התשובות, כרטיס A4 לכל תחנה, דף מנעולים וכרטיסי הקוד.</li>
          <li>תולים או מחביאים את התחנות לפי סדר הסיפור בפינות שונות של הכיתה או של הבית.</li>
          <li>מקפלים את הכנף של כל כרטיס קוד על ההודעה, ובכרטיס הנכון כותבים איפה האפיקומן.</li>
          <li>כל קבוצה פותחת כרטיס אחד בלבד. טעו? מחכים דקה, בודקים ומנסים שוב.</li>
          <li>בליל הסדר: אחרי "יחץ" המבוגר מחביא את האפיקומן ואת התחנות, והילדים פותרים לפני "צפון".</li>
        </ol>
      </div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5">
      <h2 className="mb-2 text-2xl font-bold">📜 מה לומדים בדרך?</h2>
      <ul className="list-disc space-y-1 pr-5 leading-relaxed">
        <li><b>סיפור יציאת מצרים לפי הסדר:</b> העבדות והלבנים, משה בתיבה על היאור, עשר המכות, קריעת ים סוף וליל הסדר.</li>
        <li><b>דצ״ך עד״ש באח״ב:</b> הסימן של רבי יהודה מההגדה, שעוזר לזכור את עשר המכות לפי הסדר.</li>
        <li><b>ט״ו בניסן:</b> האות ט היא 9 והאות ו היא 6, ולכן יציאת מצרים וליל הסדר חלים ביום ה־15 בחודש ניסן.</li>
        <li><b>יחץ:</b> שוברים את המצה האמצעית, ואת החצי הגדול מחביאים לאפיקומן.</li>
      </ul>
      <p className="mt-3 leading-relaxed">אחרי המשחק כדאי לקרוא את <Link className="font-bold underline" to="/holidays/pesach/learn">סיפור יציאת מצרים לילדים</Link>, להכין <Link className="font-bold underline" to="/holidays/pesach/afikoman">רמזים לחיפוש אפיקומן</Link> או לשחק ב<Link className="font-bold underline" to="/holidays/pesach/quiz">חידון פסח</Link>.</p>
    </section>

    {projector && <Projector theme={THEME} track={track} onClose={close} />}
    {print && <PrintPreview title={`חדר בריחה לפסח — ${track.label}`} onClose={() => setPrint(false)}><PrintKit theme={THEME} track={track} /></PrintPreview>}

    <div className="mt-10"><SeoBody paragraphs={[
      'חדר בריחה לפסח הוא פעילות מוכנה לשיעור אחד לפני חופשת פסח, או למשחק משפחתי בליל הסדר, שמחברת את סיפור יציאת מצרים עם חשבון, עברית וחשיבה. בכל תחנה מסתתרת ספרה אחת, וחמש הספרות יחד פותחות את התיבה שבה מחכה האפיקומן.',
      'ברמת גן חובה סופרים לבנים שבנו העבדים, דגים ליד התיבה של משה, צפרדעים בחדר ואנשים שעוברים בים סוף, ומגלים כמה כוסות נשארו מלאות. בכיתות ג׳–ו׳ פותרים בעיית כפל על הקיר של פרעה, מוצאים את מכת חושך בסימן דצ״ך עד״ש באח״ב, סופרים ימים בלוח של חודש ניסן, מפענחים פתק בצופן אתב״ש ומחשבים כמה מצות נשארו שלמות אחרי יחץ.',
      'אפשר לשחק על המקרן עם טיימר ורמזים, או להדפיס חדר בריחה לפסח עם דף מנעולים, כרטיסי קוד מנייר ודף תשובות. בסיום פותחים את התיבה ומוציאים את האפיקומן.',
    ]} faq={FAQ} related={[{ label: 'פסח לילדים', href: '/holidays/pesach' }, { label: 'לומדים על פסח', href: '/holidays/pesach/learn' }, { label: 'חיפוש אפיקומן', href: '/holidays/pesach/afikoman' }, { label: 'חידון פסח', href: '/holidays/pesach/quiz' }, { label: 'תפזורת פסח', href: '/holidays/pesach/word-search' }, { label: 'חשבון של פסח', href: '/holidays/pesach/math' }, { label: 'חדר בריחה לפורים', href: '/holidays/purim/escape-room' }]} /></div>
  </HolidayShell>
}
