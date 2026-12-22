import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GRADES, gradeLinks, lastPages, myGrade, saveGrade } from '../../utils/myBuga'
import { logInviteCta } from '../../utils/liveActivity'

// "ממשיכים מאיפה שעצרתם" and links for the saved class. Empty in the prerendered page and on a first visit.
export default function MyBuga() {
  const [me, setMe] = useState({ last: [], grade: '' })
  useEffect(() => { if (window.__PRERENDER__) return; const load = () => setMe({ last: lastPages(), grade: myGrade() }); load(); window.addEventListener('buga-grade', load); return () => window.removeEventListener('buga-grade', load) }, [])
  if (!me.last.length && !me.grade) return null
  return <section className="hp-mine" aria-label="הדפים שלכם">
    {me.last.length > 0 && <><h2>ממשיכים מאיפה שעצרתם</h2><div className="hp-mine-row">{me.last.map(x => <Link key={x.p} to={x.p} onClick={() => logInviteCta('home-resume', x.p)}><span aria-hidden="true">↪️</span><b>{x.t}</b></Link>)}</div></>}
    {me.grade && <><div className="hp-mine-row">{gradeLinks(me.grade).map(([e, t, to]) => <Link key={to} to={to} onClick={() => logInviteCta('home-mygrade', to)}><span aria-hidden="true">{e}</span><b>{t}</b></Link>)}</div>
      <p>שמור במכשיר הזה: {GRADES[me.grade]}. <button type="button" onClick={() => { saveGrade(''); setMe({ ...me, grade: '' }) }}>החלפת כיתה</button></p></>}
  </section>
}
