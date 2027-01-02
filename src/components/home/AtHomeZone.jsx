import { Link } from 'react-router-dom'
import { AT_HOME_HEAD, AT_HOME_LEAD, AT_HOME_GROUPS, AT_HOME_MORE } from '../../data/atHome'
import './at-home.css'

// "בוגה לעזרת חבר" (owner, 2.1.2027; data/atHome.js): the heading, one sentence, a row of group names, and the cards by group.
export default function AtHomeZone() {
  const H = 'h1'
  return <section className="ath ath-page" aria-labelledby="ath-h">
    <H id="ath-h" className="ath-h"><span aria-hidden="true">🏡</span> {AT_HOME_HEAD}</H>
    <p className="ath-lead">{AT_HOME_LEAD}</p>
    {/* Many groups (owner 2.1.2027: "שיהיה להם מלא אפשרויות"): one row of names at the top jumps to each, so a phone does not scroll it all. */}
    <nav className="ath-jump" aria-label="מה יש כאן">{AT_HOME_GROUPS.map(([name], i) => <a key={name} href={`#ath-g${i}`} onClick={e => { e.preventDefault(); document.getElementById(`ath-g${i}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }}>{name.split(',')[0]}</a>)}</nav>
    {AT_HOME_GROUPS.map(([name, cards], i) => <div key={name} id={`ath-g${i}`} className="ath-g">
      <h2 className="ath-gn">{name}</h2>
      <div className="ath-cards">{cards.map(([to, e, t, d]) => <Link key={to} to={to} className="ath-c">
        <span className="ath-e" aria-hidden="true">{e}</span><span className="ath-t"><b>{t}</b><small>{d}</small></span>
      </Link>)}</div>
    </div>)}
    <p className="ath-more">{AT_HOME_MORE.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}</p>
  </section>
}
