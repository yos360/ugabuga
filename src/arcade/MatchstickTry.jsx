import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PuzzleBoard from './games/brain/PuzzleBoard.jsx'
import { matchMove, matchWon, solveMatches } from './logic/brain/matchsticks.js'
import { classicPuzzles, equationText, puzzleById, solvedMask } from './logic/brain/matchPages.js'
import { WhatsAppIcon } from '../components/layout/WhatsAppShare'
import { shareLink, shareOnWhatsApp } from '../utils/share'
import './games/brain/brain.css'

// One real puzzle on the page itself, before the full-screen game: solve it here, see the answer, take another one, or send it to a friend.
// The puzzle's id is in the shared link (?p=m635 is 6 - 3 = 5), so the friend gets the same one.
const LEVELS = [['קל', 1], ['בינוני', 2], ['קשה', 3]]
const nth = (budget, n) => { const list = classicPuzzles(n % 2 ? 'remove' : 'move', budget); return list[(100 + (n >> 1)) % list.length] }

function Puzzle({ p, onPlay, onNext }) {
  const [steps, setSteps] = useState([]), [hint, setHint] = useState(null), [shown, setShown] = useState(false)
  const state = steps.reduce((s, a) => matchMove(p, s, a) || s, p.initial)
  const solved = matchWon(p, state), stuck = !solved && state.used >= p.budget
  const act = a => { setHint(null); if (matchMove(p, state, a)) setSteps([...steps, a]) }
  const back = next => { setHint(null); setShown(false); setSteps(next) }
  const askHint = () => setHint(solveMatches(p, state)?.[0] || 'none')
  const view = shown ? { mask: solvedMask(p), used: p.budget } : state
  const send = () => shareOnWhatsApp(`🔥 חידת גפרורים: ${p.mode === 'move' ? 'הזיזו' : 'הסירו'} ${p.budget === 1 ? 'גפרור אחד' : p.budget === 2 ? 'שני גפרורים' : 'שלושה גפרורים'} והתרגיל ${equationText(p.initial.mask, p.operator)} יהיה נכון.\nכמה זמן זה לוקח לכם?\n${shareLink('/online-games/matchsticks', 'matchstick_puzzle')}&p=${p.id}`)
  return <div className={solved || shown ? 'brain-done' : ''}>
    <PuzzleBoard key={steps.length ? 'on' : 'start'} p={p} state={view} act={act} hint={hint === 'none' ? null : hint} disabled={solved || stuck || shown} />
    <p role="status" style={{ minHeight: 28, margin: '4px auto 0', fontWeight: 800 }}>
      {solved ? <>🎉 נכון! <span className="brain-ltr">{equationText(state.mask, p.operator)}</span></>
        : shown ? <>הפתרון שלנו: <span className="brain-ltr">{equationText(view.mask, p.operator)}</span></>
          : stuck ? 'עדיין לא נכון. בטלו מהלך ונסו רעיון אחר.'
            : hint === 'none' ? 'מהמצב הזה כבר אי אפשר לפתור. התחילו מחדש.'
              : hint ? (hint.to === undefined ? 'הסירו את הגפרור המסומן בכחול.' : 'קחו את הגפרור הכחול והניחו אותו במקום הירוק.') : ''}
    </p>
    <div className="brain-tools" style={{ marginTop: 10 }}>
      {solved || shown ? <>
        <button type="button" className="brain-primary" onClick={onNext}>חידה אחרת</button>
        <button type="button" onClick={() => back([])}>↻ שוב מההתחלה</button>
      </> : <>
        <button type="button" disabled={!steps.length} onClick={() => back(steps.slice(0, -1))}>↶ ביטול</button>
        <button type="button" disabled={stuck} onClick={askHint}>💡 רמז</button>
        <button type="button" onClick={() => { setHint(null); setShown(true) }}>👀 הציגו פתרון</button>
        <button type="button" onClick={onNext}>חידה אחרת</button>
      </>}
    </div>
    <div className="brain-tools" style={{ marginTop: 12 }}>
      <button type="button" onClick={send} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><WhatsAppIcon size={20} /> שלחו את החידה הזאת לחבר</button>
      {solved && <button type="button" onClick={onPlay}>▶ למשחק עם 200 השלבים</button>}
    </div>
  </div>
}

export default function MatchstickTry({ onPlay }) {
  const [params] = useSearchParams()
  const sent = puzzleById(params.get('p')), fromFriend = !!sent
  const [level, setLevel] = useState(sent ? sent.budget : 1), [n, setN] = useState(sent ? -1 : 0)
  const box = useRef(null)
  useEffect(() => { if (fromFriend) box.current?.scrollIntoView({ block: 'start' }) }, [fromFriend])
  const p = n < 0 && sent ? sent : nth(level, n)
  return <section ref={box} className="brain-game" data-kind="matches" data-game="matchsticks" aria-label="חידת גפרורים לפתרון בדף" style={{ height: 'auto', overflow: 'visible', background: 'none', maxWidth: 640, margin: '0 auto 26px', scrollMarginTop: 90 }}>
    <h2 style={{ textAlign: 'center', fontSize: 26, fontWeight: 900, margin: '0 0 10px' }}>{n < 0 ? '🔥 שלחו לכם חידת גפרורים!' : 'נסו חידה אחת כאן'}</h2>
    <div className="brain-tools" role="group" aria-label="רמת קושי" style={{ margin: 0 }}>{LEVELS.map(([name, budget]) => <button key={name} type="button" aria-pressed={level === budget} onClick={() => { setLevel(budget); setN(0) }}>{name}</button>)}</div>
    <div className="brain-board"><Puzzle key={p.id} p={p} onPlay={onPlay} onNext={() => setN(n + 1)} /></div>
  </section>
}
