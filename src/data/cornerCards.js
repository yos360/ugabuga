// The corner pop-up of every page (owner, 28.12.2026: "with 1,000 visits a day we can push things"). One card a day for each visitor, no more
// (owner, the same evening: "or it will drive them crazy"), and another one every time. Things that cost money and things that are
// simply fun are mixed (owner, 28.12.2026: calendar, daily challenge, anything that makes people do more here). Free things first, short words, no claims about results. Every page named here exists. A new tool gets one line; clicks are counted by id.
import { NO_SPONSOR, matchesPlacement } from './sponsors.js'
import { ONLY_BRAIN, interest } from '../utils/onePop.js'
export { interest }
import { solemn } from '../utils/solemn.js'
import { winksAt } from '../club/wink.js'

export const CORNER_CARDS = [
  { id: 'iq', icon: '🧠', title: 'חושבים שאתם חכמים?', text: 'בואו נראה אתכם מנצחים את מבחן ה־IQ שלנו. המבחן בחינם!', cta: 'למבחן ←', to: '/iq-test' },
  { id: 'calendar', icon: '📅', title: 'לוח 2027 כבר מוכן', text: 'עם חגי ישראל. מדפיסים שנה שלמה או חודש בעמוד, בחינם.', cta: 'להדפסת הלוח ←', to: '/printables/calendar-2027', until: '2027-02-01' },
  { id: 'movie', icon: '🎥', title: 'התמונות שלכם הופכות לסרט', text: 'בוחרים תמונות, עיצוב ומוזיקה, ורואים את כל הסרט בחינם.', cta: 'להכין סרט ←', to: '/tools/memory-movie' },
  { id: 'live', icon: '⚡', title: 'בוגה לייב: חידון שכולם בו ביחד', text: 'מקרינים שאלות, וכל אחד עונה מהטלפון שלו. בכיתה או בסלון, בחינם.', cta: 'לפתוח חידון ←', to: '/live' },
  { id: 'memory', icon: '🧠', title: 'כמה אתם זוכרים?', text: 'אתגר זיכרון חדש בכל יום, אותו אתגר לכולם. בחינם.', cta: 'לאתגר היומי ←', to: '/tools/number-memory-test' },
  { id: 'greeting', icon: '💌', title: 'צריכים ברכה ליום הולדת?', text: 'כותבים שם וגיל, בוחרים סגנון ושולחים בוואטסאפ. בחינם.', cta: 'לכתוב ברכה ←', to: '/greeting' },
  { id: 'games', icon: '🎮', title: 'משחקים בלי פרסומות באמצע', text: 'סוליטר, סודוקו, 2048 ועוד. נפתח מיד, בחינם ובלי הרשמה.', cta: 'לשחק ←', to: '/adults/my-time' },
  { id: 'personality', icon: '🧩', title: 'מי אתם באמת?', text: 'עונים על שאלות קצרות ומגלים את חמש התכונות שלכם, בחינם.', cta: 'להתחיל ←', to: '/personality-test' },
  { id: 'gamad', icon: '🧙', title: 'משחקים גמד וענק?', text: 'כותבים שמות, וכל אחד מקבל קישור סודי עם השם שהגריל. בחינם.', cta: 'להגרלה ←', to: '/secret-friend' },
  { id: 'club', icon: '☕', title: 'מכירים מישהו בן 60 פלוס?', text: 'ב״החיים הטובים״ יש תקליטים, קלפים וחידה לכל בוקר. באותיות גדולות, בחינם.', cta: 'להציץ ←', to: '/60-plus' },
  { id: 'matchsticks', icon: '🔥', title: 'מזיזים גפרור אחד. רק אחד.', text: 'חידת גפרורים שנראית קלה, עד שמנסים. בחינם.', cta: 'לנסות ←', to: '/online-games/matchsticks' },
  { id: 'wall', icon: '💛', title: 'ברכה לגננת או למורה, מכולם', text: 'שולחים קישור אחד, כל הורה כותב, ובסוף מדפיסים חוברת. בחינם.', cta: 'לפתוח קיר ברכות ←', to: '/thank-you-wall' },
  { id: 'age3', icon: '🧸', title: 'יש בבית ילד בן 3?', text: 'חוברת עם מדבקות, צבעים וגזירה ראשונה. מדפיסים הכול או רק חמישה עמודים, בחינם.', cta: 'לחוברת ←', to: '/booklets/age-3' },
  { id: 'numbers', icon: '🖌️', title: 'צביעה לפי מספרים', text: 'צובעים לפי המספר, והציור מתגלה לאט לאט. מדפיסים בחינם.', cta: 'לבחור ציור ←', to: '/printables/color-by-number' },
  { id: 'find-buga', icon: '🔎', title: 'איפה בוגה מתחבא היום?', text: 'תמונה חדשה בכל יום, ובוגה מסתתר בתוך הקהל. בחינם.', cta: 'לחפש אותו ←', to: '/online-games/find-buga' },
  { id: 'collage', icon: '🖼️', title: 'קולאז׳ בצורת לב, שם או מספר', text: 'מתנה מהתמונות שלכם. מעצבים ומורידים למסך בחינם.', cta: 'לעצב ←', to: '/tools/collage' },
  { id: 'name-coloring', icon: '🖍️', title: 'השם שלכם כדף צביעה', text: 'מוצאים את השם, מדפיסים וצובעים. בחינם.', cta: 'לבחור שם ←', to: '/printables/name-coloring' },
  { id: 'riddle', icon: '❓', title: 'חידה אחת ליום', text: 'קצרה, חכמה ובחינם. תפתרו לפני כולם?', cta: 'לחידת היום ←', to: '/riddles/daily' },
  { id: 'duel', icon: '🤺', title: 'מי יותר טוב, אתם או החברים?', text: 'משחקים, שולחים קישור, ורואים מי ניצח. בחינם.', cta: 'לדו־קרב ←', to: '/duel' },
  { id: 'phone-calendar', icon: '🗓️', title: 'החופשות, ישר ביומן בטלפון', text: 'מוסיפים פעם אחת, וכל חופשות בית הספר מופיעות ביומן שלכם. בחינם.', cta: 'להוסיף ליומן ←', to: '/school-holidays' },
  { id: 'courses', icon: '🎓', title: 'אקסל, וורד או קנבה?', text: 'לומדים בעברית, צעד אחרי צעד. השיעור הראשון בחינם.', cta: 'לשיעור הראשון ←', to: '/courses' },
  { id: 'crosswords', icon: '📰', title: 'תשבצים להדפסה, כמו בעיתון', text: 'משבצות גדולות, הגדרות בעברית ודף פתרון. בחינם.', cta: 'לתשבצים ←', to: '/adults/crosswords' },
  { id: 'bring', icon: '🧺', title: 'מי מביא מה?', text: 'רשימה אחת לכל ההורים. כל אחד תופס פריט בקישור, בחינם.', cta: 'לפתוח רשימה ←', to: '/tools/bring-list' },
  { id: 'signup', icon: '🗓️', title: 'מי תורן ביום שני?', text: 'רשימת הרשמה לשיחות הורים, תורנות ומתנדבים. קישור אחד, בחינם.', cta: 'לפתוח רשימה ←', to: '/tools/sign-up' },
  { id: 'crossword', icon: '✏️', title: 'התשבץ של היום מחכה', text: 'תשבץ חדש כל יום, בדיוק להפסקת קפה. בחינם.', cta: 'לתשבץ ←', to: '/daily-crossword' },
  { id: 'rsvp', icon: '💌', title: 'יש אירוע בדרך?', text: 'אישורי הגעה וסידור שולחנות, הכול בחינם ובלי הרשמה.', cta: 'לפתוח אירוע ←', to: '/rsvp' },
  { id: 'suppliers', icon: '🎂', title: 'מחפשים עוגה, מפעיל או צלם?', text: 'ספקים לימי הולדת ולאירועים. פונים ישר בוואטסאפ, בלי עמלות.', cta: 'לספקים ←', to: '/suppliers' },
  { id: 'typing', icon: '⌨️', title: 'כמה מהר אתם מקלידים?', text: 'דקה אחת, טקסט אחד לכולם. אתגר חדש בכל יום.', cta: 'לאתגר היומי ←', to: '/typing/test' },
  { id: 'name-labels', icon: '🏷️', title: 'מדבקות עם השם של הילד', text: 'למחברות, לתיק ולבקבוק. כותבים שם ומדפיסים, בחינם.', cta: 'להכין מדבקות ←', to: '/printables/name-labels' },
  { id: 'reaction', icon: '⚡', title: 'עד כמה אתם זריזים?', text: 'לוחצים ברגע שהצבע מתחלף ומגלים את זמן התגובה שלכם.', cta: 'לבדוק ←', to: '/tools/reaction-test' },
  { id: 'invitation', icon: '🎉', title: 'הזמנה ליום הולדת', text: 'מעצבים, מדפיסים או שולחים בוואטסאפ. בחינם.', cta: 'להכין הזמנה ←', to: '/invitation' },
  { id: 'coloring', icon: '🎨', title: 'דף צביעה ברגע', text: 'בוחרים ציור, מדפיסים וצובעים. הכול בחינם.', cta: 'לדפי הצביעה ←', to: '/printables/coloring' },
  { id: 'bingo', icon: '🔢', title: 'בינגו משלכם, להדפסה', text: 'מילים, מספרים או תמונות. לכל משתתף לוח אחר, בחינם.', cta: 'להכין בינגו ←', to: '/tools/bingo-maker' },
  { id: 'family-names', icon: '🏷️', title: 'מה המשמעות של שם המשפחה שלכם?', text: 'מחפשים ברשימה לפי א״ב, בחינם.', cta: 'לחפש ←', to: '/family-names' },
  { id: 'famous', icon: '🌟', title: 'מי נולד ביום ההולדת שלכם?', text: 'כותבים תאריך ומגלים אילו מפורסמים חוגגים איתכם.', cta: 'לגלות ←', to: '/tools/birthday-famous' },
  { id: 'board', icon: '📌', title: 'יצרתם משהו יפה?', text: 'שימו אותו על הלוח שלנו, או ספרו מה חסר לכם באתר.', cta: 'ללוח ←', to: '/board' },
  { id: 'differences', icon: '🔍', title: 'מצאו את ההבדלים', text: 'חיות, חלל, חגים ועוד. בלי שעון ובלי לחץ, בחינם.', cta: 'לשחק ←', to: '/online-games/find-differences' },
  { id: 'album', icon: '📸', title: 'כל התמונות מהמסיבה, במקום אחד', text: 'האורחים מעלים תמונות מהטלפון לאלבום משותף.', cta: 'לפתוח אלבום ←', to: '/party-album' },
  { id: 'supplier-join', icon: '🏅', title: 'יש לכם עסק לימי הולדת?', text: '50 העסקים הראשונים נכנסים ללוח שלנו בחינם, כמייסדים.', cta: 'להצטרף ←', to: '/suppliers/join' },
  { id: 'allergy', icon: '🥜', title: 'בגן לא אוכלים בוטנים?', text: 'שלטים ומדבקות לאלרגיות, עם השם של הילד. מדפיסים בחינם.', cta: 'לשלטים ←', to: '/printables/allergy-signs' },
  { id: 'draw', icon: '✍️', title: 'גם אתם יודעים לצייר', text: 'ציורים צעד אחר צעד, מפילים ועד חלליות. בחינם.', cta: 'לבחור ציור ←', to: '/how-to-draw' },
  { id: 'escape', icon: '🔐', title: 'חדר בריחה, אצלכם בסלון', text: 'בוחרים לפי גיל, משחקים על המסך או מדפיסים. בחינם.', cta: 'לבחור חדר ←', to: '/tools/escape-rooms' },
  { id: 'eretz-ir', icon: '🌍', title: 'ארץ עיר, ישר במסך', text: 'בוחרים אות ומתחילים. יש גם דוגמאות למי שנתקע.', cta: 'לשחק ←', to: '/tools/eretz-ir' },
]
// Never over a game, a test, a form of an event or a workspace, and nowhere that promises "no ads".
// The same subject under another address: a page about Shabbat is no place for "when does Shabbat begin?".
const TOPIC = {
  calendar: /calendar|school-year/, 'phone-calendar': /calendar|holidays/, greeting: /greeting|wishes|blessing/, crosswords: /crossword/, crossword: /crossword/, riddle: /riddle/, numbers: /color-by-number/, coloring: /coloring/, 'name-coloring': /name-coloring/,
  bedtime: /stories|bedtime/, evening: /routine/, morning: /routine/, 'morning-chart': /routine/, shabbat: /shabbat|parasha/, parasha: /parasha/, collage: /collage/, invitation: /invitation/, bingo: /bingo/, draw: /draw/, differences: /differences/,
  suppliers: /suppliers/, 'supplier-join': /suppliers/, 'family-names': /family-names/, famous: /birthday-famous|born/, allergy: /allerg/, 'name-labels': /labels|name-tags/, typing: /typing/, escape: /escape|secret-codes/, memory: /memory/, matchsticks: /matchstick/, 'eretz-ir': /eretz-ir/, courses: /course|excel|canva/,
  'day-gananet': /gananet|teacher/, 'day-tubishvat': /tu-?bishvat/, 'day-family': /family-day/, 'day-purim': /purim|costume/, 'day-hebrew': /hebrew-language-day/, iq: /iq-test/, personality: /personality/, wall: /thank-you/, age3: /booklets\/age-/,
}
const about = (c, path) => matchesPlacement(c.to, path) || Boolean(TOPIC[c.id]?.test(path))
const QUIET = [...NO_SPONSOR, '/iq-test', '/personality-test', '/rsvp', '/classroom', '/one-on-one', '/brain-games', '/board', '/pay', '/daily-crossword', '/brain-training', '/tools/certificates', '/tools/memory-movie', '/tools/video-maker', '/tools/photo-video', '/tools/collage', '/courses', '/typing', '/tools/reaction-test', '/tools/number-memory-test', '/tools/eretz-ir', '/secret-friend', '/thank-you-wall', '/tools/bring-list', '/party-album', '/duel', '/live']
export const cornerQuiet = path => solemn(path) || QUIET.some(p => matchesPlacement(p, path))

// Cards of the hour and of the week (owner, 28.12.2026: bedtime in the evening, the morning routine in the morning, Shabbat from Wednesday, and a day
// that has something special gets shown more). Israel time. `hours` [from, to), `days` 0 = Sunday, `from`/`until` = dates, the last one included.
export const TIMELY_CARDS = [
  { id: 'bedtime', icon: '🌙', title: 'סיפור לפני השינה?', text: 'סיפורים קצרים בעברית, לקרוא יחד או להאזין. בחינם.', cta: 'לבחור סיפור ←', to: '/stories', hours: [17, 24] },
  { id: 'evening', icon: '🛁', title: 'ערב רגוע, צעד אחרי צעד', text: 'לוח עם תמונות: מקלחת, שיניים, סיפור. בוחרים, מסדרים ומדפיסים.', cta: 'להכין לוח ←', to: '/printables/routine-chart', hours: [17, 24] },
  { id: 'morning', icon: '☀️', title: 'יוצאים מהבית בזמן', text: 'שגרת בוקר עם טיימר: משימה אחרי משימה, בלי לצעוק.', cta: 'להתחיל ←', to: '/family/morning-routine', hours: [6, 9] },
  { id: 'morning-chart', icon: '⏰', title: 'לוח בוקר לילדים', text: 'בוחרים משימות עם תמונות, מסדרים ומדפיסים. בחינם.', cta: 'להכין לוח ←', to: '/printables/routine-chart', hours: [6, 12] },
  { id: 'shabbat', icon: '🕯️', title: 'מתי נכנסת השבת?', text: 'זמני הדלקת נרות והבדלה בעיר שלכם, גם להדפסה.', cta: 'לזמני השבת ←', to: '/shabbat-times', days: [3, 4, 5], hours: [0, 16] },
  { id: 'parasha', icon: '📜', title: 'פרשת השבוע לילדים', text: 'סיכום קצר, שאלות לשולחן שבת ודפים להדפסה.', cta: 'לפרשה ←', to: '/parasha', days: [3, 4, 5], hours: [0, 16] },
  { id: 'day-hebrew', icon: '🔤', title: 'יום השפה העברית ב־31.12', text: 'פעילויות מוכנות לכיתה ולבית, בחינם.', cta: 'לפעילויות ←', to: '/holidays/hebrew-language-day', from: '2026-12-28', until: '2026-12-31' },
  { id: 'day-gananet', icon: '🌷', title: 'יום הגננת מתקרב', text: 'רעיונות למתנה ולכרטיס תודה, גם ברגע האחרון.', cta: 'לרעיונות ←', to: '/gifts/gananet', from: '2027-01-03', until: '2027-01-11' },
  { id: 'day-tubishvat', icon: '🌳', title: 'ט״ו בשבט מגיע', text: 'משחקים, דפי עבודה והגדה לסדר, בחינם.', cta: 'לט״ו בשבט ←', to: '/holidays/tu-bishvat', from: '2027-01-12', until: '2027-01-24' },
  { id: 'day-family', icon: '👨‍👩‍👧', title: 'יום המשפחה בפתח', text: 'פעילויות, עץ משפחה ומתנות קטנות.', cta: 'ליום המשפחה ←', to: '/holidays/family-day', from: '2027-01-31', until: '2027-02-07' },
  { id: 'day-purim', icon: '🎭', title: 'למה מתחפשים השנה?', text: 'רעיונות לתחפושות לפורים, גם מדברים שיש בבית.', cta: 'לתחפושות ←', to: '/holidays/purim/costumes', from: '2027-03-01', until: '2027-03-23' },
]
// The brain training. Only the first one is in use, on grown-ups' pages, unless ONLY_BRAIN in utils/onePop.js is true. ✕ hides one text for two weeks, so there are four.
export const BRAIN_CARDS = [
  { id: 'brain', icon: '🧠', title: 'אפשר לזכור שמונה מילים?', text: 'ניסוי של שתי דקות, וטריק אחד שמשנה את התוצאה. היום הראשון בחינם.', cta: 'לנסות ←', to: '/brain-training' },
  { id: 'brain-bell', icon: '🔔', title: 'סיפור בלשי שמאמן את הזיכרון: מי גנב את הפעמון?', text: 'כל יום פרק של דקה, שלוש שאלות ורמז. הפרק הראשון בחינם.', cta: 'לפרק הראשון ←', to: '/brain-training' },
  { id: 'brain-lights', icon: '💡', title: 'תשעה אורות. באיזה סדר הם נדלקו?', text: 'חמישה משחקי מוח קצרים, וכל שלב קצת יותר קשה. מתחילים בחינם.', cta: 'לשחק ←', to: '/brain-training' },
  { id: 'brain-names', icon: '🙈', title: 'שכחתם שוב איפה המפתחות?', text: 'טריק קטן לזיכרון בכל יום, ועשר דקות של אימון. היום הראשון בחינם.', cta: 'לטריק הראשון ←', to: '/brain-training' },
]
export const ADULT_CARDS = BRAIN_CARDS.slice(0, 1)
export const adultPath = path => winksAt(path) || /^\/(adults|pro|courses|excel|cakes|recipes|logic-puzzles|sudoku|time-tunnel|family-names|horoscope|tools\/(resume|document|sheets|pdf|image|shifts|currency|google-review-qr|expenses|time-clock|qr))(\/|$)/.test(path)
const clock = now => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(now).map(x => [x.type, x.value])); return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) } }
export function timelyCards(now = Date.now()) {
  const t = clock(now)
  return TIMELY_CARDS.filter(c => (!c.hours || t.hour >= c.hours[0] && t.hour < c.hours[1]) && (!c.days || c.days.includes(t.day)) && (!c.from || t.date >= c.from && t.date <= c.until))
}
// What a visitor is busy with (owner, 1.1.2027: "busy with a game, offer another game; with teachers' things, something for teachers").
// A page has one kind or none (interest, utils/onePop.js); a card can fit several kinds.
export const FITS = {
  play: ['iq', 'memory', 'games', 'personality', 'matchsticks', 'find-buga', 'riddle', 'duel', 'crossword', 'crosswords', 'typing', 'reaction', 'differences', 'escape', 'eretz-ir', 'live'],
  teach: ['live', 'wall', 'bingo', 'signup', 'bring', 'allergy', 'name-labels', 'calendar', 'phone-calendar', 'board', 'escape', 'courses', 'numbers'],
  print: ['age3', 'numbers', 'name-coloring', 'coloring', 'draw', 'name-labels', 'calendar', 'allergy', 'bingo'],
  party: ['greeting', 'gamad', 'invitation', 'rsvp', 'suppliers', 'album', 'collage', 'movie', 'famous', 'bring'],
}
// The card of this visitor: in 7 of 10 cases one that fits what they are busy with (`kind`), at random so it keeps changing;
// otherwise a card of the hour in 6 of 10 cases when there is one, otherwise the next of the list. [card, its place or null]
export function pickCorner(path, i, isHidden = () => false, now = Date.now(), random = Math.random, only = ONLY_BRAIN, kind = '') {
  if (only) { const open = BRAIN_CARDS.filter(c => !about(c, path) && !isHidden(c.id)); return open.length ? [open[Math.floor(random() * open.length)], null] : null }
  const grown = adultPath(path) ? ADULT_CARDS.filter(c => !about(c, path) && !isHidden(c.id)) : []
  if (grown.length && random() < 0.6) return [grown[0], null]
  const fit = FITS[kind] ? CORNER_CARDS.filter(c => FITS[kind].includes(c.id) && !(c.until && now > Date.parse(c.until)) && !about(c, path) && !isHidden(c.id)) : []
  if (fit.length && random() < 0.7) return [fit[Math.floor(random() * fit.length)], null]
  const timely = timelyCards(now).filter(c => !about(c, path) && !isHidden(c.id))
  if (timely.length && random() < 0.6) return [timely[Math.floor(random() * timely.length)], null]
  return nextCorner(path, i, isHidden, now)
}

// The next card after place `i` that fits this page: [card, its place] or null.
export function nextCorner(path, i, isHidden = () => false, now = Date.now()) {
  for (let k = 0; k < CORNER_CARDS.length; k++) {
    const at = (i + k) % CORNER_CARDS.length, c = CORNER_CARDS[at]
    if (c.until && now > Date.parse(c.until) || about(c, path) || isHidden(c.id)) continue
    return [c, at]
  }
  return null
}
// A new visitor starts at a random card; otherwise everyone's first visit would show only the first two.
export const firstCorner = (random = Math.random) => Math.floor(random() * CORNER_CARDS.length)
