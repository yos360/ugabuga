import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/pesach/LearnArt'
import { SummarySheet, WorksheetSheet, AnswerSheet, TestSheets } from '../../components/hanukkah/HanukkahLearnSheets'
import NotFound from '../NotFound'
import { PESACH_H } from '../../holidays/pesach'
import { PESACH_LEARN, PESACH_TEST, LEARN_BY_SLUG, LEARN_EXTRA, LEARN_BASE } from '../../data/pesachLearn'

const PRINT_BTN = 'inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-amber-700 px-5 py-2 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-800'

// /holidays/pesach/learn (all summaries), /holidays/pesach/learn/:topic (one summary) and /learn/test —
// the same layout and printable sheets as the Hanukkah, Tu BiShvat and Purim summaries.
const link = slug => LEARN_BY_SLUG[slug]
  ? { label: LEARN_BY_SLUG[slug].title, href: `${LEARN_BASE}/${slug}`, emoji: LEARN_BY_SLUG[slug].emoji }
  : { label: LEARN_EXTRA[slug].title, href: LEARN_EXTRA[slug].href, emoji: LEARN_EXTRA[slug].emoji }

function Test() {
  const [open, setOpen] = useState(false)
  const faq = [
    { q: 'לאיזה גיל מתאים המבחן על פסח?', a: `לכיתות ג׳ עד ו׳. יש בו ${PESACH_TEST.mc.length} שאלות אמריקאיות על סיפור יציאת מצרים, ליל הסדר ומנהגי החג, שאלה על סדר האירועים ו־${PESACH_TEST.open.length} שאלות פתוחות, וביחד 100 נקודות.` },
    { q: 'יש מחוון?', a: 'כן. הדף האחרון בהדפסה הוא המחוון: התשובות לשאלות האמריקאיות, הסדר הנכון של האירועים ותשובות אפשריות לשאלות הפתוחות.' },
    { q: 'איך מתכוננים למבחן?', a: 'קוראים את הסיכומים "סיפור יציאת מצרים", "עשר המכות", "ההגדה של פסח", "קערת הסדר", "מצה, חמץ וביעור חמץ", "ארבעת הבנים" ו"פסח בקהילות ישראל", ועונים על שאלות החזרה שבסוף כל סיכום.' },
  ]
  return <HolidayShell h={PESACH_H} crumb="מבחן על פסח">
    <SEO title="מבחן על פסח ויציאת מצרים לכיתות ג׳–ו׳ — עם מחוון, להדפסה" description={`מבחן על פסח ויציאת מצרים לכיתות ג׳–ו׳: ${PESACH_TEST.mc.length} שאלות אמריקאיות על הסיפור, עשר המכות, ליל הסדר וקערת הסדר, סידור אירועים ו־${PESACH_TEST.open.length} שאלות פתוחות, 100 נקודות, עם מחוון מלא. להדפסה בחינם.`} path={`${LEARN_BASE}/test`} structuredData={faqSchema(faq)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📝 מבחן על פסח</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">מבחן מוכן על פסח ויציאת מצרים לכיתות ג׳–ו׳: {PESACH_TEST.mc.length} שאלות אמריקאיות, סידור אירועים מהסיפור ו־{PESACH_TEST.open.length} שאלות פתוחות. שלושה דפים, והאחרון הוא המחוון.</p>
    <p className="text-center"><button type="button" onClick={() => setOpen(true)} className={PRINT_BTN}>🖨️ להדפסת המבחן עם המחוון</button></p>
    <section className="mx-auto mt-8 max-w-3xl">
      <h2 className="text-2xl font-bold">מה יש במבחן</h2>
      <ol className="mt-3 list-decimal space-y-1 pr-6 text-lg">{PESACH_TEST.mc.map(([q]) => <li key={q}>{q}</li>)}</ol>
      <p className="mt-3 text-lg">ועוד: סידור {PESACH_TEST.order.length} אירועים מסיפור יציאת מצרים לפי הסדר, ו־{PESACH_TEST.open.length} שאלות פתוחות.</p>
    </section>
    <div className="mt-10"><SeoBody paragraphs={['המבחן בודק את ההבנה של סיפור יציאת מצרים ושל מנהגי פסח: למה ירדו בני ישראל למצרים, מה קרה למשה בתיבה, מה היו עשר המכות, למה אוכלים מצה, מה יש על קערת הסדר ומה שואלים ארבעת הבנים. השאלות הפתוחות מבקשות מהתלמידים להסביר במילים שלהם ולחבר את הסיפור לחיים שלהם.']} faq={faq} related={[{ label: 'סיכומים על פסח', href: LEARN_BASE }, { label: 'חידון פסח', href: '/holidays/pesach/quiz' }, { label: 'חוברת פסח לכיתה ד׳', href: '/booklets/pesach-grade-4' }, { label: 'חוברת פסח לכיתות ה׳–ו׳', href: '/booklets/pesach-grade-5-6' }]} /></div>
    {open && <PrintPreview title="מבחן על פסח" onClose={() => setOpen(false)}><TestSheets test={PESACH_TEST} /></PrintPreview>}
  </HolidayShell>
}

function Hub() {
  const [booklet, setBooklet] = useState(false)
  const faq = [
    { q: 'מה עושים בפסח?', a: 'מנקים את הבית מחמץ, ובערב החג עורכים את ליל הסדר: קוראים בהגדה, מספרים את סיפור יציאת מצרים, אוכלים מצה ומרור, שותים ארבע כוסות ומחפשים את האפיקומן. במשך שבעת ימי החג לא אוכלים חמץ. על כל אחד מהם יש כאן סיכום.' },
    { q: 'איך מספרים את סיפור יציאת מצרים לילדים?', a: 'מתחילים מהסיכום "סיפור יציאת מצרים": הוא מספר את הסיפור בחמישה חלקים קצרים, מהירידה למצרים ועד קריעת ים סוף, עם ציר זמן. לילדים צעירים מספיקה הפסקה "בקצרה" שבראש הסיכום.' },
    { q: 'למי מתאימים הסיכומים?', a: 'לתלמידי כיתות ג׳ עד ח׳, להורים ולמורות. בראש כל סיכום יש פסקה קצרה שמתאימה גם לילדים צעירים, ואחריה הרחבה, מילים חשובות, שאלות לחזרה ודף עבודה להדפסה עם תשובות.' },
    { q: 'על מה מבוססים הסיכומים?', a: 'על ספר שמות ועל ספר דברים, על המשנה במסכת פסחים, על ההגדה של פסח ועל ההלכה והמנהגים בקהילות שונות. כשמדובר במנהג ולא במה שכתוב בתורה, כתוב זאת בסיכום.' },
  ]
  return <HolidayShell h={PESACH_H} crumb="לומדים על פסח">
    <SEO title="סיפור יציאת מצרים לילדים — מה עושים בפסח, בסיכומים קצרים" description={`${PESACH_LEARN.length} סיכומים על פסח לילדים ולתלמידים: סיפור יציאת מצרים, משה, עשר המכות, ההגדה, מה נשתנה, קערת הסדר, מצה וחמץ, ארבע כוסות, ארבעת הבנים ומנהגי העדות — עם דפי עבודה ומבחן.`} path={LEARN_BASE} structuredData={faqSchema(faq)} />
    <LearnArt kind="pyramids" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">📖 לומדים על פסח</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">סיפור יציאת מצרים ומנהגי פסח לילדים, בסיכומים קצרים לתלמידים, להורים ולמורות: מה קרה במצרים, מה היו עשר המכות, ומה עושים בליל הסדר ולמה. בכל סיכום יש מילים חשובות, שאלות לחזרה ודף עבודה להדפסה.</p>
    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setBooklet(true)} className={PRINT_BTN}>📚 כל הסיכומים בחוברת אחת להדפסה</button>
      <Link to={`${LEARN_BASE}/test`} className="btn-secondary min-h-[48px]">📝 מבחן על פסח עם מחוון</Link>
    </div>
    {booklet && <PrintPreview title="חוברת סיכומים על פסח" onClose={() => setBooklet(false)} copies={false}>{PESACH_LEARN.map(t => <SummarySheet key={t.slug} t={t} />)}</PrintPreview>}
    <ul className="grid gap-3 sm:grid-cols-2">
      {PESACH_LEARN.map(t => <li key={t.slug}>
        <Link to={`${LEARN_BASE}/${t.slug}`} className="flex h-full gap-3 rounded-3xl border-2 border-[var(--border)] bg-white p-4 transition-transform hover:-translate-y-0.5">
          <span className="text-4xl" aria-hidden="true">{t.emoji}</span>
          <span><span className="block text-xl font-bold">{t.title}</span><span className="text-[var(--muted-foreground)]">{t.short.split('. ')[0]}.</span></span>
        </Link>
      </li>)}
    </ul>
    <div className="mt-10"><SeoBody paragraphs={[
      'פסח הוא חג החירות, ומאחורי ניקיונות החג והמצות יש סיפור גדול: עם של עבדים, תינוק בתיבה על הנילוס, מלך שמסרב שוב ושוב, עשר מכות, לילה של יציאה בחיפזון וים שנבקע לשניים. הסיכומים כאן מספרים את סיפור יציאת מצרים לילדים בשפה פשוטה, ומסבירים מה עושים בפסח ולמה: ההגדה, מה נשתנה, קערת הסדר, המצה והחמץ, ארבע הכוסות, ארבעת הבנים ומנהגי הקהילות.',
      'רוצים לתרגל אחרי הקריאה? בחידון פסח יש שאלות בשלוש רמות, בחדר הבריחה של פסח יש תחנות על הסיפור, ובחוברות פסח לפי כיתה יש תרגול מגן ועד חטיבת הביניים. לליל הסדר עצמו יש הסבר לכל אחד מ־15 סימני הסדר.',
    ]} faq={faq} related={[{ label: 'ליל הסדר לילדים', href: '/holidays/pesach/seder' }, { label: 'חידון פסח', href: '/holidays/pesach/quiz' }, { label: 'חדר בריחה לפסח', href: '/holidays/pesach/escape-room' }, { label: 'חיפוש אפיקומן', href: '/holidays/pesach/afikoman' }, { label: 'תפזורת פסח', href: '/holidays/pesach/word-search' }, { label: 'ברכות ליל הסדר', href: '/holidays/blessings/pesach' }, { label: 'חוברת פסח לכיתה ג׳', href: '/booklets/pesach-grade-3' }, { label: 'סיכומים על פורים', href: '/holidays/purim/learn' }]} /></div>
  </HolidayShell>
}

function Topic({ t }) {
  const [print, setPrint] = useState(null)
  const faq = t.quiz.map(([q, a]) => ({ q, a }))
  const i = PESACH_LEARN.indexOf(t), next = PESACH_LEARN[(i + 1) % PESACH_LEARN.length]
  return <HolidayShell h={PESACH_H} crumb={t.title}>
    <SEO title={t.seo} description={t.desc} path={`${LEARN_BASE}/${t.slug}`} type="article" structuredData={faqSchema(faq)} />
    <article className="mx-auto max-w-3xl">
      <p className="mb-2 text-center"><Link to={LEARN_BASE} className="font-bold text-amber-800 underline">📖 כל הסיכומים על פסח</Link></p>
      <h1 className="mb-4 text-center text-4xl sm:text-5xl">{t.emoji} {t.title}</h1>
      <LearnArt kind={t.art} />
      <section className="rounded-3xl border-2 border-amber-200 bg-amber-50 p-5" aria-labelledby="short">
        <h2 id="short" className="text-xl font-bold">בקצרה</h2>
        <p className="mt-2 text-lg leading-relaxed">{t.short}</p>
      </section>
      {t.sections.map(([title, body]) => <section key={title} className="mt-7">
        <h2 className="text-2xl font-bold">{title}</h2>
        {Array.isArray(body)
          ? body.map(p => <p key={p} className="mt-2 text-lg leading-relaxed">{p}</p>)
          : <ul className="mt-2 space-y-2">{body.list.map(x => <li key={x} className="flex gap-2 text-lg leading-relaxed"><span aria-hidden="true">🫓</span><span>{x}</span></li>)}</ul>}
      </section>)}
      {t.timeline && <section className="mt-8" aria-labelledby="timeline">
        <h2 id="timeline" className="text-2xl font-bold">🗓️ ציר זמן</h2>
        <ol className="mt-3 border-r-4 border-amber-200 pr-4">
          {t.timeline.map(([when, what]) => <li key={when + what} className="mb-3"><span className="font-bold text-amber-800">{when}</span> — {what}</li>)}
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
        <p className="mt-4"><Link to={`${LEARN_BASE}/test`} className="font-bold underline">📝 מבחן על פסח לכיתות ג׳–ו׳, עם מחוון</Link></p>
      </section>
      {print && <PrintPreview title={print === 'summary' ? `סיכום: ${t.title}` : `דף עבודה: ${t.title}`} onClose={() => setPrint(null)}>
        {print === 'summary' ? <SummarySheet t={t} /> : <><WorksheetSheet t={t} /><AnswerSheet t={t} /></>}
      </PrintPreview>}
      <p className="mt-8 text-sm text-[var(--muted-foreground)]">הסיכום מבוסס על ספר שמות וספר דברים, על המשנה במסכת פסחים, על ההגדה של פסח ועל מנהגי פסח בקהילות. <Link to="/editorial-policy" className="underline">איך אנחנו בודקים</Link></p>
    </article>
  </HolidayShell>
}

export default function PesachLearn() {
  const { topic } = useParams()
  if (!topic) return <Hub />
  if (topic === 'test') return <Test />
  const t = LEARN_BY_SLUG[topic]
  return t ? <Topic t={t} /> : <NotFound />
}
