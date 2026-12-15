// The UGABUGA library inside the classroom board: site pages a class can learn from or play, opened on the board.
export const LIB = [
  ['🎮 משחקים לכיתה', [['🧠', 'חידון לכיתה', '/classroom/quiz'], ['❌', 'איקס עיגול חשבון', '/classroom/math-tic-tac-toe'], ['🎲', 'משחקים לכיתה', '/games/classroom'], ['❓', 'משחקי טריוויה', '/games/trivia'], ['🔤', 'משחקי מילים', '/games/words'], ['🃏', 'משחק זיכרון', '/en/games/memory']]],
  ['🧮 חשבון', [['🔢', 'חשבון', '/math'], ['🎯', 'משחקי חשבון', '/math/games'], ['🍕', 'שברים', '/math/fractions'], ['🪞', 'סימטריה', '/math/symmetry'], ['📝', 'בעיות מילוליות', '/math/word-problems'], ['🔟', 'סודוקו', '/sudoku']]],
  ['📚 קריאה ושפה', [['🅰️', 'משחק אותיות', '/letters/game'], ['📖', 'תרגול קריאה', '/letters/reading-practice'], ['📚', 'סיפורי קריאה ראשונה', '/letters/first-reading-stories'], ['↔️', 'הפכים', '/words/opposites'], ['🔁', 'מילים נרדפות', '/words/synonyms'], ['🇬🇧', 'אנגלית', '/english'], ['🔡', 'משחק ABC', '/abc/game']]],
  ['🌍 עולם וטבע', [['🏳️', 'דגלים', '/flags'], ['🐘', 'בעלי חיים', '/animals'], ['🚦', 'תמרורים', '/signs/game'], ['🤟', 'שפת סימנים', '/signs']]],
  ['🎵 מוזיקה ותנועה', [['🎹', 'פסנתר', '/music/piano'], ['🥁', 'מטרונום', '/music/metronome'], ['🎶', 'שירים', '/music/songs'], ['🏃', 'משחקי תנועה', '/games/movement']]],
  ['♟️ חשיבה', [['♟️', 'שחמט', '/chess'], ['🧩', 'פאזלים בשחמט', '/chess/puzzles'], ['🤔', 'חידות', '/riddles/daily'], ['⌨️', 'משחק הקלדה', '/typing/game']]],
]

// Only pages from LIB may open on the board (a shared #b= link could otherwise frame any site).
const OK = new Set(LIB.flatMap(([, items]) => items.map(i => i[2])))
export function Library({ d, set }) {
  if (d.p && OK.has(d.p)) return <div className="cc-lib"><div className="cc-row sm"><button type="button" className="cc-b" onClick={() => set({ p: '' })}>› ספרייה</button><b className="cc-libt">{d.t}</b><a className="cc-b" href={d.p} target="_blank" rel="noopener">↗</a></div>
    <iframe src={d.p} title={d.t} allow="fullscreen; microphone; autoplay" /></div>
  return <div className="cc-libpick">{LIB.map(([g, items]) => <div key={g}><h4>{g}</h4><div className="cc-libgrid">{items.map(([e, t, p]) => <button key={p} onClick={() => set({ p, t })}><span>{e}</span>{t}</button>)}</div></div>)}</div>
}
