import { useEffect, useRef } from 'react'
import { mount } from '../find/play'
import '../find/find.css'

// The picture of the day on /online-games/find-buga (owner, 25.12.2026): Buga, the site's yellow mascot, hides in a new crowd every day.
// Drawing and game: src/find/ (same files as on Thinkabara). The 12-level game further down is a separate one.
const URL = 'https://ugabuga.co.il/online-games/find-buga'
const T = {
  goal: 'מחפשים את <b>בוגה הצהוב</b>: שיער צבעוני ופרוע, חולצה לבנה וציפור כחולה על הכתף. אחריו מחפשים גם את 8 החפצים הקטנים.', alt: 'תמונה עמוסה בחיות, ובוגה מסתתר ביניהן', listLabel: 'חפצים לחיפוש', start: 'ראיתם אותו? לחצו עליו.',
  day: 'תמונה מספר {n}', prev: '→ הקודמת', next: 'הבאה ←', print: 'הדפסה לצביעה', printColor: 'הדפסה בצבע', share: 'שליחה לחבר', show: 'איפה הם?', printKey: 'הדפסת דף התשובות', keyTitle: 'דף תשובות', keySub: 'העיגול העבה הוא בוגה. העיגולים הדקים הם 8 החפצים הקטנים.',
  win: 'מצאתם את בוגה ב-{s} שניות!', more: 'עכשיו נשארו החפצים הקטנים.', all: 'מצאתם את כל השמונה. איזה עיניים!', got: 'נכון, {x}! נשארו {n}.', miss: ['לא הוא. ממשיכים לחפש.', 'זה רק מישהו שנופף לכם.', 'אולי בשורה אחרת?'], shown: 'הנה כולם.',
  sheetTitle: 'מצאו את בוגה', sheetSub: 'בוגה מסתתר בקהל עם הציפור הכחולה שלו. מצאו אותו ואת 8 החפצים, ואז צבעו את הדף.', name: 'שם: ________________',
  shareText: 'מי מוצא את בוגה מהר יותר? תמונה מספר {n}:',
  places: { snow: 'יום של שלג', park: 'בפארק', beach: 'בחוף הים', camp: 'מחנה ביער', farm: 'בחווה', market: 'בשוק' },
  things: { pencil: 'עיפרון', key: 'מפתח', star: 'כוכב', spoon: 'כף', book: 'ספר', mug: 'ספל', sock: 'גרב', heart: 'לב', candle: 'נר', ring: 'טבעת', fish: 'דג', bulb: 'נורה', button: 'כפתור', scissors: 'מספריים', brush: 'מכחול', moon: 'ירח' },
}
const share = async (text, url, b) => {
  try {
    if (navigator.share) return await navigator.share({ text, url })
    await navigator.clipboard.writeText(`${text} ${url}`)
    const old = b.textContent; b.textContent = 'הקישור הועתק'; setTimeout(() => { b.textContent = old }, 2500)
  } catch { /* closed */ }
}
export default function FindBugaDaily() {
  const box = useRef(null)
  useEffect(() => { const el = box.current; mount(el, { hero: 'buga', url: URL, tz: 'Asia/Jerusalem', rtl: true, share, t: T }); return () => el.replaceChildren() }, [])
  return <section id="today" className="mx-auto mb-8 max-w-4xl">
    <h2 className="mb-2 text-2xl font-black">התמונה של היום</h2>
    <p className="mb-3 text-lg">בכל יום בוגה מסתתר בתמונה חדשה. אפשר לשחק כאן, או להדפיס דף לחיפוש ולצביעה, ולידו דף תשובות.</p>
    <div ref={box} style={{ minHeight: 420 }} />
  </section>
}
