import { useEffect, useState } from 'react'
import PrintPreview from '../../../components/ui/PrintPreview'
import { sheetRows } from '../../../utils/signupSheet'

const ROWS = 17 // lines on one A4 that are still tall enough to write in
const cell = { border: '1px solid #64748b', padding: '0 8px', textAlign: 'right', overflowWrap: 'anywhere' }

// The sheet as a table on paper: names that signed up, and empty lines for people who write by hand.
export function SignupPrint({ title, where, note, slots, showNames, onClose }) {
  const rows = sheetRows(slots, showNames)
  const when = rows.some(r => r.date || r.time), what = rows.some(r => r.label)
  const pages = []
  for (let i = 0; i < rows.length; i += ROWS) pages.push(rows.slice(i, i + ROWS))
  return <PrintPreview title={title} onClose={onClose}>
    {pages.map((list, n) => <article className="buga-a4" key={n} dir="rtl">
      <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{title}{pages.length > 1 ? ` (${n + 1}/${pages.length})` : ''}</h2>
      {where && <p style={{ margin: '4px 0 0' }}>{where}</p>}
      {n === 0 && note && <p style={{ margin: '4px 0 0', fontSize: 14, whiteSpace: 'pre-line' }}>{note}</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12, fontSize: 15, tableLayout: 'fixed' }}>
        <thead><tr style={{ background: '#e2e8f0', height: 30 }}>
          {what && <th style={cell}>משבצת</th>}{when && <th style={{ ...cell, width: '20%' }}>מתי</th>}<th style={cell}>שם</th><th style={{ ...cell, width: '26%' }}>הערה</th>
        </tr></thead>
        <tbody>{list.map((r, i) => <tr key={i} style={{ height: 38 }}>
          {what && <td style={{ ...cell, fontWeight: 700 }}>{r.first || i === 0 ? r.label : ''}</td>}
          {when && <td style={cell}>{r.first || i === 0 ? [r.date, r.time].filter(Boolean).join(' · ') : ''}</td>}
          <td style={cell}>{r.name}</td><td style={cell}>{r.note}</td>
        </tr>)}</tbody>
      </table>
    </article>)}
  </PrintPreview>
}

// A sign for the door of the class or the notice board: one big code that opens this very sheet.
export function SignupPoster({ title, where, tpl, link, onClose }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let on = true
    import('qrcode').then(({ default: Q }) => Q.toString(link, { type: 'svg', margin: 2, color: { dark: '#181828', light: '#ffffff' } })).then(s => { if (on) setSvg(s) }).catch(() => {})
    return () => { on = false }
  }, [link])
  if (!svg) return null
  return <PrintPreview title={`${title || 'רשימת הרשמה'} — שלט`} onClose={onClose}>
    <article className="buga-a4" data-own-qr="1" dir="rtl">
      <div style={{ textAlign: 'center', paddingTop: '6%' }}>
        <div style={{ fontSize: 64, lineHeight: 1 }} aria-hidden="true">{tpl.emoji}</div>
        <h2 style={{ fontSize: 38, fontWeight: 800, margin: '14px 0 0', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{title || 'רשימת הרשמה'}</h2>
        {where && <p style={{ fontSize: 20, margin: '8px 0 0' }}>{where}</p>}
        <div style={{ width: '58%', margin: '20px auto 0' }} role="img" aria-label="קוד לסריקה שפותח את הרשימה" dangerouslySetInnerHTML={{ __html: svg }} />
        <p style={{ fontSize: 26, fontWeight: 800, margin: '14px 0 0' }}>מכוונים את מצלמת הטלפון ונרשמים</p>
        <p style={{ fontSize: 18, margin: '8px 0 0' }}><bdi dir="ltr">{link.replace(/^https?:\/\//, '')}</bdi></p>
      </div>
    </article>
  </PrintPreview>
}
