import { useState } from 'react'
import { HDate } from '@hebcal/core'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { GAN_YEAR } from '../../data/kindergartenYear'
import { CHANNEL_GO } from '../../data/brand'
import WeeklySheetSubscribe from '../../components/calendar/WeeklySheetSubscribe'
import { GRADE_CARDS, SUBJECTS, visibleGradeCards, elementarySubjectGroups } from '../../classroom/gradeHubData'
export { GRADE_CARDS, SUBJECTS } from '../../classroom/gradeHubData'

// Two entrances by audience: /gan for kindergarten teachers (this month in the gan first, then by area) and
// /classroom/by-grade for teachers (one card per grade). Only links to existing pages — tests/audience-hubs.test.mjs.

export const GAN_SECTIONS = [
  { emoji: '🔤', title: 'אותיות, צלילים ושפה', links: [['איפה שומעים את הצליל?', '/printables/sound-position'], ['כרטיסיות אותיות', '/printables/letter-flashcards'], ['פאזל מילה', '/printables/word-puzzles'], ['משחק אותיות לגן', '/letters/game'], ['דף שם לצביעה', '/printables/name-coloring'], ['אותיות למעבר בעיפרון', '/printables/hebrew-letters']] },
  { emoji: '🔢', title: 'מספרים וחשבון ראשון', links: [['מספרים למעבר בעיפרון', '/printables/numbers'], ['סרגל מספרים', '/printables/number-strip'], ['צביעה לפי מספרים', '/printables/color-by-number'], ['חוברת עבודה לגן חובה', '/booklets/kindergarten']] },
  { emoji: '😊', title: 'רגשות, חברה ותקשורת', links: [['כרטיסיות רגשות', '/printables/emotion-cards'], ['כרטיסי ויסות וסדר יום', '/printables/sensory-communication-cards'], ['שפה חברתית', '/speech/language/social'], ['קלינאות תקשורת — חומרים', '/speech']] },
  { emoji: '🎨', title: 'יצירה וצביעה', links: [['דפי צביעה', '/printables/coloring'], ['צביעה לפי אות', '/printables/color-by-letter'], ['מבוכים', '/printables/mazes'], ['אוריגמי לילדים', '/origami'], ['יצירה לגן לפי נושא ועונה', '/gan/crafts']] },
  { emoji: '🎮', title: 'משחקים', links: [['פעילות לגן לפי נושא ועונה', '/gan/activities'], ['משחקים לגן', '/games/kindergarten'],['איפה הצליל — אונליין', '/online-games/sound-position'], ['משחק זיכרון אותיות', '/online-games/memory-letters'], ['גלגל מזל', '/wheel']] },
  { emoji: '🗂️', title: 'ארגון הגן', links: [['השנה בגן — נושאים לפי חודשים', '/classroom/kindergarten-year-plan'], ['מדבקות שם', '/printables/name-labels'], ['טפסים ותכנון לגננת', '/printables/teacher-templates'], ['יומן גן אישי', '/printables/kindergarten-memory-book'], ['מסיבת סיום גן', '/ideas/kindergarten-graduation']] },
  { emoji: '🎒', title: 'מוכנים לכיתה א׳', links: [['חבילת מוכנות לכיתה א׳ להדפסה', '/booklets/first-grade-readiness'], ['הכנה לכיתה א׳', '/classroom/first-grade'], ['חוברת עבודה לגן חובה', '/booklets/kindergarten'], ['קוראים רק מה שלמדנו', '/letters/reading-practice']] },
]

export const TEACHER_TOOLS = [['תעודות הערכה לכל הכיתה', '/classroom/report-card'], ['מחולל תעודות', '/tools/certificates'], ['חימום לפני השיעור', '/classroom/warm-up'], ['חדרי בריחה לכיתה', '/tools/escape-rooms/topic/classroom'], ['הערכה מילולית בתעודה', '/classroom/report-card-comments'], ['בוגה לייב — חידון חי לכיתה', '/live'], ['מבחן אמריקאי אונליין', '/classroom/quiz'], ['שיעורי בית אינטראקטיביים', '/teachers'], ['מחולל תשבצים', '/tools/crossword-maker'], ['מחולל תפזורת', '/tools/word-search'], ['מחולל בינגו', '/tools/bingo-maker'], ['רשימת הכיתה שלי', '/classroom/roster'], ['דפי עבודה בחשבון', '/printables/math-worksheets'], ['לוח חופשות', '/school-holidays'], ['חוברות עבודה', '/booklets']]

const monthNow = () => { const m = new HDate().getMonthName(); return m.startsWith('Adar') ? 'Adar' : m }
const card = 'rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-5'
const LinkList = ({ links }) => <ul className="mt-3 grid gap-1">{links.map(([label, to]) => <li key={to + label}><Link to={to} className="flex min-h-[44px] items-center rounded-xl px-2 font-bold hover:bg-[var(--muted)]/40">{label} <span aria-hidden="true" className="mr-auto text-slate-400">←</span></Link></li>)}</ul>

function Channel() {
  return <div className="mt-8 flex flex-wrap items-center justify-center gap-3 rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-5 text-center">
    <p className="text-lg font-bold">📢 דף חדש כל יום, ישר לוואטסאפ</p>
    <a href={CHANNEL_GO} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center rounded-2xl bg-emerald-600 px-5 font-bold text-white hover:bg-emerald-700">הצטרפו לערוץ</a>
    <Link to="/request" className="inline-flex min-h-[48px] items-center rounded-2xl border-2 border-violet-300 bg-white px-5 font-bold">חסר לכם דף? בקשו ונכין</Link>
  </div>
}

const GAN_FAQ = [
  { q: 'מה יש כאן לגננות?', a: 'כל מה שהאתר מציע לגן, מסודר לפי תחומים: אותיות וצלילים, מספרים, רגשות ותקשורת, יצירה, משחקים, ארגון הגן והכנה לכיתה א׳ — ובראש העמוד הנושאים של החודש העברי הנוכחי עם דפים מוכנים.' },
  { q: 'הכול בחינם?', a: 'כן. בלי הרשמה ובלי תשלום. מדפיסים, משחקים, ואפשר לבקש דף שחסר ואנחנו מכינים.' },
]
export function GanHub() {
  const now = monthNow(), i = Math.max(0, GAN_YEAR.findIndex(m => m.month === now)), m = GAN_YEAR[i], next = GAN_YEAR[(i + 1) % GAN_YEAR.length]
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="לגננת — דפי עבודה, משחקים ונושאים לגן לפי חודשים (חינם)" description="כל מה שצריך לגן במקום אחד: נושאי החודש בגן עם דפים מוכנים, אותיות וצלילים, מספרים, כרטיסיות רגשות, דפי צביעה, משחקים לגן, ארגון הגן והכנה לכיתה א׳. בחינם ובלי הרשמה." path="/gan" structuredData={faqSchema(GAN_FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl"><span aria-hidden="true">🧸 </span>לגננת — כל מה שצריך לגן</h1>
    <p className="mx-auto mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">נושאי החודש, דפים להדפסה ומשחקים — מסודרים לפי מה שעושים בגן. בחינם, בלי הרשמה.</p>
    <section aria-labelledby="gan-month" className="mt-8 rounded-3xl border-2 border-violet-400 bg-violet-50 p-5 shadow-[0_6px_0_#c4b5fd]">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="gan-month" className="text-2xl font-black"><span aria-hidden="true">{m.emoji}</span> החודש בגן: {m.name}</h2>
        <Link to="/classroom/kindergarten-year-plan" className="font-bold underline">כל השנה בגן ←</Link></div>
      <p className="mt-2"><b>נושאים:</b> {m.themes.join(' · ')}</p>
      <p className="mt-1"><b>רעיון לפעילות:</b> {m.idea}</p>
      <div className="mt-3 flex flex-wrap gap-2">{m.links.map(([label, to]) => <Link key={to} to={to} className="inline-flex min-h-[44px] items-center rounded-2xl border-2 border-violet-300 bg-white px-4 font-bold">{label}</Link>)}</div>
      <p className="mt-3 text-sm text-slate-600">ובחודש הבא, {next.name}: {next.themes.join(' · ')}</p>
    </section>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{GAN_SECTIONS.map(s => <section key={s.title} className={card}><h2 className="text-xl font-black"><span aria-hidden="true">{s.emoji}</span> {s.title}</h2><LinkList links={s.links} /></section>)}</div>
    <WeeklySheetSubscribe only="gan" />
    <Channel />
    <div className="mt-10"><SeoBody paragraphs={[
      'העמוד הזה מרכז את כל מה שעוגה בוגה מציעה לגננות ולצוותי גן. בראש העמוד מופיעים הנושאים של החודש העברי הנוכחי — חגים, עונות ונושאים קבועים של שנת הגן — עם רעיון לפעילות ודפים מוכנים, והוא מתחלף לבד בכל ראש חודש.',
      'מתחת לזה הכול מסודר לפי תחומים: אותיות וצלילים למודעות פונולוגית, מספרים וחשבון ראשון, רגשות ותקשורת, יצירה, משחקים וארגון הגן. כל הדפים מוכנים להדפסה ב־A4, ורבים מהם מתחלפים בכל לחיצה, כך שאפשר להדפיס סט חדש לכל קבוצה.',
    ]} faq={GAN_FAQ} related={[{ label: 'למורה — לפי כיתה', href: '/classroom/by-grade' }, { label: 'חדר מורים', href: '/classroom' }, { label: 'חגים ומועדים', href: '/holidays' }]} /></div>
  </div>
}

const GRADE_LINKS = GRADE_CARDS.reduce((n, g) => n + g.links.length, 0)
const TEACHER_FAQ = [
  { q: 'איך מוצאים רק חומר במקצוע שלי?', a: 'לוחצים על שם המקצוע מעל הכרטיסים, למשל "אנגלית", ובכל כיתה נשארים רק הקישורים במקצוע הזה. לחיצה על "כל המקצועות" מחזירה את הכול.' },
  { q: 'מה יש בעמוד למורה?', a: 'כרטיס לכל כיתה מא׳ עד י״ב עם החומרים שמתאימים לה — חשבון לפי נושאים, הבנת הנקרא, הכתבה, אנגלית, הכנה למבחן מחוננים, משחקים וחוברות לבגרות — ומתחת כלים לכל כיתה: חידון חי, מבחן אונליין, שיעורי בית ומחוללי דפים.' },
  { q: 'איך מדפיסים דפי עבודה עם תשובות?', a: 'בכיתות א׳–ו׳ יש קישור ישיר לחוברת חשבון, עברית ואנגלית עם דף תשובות. בחוברת לוחצים על ההדפסה או PDF ובוחרים חוברת מלאה, לתלמיד בלי תשובות או למורה רק תשובות.' },
  { q: 'אפשר לשלוח לתלמידים לתרגול בבית?', a: 'כן. בשיעורי הבית האינטראקטיביים בונים משימות, שולחים קישור לכיתה ורואים מי סיים. רוב הדפים עובדים גם אונליין וגם להדפסה.' },
]
export function TeacherByGrade() {
  const [subject, setSubject] = useState('all')
  const cards = visibleGradeCards(subject)
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="למורה — דפי עבודה ותרגול לפי כיתה, א׳ עד י״ב (חינם)" description="חומרים למורות ולמורים לפי כיתה: חשבון לפי נושאים, הבנת הנקרא, הכתבה, אנגלית, משחקים וחומר לבגרות — ועוד כלים לכל כיתה: חידון חי, מבחן אונליין ושיעורי בית. בחינם." path="/classroom/by-grade" structuredData={faqSchema(TEACHER_FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לכיתה', href: '/classroom' }, { label: 'למורה — לפי כיתה' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl"><span aria-hidden="true">🧑‍🏫 </span>למורה — לפי כיתה</h1>
    <p className="mx-auto mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">דפי עבודה, חוברות, תרגול ומשחקים לכיתות א׳ עד י״ב: {GRADE_LINKS} קישורים לפי כיתה ומקצוע. ביסודי: תרגול וחוברות להדפסה עם תשובות בכל אחד משלושת מקצועות הליבה. בחינם, בלי הרשמה.</p>
    <div id="grade-picker" className="mt-6 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-4 sm:p-5">
      <h2 className="text-xl font-black">1. בוחרים כיתה</h2>
      <nav aria-label="קפיצה לכיתה" className="mt-3 grid gap-4">
        {[['יסודי · א׳–ו׳', 1, 6], ['חטיבה ותיכון · ז׳–י״ב', 7, 12]].map(([label, first, last]) => {
          const grades = cards.filter(g => g.n >= first && g.n <= last)
          return grades.length ? <div key={first}>
            <h3 className="mb-2 text-sm font-bold text-[var(--muted-foreground)]">{label}</h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{grades.map(g => <a key={g.n} href={`#grade-${g.n}`} className="flex min-h-[48px] items-center justify-center rounded-xl border-2 border-violet-300 bg-violet-50 px-2 text-base font-black text-slate-900 hover:bg-violet-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600">כיתה {g.name}</a>)}</div>
          </div> : null
        })}
      </nav>
      <h2 className="mt-5 text-xl font-black">2. בוחרים מקצוע (לא חובה)</h2>
      <div role="group" aria-label="סינון לפי מקצוע" className="mt-3 flex flex-wrap gap-2">{SUBJECTS.map(([id, label]) => <button key={id} type="button" aria-pressed={subject === id} onClick={() => setSubject(id)} className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 sm:text-base ${subject === id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-400 bg-white text-slate-900'}`}>{label}</button>)}</div>
      <p role="status" className="mt-3 text-sm text-[var(--muted-foreground)]">{cards.length} כיתות · {cards.reduce((n, g) => n + g.links.length, 0)} קישורים</p>
    </div>
    <aside className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-slate-900">
      <p className="font-black">🖨️ רוצים דף עבודה או תשובות?</p>
      <p className="mt-1 text-sm">בחרו חוברת מסומנת עם תשובות. לחצו על „לחוברת המלאה — הדפסה או PDF” ובחלון ההדפסה בחרו חוברת מלאה, עותק לתלמיד בלי תשובות, או רק דף התשובות למורה. בדפי התרגול המסומנים בחרו להוסיף דף פתרונות.</p>
    </aside>
    <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">{cards.map(g => <section key={g.n} id={`grade-${g.n}`} aria-labelledby={`grade-title-${g.n}`} className={`${card} scroll-mt-24 min-w-0`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id={`grade-title-${g.n}`} className="text-2xl font-black">כיתה {g.name}</h2><a href="#grade-picker" className="inline-flex min-h-[44px] items-center text-sm font-bold underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">בחירת כיתה מחדש ↑</a></div>
      {g.n <= 6 ? <div className="mt-3 grid gap-3">{elementarySubjectGroups(g.links).map(group => <div key={group.id} className="min-w-0 rounded-xl border border-[var(--border)] p-2">
        <h3 className="px-2 text-lg font-black">{group.title}</h3>
        <LinkList links={group.links} />
      </div>)}</div> : <LinkList links={g.links} />}
    </section>)}</div>
    <section className={`${card} mt-6`}><h2 className="text-2xl font-black"><span aria-hidden="true">🧰</span> כלים לכל כיתה</h2>
      <ul className="mt-3 grid gap-1 sm:grid-cols-2">{TEACHER_TOOLS.map(([label, to]) => <li key={to}><Link to={to} className="flex min-h-[44px] items-center rounded-xl px-2 font-bold hover:bg-[var(--muted)]/40">{label} <span aria-hidden="true" className="mr-auto text-slate-400">←</span></Link></li>)}</ul></section>
    <WeeklySheetSubscribe />
    <Channel />
    <div className="mt-10"><SeoBody paragraphs={[
      'מורה מחפשת חומר לכיתה מסוימת, לא לנושא כללי. לכן בעמוד הזה כל כיתה מקבלת כרטיס משלה: חשבון לפי נושאי הכיתה עם הסבר, תרגול בשלוש רמות ומבחן, קטעי הבנת הנקרא מקוריים עם שאלות, הכתבה, אנגלית ומשחקים שמתאימים לגיל.',
      'מתחת לכרטיסים יש כלים שעובדים בכל כיתה: בוגה לייב — חידון חי שהתלמידים עונים עליו מהטלפון, מבחן אמריקאי שנבדק לבד, שיעורי בית אינטראקטיביים, ומחוללי תשבצים, תפזורות ובינגו.',
    ]} faq={TEACHER_FAQ} related={[{ label: 'לגננת', href: '/gan' }, { label: 'חדר מורים', href: '/classroom' }, { label: 'מתמטיקה לפי כיתה', href: '/math' }]} /></div>
  </div>
}
