import { Link } from 'react-router-dom'
import { DIGITS } from './logic/brain/matchsticks.js'
import { digitChanges } from './logic/brain/matchPages.js'

// The solver's table: what every matchstick digit can become. Computed from the shapes of the game's own digits.
const SEGMENTS = [[4, 0, 26, 0], [30, 4, 30, 26], [30, 34, 30, 56], [4, 60, 26, 60], [0, 34, 0, 56], [0, 4, 0, 26], [4, 30, 26, 30]]
const Digit = ({ value }) => <svg viewBox="-4 -5 38 70" width="24" height="44" role="img" aria-label={String(value)} style={{ display: 'inline-block', margin: '0 auto' }}>
  {SEGMENTS.map(([x1, y1, x2, y2], i) => (DIGITS[value] >> i) & 1 ? <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c78440" strokeWidth="5" strokeLinecap="round" /><circle cx={x1} cy={y1} r="3.6" fill="#d3261a" /></g> : null)}
</svg>
const list = to => to.length ? to.join(' או ') : '—'
const ltr = { direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block' }
const cell = { padding: '8px 6px', borderTop: '1px solid #d9dce5', textAlign: 'center' }

export default function MatchstickDigits({ example = false }) {
  return <section className="arc-box" style={{ maxWidth: 860, margin: '0 auto 26px' }}>
    <h2>הטבלה שפותרת: מה יוצא מכל ספרה?</h2>
    <p style={{ lineHeight: 1.7, margin: '0 0 12px' }}>כל שינוי בטבלה הוא של גפרור אחד. כשמעבירים גפרור מספרה לספרה, ספרה אחת <b>מאבדת</b> גפרור והשנייה <b>מקבלת</b> אותו, אז מחפשים זוג כזה בתרגיל.</p>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 16.5 }}>
      <thead><tr><th style={cell}>הספרה</th><th style={cell}>הזזה בתוך הספרה</th><th style={cell}>מאבדת גפרור</th><th style={cell}>מקבלת גפרור</th></tr></thead>
      <tbody>{digitChanges().map(d => <tr key={d.digit}><th scope="row" style={cell}><Digit value={d.digit} /></th><td style={cell}>{list(d.inside)}</td><td style={cell}>{list(d.less)}</td><td style={cell}>{list(d.more)}</td></tr>)}</tbody>
    </table>
    <ul style={{ marginTop: 14 }}>
      <li><b>4</b> לא הופכת לשום ספרה אחרת בגפרור אחד. אם יש 4 בתרגיל, מחפשים את השינוי במקום אחר.</li>
      <li><b>2</b> יכולה להפוך רק ל־3, בהזזה בתוך הספרה.</li>
      <li><b>8</b> היא היחידה שמשתמשת בכל שבעת הגפרורים, ולכן היא יכולה רק לאבד.</li>
    </ul>
    {example && <>
      <h2 style={{ marginTop: 18 }}>דוגמה פתורה</h2>
      <p style={{ lineHeight: 1.7, margin: 0 }}>התרגיל <span style={ltr}>5 + 1 = 9</span> שגוי, ומותר להזיז גפרור אחד. ה־9 יכולה להפוך ל־6 בהזזה בתוך הספרה: לוקחים את הגפרור הימני העליון ומניחים אותו בצד שמאל למטה. עכשיו <span style={ltr}>5 + 1 = 6</span>, והתרגיל נכון.</p>
      <p style={{ margin: '14px 0 0' }}><Link to="/online-games/matchsticks" className="underline font-bold">לפתור חידה בעצמכם, או להדפיס דף עם תשובות ←</Link></p>
    </>}
  </section>
}
