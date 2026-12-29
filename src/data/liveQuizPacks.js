import { EXTRA_LIVE_QUIZ_BANK, LIVE_QUIZ_SOURCE_BY_TOPIC } from './liveQuizExtraPacks.js'
import { GENERATED_MATH_QUIZ_BANK } from './liveQuizGeneratedMath.js'
import { HANUKKAH_LIVE_QUIZ_BANK, HANUKKAH_SOURCE } from './liveQuizHanukkah.js'
import { PURIM_LIVE_QUIZ_BANK, PURIM_SOURCE } from './liveQuizPurim.js'
import { TU_BISHVAT_LIVE_QUIZ_BANK, TU_BISHVAT_SOURCE } from './liveQuizTuBishvat.js'
import { DAILY_RIDDLE_LIVE_QUESTIONS } from './dailyRiddles.js'

const question = (id, q, correct, ...options) => ({ id, q, options, correct })

export const LIVE_QUIZ_DIFFICULTIES = [
  { id: 'easy', label: 'קל', icon: '🌱', description: 'לילדים ולחימום' },
  { id: 'medium', label: 'בינוני', icon: '🎯', description: 'לכל המשפחה' },
  { id: 'hard', label: 'מאתגר', icon: '🔥', description: 'למי שאוהב לחשוב' },
]

export const LIVE_QUIZ_TOPICS = [
  { id: 'mixed', label: 'ערבוב נושאים', icon: '🎲', color: '#d13c78' },
  { id: 'hanukkah', label: 'חנוכה', icon: '🕎', color: '#1f5fbf', season: ['10-20', '12-20'] },
  { id: 'tu-bishvat', label: 'ט״ו בשבט', icon: '🌳', color: '#2f7d32', season: ['12-15', '02-20'] },
  { id: 'purim', label: 'פורים', icon: '🎭', color: '#8a3bb8', season: ['12-15', '04-01'] },
  { id: 'general', label: 'ידע כללי', icon: '🧠', color: '#6d48e5' },
  { id: 'animals', label: 'חיות וטבע', icon: '🐾', color: '#23875a' },
  { id: 'science', label: 'מדע וחלל', icon: '🚀', color: '#176fbd' },
  { id: 'world', label: 'עולם וגאוגרפיה', icon: '🌍', color: '#0f8c91' },
  { id: 'israel', label: 'ישראל', icon: '🇮🇱', color: '#2466cb' },
  { id: 'sports', label: 'ספורט', icon: '⚽', color: '#d0671d' },
  { id: 'math', label: 'מתמטיקה', icon: '➗', color: '#8b4ab8' },
  // The daily riddles (dailyRiddles.js), owner's request 22.11.2026. One pool for every level: they are all
  // hard. Not mixed into "ערבוב נושאים" — a riddle needs thinking time, unlike a trivia question.
  { id: 'riddles', label: 'חידות קשות', icon: '🧩', color: '#c2410c' },
]

// A holiday is offered only around its date (owner, 29.12.2026). A direct link such as /live?topic=hanukkah works all year.
export function liveTopicsNow(keep = '', now = new Date()) {
  const day = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return LIVE_QUIZ_TOPICS.filter(({ id, season }) => !season || id === keep || (season[0] <= season[1] ? day >= season[0] && day <= season[1] : day >= season[0] || day <= season[1]))
}

export const LIVE_QUIZ_MODES = [
  { id: 'regular', label: 'רגיל', description: 'ארבע תשובות' },
  { id: 'truefalse', label: 'נכון / לא נכון', description: 'שתי תשובות' },
  { id: 'blend', label: 'משולב', description: 'גם וגם' },
]

const BANK = {
  general: {
    easy: [
      question('ge1','כמה ימים יש בשבוע?',1,'5','7','8','10'),
      question('ge2','איזו צורה יש לתמרור עצור?',2,'עיגול','משולש','מתומן','מלבן'),
      question('ge3','איזה כלי מראה את השעה?',0,'שעון','מצפן','מדחום','משקל'),
      question('ge4','איזה חודש מגיע אחרי ינואר?',3,'מרץ','דצמבר','יוני','פברואר'),
      question('ge5','כמה דקות יש בשעה?',2,'30','50','60','100'),
      question('ge6','באיזו עונה בדרך כלל הכי חם?',1,'חורף','קיץ','סתיו','אביב'),
      question('ge7','איזה צבע מתקבל מערבוב כחול וצהוב?',0,'ירוק','סגול','כתום','ורוד'),
      question('ge8','כמה צדדים יש למשולש?',3,'2','4','5','3'),
    ],
    medium: [
      question('gm1','איזו ספרה מייצגת האות X בספרות רומיות?',1,'5','10','50','100'),
      question('gm2','כמה חודשים יש בשנה?',2,'10','11','12','13'),
      question('gm3','מי כתב את הספר "הנסיך הקטן"?',0,'אנטואן דה סנט־אכזופרי','ז׳ול ורן','מארק טוויין','לואיס קרול'),
      question('gm4','איזה כלי נגינה כולל בדרך כלל 88 קלידים?',3,'כינור','חליל','גיטרה','פסנתר'),
      question('gm5','כמה מעלות יש בזווית ישרה?',1,'45','90','120','180'),
      question('gm6','מהו ההפך מהמילה "נדיר"?',2,'יקר','עתיק','נפוץ','קטן'),
      question('gm7','איזו שפה מדוברת בברזיל?',0,'פורטוגזית','ספרדית','צרפתית','איטלקית'),
      question('gm8','כמה כלי שחמט יש לכל שחקן בתחילת משחק?',3,'8','12','14','16'),
    ],
    hard: [
      question('gh1','כמה מעלות יש במעגל שלם?',2,'180','270','360','400'),
      question('gh2','איזה מהמספרים הבאים הוא מספר ראשוני?',0,'29','39','51','57'),
      question('gh3','מי צייר את "ליל כוכבים"?',1,'קלוד מונה','וינסנט ואן גוך','פבלו פיקאסו','רמברנדט'),
      question('gh4','איזו מילה היא פלינדרום?',3,'חלון','שולחן','מחברת','אבא'),
      question('gh5','כמה פאות יש לקובייה?',0,'6','8','10','12'),
      question('gh6','במילה האנגלית Bicycle (אופניים), מה פירוש התחילית Bi?',2,'אחד','שלושה','שניים','ארבעה'),
      question('gh7','באיזו מאה הייתה שנת 1492?',1,'המאה ה־14','המאה ה־15','המאה ה־16','המאה ה־17'),
      question('gh8','כמה שניות יש בשעתיים וחצי?',3,'3,600','5,400','7,200','9,000'),
    ],
  },
  animals: {
    easy: [
      question('ae1','איזו חיה אומרת "מיאו"?',1,'כלב','חתול','פרה','ברווז'),
      question('ae2','במה נושם דג?',2,'ריאות','עור בלבד','זימים','מקור'),
      question('ae3','איזו חיה היא הגדולה ביותר בעולם?',0,'לווייתן כחול','פיל','כריש לבן','ג׳ירפה'),
      question('ae4','כמה רגליים יש לעכביש?',3,'4','6','10','8'),
      question('ae5','איזו חיה נושאת בית על הגב?',2,'סוס','דולפין','צב','נשר'),
      question('ae6','איך נקרא גור של כלב?',0,'כלבלב','עופר','טלה','סייח'),
      question('ae7','איזו חיה מפורסמת בפסים שחור־לבן?',1,'אריה','זברה','גמל','קנגורו'),
      question('ae8','איזו חיה חיה בדרך כלל בכוורת?',3,'נמלה','פרפר','חיפושית','דבורה'),
    ],
    medium: [
      question('am1','איזו חיה היא המהירה ביותר ביבשה?',2,'אריה','סוס','ברדלס','אנטילופה'),
      question('am2','כמה לבבות יש לתמנון?',0,'3','1','2','4'),
      question('am3','איזה יונק מטיל ביצים?',3,'עטלף','דולפין','קנגורו','ברווזן'),
      question('am4','איך נקראת קבוצת אריות?',1,'מושבה','להקה','כוורת','נחיל'),
      question('am5','איזו ציפור אינה יכולה לעוף?',2,'סנונית','נשר','פינגווין','יונה'),
      question('am6','מהו המזון העיקרי של פנדה ענקית?',0,'במבוק','דגים','אגוזים','עשב ים'),
      question('am7','איזו חיה משנה צבע כדי להסוות את עצמה?',3,'ג׳ירפה','זאב','פיל','זיקית'),
      question('am8','לאיזו מחלקת בעלי חיים שייכת צפרדע?',1,'זוחלים','דו־חיים','עופות','יונקים'),
    ],
    hard: [
      question('ah1','מהו היונק היחיד שמסוגל לעוף בתעופה פעילה?',2,'סנאי דואה','למור','עטלף','פינגווין'),
      question('ah2','מי הם קרובי המשפחה החיים הקרובים ביותר של האדם?',0,'שימפנזה ובונובו','גורילה בלבד','אורנגאוטן','למור'),
      question('ah3','כמה זרועות ומחושים יש לדיונון רגיל ביחד?',3,'6','9','12','10'),
      question('ah4','איך נקרא התהליך שבו זחל הופך לפרפר?',1,'נדידה','גלגול','הפריה','תרדמה'),
      question('ah5','איזו ציפור מטילה את הביצה הגדולה ביותר?',2,'אלבטרוס','פינגווין קיסרי','יען','שקנאי'),
      question('ah6','איזה איבר מאפשר לדגים רבים לווסת ציפה?',0,'שלפוחית שחייה','טחול','לבלב','קנה נשימה'),
      question('ah7','איזה יונק ימי משתמש באקולוקציה?',3,'כלב ים','לוטרה','תחש נהרות','דולפין'),
      question('ah8','מהו בעל החיים הגדול ביותר ממשפחת החתוליים?',1,'אריה','טיגריס','יגואר','נמר'),
    ],
  },
  science: {
    easy: [
      question('se1','באיזו טמפרטורה מים קופאים, במעלות צלזיוס?',0,'0','10','32','100'),
      question('se2','מהו הכוכב הקרוב ביותר לכדור הארץ?',2,'סיריוס','נוגה','השמש','הירח'),
      question('se3','איזה איבר מזרים דם בגוף?',1,'ריאות','לב','קיבה','כליות'),
      question('se4','מה צמחים צריכים כדי לבצע פוטוסינתזה?',3,'רק אדמה','רק רוח','חושך','אור'),
      question('se5','איזה כוח מושך חפצים אל הקרקע?',2,'חשמל','מגנטיות','כבידה','חיכוך'),
      question('se6','באיזה מצב צבירה נמצא קרח?',0,'מוצק','נוזל','גז','פלזמה'),
      question('se7','כמה כוכבי לכת יש במערכת השמש?',1,'7','8','9','10'),
      question('se8','באיזה איבר אנחנו משתמשים בעיקר לנשימה?',3,'כבד','קיבה','לב','ריאות'),
    ],
    medium: [
      question('sm1','מהו הסמל הכימי של חמצן?',1,'H','O','C','N'),
      question('sm2','איזה כוכב לכת מכונה "כוכב הלכת האדום"?',2,'צדק','נוגה','מאדים','שבתאי'),
      question('sm3','מהו החומר הטבעי הקשה ביותר?',0,'יהלום','ברזל','קוורץ','גרניט'),
      question('sm4','איזה גז צמחים קולטים מן האוויר?',3,'חמצן','הליום','מימן','פחמן דו־חמצני'),
      question('sm5','מה מודד מדחום?',1,'לחץ','טמפרטורה','מהירות','משקל'),
      question('sm6','איזה חלק בתא מכיל בדרך כלל את ה־DNA?',2,'קרום התא','ציטופלזמה','גרעין התא','דופן התא'),
      question('sm7','מהו שם התהליך שבו נוזל הופך לגז?',0,'אידוי','קיפאון','עיבוי','התכה'),
      question('sm8','איזה כוכב לכת מפורסם בטבעותיו?',3,'כדור הארץ','חמה','נפטון','שבתאי'),
    ],
    hard: [
      question('sh1','מהו המספר האטומי של חמצן?',2,'6','7','8','16'),
      question('sh2','איזה חלקיק נושא מטען חשמלי שלילי?',0,'אלקטרון','פרוטון','נייטרון','פוטון'),
      question('sh3','מהי יחידת המידה של התנגדות חשמלית?',3,'ואט','וולט','אמפר','אוהם'),
      question('sh4','איזה כוכב לכת משלים הקפה סביב השמש בזמן הקצר ביותר?',1,'נוגה','חמה','מאדים','צדק'),
      question('sh5','מהו ה־pH של מים טהורים בקירוב?',2,'0','5','7','14'),
      question('sh6','באיזו שכבה של האטמוספרה מתרחשים רוב אירועי מזג האוויר?',0,'טרופוספרה','סטרטוספרה','מזוספרה','תרמוספרה'),
      question('sh7','מי ניסח את שלושת חוקי התנועה הקלאסיים?',3,'גלילאו','איינשטיין','קפלר','ניוטון'),
      question('sh8','איזה יסוד הוא הנפוץ ביותר ביקום?',1,'חמצן','מימן','הליום','פחמן'),
    ],
  },
  world: {
    easy: [
      question('we1','מהי בירת צרפת?',0,'פריז','ליון','מרסיי','ניס'),
      question('we2','באיזו יבשת נמצאת מצרים?',2,'אירופה','אסיה בלבד','אפריקה','אמריקה'),
      question('we3','מהו האוקיינוס הגדול ביותר?',1,'האטלנטי','השקט','ההודי','הארקטי'),
      question('we4','איזו מדינה מזכירה בצורתה מגף?',3,'יוון','ספרד','פורטוגל','איטליה'),
      question('we5','מהי בירת יפן?',2,'קיוטו','אוסקה','טוקיו','סיאול'),
      question('we6','באיזו יבשת נמצאת ברזיל?',0,'אמריקה הדרומית','אפריקה','אירופה','אסיה'),
      question('we7','איזה נהר עובר בלונדון?',1,'סן','תמזה','דנובה','ריין'),
      question('we8','מהי בירת יוון?',3,'סלוניקי','רומא','ספרטה','אתונה'),
    ],
    medium: [
      question('wm1','מהי בירת אוסטרליה?',2,'סידני','מלבורן','קנברה','פרת׳'),
      question('wm2','איזו מדינה היא הגדולה בעולם בשטחה?',0,'רוסיה','קנדה','סין','ארצות הברית'),
      question('wm3','באיזו יבשת נמצאים הרי האנדים?',3,'אסיה','אירופה','אפריקה','אמריקה הדרומית'),
      question('wm4','איזה ים מפריד בין אירופה לאפריקה?',1,'הים השחור','הים התיכון','הים הבלטי','הים האדום'),
      question('wm5','מהי בירת קנדה?',2,'טורונטו','ונקובר','אוטווה','מונטריאול'),
      question('wm6','איזו מדינה כוללת את האי טסמניה?',0,'אוסטרליה','ניו זילנד','אינדונזיה','יפן'),
      question('wm7','באיזו מדינה נמצא מאצ׳ו פיצ׳ו?',3,'צ׳ילה','מקסיקו','בוליביה','פרו'),
      question('wm8','איזה מדבר משתרע בצפון אפריקה?',1,'גובי','סהרה','אטקמה','קלהארי'),
    ],
    hard: [
      question('wh1','מהי בירת מונגוליה?',1,'אסטנה','אולן בטור','טשקנט','בישקק'),
      question('wh2','איזה מצר מפריד בין אסיה לצפון אמריקה?',3,'גיברלטר','בוספורוס','מלאקה','ברינג'),
      question('wh3','איזו מדינה מוקפת לחלוטין בדרום אפריקה?',0,'לסוטו','אסוואטיני','בוטסואנה','נמיביה'),
      question('wh4','מהי הבירה הגבוהה ביותר באירופה?',2,'ברן','מדריד','אנדורה לה ולה','סופיה'),
      question('wh5','באיזה אוקיינוס נמצאים איי המלדיביים?',1,'השקט','ההודי','האטלנטי','הארקטי'),
      question('wh6','איזה נהר עובר בבודפשט?',3,'ריין','וולטבה','וולגה','דנובה'),
      question('wh7','מהי בירת מדגסקר?',0,'אנטננריבו','לואנדה','מפוטו','קיגאלי'),
      question('wh8','איזה רכס הרים נחשב גבול בין אירופה לאסיה?',2,'האלפים','הפירנאים','אורל','הקרפטים'),
    ],
  },
  israel: {
    easy: [
      question('ie1','מהי בירת ישראל?',1,'תל אביב','ירושלים','חיפה','באר שבע'),
      question('ie2','מהו המטבע של ישראל?',3,'דולר','אירו','לירה','שקל חדש'),
      question('ie3','איזה סמל נמצא במרכז דגל ישראל?',0,'מגן דוד','מנורה','אריה','יונה'),
      question('ie4','איזה ים נמצא ממערב לישראל?',2,'ים סוף','ים המלח','הים התיכון','הכנרת'),
      question('ie5','מהי השפה הרשמית המרכזית בישראל?',1,'אנגלית','עברית','צרפתית','ספרדית'),
      question('ie6','באיזו עיר נמצאים הגנים הבהאיים?',3,'אילת','נתניה','אשדוד','חיפה'),
      question('ie7','איזו עיר נמצאת לחוף ים סוף?',0,'אילת','טבריה','עכו','הרצליה'),
      question('ie8','איך נקרא בית הנבחרים של ישראל?',2,'סנאט','פרלמנט אירופי','הכנסת','קונגרס'),
    ],
    medium: [
      question('im1','כמה חברים מכהנים בכנסת?',2,'100','110','120','150'),
      question('im2','איזה אגם נמצא מתחת לפני הים?',0,'הכנרת','אגמון החולה','בריכת רם','אגם ירוחם'),
      question('im3','באיזה אזור נמצא מכתש רמון?',3,'הגליל','השרון','הגולן','הנגב'),
      question('im4','איזו עיר מכונה "בירת הנגב"?',1,'ערד','באר שבע','דימונה','מצפה רמון'),
      question('im5','באיזו שנה הוכרזה מדינת ישראל?',2,'1945','1947','1948','1950'),
      question('im6','איזה הר הוא הגבוה בישראל?',0,'חרמון','מירון','תבור','כרמל'),
      question('im7','איזו עיר עתיקה מוקפת חומה לחוף הים התיכון?',3,'צפת','טבריה','לוד','עכו'),
      question('im8','איזה עמק מזוהה עם חקלאות נרחבת בצפון?',1,'עמק האלה','עמק יזרעאל','עמק איילון','בקעת תמנע'),
    ],
    hard: [
      question('ih1','מי היה הנשיא הראשון של מדינת ישראל?',0,'חיים ויצמן','יצחק בן־צבי','דוד בן־גוריון','זלמן שזר'),
      question('ih2','איזה נחל זורם בשמורת עין גדי?',2,'נחל עמוד','נחל אלכסנדר','נחל דוד','נחל קישון'),
      question('ih3','מה יצר את מכתש רמון?',1,'פגיעת מטאור','תהליכי סחיפה גאולוגיים','התפרצות געשית','קרחון'),
      question('ih4','באיזו עיר נמצא מוזיאון ישראל?',3,'תל אביב','חיפה','באר שבע','ירושלים'),
      question('ih5','איזה אתר עתיק שוכן על מצוק מעל ים המלח?',0,'מצדה','בית שאן','קיסריה','ציפורי'),
      question('ih6','באיזו שנה נחתם הסכם השלום בין ישראל למצרים?',2,'1967','1973','1979','1994'),
      question('ih7','איזה עמק מפריד בין הגליל העליון לגליל התחתון?',1,'עמק החולה','בקעת בית הכרם','עמק בית שאן','עמק יזרעאל'),
      question('ih8','מהו המקום הנמוך ביותר ביבשה על פני כדור הארץ?',3,'בקעת הירדן','הכנרת','עמק הערבה','חוף ים המלח'),
    ],
  },
  sports: {
    easy: [
      question('pe1','כמה שחקנים יש לקבוצת כדורגל על המגרש בתחילת משחק?',2,'9','10','11','12'),
      question('pe2','באיזה ספורט קולעים לסל?',0,'כדורסל','טניס','כדורעף','גולף'),
      question('pe3','באיזה כלי משתמשים בטניס כדי להכות בכדור?',3,'מחבט בייסבול','מקל','אלה','מחבט'),
      question('pe4','איזה כרטיס מרחיק שחקן ממשחק כדורגל?',1,'ירוק','אדום','כחול','לבן'),
      question('pe5','באיזה ספורט משתמשים בבריכה?',2,'קפיצה לרוחק','סקי','שחייה','רכיבה'),
      question('pe6','כמה שערים יש במגרש כדורגל?',0,'2','1','3','4'),
      question('pe7','באיזה ספורט זורקים כדור לסיכות?',3,'רוגבי','קריקט','הוקי','באולינג'),
      question('pe8','איך נקרא קו הסיום במרוץ?',1,'קו זינוק','קו גמר','קו אמצע','קו עונשין'),
    ],
    medium: [
      question('pm1','כמה טבעות יש בסמל האולימפי?',1,'4','5','6','7'),
      question('pm2','כמה שחקנים מכל קבוצה נמצאים במגרש כדורעף?',3,'4','5','7','6'),
      question('pm3','מה אורכו הרשמי של מרתון?',0,'42.195 ק״מ','40 ק״מ','41.5 ק״מ','45 ק״מ'),
      question('pm4','באיזה ספורט משתמשים במונח "אס" בהגשה?',2,'שחייה','אופניים','טניס','אגרוף'),
      question('pm5','כמה נקודות שווה זריקת עונשין בכדורסל?',1,'2','1','3','4'),
      question('pm6','באיזה ספורט מתחרים בטור דה פראנס?',3,'ריצה','שיט','נהיגה','רכיבת אופניים'),
      question('pm7','כמה חורים יש בסיבוב גולף תקני?',0,'18','9','12','21'),
      question('pm8','איזו מדינה המציאה את הג׳ודו?',2,'סין','קוריאה','יפן','תאילנד'),
    ],
    hard: [
      question('ph1','כמה דקות נמשך משחק רוגבי יוניון תקני?',3,'60','70','90','80'),
      question('ph2','באיזה גובה נמצא סל כדורסל תקני בקירוב?',1,'2.75 מטר','3.05 מטר','3.5 מטר','4 מטר'),
      question('ph3','כמה נקודות צריך לפחות כדי לנצח מערכה רגילה בכדורעף?',0,'25','15','21','30'),
      question('ph4','איזה שחיין זכה ב־23 מדליות זהב אולימפיות?',2,'מארק ספיץ','איאן ת׳ורפ','מייקל פלפס','ראיין לוכטה'),
      question('ph5','כמה מקצועות יש בקרב־עשר?',3,'8','9','12','10'),
      question('ph6','באיזו מדינה נולד משחק הקריקט המודרני?',1,'הודו','אנגליה','אוסטרליה','פקיסטן'),
      question('ph7','כמה סיבובים לכל היותר יש בקרב אגרוף אליפות מקצועני?',0,'12','10','15','20'),
      question('ph8','מהו הקוטר הפנימי של חישוק כדורסל, בקירוב?',2,'35 ס״מ','40 ס״מ','45 ס״מ','55 ס״מ'),
    ],
  },
}

const shuffled = (items, rng) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const mixAnswers = (item, rng) => {
  const answers = shuffled(item.options.map((text, index) => ({ text, correct: index === item.correct })), rng)
  return { ...item, options: answers.map(answer => answer.text), correct: answers.findIndex(answer => answer.correct) }
}

// Holiday packs live in their own files, each with its own bank and source.
const HOLIDAY_PACKS = {
  hanukkah: { bank: HANUKKAH_LIVE_QUIZ_BANK, source: HANUKKAH_SOURCE },
  'tu-bishvat': { bank: TU_BISHVAT_LIVE_QUIZ_BANK, source: TU_BISHVAT_SOURCE },
  purim: { bank: PURIM_LIVE_QUIZ_BANK, source: PURIM_SOURCE },
}

const RIDDLES_SOURCE = { label: 'החידה היומית של עוגה בוגה', url: 'https://ugabuga.co.il/riddles/daily' }
const playableTopics = () => LIVE_QUIZ_TOPICS.filter(item => item.id !== 'mixed')
const rawPool = (topic, difficulty) => topic.id === 'riddles'
  ? DAILY_RIDDLE_LIVE_QUESTIONS.map(item => ({ ...item, verified: true, source: RIDDLES_SOURCE, packTopicId: topic.id, packDifficultyId: difficulty.id }))
  : [
  ...(BANK[topic.id]?.[difficulty.id] || []),
  ...(EXTRA_LIVE_QUIZ_BANK[topic.id]?.[difficulty.id] || []),
  ...(topic.id === 'math' ? GENERATED_MATH_QUIZ_BANK[difficulty.id] : []),
  ...(HOLIDAY_PACKS[topic.id]?.bank[difficulty.id] || []),
].map(item => ({ ...item, verified: true, source: HOLIDAY_PACKS[topic.id]?.source || LIVE_QUIZ_SOURCE_BY_TOPIC[topic.id], packTopicId: topic.id, packDifficultyId: difficulty.id }))

const spreadTopics = (items, rng) => {
  const buckets = shuffled(playableTopics().filter(topic => topic.id !== 'riddles'), rng).map(topic => shuffled(items.filter(item => item.packTopicId === topic.id), rng))
  const result = []
  while (buckets.some(bucket => bucket.length)) for (const bucket of buckets) if (bucket.length) result.push(bucket.shift())
  return result
}

const trueFalse = item => {
  const truth = [...item.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 0
  const claimIndex = truth ? item.correct : (item.correct + 1) % item.options.length
  return {
    ...item,
    id: `${item.id}-tf`,
    q: `נכון או לא נכון: התשובה לשאלה "${item.q}" היא "${item.options[claimIndex]}".`,
    options: ['נכון', 'לא נכון'],
    correct: truth ? 0 : 1,
  }
}

export function buildLiveQuiz(topicId, difficultyId, count = 6, previousHistory = [], rng = Math.random, modeId = 'regular') {
  const topic = LIVE_QUIZ_TOPICS.find(item => item.id === topicId) || LIVE_QUIZ_TOPICS.find(item => item.id === 'general')
  const difficulty = LIVE_QUIZ_DIFFICULTIES.find(item => item.id === difficultyId) || LIVE_QUIZ_DIFFICULTIES[1]
  const mode = LIVE_QUIZ_MODES.find(item => item.id === modeId) || LIVE_QUIZ_MODES[0]
  const pool = topic.id === 'mixed'
    ? liveTopicsNow().filter(item => !['riddles', 'mixed'].includes(item.id)).flatMap(item => rawPool(item, difficulty))
    : rawPool(topic, difficulty)
  const size = Math.max(3, Math.min(Number(count) || 6, pool.length))
  const valid = new Set(pool.map(item => item.id))
  const prior = Array.isArray(previousHistory)
    ? previousHistory
    : String(previousHistory || '').split('.').filter(Boolean)
  let seen = new Set(prior.filter(id => valid.has(id)))
  const order = items => topic.id === 'mixed' ? spreadTopics(items, rng) : shuffled(items, rng)
  let available = order(pool.filter(item => !seen.has(item.id)))
  let picked = available.slice(0, size)

  // If this game crosses the end of a full cycle, finish the unseen questions first and only
  // then begin a new cycle. Items already selected for this game are excluded from the refill,
  // so a question can never appear twice in one game or repeat before the pool is exhausted.
  if (picked.length < size) {
    const selected = new Set(picked.map(item => item.id))
    const refill = order(pool.filter(item => !selected.has(item.id))).slice(0, size - picked.length)
    picked = [...picked, ...refill]
    seen = new Set(picked.map(item => item.id))
  } else {
    picked.forEach(item => seen.add(item.id))
  }
  const signature = picked.map(item => item.id).join('.')
  const modeTitle = mode.id === 'regular' ? '' : ` · ${mode.label}`
  return {
    title: `${topic.label} · ${difficulty.label}${modeTitle}`,
    topic,
    difficulty,
    mode,
    signature,
    history: [...seen],
    poolSize: pool.length,
    questions: shuffled(picked, rng).map((item, index) => {
      const mixed = mixAnswers(item, rng)
      return mode.id === 'truefalse' || (mode.id === 'blend' && index % 2 === 1) ? trueFalse(mixed) : mixed
    }),
  }
}

export function detectLiveQuizPack(questions = [], title = '') {
  const ids = new Set(questions.map(item => item?.id?.replace(/-tf$/, '')).filter(Boolean))
  const texts = new Set(questions.map(item => item?.q).filter(Boolean))
  if (!ids.size) return null
  const matches = []
  for (const topic of playableTopics()) for (const difficulty of LIVE_QUIZ_DIFFICULTIES) {
    const pool = rawPool(topic, difficulty)
    const questionIds = pool.filter(item => ids.has(item.id) || texts.has(item.q)).map(item => item.id)
    if (questionIds.length) matches.push({ topicId: topic.id, difficultyId: difficulty.id, matches: questionIds.length, questionIds })
  }
  const byDifficulty = LIVE_QUIZ_DIFFICULTIES.map(difficulty => ({
    difficultyId: difficulty.id,
    packs: matches.filter(item => item.difficultyId === difficulty.id),
  })).map(item => ({ ...item, total: item.packs.reduce((sum, pack) => sum + pack.matches, 0) })).sort((a, b) => b.total - a.total)[0]
  if (byDifficulty?.packs.length > 1) return { topicId: 'mixed', difficultyId: byDifficulty.difficultyId, matches: byDifficulty.total, questionIds: byDifficulty.packs.flatMap(item => item.questionIds) }
  const best = matches.sort((a, b) => b.matches - a.matches)[0]
  if (best?.matches) return best
  const topic = LIVE_QUIZ_TOPICS.find(item => String(title).includes(item.label))
  const difficulty = LIVE_QUIZ_DIFFICULTIES.find(item => String(title).includes(item.label))
  return topic && difficulty ? { topicId: topic.id, difficultyId: difficulty.id, matches: 0, questionIds: [] } : null
}

export function detectLiveQuizMode(questions = []) {
  const trueFalseCount = questions.filter(item => item?.options?.length === 2 && item.options[0] === 'נכון' && item.options[1] === 'לא נכון').length
  if (trueFalseCount === questions.length && questions.length) return 'truefalse'
  if (trueFalseCount) return 'blend'
  return 'regular'
}

let cachedBankStats
export const getLiveQuizBankStats = () => {
  if (cachedBankStats) return cachedBankStats
  // the riddles pool is the same at every level: count it once
  const all = playableTopics().flatMap(topic => LIVE_QUIZ_DIFFICULTIES.filter(difficulty => topic.id !== 'riddles' || difficulty.id === 'hard').flatMap(difficulty => rawPool(topic, difficulty)))
  const byTopic = Object.fromEntries(playableTopics().map(topic => [topic.id, all.filter(item => item.packTopicId === topic.id).length]))
  cachedBankStats = { total: all.length, unique: new Set(all.map(item => item.id)).size, byTopic }
  return cachedBankStats
}
