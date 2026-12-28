// One worksheet, on the screen or on paper. s comes from src/books/worksheet.js.
const Lines = ({ n = 3 }) => <div className="bk-lines" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>
const say = (q, thing) => (thing === 'הפרק' ? q : q.replace(/בפרק/g, `ב${thing.slice(1)}`))

export function SheetView({ s, thing = 'הפרק', answers = false, whole = false, screen = false, head = null }) {
  let n = 0
  const T = t => <h3>{++n}. {t}</h3>
  return <div className={`bk-ws ${screen ? 'on-screen' : ''}`}>
    {head}
    {!screen && <p className="bk-name">שם: ______________________ &nbsp; כיתה: __________ &nbsp; תאריך: __________</p>}
    {T('שאלות להבנה ולמחשבה')}
    <ol>{s.open.map((q, i) => <li key={i}>{say(q, thing)}<Lines n={whole ? 4 : 3} /></li>)}</ol>
    {whole && s.cast > 0 && <>{T('הדמויות')}<table><thead><tr><th>שם הדמות</th><th>מי היא?</th><th>תכונה, והוכחה מהספר</th></tr></thead><tbody>{Array.from({ length: s.cast }, (_, i) => <tr key={i}><td /><td /><td /></tr>)}</tbody></table></>}
    {whole && s.timeline > 0 && <>{T('ציר הזמן של הסיפור')}<p>כתבו את האירועים החשובים לפי הסדר.</p><table><tbody>{Array.from({ length: s.timeline }, (_, i) => <tr key={i}><td className="bk-num">{i + 1}</td><td /></tr>)}</tbody></table></>}
    {s.fill.items.length > 1 && <>{T('השלימו את המילה החסרה')}
      <p className="bk-bank">{s.fill.bank.map((w, i) => <span key={i}>{w}</span>)}</p>{s.fill.bank.length > s.fill.items.length && <p>שתי מילים במחסן מיותרות.</p>}
      <ol>{s.fill.items.map((x, i) => <li key={i}>{x.text}</li>)}</ol></>}
    {s.order && <>{T('סדרו לפי הסדר שבו זה מופיע בטקסט')}<p>כתבו מספר מ־1 עד {s.order.items.length} ליד כל משפט.</p><ul className="bk-order">{s.order.items.map((x, i) => <li key={i}><b aria-hidden="true" />{x}</li>)}</ul></>}
    {whole && s.quotes.length > 1 && <>{T(s.works ? 'מאיפה הציטוט?' : 'מאיזה פרק לקוח המשפט?')}<p className="bk-bank">{s.options.map((w, i) => <span key={i}>{w}</span>)}</p><ol>{s.quotes.map((x, i) => <li key={i}>„{x.text}” <span className="bk-blank">__________________</span></li>)}</ol></>}
    {s.rewrite?.length > 0 && <>{T('כתבו את המשפט בעברית של היום')}<ol>{s.rewrite.map((x, i) => <li key={i}>{x}<Lines n={2} /></li>)}</ol></>}
    {!whole && <>{T('מילים חדשות')}<table><thead><tr><th>מילה מהטקסט</th><th>מה היא אומרת? (מילון)</th></tr></thead><tbody>{Array.from({ length: s.words }, (_, i) => <tr key={i}><td /><td /></tr>)}</tbody></table>
      <div className="bk-make">{T('יוצרים')}<p>{s.create}</p><div className="bk-box" /></div></>}
    {answers && <Answers s={s} />}
  </div>
}
export const Answers = ({ s, title }) => <div className="bk-ans"><h3>✅ תשובות{title ? `: ${title}` : ''}</h3>
  {s.fill.items.length > 1 && <p><b>מילים חסרות:</b> {s.fill.items.map((x, i) => `${i + 1}. ${x.answer}`).join(' · ')}</p>}
  {s.order && <p><b>סדר המשפטים, מלמעלה למטה:</b> {s.order.answer.join(', ')}</p>}
  {s.quotes?.length > 1 && <p><b>ציטוטים:</b> {s.quotes.map((x, i) => `${i + 1}. ${x.answer}`).join(' · ')}</p>}
  <p>בשאלות הפתוחות אין תשובה אחת. תשובה טובה עונה על כל חלקי השאלה ומביאה הוכחה מהטקסט.</p></div>
