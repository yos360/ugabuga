import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import { LockBoxes, Projector, PrintKit } from '../../components/holidays/EscapeRoomKit'
import { EscapeArt } from '../../components/purim/EscapeArt'
import { Choice } from '../../components/printables/PrintableShell'
import { PURIM_H } from '../../holidays/purim'
import { codeOf } from '../../utils/escapeLock'
import { ESCAPE_STORY, ESCAPE_TRACKS, trackById, WRONG_MESSAGES } from '../../data/purimEscape'


// /holidays/purim/escape-room: five stations that follow the Megillah in order, for kindergarten and for grades 3–6 —
// on the projector or on paper. The lock, projector and print kit are shared with the Hanukkah and Tu BiShvat rooms.
const PATH = '/holidays/purim/escape-room'
const THEME = {
  emoji: '🎭', forHoliday: 'לפורים', ink: '#6b21a8', StationArt: EscapeArt, story: ESCAPE_STORY, wrong: WRONG_MESSAGES,
  intro: { title: 'הרעשנים ננעלו!', visual: { kind: 'box' }, label: 'רעשנים בתוך תיבה נעולה' },
  prize: 'פרס בתיבה: רעשנים לכל הכיתה, או אוזני המן לחלוקה (בודקים אלרגיות מראש). אפשר גם מדבקות או מסכות לצביעה.',
  found: 'הרעשנים והפרס מחכים לכם ב:',
}

const FAQ = [
  { q: 'לאיזה גיל מתאים חדר הבריחה לפורים?', a: 'יש שתי רמות: גן חובה (גיל ⁦5–6⁩), עם ספירה וחיסור קטן בעזרת ציורים, וכיתות ג׳–ו׳, עם כפל וחיסור, ציר זמן, צופן אתב״ש, לוח השנה העברי וקריאה הפוכה. לכיתות א׳–ב׳ מתאימה רמת הגן כשהילדים קוראים את התחנות בעצמם.' },
  { q: 'איך מפעילים את החדר על המקרן?', a: 'בוחרים רמה ולוחצים "מצב מקרן". המסך עובר לטקסט גדול: מקריאים את הפתק של הליצן המבולבל, הכיתה פותרת תחנה אחרי תחנה, ואתם מקלידים את התשובה, נותנים רמז או מציגים את הפתרון. כל ספרה נכנסת למנעול שבראש המסך, ובסוף מקלידים את הקוד.' },
  { q: 'מה יש בקובץ ההדפסה?', a: 'דף למורה או לגננת עם הסבר ותשובות, חמישה כרטיסי תחנה בגודל A4, דף מנעולים לקבוצות ודף של שישה כרטיסי קוד שמקפלים ומדביקים. רק בכרטיס של הקוד הנכון כתוב איפה הפרס, ולכן לא צריך לקנות מנעול.' },
  { q: 'במה החדר הזה שונה מ"המגילה שהתבלבלה"?', a: 'חדר הבריחה "המגילה שהתבלבלה" הוא חדר אחד לגילאי ⁦10–12⁩ על המקרן. כאן יש שתי רמות, לגן ולכיתות ג׳–ו׳, התחנות עוברות על סיפור המגילה לפי הסדר, ואפשר להדפיס הכול ולשחק בלי מסך.' },
  { q: 'כמה זמן לוקח החדר?', a: 'בגן ⁦15–20⁩ דקות, ובכיתות ג׳–ו׳ ⁦25–35⁩ דקות. ההכנה לוקחת כעשר דקות: תולים את התחנות ומכינים את כרטיסי המנעול. זו פעילות טובה למסיבת פורים בכיתה או לבוקר שלפני קריאת המגילה.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function PurimEscapeRoom() {
  const [trackId, setTrackId] = useState('school')
  const [projector, setProjector] = useState(false)
  const [print, setPrint] = useState(false)
  const track = trackById(trackId)
  const close = useCallback(() => setProjector(false), [])
  return <HolidayShell h={PURIM_H} crumb="חדר בריחה לפורים">
    <SEO title="חדר בריחה לפורים לכיתה ולגן — על המקרן או להדפסה" description="חדר בריחה לפורים מוכן להפעלה: 5 תחנות לפי סיפור המגילה, רמה לגן חובה ורמה לכיתות ג׳–ו׳. מצב מקרן לכל הכיתה, או חדר בריחה לפורים להדפסה עם מנעול קוד מנייר ודף תשובות. בחינם, בלי הרשמה." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🔐 חדר בריחה לפורים</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">כל הרעשנים של הכיתה ננעלו בתיבה, והליצן המבולבל השאיר רק פתק. עוברים על סיפור המגילה בחמש תחנות, מהמשתה של אחשוורוש ועד "ונהפוך הוא", מוצאים את הקוד ופותחים את התיבה. על המקרן עם כל הכיתה, או בהדפסה עם מנעול מנייר.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת רמה" value={trackId} onChange={setTrackId} options={ESCAPE_TRACKS.map(t => [t.id, `${t.label} (${t.ages})`])} />
      <p className="mt-3 text-center"><b>{track.label}:</b> {track.stations.length} תחנות · {track.duration} · {track.skills}</p>
    </div>

    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setProjector(true)} className="min-h-[52px] rounded-2xl bg-slate-900 px-6 text-xl font-bold text-white">🖥️ מצב מקרן לכל הכיתה</button>
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-purple-700 px-6 text-xl font-bold text-white">🖨️ הדפסה: תחנות + מנעול מנייר</button>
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
      <div className="rounded-3xl border-2 border-[var(--border)] bg-purple-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">👩‍🏫 למורה ולגננת: על המקרן</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מחלקים את הכיתה ל־⁦3–5⁩ קבוצות, ונותנים לכל קבוצה דף מנעול.</li>
          <li>פותחים את מצב המקרן ומקריאים את הפתק של הליצן המבולבל.</li>
          <li>בכל תחנה הקבוצות פותרות בשקט וכותבות ספרה. אחר כך קבוצה אחת אומרת את התשובה ומסבירה איך הגיעה אליה.</li>
          <li>נתקעו? כפתור "רמז" מוסיף רמז אחד בכל פעם.</li>
          <li>בסוף מקלידים את הקוד, פותחים תיבה אמיתית עם רעשנים ומרעישים יחד.</li>
        </ol>
      </div>
      <div className="rounded-3xl border-2 border-[var(--border)] bg-yellow-50 p-5">
        <h2 className="mb-2 text-2xl font-bold">🖨️ להדפסה: בכיתה, במסיבה ובבית</h2>
        <ol className="list-decimal space-y-1 pr-5 leading-relaxed">
          <li>מדפיסים: דף למנחה עם התשובות, כרטיס A4 לכל תחנה, דף מנעולים וכרטיסי הקוד.</li>
          <li>תולים את התחנות לפי סדר המגילה בפינות שונות של הכיתה או של הבית.</li>
          <li>מקפלים את הכנף של כל כרטיס קוד על ההודעה, ובכרטיס הנכון כותבים איפה הרעשנים.</li>
          <li>כל קבוצה פותחת כרטיס אחד בלבד. טעו? מחכים דקה, בודקים ומנסים שוב.</li>
          <li>בבית: הורה אחד שומר על התיבה, והילדים פותרים יחד, בתחפושות, לפני סעודת פורים.</li>
        </ol>
      </div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5">
      <h2 className="mb-2 text-2xl font-bold">📜 מה לומדים בדרך?</h2>
      <ul className="list-disc space-y-1 pr-5 leading-relaxed">
        <li><b>סיפור המגילה לפי הסדר:</b> המשתה בשושן, אסתר שנבחרה למלכה, מרדכי ששמע את בגתן ותרש, הפור של המן, והבקשה של אסתר שהפכה הכול.</li>
        <li><b>פור = גורל:</b> המן הפיל פור, כלומר עשה הגרלה, כדי לבחור יום. משם בא השם "פורים".</li>
        <li><b>י״ד באדר:</b> האות י היא 10 והאות ד היא 4, ולכן פורים חל ביום ה־14 בחודש אדר. בירושלים חוגגים יום אחד אחר כך, בשושן פורים.</li>
        <li><b>אתב״ש:</b> צופן עברי עתיק, שבו א מתחלפת ב־ת, ב ב־ש, וכך הלאה.</li>
      </ul>
      <p className="mt-3 leading-relaxed">רוצים חדר נוסף? ב<Link className="font-bold underline" to="/tools/escape-rooms/purim-megillah-mixup">המגילה שהתבלבלה</Link> יש חדר בריחה אחר לפורים, על המקרן, לגילאי ⁦10–12⁩. ולפני המשחק כדאי לקרוא את <Link className="font-bold underline" to="/holidays/purim/learn">סיפור המגילה לילדים</Link> או לשחק ב<Link className="font-bold underline" to="/holidays/purim/quiz">חידון פורים</Link>.</p>
    </section>

    {projector && <Projector theme={THEME} track={track} onClose={close} />}
    {print && <PrintPreview title={`חדר בריחה לפורים — ${track.label}`} onClose={() => setPrint(false)}><PrintKit theme={THEME} track={track} /></PrintPreview>}

    <div className="mt-10"><SeoBody paragraphs={[
      'חדר בריחה לפורים הוא פעילות מוכנה לשיעור אחד או למסיבת פורים בכיתה, שמחברת את סיפור המגילה עם חשבון, עברית וחשיבה. בכל תחנה מסתתרת ספרה אחת, וחמש הספרות יחד פותחות את התיבה שבה מחכים הרעשנים.',
      'ברמת גן חובה סופרים גביעים במשתה של אחשוורוש, אבנים טובות בכתר של אסתר ונקודות על הקובייה, ומגלים כמה אוזני המן נשארו במשלוח המנות. בכיתות ג׳–ו׳ פותרים בעיית כפל במשתה, מחשבים שנים על ציר זמן, מפענחים פתק בצופן אתב״ש, סופרים ימים בלוח של חודש אדר וקוראים מילה הפוכה, כמו ב"ונהפוך הוא".',
      'אפשר לשחק על המקרן עם טיימר ורמזים, או להדפיס חדר בריחה לפורים עם דף מנעולים, כרטיסי קוד מנייר ודף תשובות. בסיום פותחים את התיבה ומרעישים יחד ברעשנים.',
    ]} faq={FAQ} related={[{ label: 'פורים לילדים', href: '/holidays/purim' }, { label: 'מגילת אסתר לילדים', href: '/holidays/purim/learn' }, { label: 'חידון פורים', href: '/holidays/purim/quiz' }, { label: 'תפזורת פורים', href: '/holidays/purim/word-search' }, { label: 'חשבון של פורים', href: '/holidays/purim/math' }, { label: 'חדר בריחה: המגילה שהתבלבלה', href: '/tools/escape-rooms/purim-megillah-mixup' }]} /></div>
  </HolidayShell>
}
