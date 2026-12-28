import { Link } from 'react-router-dom'
import { logSponsorClick } from '../utils/liveActivity'
import { CLUB } from './data'
import { winksAt } from './wink'
import './club.css'
// `buga-ad` hides it from the first touch of a game until its end (utils/playQuiet.js).
export default function ClubWink({ pathname }) {
  if (!winksAt(pathname)) return null
  return <aside className="club-wink no-print no-present buga-ad" dir="rtl" aria-label={`מועדון ${CLUB.name}`}>
    <Link to={CLUB.path} onClick={() => { try { logSponsorClick('club-wink') } catch { /* ignore */ } }}>
      <span className="cup" aria-hidden="true">☕</span>
      <span className="t"><b>כבר הייתם ב״{CLUB.name}״?</b><small>הפינה שלנו {CLUB.sub}: תקליטים, קלפים, חידה ושאלה לקפה של הבוקר. באותיות גדולות ובחינם.</small></span>
      <span className="go">להציץ ←</span>
    </Link>
  </aside>
}
