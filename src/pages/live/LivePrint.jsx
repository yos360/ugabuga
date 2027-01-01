import PrintPreview from '../../components/ui/PrintPreview'

const LETTERS = ['א', 'ב', 'ג', 'ד']
const lines = (s, n) => Math.max(1, Math.ceil(String(s).length / n))
const short = item => item.options.every(o => o.length <= 30)
// Rows a question takes on the sheet, so that no question is cut at the bottom of a page.
const height = item => lines(item.q, 52) + (short(item) ? Math.ceil(item.options.length / 2) : item.options.reduce((t, o) => t + lines(o, 62), 0)) + 0.8
function pagesOf(list, size, room) {
  const pages = [[]]; let used = 0
  list.forEach((item, i) => { const h = size(item); if (used + h > room && pages.at(-1).length) { pages.push([]); used = 0 } pages.at(-1).push([item, i]); used += h })
  return pages
}
const h2 = { fontSize: 24, fontWeight: 800, margin: 0 }, sheet = { width: '100%', textAlign: 'right', fontSize: 17, lineHeight: '28px' }

// The same quiz on paper, for a class without phones: questions with answers to circle, and a key for the teacher.
export function QuizPrint({ title, questions, onClose }) {
  const pages = pagesOf(questions, height, 26)
  return <PrintPreview title={title} onClose={onClose}>
    {pages.map((list, n) => <article className="buga-a4" key={n} dir="rtl">
      <h2 style={h2}>{title}{pages.length > 1 ? ` (${n + 1}/${pages.length})` : ''}</h2>
      {n === 0 && <p style={{ margin: '4px 0 8px', width: '100%', fontSize: 17 }}>שם: ____________________  ·  מקיפים את התשובה הנכונה</p>}
      <div style={sheet}>{list.map(([item, i]) => <div key={i} style={{ marginBottom: 18 }}>
        <b>{i + 1}. {item.q}</b>
        <div style={{ display: 'grid', gridTemplateColumns: short(item) ? '1fr 1fr' : '1fr', paddingInlineStart: 22 }}>{item.options.map((o, j) => <span key={j}>{LETTERS[j]}. <bdi>{o}</bdi></span>)}</div>
      </div>)}</div>
    </article>)}
    {pagesOf(questions, item => lines(`${item.q}${item.options[item.correct]}`, 62) + 0.3, 26).map((list, n) => <article className="buga-a4" key={`key${n}`} dir="rtl">
      <h2 style={h2}>דף תשובות למורה: {title}</h2>
      <div style={{ ...sheet, marginTop: 10 }}>{list.map(([item, i]) => <div key={i} style={{ marginBottom: 8 }}>{i + 1}. {item.q} <b>{LETTERS[item.correct]}. <bdi>{item.options[item.correct]}</bdi></b></div>)}</div>
    </article>)}
  </PrintPreview>
}

// After the game: what to go over again, with room to write next to every question.
export function ReviewPrint({ title, rows, onClose }) {
  const pages = pagesOf(rows, r => lines(r.q, 52) + 5.2, 26)
  return <PrintPreview title={`מה לחזור עליו: ${title}`} onClose={onClose}>
    {pages.map((list, n) => <article className="buga-a4" key={n} dir="rtl">
      <h2 style={h2}>מה לחזור עליו: {title}</h2>
      {n === 0 && <p style={{ margin: '4px 0 8px' }}>שאלות שפחות מחצי מהעונים צדקו בהן, מהקשה לקלה.</p>}
      <div style={sheet}>{list.map(([r, i]) => <div key={r.i} style={{ marginBottom: 20 }}>
        <b>{i + 1}. {r.q}</b><div>התשובה: <b><bdi>{r.answer}</bdi></b> · צדקו {r.right} מתוך {r.answered}</div>
        <div style={{ color: '#555' }}>איך מסבירים את זה:</div><div style={{ borderBottom: '1px solid #94a3b8', height: 26 }} /><div style={{ borderBottom: '1px solid #94a3b8', height: 26 }} />
      </div>)}</div>
    </article>)}
  </PrintPreview>
}
