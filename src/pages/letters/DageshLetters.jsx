import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { DAGESH_PAIRS, DAGESH_WORDS, withoutDot } from '../../data/dageshLetters'

// /letters/dagesh: ב כ פ with and without the dot — memory aids, a screen check, poster and sorting sheet.
const PATH = '/letters/dagesh'

const AIDS = [
  { emoji: '🛑', title: 'נקודה = עצור', text: 'בּ, כּ, פּ: האוויר נעצר ויוצא בבת אחת. אי אפשר למשוך את הצליל. בלי נקודה האוויר ממשיך: אפשר למשוך ולמשוך, כמו רוח.' },
  { emoji: '🎈', title: 'הנקודה היא פקק', text: 'כשיש פקק באות, הצליל קופץ החוצה. הורידו את הפקק, והאוויר בורח לאט: ווווו, חחחח, פפפפ רכה.' },
  { emoji: '✋', title: 'בודקים על כף היד', text: 'מחזיקים יד מול הפה. ב־פּ מרגישים מכה קטנה של אוויר, וב־פ בלי נקודה רוח ארוכה.' },
  { emoji: '🚪', title: 'ראש וסוף', text: 'בראש המילה האות בדרך כלל עם נקודה: בַּיִת, כֶּלֶב, פִּיל. בסוף המילה כמעט תמיד בלי: זְאֵב, מֶלֶךְ, קוֹף.' },
]

const FAQ = [
  { q: 'אילו אותיות משנות צליל עם נקודה?', a: 'בעברית של היום שלוש: בּ נשמעת כמו בבית ו־ב בלי נקודה כמו בזאב; כּ כמו בכלב ו־כ כמו במכונית; פּ כמו בפיל ו־פ כמו בספר. גם ג, ד ות מקבלות לפעמים נקודה, אבל הצליל שלהן לא משתנה.' },
  { q: 'איזה תומך זיכרון עוזר לזכור אותיות דגושות ורפות?', a: 'נקודה היא עצור: האוויר נעצר והצליל קצר. בלי נקודה האוויר ממשיך ואפשר למשוך את הצליל. הילד בודק את זה על עצמו, ולכן לא צריך לזכור כלל בעל פה.' },
  { q: 'מתי שמים נקודה באותיות ב, כ, פ?', a: 'בדרך כלל בראש מילה, ובדרך כלל לא בסופה. באמצע מילה יש כללים שלומדים בכיתות גבוהות יותר, ובכיתה א׳ מספיק להקשיב לצליל ולהסתכל על הנקודה.' },
  { q: 'מה ההבדל בין אות דגושה לאות רפה?', a: 'אות דגושה היא אות עם נקודה בתוכה, ואות רפה היא אותה אות בלי הנקודה. בכיתה א׳ אפשר פשוט לומר "עם נקודה" ו"בלי נקודה".' },
]

const btn = 'min-h-[48px] rounded-xl border-2 border-[var(--border)] bg-white px-5 font-bold'
const card = 'mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5 sketch-shadow-sm'
const a4Card = { border: '1.5px solid #999', borderRadius: 8, padding: '3mm', lineHeight: 1.5 }

function Check() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const w = DAGESH_WORDS[i]
  const next = () => { setI((i + 1) % DAGESH_WORDS.length); setPick(null) }
  return <div className="text-center">
    <div className="text-6xl" aria-hidden="true">{w.emoji}</div>
    <p className="my-2 text-5xl font-bold">{pick === null ? withoutDot(w) : w.word}</p>
    <p className="mb-3 text-lg">אומרים בקול. האות <b>{w.letter}</b> במילה הזאת, עם נקודה או בלי?</p>
    <div className="flex flex-wrap justify-center gap-3">
      <button type="button" disabled={pick !== null} onClick={() => setPick(true)} className={btn}>🛑 עם נקודה</button>
      <button type="button" disabled={pick !== null} onClick={() => setPick(false)} className={btn}>🌬️ בלי נקודה</button>
    </div>
    <p role="status" className="mt-3 min-h-[2rem] text-lg font-bold">{pick !== null && `${pick === w.dot ? 'נכון!' : 'לא הפעם.'} ${w.dot ? 'יש נקודה, הצליל נעצר.' : 'אין נקודה, הצליל נמשך.'}`}</p>
    {pick !== null && <button type="button" onClick={next} className={btn}>מילה הבאה ←</button>}
  </div>
}

const Sheet = ({ answers }) => <article className="buga-a4">
  <h2 style={{ fontSize: 24, margin: '0 0 2mm' }}>{answers ? 'דף תשובות: ' : ''}עם נקודה או בלי?</h2>
  <p style={{ fontSize: 16, margin: '0 0 4mm' }}>{answers ? 'המילים עם הנקודות במקום.' : 'אומרים את המילה. אם הצליל של האות שבעיגול נעצר, מוסיפים לה נקודה. אם הוא נמשך, משאירים בלי.'}</p>
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4mm', width: '100%' }}>{DAGESH_WORDS.map(w => <div key={w.word} style={{ ...a4Card, textAlign: 'center' }}>
    <div style={{ fontSize: 34 }}>{w.emoji} <span style={{ border: '1.5px solid #222', borderRadius: '50%', padding: '0 3mm', fontSize: 22 }}>{w.letter}</span></div>
    <div style={{ fontSize: 34, fontWeight: 700 }}>{answers ? w.word : withoutDot(w)}</div>
    {answers && <div style={{ fontSize: 13 }}>{w.dot ? 'עם נקודה' : 'בלי נקודה'}</div>}
  </div>)}</div>
  <footer>ugabuga.co.il{PATH}</footer>
</article>

export default function DageshLetters() {
  const [print, setPrint] = useState(false)
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="אותיות דגושות ורפות: ב כ פ — תומכי זיכרון ודף עבודה לכיתה א׳" description="איך זוכרים אותיות דגושות ורפות? ארבעה תומכי זיכרון פשוטים לאותיות ב, כ, פ עם נקודה ובלי, תרגול על המסך, פוסטר לכיתה ודף עבודה עם תשובות להדפסה. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'אותיות', href: '/letters' }, { label: 'אותיות דגושות ורפות' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">אותיות דגושות ורפות: ב, כ, פ</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">שלוש אותיות, נקודה אחת קטנה ושני צלילים. תומכי זיכרון לכיתה א׳, תרגול קצר על המסך, פוסטר ודף עבודה.</p>
    <div className="mb-8 text-center"><button type="button" onClick={() => setPrint(true)} className={btn}>🖨️ הדפסה: פוסטר, דף עבודה ותשובות</button></div>

    <section className={card}>
      <h2 className="mb-3 text-2xl font-bold">שני צלילים לכל אות</h2>
      <div className="grid gap-3 sm:grid-cols-3">{DAGESH_PAIRS.map(p => <div key={p.soft.letter} className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border)] p-3 text-center">
        {[p.hard, p.soft].map((s, n) => <div key={s.letter} className={`rounded-xl p-2 text-slate-900 ${n ? 'bg-sky-50' : 'bg-rose-50'}`}>
          <div className="text-5xl font-bold">{s.letter}</div><div className="text-sm">{n ? '🌬️ נמשך' : '🛑 נעצר'}</div>
          <div className="text-3xl" aria-hidden="true">{s.emoji}</div><div className="text-xl font-bold">{s.word}</div>
        </div>)}
      </div>)}</div>
    </section>

    <section className={card}>
      <h2 className="mb-3 text-2xl font-bold">🧠 ארבעה תומכי זיכרון</h2>
      <div className="grid gap-3 md:grid-cols-2">{AIDS.map(a => <div key={a.title} className="rounded-2xl bg-amber-50 p-4 text-slate-900"><h3 className="text-xl font-bold">{a.emoji} {a.title}</h3><p>{a.text}</p></div>)}</div>
      <p className="mt-3"><b>למורה:</b> בוחרים תומך אחד לכל הכיתה ונשארים איתו. שני משפטים שונים לאותה אות מבלבלים יותר משהם עוזרים.</p>
    </section>

    <section className={card}><h2 className="mb-3 text-center text-2xl font-bold">🎯 עם נקודה או בלי?</h2><Check /></section>

    {print && <PrintPreview title="אותיות דגושות ורפות" onClose={() => setPrint(false)}>
      <article className="buga-a4">
        <h2 style={{ fontSize: 28, margin: '0 0 3mm' }}>נקודה? נעצר! אין נקודה? נמשך…</h2>
        <div style={{ display: 'grid', gap: '4mm', width: '100%' }}>{DAGESH_PAIRS.map(p => <div key={p.soft.letter} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4mm' }}>
          {[p.hard, p.soft].map((s, n) => <div key={s.letter} style={{ ...a4Card, textAlign: 'center', lineHeight: 1.25 }}>
            <div style={{ fontSize: 72, fontWeight: 700 }}>{s.letter}</div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{s.emoji} {s.word}</div><div style={{ fontSize: 16 }}>{n ? '🌬️ הצליל נמשך' : '🛑 הצליל נעצר'}</div>
          </div>)}
        </div>)}</div>
        <footer>ugabuga.co.il{PATH}</footer>
      </article>
      <Sheet /><Sheet answers />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">ממשיכים לתרגל: <Link className="font-bold underline" to="/letters/nikud">קמץ ופתח</Link> · <Link className="font-bold underline" to="/booklets/nikud">חוברת התנועות והניקוד</Link> · <Link className="font-bold underline" to="/letters/final">אותיות סופיות</Link> · <Link className="font-bold underline" to="/letters/first-reading-stories">סיפורים לראשית קריאה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'אותיות דגושות ורפות מבלבלות ילדים בראשית הקריאה, כי אותה אות נשמעת בשתי דרכים. ההבדל היחיד הוא נקודה קטנה, ולכן כדאי לחבר אותה לגוף: כשיש נקודה האוויר נעצר בפה, וכשאין נקודה הוא ממשיך לזרום.',
      'מתחילים באות אחת, למשל ב, ומתרגלים כמה ימים רק אותה. אחר כך עוברים ל־כ ול־פ עם אותו תומך זיכרון. את הפוסטר תולים ליד הלוח, ואת דף העבודה נותנים אחרי שהילדים כבר שומעים את ההבדל.',
    ]} faq={FAQ} related={[{ label: 'כל האותיות', href: '/letters' }, { label: 'חוברת התנועות והניקוד', href: '/booklets/nikud' }, { label: 'קריאה לפי אותיות', href: '/letters/reading-practice' }, { label: 'אותיות סופיות', href: '/letters/final' }]} /></div>
  </div>
}
