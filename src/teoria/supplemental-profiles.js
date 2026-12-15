import motoBank from './data/il-moto-a2-a1.json';
import c1Bank from './data/il-c1.json';
import { MOTO_KEY, MOTO_TOPICS, MOTO_URL } from './moto-practice.mjs';

export const C1_KEY = 'ugabuga.teoria-il.c1.v1';

export const supplemental = {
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
};
