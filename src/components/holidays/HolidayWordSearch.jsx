import { Page, FONT } from './printKit'
import { wordSearch } from '../../utils/wordSearchGrid'

// Ready holiday word searches, each level followed by its answer page.
// level = { id, name, age, size, words, seed, labels? }; `labels` shows a joined word with its space ("פךהשמן" → "פך השמן").
// Column 0 is drawn on the right, so a row reads right-to-left like Hebrew.
export function WordSearchSheet({ holiday, level, labels, answers }) {
  const { grid, placed } = wordSearch(level.words, level.size, level.seed)
  const area = 470, cell = area / level.size, x0 = 300 + area / 2, y0 = 140
  const hit = new Set(answers ? placed.flatMap(p => p.cells.map(([r, c]) => `${r},${c}`)) : [])
  return <Page title={`תפזורת ${holiday} — ${level.name}${answers ? ' · פתרון' : ''}`} sub={answers ? 'המילים מסומנות' : 'מצאו את המילים — מימין לשמאל ומלמעלה למטה'}>
    {grid.map((row, r) => row.map((ch, c) => {
      const x = x0 - (c + 1) * cell, y = y0 + r * cell
      return <g key={`${r},${c}`}>
        <rect x={x} y={y} width={cell} height={cell} fill={hit.has(`${r},${c}`) ? '#ffe28a' : 'white'} stroke="#999" strokeWidth="1" />
        <text x={x + cell / 2} y={y + cell * 0.7} textAnchor="middle" fontFamily={FONT} fontSize={cell * 0.55} fontWeight="700">{ch}</text>
      </g>
    }))}
    <rect x={x0 - area} y={y0} width={area} height={area} fill="none" stroke="#111" strokeWidth="3" />
    {level.words.map((w, i) => {
      const col = i % 3, row = Math.floor(i / 3)
      return <text key={w} x={500 - col * 170} y={y0 + area + 50 + row * 36} textAnchor="middle" fontFamily={FONT} fontSize="22" fontWeight="700" direction="rtl">☐ {level.labels?.[w] || labels?.[w] || w}</text>
    })}
  </Page>
}

export const wordSearchList = (holiday, levels, labels) => levels.flatMap(l => [
  { id: `ws-${l.id}`, name: `תפזורת ${holiday} — ${l.name}`, age: l.age, C: () => <WordSearchSheet holiday={holiday} level={l} labels={labels} /> },
  { id: `ws-${l.id}-answers`, name: `פתרון — ${l.name}`, age: l.age, C: () => <WordSearchSheet holiday={holiday} level={l} labels={labels} answers /> },
])
