import SEO from '../../components/ui/SEO'
import HanukkahShell from '../../components/hanukkah/HanukkahShell'
import HanukkahGradeChooser from '../../components/hanukkah/HanukkahGradeChooser'

// /holidays/hanukkah/grade (no grade): old links and shared URLs land here instead of a 404.
export default function HanukkahGradeIndex() {
  return <HanukkahShell crumb="חנוכה לפי כיתה">
    <SEO title="חנוכה לפי כיתה — דפי עבודה, חוברות ופעילויות להדפסה" description="בוחרים כיתה ומקבלים דפי עבודה, חוברת PDF עם תשובות, תפזורת ויצירה לחנוכה, בשפה ובקושי שמתאימים לגיל." path="/holidays/hanukkah/grade" />
    <h1 className="mb-4 text-3xl font-bold sm:text-4xl">🕎 חנוכה לפי כיתה</h1>
    <HanukkahGradeChooser />
  </HanukkahShell>
}
