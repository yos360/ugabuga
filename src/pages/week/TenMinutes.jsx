import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { GRADES, myGrade, saveGrade } from '../../utils/myBuga'
import { TIMES, lesson, topicsFor } from '../../data/tenMinutes'
import './week-box.css'

// "שיעור בעוד 10 דקות" (owner, 23.12.2026): built from the site's own pages, without AI, at once.
const FAQ = [
  { q: 'איך השיעור נבנה?', a: 'לכל נושא כתבנו מראש שאלת פתיחה, ואליה מצטרפים עמוד הלימוד או התרגול שכבר יש באתר לאותה כיתה, משחק קצר וסיום. אין כאן בינה מלאכותית.' },
  { q: 'צריך להדפיס?', a: 'לא חייבים. אפשר להקרין את עמוד הלימוד, ולהדפיס רק את מהלך השיעור או את הדף שבתוך העמוד.' },
  { q: 'זה מתאים למורה מחליפה?', a: 'כן. מהלך השיעור כתוב במשפטים קצרים, ואין צורך בהכנה או בציוד מיוחד.' },
]
export default function TenMinutes() {
  const [g, setG] = useState(3), [topic, setTopic] = useState(''), [min, setMin] = useState(10), [print, setPrint] = useState(false)
  useEffect(() => { if (!window.__PRERENDER__ && Number(myGrade())) setG(Number(myGrade())) }, [])
  const topics = topicsFor(g), l = lesson(g, topic || topics[0].id, min), groups = [...new Set(topics.map(t => t.group))]
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="שיעור בעוד 10 דקות — מהלך שיעור מוכן לפי כיתה ונושא" description="שיעור מתחיל ואין מה ללמד? בוחרים כיתה, נושא וזמן, ומקבלים מיד פתיחה, עמוד לימוד, משחק וסיום. לכיתות א׳–ו׳, בחינם ובלי הרשמה." path="/classroom/ten-minutes" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לכיתה', href: '/classroom' }, { label: 'שיעור בעוד 10 דקות' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">שיעור בעוד 10 דקות</h1>
    <p className="mx-auto mt-2 max-w-xl text-center text-lg text-[var(--muted-foreground)]">כיתה, נושא וזמן. השיעור כבר מוכן למטה.</p>
    <div className="wb-form">
      <fieldset><legend>איזו כיתה?</legend><div className="wb-row">{[1, 2, 3, 4, 5, 6].map(n => <button key={n} type="button" aria-pressed={g === n} onClick={() => { setG(n); saveGrade(String(n)) }}>{GRADES[n].replace('כיתה ', '')}</button>)}</div></fieldset>
      <label>מה הנושא?<select value={l.t.id} onChange={e => setTopic(e.target.value)}>{groups.map(x => <optgroup key={x} label={x}>{topics.filter(t => t.group === x).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}</select></label>
      <fieldset><legend>כמה זמן יש?</legend><div className="wb-row">{Object.keys(TIMES).map(Number).map(m => <button key={m} type="button" aria-pressed={min === m} onClick={() => setMin(m)}>{m} דקות</button>)}</div></fieldset>
    </div>
    <ol className="wb-lesson">{l.steps.map(([m, title, text, link]) => <li key={title}><span><b>{m}</b> {m === 1 ? 'דקה' : 'דק׳'}</span><div><h2>{title}</h2><p>{text}</p>{link && <Link to={link[1]}>{link[0]} ←</Link>}</div></li>)}</ol>
    <button type="button" className="wb-print" onClick={() => setPrint(true)}>🖨️ מדפיסים את מהלך השיעור</button>
    <div className="mt-10"><SeoBody paragraphs={['מורה חולה, שיעור שהתפנה, או עשר דקות שנשארו לפני הצלצול. במקום לחפש בין אלפי דפים, מקבלים כאן מהלך אחד קצר שאפשר להתחיל ממנו מיד.', 'השאלה הראשונה מדברת עם כל הכיתה ולא דורשת ציוד. אחריה פותחים את עמוד הלימוד של הכיתה, משחקים, ומסיימים בבדיקה קצרה של מה שהובן.']} faq={FAQ} related={[{ label: 'השבוע בכיתה שלי', href: '/classroom/this-week' }, { label: 'חימום של 3 דקות', href: '/classroom/warm-up' }, { label: 'חידון חי', href: '/live' }]} /></div>
    {print && <PrintPreview title={`מהלך שיעור: ${l.t.name}`} onClose={() => setPrint(false)}><div className="buga-a4 wb-sheet" dir="rtl"><h1>{l.t.name}</h1><p>{GRADES[g]} · {min} דקות</p>
      {l.steps.map(([m, title, text, link]) => <section key={title}><h2>{title} · {m === 1 ? 'דקה' : `${m} דקות`}</h2><p>{text}</p>{link && <p>☐ {link[0]}: <span dir="ltr">ugabuga.co.il{link[1]}</span></p>}</section>)}
      <h2>הערות לשיעור הבא</h2><div className="wb-lines" /></div></PrintPreview>}
  </div>
}
