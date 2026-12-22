import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { AGES, BOXES, bannerLetters, boxPages, boxQuiz, chunk, cleanNames } from '../../data/weekBox'
import { currentSeason } from '../../data/holidaySeason'
import './week-box.css'

// "קופסה מוכנה לשבת, לחג או לכיתה" (owner, 23.12.2026). Names stay in the page, nothing is sent or saved.
const FAQ = [
  { q: 'מה יש בקופסה?', a: 'ארבעה דברים שמדפיסים בלחיצה: חידון מותאם לגילאים, כרטיסי שם, שרשרת אותיות לקישוט ורשימת הכנה. לצידם מחכים משחק, דף או חוברת לכל גיל ועוד רעיונות.' },
  { q: 'איך מכינים את השרשרת?', a: 'צובעים את הדגלים, גוזרים, מקפלים את הפס העליון ומדביקים אותו סביב חוט. אפשר לתת לכל ילד אות אחת.' },
  { q: 'השמות נשמרים?', a: 'לא. השמות נשארים בעמוד עד שסוגרים אותו, ולא נשלחים אלינו.' },
  { q: 'צריך להירשם או לשלם?', a: 'לא. הקופסה בחינם.' },
]
const COLORS = ['#ffd43b', '#a5d8ff', '#b2f2bb', '#ffc9c9', '#d0bfff', '#ffd8a8']

export default function WeekBox() {
  const [q] = useSearchParams(), [kind, setKind] = useState(BOXES[q.get('for')] ? q.get('for') : 'shabbat'), [ages, setAges] = useState(['gan', 'ab']), [raw, setRaw] = useState(''), [print, setPrint] = useState(false), [soon, setSoon] = useState('')
  useEffect(() => setSoon(currentSeason()?.id || ''), [])
  const box = BOXES[kind], names = cleanNames(raw), on = ages.length ? ages : ['gan'], quiz = boxQuiz(box, on), pages = boxPages(box, on), label = a => AGES.find(x => x[0] === a)[1]
  const toggle = a => setAges(v => AGES.map(x => x[0]).filter(x => x === a ? !v.includes(a) : v.includes(x)))
  const foot = 'ugabuga.co.il/box'
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="קופסה מוכנה לשבת, לחג או לכיתה — להדפסה" description="בוחרים אירוע וגילאים, כותבים שמות, ומקבלים ערכה אחת להדפסה: חידון, כרטיסי שם, שרשרת קישוט, משחק ודף לכל גיל. בחינם ובלי הרשמה." path="/box" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'קופסה מוכנה' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">קופסה מוכנה</h1>
    <p className="mx-auto mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">לשבת, לחג או לכיתה. בוחרים, כותבים שמות ומדפיסים הכול יחד.</p>
    <div className="wb-form">
      <fieldset><legend>למה מתכוננים?</legend><div className="wb-row">{Object.entries(BOXES).map(([id, b]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{b.icon} {b.name}{soon === id && <small>החג הבא</small>}</button>)}</div></fieldset>
      <fieldset><legend>מי יהיה שם?</legend><div className="wb-row">{AGES.map(([a, t]) => <button key={a} type="button" aria-pressed={ages.includes(a)} onClick={() => toggle(a)}>{t}</button>)}</div></fieldset>
      <label>שמות לכרטיסים <span>(לא חובה, עד 40, פסיק או שורה בין שם לשם)</span><textarea rows="3" value={raw} onChange={e => setRaw(e.target.value)} placeholder="נועה, איתי, סבתא רותי" /></label>
    </div>
    <section className="wb-box"><h2>הקופסה שלכם: {box.icon} {box.name}</h2>
      <ul><li><b>חידון</b> {quiz.length} שאלות לפי הגיל, עם תשובות</li><li><b>כרטיסי שם</b> {names.length ? `${names.length} שמות` : 'ריקים, למילוי ביד'}</li><li><b>שרשרת</b> ״{box.word}״ לצביעה ולתלייה</li><li><b>שאלות לשולחן</b> ורשימת הכנה</li></ul>
      <button type="button" onClick={() => setPrint(true)}>🖨️ מדפיסים את הקופסה</button></section>
    <section className="wb-more"><h2>מוסיפים לקופסה</h2><div>
      <Link to={box.game[1]}><small>משחק</small>{box.game[0]}</Link>{pages.map(([a, t, to]) => <Link key={to} to={to}><small>{label(a)}</small>{t}</Link>)}{box.extra.map(([t, to]) => <Link key={to} to={to}><small>עוד</small>{t}</Link>)}</div></section>
    <div className="mt-10"><SeoBody paragraphs={['יום חמישי בערב, בשבת מגיעים בני דודים בגיל ארבע ובגיל עשר, ואין זמן לחפש. הקופסה אוספת את מה שכבר יש באתר ומוסיפה דפים שנבנים בשבילכם: חידון שהקטנים והגדולים יכולים לענות עליו, כרטיס לכל אורח וקישוט שהילדים מכינים בעצמם.', 'גננת או מורה יכולה להדביק את רשימת השמות של הכיתה ולקבל כרטיס לכל ילד. הדגלים מודפסים בקו מתאר, כך שגם מדפסת שחור־לבן מספיקה.']} faq={FAQ} related={[{ label: 'בוגה של השבוע', href: '/week' }, { label: 'פעילויות לשבת', href: '/shabbat-activities' }, { label: 'כל החגים', href: '/holidays' }]} /></div>
    {print && <PrintPreview title={`קופסה מוכנה: ${box.name}`} onClose={() => setPrint(false)}>
      <div className="buga-a4 wb-sheet" dir="rtl"><h1>{box.icon} הקופסה שלנו ל{box.name === 'הכיתה' ? 'כיתה' : box.name}</h1><h2>לפני שמתחילים</h2>{['מדפיסים את כל הדפים', 'נותנים לכל ילד אות לצבוע', 'גוזרים ומקפלים את כרטיסי השם', 'תולים את השרשרת', `פותחים ב: ${box.game[0]}`].map(t => <p key={t}>☐ {t}</p>)}
        <h2>שאלות שמתחילות שיחה</h2>{box.talk.map(t => <p key={t} className="wb-talk">{t}</p>)}<h2>מי רוצה עוד?</h2>{pages.map(([a, t]) => <p key={t}>{label(a)}: {t}</p>)}<footer>{foot}</footer></div>
      <div className="buga-a4 wb-sheet" dir="rtl"><h1>החידון של {box.name}</h1><p>המנחה קורא בקול. הקטנים עונים ראשונים!</p><ol className={quiz.length > 5 ? 'is-long' : ''}>{quiz.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol><footer>{foot}</footer></div>
      {chunk(names.length ? names : Array(8).fill(''), 8).map((page, i) => <div key={i} className="buga-a4 wb-cards" dir="rtl">{page.map((n, j) => <div key={j} className="wb-card" style={{ '--c': COLORS[j % 6] }}><i /><b className={n.length > 12 ? 'is-long' : ''}>{n}</b></div>)}</div>)}
      {chunk(bannerLetters(box.word), 4).map((page, i) => <div key={i} className="buga-a4 wb-flags">{page.map((c, j) => <svg key={j} viewBox="0 0 200 270" role="img" aria-label={c}><path d="M8 34 H192 V200 L100 262 L8 200 Z" fill="#fff" stroke="#1e293b" strokeWidth="3" /><path d="M8 8 H192 V34 H8 Z" fill="#fff" stroke="#1e293b" strokeWidth="2" strokeDasharray="6 5" /><text x="100" y="170" textAnchor="middle" fontSize="140" fontWeight="900" fill="#fff" stroke="#1e293b" strokeWidth="6" paintOrder="stroke">{c}</text></svg>)}</div>)}
    </PrintPreview>}
  </div>
}
