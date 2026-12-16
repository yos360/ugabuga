import tractorBank from './data/il-tractor.json';
import motoBank from './data/il-moto-a2-a1.json';
import c1Bank from './data/il-c1.json';
import heavyBank from './data/il-heavy-c.json';
import ceBank from './data/il-ce-pro.json';
import busBank from './data/il-d-pro.json';
import { MOTO_KEY, MOTO_TOPICS, MOTO_URL } from './moto-practice.mjs';

export const C1_KEY = 'ugabuga.teoria-il.c1.v1';

export const C_KEY = 'ugabuga.teoria-il.c.v1';
export const CE_KEY = 'ugabuga.teoria-il.ce.v1';
const sharedHeavy = heavyBank.filter(q => q.topic === 'hours' || q.topic === 'tachograph');
export const D_KEY = 'ugabuga.teoria-il.d.v1';
export const D1_KEY = 'ugabuga.teoria-il.d1.v1';
const busLabels = { licensing: 'רישוי והכשרה', 'bus-driving': 'נהיגה באוטובוס', students: 'הסעות תלמידים', access: 'נסיעה נגישה', line: 'קו שירות', shift: 'נהלים לפני יציאה', taxi: 'מונית ושירות' };
const busProfile = {
  labels: busLabels, officialHeading: 'התרגול ומסלול הרישוי',
  officialBlurb: 'תרגול משלים מקורי, לא מאגר ממשלתי ולא סימולציה של מבחן הרישוי. לימודי הנהיגה ברכב ציבורי כוללים הכשרה מקצועית ובחינות, ובנפרד מבחן תאוריה במרכז מורשה. לא אומת פורמט של מבחן עיוני נפרד לכל אחת מהדרגות.',
  eligibility: 'יש לבדוק זכאות ותנאים לרכב ולסוג השירות מול משרד התחבורה. דגשים לקו מסוים או נוהל לדוגמה אינם חלים בהכרח על כל נסיעה.',
  url: 'https://www.gov.il/he/service/training_of_professional_drivers', authority: 'מסלול רישוי מקצועי באתר משרד התחבורה',
};

export const supplemental = {
  tractor: {
    bank: tractorBank, storageKey: 'ugabuga.teoria-il.tractor.v1', name: 'תרגול לנהיגה בטרקטור', code: '1',
    labels: { licensing: 'רישוי והכשרה', road: 'נהיגה וגרירה', safety: 'בטיחות בעבודה' },
    introduction: 'תרגול ראשוני בדרגה 1 עם שאלות מקוריות על רישוי, גרירה ובטיחות בטרקטור.',
    officialHeading: 'מה צריך לדעת לפני המבחן?',
    officialBlurb: 'זהו תרגול משלים, לא מבחן רשמי או סימולציה של מבחן שלם. מספר השאלות, ציון המעבר וזמן הבחינה לדרגה 1 לא אומתו בנפרד.',
    eligibility: 'לפי משרד התחבורה, אפשר להתחיל ללמוד בגיל 15, להיבחן בעיוני בגיל 15 וחצי, ולהיבחן במעשי מגיל 16, בכפוף לשאר דרישות הרישוי.',
    url: 'https://www.gov.il/he/pages/driving_licence_categories?chapterIndex=5', authority: 'דרגה 1 באתר משרד התחבורה',
  },
  moto: {
    bank: motoBank, storageKey: MOTO_KEY, labels: MOTO_TOPICS, name: 'תאוריה לאופנוע', code: 'A2 / A1',
    introduction: 'מתרגלים תרחישי רכיבה, זיהוי סיכונים ודיני תעבורה לרוכבים.',
    officialHeading: 'מה קורה במבחן הרשמי?',
    officialBlurb: 'למי שנדרש להיבחן, הרלב״ד מציינת 30 שאלות, 26 תשובות נכונות למעבר ו־40 דקות. התרגול כאן הוא השלמה לרכיבה בלבד ואינו סימולציה מלאה או הבטחה לתמהיל הבחינה.',
    eligibility: 'בעלי רישיון B או מי שכבר עברו תאוריה רלוונטית עשויים להיות פטורים ממבחן נוסף. כדאי לבדוק זכאות מול רשות הרישוי. תרגול זה לא מציג מבחן עיוני נפרד לדרגה A.',
    url: MOTO_URL, authority: 'מידע רשמי של הרלב״ד',
  },
  c1: {
    bank: c1Bank, storageKey: C1_KEY, name: 'תאוריה למשאית קלה', code: 'C1',
    labels: { licensing: 'סיווג רכב ורישוי', load: 'משקל ואבטחת מטען', spacing: 'מרחק, ראות וזמן תגובה', control: 'שליטה, בלימה ובטיחות הרכב' },
    introduction: 'מתרגלים סיווג רכב, חלוקת משקל, ריתום מטען ונהיגה בטוחה במשאית קלה.',
    officialHeading: 'מה כולל התרגול?',
    officialBlurb: 'זהו תרגול משלים מקורי, לא מאגר ממשלתי ולא סימולציית מבחן. לא אומתו בנפרד משך המבחן לדרגה זו, מספר השאלות, ציון המעבר או תמהיל הנושאים, ולכן הם אינם מוצגים כאן.',
    eligibility: 'התרגול אינו אישור לנהוג ברכב מסוים או לגרור מטען; לתנאי הרישוי יש לבדוק מול משרד התחבורה.',
    url: 'https://www.gov.il/he/pages/driving_licence_categories?chapterIndex=6',
    authority: 'דרגות רישיון באתר משרד התחבורה',
  },
  c: {
    bank: heavyBank, storageKey: C_KEY, name: 'תרגול למשאית כבדה', code: 'C',
    labels: { licensing: 'רישוי והכשרה מקצועית', hours: 'שעות עבודה', tachograph: 'טכוגרף', load: 'משקל ואבטחת מטען', control: 'נהיגה ותחזוקה' },
    introduction: 'מתרגלים נהיגה במשאית כבדה, חלוקת עומסים, בטיחות מטענים ושימוש בטכוגרף.',
    officialHeading: 'התרגול ומסלול הרישוי',
    officialBlurb: 'זהו תרגול משלים מקורי, לא מאגר ממשלתי ולא סימולציה של מבחן הרישוי. במסלול המקצועי יש הכשרה במכללה ובחינות גמר, ובנפרד מבחן תאוריה במרכז מורשה. לא אימתנו פורמט של מבחן רישוי לדרגה C.',
    eligibility: 'תרגול כאן אינו מחליף את ההכשרה, הבחינות או בדיקת הזכאות במשרד התחבורה.',
    url: 'https://www.gov.il/he/service/training_of_professional_drivers', authority: 'מסלול רישוי מקצועי באתר משרד התחבורה',
  },
  ce: {
    bank: [...ceBank, ...sharedHeavy], storageKey: CE_KEY, name: 'תרגול לגורר־תומך', code: 'C+E',
    labels: { licensing: 'רישוי והכשרה', 'combination-legal': 'שילוב רכב וגרור', 'loads-and-containers': 'מטענים ומכולות', 'coupling-general': 'צימוד וניתוק', 'walkaround-general': 'בדיקה לפני יציאה', 'road-rules': 'כללי דרך', 'blind-zones': 'שטחים מתים', 'braking-general': 'בלימה ורווח', 'off-tracking-general': 'מסלול הנתמך בפנייה', hours: 'שעות עבודה', tachograph: 'טכוגרף' },
    introduction: 'מתרגלים צימוד, נסיעה עם גרור או נתמך, אבטחת מטען ובדיקות לפני יציאה.',
    officialHeading: 'מה כולל התרגול?',
    officialBlurb: 'תרגול משלים מקורי, לא מבחן רישוי. לא אומת פורמט עיוני נפרד לדרגת C+E. תרגול השימוש בטכוגרף ושעות העבודה כולל שאלות משותפות עם מסלול C, עם התקדמות נפרדת.',
    eligibility: 'התרגול לא מחליף הוראות יצרן, הכשרה מעשית או אישור לשילוב כלי רכב. המלצת בטיחות אינה דרישה משפטית.',
    url: 'https://www.gov.il/he/service/training_of_professional_drivers', authority: 'מסלול רישוי מקצועי באתר משרד התחבורה',
  },
  d: {
    ...busProfile, bank: busBank.filter(q => q.licenceScope !== 'd1'), storageKey: D_KEY, name: 'תרגול לאוטובוס', code: 'D',
    introduction: 'מתרגלים נהיגה באוטובוס, עצירות בתחנות, שירות נגיש, הסעת תלמידים ונהלי משמרת.',
  },
  d1: {
    ...busProfile, bank: busBank.filter(q => q.licenceScope !== 'd'), storageKey: D1_KEY, name: 'תרגול למונית ולאוטובוס זעיר', code: 'D1',
    introduction: 'מתרגלים תרחישי מונית, רכב סיור ואוטובוס זעיר, והנחיות רלוונטיות להסעת תלמידים.',
  },
};
