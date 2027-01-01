// "חדש בעוגה בוגה" (owner, 28.12.2026): the ad card under the content now shows our own paid tools, another one on every page: IQ, then the
// memory movie, then one of the others. Every third card stays the advertiser's (sponsors.js). `pro` points to data/proItems.js, which holds the
// price, so a price is written in one place only. Say what is free first; no claims about results.
import { NO_SPONSOR, matchesPlacement } from './sponsors.js'
import { PRO_ITEMS } from './proItems.js'

export const OWN_BANNERS = [
  { id: 'new-iq', pro: 'iq', icon: '🧠', title: 'כמה IQ יש לכם?', text: p => `שאלות עם צורות, מספרים והיגיון. המבחן עצמו בחינם, והציון המשוער המלא ב־${p} ₪.`, cta: 'למבחן ←', bg: '#ede9fe' },
  { id: 'new-movie', pro: 'movie30', icon: '🎥', title: 'התמונות שלכם הופכות לסרט', text: p => `יום הולדת, בר מצווה או סתם געגוע: מעלים תמונות, בוחרים עיצוב ומוזיקה, ויש סרט. רואים את כל הסרט בחינם, ובלי סימן מים מ־${p} ₪.`, cta: 'ליצירת הסרט ←', bg: '#ffedd5' },
  { id: 'new-brain', pro: 'brain', icon: '🧠', title: 'כמה מילים אתם זוכרים מתוך שמונה?', text: p => `אימון מוח למבוגרים, עשר דקות ביום: טריק, משחקים ותעלומה. היום הראשון בחינם, וכל 30 הימים ב־${p} ₪.`, cta: 'לנסות ←', bg: '#cfe3e6' },
  { id: 'new-ocean', pro: 'ocean', icon: '🧩', title: 'מי אתם באמת?', text: p => `מבחן אישיות קצר עם חמש תכונות. התוצאה בחינם, ודוח מפורט להדפסה ב־${p} ₪.`, cta: 'למבחן האישיות ←', bg: '#dcfce7' },
  { id: 'new-collage', pro: 'collage', icon: '🖼️', title: 'קולאז׳ בצורת לב, שם או מספר', text: p => `מתנה יפה לסבתא או ליום הולדת. מעצבים ומורידים בחינם, וקובץ חד להדפסה בגודל פוסטר ב־${p} ₪.`, cta: 'לעצב קולאז׳ ←', bg: '#ffe4e6' },
  { id: 'new-courses', pro: 'courses', icon: '🎓', title: 'סוף סוף לומדים אקסל, וורד וקנבה', text: p => `קורסים קצרים בעברית, צעד אחרי צעד. השיעור הראשון בחינם, וקורס שלם ב־${p} ₪.`, cta: 'לקורסים ←', bg: '#e0f2fe' },
  { id: 'new-video', pro: 'videostudio', icon: '🎞️', title: 'סטודיו וידאו, ישר בדפדפן', text: p => `תבניות, מוזיקה וגרפיקות, בלי להתקין כלום. עורכים בחינם, וסרטונים נקיים ל־30 יום ב־${p} ₪.`, cta: 'לסטודיו ←', bg: '#fef9c3' },
  { id: 'new-website', pro: 'course', icon: '🚀', title: 'בונים אתר לבד, עם Claude', text: p => `28 שיעורים, מאפס ועד אתר באוויר. השיעור הראשון בחינם, והקורס המלא ב־${p} ₪.`, cta: 'לשיעור הראשון ←', bg: '#ccfbf1' },
].map(b => { const p = PRO_ITEMS.find(x => x.id === b.pro); return { ...b, to: p.to, text: b.text(p.price) } })

const [IQ, MOVIE, ...REST] = OWN_BANNERS
// Turn 0, 1, 2… → the banner of that turn; null = the advertiser's turn.
export function bannerOfTurn(turn) {
  const round = Math.floor(turn / 3), place = turn % 3
  if (place === 2) return null
  const own = round * 2 + place, set = Math.floor(own / 3)
  return [IQ, MOVIE, REST[set % REST.length]][own % 3]
}
// The card for this page and turn: { own } or { sponsor: true } or null. A closed card, and a card about the page itself, give way to the next.
export function pickCard(path, turn, isHidden = () => false) {
  if (NO_SPONSOR.some(p => matchesPlacement(p, path))) return null
  for (let i = 0; i < 24; i++) {
    const own = bannerOfTurn(turn + i)
    if (!own) { if (i === 0) return { sponsor: true }; continue }
    if (!isHidden(own.id) && !matchesPlacement(own.to, path)) return { own }
  }
  return { sponsor: true }
}
