import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/tubishvat/LearnArt'
import { SummarySheet, WorksheetSheet, AnswerSheet, TestSheets } from '../../components/hanukkah/HanukkahLearnSheets'
import NotFound from '../NotFound'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { TUBISHVAT_LEARN, TUBISHVAT_TEST, LEARN_BY_SLUG, LEARN_EXTRA, LEARN_BASE } from '../../data/tuBishvatLearn'

const PRINT_BTN = 'inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-green-700 px-5 py-2 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-green-800'

// /holidays/tu-bishvat/learn (all summaries), /holidays/tu-bishvat/learn/:topic (one summary) and /learn/test —
// the same layout and printable sheets as the Hanukkah summaries.
const link = slug => LEARN_BY_SLUG[slug]
  ? { label: LEARN_BY_SLUG[slug].title, href: `${LEARN_BASE}/${slug}`, emoji: LEARN_BY_SLUG[slug].emoji }
  : { label: LEARN_EXTRA[slug].title, href: LEARN_EXTRA[slug].href, emoji: LEARN_EXTRA[slug].emoji }

function Test() {
  const [open, setOpen] = useState(false)
  const faq = [
    { q: 'לאיזה גיל מתאים המבחן על ט״ו בשבט?', a: `לכיתות ג׳ עד ו׳. יש בו ${TUBISHVAT_TEST.mc.length} שאלות אמריקאיות, שאלה על סדר האירועים ו־${TUBISHVAT_TEST.open.length} שאלות פתוחות, וביחד 100 נקודות.` },
    { q: 'יש מחוון?', a: 'כן. הדף האחרון בהדפסה הוא המחוון: התשובות לשאלות האמריקאיות, הסדר הנכון של האירועים ותשובות אפשריות לשאלות הפתוחות.' },
    { q: 'איך מתכוננים למבחן?', a: 'קוראים את הסיכומים "ט״ו בשבט בקצרה", "ראש השנה לאילנות", "שבעת המינים", "סדר ט״ו בשבט" ו"נטיעות וקק״ל", ועונים על שאלות החזרה שבסוף כל סיכום.' },
  ]
  return <HolidayShell h={TUBISHVAT_H} crumb="מבחן על ט״ו בשבט">
    <SEO title="מבחן על ט״ו בשבט לכיתות ג׳–ו׳ — עם מחוון, להדפסה" description={`מבחן על ט״ו בשבט לכיתות ג׳–ו׳: ${TUBISHVAT_TEST.mc.length} שאלות אמריקאיות על ראש השנה לאילנות, שבעת המינים, סדר ט״ו בשבט והנטיעות, סידור אירועים ו־${TUBISHVAT_TEST.open.length} שאלות פתוחות, 100 נקודות, עם מחוון מלא. להדפסה בחינם.`} path={`${LEARN_BASE}/test`} structuredData={faqSchema(faq)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📝 מבחן על ט״ו בשבט</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">מבחן מוכן על ט״ו בשבט לכיתות ג׳–ו׳: {TUBISHVAT_TEST.mc.length} שאלות אמריקאיות, סידור אירועים ו־{TUBISHVAT_TEST.open.length} שאלות פתוחות. שלושה דפים, והאחרון הוא המחוון.</p>
    <p className="text-center"><button type="button" onClick={() => setOpen(true)} className={PRINT_BTN}>🖨️ להדפסת המבחן עם המחוון</button></p>
    <section className="mx-auto mt-8 max-w-3xl">
      <h2 className="text-2xl font-bold">מה יש במבחן</h2>
      <ol className="mt-3 list-decimal space-y-1 pr-6 text-lg">{TUBISHVAT_TEST.mc.map(([q]) => <li key={q}>{q}</li>)}</ol>
      <p className="mt-3 text-lg">ועוד: סידור {TUBISHVAT_TEST.order.length} אירועים לפי הסדר, ו־{TUBISHVAT_TEST.open.length} שאלות פתוחות.</p>
    </section>
    <div className="mt-10"><SeoBody paragraphs={['המבחן בודק את ההבנה של ט״ו בשבט: המקור במשנה, שבעת המינים, סדר ט״ו בשבט, הנטיעות וקק״ל, השקדייה והחיים של העץ. השאלות הפתוחות מבקשות מהתלמידים להסביר במילים שלהם ולחבר את החג לחיים שלהם.']} faq={faq} related={[{ label: 'סיכומים על ט״ו בשבט', href: LEARN_BASE }, { label: 'חידון ט״ו בשבט', href: '/holidays/tu-bishvat/quiz' }, { label: 'דפי עבודה לט״ו בשבט לפי כיתה', href: '/holidays/tu-bishvat/grade' }]} /></div>
    {open && <PrintPreview title="מבחן על ט״ו בשבט" onClose={() => setOpen(false)}><TestSheets test={TUBISHVAT_TEST} /></PrintPreview>}
  </HolidayShell>
}

function Hub() {
  const [booklet, setBooklet] = useState(false)
  const faq = [
    { q: 'מה עושים בט״ו בשבט?', a: 'נוטעים עצים, אוכלים פירות, במיוחד משבעת המינים ופירות יבשים, עורכים סדר ט״ו בשבט עם ארבע כוסות ויוצאים לטבע לראות את השקדיות הפורחות. בסיכום "ט״ו בשבט בקצרה" יש הסבר על כל מנהג.' },
    { q: 'למה אוכלים פירות יבשים בט״ו בשבט?', a: 'כי יהודים בגולה, באירופה הקרה, לא יכלו לקבל בחורף פירות טריים מארץ ישראל. פירות יבשים נשמרים חודשים רבים ועוברים דרך ארוכה, וכך אכלו בחג פרי מהארץ. יש על זה סיכום שלם, עם הסיפור על חוני והחרוב.' },
    { q: 'למי מתאימים הסיכומים?', a: 'לתלמידי כיתות ג׳ עד ח׳, להורים ולמורות. בראש כל סיכום יש פסקה קצרה שמתאימה גם לילדים צעירים, ואחריה הרחבה, מילים חשובות, שאלות לחזרה ודף עבודה להדפסה עם תשובות.' },
    { q: 'על מה מבוססים הסיכומים?', a: 'על המשנה והתלמוד, על התנ״ך ועל ההיסטוריה של חג הנטיעות והקרן הקיימת לישראל. כשמדובר במסורת ולא בעובדה היסטורית, כתוב זאת בסיכום.' },
  ]
  return <HolidayShell h={TUBISHVAT_H} crumb="לומדים על ט״ו בשבט">
    <SEO title="לומדים על ט״ו בשבט — סיכומים לילדים ולתלמידים: מה עושים ולמה" description={`${TUBISHVAT_LEARN.length} סיכומים קצרים על ט״ו בשבט: מה עושים בט״ו בשבט, ראש השנה לאילנות, שבעת המינים, סדר ט״ו בשבט וצפת, נטיעות וקק״ל, השקדייה, עצים בארץ, למה אוכלים פירות יבשים ומתכונים — עם שאלות, דפי עבודה ומבחן להדפסה.`} path={LEARN_BASE} structuredData={faqSchema(faq)} />
    <LearnArt kind="almond" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📖 לומדים על ט״ו בשבט</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">כל מה שצריך לדעת על ט״ו בשבט, בסיכומים קצרים לתלמידים, להורים ולמורות: למה זה ראש השנה לעצים, מה הם שבעת המינים, מאיפה בא סדר ט״ו בשבט ואיך עץ גדל. בכל סיכום יש מילים חשובות, שאלות לחזרה ודף עבודה להדפסה.</p>
    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setBooklet(true)} className={PRINT_BTN}>📚 כל הסיכומים בחוברת אחת להדפסה</button>
      <Link to={`${LEARN_BASE}/test`} className="btn-secondary min-h-[48px]">📝 מבחן על ט״ו בשבט עם מחוון</Link>
    </div>
    {booklet && <PrintPreview title="חוברת סיכומים על ט״ו בשבט" onClose={() => setBooklet(false)} copies={false}>{TUBISHVAT_LEARN.map(t => <SummarySheet key={t.slug} t={t} />)}</PrintPreview>}
    <ul className="grid gap-3 sm:grid-cols-2">
      {TUBISHVAT_LEARN.map(t => <li key={t.slug}>
        <Link to={`${LEARN_BASE}/${t.slug}`} className="flex h-full gap-3 rounded-3xl border-2 border-[var(--border)] bg-white p-4 transition-transform hover:-translate-y-0.5">
          <span className="text-4xl" aria-hidden="true">{t.emoji}</span>
          <span><span className="block text-xl font-bold">{t.title}</span><span className="text-[var(--muted-foreground)]">{t.short.split('. ')[0]}.</span></span>
        </Link>
      </li>)}
    </ul>
    <div className="mt-10"><SeoBody paragraphs={[
      'ט״ו בשבט נראה כמו חג פשוט של פירות ועצים, אבל יש מאחוריו סיפור ארוך: משנה שקבעה ראש שנה לעצים, מקובלים בצפת שחגגו בפירות ובברכות, יהודים בגולה שאכלו חרובים יבשים כדי להרגיש קרובים לארץ, ומורה בזכרון יעקב שיצא עם תלמידיו לנטוע. הסיכומים כאן מסדרים את כל זה לפי נושאים, כך שקל להכין עבודה, ללמוד למבחן או לספר לילדים ליד שולחן הפירות.',
      'רוצים לתרגל אחרי הקריאה? בחידון ט״ו בשבט יש שאלות בשלוש רמות, בחדר הבריחה יש חמש תחנות על עצים ושבעת המינים, ובדפי העבודה לפי כיתה יש תרגול מגן ועד כיתה ו׳.',
    ]} faq={faq} related={[{ label: 'חידון ט״ו בשבט', href: '/holidays/tu-bishvat/quiz' }, { label: 'שבעת המינים: משחק זיכרון', href: '/holidays/tu-bishvat/seven-species' }, { label: 'חדר בריחה לט״ו בשבט', href: '/holidays/tu-bishvat/escape-room' }, { label: 'הגדה לסדר ט״ו בשבט', href: '/holidays/tu-bishvat/seder' }, { label: 'סיכומים על חנוכה', href: '/holidays/hanukkah/learn' }]} /></div>
  </HolidayShell>
}

function Topic({ t }) {
  const [print, setPrint] = useState(null)
  const faq = t.quiz.map(([q, a]) => ({ q, a }))
  const i = TUBISHVAT_LEARN.indexOf(t), next = TUBISHVAT_LEARN[(i + 1) % TUBISHVAT_LEARN.length]
  return <HolidayShell h={TUBISHVAT_H} crumb={t.title}>
    <SEO title={t.seo} description={t.desc} path={`${LEARN_BASE}/${t.slug}`} type="article" structuredData={faqSchema(faq)} />
    <article className="mx-auto max-w-3xl">
      <p className="mb-2 text-center"><Link to={LEARN_BASE} className="font-bold text-green-800 underline">📖 כל הסיכומים על ט״ו בשבט</Link></p>
      <h1 className="mb-4 text-center text-4xl sm:text-5xl">{t.emoji} {t.title}</h1>
      <LearnArt kind={t.art} />
      <section className="rounded-3xl border-2 border-green-200 bg-green-50 p-5" aria-labelledby="short">
        <h2 id="short" className="text-xl font-bold">בקצרה</h2>
        <p className="mt-2 text-lg leading-relaxed">{t.short}</p>
      </section>
      {t.sections.map(([title, body]) => <section key={title} className="mt-7">
        <h2 className="text-2xl font-bold">{title}</h2>
        {Array.isArray(body)
          ? body.map(p => <p key={p} className="mt-2 text-lg leading-relaxed">{p}</p>)
          : <ul className="mt-2 space-y-2">{body.list.map(x => <li key={x} className="flex gap-2 text-lg leading-relaxed"><span aria-hidden="true">🌱</span><span>{x}</span></li>)}</ul>}
      </section>)}
      {t.timeline && <section className="mt-8" aria-labelledby="timeline">
        <h2 id="timeline" className="text-2xl font-bold">🗓️ ציר זמן</h2>
        <ol className="mt-3 border-r-4 border-green-200 pr-4">
          {t.timeline.map(([when, what]) => <li key={when + what} className="mb-3"><span className="font-bold text-green-800">{when}</span> — {what}</li>)}
        </ol>
      </section>}
      <section className="mt-8" aria-labelledby="words">
        <h2 id="words" className="text-2xl font-bold">🔤 מילים חשובות</h2>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          {t.words.map(([w, m]) => <div key={w} className="rounded-2xl border-2 border-[var(--border)] bg-white p-3"><dt className="font-bold">{w}</dt><dd className="text-[var(--muted-foreground)]">{m}</dd></div>)}
        </dl>
      </section>
      <section className="mt-8" aria-labelledby="quiz">
        <h2 id="quiz" className="text-2xl font-bold">❓ שאלות לחזרה</h2>
        <p className="mt-1 text-[var(--muted-foreground)]">חושבים על התשובה, ואז לוחצים כדי לבדוק.</p>
        <div className="mt-3 space-y-2">
          {t.quiz.map(([q, a], n) => <details key={q} className="rounded-2xl border-2 border-[var(--border)] bg-white p-3">
            <summary className="cursor-pointer font-bold">{n + 1}. {q}</summary>
            <p className="mt-2">{a}</p>
          </details>)}
        </div>
      </section>
      <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
        <button type="button" onClick={() => setPrint('worksheet')} className={PRINT_BTN}>✏️ דף עבודה להדפסה (עם תשובות)</button>
        <button type="button" onClick={() => setPrint('summary')} className="btn-secondary">🖨️ הדפסת הסיכום</button>
        <Link to={`${LEARN_BASE}/${next.slug}`} className="btn-secondary">הסיכום הבא: {next.emoji} {next.title} ←</Link>
      </div>
      <section className="mt-10 print:hidden" aria-labelledby="more">
        <h2 id="more" className="text-2xl font-bold">עוד סיכומים שקשורים</h2>
        <div className="mt-3 flex flex-wrap gap-2">{t.related.map(s => { const l = link(s); return <Link key={s} to={l.href} className="btn-secondary">{l.emoji} {l.label}</Link> })}</div>
        <p className="mt-4"><Link to={`${LEARN_BASE}/test`} className="font-bold underline">📝 מבחן על ט״ו בשבט לכיתות ג׳–ו׳, עם מחוון</Link></p>
      </section>
      {print && <PrintPreview title={print === 'summary' ? `סיכום: ${t.title}` : `דף עבודה: ${t.title}`} onClose={() => setPrint(null)}>
        {print === 'summary' ? <SummarySheet t={t} /> : <><WorksheetSheet t={t} /><AnswerSheet t={t} /></>}
      </PrintPreview>}
      <p className="mt-8 text-sm text-[var(--muted-foreground)]">הסיכום מבוסס על המשנה והתלמוד, על התנ״ך ועל ההיסטוריה של חג הנטיעות. <Link to="/editorial-policy" className="underline">איך אנחנו בודקים</Link></p>
    </article>
  </HolidayShell>
}

export default function TuBishvatLearn() {
  const { topic } = useParams()
  if (!topic) return <Hub />
  if (topic === 'test') return <Test />
  const t = LEARN_BY_SLUG[topic]
  return t ? <Topic t={t} /> : <NotFound />
}
