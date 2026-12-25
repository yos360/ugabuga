import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { suppliersDb, waLink, OWNER_WHATSAPP } from '../../utils/suppliersDb'

// One place for the supplier offer: free card + בוגה פרימיום (coming soon).
export const PREMIUM = { name: 'בוגה פרימיום', month: '50', soon: true }
export const PREMIUM_PITCH = 'בוגה פרימיום הוא לא עוד פרסום. זה עמוד מכירה מקצועי לספקים של ימי הולדת ואירועים לילדים: עמוד שאפשר לשלוח ללקוחות, לשים באינסטגרם או בוואטסאפ, ולהציג בו את העסק בצורה ברורה, יפה ומשכנעת.'

const FREE = ['כרטיס ספק באתר', 'שם העסק, תחום ואזור', 'תמונה ולוגו', 'תיאור קצר', 'פנייה ישירה בוואטסאפ', 'הופעה לפי קטגוריה ואזור']
const PREM = ['עמוד משלכם באתר, לשימוש גם מחוץ לבוגה: בביו באינסטגרם, בוואטסאפ ובכל מקום', 'דף נחיתה מרשים ומותאם אישית, שבונים בקלות', 'גלריות תמונות ולינקים לסרטונים', 'חבילות, שירותים ומחירים', 'קישורים להמלצות ולתיק עבודות', 'שאלות נפוצות ופרטי קשר', 'כל מה שיש במסלול הבסיסי']

export const premiumWa = (name, kind = 'want') => waLink(OWNER_WHATSAPP, kind === 'example'
  ? `היי! ${name ? `אני ${name}, ` : ''}אשמח לראות דוגמה לעמוד ${PREMIUM.name} 🙂`
  : `היי! ${name ? `אני ${name} מעוגה בוגה, ` : ''}אני רוצה עמוד ${PREMIUM.name} 🙂`)

export function useLaunchOffer() {
  const [offer, setOffer] = useState(undefined)
  useEffect(() => { let alive = true; suppliersDb.trialOffer().then(v => { if (alive) setOffer(v?.version === 'premium-trial-v2' && v.days === 30 && v.monthly_price_ils === '50.00' && v.basic_version === 'supplier-launch-v2' && v.basic_monthly_ils === '10.00' && v.basic_trial_days === 30 && v.basic_limit === 50 && v.billing === false ? v : null) }).catch(() => { if (alive) setOffer(null) }); return () => { alive = false } }, [])
  return offer
}
export function BasicPrice({offer,className=''}) {
  // Owner, 25.12.2026: a basic card is free for now. The paid terms show only once the database holds them.
  if(!offer) return <p className={className}><b className="text-4xl font-black">חינם</b> למצטרפים עכשיו</p>
  return <div className={className}><p><b className="text-4xl font-black">10 ₪</b> לחודש</p>{offer.basic_remaining>0?<><p className="mt-1 font-black text-emerald-800">חודש ראשון חינם ל־50 הספקים החדשים הראשונים</p><p className="mt-1 text-sm">נותרו {offer.basic_remaining} מתוך 50 מקומות. הזכאות נקבעת בעת שמירת הכרטיס.</p></>:<p className="mt-1 text-sm font-bold">מקומות הניסיון הבסיסי התמלאו.</p>}<p className="mt-1 text-sm text-slate-600">החודש החינמי הוא 30 יום מהאישור; אין חיוב אוטומטי. הטבות שכבר הובטחו נשמרות.</p></div>
}

export function PremiumPrice({ className = '', trialAvailable = false, trialUsed = false }) {
  if (trialAvailable) return <div className={className}>
    <p className="text-xl font-black text-emerald-800">{trialUsed ? 'הניסיון הסתיים' : 'חודש ניסיון חינם (30 יום)'}</p>
    <p className="mt-1 text-slate-800">מחיר רגיל להמשך: <bdi className="font-black">50 ₪</bdi> לחודש, בבחירה בלבד.</p>
    <p className="mt-1 text-sm text-slate-600">בלי כרטיס אשראי ובלי חיוב אוטומטי. בסיום הניסיון אפשר לבחור בסיסי ב־10 ₪ או פרימיום ב־50 ₪, בהתאם לזכאות הקיימת. אם לא בוחרים להמשיך, הדף לא יפורסם לאחר תום תקופת הגישה. הטבות שניתנו בעבר נשמרות.</p>
  </div>
  return <div className={className}><p className="text-xl font-black">נפתח בקרוב</p><p className="mt-1 text-sm text-slate-600">להרשמת התעניינות בלבד. אין חיוב או רכישה בשלב זה.</p></div>
}

const Tick = ({ children }) => <li className="flex gap-2"><span aria-hidden="true" className="font-black text-emerald-600">✓</span><span>{children}</span></li>

export function PlansCompare({ freeCta = true, name = '', offer = null }) {
  const trialAvailable = !!offer
  const [contentReady, setContentReady] = useState(false), [socialReady, setSocialReady] = useState(false)
  useEffect(() => { let alive = true; suppliersDb.contentOffer().then(v => { if (alive) setContentReady(v === true) }).catch(() => {}); suppliersDb.socialOffer().then(v => { if (alive) setSocialReady(v === true) }).catch(() => {}); return () => { alive = false } }, [])
  return <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
    <div className="wobbly flex flex-col border-2 border-[var(--border)] bg-white p-6 sketch-shadow">
      <p className="text-sm font-bold text-slate-500">מסלול בסיסי</p>
      <h3 className="mt-1 text-3xl font-black">כרטיס ספק</h3>
      <BasicPrice offer={offer} className="mt-2" />
      <ul className="mt-4 flex-1 space-y-1.5 text-[17px]">{FREE.map(t => <Tick key={t}>{t}</Tick>)}{socialReady && <Tick>אפשר לבקש פרסום היכרות באינסטגרם ובטיקטוק שלנו, באישור תוכן והסכמה</Tick>}</ul>
      {freeCta && <Link to="/suppliers/me" className="mt-5 rounded-2xl border-2 border-[var(--ink)] bg-white px-5 py-3 text-center text-lg font-bold">פתיחת כרטיס ספק ←</Link>}
    </div>
    <div className="wobbly relative flex flex-col border-2 border-[var(--border)] bg-[var(--postit)] p-6 sketch-shadow">
      {!trialAvailable && <span className="absolute left-4 top-4 -rotate-3 rounded-full bg-[var(--ink)] px-3 py-1 text-sm font-bold text-white">🚀 בקרוב</span>}
      <p className="text-sm font-bold text-violet-700">⭐ המסלול המקצועי</p>
      <h3 className="mt-1 text-3xl font-black">{PREMIUM.name}</h3>
      <PremiumPrice className="mt-2" trialAvailable={trialAvailable} />
      <ul className="mt-4 flex-1 space-y-1.5 text-[17px]">{PREM.map(t => <Tick key={t}>{t}</Tick>)}{contentReady && <Tick>פוסטים ועדכונים, תגובות וביקורות שעוברות בדיקה לפני הפרסום</Tick>}{trialAvailable && <Tick>עדיפות בהצגת הכרטיסים ואפשרות לעצב עמוד אישי</Tick>}{socialReady && <Tick>אפשר לבקש חשיפה חוזרת ברשתות, ללא הבטחת תוצאות</Tick>}</ul>
      <div className="mt-5 flex flex-wrap gap-2">
        {trialAvailable ? <Link to="/suppliers/me" className="flex-1 rounded-2xl bg-[var(--ink)] px-5 py-3 text-center text-lg font-bold text-white">פתיחת כרטיס וניסיון ←</Link> : <a href={premiumWa(name)} target="_blank" rel="noopener" className="flex-1 rounded-2xl bg-[var(--ink)] px-5 py-3 text-center text-lg font-bold text-white">אשמח לשמוע כשייפתח ←</a>}
        <a href={premiumWa(name, 'example')} target="_blank" rel="noopener" className="whitespace-nowrap rounded-2xl border-2 border-[var(--ink)] bg-white px-4 py-3 text-center font-bold">שלחו לי דוגמה</a>
      </div>
      {!trialAvailable && <p className="mt-2 text-sm text-slate-700">הפרימיום נפתח בקרוב. משאירים הודעה ונעדכן אתכם ראשונים.</p>}
    </div>
  </div>
}

const FAQ = [
  ['האם חייבים לשלם כדי להופיע בבוגה?', 'לא. פתיחת כרטיס ספק היום היא בחינם, בלי כרטיס אשראי ובלי חיוב אוטומטי. מי שמצטרף עכשיו נשאר עם כרטיס בסיסי בחינם.'],
  ['מה ההבדל בין כרטיס בסיסי לפרימיום?', 'הכרטיס הבסיסי נותן נוכחות באתר. בוגה פרימיום נותן עמוד ספק מקצועי ומעוצב, עם גלריה, חבילות, המלצות וקישור אישי שאפשר לשלוח ללקוחות.'],
  ['האם אתם מבטיחים פניות?', 'לא. בוגה לא מבטיחה כמות פניות. המטרה של פרימיום היא לתת לספק עמוד מכירה מקצועי ונראות טובה יותר.'],
  ['אפשר להתחיל בחינם ולשדרג אחר כך?', 'כן. פותחים כרטיס בחינם, וכשהפרימיום ייפתח אפשר לשדרג, רק אם בוחרים בזה.'],
  ['למי מתאים פרימיום?', 'לספקים שרוצים להיראות מקצועיים יותר, לשלוח ללקוחות עמוד מסודר עם תמונות, חבילות והמלצות, ולא להסתמך רק על וואטסאפ או אינסטגרם. במיוחד למי שאין לו אתר מסודר.'],
]

export function SupplierFAQ({offer=null}) {
  const faq = offer ? [['כמה עולה להופיע בבוגה?', 'בסיסי: 10 ₪ לחודש; ל־50 הספקים החדשים הראשונים 30 ימי ניסיון חינם מהאישור. פרימיום: 30 יום חינם ואז 50 ₪ לחודש. אין חיוב אוטומטי.'], ['מה קורה בסוף הניסיון?', 'אפשר לבחור מסלול המשך. בלי בחירה ותשלום שהוסדר, החשיפה הציבורית תיפסק כשמסתיימת הזכאות. הנתונים והסיכום נשארים באזור האישי. הטבות שהובטחו בעבר נשמרות.'], FAQ[1], FAQ[2], FAQ[4]] : FAQ
  return <div className="space-y-2">{faq.map(([q, a]) => <details key={q} className="rounded-2xl border-2 border-slate-200 bg-white p-4">
    <summary className="cursor-pointer text-lg font-bold">{q}</summary>
    <p className="mt-2 leading-relaxed text-slate-700">{a}</p>
  </details>)}</div>
}
