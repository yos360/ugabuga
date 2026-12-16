import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'

// /gan/winter-crafts: original winter and citrus crafts for ages 4–6, with three A4 templates drawn in code.
const PATH = '/gan/winter-crafts'

const CRAFTS = [
  { emoji: '☂️', title: 'מטרייה מצלחת נייר', min: 20, materials: 'חצי צלחת נייר לכל ילד, צבעי גואש, רצועת קרטון לידית, דבק.', steps: ['צובעים את חצי הצלחת, כל ילד בצבעים ובדוגמה שלו.', 'כשהצבע יבש מדביקים מאחור רצועת קרטון ומעגלים את הקצה לידית.', 'מדביקים את המטרייה על דף כחול ומוסיפים מסביב טיפות באצבע או במכחול.'], tip: 'מבקשים מכל ילד לצייר מי עומד מתחת למטרייה שלו. כך אין שתי עבודות זהות.', template: 'umbrella' },
  { emoji: '🍊', title: 'פרוסות הדר מנייר קרוע', min: 25, materials: 'תבנית פרוסת ההדר או עיגול מקרטון, נייר משי בכתום, צהוב, ירוק וורוד, דבק.', steps: ['מסתכלים יחד על תפוז, לימון ואשכולית חתוכים: כמה פלחים יש? איזה צבע בפנים?', 'קורעים נייר משי לחתיכות קטנות. הקריעה מחזקת את האצבעות יותר מגזירה.', 'ממלאים כל פלח בחתיכות, ומשאירים רווח לבן בין הפלחים.'], tip: 'תלו את הפרוסות על החלון: נייר משי מעביר אור.', template: 'citrus' },
  { emoji: '🍋', title: 'הדפס פירות הדר', min: 20, materials: 'חצאי תפוז, לימון ואשכולית, נייר סופג, צבע גואש בצלחת שטוחה, דפים עבים.', steps: ['המבוגר חותך את הפירות לרוחב ומניח אותם על נייר סופג לרבע שעה, עד שהם יבשים.', 'טובלים את הצד החתוך בשכבה דקה של צבע ולוחצים על הדף בלי לזוז.', 'משווים: איזה הדפס גדול? באיזה רואים את הפלחים הכי טוב?'], tip: 'פרי רטוב נותן כתם במקום הדפס, ולכן הייבוש הוא השלב החשוב. הפירות שצבענו כבר לא לאכילה.' },
  { emoji: '🧤', title: 'זוג כפפות להשחלה', min: 25, materials: 'תבנית הכפפה על בריסטול, מחורר, חוט צמר עם קצה עטוף בסלוטייפ.', steps: ['גוזרים שתי כפפות ומקשטים אותן באותה דוגמה, כדי שיהיו זוג.', 'המבוגר מחורר סביב השוליים לפי הנקודות.', 'משחילים את הצמר פנימה והחוצה, וקושרים את שתי הכפפות יחד.'], tip: 'ערבבו את כל הכפפות של הקבוצה ושחקו "מצאו את הזוג".', template: 'mitten' },
  { emoji: '🌳', title: 'עץ חורף בנשיפה', min: 15, materials: 'צבע גואש חום מדולל במים, קשית לכל ילד, טפטפת או כפית, דף עבה.', steps: ['מטפטפים טיפת צבע גדולה בתחתית הדף.', 'נושפים דרך הקשית כלפי מעלה. הצבע רץ ומתפצל לענפים.', 'כשיבש, מוסיפים עם האצבע עלים אחרונים, ציפור או טיפות גשם.'], tip: 'מתרגלים קודם נשיפה על כף היד, כדי שאף אחד לא ישאף צבע. קשית אישית לכל ילד.' },
  { emoji: '🌧️', title: 'ענן עם שרשראות גשם', min: 30, materials: 'ענן גזור מקרטון, צמר גפן, חוטי צמר, טיפות מבריסטול כחול, דבק.', steps: ['מדביקים צמר גפן על הענן משני הצדדים.', 'מדביקים טיפות לאורך החוטים. אפשר בסדרה: טיפה גדולה, קטנה, גדולה, קטנה.', 'קושרים שלושה עד חמישה חוטים לענן ותולים מהתקרה.'], tip: 'ילדי חובה יכולים לספור ולהוסיף טיפות לפי מספר שכתוב על הענן.' },
  { emoji: '👢', title: 'קופצים בשלולית', min: 25, materials: 'נייר כסף או צלופן כחול, דף, צבעים, נייר צבעוני למגפיים.', steps: ['מקמטים את נייר הכסף, פותחים ומדביקים כשלולית נוצצת.', 'גוזרים או קורעים שני מגפיים ומדביקים בתוך השלולית.', 'מציירים את הילד שמעל המגפיים ואת הטיפות שקפצו לכל הכיוונים.'], tip: 'יוצאים קודם לחצר לראות מה משתקף בשלולית אמיתית.' },
  { emoji: '🐧', title: 'פינגווין מטביעת כף רגל', min: 20, materials: 'צבע גואש שחור או כחול, מגבת וקערת מים, דף, נייר כתום ולבן.', steps: ['צובעים את כף הרגל ומטביעים אותה על הדף. העקב הוא הראש.', 'כשיבש מדביקים בטן לבנה, מקור ורגליים כתומות.', 'מוסיפים קרחון וכותבים את שם הילד ואת התאריך.'], tip: 'עובדים עם שני ילדים בכל פעם, וקערת המים והמגבת כבר מוכנות ליד הכיסא.' },
]

const OPEN_TABLE = ['פירות הדר שלמים וחתוכים להתבוננות, בלי דוגמה מוכנה להעתקה', 'פלסטלינה או בצק בכתום, צהוב, ירוק ולבן', 'נייר לקריעה, בדים וצמר בצבעי חורף', 'צבעי מים וטפטפות', 'שאלה אחת על שלט: "איך נראה החורף שלך?"']

const FAQ = [
  { q: 'אילו יצירות חורף מתאימות לגיל 4–6?', a: 'יצירות של שניים או שלושה שלבים, עם פעולה ברורה ליד: קריעה, הטבעה, השחלה או נשיפה. כאן יש שמונה כאלה, 15 עד 30 דקות כל אחת: מטרייה, פרוסות הדר, הדפס פירות, כפפות להשחלה, עץ בנשיפה, ענן, שלולית ופינגווין.' },
  { q: 'מה אפשר ליצור עם פירות הדר?', a: 'ממלאים תבנית של פרוסה בנייר משי קרוע, מטביעים חצאי פירות בצבע או מפסלים בפלסטלינה מול פרי אמיתי. לפני שעובדים עם פירות בודקים אם יש בקבוצה ילד עם אלרגיה להדרים.' },
  { q: 'איך עושים יצירה בלי שכל העבודות ייצאו אותו הדבר?', a: 'מראים את החומר ולא תוצר מוכן, ונותנים לילדים לבחור צבע, גודל ומיקום. אפשר גם לערוך שולחן פתוח עם חומרי חורף ולתת לכל ילד להחליט מה ליצור.' },
  { q: 'אפשר להדפיס את התבניות?', a: 'כן. יש שלוש תבניות בדפי A4: מטרייה, פרוסת הדר וכפפה להשחלה. מדפיסים בחינם, עדיף על נייר עבה.' },
]

const line = { fill: 'none', stroke: '#222', strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
const at = (r, deg) => [100 + r * Math.cos(deg * Math.PI / 180), 110 + r * Math.sin(deg * Math.PI / 180)]
const segment = i => {
  const a = i * 45 + 4, b = i * 45 + 41
  const [x0, y0] = at(14, i * 45 + 22.5), [x1, y1] = at(74, a), [x2, y2] = at(74, b)
  return `M${x0} ${y0} L${x1} ${y1} A74 74 0 0 1 ${x2} ${y2} Z`
}
const MITTEN = 'M62 205 L62 110 C62 45 138 45 138 105 L138 122 C150 100 176 108 168 130 C160 152 142 160 138 172 L138 205 Z'
const HOLES = [[70, 190], [70, 165], [70, 140], [70, 115], [76, 90], [92, 73], [112, 73], [126, 90], [130, 112], [150, 124], [142, 146], [130, 165], [130, 190]]

const TEMPLATES = {
  umbrella: { title: 'תבנית מטרייה וטיפות', hint: 'צובעים, גוזרים ומדביקים על דף כחול.', art: <>
    <path {...line} d="M15 110 C20 10 180 10 185 110 Q171 94 157 110 Q143 94 129 110 Q114 94 100 110 Q86 94 71 110 Q57 94 43 110 Q29 94 15 110 Z" />
    <path {...line} d="M100 35 C70 55 70 90 71 110 M100 35 C130 55 130 90 129 110 M100 35 V22" />
    <path {...line} d="M96 107 V190 C96 215 60 215 60 192 H68 C68 204 88 204 88 190 V103" />
    {[[125, 150], [160, 165], [140, 200], [25, 150], [175, 210]].map(([x, y]) => <path key={x} {...line} d={`M${x} ${y} C${x - 14} ${y + 20} ${x + 14} ${y + 20} ${x} ${y} Z`} />)}
  </> },
  citrus: { title: 'תבנית פרוסת הדר', hint: 'ממלאים כל פלח בנייר קרוע, בפלסטלינה או בצבע. איזה פרי יצא לכם?', art: <>
    <circle {...line} cx="100" cy="110" r="90" /><circle {...line} cx="100" cy="110" r="81" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <path key={i} {...line} d={segment(i)} />)}
  </> },
  mitten: { title: 'תבנית כפפה להשחלה', hint: 'מדפיסים פעמיים, גוזרים, מחוררים בנקודות ומשחילים צמר.', art: <>
    <path {...line} d={MITTEN} /><rect {...line} x="54" y="205" width="92" height="24" rx="5" />
    {HOLES.map(([x, y]) => <circle key={`${x}-${y}`} {...line} cx={x} cy={y} r="3" />)}
  </> },
}

const btn = 'min-h-[48px] rounded-xl border-2 border-[var(--border)] bg-white px-5 font-bold'
const Art = ({ id, style }) => <svg viewBox="0 0 200 235" role="img" aria-label={TEMPLATES[id].title} style={style}>{TEMPLATES[id].art}</svg>

export default function WinterCrafts() {
  const [print, setPrint] = useState(null)
  const sheets = print === 'all' ? Object.keys(TEMPLATES) : print ? [print] : []
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="יצירות חורף לגן — 8 רעיונות לגיל 4–6 עם תבניות להדפסה" description="יצירות חורף לגן לגילאי 4–6: מטרייה מצלחת נייר, פרוסות הדר, הדפס פירות הדר, כפפות להשחלה, עץ בנשיפה, ענן גשם, שלולית ופינגווין. חומרים, שלבים ושלוש תבניות להדפסה בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'יצירה לגן', href: '/gan/crafts' }, { label: 'יצירות חורף' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">☂️ יצירות חורף לגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{CRAFTS.length} יצירות לגילאי 4–6 על גשם, בגדים חמים ופירות הדר, מחומרים שיש בגן ובבית. לכל יצירה חומרים, שלבים וטיפ.</p>
    <div className="mb-8 text-center"><button type="button" onClick={() => setPrint('all')} className={btn}>🖨️ הדפסת שלוש התבניות</button></div>

    <div className="mb-10 grid gap-4 md:grid-cols-2">{CRAFTS.map(c => <article key={c.title} className="rounded-3xl border-2 border-[var(--border)] bg-white p-5 sketch-shadow-sm">
      <h2 className="text-2xl font-bold">{c.emoji} {c.title}</h2>
      <p className="mb-2 text-sm text-slate-600">כ־{c.min} דקות</p>
      <p><b>חומרים:</b> {c.materials}</p>
      <ol className="my-3 list-decimal space-y-1 pr-6">{c.steps.map(s => <li key={s}>{s}</li>)}</ol>
      <p className="rounded-2xl bg-blue-50 p-3"><b>טיפ:</b> {c.tip}</p>
      {c.template && <div className="mt-3 flex items-center gap-4"><Art id={c.template} style={{ width: 90 }} /><button type="button" onClick={() => setPrint(c.template)} className={btn}>🖨️ {TEMPLATES[c.template].title}</button></div>}
    </article>)}</div>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5 text-slate-900 sketch-shadow-sm">
      <h2 className="mb-2 text-2xl font-bold">🎨 בלי תבנית: שולחן חורף פתוח</h2>
      <p className="mb-2 text-lg">רוצים שכל ילד ייצור משהו משלו? מניחים חומרים במרכז השולחן ולא מראים תוצר מוכן:</p>
      <ul className="list-disc space-y-1 pr-6 text-lg">{OPEN_TABLE.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    <p className="mb-8 rounded-2xl border-2 border-[var(--border)] bg-white p-4"><b>בטיחות:</b> מספריים עגולים, צבעים ודבק לא רעילים, וחיתוך פירות וחירור רק בידי מבוגר. חוטי צמר קצרים ובהשגחה, לא סביב הצוואר. לפני עבודה עם פירות בודקים אלרגיות.</p>

    {sheets.length > 0 && <PrintPreview title="תבניות ליצירות חורף" onClose={() => setPrint(null)}>
      {sheets.map(id => <article key={id} className="buga-a4">
        <h2 style={{ fontSize: 24, margin: '0 0 2mm' }}>{TEMPLATES[id].title}</h2>
        <p style={{ fontSize: 16, margin: 0 }}>{TEMPLATES[id].hint}</p>
        <Art id={id} style={{ width: '170mm', maxWidth: '100%', height: '200mm' }} />
        <footer>ugabuga.co.il{PATH}</footer>
      </article>)}
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לחורף: <Link className="font-bold underline" to="/gan/winter-circle-time">מערכי מפגש לחורף</Link> · <Link className="font-bold underline" to="/printables/winter-fruits-vegetables">פירות וירקות של החורף</Link> · <Link className="font-bold underline" to="/printables/coloring/winter">דפי צביעה לחורף</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/crafts">יצירות לט״ו בשבט</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'יצירות חורף לגן הן הזדמנות להביא פנימה את מה שרואים מהחלון: טיפות, שלוליות, מטריות ועצים בלי עלים. בחרנו יצירות שמתרגלות בכל פעם פעולה אחרת: קריעה, הטבעה, השחלה, נשיפה והדבקה, כדי שאפשר יהיה לבנות מהן כמה שבועות של עבודה בקבוצות קטנות.',
      'החורף הוא גם עונת ההדרים, ולכן שתיים מהיצירות עוסקות בתפוז, בלימון ובאשכולית. כדאי לפתוח בהתבוננות, בריח ובמגע בפרי אמיתי, ורק אחר כך לעבור לצבע ולנייר.',
    ]} faq={FAQ} related={[{ label: 'יצירה לגן ילדים', href: '/gan/crafts' }, { label: 'מערכי מפגש לחורף', href: '/gan/winter-circle-time' }, { label: 'שירי חורף לפעוטות', href: '/gan/winter-songs-toddlers' }, { label: 'לגננת', href: '/gan' }]} /></div>
  </div>
}
