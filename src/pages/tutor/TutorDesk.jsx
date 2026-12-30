import SEO from '../../components/ui/SEO'
import Tutor from '../../tutor/Desk.jsx'
import { T } from '../../tutor/text.js'
import { payVisitor } from '../../utils/payVisitor'

// /one-on-one/desk: the teacher's desk, the lesson room (?room), homework (?hw=) and "no more emails" (?stop=).
const site = {
  frame: path => `/embed${path}`, // the page without the site's menus and offers (server/embed-any.js)
  async pay(teacher) {
    const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: 'tutor', meta: teacher.id }) })).json()
    if (!j?.url) throw new Error('pay')
    return j.url
  },
}
export default function TutorDesk() {
  return <><SEO title="אחד על אחד: שולחן המורה" description="חדר השיעור והתלמידים של מורים פרטיים בעוגה בוגה." path="/one-on-one/desk" noindex /><Tutor T={T} site={site} /></>
}
