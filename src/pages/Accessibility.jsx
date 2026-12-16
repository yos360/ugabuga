import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'

// Accessibility statement (Israeli Equal Rights for Persons with Disabilities regulations, IS 5568), 16.12.2026.
export default function Accessibility() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 buga-fade-in">
      <SEO title="הצהרת נגישות" description="הצהרת הנגישות של אתר עוגה בוגה: מה הותאם, מגבלות ידועות, ופרטי רכז הנגישות לפניות." />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הצהרת נגישות' }]} />
      <h1 className="text-4xl mb-6">הצהרת נגישות</h1>
      <div className="space-y-4 font-hand text-lg leading-relaxed">
        <p>עודכן: 16 בדצמבר 2026</p>
        <p>עוגה בוגה (ugabuga.co.il) הוא אתר חינמי לילדים, להורים ולמורים. חשוב לנו שכל אחד ואחת יוכלו להשתמש בו, כולל אנשים עם מוגבלות. אנחנו פועלים להתאים את האתר לתקן הישראלי ת"י 5568, המבוסס על הנחיות WCAG 2.0 ברמה AA.</p>
        <h2 className="text-2xl mt-6">מה עשינו באתר</h2>
        <ul className="list-disc pr-6 space-y-1">
          <li>האתר בנוי בעברית מימין לשמאל, עם הגדרת שפה וכיוון לכל עמוד.</li>
          <li>ברוב האתר אפשר לנווט במקלדת, ומסומן בבירור איפה נמצאים.</li>
          <li>לרוב התמונות יש טקסט חלופי, ולכפתורים ולשדות יש תוויות לקוראי מסך.</li>
          <li>הטקסט מתאים את עצמו לגודל המסך, ואפשר להגדיל אותו בדפדפן בלי לאבד תוכן.</li>
          <li>מי שביקש במכשיר שלו פחות תנועה, יראה באתר פחות אנימציות.</li>
          <li>האתר עובד בטלפון, בטאבלט ובמחשב, ובדפדפנים הנפוצים.</li>
        </ul>
        <h2 className="text-2xl mt-6">מגבלות ידועות</h2>
        <ul className="list-disc pr-6 space-y-1">
          <li>חלק מהמשחקים מבוססים על גרירה, ציור או תגובה מהירה, ולכן קשה לשחק בהם רק במקלדת או עם קורא מסך.</li>
          <li>חלק מדפי ההדפסה והצביעה הם תמונות, בלי תיאור מלא של כל פרט.</li>
          <li>סרטונים מאתרים חיצוניים (כמו YouTube) מוצגים כפי שהם, ולא לכולם יש כתוביות.</li>
        </ul>
        <p>האתר גדל כל הזמן, ואנחנו ממשיכים לשפר. אם נתקלתם בבעיה, נשמח לשמוע ולתקן.</p>
        <h2 className="text-2xl mt-6">רכז הנגישות</h2>
        <ul className="list-none space-y-1">
          <li>שם: יוסי צביגלסקי</li>
          <li>טלפון: <a href="tel:+972507772930" className="underline" dir="ltr">050-777-2930</a></li>
          <li>מייל: <a href="mailto:hellohugabuga@gmail.com" className="underline" dir="ltr">hellohugabuga@gmail.com</a></li>
        </ul>
        <p>כדי שנוכל לעזור מהר, ספרו לנו באיזה עמוד הייתה הבעיה, מה ניסיתם לעשות, ובאיזה מכשיר, דפדפן או טכנולוגיה מסייעת השתמשתם. נחזור אליכם תוך 3 ימי עבודה.</p>
        <p>הבדיקה האחרונה של האתר נעשתה ב-16 בדצמבר 2026.</p>
      </div>
    </div>
  )
}
