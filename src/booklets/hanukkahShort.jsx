import { A4, AnswerKey, Certificate, Cover, SvgPage, Head, W, WordSearchPage, art } from './kit'
import { bookletBySlug } from './registry'

// "חוברת חנוכה קצרה — כיתות ג׳–ה׳": a short booklet (seven activity pages) for kids who find the
// kindergarten booklets too easy and the long ones too long — story with open questions, true/false with
// corrections, a hidden-word puzzle, word search, riddles, candle / doughnut math and a dreidel cipher.
const PAGES = bookletBySlug('hanukkah-short-grades-3-5').pages
const FONT = 'Heebo, Arial, sans-serif'
const INK = '#111'

// ---------- Content ----------
const STORY_QUESTIONS = [
  ['מה אסר המלך אנטיוכוס על היהודים? כתבו שני דברים.', 'לשמור שבת וללמוד תורה'],
  ['איך הצליחו המכבים לנצח, אף שהיו מעטים?', 'הכירו כל שביל בהרים וידעו להפתיע את האויב'],
  ['מאיפה בא השם "חנוכה"?', 'מחנוכת בית המקדש מחדש'],
  ['למה מדליקים נרות שמונה ערבים?', 'לזכר השמן שהספיק ליום אחד ודלק שמונה ימים'],
]

const TRUE_FALSE = [
  ['המרד נגד המלך התחיל בכפר מודיעין.', true, ''],
  ['למתתיהו היו שלושה בנים.', false, 'היו לו חמישה בנים'],
  ['חנוכה מתחיל בכ״ה בכסלו.', true, ''],
  ['המכבים מצאו במקדש הרבה פכים של שמן טהור.', false, 'הם מצאו רק פך אחד'],
  ['על הסביבונים בארץ ישראל כתוב נ, ג, ה, ש.', false, 'בארץ כתוב פ — "נס גדול היה פה"'],
  ['בכל ערב של חנוכה מוסיפים נר אחד.', true, ''],
  ['בחנוכייה יש שבעה קנים.', false, 'שמונה נרות ועוד מקום לשמש'],
  ['את שאר הנרות מדליקים בעזרת השמש.', true, ''],
]

// Hidden word: the letter at `pos` of every answer sits in the shaded column; read down → מודיעין.
const HIDDEN = [
  ['הכוהן הזקן שפתח במרד', 'מתתיהו', 0],
  ['צעצוע החג שמסובבים', 'סביבון', 4],
  ['בית ה___ שעמד בירושלים', 'מקדש', 2],
  ['העיר שהמכבים שחררו', 'ירושלים', 0],
  ['כמה אותיות יש על הסביבון? (במילים)', 'ארבע', 3],
  ['הכלי שמדליקים בו את נרות החג', 'חנוכייה', 4],
  ['מה היה בפך הקטן?', 'שמן', 2],
]
const HIDDEN_WORD = 'מודיעין'

const SEARCH_WORDS = ['מתתיהו', 'מכבים', 'סביבון', 'חנוכייה', 'סופגנייה', 'לביבה', 'כסלו', 'שמש', 'ירושלים', 'מקדש']

const RIDDLES = [
  ['אני נר, אבל לא סופרים אותי. אני עומד גבוה מכולם ועוזר להדליק את האחרים.', 'השמש'],
  ['יש לי ארבעה צדדים ועל כל צד אות. אני עומד על רגל אחת רק כשמסובבים אותי.', 'הסביבון'],
  ['אני חודש בלוח העברי. בעשרים וחמישה בי מתחיל החג.', 'כסלו'],
  ['הייתי כוהן בכפר קטן, ואמרתי "לא" לחיילי המלך.', 'מתתיהו'],
  ['עושים אותי מתפוחי אדמה מגורדים, מטגנים אותי בשמן, ויש מי שאוכל אותי עם שמנת.', 'הלביבה'],
  ['מצאו אותי לבד, חתום. היה בי שמן ליום אחד בלבד.', 'פך השמן'],
  ['על שמי נקראו כל הלוחמים, אף שאני רק אחד מחמשת האחים.', 'יהודה המכבי'],
  ['בי עמד בית המקדש, ואליי עלו המכבים אחרי הניצחון.', 'ירושלים'],
]

// Candles: with the shamash, evening k lights k + 1.
const candlesTonight = k => k + 1
const totalTo = k => Array.from({ length: k }, (_, i) => candlesTonight(i + 1)).reduce((a, b) => a + b, 0)

const PROBLEMS = [
  ['סופגנייה עולה 6 ₪. מיכל קנתה 4 סופגניות ושילמה בשטר של 50 ₪. כמה עודף קיבלה?', '50 − 24 = 26 ₪'],
  ['על מגש יש 5 שורות, ובכל שורה 6 סופגניות. אכלו 13. כמה נשארו?', '5 × 6 = 30, 30 − 13 = 17'],
  ['בקופסת נרות יש 44 נרות. משפחת אזולאי מדליקה 3 חנוכיות. כמה קופסאות הם צריכים לכל החג?', '3 × 44 = 132 נרות — 3 קופסאות'],
  ['הנרות הודלקו ב־17:10 ודלקו 45 דקות. באיזו שעה כבו?', '17:55'],
  ['אתגר: בלי השמש — באיזה ערב עובר סך כל הנרות שהודלקו מתחילת החג את 20?', 'בערב השישי (1+2+3+4+5+6 = 21)'],
]

// Dreidel cipher: every letter is its place in the alef-bet (final letters like the regular ones).
const ALEFBET = 'אבגדהוזחטיכלמנסעפצקרשת'
const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }
const code = ch => ALEFBET.indexOf(FINAL[ch] || ch) + 1
const SECRETS = ['נס גדול היה פה', 'חג אורים שמח']
const TO_ENCODE = 'סביבון'

// ---------- Pages ----------
const lines = (k, h = 30) => Array.from({ length: k }, (_, i) => <div key={i} style={{ borderBottom: '1px solid #111', height: h }} />)

function TextPage({ n, title, sub, pics = [], children }) {
  const img = e => e && <img src={art(e)} alt="" width="46" height="46" style={{ width: 46, height: 46, objectFit: 'contain', flex: 'none' }} />
  return <A4 style={{ alignItems: 'stretch' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>{img(pics[0])}<h2 style={{ margin: '4px 0' }}>{title}</h2>{img(pics[1])}</div>
    <p style={{ textAlign: 'center', margin: '0 0 8px', fontSize: 14 }}>שם: ______________ · עמוד {n} בחוברת{sub ? ` · ${sub}` : ''}</p>
    {children}
  </A4>
}

function StoryPage({ n }) {
  const q = { fontSize: '12.5pt', margin: '8px 0 2px', fontWeight: 700 }
  return <TextPage n={n} title="סיפור חנוכה בקצרה" sub="קוראים ועונים במשפטים מלאים" pics={['📖', '🕎']}>
    <div style={{ fontSize: '12.5pt', lineHeight: 1.65, padding: '2mm 6mm', textAlign: 'justify', border: '3px double #111', borderRadius: 14 }}>
      <p style={{ margin: '0 0 6px' }}>לפני כ־2,200 שנה שלט בארץ ישראל המלך היווני <b>אנטיוכוס</b>. הוא רצה שכל העמים בממלכה שלו יחיו כמו היוונים, ולכן גזר על היהודים <b>גזרות</b>: אסור לשמור שבת ואסור ללמוד תורה. חייליו הציבו פסלים בבית המקדש בירושלים.</p>
      <p style={{ margin: '0 0 6px' }}>בכפר <b>מודיעין</b> גר כוהן בשם <b>מתתיהו</b> עם חמשת בניו. כשחיילי המלך הגיעו לכפר, מתתיהו סירב לציית ויצא עם בניו וחבריו אל ההרים. אחרי מותו הנהיג את הלוחמים בנו <b>יהודה</b>, שנקרא "המכבי". הלוחמים היו מעטים, אבל הכירו כל שביל בהרים וידעו להפתיע את האויב.</p>
      <p style={{ margin: 0 }}>אחרי שלוש שנים שחררו המכבים את ירושלים. הם ניקו את בית המקדש וחנכו אותו מחדש ב<b>כ״ה בכסלו</b> — ומכאן השם "חנוכה". לפי המסורת מצאו רק <b>פך אחד</b> של שמן טהור, שהספיק ליום אחד, אבל המנורה דלקה <b>שמונה ימים</b>. לכן מדליקים נרות שמונה ערבים.</p>
    </div>
    <div style={{ padding: '0 6mm' }}>
      {STORY_QUESTIONS.map(([text], i) => <div key={text}><p style={q}>{i + 1}. {text}</p>{lines(2, 28)}</div>)}
    </div>
  </TextPage>
}

function TrueFalsePage({ n }) {
  return <TextPage n={n} title="נכון או לא נכון?" sub="מסמנים ✓ או ✗. אם לא נכון — מתקנים" pics={['⭐', '💡']}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13pt' }}>
      <tbody>
        {TRUE_FALSE.map(([s], i) => <tr key={i} style={{ borderBottom: '1px solid #bbb' }}>
          <td style={{ width: 22, padding: '8px 4px', verticalAlign: 'top', fontWeight: 700 }}>{i + 1}.</td>
          <td style={{ padding: '8px 4px' }}>{s}<div style={{ marginTop: 14, fontSize: '11pt', color: '#444' }}>תיקון: ______________________________________________</div></td>
          <td style={{ width: 70, textAlign: 'center' }}><span style={{ display: 'inline-block', width: 34, height: 34, border: '2px solid #111', borderRadius: 6 }} /></td>
        </tr>)}
      </tbody>
    </table>
  </TextPage>
}

function HiddenWordPage({ n }) {
  const box = 40, xc = 330, top = 140, rowH = 48
  return <SvgPage label="המילה הנסתרת">
    <Head n={n} title="המילה הנסתרת" instruction="פותרים את ההגדרות וכותבים אות בכל משבצת" sub="" />
    <text x={W / 2} y={120} fontSize="15" textAnchor="middle" fontFamily={FONT} direction="rtl">בטור האפור תתגלה מילה — המקום שבו התחיל המרד</text>
    <rect x={xc - box / 2} y={top} width={box} height={rowH * HIDDEN.length} fill="#e5e7eb" />
    {HIDDEN.map(([, word, pos], i) => { const y = top + i * rowH + (rowH - box) / 2; return <g key={word} fontFamily={FONT}>
      {[...word].map((_, k) => <rect key={k} x={xc + (pos - k) * box - box / 2} y={y} width={box} height={box} fill="none" stroke={INK} strokeWidth={k === pos ? 3 : 1.5} />)}
      <text x={xc + pos * box + box / 2 + 16} y={y + box / 2 + 6} fontSize="17" fontWeight="800" textAnchor="middle">{i + 1}</text>
    </g> })}
    <g fontFamily={FONT} fontSize="16" direction="rtl">
      {HIDDEN.map(([clue], i) => <text key={clue} x={570} y={515 + i * 31} textAnchor="start">{i + 1}. {clue}</text>)}
      <text x={570} y={760} fontSize="18" fontWeight="700" textAnchor="start">המילה הנסתרת: ________________</text>
    </g>
    <image href={art('🕎')} x="36" y="730" width="64" height="64" />
  </SvgPage>
}

function RiddlesPage({ n }) {
  return <TextPage n={n} title="חידות חנוכה: מי אני? מה אני?" sub="קוראים את החידה וכותבים את הפתרון" pics={['💡', '🕯️']}>
    <ol style={{ fontSize: '13pt', lineHeight: 1.55, padding: '0 10mm', margin: 0 }}>
      {RIDDLES.map(([r]) => <li key={r} style={{ marginBottom: 12 }}>{r}<div style={{ marginTop: 6 }}>אני: ______________________</div></li>)}
    </ol>
  </TextPage>
}

function MathPage({ n }) {
  const cell = { border: '1.5px solid #111', padding: '6px 4px', textAlign: 'center', width: '11%' }
  return <TextPage n={n} title="חשבון של חנוכה" sub="זוכרים: בכל ערב מוסיפים נר, ותמיד יש גם שמש" pics={['🕯️', '🕎']}>
    <div style={{ fontSize: '12.5pt', lineHeight: 1.55, padding: '0 6mm' }}>
      <p style={{ margin: '0 0 6px' }}><b>א.</b> משלימים: כמה נרות (עם השמש) דולקים בכל ערב, וכמה הודלקו עד עכשיו בסך הכול.</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 6 }}>
        <tbody>
          <tr><th style={{ ...cell, width: '12%' }}>ערב</th>{Array.from({ length: 8 }, (_, i) => <td key={i} style={cell}>{i + 1}</td>)}</tr>
          <tr><th style={{ ...cell, width: '12%' }}>נרות הערב</th>{Array.from({ length: 8 }, (_, i) => <td key={i} style={cell}>{i < 2 ? candlesTonight(i + 1) : ''}</td>)}</tr>
          <tr><th style={{ ...cell, width: '12%' }}>סך הכול</th>{Array.from({ length: 8 }, (_, i) => <td key={i} style={cell}>{i < 2 ? totalTo(i + 1) : ''}</td>)}</tr>
        </tbody>
      </table>
      <p style={{ margin: '0 0 10px' }}>כמה נרות צריך לכל החג, כולל השמשים? ______ &nbsp; ובלי השמשים? ______</p>
      <p style={{ margin: '0 0 4px' }}><b>ב.</b> בעיות מילוליות — כותבים תרגיל ותשובה:</p>
      <ol style={{ margin: 0, paddingInlineStart: 22 }}>
        {PROBLEMS.map(([p]) => <li key={p} style={{ marginBottom: 4 }}>{p}<div style={{ height: 40, borderBottom: '1px solid #111' }} /></li>)}
      </ol>
    </div>
  </TextPage>
}

function CipherPage({ n }) {
  const td = { border: '1.5px solid #111', padding: '3px 2px', textAlign: 'center', fontSize: '12pt' }
  const sq = { display: 'inline-block', width: 38, height: 30, border: '1.5px solid #111', textAlign: 'center', lineHeight: '30px' }
  const letters = [...ALEFBET]
  const coded = msg => <div style={{ display: 'flex', direction: 'rtl', justifyContent: 'center', gap: 22, flexWrap: 'wrap', marginBottom: 12 }}>
    {msg.split(' ').map((w, i) => <div key={i} style={{ display: 'flex', gap: 3 }}>
      {[...w].map((ch, k) => <div key={k}><div style={{ ...sq, fontWeight: 800, background: '#f3f4f6' }}>{code(ch)}</div><div style={sq} /></div>)}
    </div>)}
  </div>
  return <TextPage n={n} title="צופן הסביבון" sub="כל אות מוחלפת במספר — המקום שלה באלף־בית" pics={['🔑', '💡']}>
    <div style={{ fontSize: '12.5pt', lineHeight: 1.6, padding: '0 5mm' }}>
      {[letters.slice(0, 11), letters.slice(11)].map((row, i) => <table key={i} style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 6 }}><tbody>
        <tr>{row.map(l => <td key={l} style={{ ...td, fontWeight: 800, fontSize: '15pt' }}>{l}</td>)}</tr>
        <tr>{row.map(l => <td key={l} style={td}>{code(l)}</td>)}</tr>
      </tbody></table>)}
      <p style={{ margin: '2px 0 12px', fontSize: '11pt' }}>אותיות סופיות מקבלות את המספר של האות הרגילה: ם = 13, ן = 14.</p>
      <p style={{ margin: '0 0 6px' }}><b>א. מפענחים:</b> כותבים מתחת לכל מספר את האות שלו (מימין לשמאל).</p>
      {SECRETS.map(s => <div key={s}>{coded(s)}</div>)}
      <p style={{ margin: '4px 0 6px' }}><b>ב. מצפינים:</b> כותבים את המילה <b>{TO_ENCODE}</b> במספרים:</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 14 }}>{[...TO_ENCODE].map((ch, i) => <div key={i} style={{ textAlign: 'center' }}><div style={{ ...sq, fontWeight: 800, background: '#f3f4f6' }}>{ch}</div><div style={sq} /></div>)}</div>
      <p style={{ margin: '0 0 6px' }}><b>ג. אתגר:</b> מה הסכום של כל המספרים במילה {TO_ENCODE}? ______</p>
      <p style={{ margin: 0 }}><b>ד.</b> כתבו מסר סודי משלכם במספרים, ותנו לבן משפחה לפענח:</p>
      {lines(2, 34)}
    </div>
  </TextPage>
}

export default function HanukkahShortBooklet({ seed }) {
  return <>
    <Cover emoji="🕎🧩🔑" title="חוברת חנוכה קצרה" subtitle="לכיתות ג׳–ה׳: סיפור, חידות, תשבץ, תפזורת, חשבון וצופן — 7 דפי פעילות" pages={PAGES}
      note="חוברת קצרה וממוקדת, לילדים שכבר קוראים לבד ורוצים אתגר ולא דפי צביעה. אפשר לפתור עמוד בכל ערב של החג. עמוד הסיפור כדאי לעשות ראשון; את השאר — בכל סדר. בסוף יש דף תשובות." />
    <StoryPage n={2} />
    <TrueFalsePage n={3} />
    <HiddenWordPage n={4} />
    <WordSearchPage n={5} seed={seed} he size={10} title="תפזורת חנוכה" instruction="מוצאים 10 מילים: מימין לשמאל או מלמעלה למטה" words={SEARCH_WORDS.map(w => ({ word: w }))} />
    <RiddlesPage n={6} />
    <MathPage n={7} />
    <CipherPage n={8} />
    <AnswerKey n={9} sections={[
      { title: 'עמוד 2 — סיפור חנוכה', answers: STORY_QUESTIONS.map(q => q[1]) },
      { title: 'עמוד 3 — נכון או לא נכון', answers: TRUE_FALSE.map(([, t, fix]) => t ? '✓' : `✗ (${fix})`) },
      { title: 'עמוד 4 — המילה הנסתרת', answers: [HIDDEN.map(h => h[1]).join(', '), `המילה: ${HIDDEN_WORD}`] },
      { title: 'עמוד 6 — חידות', answers: RIDDLES.map(r => r[1]) },
      { title: 'עמוד 7 — חשבון של חנוכה', answers: [
        `נרות הערב: ${Array.from({ length: 8 }, (_, i) => candlesTonight(i + 1)).join(' ')}`,
        `סך הכול: ${Array.from({ length: 8 }, (_, i) => totalTo(i + 1)).join(' ')}`,
        `לכל החג ${totalTo(8)}; בלי שמשים ${totalTo(8) - 8}`,
        ...PROBLEMS.map(p => p[1]),
      ] },
      { title: 'עמוד 8 — צופן הסביבון', answers: [...SECRETS, `${TO_ENCODE} = ${[...TO_ENCODE].map(code).join(' ')}`, `סכום: ${[...TO_ENCODE].map(code).reduce((a, b) => a + b, 0)}`] },
    ]} />
    <Certificate booklet="חוברת החנוכה הקצרה" done="קראתי את סיפור החג, פתרתי תשבץ, תפזורת וחידות, חישבתי נרות וסופגניות ופיצחתי צופן." cheer="חג אורים שמח! 🕎" />
  </>
}
