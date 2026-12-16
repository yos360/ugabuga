import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../../components/ui/SEO'
import Breadcrumbs from '../../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../../components/ui/SeoBody'
import { startMotion } from './motionRaces'
import './motion-races.css'

// מירוצי תנועה (/iq-test/motion, owner 16.12.2026): free 3D speed-and-time puzzles, drawn by motionRaces.js into #mq-stage.
const FAQ = [
  { q: 'מה זה מירוצי תנועה?', a: 'חידות מונפשות על מהירות, זמן ומרחק. מכוניות, סוסים, טילים, שחיינים, סירות, חלזונות, מטוסים ומעליות מתחרים, כל אחד אל המטרה שלו. חלק מהדרך מוסתר, וצריך לנחש מי יגיע ראשון.' },
  { q: 'איך פותרים?', a: 'מסתכלים כמה מהר כל מתחרה זז לפני שהוא נעלם, כמה דרך נשארה לו, וזוכרים: זמן = מרחק ÷ מהירות. יש כאלה שיוצאים מאוחר או מקו אחר.' },
  { q: 'זה בחינם?', a: 'כן, לגמרי בחינם ובלי הרשמה. בכל מירוץ יש כפתור "מירוץ חדש" שמייצר גרסה חדשה.' },
]

export default function MotionRaces() {
  useEffect(() => { let stop = null; try { stop = startMotion() } catch { /* no WebGL */ } return () => stop && stop() }, [])
  return <div dir="rtl" className="mx-auto max-w-5xl px-3 py-6">
    <SEO title="מירוצי תנועה: חידות IQ מונפשות על מהירות וזמן" description="מירוצי תנועה בחינם: צופים במכוניות, סוסים, טילים ועוד שדוהרים כל אחד לדגל שלו, ומנחשים מי יגיע ראשון. חידות חשיבה מונפשות בתלת־ממד." path="/iq-test/motion" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'מבחן IQ', href: '/iq-test' }, { label: 'מירוצי תנועה' }]} />
    <h1 className="text-center text-3xl font-black sm:text-4xl">🏁 מירוצי תנועה: מי יגיע ראשון?</h1>
    <p className="mx-auto mt-2 max-w-3xl text-center text-lg">שמונה מירוצים מונפשים. כל מתחרה דוהר לדגל שלו, חלק מהדרך מוסתר, ואתם מנחשים מי יגיע ראשון. בחינם, וגרסה חדשה בכל לחיצה.</p>
    <div className="mq">
      <div id="mq-nav" className="mq-nav" aria-label="בחירת מירוץ" />
      <div id="mq-ttl" className="mq-ttl" />
      <div id="mq-prog" hidden />
      <div id="mq-stage" className="mq-stage" dir="ltr"><div id="mq-ov" className="mq-ov" /></div>
      <div className="mq-q" id="mq-q" />
      <div className="mq-opts" id="mq-opts" />
      <div className="mq-bar">
        <button type="button" className="mq-b dark" id="mq-replay">↺ שוב</button>
        <div id="mq-msg" className="mq-msg" role="status" />
        <button type="button" className="mq-b" id="mq-again">🎲 מירוץ חדש</button>
      </div>
    </div>
    <p className="text-center">רוצים הערכת IQ? עשו את <Link to="/iq-test" className="underline">מבחן ה־IQ</Link> או צאו ל<Link to="/iq-test/quest" className="underline">מסע ה־IQ של בוגה</Link>.</p>
    <div className="mt-8"><SeoBody paragraphs={[
      'מירוצי התנועה של עוגה בוגה הם חידות חשיבה על מהירות, זמן ומרחק. בכל מירוץ המתחרים יוצאים, חלק מהדרך מוסתר מאחורי מנהרה, שיחים או ענן, וצריך לחשב מי יגיע ראשון לדגל שלו.',
      'זה תרגול נהדר לילדים ולמבוגרים: מבינים שמהירות לבד לא קובעת, כי חשוב גם כמה דרך נשארה ומתי כל אחד יצא.',
    ]} faq={FAQ} /></div>
  </div>
}
