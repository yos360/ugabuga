import SEO from '../components/ui/SEO'
import AtHomeZone from '../components/home/AtHomeZone'

// "בוגה לעזרת חבר" (owner, 2.1.2027; data/atHome.js). While AT_HOME_ON is true this is the site's front page (`/`), and the
// same page answers at /at-home; both name `/` as the one address for search engines. Nothing is sold here and nothing pops up.
export default function AtHome() {
  return <>
    <SEO counterpartPath="/en" path="/" title="עוגה בוגה — משחקים, דפי פעילות ולמידה לילדים בחינם" description="בזמן שאתם בבית עם הילדים: משחקים שנפתחים בטלפון בלי פרסומות, דפי צביעה ולוח שגרה להדפסה, סיפורים לפני השינה, חידה חדשה כל יום, וכלים למורות שמלמדות מהבית. הכול בחינם ובלי הרשמה." />
    <AtHomeZone />
  </>
}
