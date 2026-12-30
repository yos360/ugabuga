import { useMemo, useState } from 'react'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { ONE_KEY, ONE_KEY_PATH, ONE_KEY_PICTURES, ONE_KEY_TAGS, oneKeyExercises } from '../../data/colorOneKey'
import { CbnSvg, CodePlay, Sheet } from './cbnShared'

// /printables/color-by-answer/one-key: ten sheets, addition and subtraction up to 10, one color key for all.

const N = ONE_KEY_PICTURES.length
const TITLE = 'צביעה לפי תרגילים: חיבור וחיסור עד 10'
const HOW = 'פותרים את התרגיל בכל משבצת, מוצאים את התשובה במקרא וצובעים בצבע שלה.'
const FOOT = 'מקרא אחד לכל הדפים'
const FAQ = [
  { q: 'המקרא באמת זהה בכל הדפים?', a: `כן. בכל ${N} הדפים מודפס אותו מקרא בדיוק, באותו סדר: ${ONE_KEY.map(k => `${k.answer} ${k.name}`).join(', ')}. בכל ציור משתמשים רק בחלק מהצבעים.` },
  { q: 'אילו תרגילים יש בדפים?', a: 'חיבור וחיסור מעורבבים, בתחום 10. התשובות הן מ־2 עד 10, ואין תרגילים עם אפס.' },
  { q: 'לאיזה גיל זה מתאים?', a: 'לכיתה א׳, לגן חובה שכבר מכיר חיבור וחיסור, ולחזרה בתחילת כיתה ב׳. הדפים הראשונים קטנים יותר, והאחרונים ארוכים יותר.' },
  { q: 'למה כדאי מקרא קבוע?', a: 'הילדים לומדים את המקרא פעם אחת, וכל תשומת הלב נשארת לתרגילים. בכיתה אפשר לתלות מקרא אחד גדול על הלוח, והוא מתאים לכולם גם כשכל ילד צובע ציור אחר.' },
  { q: 'מה עושים עם משבצות לבנות?', a: 'התשובה 2 היא לבן: פותרים את התרגיל ומשאירים את המשבצת לבנה. משבצת בלי תרגיל היא רקע, ואפשר לצבוע אותה איך שרוצים.' },
]

const textsOf = p => oneKeyExercises(p).map(row => row.map(ex => ex?.text))

function KeyPoster() {
  return <article className="buga-a4 cbn-sheet">
    <h2>המקרא שלנו</h2>
    <p className="art-caption">מקרא אחד לכל {N} דפי הצביעה. תולים על הלוח או מניחים באמצע השולחן.</p>
    <div className="print-art"><svg viewBox="0 0 200 222" role="img" aria-label={`המקרא: ${ONE_KEY.map(k => `${k.answer} ${k.name}`).join(', ')}`} fontFamily="Heebo, Arial, sans-serif">
      {ONE_KEY.map((k, i) => { const x = 136 - (i % 3) * 66, y = 4 + Math.floor(i / 3) * 74
        return <g key={k.num} textAnchor="middle">
          <rect x={x} y={y} width="60" height="68" rx="7" fill="#fff" stroke="#1d2233" strokeWidth="1" />
          <text x={x + 30} y={y + 27} fontSize="27" fontWeight="800" fill="#111">{k.answer}</text>
          <rect x={x + 10} y={y + 33} width="40" height="19" rx="4" fill={k.hex} stroke="#555" strokeWidth="0.7" />
          <text x={x + 30} y={y + 62} fontSize="8" fontWeight="700" fill="#111" direction="rtl">{k.name}</text>
        </g> })}
    </svg></div>
    <footer>עוגה בוגה · {FOOT} · ugabuga.co.il</footer>
  </article>
}

export default function ColorOneKey() {
  const [slug, setSlug] = useState(ONE_KEY_PICTURES[0].slug)
  const [printing, setPrinting] = useState(null)
  const [withSolution, setWithSolution] = useState(true)
  const p = ONE_KEY_PICTURES.find(x => x.slug === slug)
  const cells = useMemo(() => textsOf(p), [p])
  const sheets = list => [
    ...list.map(x => <Sheet key={x.slug} p={x} mode="code" title={TITLE} how={HOW} tags={ONE_KEY_TAGS} cells={textsOf(x)} footer={FOOT} />),
    ...(withSolution ? list.map(x => <Sheet key={`${x.slug}-sol`} p={x} mode="solution" footer={FOOT} />) : []),
  ]
  return <div className="mx-auto max-w-6xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="10 דפי צביעה לפי תרגילים: חיבור וחיסור עד 10, מקרא אחד לכולם" description={`${N} דפי צביעה עם תרגילי חיבור וחיסור עד 10, להדפסה בחינם. אותו מקרא צבעים בכל הדפים, עם מקרא גדול לתלייה בכיתה ודפי פתרון.`} path={ONE_KEY_PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'צביעה לפי תשובות', href: '/printables/color-by-answer' }, { label: 'מקרא אחד לכולם' }]} />
    <header className="text-center">
      <h1 className="text-3xl sm:text-5xl"><span aria-hidden="true">🖍️ </span>{N} דפי צביעה עם חיבור וחיסור עד 10</h1>
      <p className="mx-auto mt-2 max-w-2xl text-lg text-[var(--muted-foreground)]">אותו מקרא צבעים בכל הדפים. לומדים אותו פעם אחת, פותרים וצובעים.</p>
    </header>
    <div className="no-print mt-5 flex flex-wrap items-center justify-center gap-3">
      <button type="button" data-print-main onClick={() => setPrinting('all')} className="min-h-[52px] rounded-xl bg-red-600 px-5 py-3 text-lg font-bold text-white">🖨️ הדפסת כל {N} הדפים</button>
      <button type="button" onClick={() => setPrinting('key')} className="min-h-[52px] rounded-xl bg-violet-600 px-5 py-3 text-lg font-bold text-white">🎨 מקרא גדול לתלייה</button>
      <label className="flex min-h-[44px] items-center gap-2 font-bold"><input type="checkbox" checked={withSolution} onChange={e => setWithSolution(e.target.checked)} className="h-5 w-5" />להדפיס גם פתרונות</label>
    </div>

    <section className="no-print mt-8" aria-labelledby="ok-pics">
      <h2 id="ok-pics" className="mb-3 text-center text-2xl font-bold">בוחרים ציור</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ONE_KEY_PICTURES.map((x, i) => <button key={x.slug} type="button" aria-pressed={x.slug === slug} onClick={() => setSlug(x.slug)} className={`wobbly-md border-2 border-[var(--border)] p-2 font-bold ${x.slug === slug ? 'bg-[var(--yellow)]' : 'bg-[var(--card)]'}`}>
          <span className="cbn-thumb"><CbnSvg p={x} mode="solution" label={x.name} /></span>
          <span className="mt-1 block">{i + 1}. {x.name}</span>
        </button>)}
      </div>
    </section>

    <h2 className="no-print mt-8 text-center text-2xl font-bold">{p.emoji} {p.name}</h2>
    <p className="no-print mt-3 text-center"><button type="button" onClick={() => setPrinting('one')} className="min-h-[48px] rounded-xl border-2 border-[var(--border)] bg-[var(--card)] px-5 font-bold">🖨️ הדפסת הדף הזה בלבד</button></p>
    <CodePlay key={slug} p={p} cells={cells} tags={ONE_KEY_TAGS} tagName="תשובה" label={`${p.name}: צביעה לפי תרגילי חיבור וחיסור עד 10`} />

    {printing && <PrintPreview title={TITLE} onClose={() => setPrinting(null)}>
      {printing === 'key' ? <KeyPoster /> : printing === 'one' ? sheets([p]) : [<KeyPoster key="key" />, ...sheets(ONE_KEY_PICTURES)]}
    </PrintPreview>}
    <div className="mt-10"><SeoBody paragraphs={[
      `בכל משבצת מחכה תרגיל חיבור או חיסור עד 10. התשובה מובילה לצבע, והצבעים בונים ציור: ${ONE_KEY_PICTURES.map(x => x.name).join(', ')}. מי שטעה רואה משבצת שלא מתאימה לציור, וחוזר לבדוק.`,
      'בכיתה: מדפיסים את כל החוברת, תולים את המקרא הגדול ונותנים לכל ילד לבחור ציור. הדף הראשון בהדפסה הוא המקרא, אחריו עשרת הדפים, ובסוף הפתרונות.',
    ]} faq={FAQ} related={[{ label: 'צביעה לפי תשובות: כל הפעולות', href: '/printables/color-by-answer' }, { label: 'צביעה לפי מספרים', href: '/printables/color-by-number' }, { label: 'דפי עבודה בחשבון', href: '/printables/math-worksheets' }, { label: 'כל הדפים להדפסה', href: '/printables' }]} /></div>
  </div>
}
