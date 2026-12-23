import { Link } from 'react-router-dom'
import s from './latest.json'
import { TOPICS, pic } from './topics'
import './news.css'

// הסיפור של היום בדף הבית
export default function NewsToday() {
  return <section className="hp-sec no-print" aria-labelledby="nwt-h"><div className="nwt">
    <Link to={`/news/${s.slug}`} tabIndex={-1} aria-hidden="true"><img src={pic(s.slug)} alt="" width="1200" height="675" loading="lazy" /></Link>
    <div><p className="nwt-k">חדשות לילדים · {TOPICS[s.topic][1]}</p><h2 id="nwt-h">{s.title}</h2><p>{s.description}</p>
      <Link className="nwt-go" to={`/news/${s.slug}`}>לסיפור של היום</Link> <Link className="nwt-all" to="/news">כל הסיפורים</Link></div>
  </div></section>
}
