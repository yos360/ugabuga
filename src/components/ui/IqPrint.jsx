import { createPortal } from 'react-dom'
import { clock, iqTitle } from '../../utils/iqTest'

// "הדפסת התוצאה" (owner, 30.12.2026): one printed page with the paid score, and with the report also the five areas and the advice.
// The page itself is hidden while it prints. Saving as a PDF is the browser's own choice in the same window.
const CSS = `.iq-res{display:none}@media print{html.iq-res-print body>*:not(.iq-res){display:none!important}html.iq-res-print body .buga-print-fallback{display:none!important}html.iq-res-print .iq-res{display:block;color:#111;background:#fff;max-width:660px;margin:0 auto;font-size:12pt;line-height:1.45}
.iq-res h1{font-size:22pt;font-weight:900;margin:8pt 0 0}.iq-res h2{font-size:15pt;font-weight:900;margin:14pt 0 4pt}.iq-res .big{font-size:66pt;font-weight:900;line-height:1.1}.iq-res .bar{height:9pt;border:1px solid #111;border-radius:5pt;overflow:hidden}.iq-res .bar i{display:block;height:100%;background:#0f172a;-webkit-print-color-adjust:exact;print-color-adjust:exact}.iq-res .a{break-inside:avoid;margin:8pt 0}.iq-res .row{display:flex;justify-content:space-between;font-weight:700}.iq-res .note{font-size:9.5pt;margin-top:14pt}}`
export default function IqPrint({ result, areas, full, className }) {
  const print = () => { const h = document.documentElement; h.classList.add('iq-res-print'); window.print(); setTimeout(() => h.classList.remove('iq-res-print'), 800) }
  return <><button type="button" onClick={print} className={className}>🖨️ הדפסת התוצאה</button>
    {createPortal(<div className="iq-res" dir="rtl" lang="he"><style>{CSS}</style>
      <p><b>עוגה בוגה</b> · {new Date().toLocaleDateString('he-IL', { dateStyle: 'long' })}</p>
      <h1>הציון המשוער שלכם</h1><p className="big">{result.iq}</p><p><b>{iqTitle(result.iq)}</b></p>
      <p>{full && <>{result.correct} תשובות נכונות מתוך {result.total}, </>}בזמן {clock(result.seconds)}.{areas[0] && <> התחום החזק ביותר: <b>{areas[0].name}</b>.</>}</p>
      {full && <><h2>חמשת תחומי החשיבה שלכם</h2>{areas.map(a => <div key={a.id} className="a"><p className="row"><span>{a.name}</span><span>{a.right} מתוך {a.total} · {a.pct}%</span></p><div className="bar"><i style={{ width: `${a.pct}%` }} /></div><p>{a.tip}</p></div>)}</>}
      <p className="note">אומדן לצורכי התנסות, לא אבחון מקצועי. ugabuga.co.il/iq-test</p></div>, document.body)}</>
}
