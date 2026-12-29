// Our own posts on the board (/board, home page). Nothing to write by hand: every line added to data/whatsNew.js becomes a post on
// its day, and once a day the board brings back one older page. Always signed "צוות עוגה בוגה"; never a post or a comment as if a visitor wrote it.
import { WHATS_NEW } from './whatsNew.js'
import { israelDayNumber } from '../utils/israelDate.js'

export const KINDS = {
  idea: { e: '💡', t: 'הצעה', ask: 'מה כדאי להוסיף או לשפר?' },
  request: { e: '🙋', t: 'בקשה', ask: 'איזה דף, משחק או חוברת חסרים לכם?' },
  thanks: { e: '💛', t: 'תודה', ask: 'מה עזר לכם?' },
  made: { e: '🎨', t: 'יצירה שהכנו', ask: 'מה הכנתם? אפשר להוסיף תמונה' },
}
const ASK = { print: 'הדפסתם? ספרו איך היה', play: 'שיחקתם? ספרו איך היה', learn: 'למדתם מזה משהו? ספרו לנו', family: 'ניסיתם? ספרו איך היה' }
export const keyOf = to => { const k = 'n:' + String(to).split(/[?#]/)[0]; return /^n:\/[A-Za-z0-9_./-]{0,150}$/.test(k) ? k : null }
const iso = day => new Date(day * 86400000).toISOString().slice(0, 10)

/** Our posts, newest first: what was added in the last `days` days (at most 4 a day), and one older page a day. */
export function teamPosts(now = Date.now(), days = 10) {
  const today = israelDayNumber(now), out = [], seen = new Set()
  const old = WHATS_NEW.filter(x => x.date <= iso(today - 30) && keyOf(x.to))
  for (let d = today; d > today - days; d--) {
    const date = iso(d)
    for (const x of WHATS_NEW.filter(x => x.date === date).slice(0, 4)) if (!seen.has(x.to)) { seen.add(x.to); out.push({ ...x, key: keyOf(x.to), ask: ASK[x.kind] || ASK.learn, fresh: true }) }
    const back = old.length ? old[(d * 37) % old.length] : null
    if (back && !seen.has(back.to)) { seen.add(back.to); out.push({ ...back, date, key: keyOf(back.to), ask: ASK[back.kind] || ASK.learn, fresh: false }) }
  }
  return out
}

/** What hangs on the board, in order: what people wrote first (a post of theirs, or a post of ours that somebody answered), newest first, then our own posts. */
export function boardNotes(posts, team) {
  const last = k => posts.filter(p => p.parent === k).map(p => p.at).sort().at(-1) || ''
  const people = [
    ...posts.filter(p => p.kind !== 'comment').map(p => ({ p, at: [p.at, last('p' + p.id)].sort().at(-1) })),
    ...team.filter(p => p.key && last(p.key)).map(p => ({ p, team: true, at: last(p.key) })),
  ].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
  return { people, notes: [...people, ...team.filter(p => !p.key || !last(p.key)).map(p => ({ p, team: true, at: '' }))] }
}
