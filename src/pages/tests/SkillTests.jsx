import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { TESTS, setDict } from '../../skill/skill'
import { words } from '../../skill/words'
import '../../skill/skill.css'

// /tools/number-memory-test, /tools/reaction-test, /tools/cps-test (owner, 24.12.2026). The games themselves: src/skill/skill.js, the same file as on Thinkabara.
const ALL = [['/tools/number-memory-test', '🧠', 'מבחן זיכרון'], ['/tools/reaction-test', '⚡', 'מבחן זמן תגובה'], ['/tools/cps-test', '🖱️', 'מבחן קליקים (CPS)'], ['/typing/test', '⌨️', 'מבחן הקלדה'], ['/board', '📌', 'חידת היום בלוח']]
function SkillPage({ test, path, emoji, h1, title, description, lead, children, paragraphs, faq, related }) {
  const box = useRef(null)
  useEffect(() => { const el = box.current; setDict(words('he')); TESTS[test](el); return () => el.replaceChildren() }, [test])
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title={title} description={description} path={path} structuredData={faqSchema(faq)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: h1 }]} />
    <h1 className="text-4xl font-black"><span aria-hidden="true">{emoji} </span>{h1}</h1>
    <p className="mt-2 text-lg leading-relaxed">{lead}</p>
    <div ref={box} className="sk" />
    <nav aria-label="עוד מבחנים" className="mb-8 flex flex-wrap gap-2">{ALL.filter(a => a[0] !== path).map(([to, e, l]) => <Link key={to} to={to} className="inline-flex min-h-11 items-center rounded-full border-2 border-slate-300 bg-white px-4 font-bold text-slate-900">{e} {l}</Link>)}</nav>
    {children}
    <SeoBody paragraphs={paragraphs} faq={faq} related={related} />
  </div>
}
const Scale = ({ head, rows }) => <div className="mb-8 overflow-x-auto"><table className="w-full border-collapse text-right"><thead><tr>{head.map(h => <th key={h} className="border-b-2 border-slate-400 p-2">{h}</th>)}</tr></thead><tbody>{rows.map(r => <tr key={r[0]}>{r.map(c => <td key={c} className="border-b border-slate-300 p-2">{c}</td>)}</tr>)}</tbody></table></div>

export const MemoryTest = () => <SkillPage test="memory" path="/tools/number-memory-test" emoji="🧠" h1="מבחן זיכרון" title="מבחן זיכרון אונליין בחינם: משחק עם אתגר יומי"
  description="מבחן זיכרון בחינם לילדים ולמבוגרים: זוכרים אילו ריבועים נדלקו, חוזרים על רצף או על מספר ארוך. אתגר חדש בכל יום, שיא אישי וקישור לאתגר חבר."
  lead="בוחרים משחק, מסתכלים וחוזרים מהזיכרון. האתגר של היום זהה לכולם, כך שאפשר להשוות עם חברים ועם המשפחה. זה משחק לאימון ולהנאה, ולא בדיקה רפואית."
  paragraphs={['יש כאן ארבעה משחקים. באתגר של היום כולם מקבלים אותם לוחות. בריבועים זוכרים מקום, ובכל שלב נוסף עוד ריבוע. בסדר חוזרים על רצף בדיוק כמו שהופיע. במספרים מקלידים מספר שמתארך בספרה בכל סיבוב.', 'רוב המבוגרים זוכרים בערך שבע ספרות ברצף. ילדים בני חמש זוכרים בדרך כלל ארבע, ובני עשר שש.', 'איך זוכרים יותר? מחברים ספרות לקבוצות של שלוש, כמו במספר טלפון. בריבועים מחפשים צורה: מדרגות, האות ר או פרצוף. אפשר גם לומר את הרצף בלב, בקצב. וכשעייפים זוכרים פחות, אז כדאי לנסות שוב אחרי מנוחה.', 'בכיתה: מקרינים את האתגר של היום, והכיתה מחליטה יחד על איזה ריבוע ללחוץ. אחר כך מספרים מי ספר, מי ראה צורה ומי אמר בלב. שלוש דקות, ומתאים לפתיחת בוקר.']}
  faq={[{ q: 'המבחן בודק אם יש לי בעיית זיכרון?', a: 'לא. זה משחק, והוא לא מאבחן שום דבר. אם אתם מודאגים מהזיכרון שלכם או של אדם קרוב, פנו לרופא.' }, { q: 'איזו תוצאה טובה?', a: 'במספרים, 7 או 8 ספרות הן תוצאה רגילה עד טובה למבוגר. בריבועים, מי שמגיע לשלב 9 עשה עבודה מצוינת.' }, { q: 'מתאים לילדים?', a: 'כן. בריבועים ובסדר אין מה לקרוא, ולכן גם ילדי גן יכולים לשחק עם מבוגר.' }, { q: 'התוצאות נשמרות?', a: 'רק בדפדפן שלכם. אין הרשמה ושום דבר לא נשלח.' }]}
  related={[{ label: 'משחקי זיכרון למבוגרים', href: '/adults/memory' }, { label: 'זיכרון אותיות', href: '/online-games/memory-letters' }, { label: 'מבחן IQ', href: '/iq-test' }]} />

export const ReactionTest = () => <SkillPage test="reaction" path="/tools/reaction-test" emoji="⚡" h1="מבחן זמן תגובה" title="מבחן זמן תגובה: כמה מהר אתם מגיבים? (באלפיות שנייה)"
  description="מבחן זמן תגובה בחינם: לוחצים כשהריבוע נהיה ירוק ורואים את הממוצע באלפיות שנייה. יש גם מצב צליל, מצב ״לא לגעת באדום״ ושיא אישי."
  lead="רוב האנשים מגיבים למשהו שהם רואים אחרי כ-250 אלפיות שנייה, רבע שנייה. עושים חמישה ניסיונות ורואים את הממוצע שלכם."
  paragraphs={['מחכים שהריבוע יהיה ירוק ולוחצים מיד. ההמתנה אקראית, ולכן לא עוזר לנחש. במצב צליל לוחצים כששומעים צפצוף, ורוב האנשים מהירים בו יותר. במצב ״לא לגעת באדום״ צריך גם לדעת לעצור.', 'מה משפיע? שינה, עייפות ותרגול. גם המכשיר משפיע: טלפון, מסך ועכבר אלחוטי מוסיפים עיכוב, ולכן משווים תמיד באותו מכשיר.', 'ניסוי לכיתה: כל תלמיד עושה את המבחן שלוש פעמים ומחשב ממוצע. אחר כך משווים בין היד הכותבת ליד השנייה, או לפני ואחרי שתי דקות של קפיצות, ומציירים גרף.']}
  faq={[{ q: 'מהו זמן תגובה ממוצע?', a: 'בין 200 ל-300 אלפיות שנייה במבחן פשוט של ראייה, כמו זה.' }, { q: 'מה קורה אם לוחצים מוקדם מדי?', a: 'הניסיון לא נספר, וחוזרים עליו.' }, { q: 'למה בטלפון יצא לי איטי יותר?', a: 'מסך מגע ודפדפן מוסיפים עיכוב. התגובה האמיתית שלכם מהירה קצת יותר ממה שמופיע.' }, { q: 'אפשר להשתפר?', a: 'קצת. שינה טובה, חימום של כמה סיבובים ואצבע שכבר מונחת על המסך עוזרים.' }]}
  related={[{ label: 'משחקי אונליין', href: '/online-games' }, { label: 'מבחן IQ', href: '/iq-test' }]}>
  <h2 className="mb-2 text-2xl font-bold">איך קוראים את התוצאה</h2>
  <Scale head={['ממוצע (אלפיות שנייה)', 'מה זה אומר']} rows={[['פחות מ-180', 'יוצא דופן'], ['180 עד 220', 'מהיר מאוד'], ['220 עד 270', 'ממוצע'], ['270 עד 350', 'קצת איטי'], ['יותר מ-350', 'איטי: נסו שוב אחרי מנוחה']]} />
</SkillPage>

export const CpsTest = () => <SkillPage test="cps" path="/tools/cps-test" emoji="🖱️" h1="מבחן CPS: קליקים בשנייה" title="מבחן CPS: כמה קליקים בשנייה אתם עושים?"
  description="מבחן CPS בחינם: סופרים קליקים בשנייה במשך 5, 10 או 30 שניות, או לחיצות על מקש הרווח. שיא אישי, רצף יומי וקישור לאתגר חבר."
  lead="CPS פירושו קליקים בשנייה. לוחצים על הריבוע הכי מהר שאפשר, והזמן מתחיל בלחיצה הראשונה. רוב האנשים מגיעים ל-5 עד 7."
  paragraphs={['איך עושים יותר קליקים? משעינים את פרק היד ומזיזים רק את האצבע, ולא מרימים אותה גבוה. מתחילים מ-5 שניות, כי קל יותר לשמור על הקצב. אם היד כואבת, עוצרים.', 'במצב מקש הרווח כל לחיצה נספרת פעם אחת, וגם אם מחזיקים את המקש זה עדיין אחת. בטלפון סופרים נגיעות של האצבע.', 'תרגיל חשבון קטן: עושים שלושה מבחנים של 10 שניות ומחשבים ממוצע. כמה קליקים זה בדקה? ולמה במציאות יצא פחות?']}
  faq={[{ q: 'כמה CPS זה טוב?', a: 'בין 6 ל-8 קליקים בשנייה זה כבר מהיר. מעל 10 נדיר עם אצבע אחת.' }, { q: 'איך מחשבים?', a: 'מחלקים את מספר הלחיצות בשניות. 32 לחיצות ב-5 שניות הן 6.4 CPS.' }, { q: 'איזה זמן לבחור?', a: '5 שניות מראות את המהירות הכי גבוהה שלכם. 30 שניות מראות גם כמה זמן אתם מחזיקים בה.' }]}
  related={[{ label: 'משחקי אונליין', href: '/online-games' }, { label: 'קורס הקלדה עיוורת', href: '/typing' }]}>
  <h2 className="mb-2 text-2xl font-bold">מה אומרת התוצאה</h2>
  <Scale head={['קליקים בשנייה', 'הדירוג שלנו, בשביל הכיף']} rows={[['פחות מ-4', 'רגוע'], ['4 עד 6', 'ממוצע'], ['6 עד 9', 'מהיר'], ['9 עד 12', 'מהיר מאוד'], ['12 ומעלה', 'ברק']]} />
</SkillPage>
