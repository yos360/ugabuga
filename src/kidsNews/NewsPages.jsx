import { Link, useParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import ALL from './index.json'
import { TOPICS, heDate, pic } from './topics'
import './news.css'

export function NewsCards({ list }) {
  return <div className="nw-cards">{list.map(s => <Link key={s.slug} to={`/news/${s.slug}`}><img src={pic(s.slug)} alt="" width="1200" height="675" loading="lazy" /><small>{TOPICS[s.topic][0]} {TOPICS[s.topic][1]} · {heDate(s.date)}</small><b>{s.title}</b><span>{s.description}</span></Link>)}</div>
}
const FAQ = [
  { q: 'כל כמה זמן יש סיפור חדש?', a: 'כל יום שבו מצאנו סיפור ובדקנו אותו. אם אי אפשר לאמת סיפור עם מקורות טובים, מדלגים על היום ולא מנחשים.' },
  { q: 'מה לא תמצאו כאן?', a: 'פוליטיקה, מלחמות, פשע ואסונות. אנחנו בוחרים חיות, חלל, מדע, ספורט, המצאות וארכאולוגיה.' },
  { q: 'לאיזה גיל זה מתאים?', a: 'לכל סיפור יש שתי גרסאות: קלה לכיתות ב׳–ג׳ ומלאה לכיתות ד׳–ו׳. השאלות זהות, ולכן אפשר לדבר על הסיפור יחד גם בכיתה מעורבת.' },
  { q: 'מאיפה המידע?', a: 'ממי שעשה את העבודה: סוכנויות חלל, אוניברסיטאות, רשויות טבע, מוזיאונים ואיגודי ספורט. הקישורים למקורות נמצאים בסוף כל סיפור. את הטקסט אנחנו כותבים בעצמנו, בעזרת AI, ובודקים כל עובדה מול המקור.' },
  { q: 'אפשר לפתוח איתו שיעור?', a: 'כן, ובחינם. לוחצים על "מסך כיתה" ומקרינים על הלוח, או מדפיסים דף לכל ילד. התשובות בדף נפרד.' },
]
const RELATED = [{ label: 'קטעי קריאה ואנסין', href: '/unseen' }, { label: 'חידה יומית', href: '/riddles/daily' }, { label: 'חידת הצורות', href: '/riddles/shapes' }]

export default function NewsHub() {
  const used = Object.keys(TOPICS).filter(t => ALL.some(s => s.topic === t))
  const desc = 'סיפור אמיתי אחד ביום לילדים: חיות, חלל, מדע וספורט. שתי רמות קריאה, שאלות, דף עבודה להדפסה ותשובות. בחינם.'
  return <div className="nw-page buga-fade-in" dir="rtl">
    <SEO title="חדשות לילדים: סיפור אמיתי כל יום, עם שאלות ודף להדפסה" description={desc} path="/news" structuredData={[faqSchema(FAQ)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חדשות לילדים' }]} />
    <h1>חדשות לילדים</h1>
    <p className="nw-lead">סיפור אמיתי אחד ביום, בשתי רמות קריאה. קוראים, עונים על ארבע שאלות, מנסים משהו בבית, וחוזרים מחר לפתרון של החידה.</p>
    <nav className="nw-topics" aria-label="נושאים">{used.map(t => <Link key={t} to={`/news/topic/${t}`}>{TOPICS[t][0]} {TOPICS[t][1]}</Link>)}</nav>
    <NewsCards list={ALL} />
    <div className="mt-12"><SeoBody faq={FAQ} related={RELATED} /></div>
  </div>
}
export function NewsTopic() {
  const { topic } = useParams(), t = TOPICS[topic], list = ALL.filter(s => s.topic === topic)
  const [emoji, name, text] = t || ['🗞️', 'חדשות לילדים', 'את הנושא הזה לא מצאנו.']
  return <div className="nw-page buga-fade-in" dir="rtl">
    <SEO title={`${name}: חדשות לילדים עם שאלות ודף להדפסה`} description={`${text} סיפורים אמיתיים לילדים בשתי רמות קריאה, עם שאלות ודף להדפסה.`} path={`/news/topic/${topic}`} noindex={list.length < 4} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חדשות לילדים', href: '/news' }, { label: name }]} />
    <h1>{emoji} {name}: חדשות לילדים</h1><p className="nw-lead">{text}</p>
    <NewsCards list={list} /><p><Link className="nwt-all" to="/news">כל הסיפורים</Link></p>
  </div>
}
