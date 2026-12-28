// The corner pop-up of every page (owner, 28.12.2026: "with 1,000 visits a day we can push things"). A different card each time, at most two in a
// visit. Free things first, short words, no claims about results. Every page named here exists. A new tool gets one line; clicks are counted by id.
import { NO_SPONSOR, matchesPlacement } from './sponsors.js'

export const CORNER_CARDS = [
  { id: 'iq', icon: '🧠', title: 'חושבים שאתם חכמים?', text: 'בואו נראה אתכם מנצחים את מבחן ה־IQ שלנו. המבחן בחינם!', cta: 'למבחן ←', to: '/iq-test' },
  { id: 'calendar', icon: '📅', title: 'לוח 2027 כבר מוכן', text: 'עם חגי ישראל. מדפיסים שנה שלמה או חודש בעמוד, בחינם.', cta: 'להדפסת הלוח ←', to: '/printables/calendar-2027', until: '2027-02-01' },
  { id: 'matchsticks', icon: '🔥', title: 'מזיזים גפרור אחד. רק אחד.', text: 'חידת גפרורים שנראית קלה, עד שמנסים. בחינם.', cta: 'לנסות ←', to: '/online-games/matchsticks' },
  { id: 'rsvp', icon: '💌', title: 'יש אירוע בדרך?', text: 'אישורי הגעה וסידור שולחנות, הכול בחינם ובלי הרשמה.', cta: 'לפתוח אירוע ←', to: '/rsvp' },
  { id: 'movie', icon: '🎥', title: 'התמונות שלכם הופכות לסרט', text: 'בוחרים תמונות, עיצוב ומוזיקה. עד 10 תמונות בחינם.', cta: 'להכין סרט ←', to: '/tools/memory-movie' },
  { id: 'crossword', icon: '✏️', title: 'התשבץ של היום מחכה', text: 'תשבץ חדש כל יום, בדיוק להפסקת קפה. בחינם.', cta: 'לתשבץ ←', to: '/daily-crossword' },
  { id: 'personality', icon: '🧩', title: 'מי אתם באמת?', text: 'עונים על שאלות קצרות ומגלים את חמש התכונות שלכם, בחינם.', cta: 'להתחיל ←', to: '/personality-test' },
  { id: 'collage', icon: '🖼️', title: 'קולאז׳ בצורת לב, שם או מספר', text: 'מתנה מהתמונות שלכם. מעצבים ומורידים למסך בחינם.', cta: 'לעצב ←', to: '/tools/collage' },
  { id: 'courses', icon: '🎓', title: 'אקסל, וורד או קנבה?', text: 'לומדים בעברית, צעד אחרי צעד. השיעור הראשון בחינם.', cta: 'לשיעור הראשון ←', to: '/courses' },
  { id: 'board', icon: '📌', title: 'יצרתם משהו יפה?', text: 'שימו אותו על הלוח שלנו, או ספרו מה חסר לכם באתר.', cta: 'ללוח ←', to: '/board' },
]
// Never over a game, a test, a form of an event or a workspace, and nowhere that promises "no ads".
const QUIET = [...NO_SPONSOR, '/iq-test', '/personality-test', '/rsvp', '/classroom', '/brain-games', '/board', '/pay', '/daily-crossword', '/tools/memory-movie', '/tools/video-maker', '/tools/photo-video', '/tools/collage', '/courses']
export const cornerQuiet = path => QUIET.some(p => matchesPlacement(p, path))

// The next card after place `i` that fits this page: [card, its place] or null.
export function nextCorner(path, i, isHidden = () => false, now = Date.now()) {
  for (let k = 0; k < CORNER_CARDS.length; k++) {
    const at = (i + k) % CORNER_CARDS.length, c = CORNER_CARDS[at]
    if (c.until && now > Date.parse(c.until) || matchesPlacement(c.to, path) || isHidden(c.id)) continue
    return [c, at]
  }
  return null
}
