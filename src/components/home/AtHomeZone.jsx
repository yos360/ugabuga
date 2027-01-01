import { Link } from 'react-router-dom'
import { AT_HOME_HEAD, AT_HOME_LEAD, AT_HOME_GROUPS, AT_HOME_MORE } from '../../data/atHome'
import './at-home.css'

// "בוגה לעזרת חבר" (owner, 2.1.2027; data/atHome.js): the heading, one sentence, and the cards in four groups.
export default function AtHomeZone() {
  const H = 'h1'
  return <section className="ath ath-page" aria-labelledby="ath-h">
    <H id="ath-h" className="ath-h"><span aria-hidden="true">🏡</span> {AT_HOME_HEAD}</H>
    <p className="ath-lead">{AT_HOME_LEAD}</p>
    {AT_HOME_GROUPS.map(([name, cards]) => <div key={name} className="ath-g">
      <h2 className="ath-gn">{name}</h2>
      <div className="ath-cards">{cards.map(([to, e, t, d]) => <Link key={to} to={to} className="ath-c">
        <span className="ath-e" aria-hidden="true">{e}</span><span className="ath-t"><b>{t}</b><small>{d}</small></span>
      </Link>)}</div>
    </div>)}
    <p className="ath-more">{AT_HOME_MORE.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}</p>
  </section>
}
