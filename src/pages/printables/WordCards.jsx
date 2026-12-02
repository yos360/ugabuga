import { useState } from 'react'
import PrintableShell, { Sheet, T, Choice } from '../../components/printables/PrintableShell'
import { WORD_TOPICS, WORD_COUNT, wordText, matchOrder } from '../../data/wordCards'

// /printables/word-cards — 80 first words in 10 topics. Four sheets from the same words:
// picture + word cards (8 per A4), a matching game (pictures and words on separate cards),
// word-only reading cards, and a "draw a line from the word to its picture" worksheet.
const PATH = '/printables/word-cards'
const COLORS = ['#fde68a', '#bfdbfe', '#fecaca', '#bbf7d0', '#e9d5ff', '#fed7aa', '#a5f3fc', '#fbcfe8']
const FONT = 'Heebo, Arial, sans-serif'
const len = t => t.replace(/[֑-ׇ]/g, '').length // letters only — nikud marks take no width
const CW = 92, CH = 58, GX = 6, GY = 4, X0 = (200 - 2 * CW - GX) / 2, Y0 = 20
const spot = i => ({ X: X0 + (1 - i % 2) * (CW + GX), Y: Y0 + Math.floor(i / 2) * (CH + GY) }) // right to left

// kind: 'both' (picture + word), 'picture', 'word'
function CardsSheet({ topic, nikud, color, kind, title }) {
  return <Sheet label={`${title} · ${topic.label}`}>
    <T x={100} y={10} size={6.5} weight={800}>{title} · {topic.label}</T>
    <T x={100} y={16} size={3.6} fill="#555">גוזרים לאורך הקווים המקווקווים ✂️</T>
    {topic.words.map((x, i) => {
      const { X, Y } = spot(i), text = wordText(x, nikud), bg = color && kind !== 'word' ? COLORS[i % COLORS.length] : '#fff'
      const size = kind === 'word' ? (len(text) > 6 ? 19 : 24) : len(text) > 6 ? 11.5 : 14
      return <g key={x.p} fontFamily={FONT}>
        <rect x={X} y={Y} width={CW} height={CH} rx={6} fill={bg} stroke="#111" strokeWidth={0.6} strokeDasharray="2.5 1.5" />
        {kind !== 'word' && <text x={X + CW / 2} y={Y + (kind === 'picture' ? 40 : 29)} fontSize={kind === 'picture' ? 34 : 24} textAnchor="middle" style={color ? undefined : { filter: 'grayscale(1)' }}>{x.emoji}</text>}
        {kind !== 'picture' && <T x={X + CW / 2} y={Y + (kind === 'word' ? 36 : 49)} size={size} weight={800}>{text}</T>}
      </g>
    })}
  </Sheet>
}

function MatchSheet({ topic, index, nikud, color }) {
  const order = matchOrder(index), row = 27, y0 = 44
  return <Sheet label={`מחברים מילה לתמונה · ${topic.label}`}>
    <T x={100} y={12} size={7.5} weight={800}>מחברים מילה לתמונה · {topic.label}</T>
    <T x={100} y={20} size={4.4} fill="#333">קוראים את המילה ומותחים קו אל התמונה המתאימה.</T>
    <T x={190} y={31} size={4.6} anchor="start">שם: ____________________</T>
    {topic.words.map((x, i) => {
      const y = y0 + i * row, pic = topic.words[order[i]]
      return <g key={x.p} fontFamily={FONT}>
        <T x={186} y={y + 5} size={15} weight={800} anchor="start">{wordText(x, nikud)}</T>
        <circle cx={122} cy={y} r={1.8} fill="#111" />
        <circle cx={70} cy={y} r={1.8} fill="#111" />
        <rect x={22} y={y - 12} width={38} height={24} rx={5} fill={color ? COLORS[i % COLORS.length] : '#fff'} stroke="#111" strokeWidth={0.5} />
        <text x={41} y={y + 7} fontSize={18} textAnchor="middle" style={color ? undefined : { filter: 'grayscale(1)' }}>{pic.emoji}</text>
      </g>
    })}
    <T x={100} y={264} size={4.2} fill="#555">סיימתם? בחרו שתי מילים ואמרו משפט עם כל אחת.</T>
  </Sheet>
}

const LAYOUTS = [['cards', '🃏 תמונה + מילה'], ['game', '🧩 משחק התאמה (תמונות ומילים בנפרד)'], ['words', '📖 מילים בלבד לקריאה'], ['sheet', '✏️ דף עבודה: מחברים בקו']]
const NAMES = { cards: 'כרטיסי מילים', game: 'משחק התאמה', words: 'כרטיסי קריאה', sheet: 'מחברים מילה לתמונה' }

export default function WordCards() {
  const [topicId, setTopicId] = useState('animals'), [layout, setLayout] = useState('cards'), [nikud, setNikud] = useState('yes'), [color, setColor] = useState('color')
  const pointed = nikud === 'yes', colored = color === 'color'
  const chosen = WORD_TOPICS.map((t, index) => ({ t, index })).filter(({ t }) => topicId === 'all' || t.id === topicId)
  const key = `${layout}-${nikud}-${color}`
  const pages = chosen.flatMap(({ t, index }) => layout === 'sheet' ? [{ key: `${key}-${t.id}`, svg: <MatchSheet topic={t} index={index} nikud={pointed} color={colored} /> }]
    : layout === 'game' ? [{ key: `${key}-${t.id}-p`, svg: <CardsSheet topic={t} nikud={pointed} color={colored} kind="picture" title="משחק התאמה: תמונות" /> }, { key: `${key}-${t.id}-w`, svg: <CardsSheet topic={t} nikud={pointed} color={colored} kind="word" title="משחק התאמה: מילים" /> }]
    : [{ key: `${key}-${t.id}`, svg: <CardsSheet topic={t} nikud={pointed} color={colored} kind={layout === 'words' ? 'word' : 'both'} title={NAMES[layout]} /> }])
  return <PrintableShell path={PATH} emoji="🗂️" h1="כרטיסי מילים ראשונות להדפסה"
    seoTitle={`כרטיסי מילים לילדים להדפסה — ${WORD_COUNT} מילים ראשונות עם תמונה וניקוד`}
    description={`כרטיסי מילים ראשונות להדפסה בחינם: ${WORD_COUNT} מילים ב־${WORD_TOPICS.length} נושאים — חיות, אוכל, בית, גוף, משפחה, בגדים ועוד. מילה ותמונה, משחק התאמה, כרטיסי קריאה ודף עבודה, עם ניקוד או בלי.`}
    sub={`${WORD_COUNT} מילים ב־${WORD_TOPICS.length} נושאים · מילה ותמונה, משחק התאמה ודף עבודה · לגן, לכיתה א׳ ולעולים חדשים`}
    crumbs={[{ label: 'אותיות ומילים', href: '/printables' }]} previewAll={pages.length > 1 && pages.length <= 4}
    printTitle={`${NAMES[layout]}${topicId === 'all' ? '' : ' · ' + chosen[0].t.label}`}
    controls={<>
      <Choice label="נושא" value={topicId} onChange={setTopicId} options={[...WORD_TOPICS.map(t => [t.id, `${t.emoji} ${t.label}`]), ['all', `📚 כל ${WORD_COUNT} המילים`]]} />
      <Choice label="מה להדפיס" value={layout} onChange={setLayout} options={LAYOUTS} />
      <Choice label="ניקוד" value={nikud} onChange={setNikud} options={[['yes', 'עם ניקוד'], ['no', 'בלי ניקוד']]} />
      <Choice label="צבע" value={color} onChange={setColor} options={[['color', '🎨 צבעוני'], ['bw', '⚫ שחור־לבן']]} />
    </>}
    pages={pages}
    paragraphs={[
      `${WORD_COUNT} מילים ראשונות שילדים פוגשים כל יום — כלב, לחם, דלת, יד, אימא, נעל, שמש, אוטובוס — מחולקות ל־${WORD_TOPICS.length} נושאים, שמונה מילים בכל נושא. לכל מילה יש תמונה ברורה, כך שגם ילד שעדיין לא קורא יודע מה כתוב, ומתחיל לחבר בין המילה שהוא מכיר מהדיבור לבין הצורה הכתובה שלה.`,
      'מאותן מילים אפשר להדפיס ארבעה דברים. כרטיסי „תמונה + מילה” הם הבסיס: מראים, אומרים בקול ומצביעים על האות הראשונה. ב„משחק התאמה” התמונות והמילים מודפסות על כרטיסים נפרדים, והילדים מחפשים זוגות — פתוח על השולחן לקטנים, או הפוך כמו משחק זיכרון לגדולים. „מילים בלבד” הם כרטיסי קריאה בלי רמז מהתמונה, לשלב שבו כבר מנסים לקרוא לבד. ודף העבודה מסכם: קוראים את המילה ומותחים קו אל התמונה.',
      'איך מלמדים מילים חדשות בלי לחץ? מעט ובחזרות. בוחרים שלוש או ארבע מילים מאותו נושא, משחקים בהן כמה דקות ביום, ורק כשהן מוכרות מוסיפים עוד. כדאי לקשור כל מילה לדבר האמיתי: להדביק את הכרטיס „דלת” על הדלת ואת „חלון” ליד החלון, ולבקש מהילד להביא את הכרטיס של מה שהוא אוכל עכשיו.',
      'הניקוד כאן מלא ומדויק, כמו בספרי הקריאה של כיתה א׳. בגרסה בלי ניקוד המילים כתובות בכתיב מלא (כיסא, מיטה, עיפרון), כפי שכותבים היום. למי שלומד עברית כשפה חדשה — ילדים עולים, או ילדים שגדלים בחו״ל — מומלץ להתחיל עם ניקוד ותמונה, ולעבור לכרטיסי המילים בלבד כשהמילה כבר מוכרת.',
      'חמישה משחקים קצרים עם חפיסה אחת: (1) „מה חסר?” — מניחים ארבעה כרטיסים, הילד עוצם עיניים, מסתירים אחד ושואלים איזו מילה נעלמה. (2) „מי מוצא ראשון” — אומרים מילה והילדים מצביעים על הכרטיס. (3) מיון — מערבבים שני נושאים וממיינים: מה חיה ומה אוכל? (4) „באיזו אות זה מתחיל?” — שולפים כרטיס ואומרים את הצליל הפותח. (5) משפט מצחיק — שולפים שני כרטיסים ומחברים משפט אחד עם שתי המילים.',
    ]}
    faq={[
      { q: 'לאיזה גיל מתאימים כרטיסי המילים?', a: 'מגיל 3 בערך, להעשרת אוצר המילים עם התמונות, ועד כיתה א׳–ב׳ לקריאה ראשונה. הם מתאימים גם לילדים עולים ולכל מי שלומד עברית כשפה שנייה, ולעבודה בחינוך המיוחד ואצל קלינאית תקשורת.' },
      { q: 'אילו מילים יש בכרטיסים?', a: `${WORD_COUNT} שמות עצם יום־יומיים ב־${WORD_TOPICS.length} נושאים: ${WORD_TOPICS.map(t => t.label).join(', ')}. בכל נושא שמונה מילים, שנכנסות בדיוק לדף A4 אחד.` },
      { q: 'מה ההבדל בין ארבע האפשרויות להדפסה?', a: 'תמונה + מילה — כרטיס לימוד רגיל. משחק התאמה — שני דפים לכל נושא, אחד של תמונות ואחד של מילים, למשחק זוגות או זיכרון. מילים בלבד — כרטיסי קריאה גדולים בלי תמונה. דף עבודה — שמונה מילים ושמונה תמונות, ומחברים ביניהן בקו.' },
      { q: 'להדפיס עם ניקוד או בלי?', a: 'לילדי גן ולכיתה א׳, וגם ללומדי עברית חדשים, עדיף עם ניקוד: כך אפשר לקרוא את המילה נכון גם בלי להכיר אותה. לילדים שכבר קוראים בשטף, או להעשרת אוצר מילים בלבד, אפשר בלי ניקוד, בכתיב מלא.' },
      { q: 'איך שומרים על הכרטיסים לאורך זמן?', a: 'מדפיסים על נייר עבה או מדביקים על בריסטול, ואם אפשר עוטפים בלמינציה. כל נושא נשמר בשקית או במעטפה משלו, כדי שלא יתערבב עם האחרים. בגרסת השחור־לבן הילדים יכולים לצבוע את המסגרות לפני הגזירה.' },
      { q: 'הכרטיסים בחינם?', a: 'כן. בלי הרשמה ובלי תשלום: בוחרים נושא, מדפיסים או שומרים כ-PDF, ואפשר להדפיס שוב כמה שרוצים.' },
    ]}
    related={[{ label: 'כרטיסיות אותיות להדפסה', href: '/printables/letter-flashcards' }, { label: 'קריאה וכתיבת מילים לכיתה א׳', href: '/printables/reading-writing-words' }, { label: 'קמץ ופתח — קריאה בניקוד', href: '/letters/nikud' }, { label: 'עברית לילדים עולים — מילים ראשונות', href: '/learn/hebrew-for-olim' }, { label: 'כרטיסיות רגשות', href: '/printables/emotion-cards' }, { label: 'משחק זיכרון להדפסה', href: '/printables/memory-game' }]} />
}
