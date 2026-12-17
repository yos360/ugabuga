import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { PRO_ITEMS, PRO_PAGES, SITE_PAGES, FREE_PCT, PRO_PCT } from '../../data/pro'

// /pro: everything that costs money on UGABUGA, in one place (owner 16.12.2026).
export default function ProPage() {
  return <div dir="rtl" className="mx-auto max-w-4xl px-4 py-6">
    <SEO title="עוגה בוגה פרו: כל מה שבתשלום באתר" description={`עוגה בוגה בחינם: ${FREE_PCT}% מהאתר פתוח לכולם. עוגה בוגה פרו הוא כמה תוספות בתשלום חד־פעמי: ציון IQ מדויק, דוח אישיות מלא, קולאז׳ להדפסה, אישורי הגעה והרשמה בלי מגבלה, וקורס בניית אתר עם Claude.`} path="/pro" />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'עוגה בוגה פרו' }]} />
    <div className="rounded-3xl border-2 border-slate-800 bg-amber-50 p-6 text-center">
      <p className="inline-block rounded-full bg-amber-300 px-4 py-1 font-black">⭐ עוגה בוגה פרו</p>
      <h1 className="mt-2 text-4xl font-black">כמעט הכול בחינם. באמת.</h1>
      <p className="mt-3 text-xl"><b>{FREE_PCT}%</b> מעוגה בוגה פתוח לכולם, בלי הרשמה ובלי מנוי.</p>
      <p className="mt-1 text-slate-700">רק ב־{PRO_PAGES.length} עמודים מתוך {SITE_PAGES.toLocaleString('he-IL')} יש תוספת בתשלום, כלומר פחות מ־{PRO_PCT}% מהאתר. וגם בעמודים האלה, כל השאר נשאר בחינם.</p>
    </div>
    <h2 className="mt-8 text-2xl font-black">מה יש בעוגה בוגה פרו</h2>
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{PRO_ITEMS.map(x => <div key={x.id} className="flex flex-col rounded-2xl border-2 border-slate-800 bg-white p-4">
      <p className="text-4xl">{x.icon}</p>
      <h3 className="text-xl font-black">{x.name}</h3>
      <p className="mt-1 text-2xl font-black text-orange-600">₪{x.price}</p>
      {x.checkoutPending && <p className="mt-1 text-sm font-bold text-slate-700">רכישת הדוח עדיין לא פתוחה</p>}
      <p className="mt-2 text-sm"><b>בחינם:</b> {x.free}</p>
      <p className="mt-1 text-sm"><b>⭐ בפרו:</b> {x.paid}</p>
      <Link to={x.to} className="mt-auto pt-3"><span className="block rounded-xl border-2 border-slate-800 bg-orange-500 px-4 py-2 text-center font-black text-white">לעמוד ←</span></Link>
    </div>)}</div>
    <h2 className="mt-8 text-2xl font-black">איך זה עובד</h2>
    <ul className="mt-2 list-disc space-y-1 ps-6 text-lg">
      <li>תשלום חד־פעמי ומאובטח בכרטיס אשראי, Google Pay או Apple Pay, דרך טרנזילה.</li>
      <li>אין מנוי ואין חיוב חוזר.</li>
      <li>בתוספות הזמינות לרכישה, אחרי אישור התשלום נפתח קישור לתוספת.</li>
      <li>שאלה או בעיה? כתבו לנו: <a href="mailto:hellohugabuga@gmail.com" className="underline" dir="ltr">hellohugabuga@gmail.com</a></li>
    </ul>
  </div>
}
