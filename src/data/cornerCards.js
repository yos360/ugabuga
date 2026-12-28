// The corner pop-up of every page (owner, 28.12.2026: "with 1,000 visits a day we can push things"). A different card each time, at most two in a
// visit. Things that cost money and things that are
// simply fun are mixed (owner, 28.12.2026: calendar, daily challenge, anything that makes people do more here). Free things first, short words, no claims about results. Every page named here exists. A new tool gets one line; clicks are counted by id.
import { NO_SPONSOR, matchesPlacement } from './sponsors.js'

export const CORNER_CARDS = [
  { id: 'iq', icon: '🧠', title: 'חושבים שאתם חכמים?', text: 'בואו נראה אתכם מנצחים את מבחן ה־IQ שלנו. המבחן בחינם!', cta: 'למבחן ←', to: '/iq-test' },
  { id: 'calendar', icon: '📅', title: 'לוח 2027 כבר מוכן', text: 'עם חגי ישראל. מדפיסים שנה שלמה או חודש בעמוד, בחינם.', cta: 'להדפסת הלוח ←', to: '/printables/calendar-2027', until: '2027-02-01' },
  { id: 'movie', icon: '🎥', title: 'התמונות שלכם הופכות לסרט', text: 'בוחרים תמונות, עיצוב ומוזיקה. עד 10 תמונות בחינם.', cta: 'להכין סרט ←', to: '/tools/memory-movie' },
  { id: 'gamad', icon: '🧙', title: 'משחקים גמד וענק?', text: 'כותבים שמות, וכל אחד מקבל קישור סודי עם השם שהגריל. בחינם.', cta: 'להגרלה ←', to: '/secret-friend' },
  { id: 'memory', icon: '🧠', title: 'כמה אתם זוכרים?', text: 'אתגר זיכרון חדש בכל יום, אותו אתגר לכולם. בחינם.', cta: 'לאתגר היומי ←', to: '/tools/number-memory-test' },
  { id: 'games', icon: '🎮', title: 'משחקים בלי פרסומות באמצע', text: 'סוליטר, סודוקו, 2048 ועוד. נפתח מיד, בחינם ובלי הרשמה.', cta: 'לשחק ←', to: '/adults/my-time' },
  { id: 'matchsticks', icon: '🔥', title: 'מזיזים גפרור אחד. רק אחד.', text: 'חידת גפרורים שנראית קלה, עד שמנסים. בחינם.', cta: 'לנסות ←', to: '/online-games/matchsticks' },
  { id: 'crossword', icon: '✏️', title: 'התשבץ של היום מחכה', text: 'תשבץ חדש כל יום, בדיוק להפסקת קפה. בחינם.', cta: 'לתשבץ ←', to: '/daily-crossword' },
  { id: 'personality', icon: '🧩', title: 'מי אתם באמת?', text: 'עונים על שאלות קצרות ומגלים את חמש התכונות שלכם, בחינם.', cta: 'להתחיל ←', to: '/personality-test' },
  { id: 'club', icon: '☕', title: 'מכירים מישהו בן 60 פלוס?', text: 'ב״החיים הטובים״ יש תקליטים, קלפים וחידה לכל בוקר. באותיות גדולות, בחינם.', cta: 'להציץ ←', to: '/60-plus' },
  { id: 'numbers', icon: '🖌️', title: 'צביעה לפי מספרים', text: 'צובעים לפי המספר, והציור מתגלה לאט לאט. מדפיסים בחינם.', cta: 'לבחור ציור ←', to: '/printables/color-by-number' },
  { id: 'find-buga', icon: '🔎', title: 'איפה בוגה מתחבא היום?', text: 'תמונה חדשה בכל יום, ובוגה מסתתר בתוך הקהל. בחינם.', cta: 'לחפש אותו ←', to: '/online-games/find-buga' },
  { id: 'collage', icon: '🖼️', title: 'קולאז׳ בצורת לב, שם או מספר', text: 'מתנה מהתמונות שלכם. מעצבים ומורידים למסך בחינם.', cta: 'לעצב ←', to: '/tools/collage' },
  { id: 'riddle', icon: '❓', title: 'חידה אחת ליום', text: 'קצרה, חכמה ובחינם. תפתרו לפני כולם?', cta: 'לחידת היום ←', to: '/riddles/daily' },
  { id: 'courses', icon: '🎓', title: 'אקסל, וורד או קנבה?', text: 'לומדים בעברית, צעד אחרי צעד. השיעור הראשון בחינם.', cta: 'לשיעור הראשון ←', to: '/courses' },
  { id: 'crosswords', icon: '📰', title: 'תשבצים להדפסה, כמו בעיתון', text: 'משבצות גדולות, הגדרות בעברית ודף פתרון. בחינם.', cta: 'לתשבצים ←', to: '/adults/crosswords' },
  { id: 'typing', icon: '⌨️', title: 'כמה מהר אתם מקלידים?', text: 'דקה אחת, טקסט אחד לכולם. אתגר חדש בכל יום.', cta: 'לאתגר היומי ←', to: '/typing/test' },
  { id: 'rsvp', icon: '💌', title: 'יש אירוע בדרך?', text: 'אישורי הגעה וסידור שולחנות, הכול בחינם ובלי הרשמה.', cta: 'לפתוח אירוע ←', to: '/rsvp' },
  { id: 'coloring', icon: '🎨', title: 'דף צביעה ברגע', text: 'בוחרים ציור, מדפיסים וצובעים. הכול בחינם.', cta: 'לדפי הצביעה ←', to: '/printables/coloring' },
  { id: 'reaction', icon: '⚡', title: 'עד כמה אתם זריזים?', text: 'לוחצים ברגע שהצבע מתחלף ומגלים את זמן התגובה שלכם.', cta: 'לבדוק ←', to: '/tools/reaction-test' },
  { id: 'family-names', icon: '🏷️', title: 'מה המשמעות של שם המשפחה שלכם?', text: 'מחפשים ברשימה לפי א״ב, בחינם.', cta: 'לחפש ←', to: '/family-names' },
  { id: 'board', icon: '📌', title: 'יצרתם משהו יפה?', text: 'שימו אותו על הלוח שלנו, או ספרו מה חסר לכם באתר.', cta: 'ללוח ←', to: '/board' },
  { id: 'differences', icon: '🔍', title: 'מצאו את ההבדלים', text: 'חיות, חלל, חגים ועוד. בלי שעון ובלי לחץ, בחינם.', cta: 'לשחק ←', to: '/online-games/find-differences' },
  { id: 'draw', icon: '✍️', title: 'גם אתם יודעים לצייר', text: 'ציורים צעד אחר צעד, מפילים ועד חלליות. בחינם.', cta: 'לבחור ציור ←', to: '/how-to-draw' },
  { id: 'eretz-ir', icon: '🌍', title: 'ארץ עיר, ישר במסך', text: 'בוחרים אות ומתחילים. יש גם דוגמאות למי שנתקע.', cta: 'לשחק ←', to: '/tools/eretz-ir' },
]
// Never over a game, a test, a form of an event or a workspace, and nowhere that promises "no ads".
const QUIET = [...NO_SPONSOR, '/iq-test', '/personality-test', '/rsvp', '/classroom', '/brain-games', '/board', '/pay', '/daily-crossword', '/tools/memory-movie', '/tools/video-maker', '/tools/photo-video', '/tools/collage', '/courses', '/typing', '/tools/reaction-test', '/tools/number-memory-test', '/tools/eretz-ir', '/secret-friend']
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
// A new visitor starts at a random card; otherwise everyone's first visit would show only the first two.
export const firstCorner = (random = Math.random) => Math.floor(random() * CORNER_CARDS.length)
