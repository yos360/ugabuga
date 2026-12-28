import MatchstickTry from './MatchstickTry.jsx'
import MatchstickSheet from './MatchstickSheet.jsx'
import MatchstickDigits from './MatchstickDigits.jsx'

// Everything special on /online-games/matchsticks, in one lazy file (the main entry is close to its size limit, tests/entry-budget.mjs).
export default function MatchstickCorner({ onPlay, children }) {
  return <><MatchstickTry onPlay={onPlay} />{children}<MatchstickSheet /><MatchstickDigits /></>
}
