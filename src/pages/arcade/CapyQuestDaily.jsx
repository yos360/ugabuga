import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import '../../arcade/arcade.css'

const title = 'מסע הקפיברה היומי'
const description = 'שש חידות בשלושה שלבים. קפצו עם הקפיברה מאי לאי ומצאו את תפוז הזהב. ההתקדמות נשמרת בדפדפן.'

export default function CapyQuestDaily() {
  return (
    <main dir="rtl" className="arc-page">
      <SEO title={title + ' | עוגה בוגה'} description={description} path="/online-games/capy-quest-daily" />
      <Breadcrumbs items={[{ label: 'בית', href: '/' }, { label: 'משחקים אונליין', href: '/online-games' }, { label: title }]} />
      <header className="arc-hero">
        <h1>{title}</h1>
        <p>{description}</p>
        <p><Link to="/online-games">חזרה למשחקים</Link> · <a href="/capy-quest-daily/index.html">לפתוח במסך מלא</a></p>
      </header>
      <iframe src="/capy-quest-daily/index.html" title={title} allowFullScreen style={{ display: 'block', width: '100%', height: 'clamp(760px, 115svh, 960px)', border: 0, borderRadius: 20, background: '#112d37' }} />
    </main>
  )
}
