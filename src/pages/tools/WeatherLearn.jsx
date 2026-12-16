import { Link } from 'react-router-dom'

// The learning half of /weather (owner, 16.12.2026: "a real weather area — see the weather and learn facts"):
// a printable "what's hiding in our sky" cloud-types card set with our own drawings, short explainers on rain,
// lightning and winter, weather facts, and links to the full weather lessons.

const sky = (top, bottom) => <defs><linearGradient id={`g${top.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
const puff = (x, y, s, fill = '#fff', stroke = '#cbd5e1') => <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={stroke} strokeWidth="2">
  <circle cx="-22" cy="4" r="16" /><circle cx="0" cy="-8" r="22" /><circle cx="24" cy="2" r="17" /><rect x="-38" y="4" width="78" height="16" rx="8" stroke="none" />
</g>
const ART = {
  cirrus: <svg viewBox="0 0 120 120" aria-hidden="true">{sky('#7dd3fc', '#e0f2fe')}<rect width="120" height="120" fill="url(#g7dd3fc)" />
    {[[20, 30], [40, 55], [15, 80], [55, 95]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q25 -18 55 -10 q-22 2 -40 14`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />)}</svg>,
  cumulus: <svg viewBox="0 0 120 120" aria-hidden="true">{sky('#38bdf8', '#e0f2fe')}<rect width="120" height="120" fill="url(#g38bdf8)" />{puff(40, 45, .8)}{puff(82, 78, .7)}{puff(30, 92, .5)}</svg>,
  stratus: <svg viewBox="0 0 120 120" aria-hidden="true">{sky('#cbd5e1', '#e2e8f0')}<rect width="120" height="120" fill="url(#gcbd5e1)" />
    {[30, 52, 74].map((y, i) => <rect key={i} x="-5" y={y} width="130" height="16" rx="8" fill={['#f1f5f9', '#e2e8f0', '#f8fafc'][i]} />)}</svg>,
  rain: <svg viewBox="0 0 120 120" aria-hidden="true">{sky('#64748b', '#cbd5e1')}<rect width="120" height="120" fill="url(#g64748b)" />{puff(60, 38, 1.1, '#94a3b8', '#64748b')}
    {[30, 45, 60, 75, 90].map((x, i) => <line key={i} x1={x} y1={64 + (i % 2) * 6} x2={x - 6} y2={92 + (i % 2) * 6} stroke="#1e40af" strokeWidth="3" strokeLinecap="round" />)}</svg>,
  storm: <svg viewBox="0 0 120 120" aria-hidden="true">{sky('#334155', '#94a3b8')}<rect width="120" height="120" fill="url(#g334155)" />
    <path d="M25 70 Q30 20 60 14 Q90 20 95 70 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2" /><rect x="15" y="62" width="90" height="12" rx="6" fill="#64748b" />
    <path d="M62 74 L52 92 H62 L55 110 L74 86 H63 L70 74 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.5" /></svg>,
}

const CLOUDS = [
  { k: 'cirrus', name: 'ענני נוצה', sci: 'צירוס', text: 'עננים לבנים, דקים ועדינים, גבוה מאוד בשמיים. הם עשויים מגבישי קרח ונראים כמו נוצות או שערות.' },
  { k: 'cumulus', name: 'ענני כבשה', sci: 'קומולוס', text: 'עננים לבנים ותפוחים עם שוליים חדים, כמו צמר גפן. מופיעים ביום נעים ובדרך כלל לא מורידים גשם.' },
  { k: 'stratus', name: 'ענני שכבה', sci: 'סטרטוס', text: 'שכבה אפורה ואחידה שמכסה את כל השמיים כמו שמיכה. לפעמים יורד מהם טפטוף קל.' },
  { k: 'rain', name: 'ענני גשם', sci: 'נימבוסטרטוס', text: 'עננים אפורים כהים ועבים שמסתירים את השמש. מהם יורד גשם רציף, לפעמים במשך שעות.' },
  { k: 'storm', name: 'ענני סערה', sci: 'קומולונימבוס', text: 'עננים ענקיים שמתנשאים לגובה רב, כמו מגדל. הם מביאים גשם חזק, ברקים, רעמים ולפעמים ברד.' },
]

const RAIN_STEPS = [
  ['☀️', 'השמש מחממת', 'השמש מחממת ים, אגמים ושלוליות, והמים מתאדים ועולים לאוויר כאדים שאי אפשר לראות.'],
  ['⬆️', 'האדים עולים ומתקררים', 'ככל שעולים למעלה האוויר קר יותר, והאדים מתקררים.'],
  ['☁️', 'נוצר ענן', 'האדים מתעבים לטיפות זעירות סביב גרגרי אבק קטנטנים. מיליארדי טיפות כאלה יחד הן ענן.'],
  ['💧', 'הטיפות גדלות', 'הטיפות מתנגשות ומתחברות, עד שהן כבדות מכדי לרחף.'],
  ['🌧️', 'יורד גשם', 'הטיפות הכבדות נופלות. המים זורמים לנחלים, לים ולמי התהום, והמסע מתחיל מחדש.'],
]

const FACTS = [
  'ברק מחמם את האוויר סביבו לטמפרטורה גבוהה פי חמישה בערך מפני השמש.',
  'אור הברק מגיע אלינו כמעט מיד, אבל הקול של הרעם עובר רק כקילומטר בכל 3 שניות.',
  'ענן קטן ותפוח יכול לשקול מאות טונות, ובכל זאת הוא מרחף, כי הטיפות שלו זעירות.',
  'לפתית שלג טיפוסי יש שש זרועות.',
  'בישראל יורד כמעט כל הגשם בחורף, בין אוקטובר לאפריל, ובקיץ כמעט אין גשם בכלל.',
  'קשת בענן נראית רק כשהשמש מאחורינו והגשם לפנינו.',
  'הגשם הראשון של השנה נקרא "יורה", והאחרון נקרא "מלקוש".',
  'ענני סערה יכולים להתנשא לגובה של יותר מ־10 קילומטרים, גבוה יותר מהאוורסט.',
]

const LESSONS = [
  ['/learn/weather/rain-snow-and-hail', '🌧️', 'גשם, שלג וברד'],
  ['/learn/weather/thunderstorms-and-lightning', '⚡', 'ברקים ורעמים'],
  ['/learn/earth-science/cloud-types', '☁️', 'סוגי עננים — השיעור המלא'],
  ['/learn/weather/seasons-in-israel', '🍂', 'עונות השנה בישראל'],
  ['/learn/weather/wind', '🌬️', 'רוח: איך היא נוצרת'],
  ['/learn/weather/weather-forecast', '📡', 'איך עושים תחזית'],
  ['/learn/weather/home-weather-station', '🧪', 'תחנת מזג אוויר בבית'],
  ['/learn/weather', '🌦️', 'כל השיעורים על מזג אוויר'],
  ['/winter', '❄️', 'משחקים ופעילויות לחורף'],
]

const card = 'rounded-2xl border-2 border-[var(--border)] bg-white p-4'

export default function WeatherLearn() {
  return <section className="mt-12" dir="rtl" aria-labelledby="wl-title">
    <h2 id="wl-title" className="text-center text-3xl font-black">🌦️ אזור מזג האוויר: לומדים על השמיים</h2>

    <div id="cloud-types" className="wl-print mt-6 rounded-3xl bg-gradient-to-b from-sky-100 to-white p-4">
      <h3 className="text-center text-2xl font-black">☁️ מה מסתתר בשמיים שלנו? סוגי העננים</h3>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CLOUDS.map(c => <li key={c.k} className={card + ' text-center'}>
          <div className="mx-auto w-full max-w-[150px] overflow-hidden rounded-xl">{ART[c.k]}</div>
          <p className="mt-2 text-xl font-black">{c.name}</p>
          <p className="text-sm text-[var(--muted-foreground)]">{c.sci}</p>
          <p className="mt-1 text-sm leading-snug">{c.text}</p>
        </li>)}
      </ul>
      <p className="mt-3 text-center font-bold">הסתכלתם היום לשמיים? איזה ענן ראיתם?</p>
      <p className="no-print mt-3 text-center"><button type="button" onClick={() => { document.body.classList.add('wl-printing'); const done = () => { document.body.classList.remove('wl-printing'); window.removeEventListener('afterprint', done) }; window.addEventListener('afterprint', done); window.print() }} className="min-h-[44px] rounded-xl bg-[var(--ink)] px-5 font-bold text-white">🖨️ הדפסת דף סוגי העננים</button></p>
    </div>

    <div className="no-print mt-8 grid gap-4 md:grid-cols-2">
      <div className={card}>
        <h3 className="text-xl font-black">🌧️ איך יורד גשם?</h3>
        <ol className="mt-2 space-y-2">{RAIN_STEPS.map(([e, t, d], i) => <li key={i}><b>{i + 1}. {e} {t}:</b> {d}</li>)}</ol>
      </div>
      <div className={card}>
        <h3 className="text-xl font-black">⚡ ברקים ורעמים</h3>
        <p className="mt-2">בתוך ענן סערה טיפות וגבישי קרח מתנגשים ומתחככים, ונוצר חשמל סטטי, כמו כשמשפשפים בלון בשיער, רק הרבה יותר חזק. כשהמטען גדול מדי, הוא קופץ בניצוץ ענק: זה הברק.</p>
        <p className="mt-2">הברק מחמם את האוויר בבת אחת, האוויר מתרחב בפיצוץ, וזה הרעם. <b>טריק:</b> כשרואים ברק, סופרים שניות עד הרעם ומחלקים ב־3. יצא 6 שניות? הסערה רחוקה כ־2 קילומטרים.</p>
        <p className="mt-2"><b>שומרים על עצמנו:</b> כששומעים רעם נכנסים לבית או לרכב, לא עומדים מתחת לעץ בודד ויוצאים מהמים.</p>
      </div>
      <div className={card}>
        <h3 className="text-xl font-black">❄️ החורף בישראל</h3>
        <p className="mt-2">החורף אצלנו קצר וגשום. הגשם מגיע בעיקר בשקעים מהים התיכון: האוויר הלח עולה, מתקרר ויוצר עננים. בצפון ובהרים יורד הכי הרבה גשם, ובאילת כמעט לא.</p>
        <p className="mt-2">כמעט בכל חורף יורד שלג בחרמון, ולפעמים גם בגולן, בגליל ובירושלים. בימים קרים חשוב להתלבש בשכבות, כי האוויר שבין השכבות שומר על החום.</p>
      </div>
      <div className={card}>
        <h3 className="text-xl font-black">🤓 הידעתם?</h3>
        <ul className="mt-2 list-disc space-y-1 pr-5">{FACTS.map(f => <li key={f}>{f}</li>)}</ul>
      </div>
    </div>

    <div className="no-print mt-8">
      <h3 className="text-center text-xl font-black">📚 רוצים ללמוד עוד? שיעורים עם חידון</h3>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">{LESSONS.map(([to, e, t]) => <li key={to}><Link to={to} className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-white px-4 font-bold">{e} {t}</Link></li>)}</ul>
    </div>
    <style>{`@media print { body.wl-printing * { visibility: hidden !important } body.wl-printing .wl-print, body.wl-printing .wl-print * { visibility: visible !important } body.wl-printing .wl-print { position: absolute; inset: 0 auto auto 0; width: 100% } body.wl-printing .wl-print .no-print { display: none !important } }`}</style>
  </section>
}
