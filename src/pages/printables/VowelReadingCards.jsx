import { useState } from 'react'
import PrintableShell, { Sheet, T, Choice } from '../../components/printables/PrintableShell'
import { VOWEL_DECKS, VOWEL_WORD_COUNT } from '../../data/vowelCards'

// /printables/vowel-reading-cards — big pointed words, 8 per A4, one deck per vowel. No pictures, so nothing gives the word away.
const PATH = '/printables/vowel-reading-cards'
const COLORS = { a: '#fecaca', shva: '#e5e7eb', i: '#bfdbfe', o: '#fed7aa', e: '#bbf7d0', u: '#e9d5ff' }
const CW = 92, CH = 58, GX = 6, GY = 4, X0 = (200 - 2 * CW - GX) / 2, Y0 = 20

function DeckSheet({ deck, words, part, color }) {
  return <Sheet label={`כרטיסיות קריאה · ${deck.label} · דף ${part}`}>
    <T x={100} y={10} size={6.5} weight={800}>כרטיסיות קריאה · {deck.label} · דף {part}</T>
    <T x={100} y={16} size={3.6} fill="#555">גוזרים לאורך הקווים המקווקווים ✂️</T>
    {words.map((word, i) => {
      const x = X0 + (1 - i % 2) * (CW + GX), y = Y0 + Math.floor(i / 2) * (CH + GY)
      return <g key={word}>
        <rect x={x} y={y} width={CW} height={CH} rx={6} fill="#fff" stroke="#111" strokeWidth={0.6} strokeDasharray="2.5 1.5" />
        {color && <rect x={x + 3} y={y + 3} width={CW - 6} height={5} rx={2.5} fill={COLORS[deck.id]} />}
        <T x={x + CW / 2} y={y + 37} size={24} weight={700}>{word}</T>
        <T x={x + CW / 2} y={y + 54} size={3.4} fill="#555">{deck.label}</T>
      </g>
    })}
  </Sheet>
}

export default function VowelReadingCards() {
  const [deckId, setDeckId] = useState('a'), [color, setColor] = useState('color')
  const chosen = VOWEL_DECKS.filter(d => deckId === 'all' || d.id === deckId)
  const pages = chosen.flatMap(d => [0, 1].map(p => ({ key: `${d.id}-${p}-${color}`, svg: <DeckSheet deck={d} words={d.words.slice(p * 8, p * 8 + 8)} part={p + 1} color={color === 'color'} /> })))
  return <PrintableShell path={PATH} emoji="📖" h1="כרטיסיות קריאה עם ניקוד, לפי תנועות"
    seoTitle="כרטיסיות קריאה עם ניקוד להדפסה — קמץ, פתח, שווא, חיריק וחולם"
    description={`כרטיסיות קריאה מנוקדות להדפסה בחינם לכיתה א׳: ${VOWEL_WORD_COUNT} מילים בשש חפיסות — קמץ ופתח, שווא, חיריק, חולם, צירה וסגול, שורוק וקובוץ. בכל חפיסה רק תנועות שכבר נלמדו.`}
    sub={`${VOWEL_WORD_COUNT} מילים בשש חפיסות · אותיות גדולות, בלי תמונות · לכיתה א׳ ולהוראה מתקנת`}
    crumbs={[{ label: 'אותיות ומילים', href: '/printables' }]} previewAll={deckId !== 'all'}
    printTitle={`כרטיסיות קריאה${deckId === 'all' ? '' : ' · ' + chosen[0].label}`}
    controls={<>
      <Choice label="תנועה" value={deckId} onChange={setDeckId} options={[...VOWEL_DECKS.map(d => [d.id, d.label]), ['all', `📚 כל ${VOWEL_WORD_COUNT} המילים`]]} />
      <Choice label="צבע" value={color} onChange={setColor} options={[['color', '🎨 פס צבע לכל תנועה'], ['bw', '⚫ שחור־לבן']]} />
    </>}
    pages={pages}
    paragraphs={[
      'בכל חפיסה 16 מילים בשני דפים, שמונה כרטיסיות בדף. המילה כתובה גדול ובלי תמונה, כדי שהילד יקרא אותה ולא ינחש לפי הציור. בתחתית הכרטיסייה כתובה התנועה, כך שקל להחזיר כל כרטיס לחפיסה שלו.',
      'החפיסות בנויות זו על זו. בחפיסת קמץ ופתח יש רק צליל אחד, „אַ”. חפיסת השווא מוסיפה שווא, וחפיסת החיריק מוסיפה את הצליל „אִי”. שלוש החפיסות האחרות מוסיפות כל אחת צליל חדש אחד בלבד, ולכן אפשר ללמד אותן בכל סדר: מי שלמד חולם לפני סגול לא ימצא סגול בכרטיסיות החולם.',
      'איך מתרגלים? לוקחים חמש כרטיסיות מהתנועה החדשה ושלוש מתנועה מוכרת, וקוראים שלוש עד חמש דקות. מילה שנקראה נכון עוברת לערימה אחת, ומילה שנתקעו בה חוזרת לסוף התור. אם הילד נתקע, מכסים את סוף המילה, קוראים את ההברה הראשונה ואז מגלים עוד הברה.',
      'שלושה משחקים עם אותן כרטיסיות: מדפיסים חפיסה פעמיים ומשחקים זיכרון, וזוכים בזוג רק אחרי שקראו אותו בקול. מערבבים שתי חפיסות וממיינים לפי התנועה. או מפזרים כרטיסיות ברצפה, אומרים מילה, והילד קופץ אל המילה הנכונה.',
    ]}
    faq={[
      { q: 'באיזה סדר מלמדים את התנועות?', a: 'הולכים לפי הסדר של הכיתה או של ספר הקריאה, כי הוא משתנה מבית ספר לבית ספר. בכרטיסיות כאן מתחילים בקמץ ופתח, ממשיכים לשווא ולחיריק, ואחר כך בוחרים חולם, צירה וסגול או שורוק וקובוץ בכל סדר.' },
      { q: 'למה קמץ ופתח באותה חפיסה?', a: 'כי ברוב המילים הם נשמעים היום אותו דבר, „אַ”. הילד צריך לזהות שני סימנים ולקרוא צליל אחד, ולכן נוח לתרגל אותם יחד. מאותה סיבה גם צירה וסגול יחד, ושורוק וקובוץ יחד.' },
      { q: 'למי הכרטיסיות מתאימות?', a: 'לילדי כיתה א׳ שמכירים את האותיות ומתחילים לחבר הברות, לילדים בכיתה ב׳ שצריכים חיזוק, ולמי שלומד לקרוא עברית כשפה חדשה.' },
      { q: 'אפשר להדפיס בשחור־לבן?', a: 'כן. בגרסת השחור־לבן אין פס צבע, ושם התנועה נשאר כתוב למטה. כדאי להדפיס על נייר עבה, כדי שלא יראו את המילה מהצד השני.' },
    ]}
    related={[{ label: 'סיפורים לראשית קריאה לפי תנועות', href: '/letters/first-reading-stories' }, { label: 'חוברת תנועות וניקוד', href: '/booklets/nikud' }, { label: 'קמץ ופתח — קריאה בניקוד', href: '/letters/nikud' }, { label: 'כרטיסי מילים עם תמונות', href: '/printables/word-cards' }, { label: 'כרטיסיות אותיות', href: '/printables/letter-flashcards' }]} />
}
