// Collage maker promotion (owner, 15.12.2026): big on the home page with glowing running lights around it,
// and a smaller version on pages about events where a photo collage fits (birthdays, bar/bat mitzvah, weddings,
// holidays, albums). Free push first; later the same slot can be sold. Clicks are logged as 'collage-promo-<place>'.
import { Link } from 'react-router-dom'
import { logSponsorClick } from '../../utils/liveActivity'
import './collage-spotlight.css'

export const COLLAGE_PROMO_PATHS = /^\/(?:birthday[a-z-]*|bar-mitzvah|bat-mitzvah|wedding[a-z-]*|party[a-z-]*|greeting[a-z-]*|invitation[a-z-]*|holidays|tools\/album|album|anniversary|mothers-day|fathers-day|graduation|end-of-year|valentine|tu-beav)(?:\/|$)/

export default function CollageSpotlight({ compact = false, place = 'home' }) {
  const go = () => { try { logSponsorClick('collage-promo-' + place) } catch { /* ignore */ } }
  return <Link to="/tools/collage" onClick={go} className={'cs-wrap no-print' + (compact ? ' cs-compact' : '')} aria-label="קולאז׳ תמונות בצורת לב, מספר ושם — בחינם">
    <span className="cs-lights" aria-hidden="true" />
    <span className="cs-inner">
      <span className="cs-shapes" aria-hidden="true"><b>❤️</b><b>13</b><b>א</b></span>
      <span className="cs-copy">
        <b>{compact ? 'רוצים קולאז׳ מהתמונות של האירוע?' : '✨ חדש: קולאז׳ תמונות בצורת לב, מספר או שם'}</b>
        <small>{compact ? 'לב, מספר (13, 18, 50…), שם או אותיות — מוכן לשיתוף בדקה, בלי הרשמה' : 'מעלים תמונות ובוחרים צורה: לב, מספר ליום הולדת או לבר מצווה, שם, או תמונה בתוך מילה. מעצבים ומורידים לוואטסאפ בחינם. קובץ באיכות הדפסה ב־⭐ עוגה בוגה פרו'}</small>
      </span>
      <span className="cs-cta">ליצור קולאז׳ ←</span>
    </span>
  </Link>
}
