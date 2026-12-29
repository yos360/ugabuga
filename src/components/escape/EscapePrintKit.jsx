// Printable kit: page 1 is the facilitator sheet (setup + every answer), then one A4 card per stage
// for the players, and a certificate for the team. Built from the same `room` object the screen shows, so preview and paper always match.
export default function EscapePrintKit({ room, base, levelLabel }) {
  const hintsOf = (item) => (item.hints?.length ? item.hints : [item.hint]).filter(Boolean)
  const setup = [
    ...(base.materials || []),
    `מדפיסים את ${room.steps.length} כרטיסי השלבים (מהעמוד הבא) ומסדרים אותם לפי המספר — או מחביאים כל כרטיס בחדר, וכל תשובה מובילה לכרטיס הבא.`,
    'מקריאים לקבוצה את סיפור הפתיחה ומפעילים טיימר.',
    'כשהקבוצה נתקעת — נותנים רמז מהטבלה, אחד בכל פעם.',
    ...(base.printableKit || []),
  ]
  // The props list above is written for the easy level. Harder levels swap some puzzles, so say
  // which stages changed instead of letting the kit promise props that no longer match.
  const changed = room.steps.map((s, i) => (s.levelChanged ? i + 1 : 0)).filter(Boolean)
  if (changed.length) setup.splice((base.materials || []).length, 0, `שימו לב: רשימת האביזרים כתובה לרמה הקלה. ברמה הזו ${changed.length === 1 ? `שלב ${changed[0]} שונה` : `השלבים ${changed.join(', ')} שונים`} — הכינו אותם לפי כרטיסי השלבים והקודים בטבלה למטה.`)
  return <>
    <article className="buga-flow escape-kit" style={{ fontFamily: 'Heebo, Arial, sans-serif' }}>
      <h2 style={{ fontSize: 26, margin: '0 0 4px' }}>{room.emoji} {room.title} — קיט הפעלה למנחה</h2>
      <p style={{ margin: '0 0 8px', fontSize: 14 }}>{[room.audience, room.duration, levelLabel && `רמה: ${levelLabel}`, `${room.steps.length} שלבים`].filter(Boolean).join(' · ')}</p>
      <p style={{ margin: '0 0 8px', fontSize: 14 }}><b>סיפור הפתיחה:</b> {room.intro}{base.story ? ` ${base.story}` : ''}</p>
      <h3 style={{ fontSize: 17, margin: '8px 0 2px' }}>הכנה</h3>
      <ol style={{ margin: '0 0 6px', paddingRight: 20, fontSize: 13.5, listStyle: 'decimal' }}>{setup.map((m) => <li key={m}>{m}</li>)}</ol>
      <h3 style={{ fontSize: 17, margin: '8px 0 4px' }}>תשובות ורמזים (למנחה בלבד)</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead><tr style={{ borderBottom: '2px solid #111' }}><th style={{ textAlign: 'right', padding: '4px' }}>שלב</th><th style={{ textAlign: 'right', padding: '4px' }}>תשובה / קוד</th><th style={{ textAlign: 'right', padding: '4px' }}>רמזים</th></tr></thead>
        <tbody>{room.steps.map((item, index) => <tr key={index} style={{ borderBottom: '1px solid #ccc', breakInside: 'avoid' }}>
          <td style={{ padding: '4px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>{index + 1}. {item.title}</td>
          <td style={{ padding: '4px', verticalAlign: 'top', fontWeight: 800 }}><bdi>{item.answer}</bdi></td>
          <td style={{ padding: '4px', verticalAlign: 'top' }}>{hintsOf(item).join(' · ')}</td>
        </tr>)}</tbody>
      </table>
      {room.finalMessage && <p style={{ marginTop: 8, fontSize: 13.5 }}><b>בסיום מקריאים:</b> {room.finalMessage}</p>}
    </article>
    {room.steps.map((item, index) => (
      <article key={index} className="buga-a4 escape-card" style={{ alignItems: 'stretch', fontFamily: 'Heebo, Arial, sans-serif', textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{room.emoji} {room.title} · שלב {index + 1} מתוך {room.steps.length}</p>
        <h2 style={{ fontSize: 40, margin: '14px 0 18px' }}>{item.title}</h2>
        <p style={{ fontSize: 26, lineHeight: 1.6, margin: '0 0 20px' }}>{item.story}</p>
        {item.visual && <div dir="ltr" style={{ fontSize: 46, lineHeight: 1.5, border: '2px dashed #999', borderRadius: 14, padding: '18px 10px', margin: '0 0 16px', overflowWrap: 'anywhere' }}>{item.visual}</div>}
        <p style={{ fontSize: 32, fontWeight: 800, margin: '0 0 14px' }}>{item.question || item.prompt}</p>
        <div style={{ flex: 1, minHeight: 60 }} />
        <div style={{ border: '3px solid #111', borderRadius: 16, padding: '12px 16px', textAlign: 'right', marginBottom: 26 }}>
          <p style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800 }}>✍️ התשובה שלנו:</p>
          <div style={{ height: 110, borderBottom: '2px solid #777' }} />
        </div>
      </article>
    ))}
    <article className="buga-a4 escape-certificate" style={{ alignItems: 'stretch', fontFamily: 'Heebo, Arial, sans-serif', textAlign: 'center' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '6px double #111', borderRadius: 24, padding: '34px 30px', marginBottom: 26 }}>
        <div>
          <p style={{ margin: 0, fontSize: 72, lineHeight: 1.2 }}>{room.emoji} 🔓</p>
          <h2 style={{ fontSize: 46, margin: '10px 0 6px' }}>פתחנו את כל המנעולים!</h2>
          <p style={{ fontSize: 24, margin: 0 }}>תעודה לקבוצה שפתרה את חדר הבריחה</p>
          <p style={{ fontSize: 32, fontWeight: 800, margin: '8px 0 0' }}>{room.title}</p>
          <p style={{ fontSize: 20, margin: '6px 0 0' }}>{room.steps.length} שלבים{levelLabel ? ` · רמה: ${levelLabel}` : ''}</p>
        </div>
        <div style={{ textAlign: 'right', fontSize: 22 }}>
          {['שם הקבוצה', 'מי היו בקבוצה', '', 'החידה שהכי אהבנו'].map((label, i) => <p key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', margin: '0 0 22px', minHeight: 34 }}>{label && <b>{label}:</b>}<span style={{ flex: 1, borderBottom: '2px solid #777' }} /></p>)}
          <p style={{ display: 'flex', gap: 10, alignItems: 'flex-end', margin: 0 }}><b>תאריך:</b><span style={{ flex: 1, borderBottom: '2px solid #777' }} /><b>חתימת המנחה:</b><span style={{ flex: 1, borderBottom: '2px solid #777' }} /></p>
        </div>
      </div>
    </article>
  </>
}
