import { Link, useLocation } from 'react-router-dom'

// The teachers' timetable planner (/planner): enter your weekly timetable once and every period gets the
// next lesson by the Ministry of Education curriculum, with a short lesson plan and a worksheet.
export default function PlannerBanner({ className = '' }) {
  const { pathname } = useLocation()
  return <section className={`no-print rounded-[28px] border-2 border-violet-300 bg-gradient-to-l from-violet-50 to-amber-50 p-5 ${className}`} dir="rtl" aria-label="מערכת השעות למורים">
    <div className="flex flex-wrap items-start gap-4">
      <span className="text-5xl" aria-hidden="true">🗓️</span>
      <div className="min-w-[240px] flex-1">
        <p className="text-sm font-black text-violet-700">למורים ולהורים · בחינם · <span className="rounded-full bg-amber-300 px-2 text-[var(--ink)]">בטא</span></p>
        <h2 className="text-2xl font-black">מערכת השעות המתעדכנת — כל שיעור מוכן</h2>
        <p className="mt-1">בוחרים מקצוע וכיתה ומקבלים את השיעור של היום: מערך שיעור קצר ודף עבודה להדפסה, לפי תוכנית הלימודים של משרד החינוך. החגים והחופשות כבר בפנים, ולא צריך להירשם.</p>
        <p className="mt-1 text-sm font-bold">15 מקצועות לכיתות א׳–ט׳: מתמטיקה, לשון, אנגלית, תנ״ך, מדעים, מולדת, היסטוריה ועוד.</p>
      </div>
      {pathname !== '/planner' && <Link to="/planner" className="min-h-[52px] self-center rounded-2xl bg-violet-600 px-6 py-3 text-lg font-black text-white shadow-[0_4px_0_#5b21b6] hover:bg-violet-700">לשיעור של היום ←</Link>}
    </div>
  </section>
}
