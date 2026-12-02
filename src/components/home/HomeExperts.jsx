import { Link } from 'react-router-dom'
import { EXPERT_POSTS } from '../../data/blogPosts'

// Home page: the three newest guest articles of "המומחים של עוגה בוגה". Loaded lazily (the articles are long).
export default function HomeExperts() {
  const posts = [...EXPERT_POSTS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  return <section className="hp-sec" aria-labelledby="hp-experts-h">
    <div className="hp-row-head"><h2 id="hp-experts-h" className="hp-h2">🎓 המומחים של עוגה בוגה</h2><Link to="/experts">לכל המומחים ←</Link></div>
    <div className="hp-loved">{posts.map(p => <Link key={p.slug} to={'/blog/' + p.slug} className="hp-card"><span aria-hidden="true">{p.emoji}</span><b>{p.title}</b><small>{p.guest.name} · {p.minutes} דקות קריאה</small></Link>)}</div>
  </section>
}
