// Writes public/llms.txt — a short, curated map of the site for AI assistants and answer engines
// (ChatGPT, Perplexity, Claude, Gemini…), following the llms.txt convention: what the site is,
// who it is for, and the main pages, grouped like the site menu (src/data/siteMenu.js).
import { writeFile } from 'node:fs/promises'
import { MY_TIME_GAMES } from '../src/arcade/myTimeCatalog.js'
import { ENGLISH_SECTIONS } from '../src/en/englishRoutes.js'
import { MENU_DOMAINS, CLASSROOM_MENU } from '../src/data/siteMenu.js'
import { HANUKKAH_ROOT, HANUKKAH_GUIDES } from '../src/en/hanukkahGuides.js'
import { LIST_GUIDES } from '../src/data/guidesLists.js'
import { BUYING_HUB, BUYING_GUIDES, buyingPath } from '../src/data/buyingGuides.js'

const SITE = 'https://ugabuga.co.il'
const abs = to => SITE + (to.startsWith('/') ? to : '/' + to)
const line = item => `- [${item.label.replace(/[[\]]/g, '')}](${abs(item.to.replace(/#play$/, ''))})`

const out = [
  '# עוגה בוגה (UGABUGA)',
  '',
  '> אתר ישראלי בעברית, חינמי ובלי הרשמה, עם משחקים, דפים להדפסה ולמידה לילדים בגילי 3–12: משחקים לימי הולדת, לכיתה ולגן, דפי צביעה ודפי עבודה להדפסה, תרגול חשבון, קריאה ואנגלית לפי כיתה, הכנה לכיתה א׳, חגים, וכלים להורים, לגננות ולמורות.',
  '',
  'Ugabuga (עוגה בוגה, also written "אוגה בוגה") is a free Hebrew website for children aged 3–12, their parents and teachers: free classroom tools for Israeli teachers (a live class quiz game, online multiple-choice tests, BugaPedia — a children\'s encyclopedia that answers questions, puzzle and word-search makers), party and classroom games, free printable coloring pages and worksheets (A4, PDF), grade-by-grade math, reading-comprehension and English practice, first-grade readiness, Jewish/Israeli holiday activities and family tools. Everything is free, with no sign-up. Content is written for Israeli families and schools (Israeli curriculum, Hebrew, right-to-left).',
  '',
  '- כל התוכן חינם ולא דורש הרשמה; דפי ההדפסה יוצאים נקיים על A4 וניתן לשמור אותם כ־PDF.',
  '- קהל: הורים, ילדים, גננות, מורות ומדריכים בישראל.',
  `- מפת האתר המלאה: ${SITE}/sitemap.xml · כל העמודים במקום אחד: ${SITE}/tools`,
  `- אודות: ${SITE}/about · מדיניות עריכה: ${SITE}/editorial-policy · יצירת קשר: ${SITE}/contact (hellohugabuga@gmail.com) · פרטיות: ${SITE}/privacy`,
  '',
]
// Teachers are a large share of the visitors AI assistants send (mostly to /classroom), so their
// tools come first, each with what a teacher would ask for.
const TEACHER_PAGES = [
  ['/classroom/report-card', 'תעודת הערכה — מחולל תעודות לתלמידים בחינם: מוסיפים ומוחקים מקצועות, מדביקים ציונים מאקסל, ממוצע משוקלל, הערות של כל מורה בקישור, חוזקות ויעדים, להדפסה ול־PDF. הציונים נשארים בדפדפן'],
  ['/tools/certificates', 'מחולל תעודות — 37 תעודות עם נוסח מוכן בעברית: סיום שנה, סיום גן, סיום קורס, הצטיינות, הוקרה, השתתפות וספורט. תעודה לכל שם ברשימה, להדפסה ול־PDF, בחינם'],
  ['/one-on-one', 'אחד על אחד — מערכת למורים פרטיים: לוח משותף בזמן אמת ותרגילים מוכנים לפי כיתה ונושא ליד Google Meet, הזמנות ותזכורות במייל, כרטיסיות שיעורים ושיעורי בית. תלמיד אחד בחינם, 39 ש״ח ל־30 יום בלי הגבלה, בלי עמלה'],
  ['/classroom', 'חדר מורים — כל הכלים למורות ולגננות במקום אחד, בחינם ובלי הרשמה'],
  ['/live', 'בוגה לייב — חידון חי לכיתה: המורה מציגה שאלות על הלוח והתלמידים עונים מהטלפון (כמו קהוט, בעברית ובחינם)'],
  ['/classroom/board', 'לוח הכיתה — לוח למקרן עם טיימר, בוחר שמות, קבוצות, רמזור, מד רעש ו-10 משחקי כיתה, בחינם'],
  ['/classroom/warm-up', 'חימום לפני השיעור — הפסקת תנועה של 2–5 דקות על המקרן, עם טיימר: חימום ספורטיבי, חשבון בתנועה, Simon says באנגלית ונשימות להרגעה'],
  ['/classroom/quiz', 'מבחן אמריקאי אונליין — בונים מבחן, שולחים קישור לתלמידים ורואים ציונים'],
  ['/bugapedia', 'בוגה־פדיה — אנציקלופדיה לילדים: שואלים שאלה ומקבלים תשובה קצרה ומדויקת בעברית, לפי מקצוע'],
  ['/tools/crossword-maker', 'מחולל תשבצים ותפזורות — מכינים דף משימה מהמילים של השיעור ומדפיסים'],
  ['/classroom/first-grade', 'הכנה לכיתה א׳ — משחקים וחוברת הכנה להדפסה'],
  ['/learn/reading', 'הבנת הנקרא לפי כיתה (א׳–ח׳) — קטעים עם שאלות, הקראה בקול ודפים להדפסה'],
  ['/printables/math-worksheets', 'דפי עבודה בחשבון — מחולל דפים לכיתה א׳–ב׳, עם דף תשובות לבדיקה'],
  ['/games/classroom', 'משחקים לכיתה — משחקי פתיחה, הפסקה וחזרה על החומר, עם הוראות'],
  ['/parent-meetings', 'הרשמה לאספות הורים — ההורים בוחרים שעה בקישור אחד'],
  ['/secret-friend', 'גמד וענק — הגרלת שמות לכיתה'],
  ['/holidays/purim/mishloach-manot-draw', 'הגרלת משלוח מנות לכיתה — מי נותן למי: מגרילים את שמות הילדים, וכל הורה מקבל קישור אישי בוואטסאפ; פורים 2027 ביום שלישי 23.3'],
  ['/live?topic=purim', 'בוגה לייב לפורים — חידון פורים חי לכיתה: 42 שאלות על מגילת אסתר ומצוות החג בשלוש רמות, עונים מהטלפונים'],
]
const described = ([to, d]) => `- [${d.split(' — ')[0]}](${abs(to)}): ${d.split(' — ').slice(1).join(' — ')}`
out.push('## למורות ולגננות — כלים חינמיים לכיתה', '', ...TEACHER_PAGES.map(described), '')
// Hanukkah (4–12.12.2026): the season people ask assistants about most in November–December.
const HANUKKAH_LINKS = [
  ['/holidays/hanukkah', 'אזור חנוכה — כל חנוכה לילדים במקום אחד: משחקים, שירים, לימודים, דפי עבודה וחידון חי לכיתה; נר ראשון ביום שישי 4.12.2026 בערב'],
  ['/hanukkiah', 'החנוכייה המשותפת — כל המשפחה או הכיתה מדליקה יחד: פותחים חנוכייה, שולחים קישור בוואטסאפ, ובכל ערב כל אחד מדליק נר מהטלפון עם שמו'],
  ['/live?topic=tu-bishvat', 'בוגה לייב לט״ו בשבט — חידון חי לכיתה או למשפחה: עונים מהטלפונים והמסך הגדול מראה מי מוביל'],
  ['/booklets/hanukkah', 'חוברת חנוכה לגן ולכיתות א׳–ב׳ — 15 עמודים להדפסה'],
  ['/booklets/hanukkah-grade-1', 'חוברת חנוכה לכיתה א׳ — סיפור בניקוד, אותיות הסביבון וחשבון עד 20, עם דף תשובות'],
  ['/booklets/hanukkah-grade-2', 'חוברת חנוכה לכיתה ב׳ — הבנת הנקרא, בעיות מילוליות ומשחק סביבון, עם דף תשובות'],
  ['/booklets/hanukkah-grade-3', 'חוברת חנוכה לכיתה ג׳ — הבנת הנקרא, כפל וחילוק וכתיבה, עם דף תשובות'],
  ['/booklets/hanukkah-grade-4', 'חוברת חנוכה לכיתה ד׳ — ציר זמן, החשמונאים והמתייוונים ופסקת טיעון, עם דף תשובות'],
  ['/booklets/hanukkah-grade5', 'חוברת חנוכה לכיתות ה׳–ו׳ — הבנת הנקרא, תשבץ, חידות וגימטריה'],
  ['/booklets/hanukkah-grade-6', 'חוברת חנוכה לכיתה ו׳ — הלניזם ויהדות, השוואת מקורות ואחוזים, עם דף תשובות'],
  ['/booklets/hanukkah-middle-school', 'חוברת חנוכה לחטיבת הביניים — ממלכת החשמונאים, השוואת מקורות והסתברות בסביבון'],
  ['/holidays/hanukkah/songs', 'שירי חנוכה — סביבון, כד קטן, באנו חושך לגרש, מעוז צור ועוד'],
  ['/holidays/hanukkah/sevivon', 'סביבון וירטואלי — מסובבים בלחיצה, עם ניקוד לכל המשפחה'],
  ['/holidays/tu-bishvat/learn', 'לומדים על ט״ו בשבט — 10 סיכומים לתלמידים, דפי עבודה ומבחן עם מחוון'],
  ['/holidays/tu-bishvat/circle-time', 'מערכי מפגש לט״ו בשבט בגן — 6 מערכי מעגל של 20 דקות'],
  ['/holidays/tu-bishvat/kindergarten-stories', 'סיפורים לט״ו בשבט לגן — 4 סיפורים מקוריים עם חוברת להדפסה'],
  ['/holidays/purim/circle-time', 'מערכי מפגש לפורים בגן — 6 מערכי מעגל של 20 דקות'],
  ['/holidays/purim/kindergarten-stories', 'סיפורים לפורים לגן — 4 סיפורים מקוריים עם חוברת להדפסה'],
  ['/holidays/purim/greetings', 'ברכות לפורים ופתקים למשלוח מנות — 30 ברכות וכרטיסים להדפסה'],
  ['/holidays/purim/math', 'חשבון של פורים — בעיות מילוליות מגן עד כיתה ו׳, עם דף תשובות'],
  ['/holidays/pesach/math', 'חשבון של פסח — בעיות מילוליות מגן עד כיתה ו׳, עם דף תשובות'],
  ['/holidays/pesach/word-search', 'תפזורת פסח — 3 רמות להדפסה עם פתרון'],
  ['/holidays/pesach/match-game', 'מצא את הזהה לפסח — משחק קלפים על המסך ולהדפסה'],
  ['/holidays/pesach/afikoman', 'חיפוש אפיקומן — כרטיסי רמזים להדפסה לגן, לכיתות א׳–ג׳ ולכיתות ד׳–ו׳'],
  ['/holidays/pesach/escape-room', 'חדר בריחה לפסח — 5 תחנות לפי סיפור יציאת מצרים, לגן ולכיתות ג׳–ו׳, על המקרן או להדפסה'],
  ['/holidays/pesach/learn', 'לומדים על פסח — 10 סיכומים על יציאת מצרים וליל הסדר, דפי עבודה ומבחן עם מחוון'],
  ['/holidays/pesach/circle-time', 'מערכי מפגש לפסח בגן — 6 מערכי מעגל של 20 דקות'],
  ['/holidays/pesach/kindergarten-stories', 'סיפורים לפסח לגן — 4 סיפורים מקוריים עם חוברת להדפסה'],
  ['/holidays/pesach/greetings', 'ברכות לפסח — 30 ברכות קצרות וכרטיסים להדפסה'],
  ['/booklets/pesach-grade-2', 'חוברות פסח לכל כיתה — מהגן ועד חטיבת הביניים, עם דף תשובות'],
  ['/holidays/purim/word-search', 'תפזורת פורים — 3 רמות להדפסה עם פתרון'],
  ['/holidays/purim/match-game', 'מצא את הזהה לפורים — משחק קלפים על המסך ולהדפסה'],
  ['/holidays/purim/escape-room', 'חדר בריחה לפורים — 5 תחנות לפי המגילה, לגן ולכיתות ג׳–ו׳, על המקרן או להדפסה'],
  ['/holidays/purim/learn', 'לומדים על פורים — 10 סיכומים על מגילת אסתר ומנהגי החג, דפי עבודה ומבחן עם מחוון'],
  ['/holidays/tu-bishvat/escape-room', 'חדר בריחה לט״ו בשבט — לגן ולכיתות ג׳–ו׳, על המקרן או להדפסה'],
  ['/holidays/tu-bishvat/math', 'חשבון של ט״ו בשבט — בעיות מילוליות מגן עד כיתה ו׳, עם דף תשובות'],
  ['/holidays/tu-bishvat/word-search', 'תפזורת ט״ו בשבט — 3 רמות להדפסה עם פתרון'],
  ['/holidays/hanukkah/escape-room', 'חדר בריחה לחנוכה — לכיתה על המקרן או להדפסה'],
  ['/classroom/warm-up', 'חימום חנוכה לפני השיעור — סביבון, נרות ומכבים בתנועה, 3 דקות על המקרן'],
]
out.push('## חנוכה 2026 — משחקים, שירים, חוברות לכל כיתה וחידון חי', '', ...HANUKKAH_LINKS.map(described), '')

// The pages people come for most — each with one line on what it answers.
const KEY_PAGES = [
  ['/printables/coloring', 'דפי צביעה להדפסה בחינם — מאות ציורים לפי נושא (חיות, רכבים, חגים, נסיכות…)'],
  ['/classroom/first-grade', 'הכנה לכיתה א׳ — משחקים וחוברת הכנה להדפסה (אותיות, קריאה, חשבון, שעון)'],
  ['/letters', 'לימוד אותיות בעברית — עמוד לכל אות, משחק, כרטיסיות ודפי תרגול'],
  ['/letters/song', 'שיר האותיות — שרים את האלף בית עם מנגינה, ודף מילים להדפסה'],
  ['/letters/cursive', 'אותיות בכתב יד — טבלת דפוס וכתב, מדפוס לכתב ודפי תרגול'],
  ['/math', 'חשבון לפי כיתה (א׳–י״ב) — תרגול, מבחנים ודפי עבודה עם תשובות'],
  ['/printables/math-worksheets', 'דפי עבודה בחשבון לכיתה א׳–ב׳ — חיבור וחיסור עד 10 ועד 20'],
  ['/printables/money-worksheets', 'חשבון בכסף לכיתות א׳–ג׳ — דפי עבודה בקניות ועודף עם תשובות, וכסף משחק לגזירה'],
  ['/math/tests/grade-2/short-quizzes', 'מבדקים קצרים בחשבון לכיתה ב׳ — עמוד לכל נושא, שתי גרסאות ודף תשובות'],
  ['/booklets', 'חוברות עבודה להדפסה — חוברות PDF חינמיות לפי גיל וכיתה: קריאה וניקוד, חשבון, אנגלית וחגים, חלקן נבנו לפי בקשת הורים ומורות'],
  ['/vaad', 'ועד הורים — כל הכלים לוועד הכיתה והגן בחינם: גבייה, מתנות, ימי מכירה ורעיונות לגיוס כסף'],
  ['/learn/reading', 'הבנת הנקרא לפי כיתה (א׳–ח׳) — קטעים עם שאלות ותשובות'],
  ['/learn/multiplication-table', 'לוח הכפל — תרגול, משחק ודפים להדפסה'],
  ['/abc', 'אותיות באנגלית לילדים — A–Z עם מילים, משחק ושיר ה־ABC'],
  ['/games', 'משחקים לילדים — ליום הולדת, לכיתה, לגן ולצהרון, עם הוראות'],
  ['/birthday', 'יום הולדת לילדים — משחקים, הזמנות, רעיונות ועוגות לפי גיל'],
]
out.push('## עמודים מרכזיים', '', ...KEY_PAGES.map(described), '')

// Answer-first list guides — the "X ideas for Y" questions parents and teachers ask assistants.
out.push('## מדריכים ורשימות — תשובות מהירות להורים ולמורות', '', ...LIST_GUIDES.map(g => `- [${g.title}](${abs('/guides/' + g.slug)}): ${g.quick.a.split('. ')[0].replace(/\.$/, '')}.`), '')

// Buying guides — "what should I buy for…" questions, answered by item type and age (no brands).
out.push('## המלצות לקנייה', '', `- [${BUYING_HUB.title}](${abs(BUYING_HUB.path)}): מדריכי קנייה לפי גיל, עם הערות בטיחות, מה לא לקנות וחלופות חינמיות באתר.`, ...BUYING_GUIDES.map(g => `- [${g.title}](${abs(buyingPath(g.id))}): ${g.short}`), '')

out.push('## משחקים בחינם ללא פרסומות בזמן המשחק', '',
  `- [החיים הטובים — מועדון למבוגרים 60 פלוס](${abs('/60-plus')}): בחינם ובלי הרשמה, באותיות גדולות: חידה ושאלת זיכרונות לכל בוקר, תשבץ יומי, קלפים, נגן תקליטים בסגנונות של פעם ומשחקי שכונה לשחק עם הנכדים.`,
  `- [הזמן שלי — משחקי חשיבה ופנאי](${abs('/adults/my-time')}): משחקים מקוריים בעברית, ללא הרשמה או הורדה וללא פרסומות בזמן המשחק. הטלפון והמחשב נתמכים.`,
  ...MY_TIME_GAMES.map(g => `- [${g.searchLabel} — ${g.name}](${abs('/online-games/' + g.slug)}): ${g.tagline}. חינם וללא פרסומות בזמן המשחק.`), '')

for (const d of MENU_DOMAINS) {
  out.push(`## ${d.label}`, '', `- [${d.landingLabel || d.label}](${abs(d.to)})`)
  for (const g of d.groups) {
    const items = g.items.filter(i => i.to && !i.shortcut)
    if (!items.length) continue
    out.push('', `### ${g.title}`, ...items.map(line))
  }
  out.push('')
}
// Interactive homework is left out until its database part is switched on.
const classroom = CLASSROOM_MENU.items.filter(i => i.to && !i.shortcut && i.to !== '/teachers')
if (classroom.length) out.push(`## ${CLASSROOM_MENU.label} (למורות ולגננות)`, '', `- [${CLASSROOM_MENU.label}](${abs(CLASSROOM_MENU.to)})`, ...classroom.map(line), '')

out.push('## English', '', '- [Ugabuga in English](https://ugabuga.co.il/en): Hebrew learning and Jewish family activities for English-speaking families.', ...ENGLISH_SECTIONS.map(s => `- [${s.title}](${abs(s.path)}): ${s.description}`), '',
  '### Hanukkah for families (English)', '', `- [Hanukkah for kids](${abs(HANUKKAH_ROOT)}): the story, dates, blessing, coloring pages and a word match.`, ...HANUKKAH_GUIDES.map(g => `- [${g.short}](${abs(`${HANUKKAH_ROOT}/${g.slug}`)}): ${g.blurb}`), '')

const text = out.join('\n').replace(/\n{3,}/g, '\n\n')
await writeFile(new URL('../public/llms.txt', import.meta.url), text)
console.log(`generate-llms: wrote ${text.split('\n').filter(l => l.startsWith('- [')).length} links to public/llms.txt`)
