import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/purim/LearnArt'
import { SummarySheet, WorksheetSheet, AnswerSheet, TestSheets } from '../../components/hanukkah/HanukkahLearnSheets'
import NotFound from '../NotFound'
import { PURIM_H } from '../../holidays/purim'
import { PURIM_LEARN, PURIM_TEST, LEARN_BY_SLUG, LEARN_EXTRA, LEARN_BASE } from '../../data/purimLearn'

const PRINT_BTN = 'inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-purple-700 px-5 py-2 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-purple-800'

// /holidays/purim/learn (all summaries), /holidays/purim/learn/:topic (one summary) and /learn/test —
// the same layout and printable sheets as the Hanukkah and Tu BiShvat summaries.
const link = slug => LEARN_BY_SLUG[slug]
  ? { label: LEARN_BY_SLUG[slug].title, href: `${LEARN_BASE}/${slug}`, emoji: LEARN_BY_SLUG[slug].emoji }
  : { label: LEARN_EXTRA[slug].title, href: LEARN_EXTRA[slug].href, emoji: LEARN_EXTRA[slug].emoji }

function Test() {
  const [open, setOpen] = useState(false)
  const faq = [
    { q: 'לאיזה גיל מתאים המבחן על פורים?', a: `לכיתות ג׳ עד ו׳. יש בו ${PURIM_TEST.mc.length} שאלות אמריקאיות על סיפור המגילה ומצוות החג, שאלה על סדר האירועים במגילה ו־${PURIM_TEST.open.length} שאלות פתוחות, וביחד 100 נקודות.` },
    { q: 'יש מחוון?', a: 'כן. הדף האחרון בהדפסה הוא המחוון: התשובות לשאלות האמריקאיות, הסדר הנכון של האירועים ותשובות אפשריות לשאלות הפתוחות.' },
    { q: 'איך מתכוננים למבחן?', a: 'קוראים את הסיכומים "מגילת אסתר בגובה העיניים", "הדמויות במגילה", "ונהפוך הוא", "קריאת המגילה והרעשן", "משלוח מנות", "מתנות לאביונים" ו"שושן פורים", ועונים על שאלות החזרה שבסוף כל סיכום.' },
  ]
  return <HolidayShell h={PURIM_H} crumb="מבחן על פורים">
    <SEO title="מבחן על פורים ומגילת אסתר לכיתות ג׳–ו׳ — עם מחוון, להדפסה" description={`מבחן על פורים ומגילת אסתר לכיתות ג׳–ו׳: ${PURIM_TEST.mc.length} שאלות אמריקאיות על סיפור המגילה, הדמויות ומצוות החג, סידור אירועים ו־${PURIM_TEST.open.length} שאלות פתוחות, 100 נקודות, עם מחוון מלא. להדפסה בחינם.`} path={`${LEARN_BASE}/test`} structuredData={faqSchema(faq)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📝 מבחן על פורים</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">מבחן מוכן על פורים ומגילת אסתר לכיתות ג׳–ו׳: {PURIM_TEST.mc.length} שאלות אמריקאיות, סידור אירועים מהמגילה ו־{PURIM_TEST.open.length} שאלות פתוחות. שלושה דפים, והאחרון הוא המחוון.</p>
    <p className="text-center"><button type="button" onClick={() => setOpen(true)} className={PRINT_BTN}>🖨️ להדפסת המבחן עם המחוון</button></p>
    <section className="mx-auto mt-8 max-w-3xl">
      <h2 className="text-2xl font-bold">מה יש במבחן</h2>
      <ol className="mt-3 list-decimal space-y-1 pr-6 text-lg">{PURIM_TEST.mc.map(([q]) => <li key={q}>{q}</li>)}</ol>
      <p className="mt-3 text-lg">ועוד: סידור {PURIM_TEST.order.length} אירועים מהמגילה לפי הסדר, ו־{PURIM_TEST.open.length} שאלות פתוחות.</p>
    </section>
    <div className="mt-10"><SeoBody paragraphs={['המבחן בודק את ההבנה של סיפור פורים ושל מצוות החג: מי הן הדמויות במגילה, מה היה הפור, למה אסתר הייתה אמיצה, מה פירוש "ונהפוך הוא", ומה עושים בקריאת המגילה, במשלוח מנות ובמתנות לאביונים. השאלות הפתוחות מבקשות מהתלמידים להסביר במילים שלהם ולחבר את הסיפור לחיים שלהם.']} faq={faq} related={[{ label: 'סיכומים על פורים', href: LEARN_BASE }, { label: 'חידון פורים', href: '/holidays/purim/quiz' }, { label: 'חוברת פורים לכיתה ד׳', href: '/booklets/purim-grade-4' }, { label: 'חוברת פורים לכיתות ה׳–ו׳', href: '/booklets/purim-grade-5-6' }]} /></div>
    {open && <PrintPreview title="מבחן על פורים" onClose={() => setOpen(false)}><TestSheets test={PURIM_TEST} /></PrintPreview>}
  </HolidayShell>
}

function Hub() {
  const [booklet, setBooklet] = useState(false)
  const faq = [
    { q: 'מה עושים בפורים?', a: 'שומעים את קריאת מגילת אסתר בערב ובבוקר, שולחים משלוח מנות לחבר, נותנים מתנות לאביונים ועורכים סעודת פורים. חוץ מארבע המצוות מתחפשים, מרעישים ברעשן כשמזכירים את המן ואוכלים אוזני המן. על כל אחד מהם יש כאן סיכום.' },
    { q: 'איך מספרים את סיפור פורים לילדים?', a: 'מתחילים מהסיכום "מגילת אסתר בגובה העיניים": הוא מספר את הסיפור בשישה חלקים קצרים, מהמשתה של אחשוורוש ועד הנס, עם ציר זמן. לילדים צעירים מספיקה הפסקה "בקצרה" שבראש הסיכום.' },
    { q: 'למי מתאימים הסיכומים?', a: 'לתלמידי כיתות ג׳ עד ח׳, להורים ולמורות. בראש כל סיכום יש פסקה קצרה שמתאימה גם לילדים צעירים, ואחריה הרחבה, מילים חשובות, שאלות לחזרה ודף עבודה להדפסה עם תשובות.' },
    { q: 'על מה מבוססים הסיכומים?', a: 'על מגילת אסתר עצמה, על המשנה והתלמוד במסכת מגילה ועל ההלכה והמנהגים של פורים בקהילות שונות. כשמדובר במנהג או בהסבר מאוחר ולא במה שכתוב במגילה, כתוב זאת בסיכום.' },
  ]
  return <HolidayShell h={PURIM_H} crumb="לומדים על פורים">
    <SEO title="מגילת אסתר לילדים — סיפור פורים ומה עושים בפורים, בסיכומים קצרים" description={`${PURIM_LEARN.length} סיכומים על פורים לילדים ולתלמידים: סיפור מגילת אסתר, הדמויות, ונהפוך הוא, קריאת המגילה והרעשן, משלוח מנות, מתנות לאביונים, תחפושות, אוזני המן ושושן פורים — עם דפי עבודה ומבחן.`} path={LEARN_BASE} structuredData={faqSchema(faq)} />
    <LearnArt kind="megillah" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📖 לומדים על פורים</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">סיפור פורים ומגילת אסתר לילדים, בסיכומים קצרים לתלמידים, להורים ולמורות: מה קרה בשושן, מי זה מי במגילה, ומה עושים בפורים ולמה. בכל סיכום יש מילים חשובות, שאלות לחזרה ודף עבודה להדפסה.</p>
    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setBooklet(true)} className={PRINT_BTN}>📚 כל הסיכומים בחוברת אחת להדפסה</button>
      <Link to={`${LEARN_BASE}/test`} className="btn-secondary min-h-[48px]">📝 מבחן על פורים עם מחוון</Link>
    </div>
    {booklet && <PrintPreview title="חוברת סיכומים על פורים" onClose={() => setBooklet(false)} copies={false}>{PURIM_LEARN.map(t => <SummarySheet key={t.slug} t={t} />)}</PrintPreview>}
    <ul className="grid gap-3 sm:grid-cols-2">
      {PURIM_LEARN.map(t => <li key={t.slug}>
        <Link to={`${LEARN_BASE}/${t.slug}`} className="flex h-full gap-3 rounded-3xl border-2 border-[var(--border)] bg-white p-4 transition-transform hover:-translate-y-0.5">
          <span className="text-4xl" aria-hidden="true">{t.emoji}</span>
          <span><span className="block text-xl font-bold">{t.title}</span><span className="text-[var(--muted-foreground)]">{t.short.split('. ')[0]}.</span></span>
        </Link>
      </li>)}
    </ul>
    <div className="mt-10"><SeoBody paragraphs={[
      'פורים הוא החג הכי שמח בשנה, ומאחורי התחפושות והרעשנים יש סיפור מרתק: מלכה צעירה שמסכנת את חייה, שר גאוותן שמפיל גורל, מלך שלא נרדם בלילה, ותוכנית שמתהפכת ברגע האחרון. הסיכומים כאן מספרים את מגילת אסתר לילדים בשפה פשוטה, ומסבירים מה עושים בפורים ולמה: ארבע המצוות, הרעשן, התחפושות, אוזני המן ושושן פורים בירושלים.',
      'רוצים לתרגל אחרי הקריאה? בחידון פורים יש שאלות בשלוש רמות, בחדר הבריחה של פורים יש תחנות על הסיפור, ובחוברות פורים לפי כיתה יש תרגול מגן ועד כיתה ו׳. לקריאת המגילה עצמה, פרק אחרי פרק, יש סיכום בתנ״ך לילדים.',
    ]} faq={faq} related={[{ label: 'חידון פורים', href: '/holidays/purim/quiz' }, { label: 'מגילת אסתר פרק אחרי פרק', href: '/learn/tanakh/esther' }, { label: 'חדר בריחה לפורים', href: '/holidays/purim/escape-room' }, { label: 'תפזורת פורים', href: '/holidays/purim/word-search' }, { label: 'חשבון של פורים', href: '/holidays/purim/math' }, { label: 'ברכות המגילה', href: '/holidays/blessings/purim' }, { label: 'חוברת פורים לכיתה ג׳', href: '/booklets/purim-grade-3' }, { label: 'סיכומים על חנוכה', href: '/holidays/hanukkah/learn' }]} /></div>
  </HolidayShell>
}

function Topic({ t }) {
  const [print, setPrint] = useState(null)
  const faq = t.quiz.map(([q, a]) => ({ q, a }))
  const i = PURIM_LEARN.indexOf(t), next = PURIM_LEARN[(i + 1) % PURIM_LEARN.length]
  return <HolidayShell h={PURIM_H} crumb={t.title}>
    <SEO title={t.seo} description={t.desc} path={`${LEARN_BASE}/${t.slug}`} type="article" structuredData={faqSchema(faq)} />
    <article className="mx-auto max-w-3xl">
      <p className="mb-2 text-center"><Link to={LEARN_BASE} className="font-bold text-purple-800 underline">📖 כל הסיכומים על פורים</Link></p>
      <h1 className="mb-4 text-center text-4xl sm:text-5xl">{t.emoji} {t.title}</h1>
      <LearnArt kind={t.art} />
      <section className="rounded-3xl border-2 border-purple-200 bg-purple-50 p-5" aria-labelledby="short">
        <h2 id="short" className="text-xl font-bold">בקצרה</h2>
        <p className="mt-2 text-lg leading-relaxed">{t.short}</p>
      </section>
      {t.sections.map(([title, body]) => <section key={title} className="mt-7">
        <h2 className="text-2xl font-bold">{title}</h2>
        {Array.isArray(body)
          ? body.map(p => <p key={p} className="mt-2 text-lg leading-relaxed">{p}</p>)
          : <ul className="mt-2 space-y-2">{body.list.map(x => <li key={x} className="flex gap-2 text-lg leading-relaxed"><span aria-hidden="true">🎭</span><span>{x}</span></li>)}</ul>}
      </section>)}
      {t.timeline && <section className="mt-8" aria-labelledby="timeline">
        <h2 id="timeline" className="text-2xl font-bold">🗓️ ציר זמן</h2>
        <ol className="mt-3 border-r-4 border-purple-200 pr-4">
          {t.timeline.map(([when, what]) => <li key={when + what} className="mb-3"><span className="font-bold text-purple-800">{when}</span> — {what}</li>)}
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
        <p className="mt-4"><Link to={`${LEARN_BASE}/test`} className="font-bold underline">📝 מבחן על פורים לכיתות ג׳–ו׳, עם מחוון</Link></p>
      </section>
      {print && <PrintPreview title={print === 'summary' ? `סיכום: ${t.title}` : `דף עבודה: ${t.title}`} onClose={() => setPrint(null)}>
        {print === 'summary' ? <SummarySheet t={t} /> : <><WorksheetSheet t={t} /><AnswerSheet t={t} /></>}
      </PrintPreview>}
      <p className="mt-8 text-sm text-[var(--muted-foreground)]">הסיכום מבוסס על מגילת אסתר, על המשנה והתלמוד במסכת מגילה ועל מנהגי פורים בקהילות. <Link to="/editorial-policy" className="underline">איך אנחנו בודקים</Link></p>
    </article>
  </HolidayShell>
}

export default function PurimLearn() {
  const { topic } = useParams()
  if (!topic) return <Hub />
  if (topic === 'test') return <Test />
  const t = LEARN_BY_SLUG[topic]
  return t ? <Topic t={t} /> : <NotFound />
}
